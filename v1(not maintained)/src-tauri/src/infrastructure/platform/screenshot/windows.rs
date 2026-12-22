 

use crate::shared::Result;
use image::RgbaImage;
use std::{mem::size_of, ptr::null_mut};
use windows_sys::Win32::{
    Graphics::Gdi::{
        BitBlt, CreateCompatibleDC, CreateDIBSection, DeleteDC, DeleteObject, GdiFlush, GetDC,
        ReleaseDC, SelectObject, BITMAPINFO, BITMAPINFOHEADER, BI_RGB, CAPTUREBLT, DIB_RGB_COLORS,
        HBITMAP, HDC, SRCCOPY,
    },
    UI::WindowsAndMessaging::{
        GetSystemMetrics, SM_CXSCREEN, SM_CXVIRTUALSCREEN, SM_CYSCREEN, SM_CYVIRTUALSCREEN,
        SM_XVIRTUALSCREEN, SM_YVIRTUALSCREEN,
    },
};

#[derive(Default)]
struct CaptureHandles {
    screen: HDC,
    memory: HDC,
    bitmap: HBITMAP,
}

impl Drop for CaptureHandles {
    fn drop(&mut self) {
        unsafe {
            
            if !self.memory.is_null() {
                DeleteDC(self.memory);
            }
            if !self.bitmap.is_null() {
                DeleteObject(self.bitmap);
            }
            if !self.screen.is_null() {
                ReleaseDC(null_mut(), self.screen);
            }
        }
    }
}

pub(crate) fn capture(all: bool) -> Result<(i32, i32, RgbaImage)> {
    let (x, y, width, height) = unsafe {
        if all {
            (
                GetSystemMetrics(SM_XVIRTUALSCREEN),
                GetSystemMetrics(SM_YVIRTUALSCREEN),
                GetSystemMetrics(SM_CXVIRTUALSCREEN),
                GetSystemMetrics(SM_CYVIRTUALSCREEN),
            )
        } else {
            (
                0,
                0,
                GetSystemMetrics(SM_CXSCREEN),
                GetSystemMetrics(SM_CYSCREEN),
            )
        }
    };
    let pixels = i64::from(width) * i64::from(height);
    if width <= 0 || height <= 0 || pixels > 32 * 1024 * 1024 {
        return Err(format!("Invalid GDI capture dimensions ({width}x{height})"));
    }

    let mut handles = CaptureHandles {
        screen: unsafe { GetDC(null_mut()) },
        ..Default::default()
    };
    if handles.screen.is_null() {
        return Err("GetDC failed for screen capture".into());
    }
    handles.memory = unsafe { CreateCompatibleDC(handles.screen) };
    if handles.memory.is_null() {
        return Err("CreateCompatibleDC failed for screen capture".into());
    }

    let mut bits = null_mut();
    let info = BITMAPINFO {
        bmiHeader: BITMAPINFOHEADER {
            biSize: size_of::<BITMAPINFOHEADER>() as u32,
            biWidth: width,
            biHeight: -height,
            biPlanes: 1,
            biBitCount: 32,
            biCompression: BI_RGB,
            ..Default::default()
        },
        ..Default::default()
    };
    handles.bitmap = unsafe {
        CreateDIBSection(
            handles.screen,
            &info,
            DIB_RGB_COLORS,
            &mut bits,
            null_mut(),
            0,
        )
    };
    if handles.bitmap.is_null() || bits.is_null() {
        return Err("CreateDIBSection failed for screen capture".into());
    }

    let previous = unsafe { SelectObject(handles.memory, handles.bitmap) };
    if previous.is_null() || previous as isize == -1 {
        return Err("SelectObject failed for screen capture".into());
    }
    let copied = unsafe {
        BitBlt(
            handles.memory,
            0,
            0,
            width,
            height,
            handles.screen,
            x,
            y,
            SRCCOPY | CAPTUREBLT,
        )
    };
    let flushed = unsafe { GdiFlush() };
    if copied == 0 || flushed == 0 {
        return Err("BitBlt failed for screen capture".into());
    }

    let bgra = unsafe { std::slice::from_raw_parts(bits.cast::<u8>(), pixels as usize * 4) };
    let mut rgba = bgra.to_vec();
    for pixel in rgba.as_chunks_mut::<4>().0 {
        pixel.swap(0, 2);
        pixel[3] = 255;
    }
    let image = RgbaImage::from_raw(width as u32, height as u32, rgba)
        .ok_or("Invalid GDI capture buffer")?;
    Ok((x, y, image))
}
