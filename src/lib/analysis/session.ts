import { supabase } from "@/lib/account/supabase";

/** Tells the server a game report finished, for the count in /admin. Never interrupts the player. */
export async function recordAnalysis(startFen: string, moves: string[]): Promise<void> {
  try {
    const sb = supabase();
    if (!sb) return;
    const token = (await sb.auth.getSession()).data.session?.access_token;
    await fetch("/api/analysis", {
      method: "POST",
      headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ startFen, moves }),
      keepalive: true,
    });
  } catch {
    // Only a statistic: the report itself is unaffected.
  }
}

export interface PendingGame {
  startFen: string;
  sans: string[];
  headers: Record<string, string>;
  locked: boolean;
  orientation: "white" | "black";
  /** Start the report as soon as the board opens. */
  analyse?: boolean;
}

const KEY = "64squares:pending-analysis";
const MAX_AGE = 60 * 60 * 1000;

/** Keeps the loaded game while the player signs in (localStorage: an emailed link opens a new tab). */
export function savePendingGame(game: PendingGame, now = Date.now()) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ at: now, game }));
  } catch {
    // Storage blocked or full: they load the game again.
  }
}

/** The game saved before signing in, once. */
export function takePendingGame(now = Date.now()): PendingGame | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    window.localStorage.removeItem(KEY);
    const { at, game } = JSON.parse(raw) as { at: number; game: PendingGame };
    return now - at <= MAX_AGE && typeof game?.startFen === "string" && Array.isArray(game.sans) ? game : null;
  } catch {
    return null;
  }
}
