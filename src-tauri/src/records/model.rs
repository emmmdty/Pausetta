use serde::{Deserialize, Serialize};

use crate::settings::model::CategoryKey;

/// How many days the Records view shows, today included.
pub const HISTORY_DAYS: usize = 7;

/// Where a logged activity came from: the reminder card's main action, or a manual tap
/// (the tray's "Log a glass of water" / the Records view's "+1 glass").
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ActivitySource {
    Reminder,
    Manual,
}

impl ActivitySource {
    pub fn as_str(&self) -> &'static str {
        match self {
            ActivitySource::Reminder => "reminder",
            ActivitySource::Manual => "manual",
        }
    }
}

/// One counter per reminder category. Hydration counts glasses; the other categories
/// count completed reminders. Amounts are deliberately not tracked.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct CategoryCounts {
    pub eye: u32,
    pub posture: u32,
    pub movement: u32,
    pub hydration: u32,
}

impl CategoryCounts {
    pub fn get_mut(&mut self, key: CategoryKey) -> &mut u32 {
        match key {
            CategoryKey::Eye => &mut self.eye,
            CategoryKey::Posture => &mut self.posture,
            CategoryKey::Movement => &mut self.movement,
            CategoryKey::Hydration => &mut self.hydration,
        }
    }
}

/// Totals for one local calendar day. `date` is "YYYY-MM-DD" in the machine's local zone.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DayRecord {
    pub date: String,
    pub counts: CategoryCounts,
}

/// What the Records view needs: today's local date and one entry per day, newest first.
/// Days without any activity are included with zero counts so the history never has gaps.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RecordsOverview {
    pub today: String,
    pub days: Vec<DayRecord>,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn counts_are_kept_separately_per_category() {
        let mut counts = CategoryCounts::default();
        for key in CategoryKey::ALL {
            *counts.get_mut(key) += 1;
        }

        assert_eq!(
            counts,
            CategoryCounts {
                eye: 1,
                posture: 1,
                movement: 1,
                hydration: 1,
            }
        );
    }

    #[test]
    fn sources_serialize_to_the_keys_stored_in_the_database() {
        assert_eq!(ActivitySource::Reminder.as_str(), "reminder");
        assert_eq!(ActivitySource::Manual.as_str(), "manual");
    }
}
