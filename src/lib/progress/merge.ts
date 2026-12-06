import { longestStreak } from "./selectors";
import { normalizeProgress, type LessonRecord, type ProgressData } from "./types";

/**
 * Merges two copies of a player's progress (e.g. this browser + their account).
 * It is idempotent: merging the same data twice never double-counts, because
 * counters take the larger value instead of adding up.
 */
export function mergeProgress(cloudRaw: unknown, localRaw: unknown): ProgressData {
  const a = normalizeProgress(cloudRaw);
  const b = normalizeProgress(localRaw);

  // Rating follows whichever copy has more rated attempts (ties: the account).
  const ratingSource = b.ratingHistory.length > a.ratingHistory.length ? b : a;

  // Game Elo follows whichever copy has played more games (ties: the account).
  const eloSource = b.stats.gamesPlayed > a.stats.gamesPlayed ? b : a;
  // Linked accounts: the account's choice wins; the freshest fetched rating is kept.
  const linkedSource = a.linked.chesscom || a.linked.lichess ? a : b.linked.chesscom || b.linked.lichess ? b : a;
  const ratings = [a.linked.rating, b.linked.rating].filter((r): r is NonNullable<typeof r> => Boolean(r));
  const freshest = ratings.filter((r) => linkedSource.linked[r.site]).sort((x, y) => y.fetchedAt.localeCompare(x.fetchedAt))[0] ?? null;

  const puzzles: ProgressData["puzzles"] = { ...a.puzzles };
  for (const [id, rec] of Object.entries(b.puzzles)) {
    const other = puzzles[id];
    puzzles[id] = other
      ? {
          solved: other.solved || rec.solved,
          clean: other.clean || rec.clean,
          attempts: Math.max(other.attempts, rec.attempts),
          lastPlayed: other.lastPlayed > rec.lastPlayed ? other.lastPlayed : rec.lastPlayed,
        }
      : rec;
  }

  const openings: ProgressData["openings"] = { ...a.openings };
  for (const [slug, lessons] of Object.entries(b.openings)) {
    const merged: Record<string, LessonRecord> = { ...(openings[slug] ?? {}) };
    for (const [id, rec] of Object.entries(lessons)) {
      const other = merged[id];
      merged[id] = other
        ? {
            studied: other.studied || rec.studied,
            practiced: other.practiced || rec.practiced,
            bestMistakes:
              other.bestMistakes === null ? rec.bestMistakes : rec.bestMistakes === null ? other.bestMistakes : Math.min(other.bestMistakes, rec.bestMistakes),
            lastPlayed: other.lastPlayed > rec.lastPlayed ? other.lastPlayed : rec.lastPlayed,
          }
        : rec;
    }
    openings[slug] = merged;
  }

  const achievements: ProgressData["achievements"] = { ...a.achievements };
  for (const [id, date] of Object.entries(b.achievements)) {
    achievements[id] = achievements[id] && achievements[id] < date ? achievements[id] : date;
  }

  const themeStats: ProgressData["themeStats"] = { ...a.themeStats };
  for (const [key, s] of Object.entries(b.themeStats)) {
    const o = themeStats[key];
    themeStats[key] = o ? { attempts: Math.max(o.attempts, s.attempts), solved: Math.max(o.solved, s.solved) } : s;
  }

  const rushBest: ProgressData["rush"]["best"] = { ...a.rush.best };
  for (const [mode, score] of Object.entries(b.rush.best) as [keyof typeof rushBest, number | undefined][]) {
    rushBest[mode] = Math.max(rushBest[mode] ?? 0, score ?? 0);
  }

  const endgames: ProgressData["endgames"] = { ...a.endgames };
  for (const [id, rec] of Object.entries(b.endgames)) {
    const o = endgames[id];
    endgames[id] = o
      ? { completed: o.completed || rec.completed, attempts: Math.max(o.attempts, rec.attempts), lastPlayed: o.lastPlayed > rec.lastPlayed ? o.lastPlayed : rec.lastPlayed }
      : rec;
  }

  const dailyPoints: ProgressData["dailyPoints"] = { ...a.dailyPoints };
  for (const [day, p] of Object.entries(b.dailyPoints)) dailyPoints[day] = Math.max(dailyPoints[day] ?? 0, p);

  const activityDays = Array.from(new Set([...a.activityDays, ...b.activityDays])).sort();
  const stats = { ...a.stats };
  for (const key of Object.keys(stats) as (keyof typeof stats)[]) stats[key] = Math.max(a.stats[key], b.stats[key]);
  stats.bestStreak = Math.max(stats.bestStreak, longestStreak(activityDays));

  return {
    version: a.version,
    puzzleRating: ratingSource.puzzleRating,
    gameRating: eloSource.gameRating,
    linked: { chesscom: linkedSource.linked.chesscom, lichess: linkedSource.linked.lichess, rating: freshest },
    ratingHistory: ratingSource.ratingHistory,
    puzzles,
    dailyCompleted: { ...b.dailyCompleted, ...a.dailyCompleted },
    openings,
    activityDays,
    achievements,
    themeStats,
    rush: { best: rushBest, runs: dedupe([...a.rush.runs, ...b.rush.runs], (r) => `${r.date}|${r.mode}|${r.score}`).sort((x, y) => x.date.localeCompare(y.date)).slice(-30) },
    endgames,
    games: dedupe([...a.games, ...b.games], (g) => g.gameId ?? `${g.date}|${g.result}|${g.level}|${g.color}|${g.moves}`)
      .sort((x, y) => x.date.localeCompare(y.date))
      .slice(-30),
    dailyPoints,
    stats,
  };
}

function dedupe<T>(list: T[], key: (t: T) => string): T[] {
  const seen = new Set<string>();
  return list.filter((item) => {
    const k = key(item);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
