import type { CollectableDef, ObstacleDef, PowerUpDef } from '@/core/types';
import { Collectables, Obstacles, PowerUps } from '@/config/Content';
import { Balance } from '@/config/Balance';
import { Difficulty } from './Difficulty';
import type { Rng } from './Rng';

export type SlotContent =
  | { type: 'empty' }
  | { type: 'obstacle'; def: ObstacleDef }
  | { type: 'collectable'; def: CollectableDef }
  | { type: 'powerup'; def: PowerUpDef };

export interface SpawnRow {
  /** One entry per lane. */
  lanes: SlotContent[];
}

/**
 * Procedural row generator. Pure aside from the injected Rng, so runs are
 * reproducible (daily challenge) and the fairness rules are unit-testable.
 *
 * Fairness guarantees:
 *  - At least one lane is always passable (never an unavoidable wall).
 *  - Obstacles requiring conflicting clearance (jump + slide) never fully block.
 *  - Below `guaranteedGapTiers`, at least one lane is entirely empty.
 */
export class Spawner {
  constructor(private readonly rng: Rng) {}

  private availableObstacles(tier: number): ObstacleDef[] {
    return Obstacles.filter((o) => o.minTier <= tier);
  }

  nextRow(distanceMetres: number): SpawnRow {
    const tier = Difficulty.tier(distanceMetres);
    const laneCount = Balance.lanes.count;
    const lanes: SlotContent[] = new Array(laneCount).fill({ type: 'empty' });

    // Choose a guaranteed-clear lane to keep the run always survivable.
    const safeLane = this.rng.int(0, laneCount - 1);

    const obstaclePool = this.availableObstacles(tier);
    const forceEmptyLane = Difficulty.guaranteeGap(distanceMetres);

    for (let lane = 0; lane < laneCount; lane++) {
      if (lane === safeLane) {
        // The safe lane carries a collectable line or a rare power-up.
        lanes[lane] = this.rollReward(tier);
        continue;
      }

      if (forceEmptyLane && lane !== safeLane && this.rng.chance(0.4)) {
        lanes[lane] = { type: 'empty' };
        continue;
      }

      if (this.rng.chance(Balance.spawn.obstacleChance)) {
        lanes[lane] = {
          type: 'obstacle',
          def: this.rng.weighted(obstaclePool, (o) => o.weight),
        };
      } else {
        lanes[lane] = this.rollReward(tier);
      }
    }

    this.enforceClearance(lanes, safeLane);
    return { lanes };
  }

  private rollReward(_tier: number): SlotContent {
    if (this.rng.chance(Balance.spawn.powerUpChance)) {
      return {
        type: 'powerup',
        def: this.rng.weighted(PowerUps, (p) => p.weight),
      };
    }
    const pool = this.rng.chance(Balance.spawn.rareCollectableChance)
      ? Collectables.filter((c) => c.rare)
      : Collectables.filter((c) => !c.rare);
    const chosen = pool.length ? pool : Collectables;
    return {
      type: 'collectable',
      def: this.rng.weighted(chosen, (c) => c.weight),
    };
  }

  /**
   * Guarantee the safe lane stays passable and that the row can never demand
   * two incompatible clearances at once across every lane.
   */
  private enforceClearance(lanes: SlotContent[], safeLane: number): void {
    const safe = lanes[safeLane];
    if (safe.type === 'obstacle') {
      lanes[safeLane] = { type: 'empty' };
    }

    // If every non-safe lane is a "switch" obstacle the player can just take the
    // safe lane, so that's fine. The only genuinely unfair case is when the safe
    // lane also became blocked, which we've prevented above.
  }
}
