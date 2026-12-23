import { EYE_COUNTDOWN_SECONDS } from "./eye.js";
import { locale, t } from "../i18n/index.js";
import EyeCue from "../components/categories/EyeCue.vue";
import EyeIcon from "../components/categories/EyeIcon.vue";
import HydrationCue from "../components/categories/HydrationCue.vue";
import HydrationIcon from "../components/categories/HydrationIcon.vue";
import MovementCue from "../components/categories/MovementCue.vue";
import MovementIcon from "../components/categories/MovementIcon.vue";
import PostureCue from "../components/categories/PostureCue.vue";
import PostureIcon from "../components/categories/PostureIcon.vue";

// A new category is one entry here, plus its icon and cue components, an onboarding slide
// and its copy in every dictionary under src/i18n.
// The text fields are getters so they follow the active locale without rebuilding the list.
export const CATEGORIES = [
  {
    key: "eye",
    icon: EyeIcon,
    get label() {
      return t("categories.eye.label");
    },
    get description() {
      return t("categories.eye.description");
    },
    toast: {
      get body() {
        return t("categories.eye.toast.body");
      },
      get cue() {
        return t("categories.eye.toast.cue");
      },
      cueVisual: EyeCue,
      // Outlasts the cue ring's countdown.
      autoDismissMs: (EYE_COUNTDOWN_SECONDS + 2) * 1000,
      get action() {
        return t("categories.eye.toast.action");
      },
    },
  },
  {
    key: "posture",
    icon: PostureIcon,
    get label() {
      return t("categories.posture.label");
    },
    get description() {
      return t("categories.posture.description");
    },
    toast: {
      get body() {
        return t("categories.posture.toast.body");
      },
      get cue() {
        return t("categories.posture.toast.cue");
      },
      cueVisual: PostureCue,
      get action() {
        return t("categories.posture.toast.action");
      },
    },
  },
  {
    key: "movement",
    icon: MovementIcon,
    get label() {
      return t("categories.movement.label");
    },
    get description() {
      return t("categories.movement.description");
    },
    toast: {
      get body() {
        return t("categories.movement.toast.body");
      },
      get cue() {
        return t("categories.movement.toast.cue");
      },
      cueVisual: MovementCue,
      get action() {
        return t("categories.movement.toast.action");
      },
    },
  },
  {
    key: "hydration",
    icon: HydrationIcon,
    get label() {
      return t("categories.hydration.label");
    },
    get description() {
      return t("categories.hydration.description");
    },
    toast: {
      get body() {
        return t("categories.hydration.toast.body");
      },
      get cue() {
        return t("categories.hydration.toast.cue");
      },
      cueVisual: HydrationCue,
      get action() {
        return t("categories.hydration.toast.action");
      },
    },
  },
];

export const CATEGORY_BY_KEY = Object.fromEntries(
  CATEGORIES.map((category) => [category.key, category]),
);

const minuteOptions = (minutesList) =>
  minutesList.map((minutes) => ({ value: minutes, label: t("options.minutes", { minutes }) }));

// Rust owns these numbers and injects them into every window it creates (window_script.rs),
// so the frontend can't offer a value `Settings::validate` rejects.
const { intervalMinutes, idleMinutes, snoozeMinutes } = window.__PAUSETTA_OPTIONS__;
export const INTERVAL_OPTIONS = minuteOptions(intervalMinutes);
export const IDLE_OPTIONS = minuteOptions(idleMinutes);
export const SNOOZE_MINUTES = snoozeMinutes;

function formatTwelveHour(hour, minute) {
  const period = hour < 12 ? "AM" : "PM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minute} ${period}`;
}

// Stored as "HH:MM" (24h). English reads 12-hour ("10:00 PM"); Chinese reads 24-hour ("22:00").
function formatTimeOfDay(hour, minute) {
  if (locale.value === "zh-CN") {
    return `${String(hour).padStart(2, "0")}:${minute}`;
  }
  return formatTwelveHour(hour, minute);
}

export const HALF_HOUR_TIME_OPTIONS = Array.from({ length: 48 }, (_, index) => {
  const hour = Math.floor(index / 2);
  const minute = index % 2 === 0 ? "00" : "30";
  return {
    value: `${String(hour).padStart(2, "0")}:${minute}`,
    label: formatTimeOfDay(hour, minute),
  };
});
