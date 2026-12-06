import { DEFAULT_ELO, type LinkedRating } from "@/lib/rating/elo";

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

export type RushMode = "3min" | "5min" | "survival";

export interface RushRun {
  date: string;
  mode: RushMode;
  score: number;
}

export interface EndgameRecord {
  completed: boolean;
  attempts: number;
  lastPlayed: string;
}

export type GameResult = "win" | "draw" | "loss";

export interface GameRecord {
  date: string;
  result: GameResult;
  level: string;
  color: "w" | "b";
  moves: number;
  /** Online game id, so a finished game is only rated once. */
  gameId?: string;
}

export interface LinkedAccounts {
  chesscom: string | null;
  lichess: string | null;
  /** Last rating fetched from the linked site (the one most recently linked). */
  rating: LinkedRating | null;
}

export interface ThemeStat {
  attempts: number;
  /** Clean solves (no hint, no mistake). */
  solved: number;
}

/** Points needed each day to hit the daily goal. */
export const DAILY_GOAL = 5;

export interface ProgressData {
  version: number;
  puzzleRating: number;
  /** Elo from games played here (computer and online). */
  gameRating: number;
  /** Chess.com / Lichess usernames whose rating is shown as the player's Elo. */
  linked: LinkedAccounts;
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
  /** theme key → attempts and clean solves (all puzzles, all attempts) */
  themeStats: Record<string, ThemeStat>;
  rush: { best: Partial<Record<RushMode, number>>; runs: RushRun[] };
  /** endgame drill id → record */
  endgames: Record<string, EndgameRecord>;
  /** Recent games against the computer, newest last. */
  games: GameRecord[];
  /** date key → training points earned that day (daily goal). */
  dailyPoints: Record<string, number>;
  stats: {
    puzzlesAttempted: number;
    puzzlesSolved: number;
    cleanSolves: number;
    hintsUsed: number;
    bestStreak: number;
    gamesPlayed: number;
    gamesWon: number;
    gamesDrawn: number;
  };
}

export function createDefaultProgress(): ProgressData {
  return {
    version: PROGRESS_VERSION,
    puzzleRating: DEFAULT_RATING,
    gameRating: DEFAULT_ELO,
    linked: { chesscom: null, lichess: null, rating: null },
    ratingHistory: [],
    puzzles: {},
    dailyCompleted: {},
    openings: {},
    activityDays: [],
    achievements: {},
    themeStats: {},
    rush: { best: {}, runs: [] },
    endgames: {},
    games: [],
    dailyPoints: {},
    stats: { puzzlesAttempted: 0, puzzlesSolved: 0, cleanSolves: 0, hintsUsed: 0, bestStreak: 0, gamesPlayed: 0, gamesWon: 0, gamesDrawn: 0 },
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
    gameRating: typeof r.gameRating === "number" && Number.isFinite(r.gameRating) ? r.gameRating : base.gameRating,
    linked: normalizeLinked(r.linked),
    ratingHistory: Array.isArray(r.ratingHistory) ? r.ratingHistory : [],
    puzzles: r.puzzles && typeof r.puzzles === "object" ? r.puzzles : {},
    dailyCompleted: r.dailyCompleted && typeof r.dailyCompleted === "object" ? r.dailyCompleted : {},
    openings: r.openings && typeof r.openings === "object" ? r.openings : {},
    activityDays: Array.isArray(r.activityDays) ? r.activityDays.filter((d) => typeof d === "string") : [],
    achievements: r.achievements && typeof r.achievements === "object" ? r.achievements : {},
    themeStats: isRecord(r.themeStats) ? r.themeStats : {},
    rush: {
      best: r.rush && isRecord(r.rush.best) ? r.rush.best : {},
      runs: r.rush && Array.isArray(r.rush.runs) ? r.rush.runs : [],
    },
    endgames: isRecord(r.endgames) ? r.endgames : {},
    games: Array.isArray(r.games) ? r.games : [],
    dailyPoints: isRecord(r.dailyPoints) ? r.dailyPoints : {},
    stats: { ...base.stats, ...(r.stats ?? {}) },
  };
}

function isRecord<T>(v: T | undefined | null): v is T {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

function normalizeLinked(raw: unknown): LinkedAccounts {
  const l = (isRecord(raw as object) ? raw : {}) as Partial<LinkedAccounts>;
  const name = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
  const r = l.rating;
  const rating =
    r && typeof r === "object" && typeof r.value === "number" && (r.site === "chesscom" || r.site === "lichess")
      ? {
          value: r.value,
          site: r.site,
          timeClass: String(r.timeClass ?? ""),
          ratings: r.ratings && typeof r.ratings === "object" ? r.ratings : { [String(r.timeClass || "rapid")]: r.value },
          fetchedAt: String(r.fetchedAt ?? ""),
        }
      : null;
  return { chesscom: name(l.chesscom), lichess: name(l.lichess), rating };
}
