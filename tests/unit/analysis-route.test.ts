import { beforeEach, describe, expect, it, vi } from "vitest";

const saved = new Map<string, unknown>();
let dbError: { message: string } | null = null;
vi.mock("@/lib/online/server", () => ({
  adminClient: () => ({
    auth: { getUser: async (t: string) => ({ data: { user: t.startsWith("tok-") ? { id: t.slice(4) } : null } }) },
    from: () => ({
      upsert: async (r: { user_id: string; game_hash: string }) => {
        if (!dbError) saved.set(`${r.user_id}|${r.game_hash}`, r);
        return { error: dbError };
      },
      select: () => ({
        is: () => ({ eq: (_: string, hash: string) => ({ limit: async () => ({ data: saved.has(`null|${hash}`) ? [{ id: 1 }] : [], error: dbError }) }) }),
      }),
      insert: async (r: { user_id: null; game_hash: string }) => {
        if (!dbError) saved.set(`${r.user_id}|${r.game_hash}`, r);
        return { error: dbError };
      },
    }),
  }),
}));

import { POST } from "@/app/api/analysis/route";

const game = { startFen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", moves: ["e4", "e5"] };
const post = (body: unknown, token?: string) =>
  POST(new Request("http://x/api/analysis", { method: "POST", body: JSON.stringify(body), headers: token ? { authorization: `Bearer ${token}` } : {} }));

describe("counting analysed games", () => {
  beforeEach(() => {
    saved.clear();
    dbError = null;
  });
  it("counts a guest's game once, if it is legal", async () => {
    expect((await post(game)).status).toBe(204);
    expect((await post(game)).status).toBe(204);
    expect(saved.size).toBe(1);
    expect((await post({ ...game, moves: ["e5"] })).status).toBe(400);
    expect(saved.size).toBe(1);
  });
  it("rejects a broken sign-in", async () => {
    expect((await post(game, "bad")).status).toBe(401);
    expect(saved.size).toBe(0);
  });
  it("counts each game once per player", async () => {
    expect((await post(game, "tok-a")).status).toBe(204);
    await post(game, "tok-a");
    expect(saved.size).toBe(1);
    await post({ ...game, moves: ["d4"] }, "tok-a");
    await post(game, "tok-b");
    expect(saved.size).toBe(3);
  });
  it("rejects things that aren't games and reports database errors", async () => {
    expect((await post({ ...game, moves: [] }, "tok-a")).status).toBe(400);
    expect((await post(null, "tok-a")).status).toBe(400);
    dbError = { message: "missing table" };
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect((await post(game, "tok-a")).status).toBe(500);
  });
});
