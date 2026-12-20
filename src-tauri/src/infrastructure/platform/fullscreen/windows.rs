 

use super::fills_display;
use windows_sys::Win32::{
    Foundation::{HWND, LPARAM, RECT},
    Graphics::{
        Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED, DWMWA_EXTENDED_FRAME_BOUNDS},
        Gdi::{GetMonitorInfoW, MonitorFromWindow, MONITORINFO, MONITOR_DEFAULTTONEAREST},
    },
    UI::WindowsAndMessaging::{
        EnumWindows, GetClassNameW, GetDesktopWindow, GetShellWindow, GetWindowLongPtrW,
        GetWindowRect, GetWindowThreadProcessId, IsIconic, IsWindowVisible, GWL_EXSTYLE, GWL_STYLE,
        WS_DISABLED, WS_EX_TOOLWINDOW,
    },
};

fn edges(rect: RECT) -> [f64; 4] {
    [
        rect.left as f64,
        rect.top as f64,
        rect.right as f64,
        rect.bottom as f64,
    ]
}

fn is_fullscreen(window: HWND, excluded_pid: u32) -> bool {
    unsafe {
        let mut pid = 0;
        if GetWindowThreadProcessId(window, &mut pid) == 0
            || pid == excluded_pid
            || IsWindowVisible(window) == 0
            || IsIconic(window) != 0
            || GetWindowLongPtrW(window, GWL_STYLE) as u32 & WS_DISABLED != 0
            || GetWindowLongPtrW(window, GWL_EXSTYLE) as u32 & WS_EX_TOOLWINDOW != 0
            || window == GetDesktopWindow()
            || window == GetShellWindow()
        {
            return false;
        }
        
        let mut class = [0u16; 128];
        let length = GetClassNameW(window, class.as_mut_ptr(), class.len() as i32);
        if length <= 0
            || matches!(
                String::from_utf16_lossy(&class[..length as usize]).as_str(),
                "Progman" | "WorkerW" | "Shell_TrayWnd" | "Shell_SecondaryTrayWnd"
            )
        {
            return false;
        }
        let mut cloaked = 0u32;
        if DwmGetWindowAttribute(
            window,
            DWMWA_CLOAKED as u32,
            std::ptr::from_mut(&mut cloaked).cast(),
            std::mem::size_of_val(&cloaked) as u32,
        ) >= 0
            && cloaked != 0
        {
            return false;
        }
        let mut bounds = RECT::default();
        if DwmGetWindowAttribute(
            window,
            DWMWA_EXTENDED_FRAME_BOUNDS as u32,
            std::ptr::from_mut(&mut bounds).cast(),
            std::mem::size_of_val(&bounds) as u32,
        ) < 0
            && GetWindowRect(window, &mut bounds) == 0
        {
            return false;
        }
        let monitor = MonitorFromWindow(window, MONITOR_DEFAULTTONEAREST);
        let mut info = MONITORINFO {
            cbSize: std::mem::size_of::<MONITORINFO>() as u32,
            ..Default::default()
        };
        !monitor.is_null()
            && GetMonitorInfoW(monitor, &mut info) != 0
            && fills_display(edges(bounds), edges(info.rcMonitor))
    }
}

struct Search {
    excluded_pid: u32,
    found: bool,
}

unsafe extern "system" fn visit(window: HWND, parameter: LPARAM) -> i32 {
    let search = unsafe { &mut *(parameter as *mut Search) };
    search.found = is_fullscreen(window, search.excluded_pid);
    i32::from(!search.found)
}

pub(crate) fn any() -> Result<bool, String> {
    any_except(std::process::id())
}

fn any_except(excluded_pid: u32) -> Result<bool, String> {
    let mut search = Search {
        excluded_pid,
        found: false,
    };
    let completed = unsafe { EnumWindows(Some(visit), std::ptr::from_mut(&mut search) as LPARAM) };
    let found = search.found;
    if completed == 0 && !found {
        return Err(format!(
            "EnumWindows failed: {}",
            std::io::Error::last_os_error()
        ));
    }
    Ok(found)
}

#[cfg(test)]
mod tests;
