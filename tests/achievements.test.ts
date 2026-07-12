import { describe, expect, it } from 'vitest';
import { evaluateAchievements } from '@/systems/Achievements';
import type { ProfileStats, RunStats } from '@/core/types';

const emptyRun: RunStats = {
  score: 0,
  distance: 0,
  collectables: 0,
  maxCombo: 0,
  powerUpsUsed: 0,
  perfectDodges: 0,
  topSpeed: 0,
  durationMs: 0,
};

const emptyProfile: ProfileStats = {
  totalRuns: 0,
  totalScore: 0,
  totalDistance: 0,
  totalCollectables: 0,
  bestScore: 0,
  bestDistance: 0,
  bestCombo: 0,
  playtimeMs: 0,
};

describe('evaluateAchievements', () => {
  it('unlocks the first-run achievement once a run is recorded', () => {
    const fresh = evaluateAchievements(
      emptyRun,
      { ...emptyProfile, totalRuns: 1 },
      [],
    );
    expect(fresh.map((a) => a.id)).toContain('first-run');
  });

  it('unlocks distance milestones from run stats', () => {
    const fresh = evaluateAchievements(
      { ...emptyRun, distance: 1600 },
      emptyProfile,
      [],
    );
    const ids = fresh.map((a) => a.id);
    expect(ids).toContain('metre-500');
    expect(ids).toContain('metre-1500');
  });

  it('does not re-report already unlocked achievements', () => {
    const fresh = evaluateAchievements(
      { ...emptyRun, distance: 600 },
      { ...emptyProfile, totalRuns: 1 },
      ['first-run', 'metre-500'],
    );
    const ids = fresh.map((a) => a.id);
    expect(ids).not.toContain('first-run');
    expect(ids).not.toContain('metre-500');
  });

  it('returns an empty list when nothing qualifies', () => {
    expect(evaluateAchievements(emptyRun, emptyProfile, [])).toEqual([]);
  });
});
