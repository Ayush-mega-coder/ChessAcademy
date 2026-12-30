import { TIME_CONTROLS, type OnlineGameRow, type TimeControl } from "./rules";

/**
 * Finding an opponent ("Play online"). A player who is looking has a `waiting` row in `online_games`, the same
 * as a friend invite, but marked in `end_reason` (which is otherwise empty until a game ends), so no extra
 * database step is needed. The mark is removed when the game starts.
 *
 * The browser "pings" while it is searching, which refreshes `updated_at`. A row that hasn't been
 * refreshed lately belongs to someone who has left, and is ignored.
 */
export const SEEK = "seek";
/** The player also accepts any other time control. */
export const SEEK_ANY = "seek-any";
export const SEEK_MARKS = [SEEK, SEEK_ANY];

export const PING_MS = 10_000;
/** Longer than a minute, because browsers slow a background tab's timers down to one a minute. */
export const SEEK_TTL_MS = 75_000;

/** Strangers always play with a clock, so nobody can be left waiting forever. */
export const SEEK_TIME_CONTROLS: TimeControl[] = TIME_CONTROLS.filter((t) => t.minutes !== null);

export function getSeekTimeControl(id: string): TimeControl | null {
  return SEEK_TIME_CONTROLS.find((t) => t.id === id) ?? null;
}

export const isSeek = (g: Pick<OnlineGameRow, "status" | "end_reason">) => g.status === "waiting" && SEEK_MARKS.includes(g.end_reason ?? "");

export const isFresh = (g: Pick<OnlineGameRow, "updated_at">, nowMs: number) => nowMs - Date.parse(g.updated_at) < SEEK_TTL_MS;

export interface Looking {
  initial_ms: number | null;
  increment_ms: number;
  any: boolean;
  /** When I started looking; null if I'm only starting now. */
  since: string | null;
}

/**
 * Whether I should leave my own place in the queue and join `other`. When two waiting players suit each other,
 * exactly one of them moves (otherwise both would, and miss each other): the later one, or, if the
 * time controls differ and only one accepts any, that one.
 */
export function shouldJoin(me: Looking, other: Pick<OnlineGameRow, "initial_ms" | "increment_ms" | "created_at" | "end_reason">): boolean {
  const iAmLater = me.since === null || Date.parse(other.created_at) < Date.parse(me.since);
  if (sameClock(me, other)) return iAmLater;
  return me.any && (iAmLater || other.end_reason !== SEEK_ANY);
}

export function sameClock(a: Pick<OnlineGameRow, "initial_ms" | "increment_ms">, b: Pick<OnlineGameRow, "initial_ms" | "increment_ms">): boolean {
  return a.initial_ms === b.initial_ms && a.increment_ms === b.increment_ms;
}

/** The games to try, best first: my own time control before others, then whoever has waited longest. */
export function candidates<T extends Parameters<typeof shouldJoin>[1]>(me: Looking, open: T[]): T[] {
  return open
    .filter((o) => shouldJoin(me, o))
    .sort((a, b) => Number(sameClock(me, b)) - Number(sameClock(me, a)) || Date.parse(a.created_at) - Date.parse(b.created_at));
}

/** One player in the "waiting now" list. */
export interface OpenSeek {
  id: string;
  userId: string;
  name: string;
  avatarUrl: string | null;
  elo: number | null;
  timeControl: string;
}
