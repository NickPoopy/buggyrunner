/**
 * Central gameplay tuning. Configuration-driven design: adjust the feel of the
 * game here rather than hunting through scene code.
 */
export const Balance = {
  lanes: {
    count: 3,
    /** Horizontal spacing between lane centres, in pixels (design resolution). */
    spacing: 150,
    /** Milliseconds to slide the player between lanes. */
    switchMs: 120,
  },

  player: {
    groundY: 0.72, // fraction of viewport height
    jumpVelocity: -760,
    gravity: 2100,
    slideMs: 620,
    hitboxScale: 0.7,
  },

  speed: {
    /** Starting world scroll speed (px/s at design resolution). */
    start: 360,
    /** Speed cap. */
    max: 980,
    /** Speed added per second of survival. */
    accelPerSec: 7.5,
    /** Extra multiplier applied by Turbo power-up. */
    turboMultiplier: 1.6,
    /** Multiplier applied by Slow-motion power-up. */
    slowmoMultiplier: 0.55,
  },

  score: {
    /** Points per metre travelled. */
    perMetre: 1,
    /** Combo increments per collectable; multiplier = 1 + floor(combo/step)*bonus. */
    comboStep: 5,
    comboBonus: 0.5,
    /** Combo decays if no pickup within this window (ms). */
    comboWindowMs: 4000,
    maxMultiplier: 8,
    perfectDodgeBonus: 25,
  },

  spawn: {
    /** Base gap between spawn "slots" in metres; shrinks with difficulty. */
    baseGapMetres: 5.5,
    minGapMetres: 2.6,
    /** Probability a given slot contains an obstacle vs a collectable lane fill. */
    obstacleChance: 0.55,
    powerUpChance: 0.05,
    rareCollectableChance: 0.12,
    /** Never block all lanes below this difficulty tier. */
    guaranteedGapTiers: 3,
  },

  difficulty: {
    /** Metres of distance per difficulty tier increment. */
    metresPerTier: 220,
    maxTier: 12,
  },

  metres: {
    /** Pixels travelled that equal one in-game metre. */
    pixelsPerMetre: 42,
  },
} as const;

export type BalanceConfig = typeof Balance;
