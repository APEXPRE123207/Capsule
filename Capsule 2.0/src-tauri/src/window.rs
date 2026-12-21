// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207)
// Licensed under the MIT License.

//! Single-window positioning, sizing, dragging, cursor queries,
//! mouse passthrough, and opt-in capture protection.

use crate::state::AppState;
use serde_json::json;
use tauri::{AppHandle, Manager, PhysicalPosition, PhysicalSize, WebviewWindow};

/// Returns logical (width, height) for a given Capsule island state.
pub fn state_size(state: &str, shape: &str) -> (f64, f64) {
    let pill = shape == "pill";
    match state {
        "idle" => (260.0, if pill { 52.0 } else { 42.0 }),
        "lyrics" => (580.0, if pill { 52.0 } else { 42.0 }),
        "hover" => (580.0, if pill { 72.0 } else { 60.0 }),
        "notification" => (500.0, if pill { 100.0 } else { 88.0 }),
        "expanded" => (860.0, if pill { 164.0 } else { 150.0 }),
        "maxExpand" | "guide" => (860.0, if pill { 416.0 } else { 400.0 }),
        "fileTransfer" => (860.0, if pill { 164.0 } else { 150.0 }),
        "splash" => (640.0, 360.0),
        "screenshot" => (1000.0, 620.0), // expanded temporarily inside main
        _ => (260.0, if pill { 52.0 } else { 42.0 }),
    }
}

pub fn apply_state_geometry(app: &AppHandle, state_name: &str) -> Result<(), String> {
    let Some(window) = app.get_webview_window("main") else {
        return Ok(());
    };
    let app_state = app.state::<AppState>();
    let shape = app_state.shape_mode.lock().unwrap().clone();
    let scale = *app_state.window_scale.lock().unwrap();
    let custom_pos = *app_state.custom_pos.lock().unwrap();

    if state_name == "screenshot" {
        if let Ok(Some(monitor)) = window.primary_monitor() {
            let _ = window.set_position(*monitor.position());
            let _ = window.set_size(*monitor.size());
            return Ok(());
        }
    }

    let (base_w, base_h) = state_size(state_name, &shape);
    let monitor = window
        .current_monitor()
        .ok()
        .flatten()
        .or_else(|| window.primary_monitor().ok().flatten());
    let factor = monitor.as_ref().map(|m| m.scale_factor()).unwrap_or(1.0);

    let phys_w = (base_w * scale * factor).round().max(100.0) as u32;
    let phys_h = (base_h * scale * factor).round().max(40.0) as u32;

    let (pos_x, pos_y) = if let Some(mon) = monitor {
        let mpos = mon.position();
        let msize = mon.size();
        let default_x = mpos.x + ((msize.width as i32 - phys_w as i32) / 2);
        let default_y = if state_name == "splash" || state_name == "guide" {
            mpos.y + ((msize.height as i32 - phys_h as i32) / 2)
        } else if shape == "pill" {
            mpos.y + (10.0 * factor).round() as i32
        } else {
            mpos.y
        };
        if shape == "pill" && state_name != "splash" && state_name != "guide" {
            if let Some((cx, cy)) = custom_pos {
                let min_x = mpos.x;
                let max_x = (mpos.x + msize.width as i32 - phys_w as i32).max(min_x);
                let min_y = mpos.y;
                let max_y = (mpos.y + msize.height as i32 - phys_h as i32).max(min_y);
                // Keep horizontal center near user's saved spot when resizing
                (cx.clamp(min_x, max_x), cy.clamp(min_y, max_y))
            } else {
                (default_x, default_y)
            }
        } else {
            (default_x, default_y)
        }
    } else {
        (400, 0)
    };

    window
        .set_size(PhysicalSize::new(phys_w, phys_h))
        .map_err(|e| e.to_string())?;
    window
        .set_position(PhysicalPosition::new(pos_x, pos_y))
        .map_err(|e| e.to_string())?;
    Ok(())
}

pub fn move_delta(app: &AppHandle, dx: i32, dy: i32) -> Result<(), String> {
    let Some(window) = app.get_webview_window("main") else {
        return Ok(());
    };
    let pos = window.outer_position().map_err(|e| e.to_string())?;
    let size = window.outer_size().map_err(|e| e.to_string())?;
    let mut nx = pos.x + dx;
    let mut ny = pos.y + dy;
    if let Ok(Some(mon)) = window.current_monitor() {
        let mpos = mon.position();
        let msize = mon.size();
        nx = nx.clamp(mpos.x, (mpos.x + msize.width as i32 - size.width as i32).max(mpos.x));
        ny = ny.clamp(mpos.y, (mpos.y + msize.height as i32 - size.height as i32).max(mpos.y));
    }
    window
        .set_position(PhysicalPosition::new(nx, ny))
        .map_err(|e| e.to_string())?;
    let state = app.state::<AppState>();
    *state.custom_pos.lock().unwrap() = Some((nx, ny));
    let _ = state.set_setting("windowPos", json!({ "x": nx, "y": ny }));
    Ok(())
}

pub fn reset_position(app: &AppHandle) -> Result<(), String> {
    let state = app.state::<AppState>();
    *state.custom_pos.lock().unwrap() = None;
    let _ = state.set_setting("windowPos", serde_json::Value::Null);
    let cur = state.current_state.lock().unwrap().clone();
    apply_state_geometry(app, &cur)
}

pub fn cursor_position() -> Option<(i32, i32)> {
    #[cfg(windows)]
    unsafe {
        use windows_sys::Win32::Foundation::POINT;
        use windows_sys::Win32::UI::WindowsAndMessaging::GetCursorPos;
        let mut pt = POINT { x: 0, y: 0 };
        if GetCursorPos(&mut pt) != 0 {
            return Some((pt.x, pt.y));
        }
    }
    None
}

pub fn set_content_protected_safe(window: &WebviewWindow, enabled: bool) {
    let _ = window.set_content_protected(enabled);
}
