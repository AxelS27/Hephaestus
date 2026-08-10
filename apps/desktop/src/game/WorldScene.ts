import Phaser from 'phaser';
import { eventBus } from '../services/eventBus';
import { AgentActivityEvent } from '@hephaestus/event-model';

export class WorldScene extends Phaser.Scene {
  private workstation1!: Phaser.GameObjects.Rectangle;
  private workstation2!: Phaser.GameObjects.Rectangle;
  private sprite1!: Phaser.GameObjects.Text;
  private sprite2!: Phaser.GameObjects.Text;
  private speechText1!: Phaser.GameObjects.Text;
  private speechText2!: Phaser.GameObjects.Text;
  private onActivityEventBound!: (event: AgentActivityEvent) => void;

  constructor() {
    super({ key: 'WorldScene' });
  }

  preload() {
    this.load.image('speech_bubble', '/assets/sprout-lands/emojis-free/speech_bubble_grey.png');
    this.load.image('dialog_box', '/assets/sprout-lands/Sprite sheets/Dialouge UI/dialog box small.png');
    this.load.image('icons', '/assets/sprout-lands/Sprite sheets/Icons/All Icons.png');
  }

  create() {
    const { width, height } = this.scale;

    // Grass Tile Background
    const bg = this.add.graphics();
    bg.fillStyle(0x78d040, 1);
    bg.fillRect(0, 0, width, height);

    // Grid details
    bg.lineStyle(1, 0x58b828, 0.4);
    for (let x = 0; x < width; x += 32) {
      bg.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y < height; y += 32) {
      bg.lineBetween(0, y, width, y);
    }

    // Workstation 1 (Coder Desk)
    const deskX1 = width / 2 - 140;
    const deskY1 = height / 2 - 20;

    this.workstation1 = this.add.rectangle(deskX1, deskY1, 140, 100, 0xd09850);
    this.workstation1.setStrokeStyle(3, 0x201810);
    this.workstation1.setInteractive({ useHandCursor: true });

    // Monitor 1
    const mon1 = this.add.rectangle(deskX1, deskY1 - 10, 60, 36, 0x120e16);
    mon1.setStrokeStyle(2, 0x2ce8f5);
    this.add.text(deskX1 - 22, deskY1 - 16, '>_ TEST', {
      fontSize: '9px',
      color: '#a7f070',
      fontFamily: 'SproutLandsFont, "Press Start 2P", monospace',
    });

    // Character Sprite 1 (Coder)
    this.sprite1 = this.add.text(deskX1 - 12, deskY1 - 48, 'CODER', {
      fontSize: '12px',
      color: '#ffffff',
      fontFamily: 'SproutLandsFont, monospace',
    });

    // Speech Bubble 1
    this.speechText1 = this.createSpeechBubble(
      deskX1,
      deskY1 - 85,
      'Running cargo test'
    );

    // Workstation 2 (Architect Desk)
    const deskX2 = width / 2 + 140;
    const deskY2 = height / 2 - 20;

    this.workstation2 = this.add.rectangle(deskX2, deskY2, 140, 100, 0xd09850);
    this.workstation2.setStrokeStyle(3, 0x201810);
    this.workstation2.setInteractive({ useHandCursor: true });

    // Monitor 2
    const mon2 = this.add.rectangle(deskX2, deskY2 - 10, 60, 36, 0x120e16);
    mon2.setStrokeStyle(2, 0xfeae34);
    this.add.text(deskX2 - 22, deskY2 - 16, '>_ SPEC', {
      fontSize: '9px',
      color: '#feae34',
      fontFamily: 'SproutLandsFont, "Press Start 2P", monospace',
    });

    // Character Sprite 2 (Architect)
    this.sprite2 = this.add.text(deskX2 - 12, deskY2 - 48, 'ARCH', {
      fontSize: '12px',
      color: '#ffffff',
      fontFamily: 'SproutLandsFont, monospace',
    });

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

    // Camera Pan / Drag
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer.isDown) {
        this.cameras.main.scrollX -= (pointer.x - pointer.prevPosition.x) / this.cameras.main.zoom;
        this.cameras.main.scrollY -= (pointer.y - pointer.prevPosition.y) / this.cameras.main.zoom;
      }
    });

    // Subscribe to RPC Event Stream Bus
    this.onActivityEventBound = (evt: AgentActivityEvent) => {
      if (evt.paneId === 1 && evt.speechBubbleText) {
        this.speechText1.setText(evt.speechBubbleText);
      } else if (evt.paneId === 2 && evt.speechBubbleText) {
        this.speechText2.setText(evt.speechBubbleText);
      }
    };

    eventBus.on('agent-activity', this.onActivityEventBound);
  }

  private createSpeechBubble(x: number, y: number, text: string): Phaser.GameObjects.Text {
    const container = this.add.container(x, y);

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
}
