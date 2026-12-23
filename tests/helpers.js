import { beforeEach, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { getVersion, invoke, listen, openUrl } from "./setup.js";

/** The shape Rust's `get_settings` returns — see src-tauri/src/settings/model.rs. */
export function makeSettings(overrides = {}) {
  return {
    categories: {
      eye: { enabled: true, intervalMinutes: 20 },
      posture: { enabled: true, intervalMinutes: 30 },
      movement: { enabled: true, intervalMinutes: 45 },
      hydration: { enabled: false, intervalMinutes: 60 },
    },
    quietHours: { enabled: true, start: "22:00", end: "08:00" },
    idlePause: { enabled: true, minutes: 5 },
    avoidInterruptions: true,
    launchOnLogin: false,
    soundEnabled: false,
    pause: null,
    onboardingCompleted: true,
    ...overrides,
  };
}

/** The shape Rust's `get_records` returns — see src-tauri/src/records/model.rs. */
export function makeDay(date, counts = {}) {
  return {
    date,
    counts: { eye: 0, posture: 0, movement: 0, hydration: 0, ...counts },
  };
}

export function makeRecords(overrides = {}) {
  return {
    today: "2026-01-15",
    days: [
      makeDay("2026-01-15", { eye: 2, hydration: 3 }),
      makeDay("2026-01-14", { eye: 1, posture: 2, hydration: 1 }),
      makeDay("2026-01-13"),
      makeDay("2026-01-12"),
      makeDay("2026-01-11"),
      makeDay("2026-01-10"),
      makeDay("2026-01-09"),
    ],
    ...overrides,
  };
}

/** Resets Pinia and the Tauri mocks to a working default before every test. */
export function useFreshApp() {
  beforeEach(() => {
    vi.clearAllMocks();
    setActivePinia(createPinia());
    invoke.mockResolvedValue(makeSettings());
    listen.mockResolvedValue(vi.fn());
    getVersion.mockResolvedValue("1.2.3");
    openUrl.mockResolvedValue(undefined);
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
}
