import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { FAMOUS_GAMES } from "@/data/games";
import { START_FEN, validateLine } from "@/lib/chess/moves";

describe("famous games", () => {
  it("have unique slugs", () => {
    expect(new Set(FAMOUS_GAMES.map((g) => g.slug)).size).toBe(FAMOUS_GAMES.length);
  });

  for (const g of FAMOUS_GAMES) {
    it(`${g.title}: every move is legal`, () => {
      const r = validateLine(START_FEN, g.moves.map((m) => m.san));
      expect(r.error).toBeUndefined();
      expect(r.ok).toBe(true);
      const game = new Chess(r.finalFen);
      // Games that end with "#" really are checkmate.
      if (g.moves.at(-1)!.san.includes("#")) expect(game.isCheckmate()).toBe(true);
      for (const h of g.highlights) expect(h.ply).toBeLessThan(g.moves.length);
    });
  }
});
