 

//! Application composition: plugins, startup and process lifecycle.

mod lifecycle;
pub(crate) mod services;
mod setup;
mod tray;

use crate::{commands, features};

pub(crate) fn run() {
    if features::updater::run_verification_cli() {
        return;
    }
    #[cfg(windows)]
    if features::media::run_smtc_cli() {
        return;
    }
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            let handle = app.clone();
            tauri::async_runtime::spawn(async move {
                if let Err(error) = features::windowing::show_main(&handle) {
                    eprintln!("[Instance] {error}");
                }
            });
        }))
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, shortcut, event| {
                    if event.state != tauri_plugin_global_shortcut::ShortcutState::Pressed {
                        return;
                    }
                    let handle = app.clone();
                    let shortcut = shortcut.to_string();
                    // WebView2 creation must stay outside the synchronous callback.
                    tauri::async_runtime::spawn(async move {
                        if let Err(error) =
                            features::windowing::shortcuts::shortcut_action(&handle, &shortcut)
                        {
                            eprintln!("[Shortcut] {error}");
                        }
                    });
                })
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            commands::desktop::desktop_ipc,
            commands::capture::capture_pixels
        ])
        .setup(setup::initialize)
        .build(tauri::generate_context!())
        .expect("Failed to initialize Capsule")
        .run(lifecycle::on_event);
}
