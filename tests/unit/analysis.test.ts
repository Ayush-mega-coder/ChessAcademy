import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { Chess } from "chess.js";
import {
  classByLoss,
  classifyMove,
  engineToScore,
  formatScore,
  gameAccuracy,
  isSacrifice,
  moveAccuracy,
  phaseOf,
  winPercent,
  winSlope,
  type PositionAnalysis,
  type Score,
} from "@/lib/analysis/classify";
import { buildReview } from "@/lib/analysis/review";
import { EMPTY_BOOK, makeBook } from "@/lib/analysis/book";
import { describeGame, parseGame, splitPgn } from "@/lib/analysis/pgn";
import { START_FEN } from "@/lib/chess/moves";

const pos = (score: Score, lines: { uci: string; score: Score }[] = [], depth = 14): PositionAnalysis => ({
  score,
  lines: lines.map((l) => ({ ...l, pv: [l.uci] })),
  best: lines[0]?.uci ?? null,
  depth,
});

describe("win percentage and accuracy", () => {
  it("is 50% at equality, symmetric and monotonic", () => {
    expect(winPercent({ cp: 0 })).toBeCloseTo(50);
    expect(winPercent({ cp: 300 }) + winPercent({ cp: -300 })).toBeCloseTo(100);
    expect(winPercent({ cp: 100 })).toBeLessThan(winPercent({ cp: 200 }));
    expect(winPercent({ mate: 3, winner: "w" })).toBe(100);
    expect(winPercent({ mate: 1, winner: "b" })).toBe(0);
  });

  it("converts engine scores (side to move) to White's view", () => {
    expect(engineToScore({ score: { type: "cp", value: 50 } }, "b")).toEqual({ cp: -50 });
    expect(engineToScore({ score: { type: "mate", value: 2 } }, "b")).toEqual({ mate: 2, winner: "b" });
    expect(engineToScore({ score: { type: "mate", value: -2 } }, "b")).toEqual({ mate: 2, winner: "w" });
  });

  it("formats scores", () => {
    expect(formatScore({ cp: 134 })).toBe("+1.3");
    expect(formatScore({ cp: -40 })).toBe("-0.4");
    expect(formatScore({ mate: 3, winner: "b" })).toBe("-M3");
    expect(formatScore({ mate: 0, winner: "w" })).toBe("1-0");
  });

  it("gives perfect moves ~100 accuracy and big losses low accuracy", () => {
    expect(moveAccuracy(0)).toBeCloseTo(100);
    expect(moveAccuracy(60)).toBeLessThan(1);
    expect(gameAccuracy([0, 0])).toBeCloseTo(100);
    expect(gameAccuracy([0, 60])!).toBeLessThan(30); // a blunder costs more than a perfect move earns
    expect(gameAccuracy([90, 90])!).toBeLessThan(1);
    expect(gameAccuracy([])).toBeNull();
  });

  it("doesn't let a long game of easy moves hide its mistakes, and keeps a perfect game at 100", () => {
    const game = (n: number) => Array.from({ length: n }, (_, i) => (i % 5 === 0 ? 12 : 0));
    expect(gameAccuracy(game(60))!).toBeLessThan(gameAccuracy(game(15))!);
    expect(gameAccuracy(Array(80).fill(0))).toBeCloseTo(100);
    // A phase is scored with the length of the whole game.
    expect(gameAccuracy(game(10), 60)).toBeCloseTo(gameAccuracy(game(60))!);
  });

  it("counts an advantage for less at lower ratings", () => {
    const at = (rating?: number) => winPercent({ cp: 300 }, winSlope(rating));
    expect(at(800)).toBeLessThan(at(1800));
    expect(at(1800)).toBeLessThan(at(2400));
    expect(at(undefined)).toBe(at(1200));
  });

  it("maps lost win% to classes", () => {
    expect(classByLoss(1)).toBe("excellent");
    expect(classByLoss(4)).toBe("good");
    expect(classByLoss(8)).toBe("inaccuracy");
    expect(classByLoss(15)).toBe("mistake");
    expect(classByLoss(40)).toBe("blunder");
  });
});

