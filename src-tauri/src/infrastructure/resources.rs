 

//! Bundled native executables and browser resources, independent of business features.

use crate::shared::Result;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

/// Resolve bundled media tools; production never falls back to the user's PATH.
fn media_binary(app: &AppHandle, tool: &str) -> Result<PathBuf> {
    let name = format!("{tool}{}", if cfg!(windows) { ".exe" } else { "" });
    if let Ok(resources) = app.path().resource_dir() {
        let file = resources.join("native/ffmpeg").join(&name);
        if file.is_file() {
            return Ok(file);
        }
    }
    #[cfg(debug_assertions)]
    {
        let override_name = format!("{}_BIN", tool.to_ascii_uppercase());
        if let Some(path) = std::env::var_os(override_name)
            .map(PathBuf::from)
            .filter(|path| path.is_file())
        {
            return Ok(path);
        }
        let resources = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .join("resources/native/ffmpeg")
            .join(&name);
        if resources.is_file() {
            return Ok(resources);
        }
        if tool == "ffmpeg" {
            let development = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
                .join("../node_modules/ffmpeg-static")
                .join(&name);
            if development.is_file() {
                return Ok(development);
            }
        }
    }
    Err(format!("Bundled {tool} missing; run npm run plugins:build"))
}
/// Existing callers report a missing converter through the shared process error path.
pub(crate) fn ffmpeg(app: &AppHandle) -> PathBuf {
    media_binary(app, "ffmpeg").unwrap_or_else(|_| {
        app.path()
            .resource_dir()
            .unwrap_or_else(|_| std::env::temp_dir().join("capsule-unavailable-resources"))
            .join("native/ffmpeg")
            .join(if cfg!(windows) {
                "ffmpeg.exe"
            } else {
                "ffmpeg"
            })
    })
}
/// Metadata requires the bundled ffprobe; no global executable is consulted.
pub(crate) fn ffprobe(app: &AppHandle) -> Result<PathBuf> {
    media_binary(app, "ffprobe")
}
/// Resolve an embedded browser SDK directory, preserving the development resource fallback.
pub(crate) fn browser_assets(app: &AppHandle, name: &str, entry: &str) -> Result<PathBuf> {
    let resources = app
        .path()
        .resource_dir()
        .map_err(|e| e.to_string())?
        .join(name);
    #[cfg(debug_assertions)]
    {
        if !resources.join(entry).is_file() {
            return Ok(PathBuf::from(env!("CARGO_MANIFEST_DIR"))
                .join("../resources")
                .join(name));
        }
    }
    let _ = entry;
    Ok(resources)
}
