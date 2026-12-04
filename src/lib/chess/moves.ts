import { Chess, type Move, type Square } from "chess.js";

export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export type PromotionPiece = "q" | "r" | "b" | "n";

export interface MoveInput {
  from: Square;
  to: Square;
  promotion?: PromotionPiece;
}

const UCI_RE = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/i;

export function isUci(text: string): boolean {
  return UCI_RE.test(text.trim());
}

export function toUci(move: Pick<Move, "from" | "to" | "promotion">): string {
  return `${move.from}${move.to}${move.promotion ?? ""}`;
}

/**
 * Plays a move given in SAN ("Nf3", "exd8=Q+") or UCI ("g1f3", "e7d8q") on a
 * chess.js instance. Returns the resulting Move, or null if it is illegal.
 * The instance is mutated only when the move is legal.
 */
export function playNotation(game: Chess, notation: string): Move | null {
  const text = notation.trim();
  try {
    const uci = UCI_RE.exec(text);
    if (uci) {
      return game.move({
        from: uci[1].toLowerCase() as Square,
        to: uci[2].toLowerCase() as Square,
        promotion: uci[3]?.toLowerCase(),
      });
    }
    return game.move(text);
  } catch {
    return null;
  }
}

/** Resolves a SAN/UCI string to a verbose move in the given position without mutating anything. */
export function resolveMove(fen: string, notation: string): Move | null {
  const game = new Chess(fen);
  return playNotation(game, notation);
}

/** Tries a from/to/promotion move. Returns null instead of throwing on illegal input. */
export function tryMove(game: Chess, input: MoveInput): Move | null {
  try {
    return game.move(input);
  } catch {
    return null;
  }
}

/** True when moving from→to would be a pawn promotion in this position. */
export function isPromotionMove(game: Chess, from: Square, to: Square): boolean {
  return game
    .moves({ square: from, verbose: true })
    .some((m) => m.to === to && m.promotion !== undefined);
}

export interface LineValidation {
  ok: boolean;
  /** Index of the first illegal move, -1 when ok. */
  failedAt: number;
  sans: string[];
  finalFen: string;
  error?: string;
}

/** Replays a sequence of SAN/UCI moves from a FEN and reports the first illegal move. */
export function validateLine(fen: string, moves: string[]): LineValidation {
  let game: Chess;
  try {
    game = new Chess(fen);
  } catch (e) {
    return { ok: false, failedAt: -1, sans: [], finalFen: fen, error: `Invalid FEN: ${(e as Error).message}` };
  }
  const sans: string[] = [];
  for (let i = 0; i < moves.length; i++) {
    const played = playNotation(game, moves[i]);
    if (!played) {
      return {
        ok: false,
        failedAt: i,
        sans,
        finalFen: game.fen(),
        error: `Illegal move "${moves[i]}" at ply ${i + 1} in ${game.fen()}`,
      };
    }
    sans.push(played.san);
  }
  return { ok: true, failedAt: -1, sans, finalFen: game.fen() };
}

export type GameStatus =
  | { kind: "checkmate"; winner: "w" | "b" }
  | { kind: "stalemate" }
  | { kind: "draw"; reason: "insufficient material" | "threefold repetition" | "fifty-move rule" }
  | { kind: "check"; turn: "w" | "b" }
  | { kind: "playing"; turn: "w" | "b" };

export function getStatus(game: Chess): GameStatus {
  const turn = game.turn();
  if (game.isCheckmate()) return { kind: "checkmate", winner: turn === "w" ? "b" : "w" };
  if (game.isStalemate()) return { kind: "stalemate" };
  if (game.isInsufficientMaterial()) return { kind: "draw", reason: "insufficient material" };
  if (game.isThreefoldRepetition()) return { kind: "draw", reason: "threefold repetition" };
  if (game.isDrawByFiftyMoves()) return { kind: "draw", reason: "fifty-move rule" };
  if (game.inCheck()) return { kind: "check", turn };
  return { kind: "playing", turn };
}

export function describeStatus(status: GameStatus): string {
  const side = (c: "w" | "b") => (c === "w" ? "White" : "Black");
  switch (status.kind) {
    case "checkmate":
      return `Checkmate — ${side(status.winner)} wins`;
    case "stalemate":
      return "Stalemate — draw";
    case "draw":
      return `Draw by ${status.reason}`;
    case "check":
      return `${side(status.turn)} is in check`;
    default:
      return `${side(status.turn)} to move`;
  }
}

/** Square of the king of the side to move, if it is in check. */
export function checkedKingSquare(game: Chess): Square | null {
  if (!game.inCheck()) return null;
  const turn = game.turn();
  for (const row of game.board()) {
    for (const piece of row) {
      if (piece && piece.type === "k" && piece.color === turn) return piece.square;
    }
  }
  return null;
}

/** Formats SAN moves as "1. e4 c6 2. d4 d5" starting from an arbitrary FEN. */
export function formatMoveList(sans: string[], startFen: string = START_FEN): string {
  const parts = startFen.split(" ");
  let moveNo = Number(parts[5] ?? 1);
  let whiteToMove = (parts[1] ?? "w") === "w";
  const out: string[] = [];
  sans.forEach((san, i) => {
    if (whiteToMove) out.push(`${moveNo}. ${san}`);
    else {
      out.push(i === 0 ? `${moveNo}... ${san}` : san);
      moveNo++;
    }
    whiteToMove = !whiteToMove;
  });
  return out.join(" ");
}
