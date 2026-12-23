import EyeScene from "../components/categories/EyeScene.vue";
import HydrationScene from "../components/categories/HydrationScene.vue";
import MovementScene from "../components/categories/MovementScene.vue";
import PostureScene from "../components/categories/PostureScene.vue";
import WelcomeScene from "../components/categories/WelcomeScene.vue";
import { t } from "../i18n/index.js";

// One slide per reminder category, after a welcome. The copy is read through getters so
// it follows the active locale, and lives in src/i18n/<locale>.js under onboarding.slides.
export const ONBOARDING_SLIDES = [
  {
    key: "welcome",
    scene: WelcomeScene,
    get title() {
      return t("onboarding.slides.welcome.title");
    },
    get body() {
      return t("onboarding.slides.welcome.body");
    },
  },
  {
    key: "eye",
    scene: EyeScene,
    get title() {
      return t("onboarding.slides.eye.title");
    },
    get body() {
      return t("onboarding.slides.eye.body");
    },
    get note() {
      return t("onboarding.slides.eye.note");
    },
  },
  {
    key: "posture",
    scene: PostureScene,
    get title() {
      return t("onboarding.slides.posture.title");
    },
    get body() {
      return t("onboarding.slides.posture.body");
    },
    get note() {
      return t("onboarding.slides.posture.note");
    },
  },
  {
    key: "movement",
    scene: MovementScene,
    get title() {
      return t("onboarding.slides.movement.title");
    },
    get body() {
      return t("onboarding.slides.movement.body");
    },
    get note() {
      return t("onboarding.slides.movement.note");
    },
  },
  {
    key: "hydration",
    scene: HydrationScene,
    get title() {
      return t("onboarding.slides.hydration.title");
    },
    get body() {
      return t("onboarding.slides.hydration.body");
    },
    get note() {
      return t("onboarding.slides.hydration.note");
    },
  },
];
