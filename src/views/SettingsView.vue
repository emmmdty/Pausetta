<script setup>
import CategoryRow from "../components/CategoryRow.vue";
import SettingRow from "../components/SettingRow.vue";
import SelectField from "../components/SelectField.vue";
import ToggleSwitch from "../components/ToggleSwitch.vue";
import { CATEGORIES, HALF_HOUR_TIME_OPTIONS, IDLE_OPTIONS } from "../constants/categories.js";
import { useI18n } from "../i18n/index.js";
import { useSettingModel } from "../stores/settings.js";

const { t } = useI18n();

const isQuietHoursEnabled = useSettingModel("quietHours.enabled");
const quietHoursStart = useSettingModel("quietHours.start");
const quietHoursEnd = useSettingModel("quietHours.end");
const isIdlePauseEnabled = useSettingModel("idlePause.enabled");
const idleMinutes = useSettingModel("idlePause.minutes");
const isAvoidInterruptionsEnabled = useSettingModel("avoidInterruptions");
const isLaunchOnLoginEnabled = useSettingModel("launchOnLogin");
const isSoundEnabled = useSettingModel("soundEnabled");
</script>

<template>
  <div class="settings">
    <section>
      <h2 class="settings-section__label">
        {{ t("settings.reminders") }}
      </h2>
      <div class="settings-card">
        <CategoryRow
          v-for="category in CATEGORIES"
          :key="category.key"
          :category="category"
        />
      </div>
    </section>

    <section>
      <h2 class="settings-section__label">
        {{ t("settings.general") }}
      </h2>
      <div class="settings-card">
        <SettingRow
          :title="t('settings.quietHours.title')"
          :description="t('settings.quietHours.description')"
          :is-dimmed="!isQuietHoursEnabled"
        >
          <template #control>
            <ToggleSwitch
              v-model="isQuietHoursEnabled"
              :label="t('settings.quietHours.title')"
            />
          </template>
          <div
            class="quiet-hours-range"
            :class="{ 'is-dimmed': !isQuietHoursEnabled }"
          >
            <span class="range-label">{{ t("settings.quietHours.from") }}</span>
            <SelectField
              v-model="quietHoursStart"
              :options="HALF_HOUR_TIME_OPTIONS"
              :label="t('settings.quietHours.startLabel')"
              :disabled="!isQuietHoursEnabled"
              is-compact
            />
            <span class="range-label">{{ t("settings.quietHours.to") }}</span>
            <SelectField
              v-model="quietHoursEnd"
              :options="HALF_HOUR_TIME_OPTIONS"
              :label="t('settings.quietHours.endLabel')"
              :disabled="!isQuietHoursEnabled"
              is-compact
            />
          </div>
        </SettingRow>

        <SettingRow
          :title="t('settings.idlePause.title')"
          :description="t('settings.idlePause.description')"
          :is-dimmed="!isIdlePauseEnabled"
        >
          <template #control>
            <ToggleSwitch
              v-model="isIdlePauseEnabled"
              :label="t('settings.idlePause.label')"
            />
          </template>
          <template #detail>
            <SelectField
              v-model="idleMinutes"
              :options="IDLE_OPTIONS"
              :label="t('settings.idlePause.selectLabel')"
              :disabled="!isIdlePauseEnabled"
            />
          </template>
        </SettingRow>

        <SettingRow
          :title="t('settings.avoidInterruptions.title')"
          :description="t('settings.avoidInterruptions.description')"
        >
          <template #control>
            <ToggleSwitch
              v-model="isAvoidInterruptionsEnabled"
              :label="t('settings.avoidInterruptions.label')"
            />
          </template>
        </SettingRow>

        <SettingRow
          :title="t('settings.launchOnLogin.title')"
          :description="t('settings.launchOnLogin.description')"
        >
          <template #control>
            <ToggleSwitch
              v-model="isLaunchOnLoginEnabled"
              :label="t('settings.launchOnLogin.label')"
            />
          </template>
        </SettingRow>

        <SettingRow
          :title="t('settings.sound.title')"
          :description="t('settings.sound.description')"
        >
          <template #control>
            <ToggleSwitch
              v-model="isSoundEnabled"
              :label="t('settings.sound.label')"
            />
          </template>
        </SettingRow>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.settings {
  display: flex;
  // Never shrink: the list is taller than the window, so it must scroll, not squash.
  flex: 1 0 auto;
  flex-direction: column;
  gap: 22px;
  padding: 18px 15px;
}

h2 {
  margin: 0;
}

.quiet-hours-range {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  transition: opacity 150ms ease;
}

.range-label {
  font-size: 11.5px;
  color: var(--text3);
}
</style>
