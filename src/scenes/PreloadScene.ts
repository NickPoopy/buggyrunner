import { SceneKeys } from '@/core/SceneKeys';
import { generateTextures } from '@/core/TextureFactory';
import { DESIGN } from '@/config/GameConfig';
import { BaseScene } from './BaseScene';

/**
 * Generates all procedural textures and shows a short branded progress bar.
 * Because assets are generated (not downloaded) this is fast, but the bar keeps
 * the loading experience consistent and gives room for future real assets.
 */
export class PreloadScene extends BaseScene {
  constructor() {
    super(SceneKeys.Preload);
  }

  preload(): void {
    // Placeholder for future binary assets; textures are generated in create().
    this.drawProgress(0.2);
  }

  create(): void {
    generateTextures(this);
    this.drawProgress(1);
    this.time.delayedCall(120, () => this.scene.start(SceneKeys.Menu));
  }

  private drawProgress(value: number): void {
    const { width, height } = DESIGN;
    const g = this.add.graphics();
    g.fillStyle(0x161d29, 1);
    g.fillRect(width / 2 - 160, height / 2, 320, 10);
    g.fillStyle(0x2ec4b6, 1);
    g.fillRect(width / 2 - 160, height / 2, 320 * value, 10);
  }
}
