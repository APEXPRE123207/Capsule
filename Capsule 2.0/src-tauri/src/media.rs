// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207)
// Licensed under the MIT License.

//! Windows System Media Transport Controls (SMTC) integration.
//! Detects Spotify, browsers, Apple Music, VLC, and any SMTC-compatible player
//! with zero API credentials required.

#[cfg(not(windows))]
use serde_json::json;
use serde_json::Value;

#[cfg(windows)]
mod imp {
    use base64::{engine::general_purpose::STANDARD, Engine};
    #[cfg(not(windows))]
use serde_json::json;
use serde_json::Value;
    use std::sync::Mutex;
    use windows::Media::Control::{
        GlobalSystemMediaTransportControlsSession as Session,
        GlobalSystemMediaTransportControlsSessionManager as Manager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus as PlaybackStatus,
    };
    use windows::Storage::Streams::DataReader;

    static LAST_COVER_KEY: Mutex<(String, String)> = Mutex::new((String::new(), String::new()));

    fn read_thumbnail(session: &Session, cache_key: &str) -> String {
        if let Ok(guard) = LAST_COVER_KEY.lock() {
            if !cache_key.is_empty() && guard.0 == cache_key {
                return guard.1.clone();
            }
        }
        let Ok(props) = session.TryGetMediaPropertiesAsync().and_then(|op| op.get()) else {
            return String::new();
        };
        let Ok(thumb_ref) = props.Thumbnail() else {
            return String::new();
        };
        let Ok(stream) = thumb_ref.OpenReadAsync().and_then(|op| op.get()) else {
            return String::new();
        };
        let size = stream.Size().unwrap_or(0) as usize;
        if size == 0 || size > 4 * 1024 * 1024 {
            return String::new();
        }
        let Ok(reader) = DataReader::CreateDataReader(&stream) else {
            return String::new();
        };
        if reader.LoadAsync(size as u32).and_then(|op| op.get()).is_err() {
            return String::new();
        }
        let mut buf = vec![0u8; size];
        if reader.ReadBytes(&mut buf).is_err() {
            return String::new();
        }
        let mime = if buf.starts_with(&[0x89, 0x50, 0x4E, 0x47]) {
            "image/png"
        } else if buf.starts_with(b"RIFF") {
            "image/webp"
        } else {
            "image/jpeg"
        };
        let data_url = format!("data:{mime};base64,{}", STANDARD.encode(&buf));
        if let Ok(mut guard) = LAST_COVER_KEY.lock() {
            *guard = (cache_key.to_owned(), data_url.clone());
        }
        data_url
    }

    fn matches_whitelist(app_id: &str, whitelist: &[String]) -> bool {
        if whitelist.is_empty() {
            return true;
        }
        let low = app_id.to_ascii_lowercase();
        whitelist.iter().any(|w| low.contains(&w.to_ascii_lowercase()))
    }

    fn pick_session(manager: &Manager, whitelist: &[String]) -> Option<Session> {
        let mut sessions = Vec::new();
        if let Ok(list) = manager.GetSessions() {
            for s in list {
                let id = s.SourceAppUserModelId().map(|h| h.to_string()).unwrap_or_default();
                if matches_whitelist(&id, whitelist) {
                    sessions.push(s);
                }
            }
        }
        // Prefer actively playing session first
        if let Some(playing) = sessions.iter().find(|s| {
            s.GetPlaybackInfo()
                .and_then(|i| i.PlaybackStatus())
                .map(|st| st == PlaybackStatus::Playing)
                .unwrap_or(false)
        }) {
            return Some(playing.clone());
        }
        // Otherwise check current session if allowed
        if let Ok(cur) = manager.GetCurrentSession() {
            let id = cur.SourceAppUserModelId().map(|h| h.to_string()).unwrap_or_default();
            if matches_whitelist(&id, whitelist) {
                return Some(cur);
            }
        }
        sessions.into_iter().next()
    }

    pub fn get_sessions() -> Vec<Value> {
        let Ok(manager) = Manager::RequestAsync().and_then(|op| op.get()) else {
            return Vec::new();
        };
        let Ok(list) = manager.GetSessions() else {
            return Vec::new();
        };
        let mut out = Vec::new();
        for s in list {
            let app_id = s.SourceAppUserModelId().map(|h| h.to_string()).unwrap_or_default();
            let playing = s
                .GetPlaybackInfo()
                .and_then(|i| i.PlaybackStatus())
                .map(|st| st == PlaybackStatus::Playing)
                .unwrap_or(false);
            let title = s
                .TryGetMediaPropertiesAsync()
                .and_then(|op| op.get())
                .and_then(|p| p.Title())
                .map(|h| h.to_string())
                .unwrap_or_default();
            out.push(json!({
                "appId": app_id,
                "isPlaying": playing,
                "title": title,
            }));
        }
        out
    }

