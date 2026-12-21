// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207)
// Licensed under the MIT License.

//! Single-file JSON settings and runtime state store for Capsule.

use serde_json::{json, Map, Value};
use std::fs;
use std::path::PathBuf;
use std::sync::Mutex;

pub struct AppState {
    pub data_dir: PathBuf,
    pub settings_path: PathBuf,
    pub settings: Mutex<Map<String, Value>>,
    pub last_clip_seq: Mutex<u32>,
    pub clip_history: Mutex<Vec<Value>>,
    pub ocr_history: Mutex<Vec<Value>>,
    pub manual_hidden: Mutex<bool>,
    pub current_state: Mutex<String>,
    pub shape_mode: Mutex<String>,
    pub window_scale: Mutex<f64>,
    pub custom_pos: Mutex<Option<(i32, i32)>>,
    pub always_on_top: Mutex<bool>,
    pub capture_active: Mutex<bool>,
}

fn default_settings() -> Map<String, Value> {
    let mut m = Map::new();
    // Onboarding & Core
    m.insert("firstLaunch".into(), json!(true));
    m.insert("showIntro".into(), json!(true));
    m.insert("splashBgColor".into(), json!("#000000"));

    // Appearance & Fonts
    m.insert("theme".into(), json!("dark"));
    m.insert("accent".into(), json!("#ffffff"));
    m.insert("opacity".into(), json!(100));
    m.insert("cornerRadius".into(), json!(26));
    m.insert("cornerStyle".into(), json!("rounded"));
    m.insert("scale".into(), json!(100));
    m.insert("uiFont".into(), json!("system"));
    m.insert("lyricsFont".into(), json!("system"));
    m.insert("animationSpeed".into(), json!("medium"));
    m.insert("springAnimation".into(), json!(true));
    m.insert("expandTabAnim".into(), json!(true));
    m.insert("maxExpandTabAnim".into(), json!(true));

    // Background Media
    m.insert("bgMedia".into(), json!(null));
    m.insert("bgOpacity".into(), json!(35));
    m.insert("bgBlur".into(), json!(4));
    m.insert("bgVideoFit".into(), json!("cover"));
    m.insert("bgVideoMuted".into(), json!(true));
    m.insert("bgVideoLoop".into(), json!(true));

    // Position, Shape & Behavior
    m.insert("shapeMode".into(), json!("pill"));
    m.insert("lockPosition".into(), json!(false));
    m.insert("clickToExpand".into(), json!(true));
    m.insert("autoCollapse".into(), json!(true));
    m.insert("alwaysOnTop".into(), json!(true));
    m.insert("hideFromCapture".into(), json!(false));
    m.insert("autoHideFullscreen".into(), json!(false));
    m.insert("hiddenProcesses".into(), json!([]));
    m.insert("hoverScreenshotMode".into(), json!("area"));
    m.insert("performanceMode".into(), json!(false));
    m.insert("autoStart".into(), json!(false));
    m.insert("windowPos".into(), json!(null));

    // Layout Customization
    m.insert("overviewClockStyle".into(), json!("classic"));
    m.insert(
        "expandLayout".into(),
        json!([
            { "id": "overview", "visible": true },
            { "id": "music", "visible": true },
            { "id": "translate", "visible": true },
            { "id": "monitor", "visible": true },
            { "id": "ocr", "visible": true }
        ]),
    );
    m.insert(
        "maxExpandLayout".into(),
        json!([
            { "id": "music", "visible": true },
            { "id": "album", "visible": true },
            { "id": "apps", "visible": true },
            { "id": "files", "visible": true },
            { "id": "clipboard", "visible": true },
            { "id": "toolbox", "visible": true },
            { "id": "ocr", "visible": true },
            { "id": "translate", "visible": true },
            { "id": "favorites", "visible": true },
            { "id": "settings", "visible": true }
        ]),
    );

    // Album Carousel
    m.insert("albumItems".into(), json!([]));
    m.insert("albumAutoplay".into(), json!(true));
    m.insert("albumIntervalSec".into(), json!(8));
    m.insert("albumFilter".into(), json!("all"));

    // Sound & Notifications
    m.insert("globalVolume".into(), json!(80));
    m.insert("notifySound".into(), json!(false));
    m.insert("notifyDurationSec".into(), json!(3));

    // Music, Lyrics & Lights
    m.insert("musicWhitelist".into(), json!([]));
    m.insert("lyricsEnabled".into(), json!(true));
    m.insert("lyricsAutoExpand".into(), json!(true));
    m.insert("lyricsTranslationEnabled".into(), json!(false));
    m.insert("lyricsOffsetMs".into(), json!(0));
    m.insert("lyricsSource".into(), json!("auto"));
    m.insert("smtcAutoCleanup".into(), json!(true));
    m.insert("lightsEnabled".into(), json!(true));
    m.insert("lightsColorMode".into(), json!("album"));
    m.insert("lightsCustomColor".into(), json!("#ffffff"));
    m.insert("lightsOrbitRing".into(), json!(true));
    m.insert("lightsBorderBars".into(), json!(false));
    m.insert("lightsOuterGlow".into(), json!(true));
    m.insert("lightsWave".into(), json!(true));
    m.insert("lightsMiniEq".into(), json!(true));
    m.insert("lightsSpinRing".into(), json!(true));

    // Weather & Network
    m.insert("tempUnit".into(), json!("C"));
    m.insert("weatherLocation".into(), json!(null));
    m.insert("weatherLocationPriority".into(), json!("ip"));
    m.insert("networkTimeoutMs".into(), json!(10000));

    // System Monitor & Capture / OCR / Translate
    m.insert("monitorRefreshMs".into(), json!(1500));
    m.insert("monitorCpuColor".into(), json!("#38bdf8"));
    m.insert("monitorMemColor".into(), json!("#a855f7"));
    m.insert("monitorDiskColor".into(), json!("#34d399"));
    m.insert("ocrDefaultLang".into(), json!("auto"));
    m.insert("translateDefaultSource".into(), json!("auto"));
    m.insert("translateDefaultTarget".into(), json!("en"));

    // Apps, Files, Favorites & Clipboard
    m.insert("urlFavorites".into(), json!([]));
    m.insert("pinnedApps".into(), json!([]));
    m.insert("searchRoots".into(), json!([]));
    m.insert("clipboardEnabled".into(), json!(true));
    m.insert("clipboardLimit".into(), json!(80));
    m.insert("clipboardExitOnCopy".into(), json!(false));
    m.insert("sensitiveMask".into(), json!(true));
    m.insert("clipboardUrlMonitor".into(), json!(true));
    m.insert("urlBlacklist".into(), json!([]));

    // Global Shortcuts
    m.insert("toggleHotkey".into(), json!("Alt+Space"));
    m.insert("quitHotkey".into(), json!(""));
    m.insert("resetPosHotkey".into(), json!(""));
    m.insert("screenshotHotkey".into(), json!(""));
    m.insert("clipboardHotkey".into(), json!(""));
    m.insert("shapeModeHotkey".into(), json!(""));
    m.insert("uiLockHotkey".into(), json!(""));
    m.insert("mediaPlayPauseHotkey".into(), json!(""));
    m.insert("mediaNextHotkey".into(), json!(""));
    m
}

