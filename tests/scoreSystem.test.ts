import { describe, expect, it } from 'vitest';
import { ScoreSystem } from '@/systems/ScoreSystem';
import { Balance } from '@/config/Balance';

describe('ScoreSystem', () => {
  it('accrues score from distance', () => {
    const s = new ScoreSystem();
    s.addDistance(10);
    expect(s.score).toBe(10 * Balance.score.perMetre);
    expect(s.distanceMetres).toBe(10);
  });

  it('ignores non-positive distance', () => {
    const s = new ScoreSystem();
    s.addDistance(0);
    s.addDistance(-5);
    expect(s.score).toBe(0);
  });

  it('grows the combo and multiplier as collectables are chained', () => {
    const s = new ScoreSystem();
    for (let i = 0; i < Balance.score.comboStep; i++) s.collect(10);
    expect(s.combo).toBe(Balance.score.comboStep);
    // One full step => multiplier increased by comboBonus.
    expect(s.multiplier).toBeCloseTo(1 + Balance.score.comboBonus);
  });

  it('caps the multiplier at maxMultiplier', () => {
    const s = new ScoreSystem();
    for (let i = 0; i < 500; i++) s.collect(1);
    expect(s.multiplier).toBeLessThanOrEqual(Balance.score.maxMultiplier);
  });

  it('applies the multiplier to collectable value', () => {
    const s = new ScoreSystem();
    // Reach a 1.5x multiplier.
    for (let i = 0; i < Balance.score.comboStep; i++) s.collect(0);
    const gained = s.collect(100);
    expect(gained).toBe(Math.floor(100 * s.multiplier));
  });

  it('decays the combo after the idle window', () => {
    const s = new ScoreSystem();
    s.collect(10);
    expect(s.combo).toBe(1);
    s.update(Balance.score.comboWindowMs + 1);
    expect(s.combo).toBe(0);
    expect(s.multiplier).toBe(1);
  });

  it('resetCombo clears combo and multiplier immediately', () => {
    const s = new ScoreSystem();
    for (let i = 0; i < 20; i++) s.collect(10);
    s.resetCombo();
    expect(s.combo).toBe(0);
    expect(s.multiplier).toBe(1);
  });

  it('doubles distance and pickup score when double-score is active', () => {
    const plain = new ScoreSystem();
    plain.addDistance(50);

    const doubled = new ScoreSystem();
    doubled.setDoubleScore(true);
    doubled.addDistance(50);

    expect(doubled.score).toBe(plain.score * 2);
  });

  it('addBonus respects the double-score modifier', () => {
    const s = new ScoreSystem();
    s.setDoubleScore(true);
    s.addBonus(25);
    expect(s.score).toBe(50);
  });
});
