 

use super::input::{number, source, text};
use crate::features::windowing as windows;
use crate::features::windowing::actions;
use crate::shared::Result;
use crate::state::Desktop;
use serde_json::Value;
use tauri::{AppHandle, Manager, WebviewWindow};

pub(super) fn handles(channel: &str) -> bool {
    matches!(
        channel,
        "tray-menu:mounted" | "tray-menu:ready" | "tray-menu:close" | "tray-menu:action"
    )
}

pub(super) fn handle(
    app: AppHandle,
    window: WebviewWindow,
    channel: String,
    args: Vec<Value>,
) -> Result<Value> {
    let a = args.first().unwrap_or(&Value::Null);
    match channel.as_str() {
        "tray-menu:mounted" => {
            source(&window, "tray-menu")?;
            app.state::<Desktop>().inner.lock().unwrap().menu_ready = true;
            windows::flush_menu(&app)?;
        }
        "tray-menu:ready" => {
            source(&window, "tray-menu")?;
            let height = number(a)?;
            if !(1. ..=10000.).contains(&height) {
                return Err("Invalid menu height".into());
            }
            windows::reveal_menu(&app, height.ceil())?;
        }
        "tray-menu:close" => {
            source(&window, "tray-menu")?;
            windows::hide_menu(&app)?;
        }
        "tray-menu:action" => {
            source(&window, "tray-menu")?;
            windows::hide_menu(&app)?;
            actions::menu_action(&app, text(a)?)?;
        }
        _ => return Err(format!("Unknown native desktop operation: {channel}")),
    }
    Ok(Value::Null)
}
