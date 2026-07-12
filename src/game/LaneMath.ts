import { Balance } from '@/config/Balance';
import type { Lane } from '@/core/types';

/** Pure helpers mapping lane indices to world X positions. */
export const LaneMath = {
  /** X pixel position for a lane, centred around `centreX`. */
  laneX(lane: number, centreX: number): number {
    const count = Balance.lanes.count;
    const mid = (count - 1) / 2;
    return centreX + (lane - mid) * Balance.lanes.spacing;
  },

  clampLane(lane: number): Lane {
    const max = Balance.lanes.count - 1;
    return Math.max(0, Math.min(max, lane)) as Lane;
  },

  /** All lane centre X positions. */
  allLaneX(centreX: number): number[] {
    return Array.from({ length: Balance.lanes.count }, (_, i) =>
      this.laneX(i, centreX),
    );
  },
} as const;
