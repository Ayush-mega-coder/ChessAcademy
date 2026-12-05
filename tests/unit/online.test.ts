import { describe, expect, it } from "vitest";
import {
  applyAction,
  clockState,
  describeEnd,
  formatClock,
  gamePgn,
  getTimeControl,
  hasMatingMaterial,
  newGameRow,
  rematchRow,
  type OnlineAction,
  type OnlineGameRow,
} from "@/lib/online/rules";

const A = "11111111-1111-1111-1111-111111111111";
const B = "22222222-2222-2222-2222-222222222222";
const C = "33333333-3333-3333-3333-333333333333";
const T0 = Date.parse("2026-12-05T12:00:00Z");

function row(patch: Partial<OnlineGameRow> = {}): OnlineGameRow {
  const base = newGameRow(A, "w", getTimeControl("5+0")!);
  return {
    id: "g1",
    created_at: new Date(T0).toISOString(),
    updated_at: new Date(T0).toISOString(),
    version: 0,
    moves: [],
    white_ms: null,
    black_ms: null,
    turn_started_at: null,
    draw_offer: null,
    rematch_offer: null,
    rematch_id: null,
    result: null,
    end_reason: null,
    ...base,
    ...patch,
  };
}

/** Applies a patch the way the server does. */
function run(game: OnlineGameRow, action: OnlineAction, user: string, now: number) {
  const out = applyAction(game, action, user, now);
  if (!out.ok) throw new Error(out.error);
  return { ...game, ...out.patch, version: game.version + 1 } as OnlineGameRow;
}

function active() {
  return run(row(), { type: "join" }, B, T0);
}

const move = (game: OnlineGameRow, uci: string, user: string, now: number) => run(game, { type: "move", ply: game.moves.length, move: uci }, user, now);

describe("joining", () => {
  it("fills the empty seat and starts the game", () => {
    const g = active();
    expect(g.status).toBe("active");
    expect(g.white_id).toBe(A);
    expect(g.black_id).toBe(B);
    expect(g.white_ms).toBe(300_000);
  });

  it("does nothing when a player re-joins, and refuses a third player", () => {
    const g = active();
    expect(applyAction(g, { type: "join" }, A, T0)).toMatchObject({ ok: true, patch: {} });
    expect(applyAction(g, { type: "join" }, C, T0)).toMatchObject({ ok: false, status: 409 });
  });
});

describe("moves", () => {
  it("accepts legal moves in turn and stores SAN", () => {
    let g = active();
    g = move(g, "e2e4", A, T0 + 1000);
    g = move(g, "e7e5", B, T0 + 2000);
    expect(g.moves).toEqual(["e4", "e5"]);
  });

  it("rejects illegal moves, moves out of turn, spectators and stale positions", () => {
    const g = active();
    expect(applyAction(g, { type: "move", ply: 0, move: "e2e5" }, A, T0)).toMatchObject({ ok: false, error: "Illegal move." });
    expect(applyAction(g, { type: "move", ply: 0, move: "e7e5" }, B, T0)).toMatchObject({ ok: false, status: 409 });
    expect(applyAction(g, { type: "move", ply: 0, move: "e2e4" }, C, T0)).toMatchObject({ ok: false, status: 403 });
    expect(applyAction(g, { type: "move", ply: 3, move: "e2e4" }, A, T0)).toMatchObject({ ok: false, status: 409 });
  });

  it("can't move before the opponent joins", () => {
    expect(applyAction(row(), { type: "move", ply: 0, move: "e2e4" }, A, T0)).toMatchObject({ ok: false, status: 409 });
  });

  it("ends the game on checkmate (fool's mate)", () => {
    let g = active();
    g = move(g, "f2f3", A, T0);
    g = move(g, "e7e5", B, T0);
    g = move(g, "g2g4", A, T0);
    const out = applyAction(g, { type: "move", ply: 3, move: "d8h4" }, B, T0);
    expect(out).toMatchObject({ ok: true, finished: true, patch: { status: "finished", result: "0-1", end_reason: "checkmate" } });
  });
});

