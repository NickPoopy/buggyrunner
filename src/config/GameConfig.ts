import Phaser from 'phaser';
import { BootScene } from '@/scenes/BootScene';
import { PreloadScene } from '@/scenes/PreloadScene';
import { MenuScene } from '@/scenes/MenuScene';
import { GameScene } from '@/scenes/GameScene';
import { HudScene } from '@/scenes/HudScene';
import { PauseScene } from '@/scenes/PauseScene';
import { GameOverScene } from '@/scenes/GameOverScene';
import { SettingsScene } from '@/scenes/SettingsScene';

/** Fixed design resolution; the canvas scales to fit any viewport. */
export const DESIGN = {
  width: 720,
  height: 1280,
} as const;

export function createGameConfig(
  parent: HTMLElement,
): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#0a0e14',
    width: DESIGN.width,
    height: DESIGN.height,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: DESIGN.width,
      height: DESIGN.height,
    },
    render: {
      antialias: true,
      roundPixels: false,
      powerPreference: 'high-performance',
    },
    fps: {
      target: 60,
      min: 30,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    input: {
      gamepad: true,
      activePointers: 2,
    },
    disableContextMenu: true,
    scene: [
      BootScene,
      PreloadScene,
      MenuScene,
      GameScene,
      HudScene,
      PauseScene,
      GameOverScene,
      SettingsScene,
    ],
  };
}
