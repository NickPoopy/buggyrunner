import { describe, expect, it } from 'vitest';
import { Rng, seedFromDateString, todayString } from '@/systems/Rng';

describe('Rng', () => {
  it('is deterministic for a given seed', () => {
    const a = new Rng(12345);
    const b = new Rng(12345);
    const seqA = Array.from({ length: 20 }, () => a.next());
    const seqB = Array.from({ length: 20 }, () => b.next());
    expect(seqA).toEqual(seqB);
  });

  it('produces different sequences for different seeds', () => {
    const a = new Rng(1);
    const b = new Rng(2);
    expect(a.next()).not.toEqual(b.next());
  });

  it('next() stays within [0, 1)', () => {
    const r = new Rng(99);
    for (let i = 0; i < 1000; i++) {
      const v = r.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('int() respects inclusive bounds', () => {
    const r = new Rng(7);
    for (let i = 0; i < 1000; i++) {
      const v = r.int(3, 6);
      expect(v).toBeGreaterThanOrEqual(3);
      expect(v).toBeLessThanOrEqual(6);
      expect(Number.isInteger(v)).toBe(true);
    }
  });

  it('weighted() only ever returns items from the pool', () => {
    const r = new Rng(42);
    const items = [
      { id: 'a', weight: 1 },
      { id: 'b', weight: 5 },
      { id: 'c', weight: 0 },
    ];
    const counts: Record<string, number> = { a: 0, b: 0, c: 0 };
    for (let i = 0; i < 2000; i++) {
      counts[r.weighted(items, (x) => x.weight).id]++;
    }
    // Zero-weight item is essentially never chosen; heavier item dominates.
    expect(counts.c).toBeLessThan(counts.a);
    expect(counts.b).toBeGreaterThan(counts.a);
  });

  it('pick() returns an element of the array', () => {
    const r = new Rng(3);
    const arr = ['x', 'y', 'z'];
    for (let i = 0; i < 50; i++) expect(arr).toContain(r.pick(arr));
  });
});

describe('seedFromDateString', () => {
  it('is stable for the same date', () => {
    expect(seedFromDateString('2026-07-12')).toBe(
      seedFromDateString('2026-07-12'),
    );
  });

  it('differs across dates', () => {
    expect(seedFromDateString('2026-07-12')).not.toBe(
      seedFromDateString('2026-07-13'),
    );
  });
});

describe('todayString', () => {
  it('formats as YYYY-MM-DD', () => {
    const s = todayString(new Date(2026, 6, 5));
    expect(s).toBe('2026-07-05');
  });
});
