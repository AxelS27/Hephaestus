import Phaser from 'phaser';
import { mapProfileService, MapProfile, CustomTileDefinition } from '../services/mapProfileService';

export const TILE_COLORS: Record<string, number> = {
  grass: 0x78d040,
  dirt: 0xd09850,
  wood: 0xaa7959,
  water: 0x4078e8,
  wall: 0x472d3c,
  desk: 0x6b4b5b,
  decor: 0x54cc26,
};

export class SandboxScene extends Phaser.Scene {
  private currentTileType: string = 'dirt';
  private tiles: Record<string, string> = {};
  private tileGraphicsMap: Map<string, Phaser.GameObjects.GameObject> = new Map();
  private gridGraphics!: Phaser.GameObjects.Graphics;
  private previewRect!: Phaser.GameObjects.Rectangle;
  private isPointerDown: boolean = false;
  private gridWidth: number = 96;
  private gridHeight: number = 60;
  private tileSize: number = 32;

  constructor() {
    super({ key: 'SandboxScene' });
  }

  public registerCustomTile(tileId: string, dataUrl: string) {
    if (!this.textures.exists(tileId)) {
      this.textures.addBase64(tileId, dataUrl);
    }
  }

  create() {
    const profile = mapProfileService.getActiveProfile();
    this.gridWidth = profile.gridWidth || 96;
    this.gridHeight = profile.gridHeight || 60;
    this.tileSize = profile.tileSize || 32;
    this.tiles = { ...(profile.tiles || {}) };

    // Register textures for any uploaded tiles
    const customTiles = profile.customTiles || {};

    const worldWidthPx = this.gridWidth * this.tileSize;
    const worldHeightPx = this.gridHeight * this.tileSize;

    // Set camera bounds & disable context menu for right click panning
    this.cameras.main.setBounds(0, 0, worldWidthPx, worldHeightPx);
    this.input.mouse?.disableContextMenu();

    // Center initial camera view & zoom 1.2
    this.cameras.main.centerOn(worldWidthPx / 2, worldHeightPx / 2);
    this.cameras.main.setZoom(1.2);

    // Black Void Background
    const bg = this.add.graphics();
    bg.setDepth(-10);
    bg.fillStyle(0x120e16, 1);
    bg.fillRect(0, 0, worldWidthPx, worldHeightPx);

    // Border wall highlight
    bg.lineStyle(4, 0x472d3c, 0.8);
    bg.strokeRect(0, 0, worldWidthPx, worldHeightPx);

    // Grid lines
    this.gridGraphics = this.add.graphics();
    this.gridGraphics.setDepth(100);
    this.drawGrid();

    this.ensureCustomTextures(customTiles, () => {
      // Render existing tiles
      Object.entries(this.tiles).forEach(([key, type]) => {
        const [x, y] = key.split(',').map(Number);
        this.drawTileAt(x, y, type);
      });
    });

    // Preview rectangle for cursor highlight
    this.previewRect = this.add.rectangle(0, 0, this.tileSize, this.tileSize, TILE_COLORS[this.currentTileType] || 0xffffff, 0.6);
    this.previewRect.setStrokeStyle(2, 0xffffff);
    this.previewRect.setDepth(101);
    this.previewRect.setVisible(false);

    // Pointer events for painting & panning
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      // Right click or Middle click -> Pan camera
      if (pointer.rightButtonDown() || pointer.middleButtonDown()) {
        this.cameras.main.scrollX -= (pointer.x - pointer.prevPosition.x);
        this.cameras.main.scrollY -= (pointer.y - pointer.prevPosition.y);
        this.previewRect.setVisible(false);
        return;
      }

      // Convert screen pointer to world pointer
      const worldX = pointer.worldX;
      const worldY = pointer.worldY;

      const gridX = Math.floor(worldX / this.tileSize);
      const gridY = Math.floor(worldY / this.tileSize);

      if (gridX >= 0 && gridX < this.gridWidth && gridY >= 0 && gridY < this.gridHeight) {
        this.previewRect.setPosition(gridX * this.tileSize + 16, gridY * this.tileSize + 16);
        this.previewRect.setVisible(true);

        if (this.isPointerDown && pointer.leftButtonDown()) {
          this.applyTileAt(gridX, gridY);
        }
      } else {
        this.previewRect.setVisible(false);
      }
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.leftButtonDown()) {
        this.isPointerDown = true;
        const gridX = Math.floor(pointer.worldX / this.tileSize);
        const gridY = Math.floor(pointer.worldY / this.tileSize);
        if (gridX >= 0 && gridX < this.gridWidth && gridY >= 0 && gridY < this.gridHeight) {
          this.applyTileAt(gridX, gridY);
        }
      }
    });

    this.input.on('pointerup', () => {
      this.isPointerDown = false;
    });

    // Camera Zoom with Mouse Scroll Wheel
    this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _gameObjects: unknown[], _deltaX: number, deltaY: number, _deltaZ: number, event?: WheelEvent) => {
      if (event) event.preventDefault();
      const zoomFactor = deltaY > 0 ? 0.9 : 1.1;
      const currentZoom = this.cameras.main.zoom;
      const newZoom = Math.max(0.4, Math.min(2.5, currentZoom * zoomFactor));
      this.cameras.main.setZoom(newZoom);
    });
  }

  public zoomIn() {
    const currentZoom = this.cameras.main.zoom;
    const newZoom = Math.min(2.5, currentZoom * 1.25);
    this.tweens.add({
      targets: this.cameras.main,
      zoom: newZoom,
      duration: 200,
      ease: 'Cubic.easeOut',
    });
  }

  public zoomOut() {
    const currentZoom = this.cameras.main.zoom;
    const newZoom = Math.max(0.4, currentZoom / 1.25);
    this.tweens.add({
      targets: this.cameras.main,
      zoom: newZoom,
      duration: 200,
      ease: 'Cubic.easeOut',
    });
  }

  public recenterCamera() {
    const worldWidthPx = this.gridWidth * this.tileSize;
    const worldHeightPx = this.gridHeight * this.tileSize;
    const centerX = worldWidthPx / 2;
    const centerY = worldHeightPx / 2;

    this.cameras.main.pan(centerX, centerY, 400, 'Cubic.easeOut', true);
    if (this.cameras.main.zoom !== 1.2) {
      this.tweens.add({
        targets: this.cameras.main,
        zoom: 1.2,
        duration: 400,
        ease: 'Cubic.easeOut',
      });
    }
  }

  public setSelectedTileType(type: string) {
    this.currentTileType = type;
    if (this.previewRect) {
      if (type === 'eraser') {
        this.previewRect.setFillStyle(0xff3366, 0.5);
      } else {
        const profile = mapProfileService.getActiveProfile();
        const tileDef = (profile.customTiles || {})[type];
        const colorHex = tileDef?.color
          ? parseInt(tileDef.color.replace('#', '0x'), 16)
          : TILE_COLORS[type] || 0xffffff;
        this.previewRect.setFillStyle(colorHex, 0.6);
      }
    }
  }

  public clearAllTiles() {
    this.tileGraphicsMap.forEach((obj) => obj.destroy());
    this.tileGraphicsMap.clear();
    this.tiles = {};
  }

  public getCurrentProfileData(): MapProfile {
    const current = mapProfileService.getActiveProfile();
    return {
      ...current,
      gridWidth: this.gridWidth,
      gridHeight: this.gridHeight,
      tileSize: this.tileSize,
      tiles: { ...this.tiles },
    };
  }

  private applyTileAt(gridX: number, gridY: number) {
    const key = `${gridX},${gridY}`;
    if (this.currentTileType === 'eraser') {
      if (this.tiles[key]) {
        delete this.tiles[key];
        const obj = this.tileGraphicsMap.get(key);
        if (obj) {
          obj.destroy();
          this.tileGraphicsMap.delete(key);
        }
      }
    } else {
      this.tiles[key] = this.currentTileType;
      this.drawTileAt(gridX, gridY, this.currentTileType);
    }
  }

  private drawTileAt(gridX: number, gridY: number, tileId: string) {
    const key = `${gridX},${gridY}`;
    const oldObj = this.tileGraphicsMap.get(key);
    if (oldObj) {
      oldObj.destroy();
      this.tileGraphicsMap.delete(key);
    }

    const profile = mapProfileService.getActiveProfile();
    const tileDef = (profile.customTiles || {})[tileId];

    if (tileDef?.dataUrl) {
      if (!this.textures.exists(tileId)) {
        const htmlImg = new Image();
        htmlImg.onload = () => {
          if (!this.textures.exists(tileId)) {
            const tex = this.textures.addImage(tileId, htmlImg);
            if (tex) tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
            this.drawTileAt(gridX, gridY, tileId);
          }
        };
        htmlImg.src = tileDef.dataUrl;
        return;
      }

      if (this.textures.exists(tileId)) {
        const img = this.add.image(gridX * this.tileSize + 16, gridY * this.tileSize + 16, tileId);
        img.setDisplaySize(this.tileSize + 0.5, this.tileSize + 0.5);
        img.setDepth(0);
        this.tileGraphicsMap.set(key, img);
        return;
      }
    }

    const colorHex = tileDef?.color
      ? parseInt(tileDef.color.replace('#', '0x'), 16)
      : TILE_COLORS[tileId] || 0xd09850;

    const rect = this.add.rectangle(gridX * this.tileSize + 16, gridY * this.tileSize + 16, this.tileSize + 0.5, this.tileSize + 0.5, colorHex);
    rect.setDepth(0);
    this.tileGraphicsMap.set(key, rect);
  }

  private drawGrid() {
    this.gridGraphics.clear();
    this.gridGraphics.lineStyle(1, 0xfeae34, 0.35);
    for (let x = 0; x <= this.gridWidth * this.tileSize; x += this.tileSize) {
      this.gridGraphics.lineBetween(x, 0, x, this.gridHeight * this.tileSize);
    }
    for (let y = 0; y <= this.gridHeight * this.tileSize; y += this.tileSize) {
      this.gridGraphics.lineBetween(0, y, this.gridWidth * this.tileSize, y);
    }
  }

  private ensureCustomTextures(customTiles: Record<string, CustomTileDefinition>, onComplete: () => void) {
    const unLoadedTiles = Object.values(customTiles).filter(
      (t) => t && t.id && t.dataUrl && !this.textures.exists(t.id)
    );

    if (unLoadedTiles.length === 0) {
      onComplete();
      return;
    }

    let loaded = 0;
    unLoadedTiles.forEach((tile) => {
      const img = new Image();
      img.onload = () => {
        if (!this.textures.exists(tile.id)) {
          const tex = this.textures.addImage(tile.id, img);
          if (tex) tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
        }
        loaded++;
        if (loaded === unLoadedTiles.length) {
          onComplete();
        }
      };
      img.onerror = () => {
        loaded++;
        if (loaded === unLoadedTiles.length) {
          onComplete();
        }
      };
      img.src = tile.dataUrl!;
    });
  }
}
