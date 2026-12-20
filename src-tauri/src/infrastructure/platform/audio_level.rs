/*
 * Capsule - Dynamic Island for Windows.
 */

//! Lightweight real-time system audio peak meter via Windows Core Audio (IAudioMeterInformation).
//! Zero background threads: sampled on demand only when music is actively playing.

#[cfg(windows)]
pub(crate) fn peak_level() -> f32 {
    use crate::infrastructure::platform::ComApartment;
    use windows::Win32::{
        Media::Audio::{
            eMultimedia, eRender, Endpoints::IAudioMeterInformation, IMMDeviceEnumerator,
            MMDeviceEnumerator,
        },
        System::Com::{CoCreateInstance, CLSCTX_ALL},
    };

    let Some(_apartment) = ComApartment::enter() else {
        return 0.0;
    };
    unsafe {
        let Ok(devices): windows::core::Result<IMMDeviceEnumerator> =
            CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL)
        else {
            return 0.0;
        };
        let Ok(device) = devices.GetDefaultAudioEndpoint(eRender, eMultimedia) else {
            return 0.0;
        };
        let Ok(meter): windows::core::Result<IAudioMeterInformation> =
            device.Activate(CLSCTX_ALL, None)
        else {
            return 0.0;
        };
        meter
            .GetPeakValue()
            .ok()
            .filter(|v| v.is_finite())
            .map(|v| v.clamp(0.0, 1.0))
            .unwrap_or(0.0)
    }
}

#[cfg(not(windows))]
pub(crate) fn peak_level() -> f32 {
    0.0
}
