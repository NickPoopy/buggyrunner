import { Achievements } from '@/config/Content';
import type { AchievementContext, ProfileStats, RunStats } from '@/core/types';

/**
 * Evaluates achievement definitions against a run + profile snapshot and
 * returns those newly satisfied (the caller persists them).
 */
export function evaluateAchievements(
  run: RunStats,
  profile: ProfileStats,
  alreadyUnlocked: readonly string[],
): { id: string; name: string }[] {
  const ctx: AchievementContext = { run, profile };
  const unlockedSet = new Set(alreadyUnlocked);
  const fresh: { id: string; name: string }[] = [];
  for (const def of Achievements) {
    if (unlockedSet.has(def.id)) continue;
    if (def.check(ctx)) fresh.push({ id: def.id, name: def.name });
  }
  return fresh;
}
