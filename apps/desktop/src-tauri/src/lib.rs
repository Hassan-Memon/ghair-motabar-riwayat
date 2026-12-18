//! The desktop app is the Expo web export in a native window. Everything the reader sees comes
//! from that export (search runs on SQLite wasm with FTS5 inside the page); this shell adds the
//! window, remembered size and position, opening links in the system browser, printing, and
//! updating itself from the signed feed in GitHub Releases (`desktop-latest/latest.json`).

use serde::Serialize;
use tauri::{AppHandle, WebviewWindow};
use tauri_plugin_updater::UpdaterExt;

/// What the page needs to offer an update: the new version and its release notes.
#[derive(Serialize)]
struct UpdateInfo {
    version: String,
    notes: Option<String>,
}

/// Asks the feed whether a newer signed version exists. `None` when this one is the newest.
#[tauri::command]
async fn check_update(app: AppHandle) -> Result<Option<UpdateInfo>, String> {
    let update = app
        .updater()
        .map_err(|e| e.to_string())?
        .check()
        .await
        .map_err(|e| e.to_string())?;
    Ok(update.map(|u| UpdateInfo {
        version: u.version,
        notes: u.body,
    }))
}

/// Downloads the update, checks its signature against the public key in `tauri.conf.json`,
/// installs it and restarts. Only ever called after the reader pressed the button.
#[tauri::command]
async fn install_update(app: AppHandle) -> Result<(), String> {
    let update = app
        .updater()
        .map_err(|e| e.to_string())?
        .check()
        .await
        .map_err(|e| e.to_string())?;
    let Some(update) = update else {
        return Ok(());
    };
    update
        .download_and_install(|_, _| {}, || {})
        .await
        .map_err(|e| e.to_string())?;
    app.restart();
}

/// The WebView's own print dialog. macOS WebViews ignore `window.print()`, so the page asks here.
#[tauri::command]
fn print_page(window: WebviewWindow) -> Result<(), String> {
    window.print().map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .invoke_handler(tauri::generate_handler![check_update, install_update, print_page])
        .run(tauri::generate_context!())
        .expect("error while running the application");
}
