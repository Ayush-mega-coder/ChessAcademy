import { Chess, type Color, type Move } from "chess.js";
import type { StockfishEngine } from "@/lib/engine/stockfish";
import type { OpeningBook } from "./book";
import {
  classifyMove,
  engineToScore,
  gameAccuracy,
  phaseOf,
  type MoveClass,
  type Phase,
  type PositionAnalysis,
  type Score,
} from "./classify";

export interface ReviewedMove {
  /** Index into the move list (0 = first move). */
  index: number;
  san: string;
  uci: string;
  color: Color;
  cls: MoveClass;
  /** Mover's winning chances before / after, 0–100. */
  winBefore: number;
  winAfter: number;
  /** Win% given up by the move. */
  loss: number;
  /** The same on the accuracy curve; what gameAccuracy() takes. */
  accuracyLoss: number;
  accuracy: number;
  /** Engine's best move in the position before this move. */
  bestUci: string | null;
  bestSan: string | null;
  /** Evaluation after the move, White's point of view. */
  scoreAfter: Score;
  scoreBefore: Score;
  phase: Phase;
  /** Opening name reached by this move, if it has one. */
  opening: string | null;
}

export interface SideReport {
  accuracy: number | null;
  counts: Record<MoveClass, number>;
  phases: Record<Phase, number | null>;
}

/** Player ratings, when the game has them. */
export interface Ratings {
  w?: number | null;
  b?: number | null;
}

export interface GameReview {
  ratings: Ratings;
  /** positions[i] = analysis of the position before move i (positions[n] = final position). */
  positions: PositionAnalysis[];
  moves: ReviewedMove[];
  white: SideReport;
  black: SideReport;
  opening: string | null;
  depth: number;
}

/** Analysis of a finished position (mate / stalemate / draw) without the engine. */
export function terminalAnalysis(game: Chess): PositionAnalysis | null {
  if (game.isCheckmate()) {
    return { score: { mate: 0, winner: game.turn() === "w" ? "b" : "w" }, lines: [], best: null, depth: 99 };
  }
  if (game.isGameOver()) return { score: { cp: 0 }, lines: [], best: null, depth: 99 };
  return null;
}

function toPositionAnalysis(fen: string, result: { lines: { score: { type: "cp" | "mate"; value: number }; pv: string[] }[]; bestMove: string | null; depth: number }): PositionAnalysis {
  const turn = fen.split(" ")[1] as Color;
  const lines = result.lines.map((l) => ({ uci: l.pv[0], pv: l.pv, score: engineToScore(l, turn) }));
  return {
    score: lines[0]?.score ?? { cp: 0 },
    lines,
    best: result.bestMove ?? lines[0]?.uci ?? null,
    depth: result.depth,
  };
}

/** Analyses one position with the engine (or directly when the game is over). */
export async function analysePosition(
  engine: StockfishEngine,
  fen: string,
  opts: { depth: number; multipv?: number; signal?: AbortSignal; onInfo?: (a: PositionAnalysis) => void },
): Promise<PositionAnalysis> {
  const terminal = terminalAnalysis(new Chess(fen));
  if (terminal) return terminal;
  const result = await engine.analyse(fen, {
    depth: opts.depth,
    multipv: opts.multipv ?? 2,
    signal: opts.signal,
    onInfo: opts.onInfo ? (r) => opts.onInfo!(toPositionAnalysis(fen, r)) : undefined,
  });
  return toPositionAnalysis(fen, result);
}

const emptyCounts = (): Record<MoveClass, number> => ({
  brilliant: 0,
  great: 0,
  best: 0,
  excellent: 0,
  good: 0,
  book: 0,
  forced: 0,
  inaccuracy: 0,
  mistake: 0,
  miss: 0,
  blunder: 0,
});

export function uciToSan(fen: string, uci: string | null): string | null {
  if (!uci) return null;
  try {
    return new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san;
  } catch {
    return null;
  }
}

/** Builds the report from per-position analysis. Pure, so it can be unit-tested. */
export function buildReview(startFen: string, sans: string[], positions: PositionAnalysis[], book: OpeningBook, ratings: Ratings = {}): GameReview {
  const game = new Chess(startFen);
  const moves: ReviewedMove[] = [];
  let opening: string | null = null;
  let stillBook = true;
  let fenPrevious: string | undefined;
  let previous: { move: Move; cls: MoveClass; winBefore: number; winAfter: number } | undefined;

  sans.forEach((san, i) => {
    const fenBefore = game.fen();
    const legalMoves = game.moves().length;
    const move = game.move(san);
    const fenAfter = game.fen();
    const bookName = stillBook ? book.lookup(fenAfter) : null;
    const inBook = bookName !== null;
    if (!inBook) stillBook = false;
    if (bookName) opening = bookName;
    const before = positions[i];
    const after = positions[i + 1];
    const c = classifyMove({ fenBefore, move, before, after, inBook, legalMoves, rating: ratings[move.color], previous, fenPrevious });
    moves.push({
      index: i,
      san: move.san,
      uci: `${move.from}${move.to}${move.promotion ?? ""}`,
      color: move.color,
      cls: c.cls,
      winBefore: c.winBefore,
      winAfter: c.winAfter,
      loss: c.loss,
      accuracyLoss: c.accuracyLoss,
      accuracy: c.accuracy,
      bestUci: before.best,
      bestSan: uciToSan(fenBefore, before.best),
      scoreAfter: after.score,
      scoreBefore: before.score,
      phase: phaseOf(fenBefore),
      opening: bookName || null,
    });
    previous = { move, cls: c.cls, winBefore: c.winBefore, winAfter: c.winAfter };
    fenPrevious = fenBefore;
  });

  const side = (color: Color): SideReport => {
    const mine = moves.filter((m) => m.color === color);
    const counts = emptyCounts();
    for (const m of mine) counts[m.cls]++;
    const phase = (p: Phase) => {
      return gameAccuracy(mine.filter((m) => m.phase === p).map((m) => m.accuracyLoss), mine.length);
    };
    return {
      accuracy: gameAccuracy(mine.map((m) => m.accuracyLoss)),
      counts,
      phases: { opening: phase("opening"), middlegame: phase("middlegame"), endgame: phase("endgame") },
    };
  };

  return {
    ratings,
    positions,
    moves,
    white: side("w"),
    black: side("b"),
    opening,
    depth: Math.min(...positions.map((p) => p.depth)),
  };
}

/** Runs the engine over every position of the game, then builds the report. */
export async function runReview(
  engine: StockfishEngine,
  startFen: string,
  sans: string[],
  book: OpeningBook,
  opts: { depth: number; ratings?: Ratings; signal?: AbortSignal; onProgress?: (done: number, total: number) => void },
): Promise<GameReview | null> {
  const game = new Chess(startFen);
  const fens = [game.fen()];
  for (const san of sans) {
    game.move(san);
    fens.push(game.fen());
  }
  const positions: PositionAnalysis[] = [];
  for (let i = 0; i < fens.length; i++) {
    if (opts.signal?.aborted) return null;
    positions.push(await analysePosition(engine, fens[i], { depth: opts.depth, multipv: 2, signal: opts.signal }));
    opts.onProgress?.(i + 1, fens.length);
  }
  if (opts.signal?.aborted) return null;
  return buildReview(startFen, sans, positions, book, opts.ratings);
}
