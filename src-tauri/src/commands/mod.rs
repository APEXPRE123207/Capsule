 

pub(crate) mod desktop;

mod input;
mod services;

pub(crate) mod capture;
#[cfg(debug_assertions)]
mod debug;
mod lifecycle;
mod storage;
mod tray;
mod window;
mod window_settings;
