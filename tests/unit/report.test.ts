import { describe, expect, it } from "vitest";
import type { MoveClass } from "@/lib/analysis/classify";
import { baseTimeOf, clocksFromPgn, gameId, playerColor, resultFor, summariseGame, type PlayerGame, type PlayerMove } from "@/lib/report/games";
import { buildInsights, lowTimeLimit, openingFamily, recordOf } from "@/lib/report/insights";
import { buildReview } from "@/lib/analysis/review";
import { EMPTY_BOOK } from "@/lib/analysis/book";
import { parseGame } from "@/lib/analysis/pgn";
import type { PositionAnalysis } from "@/lib/analysis/classify";

const counts = (over: Partial<Record<MoveClass, number>> = {}): Record<MoveClass, number> => ({
  brilliant: 0, great: 0, best: 0, excellent: 0, good: 0, book: 0, forced: 0, inaccuracy: 0, mistake: 0, miss: 0, blunder: 0, ...over,
});

const mv = (over: Partial<PlayerMove> = {}): PlayerMove => ({
  ply: 20, san: "Nf3", cls: "good", loss: 1, accuracyLoss: 1, phase: "middlegame", winBefore: 50, winAfter: 49, clock: null, ...over,
});

function game(over: Partial<PlayerGame> = {}): PlayerGame {
  return {
    id: Math.random().toString(36),
    date: null,
    speed: "blitz",
    baseTime: 180,
    color: "w",
    result: "win",
    opponent: "opp",
    myRating: 1200,
    oppRating: 1200,
    opening: "Italian Game: Giuoco Piano",
    accuracy: 80,
    phases: { opening: 85, middlegame: 75, endgame: null },
    counts: counts(),
    maxWin: 70,
    minWin: 40,
    moves: Array.from({ length: 10 }, (_, i) => mv({ ply: i * 2 })),
    startFen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    sans: [],
    headers: {},
    depth: 10,
    ...over,
  };
}

describe("game helpers", () => {
  it("reads clocks in move order and rejects mismatches", () => {
    const pgn = "1. e4 {[%clk 0:03:00]} e5 {[%clk 0:02:59.5]} 2. Nf3 {[%clk 0:02:58]} *";
    expect(clocksFromPgn(pgn, 3)).toEqual([180, 179.5, 178]);
    expect(clocksFromPgn(pgn, 4)).toBeNull();
  });

  it("parses time controls", () => {
    expect(baseTimeOf("600+5")).toBe(600);
    expect(baseTimeOf("180")).toBe(180);
    expect(baseTimeOf("1/86400")).toBeNull();
    expect(baseTimeOf(undefined)).toBeNull();
  });

  it("finds the player's colour and result", () => {
    expect(playerColor({ White: "Magnus", Black: "Hikaru" }, "magnus")).toBe("w");
    expect(playerColor({ White: "Magnus", Black: "Hikaru" }, " HIKARU ")).toBe("b");
    expect(playerColor({ White: "Magnus", Black: "Hikaru" }, "someone")).toBeNull();
    expect(resultFor("1-0", "b")).toBe("loss");
    expect(resultFor("1/2-1/2", "w")).toBe("draw");
    expect(resultFor("*", "w")).toBeNull();
  });

  it("gives the same game the same id", () => {
    const a = gameId("fen", ["e4", "e5"], { Date: "2026.12.01" });
    expect(gameId("fen", ["e4", "e5"], { Date: "2026.12.01" })).toBe(a);
    expect(gameId("fen", ["e4", "c5"], { Date: "2026.12.01" })).not.toBe(a);
  });

  it("summarises one side of a reviewed game", () => {
    const pgn = '[White "me"]\n[Black "you"]\n[Result "0-1"]\n[TimeControl "60"]\n\n1. f3 {[%clk 0:00:59]} e5 {[%clk 0:00:59]} 2. g4 {[%clk 0:00:05]} Qh4# {[%clk 0:00:58]} 0-1';
    const parsed = parseGame(pgn);
    const cp = (v: number): PositionAnalysis => ({ score: { cp: v }, lines: [], best: null, depth: 10 });
    const positions: PositionAnalysis[] = [
      cp(20),
      { score: { cp: -40 }, lines: [{ uci: "e7e5", pv: ["e7e5"], score: { cp: -40 } }], best: "e7e5", depth: 10 },
      { score: { cp: -40 }, lines: [{ uci: "d2d4", pv: ["d2d4"], score: { cp: -40 } }], best: "d2d4", depth: 10 },
      { score: { mate: 1, winner: "b" }, lines: [{ uci: "d8h4", pv: ["d8h4"], score: { mate: 1, winner: "b" } }], best: "d8h4", depth: 10 },
      { score: { mate: 0, winner: "b" }, lines: [], best: null, depth: 99 },
    ];
    const review = buildReview(parsed.startFen, parsed.sans, positions, EMPTY_BOOK);
    const g = summariseGame(parsed, review, "w", { pgn })!;
    expect(g.result).toBe("loss");
    expect(g.baseTime).toBe(60);
    expect(g.moves.map((m) => m.san)).toEqual(["f3", "g4"]);
    const g4 = g.moves[1];
    expect(g4.cls).toBe("blunder");
    expect(g4.clock).toBe(5);
    expect(g4.fenBefore).toBeTruthy();
    expect(g4.bestSan).toBe("d4");
    expect(g.moves[0].fenBefore).toBeUndefined();
  });
});

