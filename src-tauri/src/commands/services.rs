 

use crate::{
    features::{
        capture::tools as capture_tools, downloads, extensions, files, images, mail, media, music,
        runtime, system, updater,
    },
    shared::Result,
};
use serde_json::Value;
use tauri::AppHandle;

pub(super) async fn handle(
    app: &AppHandle,
    channel: &str,
    args: &[Value],
) -> Option<Result<Value>> {
    if extensions::handles(channel) {
        return Some(extensions::handle(app, channel, args).await);
    }
    if updater::handles(channel) {
        return Some(updater::handle(app, channel, args).await);
    }
    if images::handles(channel) {
        return Some(images::handle(app, channel, args).await);
    }
    if runtime::handles(channel) {
        return Some(runtime::handle(app, channel, args).await);
    }
    if mail::handles(channel) {
        return Some(mail::handle(app, channel, args).await);
    }
    if downloads::handles(channel) {
        return Some(downloads::handle(app, channel, args).await);
    }
    if capture_tools::handles(channel) {
        return Some(capture_tools::handle(app, channel, args).await);
    }
    if files::handles(channel) {
        return Some(files::handle(app, channel, args).await);
    }
    if system::handles(channel) {
        return Some(system::handle(app, channel, args).await);
    }
    if media::handles(channel) {
        return Some(media::handle(app, channel, args).await);
    }
    if music::handles(channel) {
        return Some(music::handle(app, channel, args).await);
    }
    None
}
