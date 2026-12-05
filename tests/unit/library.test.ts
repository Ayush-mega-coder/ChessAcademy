import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { Chess, type Square } from "chess.js";
import { THEMES, THEME_BY_KEY, themeKey } from "@/lib/puzzles/themes";
import { THEME_COUNTS, RUSH_COUNT } from "@/data/library";
import { toPuzzle, type LibraryPuzzle } from "@/lib/puzzles/library";
import { judgeMove, solutionSan, solverColor } from "@/lib/puzzles/engine";
import { PUZZLES } from "@/data/puzzles";

const DIR = join(__dirname, "../../public/puzzle-data");
const read = (file: string) => JSON.parse(readFileSync(join(DIR, file), "utf8")) as LibraryPuzzle[];

describe("theme metadata", () => {
  it("has unique keys", () => {
    expect(new Set(THEMES.map((t) => t.key)).size).toBe(THEMES.length);
  });

  it("has a puzzle file and a count for every theme", () => {
    const files = readdirSync(join(DIR, "themes"));
    for (const t of THEMES) {
      expect(files).toContain(`${t.key}.json`);
      expect(THEME_COUNTS[t.key]).toBeGreaterThanOrEqual(40);
    }
  });

  it("maps hand-written puzzle labels to known keys", () => {
    for (const p of PUZZLES) for (const label of p.themes) {
      const key = themeKey(label);
      if (key) expect(THEME_BY_KEY[key]).toBeDefined();
    }
  });
});

describe("library puzzles", () => {
  const all = [...THEMES.flatMap((t) => read(`themes/${t.key}.json`)), ...read("rush.json")];

  it("rush pool is sorted by rating and matches the count", () => {
    const rush = read("rush.json");
    expect(rush.length).toBe(RUSH_COUNT);
    for (let i = 1; i < rush.length; i++) expect(rush[i].r).toBeGreaterThanOrEqual(rush[i - 1].r);
  });

  it("every puzzle is legal and solvable", () => {
    for (const lp of all) {
      const puzzle = toPuzzle(lp);
      expect(() => solutionSan(puzzle), lp.i).not.toThrow();
      expect(puzzle.solution.length % 2, lp.i).toBe(1);
      // The highlighted last move is the opponent's.
      const g = new Chess(puzzle.fen);
      expect(g.turn()).toBe(solverColor(puzzle));
      expect(puzzle.lastMove?.to).toBeTruthy();
    }
  });

  it("accepts the stored first move", () => {
    for (const lp of all.slice(0, 300)) {
      const puzzle = toPuzzle(lp);
      const first = puzzle.solution[0];
      const verdict = judgeMove(puzzle, 0, { from: first.slice(0, 2) as Square, to: first.slice(2, 4) as Square, promotion: first[4] as "q" | undefined });
      expect(verdict.kind, lp.i).toBe("correct");
    }
  });

  it("writes a goal that names the side to move", () => {
    const p = toPuzzle(all[0]);
    expect(p.goal).toMatch(/^(White|Black) to move/);
    expect(p.id).toBe(`li-${all[0].i}`);
  });
});
