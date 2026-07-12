import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryStore } from '@/systems/SaveManager';
import { SettingsManager, defaultSettings } from '@/systems/Settings';

describe('SettingsManager', () => {
  let store: MemoryStore;
  let settings: SettingsManager;

  beforeEach(() => {
    store = new MemoryStore();
    settings = new SettingsManager(store);
  });

  it('provides sensible defaults', () => {
    expect(settings.get()).toEqual(defaultSettings());
  });

  it('updates and persists a patch', () => {
    settings.update({ masterVolume: 0.3, muted: true });
    expect(settings.get().masterVolume).toBe(0.3);
    expect(settings.get().muted).toBe(true);
    const reloaded = new SettingsManager(store);
    expect(reloaded.get().masterVolume).toBe(0.3);
  });

  it('notifies subscribers on change', () => {
    let received = 0;
    const off = settings.onChange(() => received++);
    settings.update({ sfxVolume: 0.5 });
    expect(received).toBe(1);
    off();
    settings.update({ sfxVolume: 0.4 });
    expect(received).toBe(1);
  });

  it('effectivePalette honours the high-contrast override', () => {
    settings.update({ palette: 'broadcast', highContrast: false });
    expect(settings.effectivePalette()).toBe('broadcast');
    settings.update({ highContrast: true });
    expect(settings.effectivePalette()).toBe('highContrast');
  });

  it('resolves touch-control visibility from the mode and device', () => {
    settings.update({ touchControls: 'auto' });
    expect(settings.shouldShowTouch(true)).toBe(true);
    expect(settings.shouldShowTouch(false)).toBe(false);
    settings.update({ touchControls: 'on' });
    expect(settings.shouldShowTouch(false)).toBe(true);
    settings.update({ touchControls: 'off' });
    expect(settings.shouldShowTouch(true)).toBe(false);
  });

  it('merges unknown/missing keys onto defaults when loading', () => {
    store.setItem('buggyrunner.settings.v1', JSON.stringify({ muted: true }));
    const loaded = new SettingsManager(store);
    expect(loaded.get().muted).toBe(true);
    expect(loaded.get().masterVolume).toBe(defaultSettings().masterVolume);
  });
});