describe("sacrifice detection", () => {
  it("spots the Greek gift Bxh7+", () => {
    const fen = "rnbq1rk1/pppnbppp/4p3/3pP3/3P4/3B1N2/PPP2PPP/RNBQK2R w KQ - 0 7";
    const move = new Chess(fen).move("Bxh7+");
    expect(isSacrifice(fen, move)).toBe(true);
  });

  it("does not call an even trade a sacrifice", () => {
    const fen = "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/3P1N2/PPP2PPP/RNBQKB1R w KQkq - 0 1";
    const g = new Chess("rnbqkb1r/pppppppp/5n2/6B1/3P4/8/PPP1PPPP/RN1QKBNR w KQkq - 2 3");
    const trade = g.move("Bxf6");
    expect(isSacrifice("rnbqkb1r/pppppppp/5n2/6B1/3P4/8/PPP1PPPP/RN1QKBNR w KQkq - 2 3", trade)).toBe(false);
    const quiet = new Chess(fen).move("Nc3");
    expect(isSacrifice(fen, quiet)).toBe(false);
  });

  it("counts putting the queen en prise, but not a safe queen move", () => {
    const fen = "rnbqkbnr/ppp2ppp/8/3pp3/4P3/5Q2/PPPP1PPP/RNB1KBNR w KQkq - 0 3";
    expect(isSacrifice(fen, new Chess(fen).move("Qf5"))).toBe(true); // the c8 bishop takes it
    expect(isSacrifice(fen, new Chess(fen).move("Qxf7+"))).toBe(true); // the king takes it
    expect(isSacrifice(fen, new Chess(fen).move("Qg3"))).toBe(false);
  });
});

describe("brilliant moves", () => {
  // Morphy's 16.Qb8+!! (Opera game, 1858)
  const g = new Chess();
  for (const m of "e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7".split(" ")) g.move(m);
  const fen = g.fen();
  const label = (second: Score) => {
    const move = new Chess(fen).move("Qb8+");
    const win: Score = { mate: 2, winner: "w" };
    const before = pos(win, [{ uci: "b3b8", score: win }, { uci: "b3b7", score: second }]);
    return classifyMove({ fenBefore: fen, move, before, after: pos({ mate: 1, winner: "w" }), inBook: false, legalMoves: 40 }).cls;
  };
  it("rewards a real queen sacrifice", () => expect(label({ cp: 280 })).toBe("brilliant"));
  it("but not when an ordinary move was already winning", () => expect(label({ cp: 450 })).not.toBe("brilliant"));
});

describe("not a sacrifice", () => {
  const play = (moves: string) => {
    const g = new Chess();
    const list = moves.split(" ");
    const last = list.pop()!;
    let previous = g.fen();
    for (const m of list) {
      previous = g.fen();
      g.move(m);
    }
    const fen = g.fen();
    return isSacrifice(fen, new Chess(fen).move(last), previous);
  };
  it("a discovered attack that wins the queen if the piece is taken", () => {
    expect(play("e4 d5 exd5 Qxd5 Nc3 Qa5 g3 Nf6 Bg2 c6 Nge2 Nbd7 O-O e5 d4 Bb4 dxe5 Nxe5 Bd2 O-O a3 Be7 Nd5")).toBe(false);
  });
  it("giving back one of two forked pieces", () => {
    expect(play("e4 d6 Nf3 Nf6 Nc3 g6 d4 Bg7 Bc4 O-O Be3 Nxe4 Nxe4 d5 Bd3")).toBe(false);
  });
  it("a king leaving a forking check, when the piece is lost anyway", () => {
    const game = "e4 g6 Bc4 d6 Qf3 a6 Qxf7+ Kd7 Be6+ Kc6 Bd5+ Kd7 Be6+ Kc6 Nf3 Nf6 Nd4+ Kb6 Na3 Bh6 Nc4+ Ka7 Bxc8 Qxc8 Qxe7 Nbd7 O-O Re8 Qf7 Bf8 e5 Re7 Qg8 Nxg8 exd6 cxd6 Nxd6 Qc5 Nxb7 Qxd4 Na5 Qe5 Nc6+ Kb7";
    expect(play(game)).toBe(false); // the knight forks king and queen
    expect(play(`${game} Nxe5 Rxe5 d3 Rae8 Bd2 Re2 Rad1 Bg7 c3 Nc5 h3 Nxd3 b4 Nb2 Rde1 Nc4 Rxe2 Rxe2 Bf4 Nd2 Rd1 Nc4 Rd7+ Kb6`)).toBe(false); // the rook forks king and bishop
  });
  it("a promoted pawn that is taken back", () => {
    const fen = "r6k/1P6/8/8/8/8/8/2K5 w - - 0 1";
    expect(isSacrifice(fen, new Chess(fen).move("b8=Q+"))).toBe(false);
  });
});

