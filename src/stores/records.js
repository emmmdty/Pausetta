import { ref } from "vue";
import { defineStore } from "pinia";
import { invoke } from "@tauri-apps/api/core";

// A thin mirror of the activity log Rust owns. Counts come straight from SQLite; the
// frontend never keeps its own tally, so a tray tap and an open Records view can't disagree.
export const useRecordsStore = defineStore("records", () => {
  const overview = ref(null);
  const loadError = ref("");

  async function load() {
    try {
      overview.value = await invoke("get_records");
      loadError.value = "";
    } catch (error) {
      console.error("[pausetta] could not load records", error);
      loadError.value = String(error);
    }
  }

  // Logs one glass of water, whether or not a reminder asked for it.
  async function logWater() {
    try {
      overview.value = await invoke("log_water");
      loadError.value = "";
    } catch (error) {
      console.error("[pausetta] could not log water", error);
      loadError.value = String(error);
    }
  }

  return { overview, loadError, load, logWater };
});
