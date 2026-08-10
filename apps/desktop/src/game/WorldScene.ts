import Phaser from 'phaser';
import { eventBus } from '../services/eventBus';
import { AgentActivityEvent } from '@hephaestus/event-model';
import { mapProfileService, MapProfile, CustomTileDefinition } from '../services/mapProfileService';
import { themeService, ThemeProfile } from '../services/themeService';
import { TILE_COLORS } from './SandboxScene';

export class WorldScene extends Phaser.Scene {
  private bgGraphics!: Phaser.GameObjects.Graphics;
  private workstation1!: Phaser.GameObjects.Rectangle;
  private workstation2!: Phaser.GameObjects.Rectangle;
  private sprite1!: Phaser.GameObjects.Text;
  private sprite2!: Phaser.GameObjects.Text;
  private speechText1!: Phaser.GameObjects.Text;
  private speechText2!: Phaser.GameObjects.Text;
  private customTileGroup!: Phaser.GameObjects.Group;
  private onActivityEventBound!: (event: AgentActivityEvent) => void;
  private onMapProfileUpdatedBound!: (profile: MapProfile) => void;
  private onRecenterCameraBound!: () => void;
  private onWorldZoomBound!: (data: { deltaY: number; ctrlKey: boolean }) => void;
  private onThemeChangedBound!: (theme: ThemeProfile) => void;

  constructor() {
    super({ key: 'WorldScene' });
  }

  preload() {
    this.load.image('speech_bubble', '/assets/sprout-lands/emojis-free/speech_bubble_grey.png');
    this.load.image('dialog_box', '/assets/sprout-lands/Sprite sheets/Dialouge UI/dialog box small.png');
    this.load.image('icons', '/assets/sprout-lands/Sprite sheets/Icons/All Icons.png');
  }

  create() {
    const activeProfile = mapProfileService.getActiveProfile();
    const gridWidth = activeProfile.gridWidth || 96;
    const gridHeight = activeProfile.gridHeight || 60;
    const tileSize = activeProfile.tileSize || 32;

    const worldWidthPx = gridWidth * tileSize;
    const worldHeightPx = gridHeight * tileSize;

    // Set explicit camera bounds & default initial zoom (1.2x)
    this.cameras.main.setBounds(0, 0, worldWidthPx, worldHeightPx);
    this.cameras.main.setZoom(1.2);

    // Initial camera centered on exact world center (1536, 960)
    this.cameras.main.centerOn(worldWidthPx / 2, worldHeightPx / 2);

    // Theme-driven Void Background
    this.bgGraphics = this.add.graphics();
    this.bgGraphics.setDepth(-10);
    this.updateWorldTheme(themeService.getActiveTheme());

    this.onThemeChangedBound = (theme: ThemeProfile) => {
      this.updateWorldTheme(theme);
    };
    eventBus.on('theme-changed', this.onThemeChangedBound);

    // Custom Map Layer Container Group
    this.customTileGroup = this.add.group();
    this.renderCustomMapProfile(activeProfile);

    // Center coordinates for workstations
    const centerX = worldWidthPx / 2;
    const centerY = worldHeightPx / 2;

    // Workstation 1 (Coder Desk)
    const deskX1 = centerX - 160;
    const deskY1 = centerY - 20;

    this.workstation1 = this.add.rectangle(deskX1, deskY1, 140, 100, 0xd09850);
    this.workstation1.setStrokeStyle(3, 0x201810);
    this.workstation1.setInteractive({ useHandCursor: true });
    this.workstation1.setDepth(10);

    // Monitor 1
    const mon1 = this.add.rectangle(deskX1, deskY1 - 10, 60, 36, 0x120e16);
    mon1.setStrokeStyle(2, 0x2ce8f5);
    mon1.setDepth(11);
    const monText1 = this.add.text(deskX1 - 22, deskY1 - 16, '>_ TEST', {
      fontSize: '9px',
      color: '#a7f070',
      fontFamily: 'SproutLandsFont, "Press Start 2P", monospace',
    });
    monText1.setDepth(12);

    // Character Sprite 1 (Coder)
    this.sprite1 = this.add.text(deskX1 - 12, deskY1 - 48, 'CODER', {
      fontSize: '12px',
      color: '#ffffff',
      fontFamily: 'SproutLandsFont, monospace',
    });
    this.sprite1.setDepth(12);

    // Speech Bubble 1
    this.speechText1 = this.createSpeechBubble(
      deskX1,
      deskY1 - 85,
      'Running cargo test'
    );

    // Workstation 2 (Architect Desk)
    const deskX2 = centerX + 160;
    const deskY2 = centerY - 20;

    this.workstation2 = this.add.rectangle(deskX2, deskY2, 140, 100, 0xd09850);
    this.workstation2.setStrokeStyle(3, 0x201810);
    this.workstation2.setInteractive({ useHandCursor: true });
    this.workstation2.setDepth(10);

    // Monitor 2
    const mon2 = this.add.rectangle(deskX2, deskY2 - 10, 60, 36, 0x120e16);
    mon2.setStrokeStyle(2, 0xfeae34);
    mon2.setDepth(11);
    const monText2 = this.add.text(deskX2 - 22, deskY2 - 16, '>_ SPEC', {
      fontSize: '9px',
      color: '#feae34',
      fontFamily: 'SproutLandsFont, "Press Start 2P", monospace',
    });
    monText2.setDepth(12);

    // Character Sprite 2 (Architect)
    this.sprite2 = this.add.text(deskX2 - 12, deskY2 - 48, 'ARCH', {
      fontSize: '12px',
      color: '#ffffff',
      fontFamily: 'SproutLandsFont, monospace',
    });
    this.sprite2.setDepth(12);

    // Speech Bubble 2
    this.speechText2 = this.createSpeechBubble(
      deskX2,
      deskY2 - 85,
      'Analyzing auth flow...'
    );

    // Floating Sprite Idle Animation Tween
    this.tweens.add({
      targets: [this.sprite1, this.sprite2],
      y: '-=6',
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Camera Pan / Drag bounded to world limits
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer.isDown) {
        this.cameras.main.scrollX -= (pointer.x - pointer.prevPosition.x) / this.cameras.main.zoom;
        this.cameras.main.scrollY -= (pointer.y - pointer.prevPosition.y) / this.cameras.main.zoom;
      }
    });

