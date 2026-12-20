 

use crate::shared::Result;
use serde_json::json;
use serde_json::Value;
use tauri::AppHandle;
use tauri::Emitter;
use tauri::Manager;
use tauri::WebviewWindow;

pub(crate) mod actions;
pub(crate) mod auto_hide;
mod creation;
pub(crate) mod shortcuts;
pub(crate) use creation::create;
mod layout;
pub(crate) use layout::{
    apply_geometry, finish_resize, monitor_id, monitor_rect, reposition, resize, set_rect,
    target_monitor,
};
mod visibility;
pub(crate) use visibility::{
    close_splash, hide_main, raise_main, restore_after_capture, show_main, show_standalone,
    startup_complete,
};
mod tray;
pub(crate) use tray::{flush_menu, hide_menu, open_menu, reveal_menu};
mod effects;
pub(crate) use effects::effect;

pub const LABELS: &[&str] = &[
    "main",
    "splash",
    "guide",
    "standalone",
    "tray-menu",
    "capture",
    "agent-voice-input",
    "cli-glow",
];

pub fn emit(app: &AppHandle, label: &str, channel: &str, args: Value) -> Result<()> {
    app.emit_to(label, "capsule-ipc", json!({"channel":channel,"args":args}))
        .map_err(|e| e.to_string())
}

pub fn broadcast(app: &AppHandle, channel: &str, value: Value) -> Result<()> {
    app.emit(
        "capsule-ipc",
        json!({"channel":"settings:changed","args":[channel,value]}),
    )
    .map_err(|e| e.to_string())
}

pub fn main_window(app: &AppHandle) -> Result<WebviewWindow> {
    app.get_webview_window("main")
        .ok_or_else(|| "Main window unavailable".into())
}
