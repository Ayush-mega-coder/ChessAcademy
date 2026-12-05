import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { ENDGAMES } from "@/data/endgames";
import { judgeDrill } from "@/lib/endgames/judge";

describe("endgame drills", () => {
  it("have unique ids", () => {
    expect(new Set(ENDGAMES.map((e) => e.id)).size).toBe(ENDGAMES.length);
  });

  for (const e of ENDGAMES) {
    it(`${e.id}: legal start position that is still in play`, () => {
      const g = new Chess(e.fen);
      expect(g.isGameOver()).toBe(false);
      expect(judgeDrill(e, []).state).toBe("playing");
      expect(e.tips.length).toBeGreaterThan(0);
      if (e.goal === "draw") expect(e.holdMoves).toBeGreaterThan(0);
    });
  }
});

describe("judgeDrill", () => {
  const byId = (id: string) => ENDGAMES.find((e) => e.id === id)!;

  it("detects a checkmate win", () => {
    // Two-rook ladder: Ra6+ Kc5 (any) … use a direct mate from a fixed line.
    const drill = { ...byId("queen-mate"), fen: "7k/8/6K1/8/8/8/8/3Q4 w - - 0 1" };
    expect(judgeDrill(drill, ["Qd8#"]).state).toBe("success");
  });

  it("fails on stalemate", () => {
    const drill = { ...byId("queen-mate"), fen: "7k/8/5K2/8/8/8/8/6Q1 w - - 0 1" };
    const v = judgeDrill(drill, ["Qg6"]);
    expect(v.state).toBe("fail");
    expect(v.state !== "playing" && v.message).toMatch(/Stalemate/);
  });

  it("fails when the move limit runs out", () => {
    const drill = { ...byId("queen-mate"), moveLimit: 1 };
    expect(judgeDrill(drill, ["Qd4+", "Ke6"]).state).toBe("fail");
  });

  it("succeeds when a safe queen is made", () => {
    const drill = byId("square-rule");
    const v = judgeDrill(drill, ["g4", "Kb5", "g5", "Kc6", "g6", "Kd7", "g7", "Ke7", "g8=Q"]);
    expect(v.state).toBe("success");
  });

  it("counts a held draw", () => {
    const drill = { ...byId("corner-draw"), holdMoves: 2 };
    expect(judgeDrill(drill, ["Kg8", "Kh6", "Kh8"]).state).toBe("success");
  });

  it("wins material for bareKing goals", () => {
    const drill = { ...byId("queen-vs-pawn"), fen: "K7/8/8/8/8/8/3pk3/3Q4 w - - 0 1" };
    expect(judgeDrill(drill, ["Qxd2+"]).state).toBe("success");
  });
});
