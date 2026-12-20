 

use super as windows;
use crate::{shared::Result, state::Desktop};
use serde_json::{json, Value};
use tauri::{AppHandle, Manager};
use tauri_plugin_opener::OpenerExt;

pub(super) fn store_write(app: &AppHandle, key: &str, value: &Value) -> Result<()> {
    app.state::<Desktop>()
        .store
        .lock()
        .unwrap()
        .write(key, value)
}

pub(crate) fn set_shape(app: &AppHandle, mode: &str) -> Result<()> {
    if !matches!(mode, "notch" | "pill") {
        return Err("Invalid shape mode".into());
    }
    store_write(app, "island-shape-mode", &json!(mode))?;
    app.state::<Desktop>().inner.lock().unwrap().shape = mode.into();
    windows::reposition(app)?;
    let rect = app.state::<Desktop>().inner.lock().unwrap().visible;
    windows::emit(
        app,
        "main",
        "island:shape-mode:changed",
        json!([mode, rect.x, rect.y]),
    )?;
    windows::broadcast(app, "island:shape-mode", json!(mode))
}

pub(crate) fn open_logs(app: &AppHandle) -> Result<()> {
    let path = app.path().app_log_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&path).map_err(|e| e.to_string())?;
    app.opener()
        .open_path(path.to_string_lossy(), None::<&str>)
        .map_err(|e| e.to_string())
}

pub(crate) fn menu_action(app: &AppHandle, action: &str) -> Result<()> {
    match action {
        "show-island" => windows::show_main(app),
        "hide-island" => windows::hide_main(app),
        "open-settings" => {
            store_write(app, "standalone-window-active-tab", &json!("settings"))?;
            windows::broadcast(app, "store:standalone-window-active-tab", json!("settings"))?;
            windows::show_standalone(app)
        }
        "toggle-always-on-top" => {
            let enabled = {
                let state = app.state::<Desktop>();
                let mut s = state.inner.lock().unwrap();
                s.always_on_top = !s.always_on_top;
                s.always_on_top
            };
            for label in ["main", "cli-glow", "agent-voice-input"] {
                if let Some(window) = app.get_webview_window(label) {
                    window
                        .set_always_on_top(enabled)
                        .map_err(|e| e.to_string())?;
                }
            }
            windows::raise_main(app)
        }
        "open-log-folder" => open_logs(app),
        "quit" => {
            app.exit(0);
            Ok(())
        }
        "restart" => app.restart(),
        _ => Err("Unknown tray action".into()),
    }
}
