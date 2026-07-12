import { describe, expect, it } from 'vitest';
import { PowerUpManager } from '@/systems/PowerUpManager';

describe('PowerUpManager', () => {
  it('activates and reports active power-ups', () => {
    const m = new PowerUpManager();
    expect(m.isActive('magnet')).toBe(false);
    m.activate('magnet', 1000);
    expect(m.isActive('magnet')).toBe(true);
    expect(m.activeKinds()).toEqual(['magnet']);
  });

  it('reports a decreasing remaining fraction', () => {
    const m = new PowerUpManager();
    m.activate('turbo', 1000);
    expect(m.fraction('turbo')).toBeCloseTo(1);
    m.update(500);
    expect(m.fraction('turbo')).toBeCloseTo(0.5);
    expect(m.fraction('shield')).toBe(0);
  });

  it('expires power-ups after their duration', () => {
    const m = new PowerUpManager();
    m.activate('doubleScore', 800);
    expect(m.update(500)).toEqual([]);
    expect(m.update(400)).toEqual(['doubleScore']);
    expect(m.isActive('doubleScore')).toBe(false);
  });

  it('consumes a shield only once', () => {
    const m = new PowerUpManager();
    m.activate('shield', 5000);
    expect(m.consumeShield()).toBe(true);
    expect(m.consumeShield()).toBe(false);
    expect(m.isActive('shield')).toBe(false);
  });

  it('clears all timers', () => {
    const m = new PowerUpManager();
    m.activate('magnet', 1000);
    m.activate('turbo', 1000);
    m.clear();
    expect(m.activeKinds()).toEqual([]);
  });
});
