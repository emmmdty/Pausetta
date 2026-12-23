import { describe, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import RecordsView from "../src/views/RecordsView.vue";
import { invoke, listen } from "./setup.js";
import { makeDay, makeRecords, useFreshApp } from "./helpers.js";

useFreshApp();

async function mountRecords({ records = makeRecords() } = {}) {
  const handlers = {};
  const stops = [];
  listen.mockImplementation((event, handler) => {
    handlers[event] = handler;
    const stop = vi.fn();
    stops.push(stop);
    return Promise.resolve(stop);
  });
  invoke.mockImplementation((command) => {
    if (command === "get_records") return Promise.resolve(records);
    return Promise.reject(new Error(`unexpected command ${command}`));
  });
  const view = mount(RecordsView);
  await flushPromises();
  return { view, handlers, stops };
}

describe("RecordsView", () => {
  it("loads the overview from Rust on mount", async () => {
    await mountRecords();

    expect(invoke).toHaveBeenCalledWith("get_records");
  });

  it("shows today's counts for every category", async () => {
    const { view } = await mountRecords();
    const rows = view.findAll(".records-row");

    expect(rows).toHaveLength(4);
    expect(rows[0].text()).toContain("Eye care");
    expect(rows[0].text()).toContain("2");
    expect(rows[0].find(".records-row__count").text()).toBe("2");
    expect(rows[1].find(".records-row__count").text()).toBe("0");
    expect(rows[3].text()).toContain("3");
    expect(rows[3].find(".records-row__unit").text()).toBe("glasses");
  });

  it("uses the singular unit for one glass", async () => {
    const records = makeRecords({
      days: [makeDay("2026-01-15", { hydration: 1 }), ...makeRecords().days.slice(1)],
    });
    const { view } = await mountRecords({ records });

    expect(view.find(".records-row__unit").text()).toBe("glass");
  });

  it("lists the last seven days newest first", async () => {
    const { view } = await mountRecords();
    const rows = view.findAll(".history-row");

    expect(rows).toHaveLength(7);
    expect(rows[0].find(".history-row__day").text()).toBe("Today");
    expect(rows[1].find(".history-row__day").text()).toBe("Yesterday");
    expect(rows[2].find(".history-row__day").text()).toBe("Tue, Jan 13");
    expect(rows[0].findAll(".history-chip")).toHaveLength(4);
  });

  it("logs a glass from the +1 button and shows the returned counts", async () => {
    const { view } = await mountRecords();
    const updated = makeRecords({
      days: [makeDay("2026-01-15", { eye: 2, hydration: 4 }), ...makeRecords().days.slice(1)],
    });
    invoke.mockResolvedValueOnce(updated);

    await view.find(".records-add").trigger("click");
    await flushPromises();

    expect(invoke).toHaveBeenLastCalledWith("log_water");
    expect(view.findAll(".records-row")[3].find(".records-row__count").text()).toContain("4");
  });

  it("reloads when Rust announces a record change from the tray or a reminder", async () => {
    const { view, handlers } = await mountRecords();
    const updated = makeRecords({
      days: [makeDay("2026-01-15", { eye: 2, hydration: 5 }), ...makeRecords().days.slice(1)],
    });
    invoke.mockResolvedValueOnce(updated);

    handlers["records-changed"]();
    await flushPromises();

    expect(view.findAll(".records-row")[3].find(".records-row__count").text()).toContain("5");
  });

  it("reloads when the tray asks for the records screen again", async () => {
    const { view, handlers } = await mountRecords();
    const updated = makeRecords({
      days: [makeDay("2026-01-15", { eye: 2, hydration: 6 }), ...makeRecords().days.slice(1)],
    });
    invoke.mockResolvedValueOnce(updated);

    handlers["show-screen"]({ payload: "records" });
    await flushPromises();

    expect(view.findAll(".records-row")[3].find(".records-row__count").text()).toContain("6");
  });

  it("ignores show-screen events for other screens", async () => {
    const { handlers } = await mountRecords();
    invoke.mockClear();

    handlers["show-screen"]({ payload: "about" });
    await flushPromises();

    expect(invoke).not.toHaveBeenCalledWith("get_records");
  });

  it("shows why records couldn't load", async () => {
    invoke.mockRejectedValue(new Error("database is locked"));
    listen.mockResolvedValue(vi.fn());
    const view = mount(RecordsView);
    await flushPromises();

    const alert = view.find('[role="alert"]');
    expect(alert.text()).toContain("database is locked");
    expect(view.find(".records-row").exists()).toBe(false);
  });

  it("keeps the last counts and reports an error when logging a glass fails", async () => {
    const { view } = await mountRecords();
    invoke.mockRejectedValueOnce(new Error("disk full"));

    await view.find(".records-add").trigger("click");
    await flushPromises();

    expect(view.find('[role="alert"]').text()).toContain("disk full");
    expect(view.findAll(".records-row")[3].find(".records-row__count").text()).toContain("3");
  });

  it("logs, rather than throws, when an event listener fails to register", async () => {
    listen.mockRejectedValue(new Error("no listener"));
    invoke.mockResolvedValue(makeRecords());
    const view = mount(RecordsView);
    await flushPromises();

    expect(view.findAll(".records-row")).toHaveLength(4);
    expect(console.error).toHaveBeenCalled();
  });

  it("drops its event listeners when unmounted", async () => {
    const { view, stops } = await mountRecords();

    view.unmount();

    expect(stops).toHaveLength(2);
    expect(stops.every((stop) => stop.mock.calls.length === 1)).toBe(true);
  });
});
