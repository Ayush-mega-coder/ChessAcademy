import { Chess } from "chess.js";
import type { EndgameDrill } from "@/data/endgames";
import { getStatus } from "@/lib/chess/moves";

export type DrillVerdict = { state: "playing"; message?: string } | { state: "success" | "fail"; message: string };

function hasOnlyKing(game: Chess, color: "w" | "b"): boolean {
  return game
    .board()
    .flat()
    .every((sq) => !sq || sq.color !== color || sq.type === "k");
}

function count(game: Chess, color: "w" | "b", type: string): number {
  return game
    .board()
    .flat()
    .filter((sq) => sq && sq.color === color && sq.type === type).length;
}

/** Judges an endgame drill after the moves played so far (pure; used by the UI and tests). */
export function judgeDrill(drill: EndgameDrill, sans: string[]): DrillVerdict {
  const game = new Chess(drill.fen);
  const user = game.turn();
  const opp = user === "w" ? "b" : "w";
  for (const san of sans) game.move(san);
  const history = game.history({ verbose: true });
  const userMoves = history.filter((m) => m.color === user).length;
  const last = history.at(-1);
  const status = getStatus(game);
  const drawn = status.kind === "stalemate" || status.kind === "draw";

  if (status.kind === "checkmate") {
    return status.winner === user
      ? { state: "success", message: "Checkmate! Drill complete." }
      : { state: "fail", message: "You were checkmated." };
  }

  switch (drill.goal) {
    case "mate":
      if (drawn) return { state: "fail", message: status.kind === "stalemate" ? "Stalemate! Always leave the king a square until the mating move." : "The game is drawn." };
      if (count(game, user, "q") + count(game, user, "r") + count(game, user, "b") === 0) return { state: "fail", message: "You lost your mating material." };
      if (drill.moveLimit && userMoves >= drill.moveLimit && game.turn() === user) {
        return { state: "fail", message: `Out of moves — you had ${drill.moveLimit}. Try a tighter plan.` };
      }
      return { state: "playing" };

    case "promote": {
      if (last && last.color === user && last.promotion === "q") {
        const canCapture = game.moves({ verbose: true }).some((m) => m.to === last.to);
        if (!canCapture) return { state: "success", message: "New queen, and it's safe. Drill complete!" };
      }
      if (drawn) return { state: "fail", message: "The game is drawn." };
      if (count(game, user, "p") === 0 && count(game, user, "q") === count(new Chess(drill.fen), user, "q")) {
        return { state: "fail", message: "Your pawn is gone." };
      }
      return { state: "playing" };
    }

    case "bareKing":
      if (hasOnlyKing(game, opp)) return { state: "success", message: "Only the king is left — the rest is a basic mate. Drill complete!" };
      if (drawn) return { state: "fail", message: "The game is drawn." };
      if (count(game, opp, "q") > 0) return { state: "fail", message: "The pawn promoted." };
      if (drill.moveLimit && userMoves >= drill.moveLimit && game.turn() === user) {
        return { state: "fail", message: `Out of moves — you had ${drill.moveLimit}.` };
      }
      return { state: "playing" };

    case "draw":
      if (drawn) return { state: "success", message: "Draw secured. Drill complete!" };
      if (last && last.color === opp && last.promotion) return { state: "fail", message: "The pawn promoted." };
      if (drill.holdMoves && userMoves >= drill.holdMoves && game.turn() === opp) {
        return { state: "success", message: `You held for ${drill.holdMoves} moves. Drill complete!` };
      }
      return { state: "playing" };
  }
}
