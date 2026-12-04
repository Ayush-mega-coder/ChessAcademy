import { Chess, type Move } from "chess.js";
import type { Puzzle } from "@/data/puzzles";
import { playNotation, toUci, validateLine, type MoveInput } from "@/lib/chess/moves";

export type Verdict =
  | { kind: "correct"; move: Move; complete: boolean; alternativeMate: boolean }
  | { kind: "incorrect"; move: Move | null };

export function solverColor(puzzle: Puzzle): "w" | "b" {
  return puzzle.fen.split(" ")[1] === "b" ? "b" : "w";
}

/** Solution converted to SAN (throws if the puzzle data is broken). */
export function solutionSan(puzzle: Puzzle): string[] {
  const result = validateLine(puzzle.fen, puzzle.solution);
  if (!result.ok) throw new Error(`Puzzle ${puzzle.id}: ${result.error}`);
  return result.sans;
}

/** Plays the first `ply` solution moves from the puzzle start. */
export function positionAt(puzzle: Puzzle, ply: number): Chess {
  const game = new Chess(puzzle.fen);
  for (let i = 0; i < ply; i++) {
    if (!playNotation(game, puzzle.solution[i])) throw new Error(`Puzzle ${puzzle.id}: illegal move at ply ${i}`);
  }
  return game;
}

/** The expected move at `ply` as a verbose chess.js move. */
export function expectedMove(puzzle: Puzzle, ply: number): Move {
  const game = positionAt(puzzle, ply);
  const move = playNotation(game, puzzle.solution[ply]);
  if (!move) throw new Error(`Puzzle ${puzzle.id}: illegal move at ply ${ply}`);
  return move;
}

/**
 * Judges the solver's move at `ply` (which must be a solver ply).
 * Any checkmate is accepted on the final move, so alternative mates are never marked wrong.
 */
export function judgeMove(puzzle: Puzzle, ply: number, input: MoveInput): Verdict {
  const game = positionAt(puzzle, ply);
  let played: Move | null;
  try {
    played = game.move(input);
  } catch {
    played = null;
  }
  if (!played) return { kind: "incorrect", move: null };

  const expected = expectedMove(puzzle, ply);
  const isLast = ply === puzzle.solution.length - 1;
  if (toUci(played) === toUci(expected)) {
    return { kind: "correct", move: played, complete: isLast, alternativeMate: false };
  }
  if (isLast && expected.san.endsWith("#") && game.isCheckmate()) {
    return { kind: "correct", move: played, complete: true, alternativeMate: true };
  }
  return { kind: "incorrect", move: played };
}
