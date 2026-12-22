 

pub(crate) mod audio_level;
pub(crate) mod brightness;
pub(crate) mod fullscreen;
#[cfg(windows)]
pub(crate) mod screenshot;
#[cfg(windows)]
pub(crate) mod smtc;
pub(crate) mod telemetry;
pub(crate) mod volume;
pub(crate) mod window;
#[cfg(windows)]
mod wmi;

#[cfg(windows)]
pub(super) struct ComApartment(bool);

#[cfg(windows)]
impl ComApartment {

    pub(super) fn enter() -> Option<Self> {
        use windows::Win32::{
            Foundation::RPC_E_CHANGED_MODE,
            System::Com::{CoInitializeEx, COINIT_MULTITHREADED},
        };
        let status = unsafe { CoInitializeEx(None, COINIT_MULTITHREADED) };
        
        (status.is_ok() || status == RPC_E_CHANGED_MODE).then_some(Self(status.is_ok()))
    }
}

#[cfg(windows)]
impl Drop for ComApartment {
    fn drop(&mut self) {
        if self.0 {
            unsafe { windows::Win32::System::Com::CoUninitialize() };
        }
    }
}
