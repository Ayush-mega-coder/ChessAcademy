import { PROVISIONAL_GAMES, PROVISIONAL_K, K_FACTOR, updateRating } from "@/lib/puzzles/rating";
import { DEFAULT_ELO, LEVEL_ELO, nextElo } from "@/lib/rating/elo";
import { unlockAchievements, type Achievement } from "./achievements";
import { currentStreak } from "./selectors";
import { type GameResult, type LessonRecord, type ProgressData, type RushMode } from "./types";

const HISTORY_LIMIT = 60;
const RUN_LIMIT = 30;
const GAME_LIMIT = 30;
const DAILY_POINTS_DAYS = 60;

/** Training points per activity, towards the daily goal. */
export const POINTS = { puzzle: 1, lesson: 1, rush: 2, endgame: 2, game: 2 } as const;

export interface PuzzleResultInput {
  puzzleId: string;
  puzzleRating: number;
  solved: boolean;
  /** True when solved with no hint, no wrong move and no revealed solution. */
  clean: boolean;
  hintUsed: boolean;
  isDaily: boolean;
  date: string;
  /** Theme keys (see lib/puzzles/themes) used for strengths/weaknesses. */
  themes?: string[];
}

export interface RushResultInput {
  mode: RushMode;
  score: number;
  date: string;
}

export interface EndgameResultInput {
  id: string;
  success: boolean;
  date: string;
}

export interface GameResultInput {
  result: GameResult;
  level: string;
  color: "w" | "b";
  moves: number;
  date: string;
  /** Opponent's Elo; defaults to the computer level's strength. */
  opponentRating?: number;
  /** Online game id: a game already recorded is ignored. */
  gameId?: string;
}

export interface LessonResultInput {
  slug: string;
  lessonId: string;
  mode: "study" | "practice";
  mistakes: number;
  date: string;
}

export interface ReducerResult {
  data: ProgressData;
  unlocked: Achievement[];
  ratingDelta: number;
}

/** Adds daily-goal points (keeps the last DAILY_POINTS_DAYS days). */
function addPoints(data: ProgressData, date: string, points: number): ProgressData {
  const entries = Object.entries({ ...data.dailyPoints, [date]: (data.dailyPoints[date] ?? 0) + points })
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-DAILY_POINTS_DAYS);
  return { ...data, dailyPoints: Object.fromEntries(entries) };
}

function finishActivity(data: ProgressData, date: string, points: number, active: boolean): ReducerResult {
  let next = addPoints(data, date, points);
  if (active) next = markActive(next, date);
  const { data: withAchievements, unlocked } = unlockAchievements(next, date);
  return { data: withAchievements, unlocked, ratingDelta: 0 };
}

function markActive(data: ProgressData, date: string): ProgressData {
  if (data.activityDays.includes(date)) return data;
  const activityDays = [...data.activityDays, date].sort();
  const next = { ...data, activityDays };
  const streak = currentStreak(next, date);
  return { ...next, stats: { ...next.stats, bestStreak: Math.max(next.stats.bestStreak, streak) } };
}

/**
 * Records a finished puzzle attempt. The rating only changes on the first
 * attempt of a puzzle (replays are practice), so it can't be farmed.
 */
export function applyPuzzleResult(prev: ProgressData, input: PuzzleResultInput): ReducerResult {
  const existing = prev.puzzles[input.puzzleId];
  const firstAttempt = !existing;
  const rating = firstAttempt
    ? updateRating(
        prev.puzzleRating,
        input.puzzleRating,
        input.clean ? 1 : 0,
        Object.keys(prev.puzzles).length < PROVISIONAL_GAMES ? PROVISIONAL_K : K_FACTOR,
      )
    : prev.puzzleRating;

  let data: ProgressData = {
    ...prev,
    puzzleRating: rating,
    ratingHistory: firstAttempt
      ? [...prev.ratingHistory, { date: input.date, rating }].slice(-HISTORY_LIMIT)
      : prev.ratingHistory,
    puzzles: {
      ...prev.puzzles,
      [input.puzzleId]: {
        solved: (existing?.solved ?? false) || input.solved,
        clean: (existing?.clean ?? false) || (firstAttempt && input.clean),
        attempts: (existing?.attempts ?? 0) + 1,
        lastPlayed: input.date,
      },
    },
    dailyCompleted:
      input.isDaily && input.solved && !prev.dailyCompleted[input.date]
        ? { ...prev.dailyCompleted, [input.date]: input.puzzleId }
        : prev.dailyCompleted,
    stats: {
      ...prev.stats,
      puzzlesAttempted: prev.stats.puzzlesAttempted + 1,
      puzzlesSolved: prev.stats.puzzlesSolved + (input.solved ? 1 : 0),
      cleanSolves: prev.stats.cleanSolves + (input.clean && input.solved ? 1 : 0),
      hintsUsed: prev.stats.hintsUsed + (input.hintUsed ? 1 : 0),
    },
  };
  if (input.themes?.length) {
    const themeStats = { ...data.themeStats };
    for (const key of new Set(input.themes)) {
      const t = themeStats[key] ?? { attempts: 0, solved: 0 };
      themeStats[key] = { attempts: t.attempts + 1, solved: t.solved + (input.clean && input.solved ? 1 : 0) };
    }
    data = { ...data, themeStats };
  }
  const result = finishActivity(data, input.date, POINTS.puzzle, input.solved);
  return { ...result, ratingDelta: rating - prev.puzzleRating };
}

