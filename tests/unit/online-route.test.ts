import { beforeEach, describe, expect, it, vi } from "vitest";
import type { OnlineGameRow } from "@/lib/online/rules";

/**
 * Runs the /api/online route against a tiny in-memory stand-in for Supabase,
 * so the whole flow (create → join → moves → finish → history → rematch) is exercised.
 */

type Row = Record<string, unknown>;
const db: Record<string, Row[]> = { online_games: [], profiles: [], games: [] };
const tokens: Record<string, string> = { "tok-a": "user-a", "tok-b": "user-b", "tok-c": "user-c" };
let seq = 0;

function query(table: string) {
  const filters: ((r: Row) => boolean)[] = [];
  let op: "select" | "insert" | "update" | "delete" = "select";
  let payload: Row | Row[] | null = null;
  let head = false;
  const rows = () => db[table].filter((r) => filters.every((f) => f(r)));
  const run = () => {
    if (op === "insert") {
      const list = (Array.isArray(payload) ? payload : [payload!]).map((p) => {
        const r: Row = table === "online_games"
          ? { id: `00000000-0000-4000-8000-${String(++seq).padStart(12, "0")}`, created_at: new Date().toISOString(), updated_at: new Date().toISOString(), version: 0, moves: [], white_ms: null, black_ms: null, turn_started_at: null, draw_offer: null, rematch_offer: null, rematch_id: null, result: null, end_reason: null, increment_ms: 0, initial_ms: null, ...p }
          : { ...p };
        db[table].push(r);
        return r;
      });
      return list;
    }
    if (op === "update") {
      const hit = rows();
      hit.forEach((r) => Object.assign(r, payload));
      return hit;
    }
    if (op === "delete") {
      const hit = rows();
      db[table] = db[table].filter((r) => !hit.includes(r));
      return hit;
    }
    return rows();
  };
  const q = {
    select(_cols?: string, opts?: { head?: boolean }) {
      head = Boolean(opts?.head);
      return q;
    },
    insert(p: Row | Row[]) {
      op = "insert";
      payload = p;
      return q;
    },
    update(p: Row) {
      op = "update";
      payload = p;
      return q;
    },
    delete() {
      op = "delete";
      return q;
    },
    eq(col: string, v: unknown) {
      filters.push((r) => r[col] === v);
      return q;
    },
    in(col: string, vs: unknown[]) {
      filters.push((r) => vs.includes(r[col]));
      return q;
    },
    async single() {
      const r = run();
      return r.length === 1 ? { data: structuredClone(r[0]), error: null } : { data: null, error: { message: "not one row" } };
    },
    async maybeSingle() {
      const r = run();
      return { data: r[0] ? structuredClone(r[0]) : null, error: null };
    },
    then(resolve: (v: unknown) => void) {
      const r = run();
      resolve(head ? { count: r.length, data: null, error: null } : { data: structuredClone(r), error: null });
    },
  };
  return q;
}

const fakeClient = {
  from: (t: string) => query(t),
  auth: { getClaims: async (token: string) => ({ data: tokens[token] ? { claims: { sub: tokens[token] } } : null }) },
};

vi.mock("@/lib/online/server", async (orig) => {
  const actual = await orig<typeof import("@/lib/online/server")>();
  return { ...actual, adminClient: () => fakeClient };
});

const { POST } = await import("@/app/api/online/route");

async function call(token: string | null, body: Row) {
  const res = await POST(
    new Request("http://x/api/online", {
      method: "POST",
      headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
    }),
  );
  return { status: res.status, json: (await res.json()) as { game?: OnlineGameRow; error?: string; now?: number } };
}

beforeEach(() => {
  db.online_games = [];
  db.games = [];
  db.profiles = [
    { id: "user-a", username: "ayush", display_name: "Ayush" },
    { id: "user-b", username: "friend", display_name: null },
    { id: "user-c", username: "watcher", display_name: null },
  ];
});

describe("/api/online", () => {
  it("returns server time without signing in", async () => {
    const r = await call(null, { action: "time" });
    expect(typeof r.json.now).toBe("number");
  });

  it("needs a valid sign-in", async () => {
    expect((await call(null, { action: "create", timeControl: "5+0" })).status).toBe(401);
    expect((await call("bogus", { action: "create", timeControl: "5+0" })).status).toBe(401);
  });

  it("plays a whole game: create, join, moves, mate, history, rematch", async () => {
    const created = await call("tok-a", { action: "create", timeControl: "3+2", color: "w" });
    expect(created.status).toBe(200);
    const id = created.json.game!.id;
    expect(created.json.game!.white_id).toBe("user-a");

    expect((await call("tok-a", { action: "move", gameId: id, ply: 0, move: "f2f3" })).status).toBe(409); // nobody joined yet
    const joined = await call("tok-b", { action: "join", gameId: id });
    expect(joined.json.game!.status).toBe("active");
    expect((await call("tok-c", { action: "join", gameId: id })).status).toBe(409);

    const seq = [
      ["tok-a", "f2f3"],
      ["tok-b", "e7e5"],
      ["tok-a", "g2g4"],
      ["tok-b", "d8h4"],
    ];
    let last;
    for (let i = 0; i < seq.length; i++) {
      last = await call(seq[i][0], { action: "move", gameId: id, ply: i, move: seq[i][1] });
      expect(last.status).toBe(200);
    }
    expect(last!.json.game).toMatchObject({ status: "finished", result: "0-1", end_reason: "checkmate", moves: ["f3", "e5", "g4", "Qh4#"], version: 5 });

    expect(db.games).toHaveLength(2);
    expect(db.games.find((g) => g.user_id === "user-a")).toMatchObject({ result: "loss", user_color: "w", opponent: "friend (online)", move_count: 4 });
    expect(db.games.find((g) => g.user_id === "user-b")).toMatchObject({ result: "win", user_color: "b", opponent: "Ayush (online)" });
    expect(String(db.games[0].pgn)).toContain("Qh4#");

    await call("tok-b", { action: "rematch", gameId: id });
    const rematch = await call("tok-a", { action: "rematch", gameId: id });
    const newId = rematch.json.game!.rematch_id!;
    expect(newId).toBeTruthy();
    const next = db.online_games.find((g) => g.id === newId)!;
    expect(next).toMatchObject({ white_id: "user-b", black_id: "user-a", status: "active" });
  });

  it("rejects illegal moves and bad input", async () => {
    const { json } = await call("tok-a", { action: "create", timeControl: "none", color: "b" });
    const id = json.game!.id;
    await call("tok-b", { action: "join", gameId: id });
    expect((await call("tok-b", { action: "move", gameId: id, ply: 0, move: "e2e5" })).status).toBe(400);
    expect((await call("tok-a", { action: "move", gameId: id, ply: 0, move: "e2e4" })).status).toBe(409); // black can't move first
    expect((await call("tok-a", { action: "explode", gameId: id })).status).toBe(400);
    expect((await call("tok-a", { action: "resign", gameId: "nope" })).status).toBe(400);
    expect((await call("tok-a", { action: "create", timeControl: "99+0" })).status).toBe(400);
  });

  it("limits open games per player", async () => {
    for (let i = 0; i < 10; i++) await call("tok-a", { action: "create", timeControl: "5+0" });
    expect((await call("tok-a", { action: "create", timeControl: "5+0" })).status).toBe(429);
  });
});
