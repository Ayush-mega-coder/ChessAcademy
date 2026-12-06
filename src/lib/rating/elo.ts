import type { GameResult, ProgressData } from "@/lib/progress/types";

/** Starting Elo for games played on the site. */
export const DEFAULT_ELO = 1200;
export const MIN_ELO = 100;
/** Bigger rating steps for a player's first games, so their Elo settles quickly. */
export const ELO_PROVISIONAL_GAMES = 20;

/** Rough strength of each computer level, used as the opponent's rating. */
export const LEVEL_ELO: Record<string, number> = { beginner: 400, easy: 800, intermediate: 1300, advanced: 1800, master: 2500 };

const SCORE: Record<GameResult, number> = { win: 1, draw: 0.5, loss: 0 };

/** Standard Elo update after one game. */
export function nextElo(rating: number, opponent: number, result: GameResult, gamesPlayed: number): number {
  const k = gamesPlayed < ELO_PROVISIONAL_GAMES ? 48 : 24;
  const expected = 1 / (1 + 10 ** ((opponent - rating) / 400));
  return Math.max(MIN_ELO, Math.round(rating + k * (SCORE[result] - expected)));
}

export type EloSite = "chesscom" | "lichess";

export interface LinkedRating {
  value: number;
  site: EloSite;
  /** "blitz", "rapid", … — the time control the player plays most. */
  timeClass: string;
  fetchedAt: string;
}

export const SITE_LABEL: Record<EloSite, string> = { chesscom: "Chess.com", lichess: "Lichess" };

export interface DisplayElo {
  value: number;
  /** Short note on where the number comes from, e.g. "Chess.com blitz" or "Games here". */
  source: string;
}

/** The Elo to show for a player: their linked Chess.com / Lichess rating if set, otherwise their Elo from games here. */
export function displayElo(p: Pick<ProgressData, "gameRating" | "linked">): DisplayElo {
  const r = p.linked.rating;
  if (r && ((r.site === "chesscom" && p.linked.chesscom) || (r.site === "lichess" && p.linked.lichess))) {
    return { value: r.value, source: `${SITE_LABEL[r.site]} ${r.timeClass}` };
  }
  return { value: p.gameRating, source: "Games here" };
}

type Perf = { timeClass: string; rating: number; games: number };

/** Picks the time control the player has played most (ties: the higher rating). */
function pick(perfs: Perf[]): Perf | null {
  const valid = perfs.filter((p) => Number.isFinite(p.rating) && p.rating > 0);
  if (!valid.length) return null;
  return valid.sort((a, b) => b.games - a.games || b.rating - a.rating)[0];
}

export function parseChessComStats(json: unknown): Perf | null {
  const s = (json ?? {}) as Record<string, { last?: { rating?: number }; record?: { win?: number; loss?: number; draw?: number } } | undefined>;
  const perfs: Perf[] = [];
  for (const tc of ["bullet", "blitz", "rapid", "daily"]) {
    const v = s[`chess_${tc}`];
    if (!v?.last?.rating) continue;
    const r = v.record ?? {};
    perfs.push({ timeClass: tc, rating: v.last.rating, games: (r.win ?? 0) + (r.loss ?? 0) + (r.draw ?? 0) });
  }
  return pick(perfs);
}

export function parseLichessUser(json: unknown): Perf | null {
  const perfs = ((json ?? {}) as { perfs?: Record<string, { rating?: number; games?: number; prov?: boolean }> }).perfs ?? {};
  const list: Perf[] = [];
  for (const tc of ["bullet", "blitz", "rapid", "classical", "correspondence"]) {
    const v = perfs[tc];
    if (v?.rating && (v.games ?? 0) > 0) list.push({ timeClass: tc, rating: v.rating, games: v.games ?? 0 });
  }
  return pick(list);
}

/** Looks up a player's current rating with the public Chess.com / Lichess APIs. */
export async function fetchLinkedRating(site: EloSite, username: string, now = new Date()): Promise<LinkedRating | { error: string }> {
  const name = username.trim();
  if (!/^[A-Za-z0-9_-]{2,30}$/.test(name)) return { error: "That doesn't look like a valid username." };
  const url =
    site === "chesscom"
      ? `https://api.chess.com/pub/player/${encodeURIComponent(name.toLowerCase())}/stats`
      : `https://lichess.org/api/user/${encodeURIComponent(name)}`;
  try {
    const res = await fetch(url, { headers: { accept: "application/json" } });
    if (res.status === 404) return { error: `No ${SITE_LABEL[site]} player called ${name}.` };
    if (!res.ok) return { error: `${SITE_LABEL[site]} didn't answer (${res.status}). Try again later.` };
    const perf = site === "chesscom" ? parseChessComStats(await res.json()) : parseLichessUser(await res.json());
    if (!perf) return { error: `${name} has no rated games on ${SITE_LABEL[site]} yet.` };
    return { value: perf.rating, site, timeClass: perf.timeClass, fetchedAt: now.toISOString() };
  } catch {
    return { error: `Couldn't reach ${SITE_LABEL[site]}. Check your connection.` };
  }
}
