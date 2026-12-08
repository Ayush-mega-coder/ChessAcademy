import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { isPremovePromotion, premoveTargets } from "@/lib/chess/premove";
import { START_FEN } from "@/lib/chess/moves";

const targets = (fen: string, sq: "e7" | "e8" | "g8" | "a8" | "a2" | "b2") => premoveTargets(new Chess(fen), sq).sort();

describe("premove targets", () => {
  const start = START_FEN; // White to move: Black is premoving
  it("pawns can step, double-step and capture either way", () => {
    expect(targets(start, "e7")).toEqual(["d6", "e5", "e6", "f6"]);
  });
  it("ignores blockers and allows recapturing on own pieces", () => {
    expect(targets(start, "g8")).toEqual(["e7", "f6", "h6"]);
    expect(targets(start, "a8")).toHaveLength(14);
  });
  it("offers castling only with castling rights", () => {
    expect(targets(start, "e8")).toEqual(expect.arrayContaining(["g8", "c8"]));
    expect(targets(START_FEN.replace("KQkq", "KQ"), "e8")).not.toContain("g8");
  });
  it("knows promotions and stays on the board", () => {
    const g = new Chess("4k3/8/8/8/8/8/p7/4K3 w - - 0 1");
    expect(premoveTargets(g, "a2").sort()).toEqual(["a1", "b1"]);
    expect(isPremovePromotion(g, "a2", "a1")).toBe(true);
  });
});
