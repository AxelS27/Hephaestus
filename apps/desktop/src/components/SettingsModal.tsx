import React, { useState, useEffect, useRef } from 'react';
import { mapProfileService } from '../services/mapProfileService';
import { themeService, ThemeProfile } from '../services/themeService';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSandbox?: () => void;
}

type TabType = 'theme' | 'general' | 'controls' | 'storage';

export function SettingsModal({ isOpen, onClose, onOpenSandbox }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>('theme');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const themeFileInputRef = useRef<HTMLInputElement>(null);

  // Map & Grid Settings
  const [gridWidth, setGridWidth] = useState<number>(96);
  const [gridHeight, setGridHeight] = useState<number>(60);
  const [tileSize, setTileSize] = useState<number>(32);
  const [pixelArtMode, setPixelArtMode] = useState<boolean>(true);
  const [tileOverlap, setTileOverlap] = useState<number>(0.5);

  // Theme State
  const [allThemes, setAllThemes] = useState<Record<string, ThemeProfile>>({});
  const [selectedThemeId, setSelectedThemeId] = useState<string>('default_dark');
  const [editingTheme, setEditingTheme] = useState<ThemeProfile>(themeService.getActiveTheme());

  useEffect(() => {
    if (!isOpen) return;
    const profile = mapProfileService.getActiveProfile();
    setGridWidth(profile.gridWidth || 96);
    setGridHeight(profile.gridHeight || 60);
    setTileSize(profile.tileSize || 32);

    const currentAll = themeService.getAllThemes();
    const active = themeService.getActiveTheme();
    setAllThemes(currentAll);
    setSelectedThemeId(active.id);
    setEditingTheme({ ...active });
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectTheme = (themeId: string) => {
    const target = allThemes[themeId];
    if (target) {
      setSelectedThemeId(themeId);
      setEditingTheme({ ...target });
      themeService.setActiveTheme(themeId);
    }
  };

  const handleCreateNewThemeProfile = () => {
    const newName = prompt('Enter a name for your new Theme Profile:', 'My Custom Theme');
    if (!newName) return;

    const newId = `custom_theme_${Date.now()}`;
    const newProfile: ThemeProfile = {
      ...editingTheme,
      id: newId,
      name: newName,
      isPreset: false,
    };

    themeService.saveCustomTheme(newProfile);
    setAllThemes(themeService.getAllThemes());
    setSelectedThemeId(newId);
    setEditingTheme(newProfile);
  };

  const handleSaveCurrentThemeChanges = () => {
    if (editingTheme.isPreset) {
      // If editing a preset, prompt to save as a new custom theme
      const newName = prompt('Preset themes cannot be overwritten directly. Save as a new custom profile name:', `${editingTheme.name} (Custom)`);
      if (!newName) return;

      const newId = `custom_theme_${Date.now()}`;
      const newProfile: ThemeProfile = {
        ...editingTheme,
        id: newId,
        name: newName,
        isPreset: false,
      };

      themeService.saveCustomTheme(newProfile);
      setAllThemes(themeService.getAllThemes());
      setSelectedThemeId(newId);
      setEditingTheme(newProfile);
    } else {
      themeService.saveCustomTheme(editingTheme);
      setAllThemes(themeService.getAllThemes());
    }
  };

  const handleDeleteCurrentTheme = () => {
    if (editingTheme.isPreset) {
      alert('Preset themes cannot be deleted.');
      return;
    }

    if (window.confirm(`⚠️ Delete theme profile "${editingTheme.name}"?`)) {
      themeService.deleteCustomTheme(editingTheme.id);
      const updatedAll = themeService.getAllThemes();
      setAllThemes(updatedAll);
      handleSelectTheme('default_dark');
    }
  };

  const handleImportThemeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const imported = themeService.importThemeJson(text);
        setAllThemes(themeService.getAllThemes());
        setSelectedThemeId(imported.id);
        setEditingTheme(imported);
        alert(`✨ Successfully imported theme profile: "${imported.name}"!`);
      } catch (err) {
        alert(`❌ Failed to import theme profile: ${(err as Error).message}`);
      }
    };
    reader.readAsText(file);
    if (themeFileInputRef.current) themeFileInputRef.current.value = '';
  };

  const handleSaveSettings = () => {
    const profile = mapProfileService.getActiveProfile();
    profile.gridWidth = gridWidth;
    profile.gridHeight = gridHeight;
    profile.tileSize = tileSize;
    mapProfileService.saveProfile(profile);

    // Save active theme
    handleSaveCurrentThemeChanges();
    onClose();
  };

  const handleResetData = () => {
    if (window.confirm('⚠️ Apakah Anda yakin ingin mereset seluruh data map profile ke kondisi awal?')) {
      localStorage.removeItem('hephaestus_active_map_profile');
      window.location.reload();
    }
  };

  const handleExportMapJson = () => {
    const profile = mapProfileService.getActiveProfile();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(profile, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `hephaestus_map_profile_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="sandbox-modal-overlay">
      <div className="vscode-settings-frame">
        {/* Header */}
        <div className="vscode-settings-header">
          <div className="vscode-settings-title">
            <span style={{ fontSize: '14px' }}>⚙️ SETTINGS & THEMES</span>
            <span className="sprout-badge gold" style={{ fontSize: '9px' }}>VSCode Style</span>
          </div>

          {/* Search Box */}
          <div className="vscode-search-box">
            <span style={{ fontSize: '11px', color: '#feae34' }}>🔍</span>
            <input
              type="text"
              placeholder="Search settings (e.g. theme, void, grid, header)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="vscode-search-input"
            />
          </div>

          <button className="sandbox-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Body Area: Left Navigation Tabs + Right Settings Content */}
        <div className="vscode-settings-body">
          {/* Left Sidebar Nav */}
          <aside className="vscode-settings-nav">
            <div
              className={`vscode-nav-item ${activeTab === 'theme' ? 'active' : ''}`}
              onClick={() => setActiveTab('theme')}
            >
              <span className="nav-icon">🎨</span>
              <span className="nav-text">Theme & World</span>
            </div>

            <div
              className={`vscode-nav-item ${activeTab === 'general' ? 'active' : ''}`}
              onClick={() => setActiveTab('general')}
            >
              <span className="nav-icon">⚙️</span>
              <span className="nav-text">General Engine</span>
            </div>

            <div
              className={`vscode-nav-item ${activeTab === 'controls' ? 'active' : ''}`}
              onClick={() => setActiveTab('controls')}
            >
              <span className="nav-icon">🎮</span>
              <span className="nav-text">Controls & Keys</span>
            </div>

            <div
              className={`vscode-nav-item ${activeTab === 'storage' ? 'active' : ''}`}
              onClick={() => setActiveTab('storage')}
            >
              <span className="nav-icon">📁</span>
              <span className="nav-text">Storage & Backup</span>
            </div>
          </aside>

          {/* Right Content Panel */}
          <div className="vscode-settings-content">
            {/* UNIFIED THEME & WORLD TAB */}
            {activeTab === 'theme' && (
              <div className="vscode-settings-section">
                <h3 className="section-heading">🎨 Custom Theme Profiles & World Environment</h3>

                {/* Theme Selector & Actions Bar */}
                <div className="setting-card" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="setting-title">Active Theme Profile</span>
                    <span className="sprout-badge cyan" style={{ fontSize: '9px' }}>
                      {editingTheme.isPreset ? 'Preset Theme' : 'Custom User Theme'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <select
                      value={selectedThemeId}
                      onChange={(e) => handleSelectTheme(e.target.value)}
                      className="vscode-select-input"
                      style={{ flex: 1 }}
                    >
                      <optgroup label="Preset Themes">
                        {Object.values(allThemes)
                          .filter((t) => t.isPreset)
                          .map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                      </optgroup>
                      <optgroup label="User Custom Themes">
                        {Object.values(allThemes)
                          .filter((t) => !t.isPreset)
                          .map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                      </optgroup>
                    </select>

                    <button className="sprout-btn success" style={{ padding: '6px 10px' }} onClick={handleCreateNewThemeProfile}>
                      ➕ NEW PROFILE
                    </button>
                    <button className="sprout-btn primary" style={{ padding: '6px 10px' }} onClick={() => themeService.exportThemeJson(editingTheme)}>
                      📥 EXPORT JSON
                    </button>
                    <button className="sprout-btn gold" style={{ padding: '6px 10px' }} onClick={() => themeFileInputRef.current?.click()}>
                      📤 IMPORT JSON
                    </button>
                    {!editingTheme.isPreset && (
                      <button className="sprout-btn danger" style={{ padding: '6px 10px' }} onClick={handleDeleteCurrentTheme}>
                        🗑️ DELETE
                      </button>
                    )}
                  </div>
                  <input
                    type="file"
                    ref={themeFileInputRef}
                    accept=".json"
                    style={{ display: 'none' }}
                    onChange={handleImportThemeFile}
                  />
                </div>

                {/* EDIT WORLD LEVEL EDITOR BANNER */}
                <div className="setting-card" style={{ background: '#3a2232', borderColor: '#2ce8f5', padding: '16px' }}>
                  <div className="setting-info">
                    <span className="setting-title" style={{ fontSize: '13px', color: '#2ce8f5' }}>🛠️ Map Sandbox Level Editor</span>
                    <span className="setting-desc" style={{ color: '#f3e5c2' }}>
                      Open full-screen Map Sandbox to paint tiles, slice spritesheets, set solid collisions, and customize your world map layout.
                    </span>
                  </div>
                  {onOpenSandbox && (
                    <button
                      className="sprout-btn primary"
                      style={{ fontSize: '10px', padding: '10px 16px', flexShrink: 0 }}
                      onClick={() => {
                        onClose();
                        onOpenSandbox();
                      }}
                    >
                      🛠️ EDIT WORLD
                    </button>
                  )}
                </div>

                {/* WORLD GRID DIMENSIONS */}
                <div className="slicer-control-group" style={{ display: 'none' }}>
                  <span className="sidebar-title" style={{ fontSize: '11px', color: '#feae34' }}>📐 WORLD GRID DIMENSIONS & TILE SIZE</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginTop: '6px' }}>





                  </div>
                </div>

                {/* SECTION 1: MAP SECTION */}
                <div className="slicer-control-group" style={{ marginTop: '12px' }}>
                  <span className="sidebar-title" style={{ fontSize: '11px', color: '#2ce8f5' }}>🗺️ MAP SECTION COLORS</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '6px' }}>
                    <div className="color-picker-row">
                      <label className="slicer-label">Void Background Color:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.map.voidColor}
                          onChange={(e) => {
                            const updated = { ...editingTheme, map: { ...editingTheme.map, voidColor: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.map.voidColor}</span>
                      </div>
                    </div>

                    <div className="color-picker-row">
                      <label className="slicer-label">Grid Line Color:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.map.gridColor}
                          onChange={(e) => {
                            const updated = { ...editingTheme, map: { ...editingTheme.map, gridColor: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.map.gridColor}</span>
                      </div>
                    </div>

                    <div className="color-picker-row">
                      <label className="slicer-label">Border Wall Line Color:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.map.borderColor}
                          onChange={(e) => {
                            const updated = { ...editingTheme, map: { ...editingTheme.map, borderColor: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.map.borderColor}</span>
                      </div>
                    </div>

                    <div className="color-picker-row">
                      <label className="slicer-label">Canvas Wrapper BG:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.map.canvasBg}
                          onChange={(e) => {
                            const updated = { ...editingTheme, map: { ...editingTheme.map, canvasBg: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.map.canvasBg}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 2: HEADER SECTION */}
                <div className="slicer-control-group" style={{ marginTop: '12px' }}>
                  <span className="sidebar-title" style={{ fontSize: '11px', color: '#feae34' }}>🖥️ HEADER SECTION COLORS</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginTop: '6px' }}>
                    <div className="color-picker-row">
                      <label className="slicer-label">Header Background:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.header.headerBg}
                          onChange={(e) => {
                            const updated = { ...editingTheme, header: { ...editingTheme.header, headerBg: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.header.headerBg}</span>
                      </div>
                    </div>

                    <div className="color-picker-row">
                      <label className="slicer-label">Brand Title Color:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.header.headerTitleColor}
                          onChange={(e) => {
                            const updated = { ...editingTheme, header: { ...editingTheme.header, headerTitleColor: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.header.headerTitleColor}</span>
                      </div>
                    </div>

                    <div className="color-picker-row">
                      <label className="slicer-label">Header Border Color:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.header.headerBorderColor}
                          onChange={(e) => {
                            const updated = { ...editingTheme, header: { ...editingTheme.header, headerBorderColor: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.header.headerBorderColor}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 3: TERMINAL SECTION */}
                <div className="slicer-control-group" style={{ marginTop: '12px' }}>
                  <span className="sidebar-title" style={{ fontSize: '11px', color: '#32cd32' }}>💻 TERMINAL SECTION COLORS</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginTop: '6px' }}>
                    <div className="color-picker-row">
                      <label className="slicer-label">Terminal Background:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.terminal.terminalBg}
                          onChange={(e) => {
                            const updated = { ...editingTheme, terminal: { ...editingTheme.terminal, terminalBg: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.terminal.terminalBg}</span>
                      </div>
                    </div>

                    <div className="color-picker-row">
                      <label className="slicer-label">Terminal Text Color:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.terminal.terminalTextColor}
                          onChange={(e) => {
                            const updated = { ...editingTheme, terminal: { ...editingTheme.terminal, terminalTextColor: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.terminal.terminalTextColor}</span>
                      </div>
                    </div>

                    <div className="color-picker-row">
                      <label className="slicer-label">Terminal Border Color:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.terminal.terminalBorderColor}
                          onChange={(e) => {
                            const updated = { ...editingTheme, terminal: { ...editingTheme.terminal, terminalBorderColor: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.terminal.terminalBorderColor}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 4: SIDEBAR & ACCENT SECTION */}
                <div className="slicer-control-group" style={{ marginTop: '12px' }}>
                  <span className="sidebar-title" style={{ fontSize: '11px', color: '#ff2a85' }}>🎨 SIDEBAR & ACCENT COLORS</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginTop: '6px' }}>
                    <div className="color-picker-row">
                      <label className="slicer-label">Sidebar Background:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.accent.sidebarBg || '#dcb98a'}
                          onChange={(e) => {
                            const updated = { ...editingTheme, accent: { ...editingTheme.accent, sidebarBg: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.accent.sidebarBg || '#dcb98a'}</span>
                      </div>
                    </div>

                    <div className="color-picker-row">
                      <label className="slicer-label">Card Item Background:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.accent.sidebarCardBg || '#f3e5c2'}
                          onChange={(e) => {
                            const updated = { ...editingTheme, accent: { ...editingTheme.accent, sidebarCardBg: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.accent.sidebarCardBg || '#f3e5c2'}</span>
                      </div>
                    </div>

                    <div className="color-picker-row">
                      <label className="slicer-label">Card Border Color:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.accent.sidebarCardBorder || '#6b4b5b'}
                          onChange={(e) => {
                            const updated = { ...editingTheme, accent: { ...editingTheme.accent, sidebarCardBorder: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.accent.sidebarCardBorder || '#6b4b5b'}</span>
                      </div>
                    </div>

                    <div className="color-picker-row">
                      <label className="slicer-label">Active Outline Highlight:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.accent.sidebarActiveBorder || '#281520'}
                          onChange={(e) => {
                            const updated = { ...editingTheme, accent: { ...editingTheme.accent, sidebarActiveBorder: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.accent.sidebarActiveBorder || '#281520'}</span>
                      </div>
                    </div>

                    <div className="color-picker-row">
                      <label className="slicer-label">Sidebar Text Color:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.accent.sidebarTextColor || '#472d3c'}
                          onChange={(e) => {
                            const updated = { ...editingTheme, accent: { ...editingTheme.accent, sidebarTextColor: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.accent.sidebarTextColor || '#472d3c'}</span>
                      </div>
                    </div>

                    <div className="color-picker-row">
                      <label className="slicer-label">Primary Accent Color:</label>
                      <div className="color-input-wrapper">
                        <input
                          type="color"
                          value={editingTheme.accent.accentColor}
                          onChange={(e) => {
                            const updated = { ...editingTheme, accent: { ...editingTheme.accent, accentColor: e.target.value } };
                            setEditingTheme(updated);
                            themeService.applyTheme(updated);
                          }}
                        />
                        <span className="color-hex-text">{editingTheme.accent.accentColor}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* GENERAL ENGINE TAB */}
            {activeTab === 'general' && (
              <div className="vscode-settings-section">
                <h3 className="section-heading">⚙️ General Display & Engine Settings</h3>

                <div className="setting-card">
                  <div className="setting-info">
                    <span className="setting-title">Pixel Art Rendering Filter</span>
                    <span className="setting-desc">Enables nearest-neighbor crisp pixel rendering in Phaser 3 to eliminate bilinear blur seams.</span>
                  </div>
                  <button
                    className={`sprout-btn ${pixelArtMode ? 'success' : 'secondary'}`}
                    onClick={() => setPixelArtMode(!pixelArtMode)}
                    style={{ fontSize: '10px', padding: '6px 12px' }}
                  >
                    {pixelArtMode ? '✓ ENABLED (NEAREST)' : 'DISABLED'}
                  </button>
                </div>

                <div className="setting-card">
                  <div className="setting-info">
                    <span className="setting-title">Sub-Pixel Overlap Padding</span>
                    <span className="setting-desc">Applies 0.5px overlap per tile texture to prevent sub-pixel grid lines during camera panning and zooming.</span>
                  </div>
                  <select
                    value={tileOverlap}
                    onChange={(e) => setTileOverlap(Number(e.target.value))}
                    className="vscode-select-input"
                  >
                    <option value={0.5}>0.5px (Recommended)</option>
                    <option value={1.0}>1.0px (Heavy Overlap)</option>
                    <option value={0.0}>0.0px (No Overlap)</option>
                  </select>
                </div>
              </div>
            )}

            {/* CONTROLS TAB */}
            {activeTab === 'controls' && (
              <div className="vscode-settings-section">
                <h3 className="section-heading">🎮 Navigation & Hotkeys Cheat Sheet</h3>

                <div className="hotkey-table">
                  <div className="hotkey-row">
                    <span className="hotkey-action">Paint Tile / Select Object</span>
                    <span className="hotkey-key">Left Mouse Button</span>
                  </div>
                  <div className="hotkey-row">
                    <span className="hotkey-action">Pan Camera View</span>
                    <span className="hotkey-key">Right Click / Middle Drag</span>
                  </div>
                  <div className="hotkey-row">
                    <span className="hotkey-action">Smooth Camera Zoom</span>
                    <span className="hotkey-key">Ctrl + Scroll Wheel</span>
                  </div>
                  <div className="hotkey-row">
                    <span className="hotkey-action">Recenter View</span>
                    <span className="hotkey-key">🎯 CENTER VIEW Button</span>
                  </div>
                  <div className="hotkey-row">
                    <span className="hotkey-action">Open Map Sandbox</span>
                    <span className="hotkey-key">🛠️ EDIT WORLD Button</span>
                  </div>
                  <div className="hotkey-row">
                    <span className="hotkey-action">Interactive Spritesheet Slicer</span>
                    <span className="hotkey-key">✂️ SLICE PNG Palette Tool</span>
                  </div>
                </div>
              </div>
            )}

            {/* STORAGE TAB */}
            {activeTab === 'storage' && (
              <div className="vscode-settings-section">
                <h3 className="section-heading">📁 Storage & Data Export</h3>

                <div className="setting-card">
                  <div className="setting-info">
                    <span className="setting-title">Export Map Profile JSON</span>
                    <span className="setting-desc">Download a complete JSON snapshot of your current active profile map and custom tiles.</span>
                  </div>
                  <button className="sprout-btn primary" onClick={handleExportMapJson}>
                    📥 EXPORT MAP JSON
                  </button>
                </div>

                <div className="setting-card">
                  <div className="setting-info">
                    <span className="setting-title">Open Interactive Map Sandbox</span>
                    <span className="setting-desc">Launch the full screen Sandbox level editor.</span>
                  </div>
                  {onOpenSandbox && (
                    <button
                      className="sprout-btn primary"
                      onClick={() => {
                        onClose();
                        onOpenSandbox();
                      }}
                    >
                      🛠️ EDIT WORLD
                    </button>
                  )}
                </div>

                <div className="setting-card" style={{ borderColor: '#e43b44' }}>
                  <div className="setting-info">
                    <span className="setting-title" style={{ color: '#ff6b6b' }}>Reset Map Profile Data</span>
                    <span className="setting-desc">Permanently wipe active profile tiles from local storage and reload.</span>
                  </div>
                  <button className="sprout-btn danger" onClick={handleResetData}>
                    🗑️ RESET DATA
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="sandbox-modal-footer">
          <button className="sprout-btn secondary" onClick={onClose}>
            CANCEL
          </button>
          <button className="sprout-btn success" onClick={handleSaveSettings}>
            💾 SAVE PREFERENCES
          </button>
        </div>
      </div>
    </div>
  );
}
