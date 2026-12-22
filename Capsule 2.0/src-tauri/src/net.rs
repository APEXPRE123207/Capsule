// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207)
// Licensed under the MIT License.

//! Lightweight HTTP helper for LRCLIB lyrics, Open-Meteo weather/geocoding,
//! IP geolocation, and Google Translate public endpoint.

use serde_json::{json, Value};
use std::time::Duration;

fn client() -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .user_agent("Capsule/2.0")
        .timeout(Duration::from_secs(12))
        .build()
        .map_err(|e| e.to_string())
}

pub async fn get_json(url: &str) -> Result<Value, String> {
    if !url.starts_with("https://") && !url.starts_with("http://") {
        return Err("Only HTTP(S) URLs are allowed".into());
    }
    let resp = client()?.get(url).send().await.map_err(|e| e.to_string())?;
    if !resp.status().is_success() {
        return Err(format!("HTTP {}", resp.status().as_u16()));
    }
    resp.json::<Value>().await.map_err(|e| e.to_string())
}

pub async fn fetch_lyrics(title: &str, artist: &str, duration_sec: Option<f64>) -> Result<Value, String> {
    let title = title.trim();
    let artist = artist.trim();
    if title.is_empty() {
        return Ok(json!({ "synced": "", "plain": "", "source": "none" }));
    }
    let http = client()?;

    // 1. Fast exact match via LRCLIB /api/get
    if !artist.is_empty() {
        let mut req = http
            .get("https://lrclib.net/api/get")
            .query(&[("track_name", title), ("artist_name", artist)]);
        if let Some(d) = duration_sec.filter(|v| *v > 0.0) {
            req = req.query(&[("duration", format!("{}", d.round() as u64))]);
        }
        if let Ok(resp) = req.send().await {
            if resp.status().is_success() {
                if let Ok(v) = resp.json::<Value>().await {
                    let synced = v.get("syncedLyrics").and_then(Value::as_str).unwrap_or("");
                    let plain = v.get("plainLyrics").and_then(Value::as_str).unwrap_or("");
                    if !synced.is_empty() || !plain.is_empty() {
                        return Ok(json!({ "synced": synced, "plain": plain, "source": "lrclib" }));
                    }
                }
            }
        }
    }

    // 2. Fallback search via LRCLIB /api/search
    let query = if artist.is_empty() {
        title.to_owned()
    } else {
        format!("{artist} {title}")
    };
    if let Ok(resp) = http
        .get("https://lrclib.net/api/search")
        .query(&[("q", query.as_str())])
        .send()
        .await
    {
        if resp.status().is_success() {
            if let Ok(Value::Array(items)) = resp.json::<Value>().await {
                let best = items
                    .iter()
                    .find(|it| {
                        let has_sync = it
                            .get("syncedLyrics")
                            .and_then(Value::as_str)
                            .is_some_and(|s| !s.trim().is_empty());
                        if !has_sync {
                            return false;
                        }
                        if let Some(target_d) = duration_sec.filter(|v| *v > 0.0) {
                            let item_d = it.get("duration").and_then(Value::as_f64).unwrap_or(0.0);
                            return item_d == 0.0 || (item_d - target_d).abs() <= 6.0;
                        }
                        true
                    })
                    .or_else(|| {
                        items.iter().find(|it| {
                            it.get("syncedLyrics")
                                .and_then(Value::as_str)
                                .is_some_and(|s| !s.trim().is_empty())
                        })
                    })
                    .or_else(|| items.first());

                if let Some(v) = best {
                    return Ok(json!({
                        "synced": v.get("syncedLyrics").and_then(Value::as_str).unwrap_or(""),
                        "plain": v.get("plainLyrics").and_then(Value::as_str).unwrap_or(""),
                        "source": "lrclib"
                    }));
                }
            }
        }
    }

    Ok(json!({ "synced": "", "plain": "", "source": "none" }))
}

pub async fn translate_google(text: &str, source: &str, target: &str) -> Result<Value, String> {
    if text.trim().is_empty() {
        return Ok(json!({ "text": "", "detectedSource": source }));
    }
    let src_low = source.trim().to_ascii_lowercase();
    let sl = match src_low.as_str() {
        "" | "auto" => "auto",
        "zh" => "zh-CN",
        other => other,
    };
    let tgt_low = target.trim().to_ascii_lowercase();
    let tl = match tgt_low.as_str() {
        "" | "auto" => "en",
        "zh" => "zh-CN",
        other => other,
    };
    let resp = client()?
        .get("https://translate.googleapis.com/translate_a/single")
        .query(&[
            ("client", "gtx"),
            ("sl", sl),
            ("tl", tl),
            ("dt", "t"),
            ("q", text),
        ])
        .send()
        .await
        .map_err(|e| e.to_string())?;
    if !resp.status().is_success() {
        return Err(format!("Translate HTTP {}", resp.status().as_u16()));
    }
    let payload: Value = resp.json().await.map_err(|e| e.to_string())?;
    let translated = payload
        .get(0)
        .and_then(Value::as_array)
        .map(|chunks| {
            chunks
                .iter()
                .filter_map(|c| c.get(0).and_then(Value::as_str))
                .collect::<String>()
        })
        .unwrap_or_default();
    let detected = payload
        .get(2)
        .and_then(Value::as_str)
        .unwrap_or(sl)
        .to_owned();
    Ok(json!({ "text": translated, "detectedSource": detected }))
}
