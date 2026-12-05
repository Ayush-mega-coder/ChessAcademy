import { describe, expect, it } from "vitest";
import { mergeProgress } from "@/lib/progress/merge";
import { applyGameResult, applyPuzzleResult, applyRushResult } from "@/lib/progress/reducers";
import { createDefaultProgress } from "@/lib/progress/types";
import { validateUsername } from "@/lib/account/supabase";

const day = "2026-12-05";
const puzzle = (id: string, clean = true) => ({ puzzleId: id, puzzleRating: 1200, solved: true, clean, hintUsed: false, isDaily: false, date: day });

describe("mergeProgress", () => {
  it("returns the account copy when this browser is empty", () => {
    const cloud = applyPuzzleResult(createDefaultProgress(), puzzle("p001")).data;
    expect(mergeProgress(cloud, createDefaultProgress())).toEqual(mergeProgress(cloud, cloud));
    expect(mergeProgress(cloud, createDefaultProgress()).puzzles.p001.solved).toBe(true);
  });

  it("brings guest progress into a new account", () => {
    let local = applyPuzzleResult(createDefaultProgress(), puzzle("p001")).data;
    local = applyRushResult(local, { mode: "3min", score: 9, date: day }).data;
    const merged = mergeProgress({}, local);
    expect(merged.puzzles.p001).toBeDefined();
    expect(merged.rush.best["3min"]).toBe(9);
    expect(merged.puzzleRating).toBe(local.puzzleRating);
  });

  it("is idempotent — merging the same data twice does not double-count", () => {
    let d = applyPuzzleResult(createDefaultProgress(), puzzle("p001")).data;
    d = applyGameResult(d, { result: "win", level: "easy", color: "w", moves: 20, date: day }).data;
    const once = mergeProgress(d, d);
    const twice = mergeProgress(once, d);
    expect(twice.stats).toEqual(d.stats);
    expect(twice.games).toHaveLength(1);
    expect(twice.puzzles.p001.attempts).toBe(1);
  });

  it("combines different puzzles and keeps the best scores from both", () => {
    const cloud = applyRushResult(applyPuzzleResult(createDefaultProgress(), puzzle("p001")).data, { mode: "3min", score: 12, date: day }).data;
    const local = applyRushResult(applyPuzzleResult(createDefaultProgress(), puzzle("p002")).data, { mode: "3min", score: 7, date: day }).data;
    const m = mergeProgress(cloud, local);
    expect(Object.keys(m.puzzles).sort()).toEqual(["p001", "p002"]);
    expect(m.rush.best["3min"]).toBe(12);
    expect(m.rush.runs).toHaveLength(2);
  });

  it("survives junk from the database", () => {
    expect(mergeProgress(null, "nope").puzzleRating).toBe(1200);
  });
});

describe("validateUsername", () => {
  it.each(["magnus", "a_b_c", "player123"])("accepts %s", (u) => expect(validateUsername(u)).toBeNull());
  it.each(["ab", "Has Caps", "with-dash", "x".repeat(21), "émile"])("rejects %s", (u) => expect(validateUsername(u)).not.toBeNull());
});
