 

//! Application lifecycle composition; feature state remains owned by its feature.

use crate::features::{downloads, images, media, music, runtime, system, updater};
use tauri::AppHandle;

/// Initialize each feature after shared paths and desktop preferences are managed.
pub(crate) fn start(app: &AppHandle) {
    system::start(app);
    media::start(app);
    music::start(app);
    downloads::start(app);
    images::start(app);
    updater::start(app);
    runtime::start(app);
}
/// Stop owned workers before native application teardown.
pub(crate) fn stop(app: &AppHandle) {
    system::stop(app);
    media::stop(app);
    runtime::stop(app);
    music::stop(app);
}
