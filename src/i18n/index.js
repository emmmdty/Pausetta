import { ref } from "vue";
import en from "./en.js";
import zhCN from "./zh-CN.js";

// The two languages the app ships with. English is the fallback for any key a translation
// is missing, and for any system language we don't have a dictionary for yet.
export const DICTIONARIES = { en, "zh-CN": zhCN };

/** Maps any BCP 47 tag (zh-CN, zh-Hans-CN, zh-TW…) to a supported locale. */
export function resolveLocale(language) {
  return String(language ?? "")
    .toLowerCase()
    .startsWith("zh")
    ? "zh-CN"
    : "en";
}

function detectLocale() {
  // Rust injects the OS locale into every window (window_script.rs) so the tray and the
  // webview agree; navigator.language is the fallback for plain `pnpm dev` and tests.
  const injected = typeof window !== "undefined" ? window.__PAUSETTA_LOCALE__ : undefined;
  const navigatorLanguage = globalThis.navigator?.language ?? "en";
  return resolveLocale(injected ?? navigatorLanguage);
}

export const locale = ref(detectLocale());

function syncDocumentLanguage() {
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale.value;
  }
}

syncDocumentLanguage();

function lookup(dictionary, key) {
  return key
    .split(".")
    .reduce((value, part) => (value == null ? undefined : value[part]), dictionary);
}

/** Translates a dotted key, filling `{name}` placeholders from `params`. */
export function t(key, params = {}) {
  const template = lookup(DICTIONARIES[locale.value], key) ?? lookup(en, key) ?? key;
  return String(template).replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
  );
}

export function setLocale(language) {
  locale.value = resolveLocale(language);
  syncDocumentLanguage();
}

export function useI18n() {
  return { locale, t };
}
