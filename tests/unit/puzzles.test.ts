import { describe, expect, it } from "vitest";
import { getPuzzle } from "@/data/puzzles";
import { judgeMove, solutionSan, solverColor } from "@/lib/puzzles/engine";
import { expectedScore, updateRating, MIN_RATING } from "@/lib/puzzles/rating";
import { DAILY_BANK, dailyPuzzle, dailyPuzzleIndex } from "@/lib/puzzles/daily";
import { addDays } from "@/lib/progress/dates";

describe("puzzle engine", () => {
  it("accepts the correct first move and flags completion on the last", () => {
    const p = getPuzzle("p001")!;
    const v = judgeMove(p, 0, { from: "d1", to: "d8" });
    expect(v).toMatchObject({ kind: "correct", complete: true, alternativeMate: false });
  });

  it("rejects a legal but wrong move", () => {
    const p = getPuzzle("p001")!;
    expect(judgeMove(p, 0, { from: "d1", to: "d7" }).kind).toBe("incorrect");
  });

  it("rejects an illegal move with a null move", () => {
    const p = getPuzzle("p001")!;
    expect(judgeMove(p, 0, { from: "d1", to: "h5" })).toEqual({ kind: "incorrect", move: null });
  });

  it("walks a multi-move solution", () => {
    const p = getPuzzle("p015")!; // Qg8+ Rxg8 Nf7#
    expect(judgeMove(p, 0, { from: "d5", to: "g8" })).toMatchObject({ kind: "correct", complete: false });
    expect(judgeMove(p, 2, { from: "h6", to: "f7" })).toMatchObject({ kind: "correct", complete: true });
  });

  it("accepts an alternative checkmate on the final move", () => {
    const p19 = getPuzzle("p019")!; // b8=Q# expected, b8=R# is also mate
    expect(judgeMove(p19, 0, { from: "b7", to: "b8", promotion: "r" })).toMatchObject({ kind: "correct", alternativeMate: true });
  });

  it("requires the right promotion piece when it isn't mate", () => {
    const p19 = getPuzzle("p019")!;
    expect(judgeMove(p19, 0, { from: "b7", to: "b8", promotion: "n" }).kind).toBe("incorrect");
  });

  it("supports black-to-move puzzles", () => {
    const p = getPuzzle("p007")!;
    expect(solverColor(p)).toBe("b");
    expect(solutionSan(p)).toEqual(["Qh4#"]);
  });
});

describe("rating", () => {
  it("expected score is 0.5 for equal ratings", () => {
    expect(expectedScore(1200, 1200)).toBeCloseTo(0.5);
  });
  it("gains more for beating a harder puzzle", () => {
    const easy = updateRating(1200, 800, 1) - 1200;
    const hard = updateRating(1200, 1600, 1) - 1200;
    expect(hard).toBeGreaterThan(easy);
    expect(updateRating(1200, 1200, 1)).toBe(1216);
    expect(updateRating(1200, 1200, 0)).toBe(1184);
  });
  it("never drops below the floor", () => {
    expect(updateRating(MIN_RATING, 2500, 0)).toBe(MIN_RATING);
  });
});

describe("daily puzzle", () => {
  it("is deterministic per date", () => {
    expect(dailyPuzzle("2026-12-04").id).toBe(dailyPuzzle("2026-12-04").id);
  });
  it("cycles through every puzzle before repeating", () => {
    const seen = new Set<number>();
    for (let i = 0; i < DAILY_BANK.length; i++) seen.add(dailyPuzzleIndex(addDays("2026-01-01", i), DAILY_BANK.length));
    expect(seen.size).toBe(DAILY_BANK.length);
  });
  it("is never a beginner puzzle", () => {
    expect(Math.min(...DAILY_BANK.map((p) => p.rating))).toBeGreaterThanOrEqual(1400);
  });
  it("changes from one day to the next", () => {
    expect(dailyPuzzle("2026-12-04").id).not.toBe(dailyPuzzle("2026-12-05").id);
  });
});
