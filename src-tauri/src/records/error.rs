use std::fmt;

use serde::{Serialize, Serializer};

#[derive(Debug)]
pub enum RecordsError {
    Database(rusqlite::Error),
}

impl fmt::Display for RecordsError {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            RecordsError::Database(error) => write!(formatter, "records database error: {error}"),
        }
    }
}

impl std::error::Error for RecordsError {}

impl From<rusqlite::Error> for RecordsError {
    fn from(error: rusqlite::Error) -> Self {
        RecordsError::Database(error)
    }
}

/// Commands hand the frontend a plain message; the kind only matters inside Rust.
impl Serialize for RecordsError {
    fn serialize<S: Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        serializer.collect_str(self)
    }
}
