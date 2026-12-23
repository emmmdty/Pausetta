use std::collections::HashMap;
use std::path::Path;
use std::sync::{Mutex, MutexGuard, PoisonError};
use std::time::Duration;

use chrono::{DateTime, NaiveDate, Utc};
use rusqlite::{params, Connection};

use super::error::RecordsError;
use super::model::{ActivitySource, CategoryCounts};
use crate::settings::model::CategoryKey;

pub trait RecordsRepository: Send + Sync {
    fn log(
        &self,
        category: CategoryKey,
        source: ActivitySource,
        occurred_at: DateTime<Utc>,
        local_date: NaiveDate,
    ) -> Result<(), RecordsError>;

    /// Totals per local day for every day on or after `start_date`, keyed by the date.
    fn counts_since(
        &self,
        start_date: NaiveDate,
    ) -> Result<HashMap<NaiveDate, CategoryCounts>, RecordsError>;
}

const DATE_FORMAT: &str = "%Y-%m-%d";

// Records live in the same SQLite file as settings, in their own table, so a settings
// migration can never touch them and the activity log needs no schema versioning of its own.
const SCHEMA: &str = "
    CREATE TABLE IF NOT EXISTS activity_log (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        category    TEXT NOT NULL,
        source      TEXT NOT NULL,
        occurred_at TEXT NOT NULL,
        local_date  TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_activity_log_local_date ON activity_log (local_date);
";

pub struct SqliteRecordsRepository {
    connection: Mutex<Connection>,
}

impl SqliteRecordsRepository {
    pub fn open(path: &Path) -> Result<Self, RecordsError> {
        Self::initialize(Connection::open(path)?)
    }

    #[cfg(test)]
    pub fn open_in_memory() -> Result<Self, RecordsError> {
        Self::initialize(Connection::open_in_memory()?)
    }

    fn initialize(connection: Connection) -> Result<Self, RecordsError> {
        // The settings repository writes to the same file through its own connection.
        // Waiting briefly beats failing with SQLITE_BUSY if both write in the same instant.
        connection.busy_timeout(Duration::from_secs(2))?;
        connection.execute_batch(SCHEMA)?;
        Ok(Self {
            connection: Mutex::new(connection),
        })
    }

    /// A panic mid-query leaves the connection usable; logging must not stay broken for
    /// the rest of the session because one earlier call panicked.
    fn lock(&self) -> MutexGuard<'_, Connection> {
        self.connection
            .lock()
            .unwrap_or_else(PoisonError::into_inner)
    }
}

impl RecordsRepository for SqliteRecordsRepository {
    fn log(
        &self,
        category: CategoryKey,
        source: ActivitySource,
        occurred_at: DateTime<Utc>,
        local_date: NaiveDate,
    ) -> Result<(), RecordsError> {
        self.lock().execute(
            "INSERT INTO activity_log (category, source, occurred_at, local_date)
             VALUES (?1, ?2, ?3, ?4)",
            params![
                category.as_str(),
                source.as_str(),
                occurred_at.to_rfc3339(),
                local_date.format(DATE_FORMAT).to_string(),
            ],
        )?;
        Ok(())
    }

    fn counts_since(
        &self,
        start_date: NaiveDate,
    ) -> Result<HashMap<NaiveDate, CategoryCounts>, RecordsError> {
        let connection = self.lock();
        let mut statement = connection.prepare_cached(
            "SELECT local_date, category, COUNT(*)
             FROM activity_log
             WHERE local_date >= ?1
             GROUP BY local_date, category",
        )?;
        let rows = statement.query_map([start_date.format(DATE_FORMAT).to_string()], |row| {
            Ok((
                row.get::<_, String>(0)?,
                row.get::<_, String>(1)?,
                row.get::<_, u32>(2)?,
            ))
        })?;

        let mut counts: HashMap<NaiveDate, CategoryCounts> = HashMap::new();
        for row in rows {
            let (date_text, category_key, count) = row?;
            let date = NaiveDate::parse_from_str(&date_text, DATE_FORMAT);
            let category = CategoryKey::from_key(&category_key);
            let (Ok(date), Some(category)) = (date, category) else {
                log::warn!(
                    "ignoring unreadable activity row: date '{date_text}', category '{category_key}'"
                );
                continue;
            };
            *counts.entry(date).or_default().get_mut(category) += count;
        }
        Ok(counts)
    }
}

#[cfg(test)]
mod tests {
    use chrono::TimeZone;

    use super::*;

    fn date(day: u32) -> NaiveDate {
        NaiveDate::from_ymd_opt(2026, 1, day).unwrap()
    }

    fn noon_utc(day: u32) -> DateTime<Utc> {
        Utc.with_ymd_and_hms(2026, 1, day, 12, 0, 0).unwrap()
    }

    fn repository() -> SqliteRecordsRepository {
        SqliteRecordsRepository::open_in_memory().unwrap()
    }

    #[test]
    fn logs_are_counted_per_day_and_category() {
        let repository = repository();
        repository
            .log(
                CategoryKey::Hydration,
                ActivitySource::Manual,
                noon_utc(15),
                date(15),
            )
            .unwrap();
        repository
            .log(
                CategoryKey::Hydration,
                ActivitySource::Reminder,
                noon_utc(15),
                date(15),
            )
            .unwrap();
        repository
            .log(
                CategoryKey::Eye,
                ActivitySource::Reminder,
                noon_utc(14),
                date(14),
            )
            .unwrap();

        let counts = repository.counts_since(date(14)).unwrap();

        assert_eq!(counts[&date(15)].hydration, 2);
        assert_eq!(counts[&date(15)].eye, 0);
        assert_eq!(counts[&date(14)].eye, 1);
        assert_eq!(counts[&date(14)].hydration, 0);
    }

    #[test]
    fn counts_since_excludes_older_days() {
        let repository = repository();
        repository
            .log(
                CategoryKey::Eye,
                ActivitySource::Reminder,
                noon_utc(8),
                date(8),
            )
            .unwrap();
        repository
            .log(
                CategoryKey::Eye,
                ActivitySource::Reminder,
                noon_utc(9),
                date(9),
            )
            .unwrap();

        let counts = repository.counts_since(date(9)).unwrap();

        assert!(!counts.contains_key(&date(8)));
        assert_eq!(counts[&date(9)].eye, 1);
    }

    #[test]
    fn unreadable_rows_are_skipped_instead_of_failing_the_history() {
        let repository = repository();
        repository
            .log(
                CategoryKey::Movement,
                ActivitySource::Reminder,
                noon_utc(15),
                date(15),
            )
            .unwrap();
        repository
            .lock()
            .execute(
                "INSERT INTO activity_log (category, source, occurred_at, local_date)
                 VALUES ('unknown', 'manual', 'not-a-date', '2026-01-15')",
                [],
            )
            .unwrap();
        repository
            .lock()
            .execute(
                "INSERT INTO activity_log (category, source, occurred_at, local_date)
                 VALUES ('eye', 'manual', '2026-01-15T12:00:00Z', 'not-a-date')",
                [],
            )
            .unwrap();

        let counts = repository.counts_since(date(15)).unwrap();

        assert_eq!(counts[&date(15)].movement, 1);
        assert_eq!(counts[&date(15)].eye, 0);
    }
}