describe("clock", () => {
  it("doesn't run until both sides have moved, then counts down and adds increment", () => {
    let g = run(row({ ...newGameRow(A, "w", getTimeControl("3+2")!) }), { type: "join" }, B, T0);
    g = move(g, "e2e4", A, T0 + 60_000); // first moves are free
    g = move(g, "e7e5", B, T0 + 120_000);
    expect(g.white_ms).toBe(180_000);
    expect(g.black_ms).toBe(180_000);
    expect(clockState(g, T0 + 130_000)).toEqual({ w: 170_000, b: 180_000, running: "w" });
    g = move(g, "g1f3", A, T0 + 130_000);
    expect(g.white_ms).toBe(172_000);
    expect(clockState(g, T0 + 131_000).running).toBe("b");
  });

  it("only allows a flag once time has really run out", () => {
    let g = active();
    g = move(g, "e2e4", A, T0);
    g = move(g, "e7e5", B, T0);
    expect(applyAction(g, { type: "flag" }, B, T0 + 299_000)).toMatchObject({ ok: false });
    expect(applyAction(g, { type: "flag" }, B, T0 + 300_001)).toMatchObject({ ok: true, patch: { result: "0-1", end_reason: "timeout" } });
  });

  it("a move sent after the flag fell loses on time", () => {
    let g = active();
    g = move(g, "e2e4", A, T0);
    g = move(g, "e7e5", B, T0);
    const out = applyAction(g, { type: "move", ply: 2, move: "g1f3" }, A, T0 + 400_000);
    expect(out).toMatchObject({ ok: true, finished: true, patch: { result: "0-1", end_reason: "timeout" } });
  });

  it("is a draw on time when the opponent can't mate", () => {
    const fen = "8/8/8/4k3/8/8/3NK3/7R w - - 0 1"; // White K+R+N vs Black bare king
    let g = run(row({ start_fen: fen }), { type: "join" }, B, T0);
    g = move(g, "h1h2", A, T0);
    g = move(g, "e5e6", B, T0);
    const out = applyAction(g, { type: "flag" }, B, T0 + 400_000);
    expect(out).toMatchObject({ ok: true, patch: { result: "1/2-1/2" } });
  });

  it("games without a clock never flag", () => {
    let g = run(row({ ...newGameRow(A, "w", getTimeControl("none")!) }), { type: "join" }, B, T0);
    g = move(g, "e2e4", A, T0);
    g = move(g, "e7e5", B, T0);
    expect(clockState(g, T0 + 10 ** 9)).toEqual({ w: null, b: null, running: null });
    expect(applyAction(g, { type: "flag" }, B, T0 + 10 ** 9)).toMatchObject({ ok: false });
  });

  it("formats clocks", () => {
    expect(formatClock(300_000)).toBe("5:00");
    expect(formatClock(61_001)).toBe("1:02");
    expect(formatClock(9_950)).toBe("9.9");
    expect(formatClock(-5)).toBe("0.0");
    expect(formatClock(3_600_000)).toBe("1:00:00");
  });
});

describe("resign, draws, abort, rematch", () => {
  it("resigning loses", () => {
    const g = active();
    expect(applyAction(g, { type: "resign" }, B, T0)).toMatchObject({ ok: true, patch: { result: "1-0", end_reason: "resignation" } });
  });

  it("a draw needs both players; a move withdraws the offer", () => {
    let g = active();
    g = run(g, { type: "offer-draw" }, A, T0);
    expect(g.draw_offer).toBe("w");
    expect(applyAction(g, { type: "accept-draw" }, A, T0)).toMatchObject({ ok: false });
    expect(applyAction(g, { type: "accept-draw" }, B, T0)).toMatchObject({ ok: true, patch: { result: "1/2-1/2", end_reason: "agreement" } });
    g = move(g, "e2e4", A, T0);
    expect(g.draw_offer).toBeNull();
  });

  it("offering when the opponent already offered agrees the draw", () => {
    let g = active();
    g = run(g, { type: "offer-draw" }, B, T0);
    expect(applyAction(g, { type: "offer-draw" }, A, T0)).toMatchObject({ ok: true, finished: true, patch: { result: "1/2-1/2" } });
  });

  it("abort is allowed only before both sides have moved", () => {
    let g = active();
    g = move(g, "e2e4", A, T0);
    expect(applyAction(g, { type: "abort" }, B, T0)).toMatchObject({ ok: true, patch: { status: "aborted" } });
    g = move(g, "e7e5", B, T0);
    expect(applyAction(g, { type: "abort" }, A, T0)).toMatchObject({ ok: false });
    expect(applyAction(row(), { type: "abort" }, A, T0)).toMatchObject({ ok: true, patch: { status: "aborted", end_reason: "cancelled" } });
  });

  it("a rematch starts when both ask, with colours swapped", () => {
    let g = run(active(), { type: "resign" }, A, T0);
    expect(applyAction(g, { type: "rematch" }, C, T0)).toMatchObject({ ok: false, status: 403 });
    g = run(g, { type: "rematch" }, A, T0);
    expect(g.rematch_offer).toBe("w");
    const out = applyAction(g, { type: "rematch" }, B, T0);
    expect(out).toMatchObject({ ok: true, createRematch: true });
    const next = rematchRow(g, T0);
    expect(next.white_id).toBe(B);
    expect(next.black_id).toBe(A);
    expect(next.status).toBe("active");
  });
});

describe("helpers", () => {
  it("knows when a side can't mate", () => {
    expect(hasMatingMaterial("8/8/8/4k3/8/8/4K3/8 w - - 0 1", "w")).toBe(false);
    expect(hasMatingMaterial("8/8/8/4k3/8/8/3NK3/8 w - - 0 1", "w")).toBe(false);
    expect(hasMatingMaterial("8/8/8/4k3/8/8/3PK3/8 w - - 0 1", "w")).toBe(true);
    expect(hasMatingMaterial("8/8/8/4kq2/8/8/4K3/8 w - - 0 1", "b")).toBe(true);
  });

  it("describes endings and writes a PGN with names and result", () => {
    let g = active();
    g = move(g, "e2e4", A, T0);
    g = run(g, { type: "resign" }, B, T0);
    expect(describeEnd(g)).toBe("White wins by resignation");
    const pgn = gamePgn(g, { w: "Ayush", b: "Friend" });
    expect(pgn).toContain('[White "Ayush"]');
    expect(pgn).toContain('[Result "1-0"]');
    expect(pgn).toContain("1. e4");
    expect(pgn.trim().endsWith("1-0")).toBe(true);
  });
});
