import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { PUZZLES } from "@/data/puzzles";
import { OPENINGS, lessonIsPracticable } from "@/data/openings";
import { validateLine, START_FEN } from "@/lib/chess/moves";
import { solverColor } from "@/lib/puzzles/engine";

describe("puzzle bank", () => {
  it("has unique ids", () => {
    expect(new Set(PUZZLES.map((p) => p.id)).size).toBe(PUZZLES.length);
  });

  for (const p of PUZZLES) {
    describe(`${p.id} ${p.title}`, () => {
      it("has a valid FEN", () => {
        expect(() => new Chess(p.fen)).not.toThrow();
      });

      it("has a legal solution ending with a solver move", () => {
        const r = validateLine(p.fen, p.solution);
        expect(r.error).toBeUndefined();
        expect(r.ok).toBe(true);
        expect(p.solution.length % 2).toBe(1);
      });

      it("does not start with the opponent in check (illegal position)", () => {
        const g = new Chess(p.fen);
        // flip side to move: the non-moving side must not be in check
        const parts = p.fen.split(" ");
        parts[1] = parts[1] === "w" ? "b" : "w";
        parts[3] = "-";
        const flipped = new Chess(parts.join(" "), { skipValidation: true });
        expect(flipped.inCheck()).toBe(false);
        expect(g.isGameOver()).toBe(false);
      });

      it("ends in checkmate when the theme says mate", () => {
        const r = validateLine(p.fen, p.solution);
        const g = new Chess(r.finalFen);
        if (p.themes.some((t) => t.startsWith("Mate in"))) {
          expect(g.isCheckmate()).toBe(true);
          const n = Number(p.themes.find((t) => t.startsWith("Mate in"))!.split(" ")[2]);
          expect(Math.ceil(p.solution.length / 2)).toBe(n);
        }
      });

      it("goal text names the side to move", () => {
        expect(p.goal.startsWith(solverColor(p) === "w" ? "White" : "Black")).toBe(true);
      });
    });
  }
});

describe("opening courses", () => {
  it("includes the core openings first, then the extra courses", () => {
    expect(OPENINGS.map((o) => o.slug)).toEqual([
      "caro-kann",
      "sicilian",
      "french",
      "italian",
      "queens-gambit",
      "london",
      "ruy-lopez",
      "scandinavian",
      "kings-indian",
      "english",
      "slav",
      "scotch",
      "vienna",
      "petrov",
      "nimzo-indian",
      "kings-gambit",
      "four-knights",
      "dutch",
      "pirc",
      "catalan",
      "grunfeld",
      "alekhine",
    ]);
  });

  it("Caro-Kann is the full course", () => {
    const ck = OPENINGS[0];
    expect(ck.status).toBe("full");
    expect(ck.lessons.length).toBeGreaterThanOrEqual(8);
    expect(ck.lessons.some((l) => l.kind === "mistake")).toBe(true);
  });

  for (const o of OPENINGS) {
    describe(o.name, () => {
      it("has unique lesson ids", () => {
        expect(new Set(o.lessons.map((l) => l.id)).size).toBe(o.lessons.length);
      });

      it("signature moves are legal", () => {
        const sig = o.signature.replace(/\d+\./g, " ").trim().split(/\s+/);
        expect(validateLine(START_FEN, sig).error).toBeUndefined();
      });

      for (const lesson of o.lessons) {
        it(`lesson "${lesson.title}" is a legal line`, () => {
          const r = validateLine(START_FEN, lesson.moves.map((m) => m.san));
          expect(r.error).toBeUndefined();
          expect(r.ok).toBe(true);
          // The SAN written in the data must match chess.js's canonical SAN (ignoring !/? glyphs)
          const written = lesson.moves.map((m) => m.san.replace(/[?!]+$/, ""));
          expect(written).toEqual(r.sans);
        });

        if (lessonIsPracticable(lesson)) {
          it(`practice lesson "${lesson.title}" has a learner move`, () => {
            const learnerParity = o.side === "white" ? 0 : 1;
            expect(lesson.moves.some((_, i) => i % 2 === learnerParity)).toBe(true);
          });
        }
      }
    });
  }
});
