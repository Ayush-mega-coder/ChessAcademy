import type { Chess, Square } from "chess.js";

const KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const DIAGONAL = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const STRAIGHT = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/**
 * Squares a piece could be premoved to. The opponent still has to move, so blockers and checks are
 * ignored, and squares held by your own pieces count too (to recapture). The move is checked for
 * real when it is played.
 */
export function premoveTargets(game: Chess, from: Square): Square[] {
  const piece = game.get(from);
  if (!piece) return [];
  const file = from.charCodeAt(0) - 97;
  const rank = Number(from[1]) - 1;
  const out: Square[] = [];
  const add = (f: number, r: number) => {
    if (f < 0 || f > 7 || r < 0 || r > 7) return false;
    out.push(`${String.fromCharCode(97 + f)}${r + 1}` as Square);
    return true;
  };
  const slide = (dirs: number[][], max = 7) => {
    for (const [df, dr] of dirs) for (let i = 1; i <= max && add(file + df * i, rank + dr * i); i++);
  };
  switch (piece.type) {
    case "p": {
      const up = piece.color === "w" ? 1 : -1;
      add(file, rank + up);
      if (rank === (piece.color === "w" ? 1 : 6)) add(file, rank + 2 * up);
      add(file - 1, rank + up);
      add(file + 1, rank + up);
      break;
    }
    case "n":
      slide(KNIGHT, 1);
      break;
    case "b":
      slide(DIAGONAL);
      break;
    case "r":
      slide(STRAIGHT);
      break;
    case "q":
      slide([...DIAGONAL, ...STRAIGHT]);
      break;
    case "k": {
      slide([...DIAGONAL, ...STRAIGHT], 1);
      const rights = game.getCastlingRights(piece.color);
      if (rights.k) add(file + 2, rank);
      if (rights.q) add(file - 2, rank);
      break;
    }
  }
  return out;
}

/** True when premoving this pawn would promote it. */
export function isPremovePromotion(game: Chess, from: Square, to: Square): boolean {
  return game.get(from)?.type === "p" && (to[1] === "8" || to[1] === "1");
}
