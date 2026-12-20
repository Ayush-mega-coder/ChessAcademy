import type { PlayerGame } from "./games";

/**
 * Analysed games are kept in this browser, so running the report again only analyses new games.
 * Newest 60 games are kept (about 0.5 MB at most).
 */
const KEY = "64squares:report-games:v1";
const MAX = 60;

type Stored = Record<string, PlayerGame & { savedAt: number }>;

const keyOf = (id: string, color: string, depth: number) => `${id}|${color}|${depth}`;

function readAll(): Stored {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Stored) : {};
  } catch {
    return {};
  }
}

/** A cached analysis of this game at this depth or deeper. */
export function cachedGame(id: string, color: string, depth: number): PlayerGame | null {
  const all = readAll();
  for (const d of [depth, 18, 14, 10].filter((d) => d >= depth)) {
    const hit = all[keyOf(id, color, d)];
    if (hit) return hit;
  }
  return null;
}

export function saveGame(game: PlayerGame, depth: number, now = Date.now()) {
  try {
    const all = readAll();
    all[keyOf(game.id, game.color, depth)] = { ...game, savedAt: now };
    const kept = Object.entries(all)
      .sort((a, b) => b[1].savedAt - a[1].savedAt)
      .slice(0, MAX);
    window.localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(kept)));
  } catch {
    // Storage full or blocked: the report still works, it just analyses again next time.
  }
}
