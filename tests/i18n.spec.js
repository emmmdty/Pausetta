import { afterEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import en from "../src/i18n/en.js";
import zhCN from "../src/i18n/zh-CN.js";
import { DICTIONARIES, locale, resolveLocale, setLocale, t } from "../src/i18n/index.js";
import ReminderToast from "../src/components/ReminderToast.vue";
import OnboardingView from "../src/views/OnboardingView.vue";
import { listen } from "./setup.js";
import { useFreshApp } from "./helpers.js";

useFreshApp();

afterEach(() => {
  setLocale("en");
  window.__PAUSETTA_LOCALE__ = "en";
  delete window.__PAUSETTA_REMINDER_CATEGORY__;
  delete window.__PAUSETTA_REMINDER_ANCHOR__;
});

function flatten(object, prefix = "") {
  return Object.entries(object).reduce((entries, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object") {
      return { ...entries, ...flatten(value, path) };
    }
    return { ...entries, [path]: value };
  }, {});
}

function placeholders(template) {
  return [...String(template).matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
}

describe("i18n dictionaries", () => {
  it("ships English and Simplified Chinese", () => {
    expect(Object.keys(DICTIONARIES)).toEqual(["en", "zh-CN"]);
  });

  it("keeps the same keys in both languages, all non-empty strings", () => {
    const english = flatten(en);
    const chinese = flatten(zhCN);

    expect(Object.keys(chinese).sort()).toEqual(Object.keys(english).sort());
    for (const [key, value] of [...Object.entries(english), ...Object.entries(chinese)]) {
      expect(typeof value, key).toBe("string");
      expect(value.trim(), key).not.toBe("");
    }
  });

  it("uses the same placeholders in both languages", () => {
    const english = flatten(en);
    const chinese = flatten(zhCN);

    for (const key of Object.keys(english)) {
      expect(placeholders(chinese[key]), key).toEqual(placeholders(english[key]));
    }
  });
});

describe("locale resolution", () => {
  it.each([
    ["zh-CN", "zh-CN"],
    ["zh-Hans-CN", "zh-CN"],
    ["zh-TW", "zh-CN"],
    ["ZH", "zh-CN"],
    ["en-US", "en"],
    ["ja-JP", "en"],
    ["", "en"],
    [undefined, "en"],
  ])("maps %s to %s", (language, expected) => {
    expect(resolveLocale(language)).toBe(expected);
  });

  it("starts in English under the test locale Rust injects", () => {
    expect(locale.value).toBe("en");
  });

  it("uses the locale Rust injects when the module loads", async () => {
    vi.resetModules();
    window.__PAUSETTA_LOCALE__ = "zh-CN";

    const fresh = await import("../src/i18n/index.js");

    expect(fresh.locale.value).toBe("zh-CN");
    expect(fresh.t("records.today")).toBe("今天");
    expect(document.documentElement.lang).toBe("zh-CN");
  });
});

describe("translation", () => {
  it("fills placeholders in the active locale", () => {
    expect(t("toast.everyMinutes", { minutes: 20 })).toBe("Every 20 min");

    setLocale("zh-CN");

    expect(t("toast.everyMinutes", { minutes: 20 })).toBe("每 20 分钟");
  });

  it("leaves unknown placeholders alone and falls back to the key for missing entries", () => {
    expect(t("toast.snooze")).toBe("Snooze {minutes} min");
    expect(t("does.not.exist")).toBe("does.not.exist");
  });

  it("updates the document language when the locale changes", () => {
    setLocale("zh-CN");
    expect(document.documentElement.lang).toBe("zh-CN");

    setLocale("en");
    expect(document.documentElement.lang).toBe("en");
  });
});

describe("Simplified Chinese rendering", () => {
  it("renders the reminder card in Chinese", async () => {
    window.__PAUSETTA_REMINDER_CATEGORY__ = "hydration";
    window.__PAUSETTA_REMINDER_ANCHOR__ = "bottom";
    setLocale("zh-CN");
    listen.mockResolvedValue(vi.fn());
    const toast = mount(ReminderToast);
    await flushPromises();

    expect(toast.find(".toast__title").text()).toBe("喝水");
    expect(toast.find(".toast__body").text()).toBe("该喝点水了。");
    expect(toast.find(".toast__primary").text()).toBe("喝了一杯");
    expect(toast.find(".toast__chip").text()).toBe("每 60 分钟");
    expect(toast.find(".toast__ghost").text()).toBe("推迟 10 分钟");
    toast.unmount();
  });

  it("renders onboarding in Chinese", () => {
    setLocale("zh-CN");
    const onboarding = mount(OnboardingView);

    expect(onboarding.find(".onboarding__step").text()).toBe("1 / 5");
    expect(onboarding.find(".onboarding__skip").text()).toBe("跳过");
    expect(onboarding.find(".onboarding__next").text()).toBe("下一步");
    expect(onboarding.find(".slide__title").text()).toBe("欢迎使用 Pausetta");
  });

  it("shows 24-hour clock labels in Chinese instead of AM/PM", async () => {
    vi.resetModules();
    window.__PAUSETTA_LOCALE__ = "zh-CN";
    const { HALF_HOUR_TIME_OPTIONS } = await import("../src/constants/categories.js");
    const labelFor = (value) =>
      HALF_HOUR_TIME_OPTIONS.find((option) => option.value === value).label;

    expect(labelFor("22:00")).toBe("22:00");
    expect(labelFor("08:00")).toBe("08:00");
    expect(labelFor("13:30")).toBe("13:30");
  });
});