export function applyLessonResult(prev: ProgressData, input: LessonResultInput): ReducerResult {
  const course = prev.openings[input.slug] ?? {};
  const existing: LessonRecord = course[input.lessonId] ?? {
    studied: false,
    practiced: false,
    bestMistakes: null,
    lastPlayed: input.date,
  };
  const record: LessonRecord = {
    studied: existing.studied || input.mode === "study",
    practiced: existing.practiced || input.mode === "practice",
    bestMistakes:
      input.mode === "practice"
        ? existing.bestMistakes === null
          ? input.mistakes
          : Math.min(existing.bestMistakes, input.mistakes)
        : existing.bestMistakes,
    lastPlayed: input.date,
  };
  const data: ProgressData = {
    ...prev,
    openings: { ...prev.openings, [input.slug]: { ...course, [input.lessonId]: record } },
  };
  return finishActivity(data, input.date, POINTS.lesson, true);
}

export function applyRushResult(prev: ProgressData, input: RushResultInput): ReducerResult {
  const best = prev.rush.best[input.mode] ?? 0;
  const data: ProgressData = {
    ...prev,
    rush: {
      best: { ...prev.rush.best, [input.mode]: Math.max(best, input.score) },
      runs: [...prev.rush.runs, { date: input.date, mode: input.mode, score: input.score }].slice(-RUN_LIMIT),
    },
  };
  return finishActivity(data, input.date, POINTS.rush, input.score > 0);
}

export function applyEndgameResult(prev: ProgressData, input: EndgameResultInput): ReducerResult {
  const existing = prev.endgames[input.id];
  const data: ProgressData = {
    ...prev,
    endgames: {
      ...prev.endgames,
      [input.id]: {
        completed: (existing?.completed ?? false) || input.success,
        attempts: (existing?.attempts ?? 0) + 1,
        lastPlayed: input.date,
      },
    },
  };
  return finishActivity(data, input.date, POINTS.endgame, input.success);
}

export function applyGameResult(prev: ProgressData, input: GameResultInput): ReducerResult {
  if (input.gameId && prev.games.some((g) => g.gameId === input.gameId)) return { data: prev, unlocked: [], ratingDelta: 0 };
  const opponent = input.opponentRating ?? LEVEL_ELO[input.level] ?? DEFAULT_ELO;
  // Games abandoned in the first few moves don't change the Elo.
  const rated = input.moves >= 2 || input.result !== "draw";
  const record = { date: input.date, result: input.result, level: input.level, color: input.color, moves: input.moves, ...(input.gameId ? { gameId: input.gameId } : {}) };
  const data: ProgressData = {
    ...prev,
    gameRating: rated ? nextElo(prev.gameRating, opponent, input.result, prev.stats.gamesPlayed) : prev.gameRating,
    games: [...prev.games, record].slice(-GAME_LIMIT),
    stats: {
      ...prev.stats,
      gamesPlayed: prev.stats.gamesPlayed + 1,
      gamesWon: prev.stats.gamesWon + (input.result === "win" ? 1 : 0),
      gamesDrawn: prev.stats.gamesDrawn + (input.result === "draw" ? 1 : 0),
    },
  };
  return finishActivity(data, input.date, POINTS.game, input.moves >= 5);
}