describe("ignoring a fresh threat", () => {
  it("treats Fischer's 17...Be6 (leaving the queen en prise) as a sacrifice", () => {
    const g = new Chess();
    const moves = "Nf3 Nf6 c4 g6 Nc3 Bg7 d4 O-O Bf4 d5 Qb3 dxc4 Qxc4 c6 e4 Nbd7 Rd1 Nb6 Qc5 Bg4 Bg5 Na4 Qa3 Nxc3 bxc3 Nxe4 Bxe7 Qb6 Bc4 Nxc3 Bc5 Rfe8+ Kf1".split(" ");
    let fenPrev = "";
    for (const m of moves) {
      fenPrev = g.fen();
      g.move(m);
    }
    const fen = g.fen();
    const be6 = new Chess(fen).move("Be6");
    // 16.Bc5 hit the queen, but 16...Rfe8+ was check, so White never had a free shot at it.
    expect(isSacrifice(fen, be6, fenPrev)).toBe(true);
    // 16...Rfe8+ also left the queen hanging, but White in check can't take it.
    const g16 = new Chess();
    for (const m of moves.slice(0, -2)) g16.move(m);
    const fen16 = g16.fen();
    expect(isSacrifice(fen16, new Chess(fen16).move("Rfe8+"))).toBe(false);
  });

  it("doesn't re-count a piece the opponent already declined to take", () => {
    const reference = "4k3/8/8/3p4/4N3/8/8/4K3 b - - 0 1"; // knight hangs to the d5 pawn, Black to move
    const fen = "8/4k3/8/3p4/4N3/8/8/4K3 w - - 1 2"; // Black ignored it with Ke7
    const move = new Chess(fen).move("Kd2");
    expect(isSacrifice(fen, move, reference)).toBe(false);
    expect(isSacrifice(fen, move)).toBe(false);
    expect(isSacrifice(reference.replace(" b ", " w "), new Chess(reference.replace(" b ", " w ")).move("Ng5"))).toBe(false);
  });
});

describe("move classification", () => {
  const fen = START_FEN;
  const e4 = new Chess(fen).move("e4");
  const a4 = new Chess(fen).move("a4");

  it("labels book, forced and best moves", () => {
    const before = pos({ cp: 30 }, [{ uci: "e2e4", score: { cp: 30 } }]);
    const after = pos({ cp: 30 });
    expect(classifyMove({ fenBefore: fen, move: e4, before, after, inBook: true, legalMoves: 20 }).cls).toBe("book");
    expect(classifyMove({ fenBefore: fen, move: e4, before, after, inBook: false, legalMoves: 1 }).cls).toBe("forced");
    expect(classifyMove({ fenBefore: fen, move: e4, before, after, inBook: false, legalMoves: 20 }).cls).toBe("best");
  });

  it("labels a only-move as great", () => {
    const before = pos({ cp: 30 }, [
      { uci: "e2e4", score: { cp: 30 } },
      { uci: "d2d4", score: { cp: -250 } },
    ]);
    expect(classifyMove({ fenBefore: fen, move: e4, before, after: pos({ cp: 30 }), inBook: false, legalMoves: 20 }).cls).toBe("great");
  });

  it("labels losses by size", () => {
    const before = pos({ cp: 30 }, [{ uci: "e2e4", score: { cp: 30 } }]);
    const c = (cp: number) => classifyMove({ fenBefore: fen, move: a4, before, after: pos({ cp }), inBook: false, legalMoves: 20 }).cls;
    expect(c(20)).toBe("excellent");
    expect(c(-40)).toBe("inaccuracy");
    expect(c(-150)).toBe("mistake");
    expect(c(-600)).toBe("blunder");
    expect(classifyMove({ fenBefore: fen, move: a4, before, after: pos({ mate: 2, winner: "b" }), inBook: false, legalMoves: 20 }).cls).toBe("blunder");
  });

  it("labels a missed chance after the opponent's error as a miss", () => {
    // Black just blundered (White went from 50% to ~95%), and White hands it back.
    const before = pos({ cp: 600 }, [{ uci: "e2e4", score: { cp: 600 } }]);
    const previous = { move: e4, cls: "blunder" as const, winBefore: 50, winAfter: 5 };
    const r = classifyMove({ fenBefore: fen, move: a4, before, after: pos({ cp: 10 }), inBook: false, legalMoves: 20, previous });
    expect(r.cls).toBe("miss");
  });
});

