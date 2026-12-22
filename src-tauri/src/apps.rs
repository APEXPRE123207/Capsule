// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207)
// Licensed under the MIT License.

//! App discovery, bounded local file search, streaming file hash,
//! album thumbnail generation, and desktop wallpaper control.

use base64::{engine::general_purpose::STANDARD, Engine};
use md5::Md5;
use serde_json::{json, Value};
use sha1::Sha1;
use sha2::{Digest, Sha256};
use std::fs::{self, File};
use std::io::Read;
use std::path::{Path, PathBuf};
use walkdir::WalkDir;

pub fn discover_apps() -> Vec<Value> {
    let mut apps = Vec::new();
    let mut seen = std::collections::HashSet::new();
    let mut roots = Vec::new();
    if let Ok(appdata) = std::env::var("APPDATA") {
        roots.push(PathBuf::from(appdata).join(r"Microsoft\Windows\Start Menu\Programs"));
    }
    if let Ok(progdata) = std::env::var("PROGRAMDATA") {
        roots.push(PathBuf::from(progdata).join(r"Microsoft\Windows\Start Menu\Programs"));
    }
    for root in roots {
        if !root.is_dir() {
            continue;
        }
        for entry in WalkDir::new(&root).max_depth(4).into_iter().flatten() {
            let path = entry.path();
            if !path.is_file() {
                continue;
            }
            let ext = path
                .extension()
                .and_then(|s| s.to_str())
                .unwrap_or("")
                .to_ascii_lowercase();
            if ext != "lnk" && ext != "url" {
                continue;
            }
            let name = path
                .file_stem()
                .and_then(|s| s.to_str())
                .unwrap_or("")
                .trim()
                .to_owned();
            if name.is_empty() {
                continue;
            }
            let low = name.to_ascii_lowercase();
            if low.contains("uninstall") || seen.contains(&low) {
                continue;
            }
            seen.insert(low);
            apps.push(json!({
                "name": name,
                "path": path.to_string_lossy(),
                "ext": ext,
            }));
        }
    }
    apps.sort_by(|a, b| {
        a["name"]
            .as_str()
            .unwrap_or("")
            .to_ascii_lowercase()
            .cmp(&b["name"].as_str().unwrap_or("").to_ascii_lowercase())
    });
    apps
}

pub fn search_files(root: &str, query: &str, ext_filter: &str, limit: usize) -> Vec<Value> {
    let root_path = Path::new(root);
    if !root_path.is_dir() {
        return Vec::new();
    }
    let q = query.trim().to_ascii_lowercase();
    let ext_f = ext_filter
        .trim()
        .trim_start_matches('.')
        .to_ascii_lowercase();
    let max_results = limit.clamp(1, 200);
    let mut results = Vec::new();

    for entry in WalkDir::new(root_path)
        .max_depth(8)
        .follow_links(false)
        .into_iter()
        .flatten()
    {
        if results.len() >= max_results {
            break;
        }
        let path = entry.path();
        let name = path
            .file_name()
            .and_then(|s| s.to_str())
            .unwrap_or("");
        if name.starts_with('.') {
            continue;
        }
        if !q.is_empty() && !name.to_ascii_lowercase().contains(&q) {
            continue;
        }
        let is_dir = path.is_dir();
        let ext = if is_dir {
            ""
        } else {
            path.extension().and_then(|s| s.to_str()).unwrap_or("")
        };
        if !ext_f.is_empty() && (is_dir || ext.to_ascii_lowercase() != ext_f) {
            continue;
        }
        let size = if is_dir {
            0
        } else {
            fs::metadata(path).map(|m| m.len()).unwrap_or(0)
        };
        results.push(json!({
            "name": name,
            "path": path.to_string_lossy(),
            "isDir": is_dir,
            "size": size,
            "ext": ext,
        }));
    }
    results
}

pub fn compute_hash(path: &str, algorithm: &str) -> Result<String, String> {
    let mut file = File::open(path).map_err(|e| e.to_string())?;
    let mut buf = [0u8; 64 * 1024];
    match algorithm.trim().to_ascii_lowercase().as_str() {
        "sha256" => {
            let mut h = Sha256::new();
            loop {
                let n = file.read(&mut buf).map_err(|e| e.to_string())?;
                if n == 0 {
                    break;
                }
                h.update(&buf[..n]);
            }
            Ok(hex::encode(h.finalize()))
        }
        "sha1" => {
            let mut h = Sha1::new();
            loop {
                let n = file.read(&mut buf).map_err(|e| e.to_string())?;
                if n == 0 {
                    break;
                }
                h.update(&buf[..n]);
            }
            Ok(hex::encode(h.finalize()))
        }
        "md5" => {
            let mut h = Md5::new();
            loop {
                let n = file.read(&mut buf).map_err(|e| e.to_string())?;
                if n == 0 {
                    break;
                }
                h.update(&buf[..n]);
            }
            Ok(hex::encode(h.finalize()))
        }
        _ => Err("Unsupported hash algorithm".into()),
    }
}

pub fn album_thumbnail(path: &str) -> Result<String, String> {
    let p = Path::new(path);
    let ext = p
        .extension()
        .and_then(|s| s.to_str())
        .unwrap_or("")
        .to_ascii_lowercase();
    if ext == "svg" {
        return crate::assets::asset_url(p);
    }
    let img = image::ImageReader::open(p)
        .map_err(|e| e.to_string())?
        .with_guessed_format()
        .map_err(|e| e.to_string())?
        .decode()
        .map_err(|e| e.to_string())?
        .thumbnail(320, 320);
    let mut bytes = Vec::new();
    let rgb = image::DynamicImage::ImageRgb8(img.to_rgb8());
    image::codecs::jpeg::JpegEncoder::new_with_quality(&mut bytes, 78)
        .encode_image(&rgb)
        .map_err(|e| e.to_string())?;
    Ok(format!("data:image/jpeg;base64,{}", STANDARD.encode(bytes)))
}

pub fn reveal_in_explorer(path: &str) -> Result<(), String> {
    #[cfg(windows)]
    {
        let target = Path::new(path);
        if !target.exists() {
            return Err("Path does not exist".into());
        }
        std::process::Command::new("explorer")
            .arg(format!("/select,{}", target.to_string_lossy()))
            .spawn()
            .map_err(|e| e.to_string())?;
        Ok(())
    }
    #[cfg(not(windows))]
    {
        let _ = path;
        Err("Not supported on this platform".into())
    }
}

pub fn set_desktop_wallpaper(path: &str) -> Result<bool, String> {
    #[cfg(windows)]
    unsafe {
        use std::os::windows::ffi::OsStrExt;
        use windows_sys::Win32::UI::WindowsAndMessaging::{
            SystemParametersInfoW, SPIF_SENDCHANGE, SPIF_UPDATEINIFILE, SPI_SETDESKWALLPAPER,
        };
        let p = Path::new(path);
        if !p.is_file() {
            return Err("Wallpaper file does not exist".into());
        }
        let wide: Vec<u16> = p
            .as_os_str()
            .encode_wide()
            .chain(std::iter::once(0))
            .collect();
        let ok = SystemParametersInfoW(
            SPI_SETDESKWALLPAPER,
            0,
            wide.as_ptr() as *mut _,
            SPIF_UPDATEINIFILE | SPIF_SENDCHANGE,
        );
        if ok == 0 {
            return Err("SystemParametersInfoW failed".into());
        }
        Ok(true)
    }
    #[cfg(not(windows))]
    {
        let _ = path;
        Ok(false)
    }
}
