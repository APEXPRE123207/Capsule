 

use crate::shared::Result;
use serde_json::{json, Value};

pub(crate) enum Operation {
    
    Get,
    
    Set(u8),
    
    GetMute,
    
    ToggleMute,
}

pub(crate) async fn run(operation: Operation) -> Result<Value> {
    tauri::async_runtime::spawn_blocking(move || execute(operation))
        .await
        .map_err(|error| error.to_string())
}

#[cfg(windows)]
fn execute(operation: Operation) -> Value {
    match operation {
        Operation::Get => json!(native::level().and_then(percent)),
        Operation::Set(value) => json!(native::set_level(f32::from(value) / 100.)),
        Operation::GetMute => json!(native::mute(false)),
        Operation::ToggleMute => json!(native::mute(true)),
    }
}

#[cfg(not(windows))]
fn execute(operation: Operation) -> Value {
    match operation {
        Operation::Set(value) => {
            let _ = value;
            json!(false)
        }
        _ => Value::Null,
    }
}

#[cfg(windows)]
fn percent(scalar: f32) -> Option<u8> {
    scalar
        .is_finite()
        .then(|| (scalar.clamp(0., 1.) * 100.).round_ties_even() as u8)
}

#[cfg(windows)]
mod native {
    use crate::infrastructure::platform::ComApartment;
    use windows::{
        core::GUID,
        Win32::{
            Media::Audio::{
                eMultimedia, eRender, Endpoints::IAudioEndpointVolume, IMMDeviceEnumerator,
                MMDeviceEnumerator,
            },
            System::Com::{CoCreateInstance, CLSCTX_ALL},
        },
    };

    fn output<T>(
        action: impl FnOnce(IAudioEndpointVolume) -> windows::core::Result<T>,
    ) -> Option<T> {
        let _apartment = ComApartment::enter()?;
        unsafe {
            let devices: IMMDeviceEnumerator =
                CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL).ok()?;
            let device = devices.GetDefaultAudioEndpoint(eRender, eMultimedia).ok()?;
            action(device.Activate(CLSCTX_ALL, None).ok()?).ok()
        }
    }

    pub(super) fn level() -> Option<f32> {
        output(|device| unsafe { device.GetMasterVolumeLevelScalar() })
    }

    pub(super) fn set_level(value: f32) -> bool {
        output(|device| unsafe { device.SetMasterVolumeLevelScalar(value, &GUID::zeroed()) })
            .is_some()
    }

    pub(super) fn mute(toggle: bool) -> Option<bool> {
        output(|device| unsafe {
            let muted = device.GetMute()?.as_bool();
            if toggle {
                device.SetMute(!muted, &GUID::zeroed())?;
            }
            Ok(muted ^ toggle)
        })
    }
}

#[cfg(all(test, windows))]
mod tests {
    use super::percent;

    #[test]
    fn normalizes_native_levels_without_treating_invalid_data_as_silence() {
        assert_eq!(percent(-0.1), Some(0));
        assert_eq!(percent(0.125), Some(12));
        assert_eq!(percent(0.375), Some(38));
        assert_eq!(percent(1.1), Some(100));
        assert_eq!(percent(f32::NAN), None);
        assert_eq!(percent(f32::INFINITY), None);
    }
}
