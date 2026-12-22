// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207)
// Licensed under the MIT License.

mod apps;
mod assets;
mod audio;
mod brightness;
mod clipboard;
mod media;
mod net;
mod ocr;
mod screenshot;
mod state;
mod system;
mod window;

use auto_launch::AutoLaunchBuilder;
use serde_json::{json, Value};
use state::AppState;
use tauri::menu::{MenuBuilder, MenuItemBuilder};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, WebviewUrl, WebviewWindowBuilder};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};
use tauri_plugin_opener::OpenerExt;

#[tauri::command]
fn get_settings(state: tauri::State<'_, AppState>) -> Value {
    Value::Object(state.settings.lock().unwrap().clone())
}

#[tauri::command]
fn set_setting(app: AppHandle, key: String, value: Value) -> Result<bool, String> {
    let state = app.state::<AppState>();
    state.set_setting(&key, value.clone())?;
    match key.as_str() {
        "shapeMode" => {
            if let Some(s) = value.as_str() {
                *state.shape_mode.lock().unwrap() = s.to_owned();
                let cur = state.current_state.lock().unwrap().clone();
                let _ = window::apply_state_geometry(&app, &cur);
            }
        }
        "scale" => {
            if let Some(v) = value.as_f64() {
                *state.window_scale.lock().unwrap() = v.clamp(75.0, 140.0) / 100.0;
                let cur = state.current_state.lock().unwrap().clone();
                let _ = window::apply_state_geometry(&app, &cur);
            }
        }
        "alwaysOnTop" => {
            let on = value.as_bool().unwrap_or(true);
            *state.always_on_top.lock().unwrap() = on;
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.set_always_on_top(on);
            }
        }
        "hideFromCapture" => {
            let on = value.as_bool().unwrap_or(false);
            if let Some(w) = app.get_webview_window("main") {
                window::set_content_protected_safe(&w, on);
            }
        }
        "autoStart" => {
            let on = value.as_bool().unwrap_or(false);
            let _ = set_autostart(on);
        }
        "toggleHotkey"
        | "quitHotkey"
        | "resetPosHotkey"
        | "screenshotHotkey"
        | "clipboardHotkey"
        | "shapeModeHotkey"
        | "uiLockHotkey"
        | "mediaPlayPauseHotkey"
        | "mediaNextHotkey" => {
            let _ = register_all_hotkeys(&app);
        }
        _ => {}
    }
    Ok(true)
}

#[tauri::command]
fn set_island_state(app: AppHandle, new_state: String) -> Result<bool, String> {
    let state = app.state::<AppState>();
    *state.current_state.lock().unwrap() = new_state.clone();
    window::apply_state_geometry(&app, &new_state)?;
    Ok(true)
}

#[tauri::command]
fn move_window_delta(app: AppHandle, dx: i32, dy: i32) -> Result<bool, String> {
    window::move_delta(&app, dx, dy)?;
    Ok(true)
}

#[tauri::command]
fn reset_window_position(app: AppHandle) -> Result<bool, String> {
    window::reset_position(&app)?;
    Ok(true)
}

#[tauri::command]
fn get_cursor_in_window(app: AppHandle) -> bool {
    let Some(w) = app.get_webview_window("main") else {
        return false;
    };
    let Some((cx, cy)) = window::cursor_position() else {
        return false;
    };
    let Ok(pos) = w.outer_position() else {
        return false;
    };
    let Ok(size) = w.outer_size() else {
        return false;
    };
    cx >= pos.x && cx <= pos.x + size.width as i32 && cy >= pos.y && cy <= pos.y + size.height as i32
}

#[tauri::command]
fn get_cursor_pos() -> Value {
    match window::cursor_position() {
        Some((x, y)) => json!({ "x": x, "y": y }),
        None => Value::Null,
    }
}

#[tauri::command]
fn set_mouse_passthrough(app: AppHandle, ignore: bool) -> Result<bool, String> {
    if let Some(w) = app.get_webview_window("main") {
        w.set_ignore_cursor_events(ignore).map_err(|e| e.to_string())?;
    }
    Ok(true)
}

