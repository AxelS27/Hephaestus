import { invoke } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';

export function Header() {
  const handleMinimize = async () => {
    try {
      await invoke('minimize_window');
    } catch {
      try {
        const appWindow = getCurrentWindow();
        await appWindow.minimize();
      } catch {
        // Fallback for browser dev mode
      }
    }
  };

  const handleMaximize = async () => {
    try {
      await invoke('toggle_maximize_window');
    } catch {
      try {
        const appWindow = getCurrentWindow();
        await appWindow.toggleMaximize();
      } catch {
        // Fallback for browser dev mode
      }
    }
  };

  const handleClose = async () => {
    try {
      await invoke('close_window');
    } catch {
      try {
        const appWindow = getCurrentWindow();
        await appWindow.close();
      } catch {
        // Fallback for browser dev mode
      }
    }
  };

  return (
    <header className="custom-titlebar" data-tauri-drag-region>
      <div className="header-left" data-tauri-drag-region>
        <div className="brand" data-tauri-drag-region>⚒️ HEPHAESTUS</div>
      </div>
      
      <div className="header-center" data-tauri-drag-region />

      <div className="header-right window-controls">
        <button className="win-btn min" onClick={handleMinimize} title="Minimize">
          ─
        </button>
        <button className="win-btn max" onClick={handleMaximize} title="Maximize">
          □
        </button>
        <button className="win-btn close" onClick={handleClose} title="Close">
          ✕
        </button>
      </div>
    </header>
  );
}
