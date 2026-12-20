 

use super::input::source;
use crate::features::capture;
use crate::shared::Result;
use serde_json::{json, Value};
use tauri::{AppHandle, WebviewWindow};

#[tauri::command]
pub(crate) fn capture_pixels(
    window: WebviewWindow,
    app: AppHandle,
) -> Result<tauri::ipc::Response> {
    source(&window, "capture")?;
    capture::take_pixels(&app).map(tauri::ipc::Response::new)
}

pub(super) fn handles(channel: &str) -> bool {
    matches!(
        channel,
        "system:screenshot:region:start"
            | "system:screenshot"
            | "capture-frame-rendered"
            | "capture-cancel"
            | "capture-complete"
            | "capture-save"
    )
}

pub(super) async fn handle(
    app: AppHandle,
    window: WebviewWindow,
    channel: String,
    args: Vec<Value>,
) -> Result<Value> {
    let a = args.first().unwrap_or(&Value::Null);
    match channel.as_str() {
        "system:screenshot:region:start" => {
            capture::start(&app).await?;
            return Ok(json!(true));
        }
        "system:screenshot" => return capture::primary(&app).await,
        "capture-frame-rendered" => {
            source(&window, "capture")?;
            capture::show(&window)?;
        }
        "capture-cancel" => {
            source(&window, "capture")?;
            capture::close(&app)?;
        }
        "capture-complete" | "capture-save" => {
            source(&window, "capture")?;
            window.hide().map_err(|e| e.to_string())?;
            let result = if channel == "capture-complete" {
                capture::copy(a)
            } else {
                capture::save(a)
            };
            capture::close(&app)?;
            result?;
        }
        _ => return Err(format!("Unknown native desktop operation: {channel}")),
    }
    Ok(Value::Null)
}