    // Camera Zoom with Ctrl + Scroll Wheel
    this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _gameObjects: unknown[], _deltaX: number, deltaY: number, _deltaZ: number, event: WheelEvent) => {
      if (event && event.ctrlKey) {
        event.preventDefault();
        const zoomFactor = deltaY > 0 ? 0.9 : 1.1;
        const currentZoom = this.cameras.main.zoom;
        const newZoom = Math.max(0.4, Math.min(2.5, currentZoom * zoomFactor));
        this.cameras.main.setZoom(newZoom);
      }
    });

    // Subscribe to RPC Event Stream Bus & HUD events
    this.onActivityEventBound = (evt: AgentActivityEvent) => {
      if (evt.paneId === 1 && evt.speechBubbleText) {
        this.speechText1.setText(evt.speechBubbleText);
      } else if (evt.paneId === 2 && evt.speechBubbleText) {
        this.speechText2.setText(evt.speechBubbleText);
      }
    };

    this.onMapProfileUpdatedBound = (profile: MapProfile) => {
      const gridWidth = profile.gridWidth || 96;
      const gridHeight = profile.gridHeight || 60;
      const tileSize = profile.tileSize || 32;
      const worldWidthPx = gridWidth * tileSize;
      const worldHeightPx = gridHeight * tileSize;

      this.cameras.main.setBounds(0, 0, worldWidthPx, worldHeightPx);
      this.updateWorldTheme(themeService.getActiveTheme());
      this.renderCustomMapProfile(profile);
    };

    this.onWorldZoomBound = ({ deltaY, ctrlKey }: { deltaY: number; ctrlKey: boolean }) => {
      if (!ctrlKey) return;
      const zoomFactor = deltaY > 0 ? 0.9 : 1.1;
      const currentZoom = this.cameras.main.zoom;
      const newZoom = Math.max(0.75, Math.min(1.5, currentZoom * zoomFactor));
      this.cameras.main.setZoom(newZoom);
    };

    this.onRecenterCameraBound = () => {
      const activeProf = mapProfileService.getActiveProfile();
      const gWidth = activeProf.gridWidth || 96;
      const gHeight = activeProf.gridHeight || 60;
      const tSize = activeProf.tileSize || 32;
      const worldCenterX = (gWidth * tSize) / 2;
      const worldCenterY = (gHeight * tSize) / 2;

      console.log(`[Hephaestus WorldScene] Smoothly recentering camera to (${worldCenterX}, ${worldCenterY})`);
      
      // Smoothly pan camera position to world center over 600ms
      this.cameras.main.pan(worldCenterX, worldCenterY, 600, 'Cubic.easeOut', true);

      // Smoothly ease zoom back to default 1.2x simultaneously
      if (this.cameras.main.zoom !== 1.2) {
        this.tweens.add({
          targets: this.cameras.main,
          zoom: 1.2,
          duration: 600,
          ease: 'Cubic.easeOut',
        });
      }
    };

    eventBus.on('agent-activity', this.onActivityEventBound);
    eventBus.on('map-profile-updated', this.onMapProfileUpdatedBound);
    eventBus.on('world-zoom', this.onWorldZoomBound);
    eventBus.on('recenter-camera', this.onRecenterCameraBound);

    // Clean up eventBus listeners when scene shuts down
    this.events.on(Phaser.Scenes.Events.SHUTDOWN, () => {
      eventBus.off('theme-changed', this.onThemeChangedBound);
      eventBus.off('agent-activity', this.onActivityEventBound);
      eventBus.off('map-profile-updated', this.onMapProfileUpdatedBound);
      eventBus.off('world-zoom', this.onWorldZoomBound);
      eventBus.off('recenter-camera', this.onRecenterCameraBound);
    });
  }

  private renderCustomMapProfile(profile: MapProfile) {
    if (!this.customTileGroup) return;

    const tileSize = profile.tileSize || 32;
    const customTiles = profile.customTiles || {};

    this.ensureCustomTextures(customTiles, () => {
      if (!this.customTileGroup) return;
      this.customTileGroup.clear(true, true);

      Object.entries(profile.tiles || {}).forEach(([key, tileId]) => {
        const [x, y] = key.split(',').map(Number);
        const tileDef = customTiles[tileId];

        if (tileDef?.dataUrl && this.textures.exists(tileId)) {
          const img = this.add.image(x * tileSize + 16, y * tileSize + 16, tileId);
          img.setDisplaySize(tileSize + 0.5, tileSize + 0.5);
          img.setDepth(0);
          this.customTileGroup.add(img);
        } else {
          const colorHex = tileDef?.color
            ? parseInt(tileDef.color.replace('#', '0x'), 16)
            : TILE_COLORS[tileId] || 0xd09850;
          const rect = this.add.rectangle(x * tileSize + 16, y * tileSize + 16, tileSize + 0.5, tileSize + 0.5, colorHex);
          rect.setDepth(0);
          this.customTileGroup.add(rect);
        }
      });
    });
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

  private createSpeechBubble(x: number, y: number, text: string): Phaser.GameObjects.Text {
    const container = this.add.container(x, y);
    container.setDepth(15);

    const bubbleBg = this.add.image(0, 0, 'dialog_box');
    bubbleBg.setDisplaySize(175, 36);

    const label = this.add.text(0, -1, text, {
      fontSize: '10px',
      color: '#120e16',
      fontFamily: 'SproutLandsFont, "Press Start 2P", monospace',
    });
    label.setOrigin(0.5);

    container.add([bubbleBg, label]);

    this.tweens.add({
      targets: container,
      y: '-=4',
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    return label;
  }

  private updateWorldTheme(theme: ThemeProfile) {
    if (!this.bgGraphics) return;
    const activeProfile = mapProfileService.getActiveProfile();
    const worldWidthPx = (activeProfile.gridWidth || 96) * (activeProfile.tileSize || 32);
    const worldHeightPx = (activeProfile.gridHeight || 60) * (activeProfile.tileSize || 32);

    this.bgGraphics.clear();
    const voidHex = parseInt(theme.map.voidColor.replace('#', '0x'), 16);
    const borderHex = parseInt(theme.map.borderColor.replace('#', '0x'), 16);

    this.bgGraphics.fillStyle(voidHex, 1);
    this.bgGraphics.fillRect(0, 0, worldWidthPx, worldHeightPx);

    this.bgGraphics.lineStyle(4, borderHex, 0.8);
    this.bgGraphics.strokeRect(0, 0, worldWidthPx, worldHeightPx);
  }
}
