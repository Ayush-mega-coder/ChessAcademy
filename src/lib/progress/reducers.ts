import { updateRating } from "@/lib/puzzles/rating";
import { unlockAchievements, type Achievement } from "./achievements";
import { currentStreak } from "./selectors";
import type { LessonRecord, ProgressData } from "./types";

const HISTORY_LIMIT = 60;

export interface PuzzleResultInput {
  puzzleId: string;
  puzzleRating: number;
  solved: boolean;
  /** True when solved with no hint, no wrong move and no revealed solution. */
  clean: boolean;
  hintUsed: boolean;
  isDaily: boolean;
  date: string;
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
    ? updateRating(prev.puzzleRating, input.puzzleRating, input.clean ? 1 : 0)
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
  if (input.solved) data = markActive(data, input.date);
  const { data: withAchievements, unlocked } = unlockAchievements(data, input.date);
  return { data: withAchievements, unlocked, ratingDelta: rating - prev.puzzleRating };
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
  let data: ProgressData = {
    ...prev,
    openings: { ...prev.openings, [input.slug]: { ...course, [input.lessonId]: record } },
  };
  data = markActive(data, input.date);
  const { data: withAchievements, unlocked } = unlockAchievements(data, input.date);
  return { data: withAchievements, unlocked, ratingDelta: 0 };
}
