//! The computer's own calendars: Windows' appointment store (Windows' Calendar app, and the accounts added to Windows
//! that sync there), read-only. Windows asks nothing of a desktop app here: Settings → Privacy & security → Calendar
//! decides. Sympony's own events and calendar links don't need any of this. Events go out as macOS's do (`provider`
//! "mac": the frontend's name for the computer's calendars).
use ::windows::ApplicationModel::Appointments::{AppointmentManager, AppointmentProperties, AppointmentStore, AppointmentStoreAccessType, FindAppointmentsOptions};
use ::windows::Foundation::{DateTime, TimeSpan};
use serde_json::{json, Value};
use std::collections::HashMap;

/// FILETIME's 1601 to Unix' 1970, in ms.
const FROM_1601_MS: i64 = 11_644_473_600_000;

fn store() -> Option<AppointmentStore> {
    super::mta();
    AppointmentManager::RequestStoreAsync(AppointmentStoreAccessType::AllCalendarsReadOnly).and_then(|op| op.join()).ok()
}

/// The permission now, for the log.
pub fn status_name() -> &'static str {
    if store().is_some() {
        "full"
    } else {
        "denied"
    }
}

/// `"granted" | "denied" | "notAsked"`, as on macOS (Windows never asks: granted or denied).
pub fn perm_status() -> &'static str {
    if store().is_some() {
        "granted"
    } else {
        "denied"
    }
}

/// Nothing to ask on Windows.
pub fn request() {}

pub fn access() -> bool {
    store().is_some()
}

/// What Open Calendar opens.
#[derive(Debug, PartialEq, Eq)]
enum Pick {
    /// Windows' Calendar app (Mail and Calendar) at today: it shows the appointments and takes `outlookcal:`
    Today,
    /// the new Outlook, which replaced it (the app id of the one that takes `ms-outlook:`): it has no appointments
    /// provider and doesn't take `outlookcal:`, so `ShowTimeFrameAsync` "works" there without opening anything. Opened
    /// by its app id, as the Start menu opens it (an `ms-outlook:` link only starts it in the background, with no
    /// window); its Calendar is a click away.
    Outlook(String),
    Nothing,
}

/// From which apps take which links (`handler`): the Calendar app while it's there, else the new Outlook.
fn pick(handler: impl Fn(&str) -> Option<String>) -> Pick {
    if handler("outlookcal").is_some() {
        Pick::Today
    } else if let Some(id) = handler("ms-outlook") {
        Pick::Outlook(id)
    } else {
        Pick::Nothing
    }
}

/// Opens the calendar app (`Pick`). Nothing when there's none. It waits on WinRT: not on a UI thread.
pub fn open_app() {
    super::mta();
    match pick(handler) {
        Pick::Today => {
            let unix_ms = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_millis() as i64);
            let now = DateTime { UniversalTime: (unix_ms + FROM_1601_MS) * 10_000 };
            let day = TimeSpan { Duration: 24 * 60 * 60 * 10_000_000 };
            if AppointmentManager::ShowTimeFrameAsync(now, day).and_then(|op| op.join()).is_err() {
                super::shell::open("outlookcal:");
            }
        }
        Pick::Outlook(id) => {
            super::shell::open(&format!("shell:AppsFolder\\{id}"));
        }
        Pick::Nothing => {}
    }
}

/// The app that takes `scheme:` links, by its app id (AUMID). Windows' own answer, so a packaged app (Outlook) counts
/// too: those aren't under `HKEY_CLASSES_ROOT`.
fn handler(scheme: &str) -> Option<String> {
    use ::windows::core::HSTRING;
    use ::windows::System::Launcher;
    let apps = Launcher::FindUriSchemeHandlersAsync(&HSTRING::from(scheme)).and_then(|op| op.join()).ok()?;
    let id = apps.GetAt(0).ok()?.AppUserModelId().ok()?.to_string();
    (!id.is_empty()).then_some(id)
}

fn ms(d: DateTime) -> i64 {
    d.UniversalTime / 10_000 - FROM_1601_MS
}

