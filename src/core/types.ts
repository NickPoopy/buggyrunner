/**
 * Shared type definitions used across BuggyRunner systems.
 * Keeping these framework-independent lets pure logic be unit tested
 * without a Phaser/Canvas runtime.
 */

export type Lane = 0 | 1 | 2;

export type ActionName = 'left' | 'right' | 'jump' | 'slide' | 'pause';

export type EntityKind = 'obstacle' | 'collectable' | 'powerup';

export type ObstacleClearance = 'jump' | 'slide' | 'switch';

export interface ObstacleDef {
  id: string;
  label: string;
  /** How the player can avoid this hazard. */
  clearance: ObstacleClearance;
  /** Relative spawn weight; higher = more common. */
  weight: number;
  /** Difficulty tier at which this obstacle starts appearing. */
  minTier: number;
  color: number;
  accent: number;
}

export interface CollectableDef {
  id: string;
  label: string;
  score: number;
  weight: number;
  color: number;
  accent: number;
  /** Rarer, higher-value pickups. */
  rare?: boolean;
}

export type PowerUpKind =
  'magnet' | 'shield' | 'doubleScore' | 'turbo' | 'slowmo';

export interface PowerUpDef {
  id: PowerUpKind;
  label: string;
  description: string;
  /** Duration in milliseconds. */
  duration: number;
  weight: number;
  color: number;
  accent: number;
}

export interface ThemeDef {
  id: string;
  name: string;
  /** Distance (metres) into the run where this theme begins. */
  fromDistance: number;
  wall: number;
  floor: number;
  fog: number;
  light: number;
}

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  /** Evaluated against a RunStats + lifetime ProfileStats snapshot. */
  check: (ctx: AchievementContext) => boolean;
}

export interface AchievementContext {
  run: RunStats;
  profile: ProfileStats;
}

export interface RunStats {
  score: number;
  distance: number;
  collectables: number;
  maxCombo: number;
  powerUpsUsed: number;
  perfectDodges: number;
  topSpeed: number;
  durationMs: number;
}

export interface ProfileStats {
  totalRuns: number;
  totalScore: number;
  totalDistance: number;
  totalCollectables: number;
  bestScore: number;
  bestDistance: number;
  bestCombo: number;
  playtimeMs: number;
}

export interface GameMode {
  id: 'endless' | 'daily' | 'practice';
  label: string;
  /** Fixed seed for reproducible runs (daily challenge). */
  seed?: number;
  /** Practice disables game-over on first hit. */
  invulnerable?: boolean;
}
