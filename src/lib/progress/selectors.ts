import { addDays, diffDays } from "./dates";
import type { ProgressData } from "./types";

/**
 * Consecutive active days ending today. If today has no activity yet the
 * streak is still alive as long as yesterday was active.
 */
export function currentStreak(data: Pick<ProgressData, "activityDays">, today: string): number {
  const days = new Set(data.activityDays);
  let cursor = days.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/** Longest run of consecutive days in a sorted list of date keys. */
export function longestStreak(activityDays: string[]): number {
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of activityDays) {
    run = prev && diffDays(prev, day) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  return best;
}

export function lessonsCompleted(data: ProgressData, slug: string, lessonIds: string[]): number {
  const rec = data.openings[slug] ?? {};
  return lessonIds.filter((id) => rec[id]?.practiced || rec[id]?.studied).length;
}

export function lessonsPracticed(data: ProgressData, slug: string, lessonIds: string[]): number {
  const rec = data.openings[slug] ?? {};
  return lessonIds.filter((id) => rec[id]?.practiced).length;
}

export function puzzleAccuracy(data: ProgressData): number {
  const { puzzlesAttempted, cleanSolves } = data.stats;
  return puzzlesAttempted === 0 ? 0 : Math.round((cleanSolves / puzzlesAttempted) * 100);
}

/** Last 7 days (oldest → newest) with an activity flag, for streak calendars. */
export function lastWeek(data: Pick<ProgressData, "activityDays">, today: string) {
  const days = new Set(data.activityDays);
  return Array.from({ length: 7 }, (_, i) => {
    const key = addDays(today, i - 6);
    return { key, active: days.has(key) };
  });
}
