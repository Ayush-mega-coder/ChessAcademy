import { afterEach, beforeEach, expect, it, vi } from "vitest";

/** 2,500 analysed games: enough to need three reads. */
const rows = Array.from({ length: 2500 }, (_, i) => ({ id: 2500 - i, created_at: new Date().toISOString(), user_id: i % 5 ? "u1" : null }));

function query(table: string) {
  let before = Infinity;
  const q: Record<string, unknown> = {};
  for (const m of ["select", "gte", "order", "range", "limit", "insert"]) q[m] = () => q;
  q.lt = (_: string, v: number) => ((before = v), q);
  q.then = (done: (r: unknown) => unknown) =>
    Promise.resolve({ data: table === "game_analyses" ? rows.filter((r) => r.id < before).slice(0, 1000) : [], error: null }).then(done);
  return q;
}

vi.mock("@/lib/online/server", () => ({
  adminClient: () => ({
    auth: {
      getUser: async (t: string) => ({ data: { user: { email: t === "admin" ? "me@x.com" : "other@x.com" } } }),
      admin: { listUsers: async () => ({ data: { users: [{ id: "u1", email: "u1@x.com", created_at: "2026-11-01T00:00:00Z" }] }, error: null }) },
    },
    from: query,
    rpc: async () => ({ data: [], error: null }),
  }),
}));

beforeEach(() => vi.stubEnv("ADMIN_EMAILS", "me@x.com"));
afterEach(() => vi.unstubAllEnvs());

const call = async (token: string) => {
  const { GET } = await import("@/app/api/admin/stats/route");
  return GET(new Request("http://x/api/admin/stats?days=7", { headers: { authorization: `Bearer ${token}` } }));
};

it("reads every analysed game, page by page", async () => {
  const { analysesByPlayer } = await (await call("admin")).json();
  expect(analysesByPlayer.players).toMatchObject([{ name: "u1", inRange: 2000, total: 2000 }]);
  expect(analysesByPlayer.guests).toEqual({ inRange: 500, total: 500 });
});

it("stays hidden from everyone else", async () => {
  expect((await call("other")).status).toBe(404);
});
