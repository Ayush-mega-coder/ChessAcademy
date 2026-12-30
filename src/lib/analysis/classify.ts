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

/** Lichess' win-chance curve, measured on strong players. */
const STRONG_SLOPE = 0.00368208;
/** Below about 1200 an advantage is converted less often, so the same evaluation means less. */
const CLUB_SLOPE = 0.0029;

/** 0 up to a rating of 1200, 1 from 2300, in between by proportion (unknown = 1200). */
const strength = (rating?: number | null) => Math.max(0, Math.min(1, ((rating ?? 1200) - 1200) / 1100));

/** How quickly an advantage turns into winning chances for a player of this rating (unknown = 1200). */
export function winSlope(rating?: number | null): number {
  return CLUB_SLOPE + (STRONG_SLOPE - CLUB_SLOPE) * strength(rating);
}

/** Winning chances 0–100 for White (logistic model). */
export function winPercent(score: Score, slope = STRONG_SLOPE): number {
  if ("mate" in score) return score.winner === "w" ? 100 : 0;
  const cp = Math.max(-1000, Math.min(1000, score.cp));
  return 100 / (1 + Math.exp(-slope * cp));
}

/** Winning chances for the given side. */
export function winFor(score: Score, color: Color, slope = STRONG_SLOPE): number {
  const w = winPercent(score, slope);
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

/*
 * Accuracy. Chess.com doesn't publish its formula, so these constants were fitted to the accuracies it gave
 * real games, with this engine at depth 14. See docs/ANALYSIS.md for the method, the games and the error.
 *
 * A game's accuracy is mean(e^(-decay * loss)) ^ power. The power is what makes a few bad moves count for
 * more than many good ones earn back, and it rises with the length of the game: long games hold more easy
 * moves, which otherwise push the average up. A game without a single error is 100 at any length.
 */
const ACCURACY_DECAY = 0.0453;
const ACCURACY_POWER = 2.918;
const LENGTH_EFFECT = 0.0774;
/** Moves per player at which the length of a game has no effect. */
const TYPICAL_LENGTH = 30;

/** Win-chance slopes for accuracy only (labels use winSlope): up to 1200, and from 2300. */
const ACCURACY_SLOPE_CLUB = 0.00214;
const ACCURACY_SLOPE_STRONG = 0.00237;

/** The win-chance curve used to score accuracy for a player of this rating (unknown = 1200). */
export function accuracySlope(rating?: number | null): number {
  return ACCURACY_SLOPE_CLUB + (ACCURACY_SLOPE_STRONG - ACCURACY_SLOPE_CLUB) * strength(rating);
}

const clampPercent = (x: number) => Math.max(0, Math.min(100, x));

/** Accuracy 0–100 of one move that gave up `loss` win% (on the accuracy curve). */
export function moveAccuracy(loss: number): number {
  return clampPercent(100 * Math.exp(-ACCURACY_DECAY * ACCURACY_POWER * Math.max(0, loss)));
}

/**
 * Accuracy 0–100 over several moves, from the win% each gave up (on the accuracy curve).
 * `gameMoves` is how many moves the player made in the whole game, when `losses` is only a part of it.
 */
export function gameAccuracy(losses: number[], gameMoves = losses.length): number | null {
  if (!losses.length) return null;
  const mean = losses.reduce((sum, l) => sum + Math.exp(-ACCURACY_DECAY * Math.max(0, l)), 0) / losses.length;
  const length = Math.max(10, Math.min(80, gameMoves));
  return clampPercent(100 * mean ** (ACCURACY_POWER * (1 + LENGTH_EFFECT * Math.log(length / TYPICAL_LENGTH))));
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

/** The most material the owner can win with one capture, counting the piece lost if it is taken back. */
function bestCapture(game: Chess): number {
  let best = 0;
  for (const m of game.moves({ verbose: true })) {
    if (!m.captured) continue;
    const next = new Chess(m.after);
    if (next.isCheckmate()) return PIECE_VALUE.k;
    const takenBack = next.moves({ verbose: true }).some((r) => r.to === m.to);
    best = Math.max(best, PIECE_VALUE[m.captured] - (takenBack ? PIECE_VALUE[m.piece] : 0));
  }
  return best;
}

/**
 * What the opponent really wins by taking on `square` (they are to move), after the owner's best
 * capture in reply. Near zero for discovered attacks and trades, where the piece comes straight back.
 */
function netCost(game: Chess, square: Square): number {
  let worst = 0;
  for (const m of game.moves({ verbose: true })) {
    if (m.to !== square || !m.captured) continue;
    worst = Math.max(worst, PIECE_VALUE[m.captured] - bestCapture(new Chess(m.after)));
  }
  return worst;
}

/** The most material (2+ for a real piece) the side that just moved can lose to one capture. */
function worstLoss(game: Chess, owner: Color): number {
  let worst = 0;
  const targets = new Set(game.moves({ verbose: true }).filter((m) => m.captured && m.captured !== "p").map((m) => m.to));
  for (const square of targets) {
    const now = exposure(game, square, owner);
    if (now > worst) worst = Math.max(worst, Math.min(now, netCost(game, square)));
  }
  return worst;
}

/**
 * True when some other legal move would have kept the material. A king stepping out of a forking
 * check, for example, loses a piece whatever it does: that isn't a sacrifice.
 */
function couldKeepMaterial(fen: string, played: Pick<Move, "from" | "to" | "promotion" | "color">): boolean {
  return new Chess(fen).moves({ verbose: true }).some((m) => {
    if (m.from === played.from && m.to === played.to && m.promotion === played.promotion) return false;
    const gained = m.captured ? PIECE_VALUE[m.captured] : 0;
    return worstLoss(new Chess(m.after), played.color) - gained < 2;
  });
}

/**
 * True when the move gives material away by choice: the moved piece, another piece the move stopped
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
  const current = new Chess(fenBefore);
  const movedWasHanging = exposure(current, move.from, move.color) > 0;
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
      // A pawn that promotes and is taken back only cost a pawn.
      if (move.promotion && p.square === move.to) continue;
      const now = exposure(after, p.square, me);
      if (!now) continue;
      const wasExposed =
        !referenceInCheck && p.square !== move.to && before.get(p.square)?.type === p.type && exposure(before, p.square, me) >= now;
      if (wasExposed) continue;
      // Forked: the moved piece was hanging too, so one of them was lost whatever was played.
      if (p.square !== move.to && movedWasHanging && exposure(current, p.square, me) > 0) continue;
      worst = Math.max(worst, Math.min(now, netCost(after, p.square)));
    }
  }
  return worst - gained >= 2 && couldKeepMaterial(fenBefore, move);
}

export interface ClassifyInput {
  fenBefore: string;
  move: Move;
  /** Analysis of the position before the move and after it. */
  before: PositionAnalysis;
  after: PositionAnalysis;
  inBook: boolean;
  legalMoves: number;
  /** The mover's rating, if known. */
  rating?: number | null;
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
  /** Win% given up (0 for the engine's own choice). */
  loss: number;
  /** The same on the accuracy curve; what gameAccuracy() takes. */
  accuracyLoss: number;
  accuracy: number;
}

/** Win% from which a position counts as won whatever is played. */
const ALREADY_WINNING = 85;
/** A sacrifice isn't brilliant when another move already kept this big a lead (centipawns: a piece ahead). */
const WINNING_WITHOUT_IT = 300;

/** Labels one move. Win percentages are from the mover's point of view. */
export function classifyMove(input: ClassifyInput): Classified {
  const { move, before, after, previous } = input;
  const me = move.color;
  const uci = `${move.from}${move.to}${move.promotion ?? ""}`;
  const slope = winSlope(input.rating);
  const win = (score: Score) => winFor(score, me, slope);
  const winBefore = win(before.score);
  const winAfter = win(after.score);
  const mates = move.san.endsWith("#");
  const isBest = before.best === uci || before.lines[0]?.uci === uci || mates;
  // The two positions are searched separately, so the best move can look slightly worse by chance.
  const free = isBest || input.legalMoves === 1;
  const loss = free ? 0 : Math.max(0, winBefore - winAfter);
  const curve = accuracySlope(input.rating);
  const accuracyLoss = free ? 0 : Math.max(0, winFor(before.score, me, curve) - winFor(after.score, me, curve));
  const accuracy = moveAccuracy(accuracyLoss);
  const done = (cls: MoveClass): Classified => ({ cls, winBefore, winAfter, loss, accuracyLoss, accuracy });

  if (input.inBook) return done("book");
  if (input.legalMoves === 1) return done("forced");

  const good = isBest || loss <= 2;
  // The best alternative to the move played.
  const other = before.lines.find((l) => l.uci !== uci);
  // Brilliant: a good piece sacrifice, not a bad position afterwards, and not already winning without it.
  if (good && !mates && winAfter >= 50 && other && scoreToCp(other.score) * (me === "w" ? 1 : -1) < WINNING_WITHOUT_IT && isSacrifice(input.fenBefore, move, input.fenPrevious)) return done("brilliant");

  if (isBest) {
    const second = before.lines[1];
    const recapture = previous?.move.captured && previous.move.to === move.to;
    // Great: the only good move at a moment that matters.
    if (second && !recapture && !mates && winAfter >= 30 && win(second.score) < ALREADY_WINNING) {
      const gap = win(before.lines[0].score) - win(second.score);
      if (gap >= 15) return done("great");
    }
    return done("best");
  }

  const base = classByLoss(loss);
  if ((base === "mistake" || base === "blunder" || base === "inaccuracy") && previous) {
    // The opponent just erred (gave away ≥10%) and left a winning position, and this move lets much of it go.
    const oppGaveAway = previous.winBefore - previous.winAfter;
    const myWinBeforeTheirMove = 100 - previous.winBefore;
    if (oppGaveAway >= 10 && loss >= 7 && winBefore >= 70 && winAfter >= myWinBeforeTheirMove - 5) return done("miss");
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
