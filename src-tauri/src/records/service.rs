use chrono::{DateTime, Duration, Local, Utc};

use super::error::RecordsError;
use super::model::{ActivitySource, DayRecord, RecordsOverview, HISTORY_DAYS};
use super::repository::RecordsRepository;
use crate::settings::model::CategoryKey;

const DATE_FORMAT: &str = "%Y-%m-%d";

/// Owns the activity log: appending entries and turning them into the day-by-day view
/// the Records screen shows. Local dates are computed here, once, so the database never
/// has to know about time zones.
pub struct RecordsService<R: RecordsRepository> {
    repository: R,
}

impl<R: RecordsRepository> RecordsService<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub fn log(&self, category: CategoryKey, source: ActivitySource) -> Result<(), RecordsError> {
        self.log_at(category, source, Utc::now())
    }

    pub fn overview(&self) -> Result<RecordsOverview, RecordsError> {
        self.overview_at(Utc::now())
    }

    fn log_at(
        &self,
        category: CategoryKey,
        source: ActivitySource,
        now: DateTime<Utc>,
    ) -> Result<(), RecordsError> {
        let local_date = now.with_timezone(&Local).date_naive();
        self.repository.log(category, source, now, local_date)
    }

    fn overview_at(&self, now: DateTime<Utc>) -> Result<RecordsOverview, RecordsError> {
        let today = now.with_timezone(&Local).date_naive();
        let start = today - Duration::days(HISTORY_DAYS as i64 - 1);
        let counts = self.repository.counts_since(start)?;
        let days = (0..HISTORY_DAYS)
            .map(|offset| today - Duration::days(offset as i64))
            .map(|date| DayRecord {
                date: date.format(DATE_FORMAT).to_string(),
                counts: counts.get(&date).cloned().unwrap_or_default(),
            })
            .collect();
        Ok(RecordsOverview {
            today: today.format(DATE_FORMAT).to_string(),
            days,
        })
    }
}

#[cfg(test)]
mod tests {
    use chrono::TimeZone;

    use super::*;
    use crate::records::repository::SqliteRecordsRepository;

    type TestRecords = RecordsService<SqliteRecordsRepository>;

    fn service() -> TestRecords {
        RecordsService::new(SqliteRecordsRepository::open_in_memory().unwrap())
    }

    /// Noon local time on 2026-01-15, so an event can never land on a neighbouring day
    /// because of a daylight-saving shift.
    fn local_noon(day: u32) -> DateTime<Utc> {
        Local
            .with_ymd_and_hms(2026, 1, day, 12, 0, 0)
            .single()
            .unwrap()
            .with_timezone(&Utc)
    }

    #[test]
    fn an_empty_log_still_shows_a_full_week_of_zeroes() {
        let overview = service().overview_at(local_noon(15)).unwrap();

        assert_eq!(overview.today, "2026-01-15");
        assert_eq!(overview.days.len(), HISTORY_DAYS);
        assert_eq!(overview.days[0].date, "2026-01-15");
        assert_eq!(overview.days[6].date, "2026-01-09");
        assert!(overview
            .days
            .iter()
            .all(|day| day.counts == Default::default()));
    }

    #[test]
    fn logs_show_up_on_their_local_day_newest_first() {
        let service = service();
        service
            .log_at(
                CategoryKey::Hydration,
                ActivitySource::Manual,
                local_noon(15),
            )
            .unwrap();
        service
            .log_at(
                CategoryKey::Hydration,
                ActivitySource::Reminder,
                local_noon(15),
            )
            .unwrap();
        service
            .log_at(CategoryKey::Eye, ActivitySource::Reminder, local_noon(14))
            .unwrap();

        let overview = service.overview_at(local_noon(15)).unwrap();

        assert_eq!(overview.days[0].counts.hydration, 2);
        assert_eq!(overview.days[0].counts.eye, 0);
        assert_eq!(overview.days[1].date, "2026-01-14");
        assert_eq!(overview.days[1].counts.eye, 1);
        assert_eq!(overview.days[1].counts.hydration, 0);
    }

    #[test]
    fn entries_older_than_the_week_are_left_out() {
        let service = service();
        service
            .log_at(CategoryKey::Eye, ActivitySource::Reminder, local_noon(8))
            .unwrap();
        service
            .log_at(CategoryKey::Eye, ActivitySource::Reminder, local_noon(9))
            .unwrap();

        let overview = service.overview_at(local_noon(15)).unwrap();

        assert_eq!(overview.days.len(), HISTORY_DAYS);
        assert_eq!(overview.days[6].date, "2026-01-09");
        assert_eq!(overview.days[6].counts.eye, 1);
        assert!(overview.days.iter().all(|day| day.date != "2026-01-08"));
    }
}
