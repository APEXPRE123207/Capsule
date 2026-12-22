 

#[cfg(windows)]
mod windows;

#[cfg(windows)]
pub(crate) use self::windows::{get, set};

#[cfg(not(windows))]
pub(crate) fn get() -> Option<u8> {
    None
}

#[cfg(not(windows))]
pub(crate) fn set(_percent: u8) -> bool {
    false
}
