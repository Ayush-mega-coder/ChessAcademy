import { Chess, type Color, type Move, type PieceSymbol, type Square } from "chess.js";
import type { EngineLine } from "@/lib/engine/stockfish";

/**
 * Move labels used in the game report. They follow the classic annotation symbols
 * (!!, !, ?!, ?, ??) plus a few descriptive extras.
 */
export type MoveClass =
  | "brilliant"
  | "great"
  | "best"
  | "excellent"
  | "good"
  | "book"
  | "forced"
  | "inaccuracy"
  | "mistake"
  | "miss"
  | "blunder";

/** White's point of view. `mate` is moves until mate (0 = mate on the board). */
export type Score = { cp: number } | { mate: number; winner: Color };

export interface ScoredLine {
  uci: string;
  pv: string[];
  score: Score;
}

/** Engine verdict for one position, always from White's point of view. */
export interface PositionAnalysis {
  score: Score;
  lines: ScoredLine[];
  best: string | null;
  depth: number;
}

export const CLASS_ORDER: MoveClass[] = [
  "brilliant",
  "great",
  "best",
  "excellent",
  "good",
  "book",
  "forced",
  "inaccuracy",
  "mistake",
  "miss",
  "blunder",
];

export const CLASS_INFO: Record<MoveClass, { label: string; symbol: string; color: string; text: string }> = {
  brilliant: { label: "Brilliant", symbol: "!!", color: "#2dd4bf", text: "is brilliant" },
  great: { label: "Great", symbol: "!", color: "#60a5fa", text: "is a great move" },
  best: { label: "Best", symbol: "★", color: "#4ade80", text: "is the best move" },
  excellent: { label: "Excellent", symbol: "✓", color: "#86efac", text: "is excellent" },
  good: { label: "Good", symbol: "✓", color: "#a3b8a0", text: "is good" },
  book: { label: "Book", symbol: "≡", color: "#c4a484", text: "is a book move" },
  forced: { label: "Forced", symbol: "→", color: "#94a3b8", text: "is forced" },
  inaccuracy: { label: "Inaccuracy", symbol: "?!", color: "#facc15", text: "is an inaccuracy" },
  mistake: { label: "Mistake", symbol: "?", color: "#fb923c", text: "is a mistake" },
  miss: { label: "Miss", symbol: "✗", color: "#f472b6", text: "is a miss" },
  blunder: { label: "Blunder", symbol: "??", color: "#f43f5e", text: "is a blunder" },
};

const PIECE_VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

/** Converts an engine line (side-to-move POV) to White's POV. */
export function engineToScore(line: Pick<EngineLine, "score">, turn: Color): Score {
  const sign = turn === "w" ? 1 : -1;
  if (line.score.type === "cp") return { cp: line.score.value * sign };
  const v = line.score.value;
  const moverWins = v > 0;
  return { mate: Math.abs(v), winner: moverWins === (turn === "w") ? "w" : "b" };
}

