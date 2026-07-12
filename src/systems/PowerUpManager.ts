import type { PowerUpKind } from '@/core/types';

interface ActiveTimer {
  kind: PowerUpKind;
  remaining: number;
  duration: number;
}

/**
 * Tracks active power-up timers. Pure/time-driven so it can be unit tested and
 * queried by both the GameScene (effects) and HudScene (UI meters).
 */
export class PowerUpManager {
  private active = new Map<PowerUpKind, ActiveTimer>();

  activate(kind: PowerUpKind, duration: number): void {
    this.active.set(kind, { kind, remaining: duration, duration });
  }

  isActive(kind: PowerUpKind): boolean {
    return this.active.has(kind);
  }

  /** Remaining fraction 0..1 for HUD meters; 0 if inactive. */
  fraction(kind: PowerUpKind): number {
    const t = this.active.get(kind);
    return t ? Math.max(0, t.remaining / t.duration) : 0;
  }

  /** Consume the shield (one-shot). Returns true if a shield was spent. */
  consumeShield(): boolean {
    if (this.active.has('shield')) {
      this.active.delete('shield');
      return true;
    }
    return false;
  }

  activeKinds(): PowerUpKind[] {
    return [...this.active.keys()];
  }

  /** Advance timers; returns kinds that expired this tick. */
  update(deltaMs: number): PowerUpKind[] {
    const expired: PowerUpKind[] = [];
    for (const timer of this.active.values()) {
      timer.remaining -= deltaMs;
      if (timer.remaining <= 0) expired.push(timer.kind);
    }
    for (const kind of expired) this.active.delete(kind);
    return expired;
  }

  clear(): void {
    this.active.clear();
  }
}