    pub fn current(whitelist: &[String]) -> Value {
        let Ok(manager) = Manager::RequestAsync().and_then(|op| op.get()) else {
            return json!({ "active": false });
        };
        let Some(session) = pick_session(&manager, whitelist) else {
            return json!({ "active": false });
        };
        let app_id = session
            .SourceAppUserModelId()
            .map(|h| h.to_string())
            .unwrap_or_default();
        let props = match session.TryGetMediaPropertiesAsync().and_then(|op| op.get()) {
            Ok(p) => p,
            Err(_) => return json!({ "active": false }),
        };
        let title = props.Title().map(|h| h.to_string()).unwrap_or_default();
        let artist = props.Artist().map(|h| h.to_string()).unwrap_or_default();
        let album = props.AlbumTitle().map(|h| h.to_string()).unwrap_or_default();
        if title.trim().is_empty() && artist.trim().is_empty() {
            return json!({ "active": false });
        }
        let is_playing = session
            .GetPlaybackInfo()
            .and_then(|i| i.PlaybackStatus())
            .map(|st| st == PlaybackStatus::Playing)
            .unwrap_or(false);

        let (position_ms, duration_ms) = if let Ok(tl) = session.GetTimelineProperties() {
            let start = tl.StartTime().map(|t| t.Duration / 10_000).unwrap_or(0);
            let end = tl.EndTime().map(|t| t.Duration / 10_000).unwrap_or(0);
            let pos = tl.Position().map(|t| t.Duration / 10_000).unwrap_or(0);
            let dur = (end - start).max(0);
            let rel = (pos - start).clamp(0, dur.max(pos));
            (rel, dur)
        } else {
            (0, 0)
        };

        let cache_key = format!("{app_id}|{title}|{artist}|{album}");
        let cover = read_thumbnail(&session, &cache_key);

        json!({
            "active": true,
            "appId": app_id,
            "title": title,
            "artist": artist,
            "album": album,
            "isPlaying": is_playing,
            "positionMs": position_ms,
            "durationMs": duration_ms,
            "cover": cover,
        })
    }

    pub fn control(action: &str, value_ms: Option<i64>, whitelist: &[String]) -> Result<bool, String> {
        let manager = Manager::RequestAsync().and_then(|op| op.get()).map_err(|e| e.to_string())?;
        let Some(session) = pick_session(&manager, whitelist) else {
            return Ok(false);
        };
        let ok = match action {
            "toggle" => session.TryTogglePlayPauseAsync().and_then(|op| op.get()).unwrap_or(false),
            "play" => session.TryPlayAsync().and_then(|op| op.get()).unwrap_or(false),
            "pause" => session.TryPauseAsync().and_then(|op| op.get()).unwrap_or(false),
            "next" => session.TrySkipNextAsync().and_then(|op| op.get()).unwrap_or(false),
            "prev" => session.TrySkipPreviousAsync().and_then(|op| op.get()).unwrap_or(false),
            "seek" => {
                if let Some(ms) = value_ms {
                    let ticks = ms.max(0) * 10_000;
                    session
                        .TryChangePlaybackPositionAsync(ticks)
                        .and_then(|op| op.get())
                        .unwrap_or(false)
                } else {
                    false
                }
            }
            _ => false,
        };
        Ok(ok)
    }
}

pub fn current(whitelist: &[String]) -> Value {
    #[cfg(windows)]
    {
        imp::current(whitelist)
    }
    #[cfg(not(windows))]
    {
        let _ = whitelist;
        json!({ "active": false })
    }
}

pub fn sessions() -> Vec<Value> {
    #[cfg(windows)]
    {
        imp::get_sessions()
    }
    #[cfg(not(windows))]
    {
        Vec::new()
    }
}

pub fn control(action: &str, value_ms: Option<i64>, whitelist: &[String]) -> Result<bool, String> {
    #[cfg(windows)]
    {
        imp::control(action, value_ms, whitelist)
    }
    #[cfg(not(windows))]
    {
        let _ = (action, value_ms, whitelist);
        Ok(false)
    }
}
