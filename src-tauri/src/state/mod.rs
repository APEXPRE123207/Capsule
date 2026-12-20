 

use crate::infrastructure::storage::Store;
use crate::shared::geometry::Point;
use crate::shared::geometry::Rect;
use serde_json::{json, Value};
mod window;
use std::{path::PathBuf, sync::Mutex};
pub(crate) use window::WindowState;

pub struct Desktop {
    pub inner: Mutex<WindowState>,
    pub store: Mutex<Store>,
}

impl Desktop {
    pub fn new(directory: PathBuf) -> Self {
        let store = Store::new(directory);
        let shape = store
            .value("island-shape-mode", json!("notch"))
            .as_str()
            .unwrap_or("notch")
            .to_owned();
        let scale = normalize_scale(&store.value("island-scale", json!(100)));
        let offset =
            serde_json::from_value(store.value("island-position-offset", json!({"x":0,"y":0})))
                .unwrap_or_default();
        let display = store
            .value("island-display-id", json!("primary"))
            .as_str()
            .unwrap_or("primary")
            .to_owned();
        Self {
            store: Mutex::new(store),
            inner: Mutex::new(WindowState {
                mode: "collapse".into(),
                shape,
                scale,
                offset,
                display,
                center: 0.,
                visible: Rect::default(),
                backing: Rect::default(),
                transition: None,
                pending: None,
                generation: 0,
                always_on_top: true,
                manually_hidden: false,
                manual_show_override: false,
                auto_hidden: false,
                visibility_generation: 0,
                passthrough_locked: false,
                menu_anchor: Point::default(),
                menu_ready: false,
                menu_pending: false,
                main_ready: false,
                splash_done: false,
                capture_payload: None,
                capture_pixels: None,
                capture_renderer_ready: false,
                capture_active: false,
                capture_closing: false,
                capture_restart: false,
                closing_effects: Default::default(),
                effect_generation: 0,
            }),
        }
    }
}

pub fn normalize_scale(value: &Value) -> f64 {
    value
        .as_f64()
        .filter(|n| n.is_finite())
        .unwrap_or(100.)
        .round()
        .clamp(50., 150.)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn store_rejects_traversal_and_reads_missing_as_null() {
        let store = Store::new(std::env::temp_dir().join("capsule-store-contract-test"));
        assert!(store.read("../secrets").is_err());
        assert!(store.read("C:\\secrets").is_err());
        assert_eq!(store.read("missing").unwrap(), Value::Null);
        assert_eq!(normalize_scale(&json!(999)), 150.);
    }
}
