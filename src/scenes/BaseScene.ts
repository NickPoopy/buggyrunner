import Phaser from 'phaser';
import { Services } from '@/core/Services';
import { getPalette, type Palette } from '@/config/Palette';

/** Common scene base providing typed access to shared services + palette. */
export abstract class BaseScene extends Phaser.Scene {
  protected get services(): Services {
    return this.registry.get(Services.REGISTRY_KEY) as Services;
  }

  protected get palette(): Palette {
    return getPalette(this.services.settings.effectivePalette());
  }

  /** True when the device reports touch support. */
  protected get hasTouch(): boolean {
    return (
      typeof navigator !== 'undefined' &&
      (navigator.maxTouchPoints > 0 || 'ontouchstart' in window)
    );
  }
}
