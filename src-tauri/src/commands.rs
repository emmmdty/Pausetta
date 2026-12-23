use tauri::{AppHandle, Emitter, State, WebviewWindow};

use crate::autostart::SystemLoginItem;
use crate::records::error::RecordsError;
use crate::records::model::{ActivitySource, RecordsOverview};
use crate::records::repository::SqliteRecordsRepository;
use crate::records::service::RecordsService;
use crate::reminder_window::{self, CardBounds, ToastStack};
use crate::scheduler::focus::SystemFocusDetector;
use crate::scheduler::idle::SystemIdleDetector;
use crate::scheduler::service::SchedulerService;
use crate::settings::error::SettingsError;
use crate::settings::model::{CategoryKey, PauseKind, Settings};
use crate::settings::repository::SqliteSettingsRepository;
use crate::settings::service::SettingsService;

pub type AppSettingsService = SettingsService<SqliteSettingsRepository>;
pub type AppRecordsService = RecordsService<SqliteRecordsRepository>;
pub type AppSchedulerService = SchedulerService<SystemIdleDetector, SystemFocusDetector>;

/// Emitted after any activity is logged, so an open Records view reloads. The frontend
/// listens for this by name in src/views/RecordsView.vue; change both together.
pub const RECORDS_CHANGED_EVENT: &str = "records-changed";

#[tauri::command]
pub fn get_settings(service: State<'_, AppSettingsService>) -> Settings {
    service.get()
}

#[tauri::command]
pub fn update_settings(
    app: AppHandle,
    service: State<'_, AppSettingsService>,
    settings: Settings,
) -> Result<Settings, SettingsError> {
    service.update(settings, &SystemLoginItem(&app))
}

#[tauri::command]
pub fn pause_reminders(
    service: State<'_, AppSettingsService>,
    kind: PauseKind,
) -> Result<Settings, SettingsError> {
    service.pause(kind)
}

#[tauri::command]
pub fn resume_reminders(service: State<'_, AppSettingsService>) -> Result<Settings, SettingsError> {
    service.resume()
}

#[tauri::command]
pub fn get_records(records: State<'_, AppRecordsService>) -> Result<RecordsOverview, RecordsError> {
    records.overview()
}

/// Logs one glass of water from the tray or the Records view. Water is counted, never
/// measured, and can be logged at any time — the hydration reminder is only a fallback.
#[tauri::command]
pub fn log_water(
    app: AppHandle,
    records: State<'_, AppRecordsService>,
) -> Result<RecordsOverview, RecordsError> {
    records.log(CategoryKey::Hydration, ActivitySource::Manual)?;
    let _ = app.emit(RECORDS_CHANGED_EVENT, ());
    records.overview()
}

// Window commands are async: creating a window from a sync command deadlocks on Windows.
#[tauri::command]
pub async fn close_reminder(window: WebviewWindow) -> Result<(), String> {
    reminder_window::close(&window).map_err(|error| error.to_string())
}

/// The reminder card's main action: logs the activity, then closes that toast. A logging
/// failure is reported in the log but must not trap the card on screen.
#[tauri::command]
pub async fn complete_reminder(
    app: AppHandle,
    window: WebviewWindow,
    records: State<'_, AppRecordsService>,
    category: CategoryKey,
) -> Result<(), String> {
    if let Err(error) = records.log(category, ActivitySource::Reminder) {
        log::error!(
            "could not record the {} reminder: {error}",
            category.as_str()
        );
    }
    let _ = app.emit(RECORDS_CHANGED_EVENT, ());
    reminder_window::close(&window).map_err(|error| error.to_string())
}

#[tauri::command]
pub fn set_toast_card_bounds(
    window: WebviewWindow,
    stack: State<'_, ToastStack>,
    bounds: CardBounds,
) {
    stack.set_card(window.label(), bounds);
}

#[tauri::command]
pub async fn snooze_reminder(
    window: WebviewWindow,
    scheduler: State<'_, AppSchedulerService>,
    category: CategoryKey,
) -> Result<(), String> {
    scheduler.snooze(category);
    reminder_window::close(&window).map_err(|error| error.to_string())
}
