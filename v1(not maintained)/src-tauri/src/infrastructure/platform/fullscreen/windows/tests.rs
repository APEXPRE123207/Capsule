 

use super::*;
use windows_sys::Win32::{
    Foundation::POINT, Graphics::Gdi::MonitorFromPoint, UI::WindowsAndMessaging::*,
};

struct TestWindow(HWND);
impl Drop for TestWindow {
    fn drop(&mut self) {
        unsafe { DestroyWindow(self.0) };
    }
}

#[test]
fn detects_untitled_fullscreen_and_filters_non_application_windows() {
    unsafe {
        let monitor = MonitorFromPoint(POINT { x: 0, y: 0 }, MONITOR_DEFAULTTONEAREST);
        let mut info = MONITORINFO {
            cbSize: std::mem::size_of::<MONITORINFO>() as u32,
            ..Default::default()
        };
        assert_ne!(GetMonitorInfoW(monitor, &mut info), 0);
        let rect = info.rcMonitor;
        let window = TestWindow(CreateWindowExW(
            WS_EX_NOACTIVATE,
            windows_sys::w!("STATIC"),
            windows_sys::w!(""),
            WS_POPUP,
            rect.left,
            rect.top,
            rect.right - rect.left,
            rect.bottom - rect.top,
            std::ptr::null_mut(),
            std::ptr::null_mut(),
            std::ptr::null_mut(),
            std::ptr::null(),
        ));
        assert!(!window.0.is_null());
        assert!(!is_fullscreen(window.0, 0), "hidden window");
        ShowWindow(window.0, SW_SHOWNOACTIVATE);
        assert!(is_fullscreen(window.0, 0), "untitled borderless fullscreen");
        
        assert_eq!(
            any_except(0),
            Ok(true),
            "enumeration finds fullscreen window"
        );
        assert!(!is_fullscreen(window.0, std::process::id()), "own process");
        SetWindowLongPtrW(
            window.0,
            GWL_STYLE,
            (WS_POPUP | WS_VISIBLE | WS_DISABLED) as isize,
        );
        assert!(!is_fullscreen(window.0, 0), "disabled window");
        SetWindowLongPtrW(window.0, GWL_STYLE, (WS_POPUP | WS_VISIBLE) as isize);
        SetWindowLongPtrW(
            window.0,
            GWL_EXSTYLE,
            (WS_EX_NOACTIVATE | WS_EX_TOOLWINDOW) as isize,
        );
        assert!(!is_fullscreen(window.0, 0), "tool window");
        SetWindowLongPtrW(window.0, GWL_EXSTYLE, WS_EX_NOACTIVATE as isize);
        ShowWindow(window.0, SW_SHOWMINNOACTIVE);
        assert!(!is_fullscreen(window.0, 0), "minimized window");
        ShowWindow(window.0, SW_SHOWNOACTIVATE);
        SetWindowPos(
            window.0,
            std::ptr::null_mut(),
            rect.left,
            rect.top,
            rect.right - rect.left,
            rect.bottom - rect.top - 80,
            SWP_NOACTIVATE | SWP_NOZORDER,
        );
        assert!(!is_fullscreen(window.0, 0), "work-area-sized window");
        assert!(!is_fullscreen(GetDesktopWindow(), 0));
        assert!(!is_fullscreen(GetShellWindow(), 0));
        assert!(any().is_ok(), "real desktop enumeration");
    }
}
