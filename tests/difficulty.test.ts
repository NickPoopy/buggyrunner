import { describe, expect, it } from 'vitest';
import { Difficulty } from '@/systems/Difficulty';
import { Balance } from '@/config/Balance';

describe('Difficulty', () => {
  it('starts at tier 0', () => {
    expect(Difficulty.tier(0)).toBe(0);
    expect(Difficulty.tier(Balance.difficulty.metresPerTier - 1)).toBe(0);
  });

  it('increments tier per metresPerTier and caps at maxTier', () => {
    expect(Difficulty.tier(Balance.difficulty.metresPerTier)).toBe(1);
    expect(Difficulty.tier(1_000_000)).toBe(Balance.difficulty.maxTier);
  });

  it('speed increases over time but never exceeds the cap', () => {
    expect(Difficulty.speed(0)).toBeCloseTo(Balance.speed.start);
    expect(Difficulty.speed(10)).toBeGreaterThan(Difficulty.speed(0));
    expect(Difficulty.speed(100000)).toBe(Balance.speed.max);
  });

  it('spawn gap shrinks with distance towards the minimum', () => {
    const early = Difficulty.spawnGapMetres(0);
    const late = Difficulty.spawnGapMetres(1_000_000);
    expect(early).toBeCloseTo(Balance.spawn.baseGapMetres);
    expect(late).toBeCloseTo(Balance.spawn.minGapMetres);
    expect(late).toBeLessThan(early);
  });

  it('guarantees an empty lane only for the early tiers', () => {
    expect(Difficulty.guaranteeGap(0)).toBe(true);
    const lateMetres =
      Balance.spawn.guaranteedGapTiers * Balance.difficulty.metresPerTier;
    expect(Difficulty.guaranteeGap(lateMetres)).toBe(false);
  });
});