impl AppState {
    pub fn load(data_dir: PathBuf) -> Self {
        let _ = fs::create_dir_all(&data_dir);
        let settings_path = data_dir.join("settings.json");
        let mut settings = default_settings();
        if let Ok(raw) = fs::read_to_string(&settings_path) {
            if let Ok(Value::Object(parsed)) = serde_json::from_str::<Value>(&raw) {
                for (k, v) in parsed {
                    settings.insert(k, v);
                }
            }
        }
        let shape_mode = settings
            .get("shapeMode")
            .and_then(Value::as_str)
            .unwrap_or("pill")
            .to_owned();
        let scale = settings
            .get("scale")
            .and_then(Value::as_f64)
            .unwrap_or(100.0)
            .clamp(75.0, 140.0)
            / 100.0;
        let always_on_top = settings
            .get("alwaysOnTop")
            .and_then(Value::as_bool)
            .unwrap_or(true);
        let custom_pos = settings.get("windowPos").and_then(|v| {
            let x = v.get("x")?.as_i64()? as i32;
            let y = v.get("y")?.as_i64()? as i32;
            Some((x, y))
        });

        let clip_history = load_vec(&data_dir.join("clipboard.json"));
        let ocr_history = load_vec(&data_dir.join("ocr_history.json"));

        Self {
            data_dir,
            settings_path,
            settings: Mutex::new(settings),
            last_clip_seq: Mutex::new(0),
            clip_history: Mutex::new(clip_history),
            ocr_history: Mutex::new(ocr_history),
            manual_hidden: Mutex::new(false),
            current_state: Mutex::new("idle".into()),
            shape_mode: Mutex::new(shape_mode),
            window_scale: Mutex::new(scale),
            custom_pos: Mutex::new(custom_pos),
            always_on_top: Mutex::new(always_on_top),
            capture_active: Mutex::new(false),
        }
    }

    pub fn save_settings(&self) -> Result<(), String> {
        let data = {
            let map = self.settings.lock().map_err(|_| "State lock failed")?;
            serde_json::to_string_pretty(&Value::Object(map.clone())).map_err(|e| e.to_string())?
        };
        atomic_write(&self.settings_path, data.as_bytes())
    }

    pub fn get_setting(&self, key: &str) -> Value {
        self.settings
            .lock()
            .ok()
            .and_then(|m| m.get(key).cloned())
            .unwrap_or(Value::Null)
    }

    pub fn set_setting(&self, key: &str, value: Value) -> Result<(), String> {
        {
            let mut map = self.settings.lock().map_err(|_| "State lock failed")?;
            map.insert(key.to_owned(), value);
        }
        self.save_settings()
    }

    pub fn save_clip_history(&self) -> Result<(), String> {
        let path = self.data_dir.join("clipboard.json");
        let data = {
            let list = self.clip_history.lock().map_err(|_| "State lock failed")?;
            serde_json::to_string(&*list).map_err(|e| e.to_string())?
        };
        atomic_write(&path, data.as_bytes())
    }

    pub fn save_ocr_history(&self) -> Result<(), String> {
        let path = self.data_dir.join("ocr_history.json");
        let data = {
            let list = self.ocr_history.lock().map_err(|_| "State lock failed")?;
            serde_json::to_string(&*list).map_err(|e| e.to_string())?
        };
        atomic_write(&path, data.as_bytes())
    }
}

fn load_vec(path: &PathBuf) -> Vec<Value> {
    fs::read_to_string(path)
        .ok()
        .and_then(|raw| serde_json::from_str::<Vec<Value>>(&raw).ok())
        .unwrap_or_default()
}

pub fn atomic_write(path: &PathBuf, bytes: &[u8]) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        let _ = fs::create_dir_all(parent);
    }
    let tmp = path.with_extension("tmp");
    fs::write(&tmp, bytes).map_err(|e| e.to_string())?;
    fs::rename(&tmp, path).map_err(|e| {
        let _ = fs::remove_file(&tmp);
        e.to_string()
    })
}
