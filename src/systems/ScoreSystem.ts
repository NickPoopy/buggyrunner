import { Balance } from '@/config/Balance';

/**
 * Pure scoring + combo model. No rendering, fully unit-testable.
 * Score accrues from distance travelled and collectables; a combo multiplier
 * rewards chaining pickups and decays if the player stops collecting.
 */
export class ScoreSystem {
  private _score = 0;
  private _combo = 0;
  private _multiplier = 1;
  private _msSinceLastPickup = 0;
  private _distanceMetres = 0;
  private _metreAccumulator = 0;
  private _doubleScore = false;

  get score(): number {
    return Math.floor(this._score);
  }
  get combo(): number {
    return this._combo;
  }
  get multiplier(): number {
    return this._multiplier;
  }
  get distanceMetres(): number {
    return Math.floor(this._distanceMetres);
  }

  setDoubleScore(active: boolean): void {
    this._doubleScore = active;
  }

  /** Advance distance-based scoring. `metres` is metres travelled this frame. */
  addDistance(metres: number): void {
    if (metres <= 0) return;
    this._distanceMetres += metres;
    this._metreAccumulator += metres;
    // Award whole-metre points to keep the score an integer-friendly counter.
    const whole = Math.floor(this._metreAccumulator);
    if (whole > 0) {
      this._metreAccumulator -= whole;
      this._score += whole * Balance.score.perMetre * this.scoreScale();
    }
  }

  /** Register a collectable pickup, growing the combo and score. */
  collect(baseValue: number): number {
    this._combo += 1;
    this._msSinceLastPickup = 0;
    this.recomputeMultiplier();
    const gained = baseValue * this._multiplier * this.scoreScale();
    this._score += gained;
    return Math.floor(gained);
  }

  /** Flat bonus (e.g. perfect dodge) that respects the double-score modifier. */
  addBonus(points: number): void {
    this._score += points * this.scoreScale();
  }

  /** Break the combo, e.g. on taking a hit. */
  resetCombo(): void {
    this._combo = 0;
    this._multiplier = 1;
  }

  /** Called each frame with delta ms to decay the combo when idle. */
  update(deltaMs: number): void {
    if (this._combo <= 0) return;
    this._msSinceLastPickup += deltaMs;
    if (this._msSinceLastPickup >= Balance.score.comboWindowMs) {
      this.resetCombo();
    }
  }

  private recomputeMultiplier(): void {
    const steps = Math.floor(this._combo / Balance.score.comboStep);
    const mult = 1 + steps * Balance.score.comboBonus;
    this._multiplier = Math.min(mult, Balance.score.maxMultiplier);
  }

  private scoreScale(): number {
    return this._doubleScore ? 2 : 1;
  }
}
