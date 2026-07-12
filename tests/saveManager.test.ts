import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryStore, SaveManager, defaultSave } from '@/systems/SaveManager';
import type { RunStats } from '@/core/types';

function run(overrides: Partial<RunStats> = {}): RunStats {
  return {
    score: 1000,
    distance: 500,
    collectables: 20,
    maxCombo: 10,
    powerUpsUsed: 2,
    perfectDodges: 5,
    topSpeed: 500,
    durationMs: 30000,
    ...overrides,
  };
}

describe('SaveManager', () => {
  let store: MemoryStore;
  let save: SaveManager;

  beforeEach(() => {
    store = new MemoryStore();
    save = new SaveManager(store);
  });

  it('starts from defaults with the standard skin unlocked', () => {
    expect(save.get().profile.totalRuns).toBe(0);
    expect(save.get().unlockedSkins).toContain('teal');
  });

  it('folds a run into the profile', () => {
    save.recordRun(run({ score: 1234, distance: 600, collectables: 30 }));
    const p = save.get().profile;
    expect(p.totalRuns).toBe(1);
    expect(p.totalScore).toBe(1234);
    expect(p.totalDistance).toBe(600);
    expect(p.bestScore).toBe(1234);
    expect(p.bestDistance).toBe(600);
  });

  it('reports a new high score for the first positive run', () => {
    const res = save.recordRun(run({ score: 500 }));
    expect(res.newHighScore).toBe(true);
    expect(res.rank).toBe(0);
  });

  it('keeps high scores sorted and capped at ten', () => {
    for (let i = 1; i <= 15; i++) save.recordRun(run({ score: i * 100 }));
    const hs = save.get().highScores;
    expect(hs).toHaveLength(10);
    expect(hs[0]).toBe(1500);
    expect([...hs]).toEqual([...hs].sort((a, b) => b - a));
  });

  it('records a daily best only when improved', () => {
    expect(save.recordDaily('2026-07-12', 300)).toBe(true);
    expect(save.recordDaily('2026-07-12', 200)).toBe(false);
    expect(save.recordDaily('2026-07-12', 400)).toBe(true);
    expect(save.get().dailyBest['2026-07-12']).toBe(400);
  });

  it('unlocks achievements only once', () => {
    expect(save.unlockAchievements(['a', 'b'])).toEqual(['a', 'b']);
    expect(save.unlockAchievements(['b', 'c'])).toEqual(['c']);
    expect(save.get().achievements).toEqual(['a', 'b', 'c']);
  });

  it('unlocks and selects skins', () => {
    expect(save.unlockSkin('sky')).toBe(true);
    expect(save.unlockSkin('sky')).toBe(false);
    save.selectSkin('sky');
    expect(save.get().selectedSkin).toBe('sky');
    // Cannot select a locked skin.
    save.selectSkin('mono');
    expect(save.get().selectedSkin).toBe('sky');
  });

  it('persists across instances via the same store', () => {
    save.recordRun(run({ score: 999 }));
    const reloaded = new SaveManager(store);
    expect(reloaded.get().profile.bestScore).toBe(999);
  });

  it('migrates partial/legacy data onto defaults', () => {
    store.setItem(
      'buggyrunner.save.v1',
      JSON.stringify({ profile: { totalRuns: 3 } }),
    );
    const loaded = new SaveManager(store);
    expect(loaded.get().profile.totalRuns).toBe(3);
    // Missing fields fall back to defaults.
    expect(loaded.get().profile.bestScore).toBe(
      defaultSave().profile.bestScore,
    );
    expect(loaded.get().unlockedSkins).toContain('teal');
  });

  it('recovers from corrupt JSON', () => {
    store.setItem('buggyrunner.save.v1', '{not valid json');
    const loaded = new SaveManager(store);
    expect(loaded.get().profile.totalRuns).toBe(0);
  });

  it('reset clears data', () => {
    save.recordRun(run());
    save.reset();
    expect(save.get().profile.totalRuns).toBe(0);
  });
});