describe("insights", () => {
  it("counts results", () => {
    expect(recordOf([game({ result: "win" }), game({ result: "draw" }), game({ result: "loss" }), game({ result: "loss" })])).toEqual({
      games: 4, wins: 1, draws: 1, losses: 2, score: 38,
    });
  });

  it("groups opening families and sets a time-trouble limit", () => {
    expect(openingFamily("Sicilian Defense: Najdorf Variation")).toBe("Sicilian Defense");
    expect(openingFamily(null)).toBe("Unknown opening");
    expect(lowTimeLimit(60)).toBe(10);
    expect(lowTimeLimit(180)).toBe(18);
    expect(lowTimeLimit(900)).toBe(30);
  });

  it("finds a blundering player who loses time scrambles and gives tips", () => {
    const blunderMove = (ply: number, clock: number) =>
      mv({ ply, cls: "blunder", loss: 40, winBefore: 80, winAfter: 40, clock, fenBefore: "8/8/8/8/8/8/8/K6k w - - 0 1", bestSan: "Kb1", bestUci: "a1b1" });
    const games = Array.from({ length: 6 }, (_, i) =>
      game({
        color: i % 2 ? "b" : "w",
        result: "loss",
        maxWin: 90,
        counts: counts({ blunder: 3 }),
        moves: [...Array.from({ length: 10 }, (_, j) => mv({ ply: j * 2, clock: 120 })), blunderMove(40, 5), blunderMove(42, 4), blunderMove(44, 3)],
      }),
    );
    const ins = buildInsights(games);
    expect(ins.games).toBe(6);
    expect(ins.perGame.blunders).toBe(3);
    const skill = (k: string) => ins.skills.find((s) => s.key === k)!.score;
    expect(skill("tactics")).toBe(25);
    expect(skill("conversion")).toBe(0);
    expect(skill("time")).toBe(0);
    expect(ins.weaknesses.length).toBeGreaterThan(0);
    expect(ins.tips.length).toBeGreaterThan(1);
    expect(ins.tips.at(-1)!.href).toBe("/board");
    expect(ins.keyMistakes).toHaveLength(8);
    expect(ins.time).toMatchObject({ gamesWithClocks: 6, gamesInTimeTrouble: 6, errors: 18, errorsInTimeTrouble: 18 });
  });

  it("names a strong and a weak opening", () => {
    const games = [
      ...Array.from({ length: 3 }, () => game({ color: "w", result: "win", opening: "Italian Game: Two Knights" })),
      ...Array.from({ length: 3 }, () => game({ color: "b", result: "loss", opening: "Sicilian Defense: Dragon Variation" })),
    ];
    const ins = buildInsights(games);
    expect(ins.openings.map((o) => o.name).sort()).toEqual(["Italian Game", "Sicilian Defense"]);
    expect(ins.strengths.some((s) => s.title === "Italian Game as White")).toBe(true);
    expect(ins.weaknesses.some((s) => s.title === "Sicilian Defense as Black")).toBe(true);
    expect(ins.tips.some((t) => t.title === "Fix your Sicilian Defense")).toBe(true);
  });

  it("handles no games", () => {
    const ins = buildInsights([]);
    expect(ins.accuracy).toBeNull();
    expect(ins.tips).toEqual([]);
  });
});
