 

//! Tray presentation and user interactions; window behavior belongs to windowing.

use crate::{features::windowing, shared::geometry::Point};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};

pub(super) fn create(app: &tauri::App) -> tauri::Result<()> {
    let tray = TrayIconBuilder::with_id("capsule")
        .tooltip("Capsule")
        .show_menu_on_left_click(false)
        .on_tray_icon_event(|tray, event| {
            let handle = tray.app_handle().clone();
            tauri::async_runtime::spawn(async move {
                let result = match event {
                    TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } => windowing::show_main(&handle),
                    TrayIconEvent::Click {
                        button: MouseButton::Right,
                        button_state: MouseButtonState::Up,
                        position,
                        ..
                    } => {
                        let factor = handle
                            .monitor_from_point(position.x, position.y)
                            .ok()
                            .flatten()
                            .map(|monitor| monitor.scale_factor())
                            .unwrap_or(1.);
                        windowing::open_menu(
                            &handle,
                            Point {
                                x: position.x / factor,
                                y: position.y / factor,
                            },
                        )
                    }
                    _ => Ok(()),
                };
                if let Err(error) = result {
                    eprintln!("[Tray] {error}");
                }
            });
        });
    if let Some(icon) = app.default_window_icon() {
        tray.icon(icon.clone()).build(app)?;
    } else {
        tray.build(app)?;
    }
    Ok(())
}
