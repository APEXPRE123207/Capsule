// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207)
// Licensed under the MIT License.

//! Windows Core Audio master volume, mute control, and live peak meter
//! (used to drive Capsule's bass-reactive music lights).

use serde_json::{json, Value};

#[cfg(windows)]
mod imp {
    use windows::Win32::Foundation::RPC_E_CHANGED_MODE;
    use windows::Win32::Media::Audio::Endpoints::{IAudioEndpointVolume, IAudioMeterInformation};
    use windows::Win32::Media::Audio::{eConsole, eRender, IMMDevice, IMMDeviceEnumerator, MMDeviceEnumerator};
    use windows::Win32::System::Com::{CoCreateInstance, CoInitializeEx, CoUninitialize, CLSCTX_ALL, COINIT_MULTITHREADED};

    struct ComGuard(bool);
    impl ComGuard {
        fn enter() -> Option<Self> {
            let hr = unsafe { CoInitializeEx(None, COINIT_MULTITHREADED) };
            if hr.is_ok() {
                Some(Self(true))
            } else if hr == RPC_E_CHANGED_MODE {
                Some(Self(false))
            } else {
                None
            }
        }
    }
    impl Drop for ComGuard {
        fn drop(&mut self) {
            if self.0 {
                unsafe { CoUninitialize() };
            }
        }
    }

    fn default_render_device() -> Result<IMMDevice, String> {
        let enumerator: IMMDeviceEnumerator =
            unsafe { CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL) }
                .map_err(|e| e.to_string())?;
        unsafe { enumerator.GetDefaultAudioEndpoint(eRender, eConsole) }
            .map_err(|e| e.to_string())
    }

    pub fn get_volume() -> Result<(f32, bool), String> {
        let _com = ComGuard::enter().ok_or("COM init failed")?;
        let device = default_render_device()?;
        let endpoint: IAudioEndpointVolume =
            unsafe { device.Activate(CLSCTX_ALL, None) }.map_err(|e| e.to_string())?;
        let level = unsafe { endpoint.GetMasterVolumeLevelScalar() }.map_err(|e| e.to_string())?;
        let muted = unsafe { endpoint.GetMute() }.map_err(|e| e.to_string())?.as_bool();
        Ok((level.clamp(0.0, 1.0), muted))
    }

    pub fn set_volume(level: f32) -> Result<(), String> {
        let _com = ComGuard::enter().ok_or("COM init failed")?;
        let device = default_render_device()?;
        let endpoint: IAudioEndpointVolume =
            unsafe { device.Activate(CLSCTX_ALL, None) }.map_err(|e| e.to_string())?;
        unsafe { endpoint.SetMasterVolumeLevelScalar(level.clamp(0.0, 1.0), std::ptr::null()) }
            .map_err(|e| e.to_string())
    }

    pub fn set_mute(muted: bool) -> Result<(), String> {
        let _com = ComGuard::enter().ok_or("COM init failed")?;
        let device = default_render_device()?;
        let endpoint: IAudioEndpointVolume =
            unsafe { device.Activate(CLSCTX_ALL, None) }.map_err(|e| e.to_string())?;
        unsafe { endpoint.SetMute(muted, std::ptr::null()) }.map_err(|e| e.to_string())
    }

    pub fn peak_level() -> f32 {
        let Some(_com) = ComGuard::enter() else {
            return 0.0;
        };
        let Ok(device) = default_render_device() else {
            return 0.0;
        };
        let Ok(meter) = (unsafe { device.Activate::<IAudioMeterInformation>(CLSCTX_ALL, None) }) else {
            return 0.0;
        };
        unsafe { meter.GetPeakValue() }.unwrap_or(0.0).clamp(0.0, 1.0)
    }
}

pub fn get_state() -> Value {
    #[cfg(windows)]
    match imp::get_volume() {
        Ok((level, muted)) => json!({ "level": (level * 100.0).round() as i32, "muted": muted }),
        Err(e) => json!({ "level": 0, "muted": false, "error": e }),
    }
    #[cfg(not(windows))]
    json!({ "level": 0, "muted": false })
}

pub fn set_level(percent: f32) -> Result<bool, String> {
    #[cfg(windows)]
    {
        imp::set_volume((percent / 100.0).clamp(0.0, 1.0))?;
        Ok(true)
    }
    #[cfg(not(windows))]
    {
        let _ = percent;
        Ok(false)
    }
}

pub fn set_mute(muted: bool) -> Result<bool, String> {
    #[cfg(windows)]
    {
        imp::set_mute(muted)?;
        Ok(true)
    }
    #[cfg(not(windows))]
    {
        let _ = muted;
        Ok(false)
    }
}

pub fn peak_level() -> f32 {
    #[cfg(windows)]
    {
        imp::peak_level()
    }
    #[cfg(not(windows))]
    {
        0.0
    }
}
