import { Chess, type Move } from "chess.js";
import type { SoundKind } from "./sounds";

export interface Transition {
  /** The move that leads from the old position to the new one. */
  move: Move;
  /** True when the new position is the one *before* the old one (stepping back through a game). */
  backwards: boolean;
}

function load(fen: string): Chess | null {
  try {
    return new Chess(fen);
  } catch {
    return null;
  }
}

/** Board + side to move: enough to say two FENs are the same position. */
function key(fen: string) {
  const [placement, turn] = fen.split(" ");
  return `${placement} ${turn}`;
}

function findMove(from: Chess, toFen: string): Move | null {
  const target = key(toFen);
  for (const m of from.moves({ verbose: true })) {
    if (key(m.after) === target) return m;
  }
  return null;
}

/**
 * Work out which single move connects two positions shown on a board.
 * Returns null for jumps (new puzzle, "go to start", loading a FEN…), which stay silent.
 */
export function findTransition(prevFen: string, nextFen: string): Transition | null {
  if (prevFen === nextFen || key(prevFen) === key(nextFen)) return null;
  const prev = load(prevFen);
  if (prev) {
    const m = findMove(prev, nextFen);
    if (m) return { move: m, backwards: false };
  }
  const next = load(nextFen);
  if (next) {
    const m = findMove(next, prevFen);
    if (m) return { move: m, backwards: true };
  }
  return null;
}

/** The sound chess.com-style boards play for a move. */
export function soundForMove(move: Move, byUser: boolean): SoundKind {
  const after = load(move.after);
  if (after?.isCheckmate()) return "checkmate";
  if (after?.isGameOver()) return "game-end";
  if (after?.inCheck()) return "check";
  if (move.promotion) return "promote";
  if (move.flags.includes("k") || move.flags.includes("q")) return "castle";
  if (move.captured) return "capture";
  return byUser ? "move-self" : "move-opponent";
}

/** Sound for a board going from one position to another, or null for silence. */
export function soundForTransition(prevFen: string, nextFen: string, byUser = false): SoundKind | null {
  const t = findTransition(prevFen, nextFen);
  if (!t) return null;
  if (t.backwards) {
    // Stepping back: a plain move/capture sound, never check or game-over fanfare.
    if (t.move.captured) return "capture";
    if (t.move.flags.includes("k") || t.move.flags.includes("q")) return "castle";
    return "move-self";
  }
  return soundForMove(t.move, byUser);
}
