/// The languages user-facing Rust text (tray menu, dialogs, window titles) is written in.
/// Mirrors src/i18n/index.js: anything starting with "zh" gets Simplified Chinese, and
/// everything else falls back to English.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Locale {
    En,
    ZhCn,
}

impl Locale {
    pub fn from_system() -> Self {
        Self::from_tag(&sys_locale::get_locale().unwrap_or_default())
    }

    pub fn from_tag(tag: &str) -> Self {
        if tag.to_ascii_lowercase().starts_with("zh") {
            Locale::ZhCn
        } else {
            Locale::En
        }
    }

    /// The tag injected into the webview, where the frontend dictionaries are keyed by it.
    pub fn tag(&self) -> &'static str {
        match self {
            Locale::En => "en",
            Locale::ZhCn => "zh-CN",
        }
    }

    pub fn text<'a>(&self, en: &'a str, zh: &'a str) -> &'a str {
        match self {
            Locale::En => en,
            Locale::ZhCn => zh,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn any_chinese_tag_maps_to_simplified_chinese() {
        assert_eq!(Locale::from_tag("zh-CN"), Locale::ZhCn);
        assert_eq!(Locale::from_tag("zh-Hans-CN"), Locale::ZhCn);
        assert_eq!(Locale::from_tag("ZH-tw"), Locale::ZhCn);
    }

    #[test]
    fn other_languages_fall_back_to_english() {
        assert_eq!(Locale::from_tag("en-US"), Locale::En);
        assert_eq!(Locale::from_tag("ja-JP"), Locale::En);
        assert_eq!(Locale::from_tag(""), Locale::En);
    }

    #[test]
    fn picks_text_for_the_locale_and_exposes_the_frontend_tag() {
        assert_eq!(Locale::En.text("Records", "记录"), "Records");
        assert_eq!(Locale::ZhCn.text("Records", "记录"), "记录");
        assert_eq!(Locale::En.tag(), "en");
        assert_eq!(Locale::ZhCn.tag(), "zh-CN");
    }
}
