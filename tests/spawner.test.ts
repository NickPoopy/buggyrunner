import { describe, expect, it } from 'vitest';
import { Spawner } from '@/systems/Spawner';
import { Rng } from '@/systems/Rng';
import { Balance } from '@/config/Balance';
import { Obstacles } from '@/config/Content';

describe('Spawner', () => {
  it('is deterministic for a given seed (daily challenge reproducibility)', () => {
    const rowsA = collectRows(new Spawner(new Rng(2026)), 40);
    const rowsB = collectRows(new Spawner(new Rng(2026)), 40);
    expect(rowsA).toEqual(rowsB);
  });

  it('always leaves at least one passable lane', () => {
    const spawner = new Spawner(new Rng(1));
    for (let d = 0; d < 4000; d += 20) {
      const row = spawner.nextRow(d);
      const hasNonObstacle = row.lanes.some((l) => l.type !== 'obstacle');
      expect(hasNonObstacle).toBe(true);
    }
  });

  it('always produces the configured number of lanes', () => {
    const spawner = new Spawner(new Rng(5));
    for (let d = 0; d < 1000; d += 50) {
      expect(spawner.nextRow(d).lanes).toHaveLength(Balance.lanes.count);
    }
  });

  it('never spawns an obstacle above the current difficulty tier', () => {
    const spawner = new Spawner(new Rng(9));
    // At distance 0 the tier is 0; obstacles with minTier > 0 must not appear.
    const forbidden = new Set(
      Obstacles.filter((o) => o.minTier > 0).map((o) => o.id),
    );
    for (let i = 0; i < 300; i++) {
      const row = spawner.nextRow(0);
      for (const lane of row.lanes) {
        if (lane.type === 'obstacle') {
          expect(forbidden.has(lane.def.id)).toBe(false);
        }
      }
    }
  });
});

function collectRows(spawner: Spawner, count: number) {
  const rows = [];
  for (let i = 0; i < count; i++) {
    rows.push(spawner.nextRow(i * 30).lanes.map(describe_));
  }
  return rows;
}

function describe_(slot: { type: string } & Record<string, unknown>) {
  if (slot.type === 'empty') return 'empty';
  const def = slot.def as { id: string } | undefined;
  return `${slot.type}:${def?.id ?? '?'}`;
}
