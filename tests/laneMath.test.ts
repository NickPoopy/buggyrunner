import { describe, expect, it } from 'vitest';
import { LaneMath } from '@/game/LaneMath';
import { Balance } from '@/config/Balance';

describe('LaneMath', () => {
  const centre = 360;

  it('places the middle lane at the centre', () => {
    expect(LaneMath.laneX(1, centre)).toBe(centre);
  });

  it('spaces lanes symmetrically around the centre', () => {
    const left = LaneMath.laneX(0, centre);
    const right = LaneMath.laneX(2, centre);
    expect(centre - left).toBe(right - centre);
    expect(right - left).toBe(Balance.lanes.spacing * 2);
  });

  it('clamps lane indices into range', () => {
    expect(LaneMath.clampLane(-3)).toBe(0);
    expect(LaneMath.clampLane(99)).toBe(Balance.lanes.count - 1);
    expect(LaneMath.clampLane(1)).toBe(1);
  });

  it('returns one X per lane', () => {
    expect(LaneMath.allLaneX(centre)).toHaveLength(Balance.lanes.count);
  });
});
