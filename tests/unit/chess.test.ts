import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { parseAnnotatedLine } from "@/lib/chess/annotated";
import { formatMoveList, getStatus, isUci, playNotation, resolveMove, validateLine, START_FEN, checkedKingSquare } from "@/lib/chess/moves";
import { signatureFen } from "@/lib/chess/openingFen";

describe("move notation", () => {
  it("accepts SAN and UCI", () => {
    const g = new Chess();
    expect(playNotation(g, "e4")?.san).toBe("e4");
    expect(playNotation(g, "e7e5")?.san).toBe("e5");
    expect(playNotation(g, "Nf3")?.from).toBe("g1");
  });

  it("returns null for illegal or garbage moves without mutating", () => {
    const g = new Chess();
    expect(playNotation(g, "e5")).toBeNull();
    expect(playNotation(g, "e2e5")).toBeNull();
    expect(playNotation(g, "hello")).toBeNull();
    expect(g.fen()).toBe(START_FEN);
  });

  it("handles promotion in both notations", () => {
    const fen = "8/1P4k1/8/8/8/8/6K1/8 w - - 0 1";
    expect(resolveMove(fen, "b7b8n")?.san).toBe("b8=N");
    expect(resolveMove(fen, "b8=Q")?.promotion).toBe("q");
  });

  it("detects UCI strings", () => {
    expect(isUci("e2e4")).toBe(true);
    expect(isUci("e7e8q")).toBe(true);
    expect(isUci("Nf3")).toBe(false);
  });

  it("reports the first illegal ply", () => {
    const r = validateLine(START_FEN, ["e4", "e5", "Ke3"]);
    expect(r.ok).toBe(false);
    expect(r.failedAt).toBe(2);
    expect(r.sans).toEqual(["e4", "e5"]);
  });

  it("rejects invalid FENs", () => {
    expect(validateLine("not a fen", ["e4"]).ok).toBe(false);
  });
});

describe("game status", () => {
  it("detects checkmate and the checked king", () => {
    const g = new Chess();
    ["f3", "e5", "g4", "Qh4#"].forEach((m) => g.move(m));
    expect(getStatus(g)).toEqual({ kind: "checkmate", winner: "b" });
    expect(checkedKingSquare(g)).toBe("e1");
  });

  it("detects stalemate", () => {
    const g = new Chess("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1");
    expect(getStatus(g).kind).toBe("stalemate");
  });

  it("detects check", () => {
    const g = new Chess("4k3/8/8/8/8/8/8/4RK2 b - - 0 1");
    expect(getStatus(g)).toEqual({ kind: "check", turn: "b" });
  });
});

describe("formatting and parsing", () => {
  it("formats move lists from any start", () => {
    expect(formatMoveList(["e4", "c6", "d4"])).toBe("1. e4 c6 2. d4");
    expect(formatMoveList(["Qxg2", "Rf1"], "8/8/8/8/8/8/8/K6k b - - 0 5")).toBe("5... Qxg2 6. Rf1");
  });

  it("parses annotated lines with comments and glyphs", () => {
    const moves = parseAnnotatedLine("1. e4 {Centre.} c6 2.d4 d5?! {Hmm} {more}");
    expect(moves.map((m) => m.san)).toEqual(["e4", "c6", "d4", "d5?!"]);
    expect(moves[0].comment).toBe("Centre.");
    expect(moves[3].comment).toBe("Hmm more");
  });

  it("throws on a comment before any move", () => {
    expect(() => parseAnnotatedLine("{oops} e4")).toThrow();
  });

  it("computes the opening signature position", () => {
    expect(signatureFen({ signature: "1.e4 c6" })).toBe("rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2");
  });
});
