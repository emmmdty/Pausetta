/// Reader interface for "would a reminder interrupt the user right now?".
/// Keeping it a trait lets the scheduler be tested without a real desktop session.
pub trait FocusDetector: Send + Sync {
    /// True while a full-screen app, presentation, or call (microphone/camera in use) is active.
    fn is_busy(&self) -> bool;
}

pub struct SystemFocusDetector;

impl FocusDetector for SystemFocusDetector {
    /// Any failure to read the OS state counts as "not busy": a reminder that silently
    /// never fires is worse than one that interrupts a full-screen video.
    fn is_busy(&self) -> bool {
        platform::is_busy()
    }
}

#[cfg(windows)]
mod platform {
    use windows_sys::Win32::UI::Shell::{
        SHQueryUserNotificationState, QUERY_USER_NOTIFICATION_STATE, QUNS_BUSY,
        QUNS_PRESENTATION_MODE, QUNS_RUNNING_D3D_FULL_SCREEN,
    };
    use winreg::enums::{HKEY_CURRENT_USER, KEY_READ};
    use winreg::RegKey;

    const CONSENT_STORE: &str =
        r"Software\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore";

    pub fn is_busy() -> bool {
        is_shell_busy() || device_in_use("microphone") || device_in_use("webcam")
    }

    /// Windows' own "would a notification be rude right now?" answer: QUNS_BUSY covers a
    /// full-screen app, QUNS_RUNNING_D3D_FULL_SCREEN a full-screen game, and
    /// QUNS_PRESENTATION_MODE presentation settings.
    fn is_shell_busy() -> bool {
        let mut state: QUERY_USER_NOTIFICATION_STATE = 0;
        // SAFETY: `state` is a valid, writable out-pointer for the duration of the call.
        let result = unsafe { SHQueryUserNotificationState(&mut state) };
        result == 0
            && matches!(
                state,
                QUNS_BUSY | QUNS_RUNNING_D3D_FULL_SCREEN | QUNS_PRESENTATION_MODE
            )
    }

    /// Windows 10/11 record when an app last started and stopped using a privacy device
    /// under ConsentStore. A non-zero start with a zero stop means it is in use right now.
    fn device_in_use(device: &str) -> bool {
        let path = format!(r"{CONSENT_STORE}\{device}");
        let Ok(root) = RegKey::predef(HKEY_CURRENT_USER).open_subkey_with_flags(path, KEY_READ)
        else {
            return false;
        };
        key_has_active_use(&root, 0)
    }

    fn key_has_active_use(key: &RegKey, depth: u32) -> bool {
        let start = read_timestamp(key, "LastUsedTimeStart");
        let stop = read_timestamp(key, "LastUsedTimeStop");
        if is_active_use(start, stop) {
            return true;
        }
        if depth >= 3 {
            return false;
        }
        key.enum_keys().flatten().any(|name| {
            key.open_subkey_with_flags(&name, KEY_READ)
                .is_ok_and(|subkey| key_has_active_use(&subkey, depth + 1))
        })
    }

    fn read_timestamp(key: &RegKey, name: &str) -> u64 {
        key.get_raw_value(name)
            .map(|value| bytes_to_u64(&value.bytes))
            .unwrap_or(0)
    }

    fn bytes_to_u64(bytes: &[u8]) -> u64 {
        let mut buffer = [0u8; 8];
        let length = bytes.len().min(8);
        buffer[..length].copy_from_slice(&bytes[..length]);
        u64::from_le_bytes(buffer)
    }

    /// A start time of zero means the device was never used; a stop of zero means it has
    /// not stopped since the last start.
    fn is_active_use(start: u64, stop: u64) -> bool {
        start != 0 && stop == 0
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn active_use_is_a_started_timestamp_with_no_stop() {
            assert!(is_active_use(1_700_000_000, 0));
            assert!(!is_active_use(1_700_000_000, 1_700_000_100));
            assert!(!is_active_use(0, 0));
        }

        #[test]
        fn timestamps_are_read_as_little_endian_qwords() {
            assert_eq!(
                bytes_to_u64(&[0x78, 0x56, 0x34, 0x12, 0, 0, 0, 0]),
                0x1234_5678
            );
            assert_eq!(bytes_to_u64(&[]), 0);
        }
    }
}

#[cfg(not(windows))]
mod platform {
    /// Full-screen and call detection is Windows-only for now; elsewhere reminders keep
    /// firing rather than guessing.
    pub fn is_busy() -> bool {
        false
    }
}