/// Events overlapping `[from, to)` (ms) in the calendar's shape; none without access. A repeating event comes as each
/// of its times.
pub fn events(from: i64, to: i64) -> Vec<Value> {
    let Some(store) = store() else { return vec![] };
    let found = (|| -> ::windows::core::Result<_> {
        let opts = FindAppointmentsOptions::new()?;
        let want = opts.FetchProperties()?;
        for p in [
            AppointmentProperties::Subject()?,
            AppointmentProperties::StartTime()?,
            AppointmentProperties::Duration()?,
            AppointmentProperties::AllDay()?,
            AppointmentProperties::Location()?,
            AppointmentProperties::Details()?,
            AppointmentProperties::Uri()?,
            AppointmentProperties::Organizer()?,
            AppointmentProperties::Recurrence()?,
            AppointmentProperties::IsCanceledMeeting()?,
        ] {
            want.Append(&p)?;
        }
        let start = DateTime { UniversalTime: (from + FROM_1601_MS) * 10_000 };
        let span = TimeSpan { Duration: (to - from).max(0) * 10_000 };
        store.FindAppointmentsAsyncWithOptions(start, span, &opts)?.join()
    })();
    let Ok(found) = found else { return vec![] };
    // each calendar's name and colour, looked up once
    let mut calendars: HashMap<String, (String, Option<String>)> = HashMap::new();
    let mut out = vec![];
    for a in found {
        if a.IsCanceledMeeting().unwrap_or(false) {
            continue;
        }
        let (Ok(start), Ok(length)) = (a.StartTime(), a.Duration()) else { continue };
        let s = ms(start);
        let end = s + length.Duration / 10_000;
        let cal_id = a.CalendarId().map(|h| h.to_string()).unwrap_or_default();
        let (source, color) = calendars
            .entry(cal_id.clone())
            .or_insert_with(|| {
                let cal = store.GetAppointmentCalendarAsync(&cal_id.clone().into()).and_then(|op| op.join()).ok();
                let name = cal.as_ref().and_then(|c| c.DisplayName().ok()).map(|n| n.to_string()).unwrap_or_default();
                let color = cal.and_then(|c| c.DisplayColor().ok()).map(|c| format!("#{:02x}{:02x}{:02x}", c.R, c.G, c.B));
                (name, color)
            })
            .clone();
        let id = a.LocalId().map(|h| h.to_string()).unwrap_or_default();
        let text = |r: ::windows::core::Result<::windows::core::HSTRING>| r.map(|h| h.to_string()).unwrap_or_default();
        let details = text(a.Details());
        out.push(json!({
            "id": format!("mac|{id}|{s}"),
            "uid": a.RoamingId().ok().map(|h| h.to_string()).filter(|r| !r.is_empty()).unwrap_or(id),
            "title": text(a.Subject()), "start": s, "end": end, "allDay": a.AllDay().unwrap_or(false),
            "location": text(a.Location()),
            "description": (!details.is_empty()).then_some(details),
            "url": a.Uri().ok().and_then(|u| u.AbsoluteUri().ok()).map(|u| u.to_string()),
            "organizer": a.Organizer().ok().and_then(|o| o.DisplayName().ok()).map(|n| n.to_string()).filter(|n| !n.is_empty()),
            "color": color, "source": source, "provider": "mac",
            "repeat": a.Recurrence().is_ok().then_some("repeats"),
        }));
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    const OUTLOOK: &str = "Microsoft.OutlookForWindows_8wekyb3d8bbwe!Microsoft.OutlookforWindows";

    #[test]
    fn the_calendar_app_first_then_the_new_outlook() {
        let only = |scheme: &'static str, id: &'static str| move |s: &str| (s == scheme).then(|| id.to_string());
        assert_eq!(pick(|_| Some("app".into())), Pick::Today);
        assert_eq!(pick(only("outlookcal", "microsoft.windowscommunicationsapps_8wekyb3d8bbwe!microsoft.windowslive.calendar")), Pick::Today);
        assert_eq!(pick(only("ms-outlook", OUTLOOK)), Pick::Outlook(OUTLOOK.into()));
        assert_eq!(pick(|_| None), Pick::Nothing);
    }

    #[test]
    fn a_scheme_no_app_takes_has_no_handler() {
        super::super::mta();
        assert_eq!(handler("sympony-no-such-scheme-20261130"), None);
    }
}
