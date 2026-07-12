import { EventBus } from './EventBus';
import { SaveManager } from '@/systems/SaveManager';
import { SettingsManager } from '@/systems/Settings';
import { AudioManager } from '@/systems/AudioManager';

/**
 * Lightweight service container shared by all scenes via the Phaser registry.
 * Centralising long-lived singletons keeps scenes decoupled and testable.
 */
export class Services {
  readonly bus = new EventBus();
  readonly save = new SaveManager();
  readonly settings = new SettingsManager();
  readonly audio = new AudioManager(this.settings);

  static readonly REGISTRY_KEY = 'services';
}
