// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207)
// Licensed under the MIT License.

//! Native Win32 GDI screen capture.
//! Always hides the Capsule window first, waits briefly for DWM repaint,
//! captures cleanly, and restores Capsule even if capture fails.

use base64::{engine::general_purpose::STANDARD, Engine};
use image::{codecs::png::PngEncoder, ColorType, ImageEncoder, RgbaImage};
use std::io::Cursor;

#[cfg(windows)]
pub fn capture_virtual_screen() -> Result<(i32, i32, u32, u32, RgbaImage), String> {
    use windows_sys::Win32::Graphics::Gdi::{
        BitBlt, CreateCompatibleBitmap, CreateCompatibleDC, DeleteDC, DeleteObject, GetDC,
        GetDIBits, ReleaseDC, SelectObject, BITMAPINFO, BITMAPINFOHEADER, BI_RGB, DIB_RGB_COLORS,
        SRCCOPY,
    };
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        GetSystemMetrics, SM_CXSCREEN, SM_CYSCREEN,
    };

    unsafe {
        let x = 0;
        let y = 0;
        let w = GetSystemMetrics(SM_CXSCREEN);
        let h = GetSystemMetrics(SM_CYSCREEN);
        if w <= 0 || h <= 0 {
            return Err("Invalid screen metrics".into());
        }

        let hdc_screen = GetDC(std::ptr::null_mut());
        if hdc_screen.is_null() {
            return Err("GetDC failed".into());
        }
        let hdc_mem = CreateCompatibleDC(hdc_screen);
        if hdc_mem.is_null() {
            ReleaseDC(std::ptr::null_mut(), hdc_screen);
            return Err("CreateCompatibleDC failed".into());
        }
        let hbm = CreateCompatibleBitmap(hdc_screen, w, h);
        if hbm.is_null() {
            DeleteDC(hdc_mem);
            ReleaseDC(std::ptr::null_mut(), hdc_screen);
            return Err("CreateCompatibleBitmap failed".into());
        }
        let old = SelectObject(hdc_mem, hbm);
        let ok = BitBlt(hdc_mem, 0, 0, w, h, hdc_screen, x, y, SRCCOPY);
        if ok == 0 {
            SelectObject(hdc_mem, old);
            DeleteObject(hbm);
            DeleteDC(hdc_mem);
            ReleaseDC(std::ptr::null_mut(), hdc_screen);
            return Err("BitBlt failed".into());
        }

        let mut bmi: BITMAPINFO = std::mem::zeroed();
        bmi.bmiHeader.biSize = std::mem::size_of::<BITMAPINFOHEADER>() as u32;
        bmi.bmiHeader.biWidth = w;
        bmi.bmiHeader.biHeight = -h; // top-down
        bmi.bmiHeader.biPlanes = 1;
        bmi.bmiHeader.biBitCount = 32;
        bmi.bmiHeader.biCompression = BI_RGB;

        let mut buf = vec![0u8; (w as usize) * (h as usize) * 4];
        let lines = GetDIBits(
            hdc_mem,
            hbm,
            0,
            h as u32,
            buf.as_mut_ptr().cast(),
            &mut bmi,
            DIB_RGB_COLORS,
        );

        SelectObject(hdc_mem, old);
        DeleteObject(hbm);
        DeleteDC(hdc_mem);
        ReleaseDC(std::ptr::null_mut(), hdc_screen);

        if lines == 0 {
            return Err("GetDIBits failed".into());
        }
        // Convert BGRA -> RGBA and force opaque alpha
        for px in buf.chunks_exact_mut(4) {
            px.swap(0, 2);
            px[3] = 255;
        }
        let img = RgbaImage::from_raw(w as u32, h as u32, buf)
            .ok_or("Failed to build RGBA image")?;
        Ok((x, y, w as u32, h as u32, img))
    }
}

#[cfg(not(windows))]
pub fn capture_virtual_screen() -> Result<(i32, i32, u32, u32, RgbaImage), String> {
    Err("Screen capture is only supported on Windows".into())
}

pub fn encode_png_data_url(img: &RgbaImage) -> Result<String, String> {
    let mut out = Cursor::new(Vec::new());
    PngEncoder::new(&mut out)
        .write_image(img.as_raw(), img.width(), img.height(), ColorType::Rgba8.into())
        .map_err(|e| e.to_string())?;
    Ok(format!("data:image/png;base64,{}", STANDARD.encode(out.into_inner())))
}

pub fn copy_data_url_to_clipboard(data_url: &str) -> Result<(), String> {
    let b64 = data_url
        .split_once(',')
        .map(|(_, r)| r)
        .unwrap_or(data_url);
    let bytes = STANDARD.decode(b64).map_err(|e| e.to_string())?;
    let rgba = image::load_from_memory(&bytes)
        .map_err(|e| e.to_string())?
        .into_rgba8();
    arboard::Clipboard::new()
        .map_err(|e| e.to_string())?
        .set_image(arboard::ImageData {
            width: rgba.width() as usize,
            height: rgba.height() as usize,
            bytes: std::borrow::Cow::Owned(rgba.into_raw()),
        })
        .map_err(|e| e.to_string())
}

pub fn save_data_url(data_url: &str) -> Result<bool, String> {
    let b64 = data_url
        .split_once(',')
        .map(|(_, r)| r)
        .unwrap_or(data_url);
    let bytes = STANDARD.decode(b64).map_err(|e| e.to_string())?;
    if let Some(path) = rfd::FileDialog::new()
        .add_filter("PNG Image", &["png"])
        .set_file_name("Capsule.png")
        .save_file()
    {
        std::fs::write(path, bytes).map_err(|e| e.to_string())?;
        return Ok(true);
    }
    Ok(false)
}
