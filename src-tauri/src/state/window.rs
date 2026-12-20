 

use crate::shared::geometry::{Point, Rect};
use serde_json::Value;

pub struct WindowState {
    pub mode: String,
    pub shape: String,
    pub scale: f64,
    pub offset: Point,
    pub display: String,
    pub center: f64,
    pub visible: Rect,
    pub backing: Rect,
    pub transition: Option<u64>,
    pub pending: Option<Rect>,
    pub generation: u64,
    pub always_on_top: bool,
    pub manually_hidden: bool,
    pub manual_show_override: bool,
    pub auto_hidden: bool,
    pub visibility_generation: u64,
    pub passthrough_locked: bool,
    pub menu_anchor: Point,
    pub menu_ready: bool,
    pub menu_pending: bool,
    pub main_ready: bool,
    pub splash_done: bool,
    pub capture_payload: Option<Value>,
    pub capture_pixels: Option<Vec<u8>>,
    pub capture_renderer_ready: bool,
    pub capture_active: bool,
    
    pub capture_closing: bool,
    
    pub capture_restart: bool,
    pub closing_effects: std::collections::HashMap<String, u64>,
    pub effect_generation: u64,
}
