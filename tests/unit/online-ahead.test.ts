import { describe, expect, it } from "vitest";
import { readPeerMove } from "@/lib/online/client";
import { clockState, readyToSend, withAhead, type AheadMove, type OnlineGameRow } from "@/lib/online/rules";
import { START_FEN } from "@/lib/chess/moves";

const T = Date.parse("2026-12-08T12:00:00Z");
const game = (moves: string[], over: Partial<OnlineGameRow> = {}) =>
  ({ id: "g", version: 1, white_id: "a", black_id: "b", status: "active", start_fen: START_FEN, moves, initial_ms: 180_000, increment_ms: 2000, white_ms: 100_000, black_ms: 90_000, turn_started_at: new Date(T).toISOString(), draw_offer: null, ...over }) as OnlineGameRow;
const mv = (ply: number, san: string, prev: string | null, mine: boolean, at = T + 5000): AheadMove => ({ ply, san, prev, mine, at });

describe("moves shown before the server confirms them", () => {
  it("shows my move and hands the clock over at once", () => {
    const row = withAhead(game(["e4", "e5"]), [mv(2, "Nf3", "e5", true)], "w");
    expect(row.moves).toEqual(["e4", "e5", "Nf3"]);
    expect(clockState(row, T + 8000)).toEqual({ w: 97_000, b: 87_000, running: "b" });
  });
  it("shows the opponent's move, and holds my reply until theirs is saved", () => {
    const ahead = [mv(2, "Nf3", "e5", false), mv(3, "Nc6", "Nf3", true)];
    const before = game(["e4", "e5"]);
    expect(withAhead(before, ahead, "b").moves).toEqual(["e4", "e5", "Nf3", "Nc6"]);
    expect(readyToSend(before, ahead)).toBeNull();
    expect(readyToSend(game(["e4", "e5", "Nf3"]), ahead)?.san).toBe("Nc6");
    // They really played something else: my reply is never sent.
    const other = game(["e4", "e5", "Bc4"]);
    expect(readyToSend(other, ahead)).toBeNull();
    expect(withAhead(other, ahead, "b").moves).toEqual(["e4", "e5", "Bc4"]);
  });
  it("ignores fake messages: illegal, wrong side, or after the game", () => {
    const g = game(["e4", "e5"]);
    expect(withAhead(g, [mv(2, "Qh8", "e5", false)], "b")).toBe(g);
    expect(withAhead(g, [mv(2, "Nf3", "e5", false)], "w")).toBe(g); // "opponent" moving for me
    const over = game(["e4", "e5"], { status: "finished" });
    expect(withAhead(over, [mv(2, "Nf3", "e5", false)], "b")).toBe(over);
    expect(readPeerMove({ ply: 1, san: "e5", prev: "e4", extra: 1 })).toEqual({ ply: 1, san: "e5", prev: "e4" });
    for (const bad of [null, {}, { ply: -1, san: "e4", prev: null }, { ply: 0, san: "x".repeat(99), prev: null }, { ply: 0, san: "e4" }]) expect(readPeerMove(bad)).toBeNull();
  });
  it("lets spectators see previews of both sides", () => {
    expect(withAhead(game(["e4"]), [mv(1, "c5", "e4", false)], null).moves).toEqual(["e4", "c5"]);
  });
});