describe("game review builder", () => {
  it("builds a report for Scholar's mate with book moves and a blunder", () => {
    const sans = ["e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6", "Qxf7#"];
    const g = new Chess();
    const fens = [g.fen()];
    for (const s of sans) fens.push((g.move(s), g.fen()));
    const book = makeBook({
      names: ["C20 King's Pawn Game"],
      positions: { [fens[1].split(" ").slice(0, 4).join(" ")]: -1, [fens[2].split(" ").slice(0, 4).join(" ")]: 0 },
    });
    const scores: Score[] = [{ cp: 30 }, { cp: 30 }, { cp: 30 }, { cp: 20 }, { cp: 30 }, { cp: 30 }, { mate: 1, winner: "w" }, { mate: 0, winner: "w" }];
    const best = ["e2e4", "e7e5", "f1c4", "b8c6", "d1h5", "d8e7", "h5f7", null];
    const positions = scores.map((s, i) => pos(s, best[i] ? [{ uci: best[i]!, score: s }] : []));
    const r = buildReview(START_FEN, sans, positions, book);
    expect(r.moves.map((m) => m.cls)).toEqual(["book", "book", "best", "best", "best", "blunder", "best"]);
    expect(r.opening).toBe("C20 King's Pawn Game");
    expect(r.moves[5].bestSan).toBe("Qe7");
    expect(r.black.counts.blunder).toBe(1);
    expect(r.white.accuracy!).toBeGreaterThan(r.black.accuracy!);
  });

  it("works without a book", () => {
    const r = buildReview(START_FEN, ["e4"], [pos({ cp: 20 }, [{ uci: "e2e4", score: { cp: 20 } }]), pos({ cp: 20 })], EMPTY_BOOK);
    expect(r.moves[0].cls).toBe("best");
  });
});

/** A real 819 v 782 game, with the engine's depth-14 scores. Chess.com gave it 79.2 / 67.3. */
describe("calibration against Chess.com", () => {
  it("scores a real game close to Chess.com's accuracy", () => {
    const game = JSON.parse(readFileSync("tests/fixtures/chesscom-review.json", "utf8")) as { sans: string[]; positions: PositionAnalysis[] };
    const r = buildReview(START_FEN, game.sans, game.positions, EMPTY_BOOK, { w: 819, b: 782 });
    expect(Math.abs(r.white.accuracy! - 79.2)).toBeLessThan(5);
    expect(Math.abs(r.black.accuracy! - 67.3)).toBeLessThan(5);
    expect([r.white.counts.brilliant, r.white.counts.great, r.white.counts.miss, r.white.counts.blunder]).toEqual([0, 1, 1, 0]);
    expect([r.black.counts.brilliant, r.black.counts.great, r.black.counts.miss, r.black.counts.blunder]).toEqual([0, 0, 0, 1]);
  });
});

describe("phases", () => {
  it("detects opening, middlegame and endgame", () => {
    expect(phaseOf(START_FEN)).toBe("opening");
    expect(phaseOf("r1bq1rk1/pp2bppp/2n1pn2/3p4/3P4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 15")).toBe("middlegame");
    expect(phaseOf("8/5pk1/6p1/8/3R4/6P1/5PK1/8 w - - 0 40")).toBe("endgame");
  });
});

describe("PGN helpers", () => {
  it("splits multi-game files and parses headers", () => {
    const text = `[Event "A"]\n[White "Ann"]\n[Black "Bob"]\n[Result "1-0"]\n\n1. e4 e5 1-0\n\n[Event "B"]\n[White "Cy"]\n[Black "Di"]\n\n1. d4 d5 *\n`;
    const parts = splitPgn(text);
    expect(parts).toHaveLength(2);
    const g = parseGame(parts[0]);
    expect(g.sans).toEqual(["e4", "e5"]);
    expect(describeGame(g.headers)).toContain("Ann vs Bob · 1-0");
  });

  it("parses Chess.com style PGNs with clock comments", () => {
    const pgn = `[Event "Live Chess"]\n[White "a"]\n[Black "b"]\n[Result "0-1"]\n\n1. e4 {[%clk 0:09:58.1]} 1... e5 {[%clk 0:09:57]} 2. Qh5 {[%clk 0:09:50]} 0-1`;
    expect(parseGame(pgn).sans).toEqual(["e4", "e5", "Qh5"]);
  });
});

describe("opening book file", () => {
  it("is built and recognises main lines", () => {
    const data = JSON.parse(readFileSync("public/opening-book.json", "utf8"));
    const book = makeBook(data);
    const g = new Chess();
    for (const s of ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6"]) g.move(s);
    expect(book.lookup(g.fen())).toContain("Najdorf");
    g.move("Qd2");
    g.move("Ra7");
    expect(book.lookup(g.fen())).toBeNull();
  });
});