#[tauri::command]
fn hide_window(app: AppHandle) -> Result<bool, String> {
    *app.state::<AppState>().manual_hidden.lock().unwrap() = true;
    if let Some(w) = app.get_webview_window("main") {
        w.hide().map_err(|e| e.to_string())?;
    }
    Ok(true)
}

#[tauri::command]
fn show_window(app: AppHandle) -> Result<bool, String> {
    *app.state::<AppState>().manual_hidden.lock().unwrap() = false;
    if let Some(w) = app.get_webview_window("main") {
        w.show().map_err(|e| e.to_string())?;
        let _ = w.set_focus();
    }
    Ok(true)
}

#[tauri::command]
fn quit_app(app: AppHandle) {
    app.exit(0);
}

#[tauri::command]
fn restart_app(app: AppHandle) {
    app.restart();
}

#[tauri::command]
fn open_data_dir(app: AppHandle) -> Result<bool, String> {
    let dir = app.state::<AppState>().data_dir.clone();
    app.opener()
        .open_path(dir.to_string_lossy().as_ref(), None::<&str>)
        .map_err(|e| e.to_string())?;
    Ok(true)
}

#[tauri::command]
fn open_url(app: AppHandle, url: String) -> Result<bool, String> {
    if !url.starts_with("https://") && !url.starts_with("http://") {
        return Err("Only HTTP(S) URLs are allowed".into());
    }
    app.opener()
        .open_url(url, None::<&str>)
        .map_err(|e| e.to_string())?;
    Ok(true)
}

#[tauri::command]
fn open_file(app: AppHandle, path: String) -> Result<bool, String> {
    app.opener()
        .open_path(path, None::<&str>)
        .map_err(|e| e.to_string())?;
    Ok(true)
}

#[tauri::command]
fn reveal_file(path: String) -> Result<bool, String> {
    apps::reveal_in_explorer(&path)?;
    Ok(true)
}

// --- Media & Audio ---
#[tauri::command]
async fn media_current(app: AppHandle) -> Value {
    let whitelist: Vec<String> = app
        .state::<AppState>()
        .get_setting("musicWhitelist")
        .as_array()
        .map(|a| a.iter().filter_map(Value::as_str).map(String::from).collect())
        .unwrap_or_default();
    tauri::async_runtime::spawn_blocking(move || media::current(&whitelist))
        .await
        .unwrap_or_else(|_| json!({ "active": false }))
}

#[tauri::command]
async fn media_sessions() -> Vec<Value> {
    tauri::async_runtime::spawn_blocking(media::sessions)
        .await
        .unwrap_or_default()
}

