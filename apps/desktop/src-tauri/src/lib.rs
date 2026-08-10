pub mod pty;
pub mod events;

use std::sync::Mutex;
use pty::PtyManager;

pub struct AppState {
    pub pty_manager: Mutex<PtyManager>,
}

#[tauri::command]
fn spawn_agent_session(state: tauri::State<AppState>, cwd: String, rpc_mode: bool) -> Result<pty::PtySessionInfo, String> {
    let mut manager = state.pty_manager.lock().map_err(|e| e.to_string())?;
    manager.spawn_pi_session(&cwd, rpc_mode).map_err(|e| e.to_string())
}

#[tauri::command]
fn write_terminal_input(state: tauri::State<AppState>, input: String) -> Result<(), String> {
    let manager = state.pty_manager.lock().map_err(|e| e.to_string())?;
    manager.write_bytes(input.as_bytes()).map_err(|e| e.to_string())
}

#[tauri::command]
fn minimize_window(window: tauri::Window) -> Result<(), String> {
    window.minimize().map_err(|e| e.to_string())
}

#[tauri::command]
fn toggle_maximize_window(window: tauri::Window) -> Result<(), String> {
    if window.is_maximized().unwrap_or(false) {
        window.unmaximize().map_err(|e| e.to_string())
    } else {
        window.maximize().map_err(|e| e.to_string())
    }
}

#[tauri::command]
fn close_window(window: tauri::Window) -> Result<(), String> {
    window.close().map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState {
            pty_manager: Mutex::new(PtyManager::new()),
        })
        .invoke_handler(tauri::generate_handler![
            spawn_agent_session,
            write_terminal_input,
            minimize_window,
            toggle_maximize_window,
            close_window
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
