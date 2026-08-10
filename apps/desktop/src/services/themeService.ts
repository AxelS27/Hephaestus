import { eventBus } from './eventBus';

export interface ThemeProfile {
  id: string;
  name: string;
  isPreset?: boolean;
  map: {
    voidColor: string;
    gridColor: string;
    borderColor: string;
    canvasBg: string;
  };
  header: {
    headerBg: string;
    headerTitleColor: string;
    headerBorderColor: string;
  };
  terminal: {
    terminalBg: string;
    terminalTextColor: string;
    terminalBorderColor: string;
  };
  accent: {
    sidebarBg: string;
    accentColor: string;
    sidebarCardBg?: string;
    sidebarCardBorder?: string;
    sidebarActiveBorder?: string;
    sidebarTextColor?: string;
  };
}

export const PRESET_THEMES: Record<string, ThemeProfile> = {
  default_dark: {
    id: 'default_dark',
    name: '🔮 Cyber Obsidian (Default)',
    isPreset: true,
    map: {
      voidColor: '#120e16',
      gridColor: '#472d3c',
      borderColor: '#472d3c',
      canvasBg: '#181224',
    },
    header: {
      headerBg: '#7a4e32',
      headerTitleColor: '#fff3c4',
      headerBorderColor: '#4a2c17',
    },
    terminal: {
      terminalBg: '#120e16',
      terminalTextColor: '#32cd32',
      terminalBorderColor: '#472d3c',
    },
    accent: {
      sidebarBg: '#f4d3a1',
      accentColor: '#ff922b',
      sidebarCardBg: '#fffcf5',
      sidebarCardBorder: '#694328',
      sidebarActiveBorder: '#ff922b',
      sidebarTextColor: '#3d2412',
    },
  },
  sprout_forest: {
    id: 'sprout_forest',
    name: '🌿 Sprout Forest (Retro Green)',
    isPreset: true,
    map: {
      voidColor: '#0f2417',
      gridColor: '#2b5338',
      borderColor: '#3e7a4f',
      canvasBg: '#173623',
    },
    header: {
      headerBg: '#122b1c',
      headerTitleColor: '#78d040',
      headerBorderColor: '#3e7a4f',
    },
    terminal: {
      terminalBg: '#09170e',
      terminalTextColor: '#86e542',
      terminalBorderColor: '#3e7a4f',
    },
    accent: {
      sidebarBg: '#173623',
      accentColor: '#78d040',
    },
  },
  sunset_synthwave: {
    id: 'sunset_synthwave',
    name: '🌇 Sunset Synthwave (Neon)',
    isPreset: true,
    map: {
      voidColor: '#1a0926',
      gridColor: '#5c1d6e',
      borderColor: '#ff2a85',
      canvasBg: '#2a0e3d',
    },
    header: {
      headerBg: '#2a0e3d',
      headerTitleColor: '#ff2a85',
      headerBorderColor: '#ff2a85',
    },
    terminal: {
      terminalBg: '#12051b',
      terminalTextColor: '#00f0ff',
      terminalBorderColor: '#ff2a85',
    },
    accent: {
      sidebarBg: '#2a0e3d',
      accentColor: '#00f0ff',
    },
  },
  vintage_parchment: {
    id: 'vintage_parchment',
    name: '📜 Vintage Parchment (Warm)',
    isPreset: true,
    map: {
      voidColor: '#2c2219',
      gridColor: '#5c4835',
      borderColor: '#8c6d50',
      canvasBg: '#3d3023',
    },
    header: {
      headerBg: '#3d3023',
      headerTitleColor: '#f3e5c2',
      headerBorderColor: '#8c6d50',
    },
    terminal: {
      terminalBg: '#1f1812',
      terminalTextColor: '#f3e5c2',
      terminalBorderColor: '#8c6d50',
    },
    accent: {
      sidebarBg: '#3d3023',
      accentColor: '#f3e5c2',
    },
  },
};

const STORAGE_ACTIVE_THEME_ID = 'hephaestus_active_theme_id';
const STORAGE_CUSTOM_THEMES = 'hephaestus_custom_themes';

class ThemeService {
  private activeTheme: ThemeProfile = PRESET_THEMES.default_dark;
  private customThemes: Record<string, ThemeProfile> = {};

  constructor() {
    this.loadCustomThemes();
    this.loadActiveTheme();
  }

