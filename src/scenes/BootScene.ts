import { SceneKeys } from '@/core/SceneKeys';
import { BaseScene } from './BaseScene';

/**
 * BootScene runs first. It configures scaling/input basics before the heavier
 * preload work and hands straight over to the PreloadScene.
 */
export class BootScene extends BaseScene {
  constructor() {
    super(SceneKeys.Boot);
  }

  create(): void {
    this.scale.refresh();
    this.scene.start(SceneKeys.Preload);
  }
}
