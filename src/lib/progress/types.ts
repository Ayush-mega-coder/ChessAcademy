export const PROGRESS_VERSION = 1;
export const DEFAULT_RATING = 1200;

export interface PuzzleRecord {
  solved: boolean;
  /** Solved on the first attempt with no hint and no mistake. */
  clean: boolean;
  attempts: number;
  lastPlayed: string;
}

export interface LessonRecord {
  studied: boolean;
  practiced: boolean;
  /** Fewest mistakes in a completed practice run. */
  bestMistakes: number | null;
  lastPlayed: string;
}

export interface ProgressData {
  version: number;
  puzzleRating: number;
  ratingHistory: { date: string; rating: number }[];
  puzzles: Record<string, PuzzleRecord>;
  /** date key → puzzle id solved as that day's daily puzzle */
  dailyCompleted: Record<string, string>;
  /** opening slug → lesson id → record */
  openings: Record<string, Record<string, LessonRecord>>;
  /** Sorted unique date keys with at least one completed activity. */
  activityDays: string[];
  /** achievement id → date unlocked */
  achievements: Record<string, string>;
  stats: {
    puzzlesAttempted: number;
    puzzlesSolved: number;
    cleanSolves: number;
    hintsUsed: number;
    bestStreak: number;
  };
}

export function createDefaultProgress(): ProgressData {
  return {
    version: PROGRESS_VERSION,
    puzzleRating: DEFAULT_RATING,
    ratingHistory: [],
    puzzles: {},
    dailyCompleted: {},
    openings: {},
    activityDays: [],
    achievements: {},
    stats: { puzzlesAttempted: 0, puzzlesSolved: 0, cleanSolves: 0, hintsUsed: 0, bestStreak: 0 },
  };
}

/** Defensive merge for data read from storage (older/partial/corrupt shapes). */
export function normalizeProgress(raw: unknown): ProgressData {
  const base = createDefaultProgress();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<ProgressData>;
  return {
    version: PROGRESS_VERSION,
    puzzleRating: typeof r.puzzleRating === "number" && Number.isFinite(r.puzzleRating) ? r.puzzleRating : base.puzzleRating,
    ratingHistory: Array.isArray(r.ratingHistory) ? r.ratingHistory : [],
    puzzles: r.puzzles && typeof r.puzzles === "object" ? r.puzzles : {},
    dailyCompleted: r.dailyCompleted && typeof r.dailyCompleted === "object" ? r.dailyCompleted : {},
    openings: r.openings && typeof r.openings === "object" ? r.openings : {},
    activityDays: Array.isArray(r.activityDays) ? r.activityDays.filter((d) => typeof d === "string") : [],
    achievements: r.achievements && typeof r.achievements === "object" ? r.achievements : {},
    stats: { ...base.stats, ...(r.stats ?? {}) },
  };
}
