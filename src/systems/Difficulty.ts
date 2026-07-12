import { Balance } from '@/config/Balance';

/** Pure difficulty helpers derived from distance travelled. */
export const Difficulty = {
  /** Current integer difficulty tier (0-based, capped). */
  tier(distanceMetres: number): number {
    const t = Math.floor(distanceMetres / Balance.difficulty.metresPerTier);
    return Math.min(t, Balance.difficulty.maxTier);
  },

  /** World speed (px/s) at a given elapsed time, before power-up modifiers. */
  speed(elapsedSeconds: number): number {
    const raw =
      Balance.speed.start + elapsedSeconds * Balance.speed.accelPerSec;
    return Math.min(raw, Balance.speed.max);
  },

  /** Gap (metres) between spawn slots — shrinks as difficulty rises. */
  spawnGapMetres(distanceMetres: number): number {
    const t = this.tier(distanceMetres);
    const span = Balance.spawn.baseGapMetres - Balance.spawn.minGapMetres;
    const factor = t / Balance.difficulty.maxTier;
    return Balance.spawn.baseGapMetres - span * factor;
  },

  /** Whether the game must always leave at least one clear lane. */
  guaranteeGap(distanceMetres: number): boolean {
    return this.tier(distanceMetres) < Balance.spawn.guaranteedGapTiers;
  },
} as const;
