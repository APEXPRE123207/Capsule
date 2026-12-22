 

pub(crate) mod paths;
mod store;
use std::path::PathBuf;
pub(crate) use store::Store;
use tauri::{AppHandle, Manager};

pub(crate) struct AppPaths {
    pub data_dir: PathBuf,
    pub store_dir: PathBuf,
}
impl AppPaths {
    pub(crate) fn new(store_dir: PathBuf) -> Self {
        let data_dir = store_dir.parent().unwrap_or(&store_dir).to_path_buf();
        Self {
            data_dir,
            store_dir,
        }
    }
}

pub(crate) fn data_dir(app: &AppHandle) -> PathBuf {
    app.state::<AppPaths>().data_dir.clone()
}
