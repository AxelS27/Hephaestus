import { eventBus } from './eventBus';

export interface TileData {
  x: number;
  y: number;
  type: string; // tile id
}

export interface CustomTileDefinition {
  id: string;
  name: string;
  isSolid: boolean; // collision setting (true = solid/collidable, false = walkable)
  dataUrl?: string; // Base64 data image URL or image URL path
  color?: string; // Hex color string fallback
}

export const DEFAULT_PRESET_TILES: Record<string, CustomTileDefinition> = {};

export interface MapProfile {
  id: string;
  name: string;
  gridWidth: number;
  gridHeight: number;
  tileSize: number;
  customTiles?: Record<string, CustomTileDefinition>;
  tiles: Record<string, string>; // "x,y" -> tileId
}

const STORAGE_KEY = 'hephaestus_active_map_profile';

export const DEFAULT_MAP_PROFILE: MapProfile = {
  id: 'default-profile',
  name: 'Default Workspace Map',
  gridWidth: 96,
  gridHeight: 60,
  tileSize: 32,
  customTiles: { ...DEFAULT_PRESET_TILES },
  tiles: {},
};

class MapProfileService {
  private activeProfile: MapProfile;

  constructor() {
    this.activeProfile = this.loadProfile();
  }

  public getActiveProfile(): MapProfile {
    return this.activeProfile;
  }

  public loadProfile(): MapProfile {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const customOnly: Record<string, CustomTileDefinition> = {};
        if (parsed.customTiles && typeof parsed.customTiles === 'object') {
          Object.entries(parsed.customTiles).forEach(([id, tile]) => {
            if (id !== 'desk' && tile && typeof tile === 'object' && (tile as CustomTileDefinition).id) {
              customOnly[id] = tile as CustomTileDefinition;
            }
          });
        }

        const tilesMap: Record<string, string> = {};
        if (parsed.tiles && typeof parsed.tiles === 'object') {
          Object.entries(parsed.tiles).forEach(([key, val]) => {
            if (val !== 'desk') {
              tilesMap[key] = val as string;
            }
          });
        }

        return {
          ...DEFAULT_MAP_PROFILE,
          ...parsed,
          gridWidth: 96,
          gridHeight: 60,
          tileSize: 32,
          customTiles: {
            ...DEFAULT_PRESET_TILES,
            ...customOnly,
          },
          tiles: tilesMap,
        };
      }
    } catch (e) {
      console.warn('Failed to load map profile from localStorage:', e);
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    }
    return DEFAULT_MAP_PROFILE;
  }

  public saveProfile(profile: MapProfile): void {
    this.activeProfile = profile;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {
      console.warn('Failed to save map profile:', e);
    }
    eventBus.emit('map-profile-updated', profile);
  }

  public clearProfile(): void {
    this.activeProfile = { ...DEFAULT_MAP_PROFILE, tiles: {} };
    this.saveProfile(this.activeProfile);
  }
}

export const mapProfileService = new MapProfileService();