/** Winning chances 0–100 for White (Lichess' logistic model). */
export function winPercent(score: Score): number {
  if ("mate" in score) return score.winner === "w" ? 100 : 0;
  const cp = Math.max(-1000, Math.min(1000, score.cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
}

/** Winning chances for the given side. */
export function winFor(score: Score, color: Color): number {
  const w = winPercent(score);
  return color === "w" ? w : 100 - w;
}

/** Centipawns for charts; mates clamp to ±10 pawns. */
export function scoreToCp(score: Score): number {
  if ("mate" in score) return score.winner === "w" ? 1000 : -1000;
  return Math.max(-1000, Math.min(1000, score.cp));
}

/** "+1.3", "−0.4", "M3", "−M2", "1-0". */
export function formatScore(score: Score): string {
  if ("mate" in score) {
    if (score.mate === 0) return score.winner === "w" ? "1-0" : "0-1";
    return `${score.winner === "w" ? "" : "-"}M${score.mate}`;
  }
  const v = score.cp / 100;
  return `${v > 0 ? "+" : ""}${v.toFixed(Math.abs(v) >= 10 ? 0 : 1)}`;
}

/** Per-move accuracy 0–100 from the win% the mover gave up (Lichess formula). */
export function moveAccuracy(winBefore: number, winAfter: number): number {
  const loss = Math.max(0, winBefore - winAfter);
  const acc = 103.1668 * Math.exp(-0.04354 * loss) - 3.1669;
  return Math.max(0, Math.min(100, acc));
}

/** Game accuracy: blend of the arithmetic and harmonic means of move accuracies. */
export function gameAccuracy(accuracies: number[]): number | null {
  if (!accuracies.length) return null;
  const mean = accuracies.reduce((a, b) => a + b, 0) / accuracies.length;
  const harmonic = accuracies.length / accuracies.reduce((a, b) => a + 1 / Math.max(1, b), 0);
  return (mean + harmonic) / 2;
}

/** Class from the win% lost by the move. */
export function classByLoss(loss: number): MoveClass {
  if (loss <= 2) return "excellent";
  if (loss <= 5) return "good";
  if (loss <= 10) return "inaccuracy";
  if (loss <= 20) return "mistake";
  return "blunder";
}

function cheapestAttacker(game: Chess, square: Square, by: Color): number | null {
  const attackers = game.attackers(square, by);
  if (!attackers.length) return null;
  return Math.min(...attackers.map((sq) => PIECE_VALUE[game.get(sq)!.type]));
}

/** Material the side would lose on this square if the opponent captured (rough static exchange). */
function exposure(game: Chess, square: Square, owner: Color): number {
  const piece = game.get(square);
  if (!piece || piece.type === "k") return 0;
  const opp: Color = owner === "w" ? "b" : "w";
  const attacker = cheapestAttacker(game, square, opp);
  if (attacker === null) return 0;
  const value = PIECE_VALUE[piece.type];
  const defended = game.attackers(square, owner).length > 0;
  if (!defended) return value;
  return Math.max(0, value - attacker);
}

/**
 * True when the move gives material away: the moved piece, another piece the move stopped
 * protecting, or an attacked piece the move ignores, can be won for less than it is worth.
 * `fenReference` is the position before the opponent's last move (defaults to `fenBefore`):
 * a piece the opponent could already have taken there, and chose not to, doesn't count —
 * unless they were in check and so couldn't take it freely.
 */
export function isSacrifice(
  fenBefore: string,
  move: Pick<Move, "from" | "to" | "promotion" | "captured" | "color">,
  fenReference: string = fenBefore,
): boolean {
  const before = new Chess(fenReference);
  const referenceInCheck = fenReference !== fenBefore && before.inCheck();
  const after = new Chess(fenBefore);
  try {
    after.move({ from: move.from, to: move.to, promotion: move.promotion });
  } catch {
    return false;
  }
  const me = move.color;
  const gained = move.captured ? PIECE_VALUE[move.captured] : 0;
  // Only pieces the opponent can legally take right now (a check may rule captures out).
  const takeable = new Set(after.moves({ verbose: true }).filter((m) => m.captured).map((m) => m.to));
  let worst = 0;
  for (const row of after.board()) {
    for (const p of row) {
      if (!p || p.color !== me || p.type === "k" || p.type === "p" || !takeable.has(p.square)) continue;
      const now = exposure(after, p.square, me);
      if (!now) continue;
      const wasExposed =
        !referenceInCheck && p.square !== move.to && before.get(p.square)?.type === p.type && exposure(before, p.square, me) >= now;
      if (wasExposed) continue;
      worst = Math.max(worst, now);
    }
  }
  return worst - gained >= 2;
}

export interface ClassifyInput {
  fenBefore: string;
  move: Move;
  /** Analysis of the position before the move and after it. */
  before: PositionAnalysis;
  after: PositionAnalysis;
  inBook: boolean;
  legalMoves: number;
  /** Position before the opponent's previous move, if any. */
  fenPrevious?: string;
  /** The opponent's previous move, if any. */
  previous?: { move: Move; cls: MoveClass; winBefore: number; winAfter: number };
}

export interface Classified {
  cls: MoveClass;
  /** Mover's winning chances before and after the move. */
  winBefore: number;
  winAfter: number;
  accuracy: number;
}

/** Labels one move. Win percentages are from the mover's point of view. */
export function classifyMove(input: ClassifyInput): Classified {
  const { move, before, after, previous } = input;
  const me = move.color;
  const uci = `${move.from}${move.to}${move.promotion ?? ""}`;
  const winBefore = winFor(before.score, me);
  const winAfter = winFor(after.score, me);
  const loss = Math.max(0, winBefore - winAfter);
  const accuracy = moveAccuracy(winBefore, winAfter);
  const done = (cls: MoveClass): Classified => ({ cls, winBefore, winAfter, accuracy });

  if (input.inBook) return done("book");
  if (input.legalMoves === 1) return done("forced");

  const isBest = before.best === uci || before.lines[0]?.uci === uci || move.san.endsWith("#");
  const good = isBest || loss <= 2;

  if (good && winAfter >= 50 && winBefore < 97 && isSacrifice(input.fenBefore, move, input.fenPrevious)) return done("brilliant");

  if (isBest) {
    const second = before.lines[1];
    const recapture = previous?.move.captured && previous.move.to === move.to;
    if (second && !recapture && winAfter >= 30) {
      const gap = winFor(before.lines[0].score, me) - winFor(second.score, me);
      if (gap >= 15) return done("great");
    }
    return done("best");
  }

  const base = classByLoss(loss);
  if ((base === "mistake" || base === "blunder" || base === "inaccuracy") && previous) {
    // The opponent just erred (gave away ≥10%), and this move hands it straight back.
    const oppGaveAway = previous.winBefore - previous.winAfter;
    const myWinBeforeTheirMove = 100 - previous.winBefore;
    if (oppGaveAway >= 10 && loss >= 10 && winAfter >= myWinBeforeTheirMove - 5) return done("miss");
  }
  return done(base);
}

export type Phase = "opening" | "middlegame" | "endgame";

/** Rough game phase of a position. */
export function phaseOf(fen: string): Phase {
  const [board, , , , , fullmove] = fen.split(" ");
  const pieces = board.replace(/[^nbrqNBRQ]/g, "").length;
  if (pieces <= 6) return "endgame";
  if (Number(fullmove) <= 12) return "opening";
  return "middlegame";
}
