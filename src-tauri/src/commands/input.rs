 

use crate::{
    shared::{geometry::Point, Result},
    state::Desktop,
};
use serde_json::Value;
use tauri::{AppHandle, Manager, WebviewWindow};

pub(super) fn text(value: &Value) -> Result<&str> {
    value.as_str().ok_or_else(|| "Expected string".into())
}

pub(super) fn number(value: &Value) -> Result<f64> {
    value
        .as_f64()
        .filter(|v| v.is_finite())
        .ok_or_else(|| "Expected finite number".into())
}

pub(super) fn source(window: &WebviewWindow, expected: &str) -> Result<()> {
    if window.label() == expected {
        Ok(())
    } else {
        Err(format!("Command restricted to {expected}"))
    }
}

pub(super) fn store_write(app: &AppHandle, key: &str, value: &Value) -> Result<()> {
    app.state::<Desktop>()
        .store
        .lock()
        .unwrap()
        .write(key, value)
}

pub(super) fn cursor(app: &AppHandle) -> Result<Point> {
    let point = app.cursor_position().map_err(|e| e.to_string())?;
    let factor = app
        .monitor_from_point(point.x, point.y)
        .map_err(|e| e.to_string())?
        .map(|m| m.scale_factor())
        .unwrap_or(1.);
    Ok(Point {
        x: point.x / factor,
        y: point.y / factor,
    })
}