  private loadCustomThemes() {
    try {
      const saved = localStorage.getItem(STORAGE_CUSTOM_THEMES);
      if (saved) {
        this.customThemes = JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to load custom themes from localStorage:', e);
    }
  }

  private loadActiveTheme() {
    try {
      const activeId = localStorage.getItem(STORAGE_ACTIVE_THEME_ID) || 'default_dark';
      const allThemes = this.getAllThemes();
      if (allThemes[activeId]) {
        this.activeTheme = allThemes[activeId];
      }
    } catch (e) {
      console.warn('Failed to load active theme:', e);
    }
    this.applyTheme(this.activeTheme);
  }

  public getAllThemes(): Record<string, ThemeProfile> {
    return {
      ...PRESET_THEMES,
      ...this.customThemes,
    };
  }

  public getActiveTheme(): ThemeProfile {
    return this.activeTheme;
  }

  public setActiveTheme(themeId: string) {
    const all = this.getAllThemes();
    if (all[themeId]) {
      this.activeTheme = all[themeId];
      localStorage.setItem(STORAGE_ACTIVE_THEME_ID, themeId);
      this.applyTheme(this.activeTheme);
    }
  }

  public saveCustomTheme(profile: ThemeProfile) {
    this.customThemes[profile.id] = { ...profile, isPreset: false };
    localStorage.setItem(STORAGE_CUSTOM_THEMES, JSON.stringify(this.customThemes));
    this.setActiveTheme(profile.id);
  }

  public deleteCustomTheme(themeId: string) {
    if (PRESET_THEMES[themeId]) return; // Cannot delete presets
    delete this.customThemes[themeId];
    localStorage.setItem(STORAGE_CUSTOM_THEMES, JSON.stringify(this.customThemes));
    if (this.activeTheme.id === themeId) {
      this.setActiveTheme('default_dark');
    }
  }

  public applyTheme(theme: ThemeProfile) {
    this.activeTheme = theme;
    const root = document.documentElement;

    // Apply CSS Variables to DOM root
    root.style.setProperty('--void-color', theme.map.voidColor);
    root.style.setProperty('--grid-color', theme.map.gridColor);
    root.style.setProperty('--border-color', theme.map.borderColor);
    root.style.setProperty('--canvas-bg', theme.map.canvasBg);

    root.style.setProperty('--header-bg', theme.header.headerBg);
    root.style.setProperty('--header-title-color', theme.header.headerTitleColor);
    root.style.setProperty('--header-border-color', theme.header.headerBorderColor);

    root.style.setProperty('--terminal-bg', theme.terminal.terminalBg);
    root.style.setProperty('--terminal-text-color', theme.terminal.terminalTextColor);
    root.style.setProperty('--terminal-border-color', theme.terminal.terminalBorderColor);

    root.style.setProperty('--sidebar-bg', theme.accent.sidebarBg);
    root.style.setProperty('--accent-color', theme.accent.accentColor);
    root.style.setProperty('--sidebar-card-bg', theme.accent.sidebarCardBg || '#fffcf5');
    root.style.setProperty('--sidebar-card-border', theme.accent.sidebarCardBorder || '#694328');
    root.style.setProperty('--sidebar-active-border', theme.accent.sidebarActiveBorder || '#ff922b');
    root.style.setProperty('--sidebar-text-color', theme.accent.sidebarTextColor || '#3d2412');

    // Notify Phaser game scenes to update WebGL void & background colors
    eventBus.emit('theme-changed', theme);
  }

  public exportThemeJson(theme: ThemeProfile) {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(theme, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `hephaestus_theme_${theme.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }

  public importThemeJson(jsonText: string): ThemeProfile {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || !parsed.name || !parsed.map) {
      throw new Error('Invalid theme JSON profile format');
    }

    const newId = `custom_theme_${Date.now()}`;
    const importedTheme: ThemeProfile = {
      id: newId,
      name: parsed.name.endsWith('(Imported)') ? parsed.name : `${parsed.name} (Imported)`,
      isPreset: false,
      map: {
        voidColor: parsed.map?.voidColor || '#120e16',
        gridColor: parsed.map?.gridColor || '#472d3c',
        borderColor: parsed.map?.borderColor || '#472d3c',
        canvasBg: parsed.map?.canvasBg || '#181224',
      },
      header: {
        headerBg: parsed.header?.headerBg || '#20121b',
        headerTitleColor: parsed.header?.headerTitleColor || '#feae34',
        headerBorderColor: parsed.header?.headerBorderColor || '#472d3c',
      },
      terminal: {
        terminalBg: parsed.terminal?.terminalBg || '#120e16',
        terminalTextColor: parsed.terminal?.terminalTextColor || '#32cd32',
        terminalBorderColor: parsed.terminal?.terminalBorderColor || '#472d3c',
      },
      accent: {
        sidebarBg: parsed.accent?.sidebarBg || '#dcb98a',
        accentColor: parsed.accent?.accentColor || '#feae34',
        sidebarCardBg: parsed.accent?.sidebarCardBg || '#fff8e7',
        sidebarCardBorder: parsed.accent?.sidebarCardBorder || '#472d3c',
        sidebarActiveBorder: parsed.accent?.sidebarActiveBorder || '#feae34',
        sidebarTextColor: parsed.accent?.sidebarTextColor || '#281520',
      },
    };

    this.saveCustomTheme(importedTheme);
    return importedTheme;
  }
}

export const themeService = new ThemeService();