#[tauri::command]
async fn media_control(app: AppHandle, action: String, value_ms: Option<i64>) -> Result<bool, String> {
    let whitelist: Vec<String> = app
        .state::<AppState>()
        .get_setting("musicWhitelist")
        .as_array()
        .map(|a| a.iter().filter_map(Value::as_str).map(String::from).collect())
        .unwrap_or_default();
    tauri::async_runtime::spawn_blocking(move || media::control(&action, value_ms, &whitelist))
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
fn audio_get_volume() -> Value {
    audio::get_state()
}

#[tauri::command]
fn audio_set_volume(level: f32) -> Result<bool, String> {
    audio::set_level(level)
}

#[tauri::command]
fn audio_set_mute(muted: bool) -> Result<bool, String> {
    audio::set_mute(muted)
}

#[tauri::command]
fn audio_peak() -> f32 {
    audio::peak_level()
}

#[tauri::command]
async fn brightness_get() -> Result<u32, String> {
    tauri::async_runtime::spawn_blocking(brightness::get_brightness)
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn brightness_set(level: u32) -> Result<bool, String> {
    tauri::async_runtime::spawn_blocking(move || brightness::set_brightness(level))
        .await
        .map_err(|e| e.to_string())?
}

// --- Network (Lyrics, Weather, Translate) ---
#[tauri::command]
async fn fetch_lyrics(title: String, artist: String, duration_sec: Option<f64>) -> Result<Value, String> {
    net::fetch_lyrics(&title, &artist, duration_sec).await
}

#[tauri::command]
async fn net_get_json(url: String) -> Result<Value, String> {
    net::get_json(&url).await
}

#[tauri::command]
async fn translate_text(text: String, source: String, target: String) -> Result<Value, String> {
    net::translate_google(&text, &source, &target).await
}

// --- System ---
#[tauri::command]
async fn system_snapshot() -> Value {
    tauri::async_runtime::spawn_blocking(system::snapshot)
        .await
        .unwrap_or_else(|_| json!({}))
}

// --- Clipboard ---
#[tauri::command]
fn clipboard_list(state: tauri::State<'_, AppState>) -> Vec<Value> {
    state.clip_history.lock().unwrap().clone()
}

#[tauri::command]
fn clipboard_poll(state: tauri::State<'_, AppState>) -> Value {
    clipboard::poll_if_changed(&state).unwrap_or(Value::Null)
}

#[tauri::command]
fn clipboard_write(text: String) -> Result<bool, String> {
    clipboard::write_text(&text)?;
    Ok(true)
}

#[tauri::command]
fn clipboard_toggle_pin(state: tauri::State<'_, AppState>, id: u64) -> Result<Vec<Value>, String> {
    let mut list = state.clip_history.lock().map_err(|_| "Lock failed")?;
    if let Some(item) = list.iter_mut().find(|v| v.get("id").and_then(Value::as_u64) == Some(id)) {
        let cur = item.get("pinned").and_then(Value::as_bool).unwrap_or(false);
        if let Some(obj) = item.as_object_mut() {
            obj.insert("pinned".into(), json!(!cur));
        }
    }
    let out = list.clone();
    drop(list);
    let _ = state.save_clip_history();
    Ok(out)
}

#[tauri::command]
fn clipboard_delete(state: tauri::State<'_, AppState>, id: u64) -> Result<Vec<Value>, String> {
    let mut list = state.clip_history.lock().map_err(|_| "Lock failed")?;
    list.retain(|v| v.get("id").and_then(Value::as_u64) != Some(id));
    let out = list.clone();
    drop(list);
    let _ = state.save_clip_history();
    Ok(out)
}

#[tauri::command]
fn clipboard_clear(state: tauri::State<'_, AppState>) -> Result<bool, String> {
    let mut list = state.clip_history.lock().map_err(|_| "Lock failed")?;
    list.retain(|v| v.get("pinned").and_then(Value::as_bool).unwrap_or(false));
    drop(list);
    let _ = state.save_clip_history();
    Ok(true)
}

// --- OCR ---
#[tauri::command]
async fn ocr_file(app: AppHandle, path: String, lang: Option<String>) -> Result<Value, String> {
    let text = tauri::async_runtime::spawn_blocking(move || ocr::recognize_file(&path, lang.as_deref()))
        .await
        .map_err(|e| e.to_string())??;
    record_ocr(&app, &text)
}

#[tauri::command]
async fn ocr_data_url(app: AppHandle, data_url: String, lang: Option<String>) -> Result<Value, String> {
    let text = tauri::async_runtime::spawn_blocking(move || ocr::recognize_data_url(&data_url, lang.as_deref()))
        .await
        .map_err(|e| e.to_string())??;
    record_ocr(&app, &text)
}

fn record_ocr(app: &AppHandle, text: &str) -> Result<Value, String> {
    let ts = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0);
    let entry = json!({ "id": ts, "text": text, "timestamp": ts });
    if !text.trim().is_empty() {
        let state = app.state::<AppState>();
        let mut hist = state.ocr_history.lock().map_err(|_| "Lock failed")?;
        hist.insert(0, entry.clone());
        hist.truncate(50);
        drop(hist);
        let _ = state.save_ocr_history();
    }
    Ok(entry)
}

#[tauri::command]
fn ocr_history(state: tauri::State<'_, AppState>) -> Vec<Value> {
    state.ocr_history.lock().unwrap().clone()
}

#[tauri::command]
fn ocr_clear_history(state: tauri::State<'_, AppState>) -> Result<bool, String> {
    state.ocr_history.lock().unwrap().clear();
    let _ = state.save_ocr_history();
    Ok(true)
}

#[tauri::command]
fn ocr_languages() -> Vec<String> {
    ocr::available_languages()
}

// --- Built-in Screenshot (hides Capsule automatically before capturing!) ---
#[tauri::command]
async fn take_screenshot(app: AppHandle) -> Result<Value, String> {
    let win = app.get_webview_window("main");
    let was_visible = win
        .as_ref()
        .and_then(|w| w.is_visible().ok())
        .unwrap_or(false);
    if was_visible {
        if let Some(w) = &win {
            let _ = w.hide();
        }
        tokio::time::sleep(std::time::Duration::from_millis(120)).await;
    }

    let result = tauri::async_runtime::spawn_blocking(|| {
        let (x, y, width, height, img) = screenshot::capture_virtual_screen()?;
        let data_url = screenshot::encode_png_data_url(&img)?;
        Ok::<_, String>(json!({
            "x": x, "y": y, "width": width, "height": height,
            "dataUrl": data_url
        }))
    })
    .await
    .map_err(|e| e.to_string())?;

    if was_visible {
        if let Some(w) = &win {
            let _ = w.show();
            let _ = w.set_focus();
        }
    }
    result
}

#[tauri::command]
fn copy_screenshot(data_url: String) -> Result<bool, String> {
    screenshot::copy_data_url_to_clipboard(&data_url)?;
    Ok(true)
}

#[tauri::command]
async fn save_screenshot(data_url: String) -> Result<bool, String> {
    tauri::async_runtime::spawn_blocking(move || screenshot::save_data_url(&data_url))
        .await
        .map_err(|e| e.to_string())?
}

// --- Files, Apps, Album, Wallpapers, Hash ---
#[tauri::command]
async fn discover_apps() -> Vec<Value> {
    tauri::async_runtime::spawn_blocking(apps::discover_apps)
        .await
        .unwrap_or_default()
}

#[tauri::command]
async fn search_files(root: String, query: String, ext: String, limit: usize) -> Vec<Value> {
    tauri::async_runtime::spawn_blocking(move || apps::search_files(&root, &query, &ext, limit))
        .await
        .unwrap_or_default()
}

#[tauri::command]
async fn pick_files(multi: bool, filter_name: Option<String>, extensions: Option<Vec<String>>) -> Vec<String> {
    let mut dialog = rfd::AsyncFileDialog::new();
    if let (Some(name), Some(exts)) = (filter_name, extensions) {
        let refs: Vec<&str> = exts.iter().map(String::as_str).collect();
        if !refs.is_empty() {
            dialog = dialog.add_filter(&name, &refs);
        }
    }
    if multi {
        dialog
            .pick_files()
            .await
            .unwrap_or_default()
            .into_iter()
            .map(|f| f.path().to_string_lossy().into_owned())
            .collect()
    } else {
        dialog
            .pick_file()
            .await
            .map(|f| vec![f.path().to_string_lossy().into_owned()])
            .unwrap_or_default()
    }
}

#[tauri::command]
async fn pick_folder() -> Option<String> {
    rfd::AsyncFileDialog::new()
        .pick_folder()
        .await
        .map(|f| f.path().to_string_lossy().into_owned())
}

#[tauri::command]
async fn file_hash(path: String, algorithm: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || apps::compute_hash(&path, &algorithm))
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn album_thumbnail(path: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || apps::album_thumbnail(&path))
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
fn asset_url(path: String) -> Result<String, String> {
    assets::asset_url(std::path::Path::new(&path))
}

#[tauri::command]
fn set_wallpaper(path: String) -> Result<bool, String> {
    apps::set_desktop_wallpaper(&path)
}

#[tauri::command]
async fn save_text_file(default_name: String, content: String) -> Result<bool, String> {
    tauri::async_runtime::spawn_blocking(move || {
        if let Some(path) = rfd::FileDialog::new()
            .set_file_name(&default_name)
            .add_filter("Text File", &["txt"])
            .save_file()
        {
            std::fs::write(path, content).map_err(|e| e.to_string())?;
            return Ok(true);
        }
        Ok(false)
    })
    .await
    .map_err(|e| e.to_string())?
}

fn set_autostart(enabled: bool) -> Result<(), String> {
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let mut builder = AutoLaunchBuilder::new();
    builder
        .set_app_name("Capsule")
        .set_app_path(&exe.to_string_lossy());
    #[cfg(windows)]
    builder.set_windows_enable_mode(auto_launch::WindowsEnableMode::CurrentUser);
    let launcher = builder.build().map_err(|e| e.to_string())?;
    if enabled {
        launcher.enable().map_err(|e| e.to_string())
    } else if launcher.is_enabled().unwrap_or(false) {
        launcher.disable().map_err(|e| e.to_string())
    } else {
        Ok(())
    }
}

fn register_all_hotkeys(app: &AppHandle) -> Result<(), String> {
    let gs = app.global_shortcut();
    let _ = gs.unregister_all();
    let state = app.state::<AppState>();
    let bindings: [(&str, &str); 9] = [
        ("toggleHotkey", "toggle"),
        ("quitHotkey", "quit"),
        ("resetPosHotkey", "reset_pos"),
        ("screenshotHotkey", "screenshot"),
        ("clipboardHotkey", "clipboard"),
        ("shapeModeHotkey", "shape_mode"),
        ("uiLockHotkey", "ui_lock"),
        ("mediaPlayPauseHotkey", "media_toggle"),
        ("mediaNextHotkey", "media_next"),
    ];
    for (setting_key, action) in bindings {
        let hk = state
            .get_setting(setting_key)
            .as_str()
            .unwrap_or("")
            .trim()
            .to_owned();
        if hk.is_empty() {
            continue;
        }
        let handle = app.clone();
        let act = action.to_owned();
        let _ = gs.on_shortcut(hk.as_str(), move |_app, _shortcut, event| {
            if event.state() != ShortcutState::Pressed {
                return;
            }
            match act.as_str() {
                "toggle" => {
                    if let Some(w) = handle.get_webview_window("main") {
                        let visible = w.is_visible().unwrap_or(false);
                        if visible {
                            let _ = w.hide();
                            *handle.state::<AppState>().manual_hidden.lock().unwrap() = true;
                        } else {
                            *handle.state::<AppState>().manual_hidden.lock().unwrap() = false;
                            let _ = w.show();
                            let _ = w.set_focus();
                        }
                    }
                }
                "quit" => {
                    handle.exit(0);
                }
                "reset_pos" => {
                    let _ = window::reset_position(&handle);
                }
                other => {
                    let _ = show_window(handle.clone());
                    let _ = handle.emit("capsule:hotkey", other);
                }
            }
        });
    }
    Ok(())
}

fn setup_tray(app: &AppHandle) -> Result<(), String> {
    let show = MenuItemBuilder::with_id("show", "Show Capsule").build(app).map_err(|e| e.to_string())?;
    let expand = MenuItemBuilder::with_id("expand", "Open Panel").build(app).map_err(|e| e.to_string())?;
    let settings = MenuItemBuilder::with_id("settings", "Settings").build(app).map_err(|e| e.to_string())?;
    let reset_pos = MenuItemBuilder::with_id("reset_pos", "Reset Position").build(app).map_err(|e| e.to_string())?;
    let quit = MenuItemBuilder::with_id("quit", "Quit Capsule").build(app).map_err(|e| e.to_string())?;
    let menu = MenuBuilder::new(app)
        .items(&[&show, &expand, &settings, &reset_pos, &quit])
        .build()
        .map_err(|e| e.to_string())?;

    let mut builder = TrayIconBuilder::with_id("main-tray")
        .menu(&menu)
        .tooltip("Capsule")
        .on_menu_event(|app, event| match event.id().as_ref() {
            "show" => {
                let _ = show_window(app.clone());
            }
            "expand" => {
                let _ = show_window(app.clone());
                let _ = app.emit("capsule:open-panel", "expanded");
            }
            "settings" => {
                let _ = show_window(app.clone());
                let _ = app.emit("capsule:open-panel", "settings");
            }
            "reset_pos" => {
                let _ = window::reset_position(app);
            }
            "quit" => {
                app.exit(0);
            }
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                let app = tray.app_handle();
                let _ = show_window(app.clone());
            }
        });

    if let Some(icon) = app.default_window_icon().cloned() {
        builder = builder.icon(icon);
    }
    builder.build(app).map_err(|e| e.to_string())?;
    Ok(())
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.show();
                let _ = w.set_focus();
            }
        }))
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let data_dir = app.path().app_data_dir()?;
            let app_state = AppState::load(data_dir);
            let shape = app_state.shape_mode.lock().unwrap().clone();
            let topmost = *app_state.always_on_top.lock().unwrap();
            let hide_capture = app_state
                .get_setting("hideFromCapture")
                .as_bool()
                .unwrap_or(false);
            let first_launch = app_state
                .get_setting("firstLaunch")
                .as_bool()
                .unwrap_or(true);
            let show_intro = app_state
                .get_setting("showIntro")
                .as_bool()
                .unwrap_or(true);

            app.manage(app_state);

            let initial_state = if show_intro {
                "splash"
            } else if first_launch {
                "guide"
            } else {
                "idle"
            };
            *app.state::<AppState>().current_state.lock().unwrap() = initial_state.into();
            let (w, h) = window::state_size(initial_state, &shape);

            let win = WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
                .title("Capsule")
                .inner_size(w, h)
                .decorations(false)
                .transparent(true)
                .resizable(false)
                .shadow(false)
                .skip_taskbar(true)
                .always_on_top(topmost)
                .visible(false)
                .build()?;

            if hide_capture {
                window::set_content_protected_safe(&win, true);
            }

            let handle_for_evt = app.handle().clone();
            win.on_window_event(move |event| {
                if let tauri::WindowEvent::CloseRequested { .. } = event {
                    handle_for_evt.exit(0);
                }
            });

            let _ = window::apply_state_geometry(app.handle(), initial_state);
            let _ = setup_tray(app.handle());
            let _ = register_all_hotkeys(app.handle());
            let _ = win.show();
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_settings,
            set_setting,
            set_island_state,
            move_window_delta,
            reset_window_position,
            get_cursor_in_window,
            get_cursor_pos,
            set_mouse_passthrough,
            hide_window,
            show_window,
            quit_app,
            restart_app,
            open_data_dir,
            open_url,
            open_file,
            reveal_file,
            media_current,
            media_sessions,
            media_control,
            audio_get_volume,
            audio_set_volume,
            audio_set_mute,
            audio_peak,
            brightness_get,
            brightness_set,
            fetch_lyrics,
            net_get_json,
            translate_text,
            system_snapshot,
            clipboard_list,
            clipboard_poll,
            clipboard_write,
            clipboard_toggle_pin,
            clipboard_delete,
            clipboard_clear,
            ocr_file,
            ocr_data_url,
            ocr_history,
            ocr_clear_history,
            ocr_languages,
            take_screenshot,
            copy_screenshot,
            save_screenshot,
            discover_apps,
            search_files,
            pick_files,
            pick_folder,
            file_hash,
            album_thumbnail,
            asset_url,
            set_wallpaper,
            save_text_file,
        ])
        .run(tauri::generate_context!())
        .expect("error running Capsule");
}
