<script setup>
import { computed, onMounted, onUnmounted } from "vue";
import { listen } from "@tauri-apps/api/event";
import CategoryIcon from "../components/CategoryIcon.vue";
import { CATEGORIES } from "../constants/categories.js";
import { useI18n } from "../i18n/index.js";
import { useRecordsStore } from "../stores/records.js";

const store = useRecordsStore();
const { locale, t } = useI18n();

const todayCounts = computed(() => store.overview?.days[0]?.counts ?? null);
const glassesLabel = computed(() =>
  countFor("hydration") === 1 ? t("records.glass") : t("records.glasses"),
);

let stopListening = [];

function countFor(categoryKey) {
  return todayCounts.value?.[categoryKey] ?? 0;
}

// "Today" and "Yesterday" read faster than dates for the two rows people check most;
// the rest keep the local calendar date the Rust side grouped them by.
function dayLabel(date, index) {
  if (index === 0) return t("records.today");
  if (index === 1) return t("records.yesterday");
  const [year, month, day] = date.split("-").map(Number);
  const dateLocale = locale.value === "zh-CN" ? "zh-CN" : "en-US";
  return new Date(year, month - 1, day).toLocaleDateString(dateLocale, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

onMounted(async () => {
  store.load();
  // Event names are defined in Rust (commands.rs, settings_window.rs); change both together.
  const registrations = await Promise.allSettled([
    listen("records-changed", () => store.load()),
    listen("show-screen", (event) => {
      if (event.payload === "records") store.load();
    }),
  ]);
  registrations
    .filter((registration) => registration.status === "rejected")
    .forEach((registration) =>
      console.error("[pausetta] could not listen for record updates", registration.reason),
    );
  stopListening = registrations
    .filter((registration) => registration.status === "fulfilled")
    .map((registration) => registration.value);
});

onUnmounted(() => stopListening.forEach((stop) => stop()));
</script>

<template>
  <div class="records">
    <p
      v-if="store.loadError"
      class="records__message"
      role="alert"
    >
      {{ t("records.error", { error: store.loadError }) }}
    </p>
    <p
      v-else-if="!store.overview"
      class="records__message"
    >
      {{ t("common.loading") }}
    </p>
    <template v-if="store.overview">
      <section>
        <h2 class="settings-section__label">
          {{ t("records.today") }}
        </h2>
        <div class="settings-card">
          <div
            v-for="category in CATEGORIES"
            :key="category.key"
            class="records-row"
          >
            <span
              class="records-row__badge"
              :style="{ '--cat': `var(--cat-${category.key})` }"
            >
              <CategoryIcon
                :category="category.key"
                :size="15"
              />
            </span>
            <span class="records-row__label">{{ category.label }}</span>
            <span
              class="records-row__count"
              :class="{ 'is-zero': countFor(category.key) === 0 }"
            >
              {{ countFor(category.key) }}
              <span
                v-if="category.key === 'hydration'"
                class="records-row__unit"
              >{{ glassesLabel }}</span>
            </span>
            <button
              v-if="category.key === 'hydration'"
              type="button"
              class="records-add"
              @click="store.logWater()"
            >
              {{ t("records.addGlass") }}
            </button>
          </div>
        </div>
      </section>

      <section>
        <h2 class="settings-section__label">
          {{ t("records.lastSevenDays") }}
        </h2>
        <div class="settings-card">
          <div
            v-for="(day, index) in store.overview.days"
            :key="day.date"
            class="history-row"
          >
            <span
              class="history-row__day"
              :class="{ 'is-today': index === 0 }"
            >{{ dayLabel(day.date, index) }}</span>
            <span class="history-row__counts">
              <span
                v-for="category in CATEGORIES"
                :key="category.key"
                class="history-chip"
                :class="{ 'is-zero': day.counts[category.key] === 0 }"
                :title="t('records.historyTooltip', { category: category.label, count: day.counts[category.key] })"
              >
                <CategoryIcon
                  :category="category.key"
                  :size="12"
                />
                <span>{{ day.counts[category.key] }}</span>
              </span>
            </span>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped lang="scss">
.records {
  display: flex;
  flex: 1 0 auto;
  flex-direction: column;
  gap: 22px;
  padding: 18px 15px;
}

h2 {
  margin: 0;
}

.records__message {
  margin: 0;
  padding: 18px 16px;
  font-size: 13px;
  color: var(--text2);
}

.records-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;

  &:not(:last-child) {
    box-shadow: inset 0 -1px 0 var(--border);
  }
}

.records-row__badge {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border-radius: 10px;
  background: linear-gradient(
    150deg,
    color-mix(in srgb, var(--cat) var(--cat-mix-strong), var(--card)),
    color-mix(in srgb, var(--cat) var(--cat-mix-soft), var(--card))
  );
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--cat) var(--cat-mix-ring), transparent);
  color: var(--cat);
}

.records-row__label {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  font-weight: 500;
  color: var(--text);
}

.records-row__count {
  font-size: 15px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--text);

  &.is-zero {
    color: var(--text3);
  }
}

.records-row__unit {
  margin-left: 3px;
  font-size: 11px;
  font-weight: 500;
  color: var(--text3);
}

.records-add {
  padding: 6px 10px;
  border: none;
  border-radius: 8px;
  background: color-mix(in srgb, var(--cat-hydration) 90%, #2a1410);
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: var(--cat-hydration);
  }
}

.history-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 16px;

  &:not(:last-child) {
    box-shadow: inset 0 -1px 0 var(--border);
  }
}

.history-row__day {
  font-size: 12.5px;
  color: var(--text2);

  &.is-today {
    font-weight: 600;
    color: var(--text);
  }
}

.history-row__counts {
  display: flex;
  align-items: center;
  gap: 8px;
}

.history-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  min-width: 30px;
  justify-content: flex-end;
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--text);

  &.is-zero {
    opacity: 0.4;
  }
}

@media (prefers-color-scheme: dark) {
  .records-add {
    background: var(--cat-hydration);
    color: #15110e;
  }
}
</style>
