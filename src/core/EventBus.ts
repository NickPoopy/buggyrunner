import type { PowerUpKind, RunStats } from './types';

/**
 * Strongly-typed application event map. Decouples gameplay systems from UI:
 * the GameScene emits, the HudScene and AudioManager listen.
 */
export interface GameEvents {
  'score:changed': { score: number; multiplier: number };
  'combo:changed': { combo: number; multiplier: number };
  'distance:changed': { metres: number };
  'collectable:picked': { id: string; score: number };
  'powerup:activated': { kind: PowerUpKind; duration: number };
  'powerup:expired': { kind: PowerUpKind };
  'player:hit': { shielded: boolean };
  'player:jump': undefined;
  'player:slide': undefined;
  'player:switch': { lane: number };
  'perfect:dodge': { total: number };
  'theme:changed': { id: string; name: string };
  'humour:line': { text: string };
  'run:started': { mode: string };
  'run:over': RunStats;
  'game:pause': undefined;
  'game:resume': undefined;
  'achievement:unlocked': { id: string; name: string };
}

export type GameEventKey = keyof GameEvents;
type Handler<K extends GameEventKey> = (payload: GameEvents[K]) => void;

/** Minimal typed pub/sub used alongside Phaser's own events where convenient. */
export class EventBus {
  private handlers = new Map<GameEventKey, Set<(payload: unknown) => void>>();

  on<K extends GameEventKey>(event: K, handler: Handler<K>): () => void {
    let set = this.handlers.get(event);
    if (!set) {
      set = new Set();
      this.handlers.set(event, set);
    }
    set.add(handler as (payload: unknown) => void);
    return () => this.off(event, handler);
  }

  once<K extends GameEventKey>(event: K, handler: Handler<K>): void {
    const wrapped: Handler<K> = (payload) => {
      this.off(event, wrapped);
      handler(payload);
    };
    this.on(event, wrapped);
  }

  off<K extends GameEventKey>(event: K, handler: Handler<K>): void {
    this.handlers.get(event)?.delete(handler as (payload: unknown) => void);
  }

  emit<K extends GameEventKey>(event: K, payload: GameEvents[K]): void {
    const set = this.handlers.get(event);
    if (!set) return;
    for (const handler of set) handler(payload);
  }

  clear(): void {
    this.handlers.clear();
  }
}

/** Shared application-wide bus instance. */
export const bus = new EventBus();
