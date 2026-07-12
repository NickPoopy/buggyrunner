import type { PaletteId } from '@/config/Palette';
import type { KeyValueStore } from './SaveManager';
import { MemoryStore } from './SaveManager';

export interface GameSettings {
  masterVolume: number; // 0..1
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  muted: boolean;
  /** Force on-screen touch controls even on desktop. Default: auto-detect. */
  touchControls: 'auto' | 'on' | 'off';
  palette: PaletteId;
  highContrast: boolean;
  reducedMotion: boolean;
  screenShake: boolean;
  uiScale: number; // 0.8..1.4
  showHumour: boolean;
}

const SETTINGS_KEY = 'buggyrunner.settings.v1';

export function defaultSettings(): GameSettings {
  return {
    masterVolume: 0.8,
    musicVolume: 0.6,
    sfxVolume: 0.9,
    muted: false,
    touchControls: 'auto',
    palette: 'broadcast',
    highContrast: false,
    reducedMotion: false,
    screenShake: true,
    uiScale: 1,
    showHumour: true,
  };
}

function resolveStore(store?: KeyValueStore): KeyValueStore {
  if (store) return store;
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    /* blocked storage */
  }
  return new MemoryStore();
}

/** Loads/persists user settings and notifies subscribers of changes. */
export class SettingsManager {
  private store: KeyValueStore;
  private settings: GameSettings;
  private listeners = new Set<(s: GameSettings) => void>();

  constructor(store?: KeyValueStore) {
    this.store = resolveStore(store);
    this.settings = this.load();
  }

  private load(): GameSettings {
    try {
      const raw = this.store.getItem(SETTINGS_KEY);
      if (!raw) return defaultSettings();
      return {
        ...defaultSettings(),
        ...(JSON.parse(raw) as Partial<GameSettings>),
      };
    } catch {
      return defaultSettings();
    }
  }

  get(): Readonly<GameSettings> {
    return this.settings;
  }

  update(patch: Partial<GameSettings>): void {
    this.settings = { ...this.settings, ...patch };
    this.persist();
    for (const l of this.listeners) l(this.settings);
  }

  onChange(fn: (s: GameSettings) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** Effective palette taking the high-contrast override into account. */
  effectivePalette(): PaletteId {
    return this.settings.highContrast ? 'highContrast' : this.settings.palette;
  }

  /** Resolve whether touch controls should be shown for this device. */
  shouldShowTouch(hasTouch: boolean): boolean {
    switch (this.settings.touchControls) {
      case 'on':
        return true;
      case 'off':
        return false;
      default:
        return hasTouch;
    }
  }

  private persist(): void {
    try {
      this.store.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    } catch {
      /* ignore */
    }
  }
}
