import type { Color } from "chess.js";
import { Chess } from "chess.js";
import type { MoveClass, Phase } from "@/lib/analysis/classify";
import type { GameReview } from "@/lib/analysis/review";
import type { ParsedGame } from "@/lib/analysis/pgn";

/** One of the player's own moves, kept small so 20 games fit in the browser cache. */
export interface PlayerMove {
  /** Index into the game's move list. */
  ply: number;
  san: string;
  cls: MoveClass;
  /** Win% given up. */
  loss: number;
  /** The same on the accuracy curve; what gameAccuracy() takes. */
  accuracyLoss: number;
  phase: Phase;
  winBefore: number;
  winAfter: number;
  /** Seconds left on the player's clock after the move, when the PGN has clocks. */
  clock: number | null;
  /** Only kept for mistakes, blunders and misses (the mistake gallery and trainer). */
  fenBefore?: string;
  bestSan?: string | null;
  bestUci?: string | null;
}

export type GameResult = "win" | "draw" | "loss";

/** A finished game seen from one player's side. */
export interface PlayerGame {
  id: string;
  url?: string;
  /** Unix ms. */
  date: number | null;
  speed: string;
  /** Starting time in seconds ("600+5" → 600), null for daily/unknown games. */
  baseTime: number | null;
  color: Color;
  result: GameResult;
  opponent: string;
  myRating: number | null;
  oppRating: number | null;
  /** Full opening name, e.g. "Sicilian Defense: Najdorf Variation". */
  opening: string | null;
  accuracy: number | null;
  phases: Record<Phase, number | null>;
  counts: Record<MoveClass, number>;
  /** Highest and lowest winning chances the player had during the game (0–100). */
  maxWin: number;
  minWin: number;
  moves: PlayerMove[];
  /** Enough to open the game again on the analysis board. */
  startFen: string;
  sans: string[];
  headers: Record<string, string>;
  depth: number;
}

const KEEP_POSITION = new Set<MoveClass>(["mistake", "blunder", "miss"]);

/** Clock times (seconds) in move order from `[%clk 0:03:21.4]` comments; null when they don't match the moves. */
export function clocksFromPgn(pgn: string, moveCount: number): (number | null)[] | null {
  const found = [...pgn.matchAll(/\[%clk\s+(\d+):(\d{1,2}):(\d{1,2}(?:\.\d+)?)\]/g)].map(
    (m) => Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]),
  );
  return found.length === moveCount ? found : null;
}

/** "600+5" → 600, "180" → 180; daily ("1/86400") and unknown → null. */
export function baseTimeOf(timeControl: string | undefined): number | null {
  const m = timeControl?.match(/^(\d+)(?:\+\d+)?$/);
  return m ? Number(m[1]) : null;
}

const rating = (s: string | undefined) => (s && /^\d{3,4}$/.test(s) ? Number(s) : null);

/** Which side the player was, matching the username case-insensitively; null when they didn't play. */
export function playerColor(headers: Record<string, string>, username: string): Color | null {
  const u = username.trim().toLowerCase();
  if (headers.White?.toLowerCase() === u) return "w";
  if (headers.Black?.toLowerCase() === u) return "b";
  return null;
}

export function resultFor(result: string | undefined, color: Color): GameResult | null {
  if (result === "1-0") return color === "w" ? "win" : "loss";
  if (result === "0-1") return color === "b" ? "win" : "loss";
  if (result === "1/2-1/2" || result === "½-½") return "draw";
  return null;
}

/** Stable id for caching: same moves from the same start = same game. */
export function gameId(startFen: string, sans: string[], headers: Record<string, string>): string {
  const text = `${startFen}|${headers.Date ?? ""}|${headers.White ?? ""}|${headers.Black ?? ""}|${sans.join(" ")}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ c, 0x5bd1e995);
  }
  return `${(h1 >>> 0).toString(36)}${(h2 >>> 0).toString(36)}${sans.length}`;
}

/** Opening name: the PGN's own header (Lichess) first, else the opening book's name from the review. */
function openingOf(headers: Record<string, string>, review: GameReview): string | null {
  const header = headers.Opening && headers.Opening !== "?" ? headers.Opening : null;
  const name = header ?? review.opening ?? null;
  return name ? name.replace(/^[A-E]\d\d\s+/, "").trim() || null : null;
}

/** Turns a full game review into the player's side of it. */
export function summariseGame(
  parsed: ParsedGame,
  review: GameReview,
  color: Color,
  extra: { pgn: string; url?: string; date?: Date | null; speed?: string },
): PlayerGame | null {
  const result = resultFor(parsed.headers.Result, color);
  if (!result) return null;
  const clocks = clocksFromPgn(extra.pgn, parsed.sans.length);
  const side = color === "w" ? review.white : review.black;
  const game = new Chess(parsed.startFen);
  const fens: string[] = [];
  for (const san of parsed.sans) {
    fens.push(game.fen());
    game.move(san);
  }
  const mine = review.moves.filter((m) => m.color === color);
  const moves: PlayerMove[] = mine.map((m) => {
    const keep = KEEP_POSITION.has(m.cls);
    return {
      ply: m.index,
      san: m.san,
      cls: m.cls,
      loss: round1(m.loss),
      accuracyLoss: round1(m.accuracyLoss),
      phase: m.phase,
      winBefore: round1(m.winBefore),
      winAfter: round1(m.winAfter),
      clock: clocks?.[m.index] ?? null,
      ...(keep ? { fenBefore: fens[m.index], bestSan: m.bestSan, bestUci: m.bestUci } : {}),
    };
  });
  const wins = mine.flatMap((m) => [m.winBefore, m.winAfter]);
  const h = parsed.headers;
  const opp = color === "w" ? h.Black : h.White;
  return {
    id: gameId(parsed.startFen, parsed.sans, h),
    url: extra.url ?? (h.Link || h.Site?.startsWith("http") ? h.Link || h.Site : undefined),
    date: extra.date ? extra.date.getTime() : null,
    speed: extra.speed ?? "",
    baseTime: baseTimeOf(h.TimeControl),
    color,
    result,
    opponent: opp && opp !== "?" ? opp : "Opponent",
    myRating: rating(color === "w" ? h.WhiteElo : h.BlackElo),
    oppRating: rating(color === "w" ? h.BlackElo : h.WhiteElo),
    opening: openingOf(h, review),
    accuracy: side.accuracy,
    phases: side.phases,
    counts: side.counts,
    maxWin: wins.length ? Math.max(...wins) : 50,
    minWin: wins.length ? Math.min(...wins) : 50,
    moves,
    startFen: parsed.startFen,
    sans: parsed.sans,
    headers: pick(h, ["Event", "Site", "Date", "White", "Black", "Result", "WhiteElo", "BlackElo", "TimeControl", "Termination", "Opening", "ECO", "Link"]),
    depth: review.depth,
  };
}

const round1 = (n: number) => Math.round(n * 10) / 10;

function pick(h: Record<string, string>, keys: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of keys) if (h[k] !== undefined) out[k] = h[k];
  return out;
}
