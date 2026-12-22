// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207)
// Licensed under the MIT License.

//! Windows display brightness control via built-in WMI PowerShell queries.
//! Zero extra crate dependencies; works on laptops and returns a clear fallback
//! on external desktops that do not expose WMI brightness.

#[cfg(windows)]
use std::os::windows::process::CommandExt;
#[cfg(windows)]
use std::process::Command;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

#[cfg(windows)]
pub fn get_brightness() -> Result<u32, String> {
    let out = Command::new("powershell")
        .creation_flags(CREATE_NO_WINDOW)
        .args([
            "-NoProfile",
            "-NonInteractive",
            "-Command",
            "(Get-CimInstance -Namespace root/WMI -ClassName WmiMonitorBrightness -ErrorAction Stop | Select-Object -First 1).CurrentBrightness",
        ])
        .output()
        .map_err(|e| e.to_string())?;
    if !out.status.success() {
        return Err("Brightness control unavailable on this display".into());
    }
    let text = String::from_utf8_lossy(&out.stdout).trim().to_owned();
    text.parse::<u32>()
        .map(|v| v.min(100))
        .map_err(|_| "Brightness value unavailable".into())
}

#[cfg(windows)]
pub fn set_brightness(percent: u32) -> Result<bool, String> {
    let level = percent.min(100);
    let script = format!(
        "$m = Get-CimInstance -Namespace root/WMI -ClassName WmiMonitorBrightnessMethods -ErrorAction Stop | Select-Object -First 1; Invoke-CimMethod -InputObject $m -MethodName WmiSetBrightness -Arguments @{{ Brightness = {level}; Timeout = 1 }} | Out-Null"
    );
    let out = Command::new("powershell")
        .creation_flags(CREATE_NO_WINDOW)
        .args(["-NoProfile", "-NonInteractive", "-Command", &script])
        .output()
        .map_err(|e| e.to_string())?;
    if !out.status.success() {
        return Err("Brightness control unavailable on this display".into());
    }
    Ok(true)
}

#[cfg(not(windows))]
pub fn get_brightness() -> Result<u32, String> {
    Err("Brightness control is only supported on Windows".into())
}

#[cfg(not(windows))]
pub fn set_brightness(_percent: u32) -> Result<bool, String> {
    Err("Brightness control is only supported on Windows".into())
}
