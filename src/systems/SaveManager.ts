import type { ProfileStats, RunStats } from '@/core/types';

/** Persistent save schema. Versioned so migrations stay safe. */
export interface SaveData {
  version: number;
  profile: ProfileStats;
  highScores: number[];
  achievements: string[];
  unlockedSkins: string[];
  selectedSkin: string;
  dailyBest: Record<string, number>;
  lastPlayed: string;
}

const SAVE_KEY = 'buggyrunner.save.v1';
const CURRENT_VERSION = 1;
const MAX_HIGH_SCORES = 10;

export function defaultSave(): SaveData {
  return {
    version: CURRENT_VERSION,
    profile: {
      totalRuns: 0,
      totalScore: 0,
      totalDistance: 0,
      totalCollectables: 0,
      bestScore: 0,
      bestDistance: 0,
      bestCombo: 0,
      playtimeMs: 0,
    },
    highScores: [],
    achievements: [],
    unlockedSkins: ['teal'],
    selectedSkin: 'teal',
    dailyBest: {},
    lastPlayed: '',
  };
}

/**
 * Minimal storage interface so the manager works in Node/tests (in-memory)
 * as well as the browser (localStorage).
 */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class MemoryStore implements KeyValueStore {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.has(key) ? (this.map.get(key) as string) : null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
}

function resolveStore(store?: KeyValueStore): KeyValueStore {
  if (store) return store;
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    /* access can throw in sandboxed iframes */
  }
  return new MemoryStore();
}

/** Loads, validates, mutates and persists the player's save data. */
export class SaveManager {
  private store: KeyValueStore;
  private data: SaveData;

  constructor(store?: KeyValueStore) {
    this.store = resolveStore(store);
    this.data = this.load();
  }

  private load(): SaveData {
    try {
      const raw = this.store.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      return this.migrate(parsed);
    } catch {
      return defaultSave();
    }
  }

  private migrate(parsed: Partial<SaveData>): SaveData {
    // Merge onto defaults so newly-added fields are always present.
    const base = defaultSave();
    return {
      ...base,
      ...parsed,
      version: CURRENT_VERSION,
      profile: { ...base.profile, ...(parsed.profile ?? {}) },
      highScores: parsed.highScores ?? base.highScores,
      achievements: parsed.achievements ?? base.achievements,
      unlockedSkins: parsed.unlockedSkins ?? base.unlockedSkins,
      dailyBest: parsed.dailyBest ?? base.dailyBest,
    };
  }

  get(): Readonly<SaveData> {
    return this.data;
  }

  save(): void {
    try {
      this.store.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch {
      /* storage may be full or blocked; fail silently */
    }
  }

  /** Fold a completed run into the persistent profile. Returns new records. */
  recordRun(run: RunStats): { newHighScore: boolean; rank: number } {
    const p = this.data.profile;
    p.totalRuns += 1;
    p.totalScore += run.score;
    p.totalDistance += run.distance;
    p.totalCollectables += run.collectables;
    p.playtimeMs += run.durationMs;
    p.bestScore = Math.max(p.bestScore, run.score);
    p.bestDistance = Math.max(p.bestDistance, run.distance);
    p.bestCombo = Math.max(p.bestCombo, run.maxCombo);

    const rank = this.insertHighScore(run.score);
    const newHighScore = rank === 0 && run.score > 0;

    this.data.lastPlayed = new Date().toISOString();
    this.save();
    return { newHighScore, rank };
  }

  private insertHighScore(score: number): number {
    if (score <= 0) return -1;
    const scores = this.data.highScores;
    scores.push(score);
    scores.sort((a, b) => b - a);
    if (scores.length > MAX_HIGH_SCORES) scores.length = MAX_HIGH_SCORES;
    this.data.highScores = scores;
    return scores.indexOf(score);
  }

  recordDaily(dateKey: string, score: number): boolean {
    const prev = this.data.dailyBest[dateKey] ?? 0;
    if (score > prev) {
      this.data.dailyBest[dateKey] = score;
      this.save();
      return true;
    }
    return false;
  }

  unlockAchievements(ids: string[]): string[] {
    const fresh = ids.filter((id) => !this.data.achievements.includes(id));
    if (fresh.length) {
      this.data.achievements.push(...fresh);
      this.save();
    }
    return fresh;
  }

  unlockSkin(id: string): boolean {
    if (this.data.unlockedSkins.includes(id)) return false;
    this.data.unlockedSkins.push(id);
    this.save();
    return true;
  }

  selectSkin(id: string): void {
    if (this.data.unlockedSkins.includes(id)) {
      this.data.selectedSkin = id;
      this.save();
    }
  }

  reset(): void {
    this.data = defaultSave();
    this.store.removeItem(SAVE_KEY);
  }
}
