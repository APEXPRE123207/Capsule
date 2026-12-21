// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207)
// Licensed under the MIT License.

//! Low-overhead clipboard monitoring using Windows GetClipboardSequenceNumber.
//! Only reads clipboard text when the OS sequence number actually changes.

use crate::state::AppState;
use serde_json::{json, Value};
use std::time::{SystemTime, UNIX_EPOCH};

const MAX_ITEMS: usize = 100;

fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

pub fn sequence_number() -> u32 {
    #[cfg(windows)]
    unsafe {
        windows_sys::Win32::System::DataExchange::GetClipboardSequenceNumber()
    }
    #[cfg(not(windows))]
    {
        0
    }
}

pub fn is_sensitive(text: &str) -> bool {
    let trimmed = text.trim();
    if trimmed.is_empty() || trimmed.len() > 2000 {
        return false;
    }
    let lower = trimmed.to_ascii_lowercase();
    let secret_prefixes = [
        "sk-",
        "ghp_",
        "gho_",
        "github_pat_",
        "akia",
        "xoxb-",
        "xoxp-",
        "aiza",
        "-----begin ",
        "bearer ",
    ];
    if secret_prefixes.iter().any(|p| lower.starts_with(p)) {
        return true;
    }
    if lower.contains("password=") || lower.contains("api_key=") || lower.contains("secret=") {
        return true;
    }
    // Basic Luhn-length card number check (13-19 digits, spaces/dashes allowed)
    let digits: Vec<u8> = trimmed
        .bytes()
        .filter(|b| b.is_ascii_digit())
        .collect();
    if (13..=19).contains(&digits.len())
        && trimmed
            .bytes()
            .all(|b| b.is_ascii_digit() || b == b' ' || b == b'-')
    {
        let mut sum = 0u32;
        for (i, d) in digits.iter().rev().enumerate() {
            let mut n = (*d - b'0') as u32;
            if i % 2 == 1 {
                n *= 2;
                if n > 9 {
                    n -= 9;
                }
            }
            sum += n;
        }
        if sum % 10 == 0 {
            return true;
        }
    }
    false
}

/// Checks if the clipboard sequence number changed and records new text if so.
/// Returns Some(item) when a new entry was captured.
pub fn poll_if_changed(state: &AppState) -> Option<Value> {
    let enabled = state
        .get_setting("clipboardEnabled")
        .as_bool()
        .unwrap_or(true);
    if !enabled {
        return None;
    }
    let seq = sequence_number();
    {
        let mut last = state.last_clip_seq.lock().ok()?;
        if seq == 0 || seq == *last {
            return None;
        }
        *last = seq;
    }
    let mut cb = arboard::Clipboard::new().ok()?;
    let text = cb.get_text().ok()?;
    if text.trim().is_empty() || text.len() > 200_000 {
        return None;
    }
    let sensitive = is_sensitive(&text);
    let entry = json!({
        "id": now_ms(),
        "text": text,
        "timestamp": now_ms(),
        "pinned": false,
        "sensitive": sensitive,
    });
    let mut history = state.clip_history.lock().ok()?;
    if let Some(pos) = history
        .iter()
        .position(|v| v.get("text").and_then(Value::as_str) == Some(&text))
    {
        let was_pinned = history[pos]
            .get("pinned")
            .and_then(Value::as_bool)
            .unwrap_or(false);
        history.remove(pos);
        let mut updated = entry.clone();
        if let Some(obj) = updated.as_object_mut() {
            obj.insert("pinned".into(), json!(was_pinned));
        }
        history.insert(0, updated);
    } else {
        history.insert(0, entry.clone());
    }
    // Trim oldest non-pinned items past cap
    while history.len() > MAX_ITEMS {
        if let Some(idx) = history
            .iter()
            .rposition(|v| !v.get("pinned").and_then(Value::as_bool).unwrap_or(false))
        {
            history.remove(idx);
        } else {
            history.pop();
        }
    }
    drop(history);
    let _ = state.save_clip_history();
    Some(entry)
}

pub fn write_text(text: &str) -> Result<(), String> {
    arboard::Clipboard::new()
        .map_err(|e| e.to_string())?
        .set_text(text.to_owned())
        .map_err(|e| e.to_string())
}
