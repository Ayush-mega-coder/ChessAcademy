import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanAnswer, isUnread, replyMailto } from "@/lib/feedback/rules";

type Row = Record<string, unknown>;
let rows: Row[] = [];
let upgraded = true;

/** Just enough of a Supabase query for these routes. */
function from() {
  const tests: ((r: Row) => boolean)[] = [];
  let patch: Row | null = null;
  let added: Row | null = null;
  const q: Record<string, unknown> = {};
  for (const m of ["select", "order", "limit"]) q[m] = () => q;
  q.eq = (c: string, v: unknown) => (tests.push((r) => r[c] === v), q);
  q.is = (c: string, v: unknown) => (tests.push((r) => (r[c] ?? null) === v), q);
  q.gte = (c: string, v: string) => (tests.push((r) => String(r[c]) >= v), q);
  q.lte = (c: string, v: string) => (tests.push((r) => typeof r[c] === "string" && (r[c] as string) <= v), q);
  q.update = (p: Row) => ((patch = p), q);
  q.insert = (p: Row) => ((added = p), q);
  q.then = (done: (r: unknown) => unknown) => {
    if (added) {
      if (!upgraded && "guest_key" in added) return Promise.resolve({ error: { code: "PGRST204", message: "Could not find the 'guest_key' column" } }).then(done);
      rows.push({ id: rows.length + 1, created_at: new Date().toISOString(), ...added });
      return Promise.resolve({ error: null }).then(done);
    }
    const hit = rows.filter((r) => tests.every((t) => t(r)));
    if (patch) hit.forEach((r) => Object.assign(r, patch));
    return Promise.resolve({ data: hit, error: null }).then(done);
  };
  return q;
}
vi.mock("@/lib/online/server", () => ({
  adminClient: () => ({
    auth: { getUser: async (t: string) => ({ data: { user: t.startsWith("tok-") ? { id: t.slice(4), email: `${t.slice(4)}@x.com` } : null } }) },
    from,
  }),
}));

import { POST as answer } from "@/app/api/admin/feedback/route";
import { GET as mine, POST as seen } from "@/app/api/feedback/mine/route";
import { POST as send } from "@/app/api/feedback/route";

const KEY = "11111111-2222-4333-8444-555555555555";
const OTHER = "99999999-2222-4333-8444-555555555555";
const req = (body?: unknown, headers: Record<string, string> = {}) => new Request("http://x/api", { method: body ? "POST" : "GET", body: body ? JSON.stringify(body) : undefined, headers });
const as = (id: string) => ({ authorization: `Bearer tok-${id}` });
const list = async (headers: Record<string, string>) => ((await (await mine(req(undefined, headers))).json()) as { items: Row[] }).items;

beforeEach(() => {
  rows = [];
  upgraded = true;
  vi.stubEnv("ADMIN_EMAILS", "boss@x.com");
});

describe("replying to feedback", () => {
  it("shows a signed-in player the reply, once unread", async () => {
    await send(req({ message: "Add dark mode" }, as("ann")));
    expect((await answer(req({ id: 1, reply: " Done! ", done: true }, as("boss")))).status).toBe(200);
    const [f] = await list(as("ann"));
    expect(f).toMatchObject({ reply: "Done!", done: true });
    expect(isUnread(f as never)).toBe(true);
    expect((await seen(req({ upTo: f.answered_at }, as("ann")))).status).toBe(204);
    expect(isUnread((await list(as("ann")))[0] as never)).toBe(false);
    // A changed reply is news again.
    await answer(req({ id: 1, reply: "Now even better", done: true }, as("boss")));
    expect(isUnread((await list(as("ann")))[0] as never)).toBe(true);
  });

  it("reaches signed-out visitors through their browser's key only", async () => {
    await send(req({ message: "Bug here", guestKey: KEY }));
    expect(await list({ "x-feedback-key": KEY })).toHaveLength(1);
    expect(await list({ "x-feedback-key": OTHER })).toHaveLength(0);
    expect(await list({ "x-feedback-key": "null" })).toHaveLength(0);
    expect(await list({})).toHaveLength(0);
    expect(await list(as("ann"))).toHaveLength(0);
  });

  it("lets only the admin answer", async () => {
    await send(req({ message: "Hello there" }, as("ann")));
    for (const h of [{}, as("ann"), { authorization: "Bearer bad" }]) expect((await answer(req({ id: 1, reply: "x", done: false }, h))).status).toBe(404);
    expect(rows[0].reply).toBeUndefined();
    expect((await answer(req({ id: 7, reply: "x", done: false }, as("boss")))).status).toBe(404);
    expect((await answer(req({ id: "1", reply: "x", done: false }, as("boss")))).status).toBe(400);
  });

  it("can take an answer back", async () => {
    await send(req({ message: "Hello there" }, as("ann")));
    await answer(req({ id: 1, reply: "oops", done: false }, as("boss")));
    await answer(req({ id: 1, reply: "", done: false }, as("boss")));
    expect(rows[0]).toMatchObject({ reply: null, answered_at: null });
  });

  it("still saves messages before the database is upgraded", async () => {
    upgraded = false;
    expect((await send(req({ message: "Bug here", guestKey: KEY }))).status).toBe(204);
    expect(rows).toHaveLength(1);
  });
});

describe("too many messages", () => {
  it("stops one person after five, but not the next one", async () => {
    for (let i = 0; i < 5; i++) expect((await send(req({ message: `Idea ${i}` }, as("ann")))).status).toBe(204);
    expect((await send(req({ message: "One more" }, as("ann")))).status).toBe(429);
    expect((await send(req({ message: "Hello" }, as("bob")))).status).toBe(204);
  });
  it("limits guests together, even with changing keys", async () => {
    const key = (i: number) => `${String(i).padStart(8, "0")}-2222-4333-8444-555555555555`;
    for (let i = 0; i < 30; i++) expect((await send(req({ message: "Spam", guestKey: key(i) }))).status).toBe(204);
    expect((await send(req({ message: "Spam", guestKey: key(99) }))).status).toBe(429);
    expect((await send(req({ message: "Real idea" }, as("ann")))).status).toBe(204);
  });
});

it("limits reply length", () => {
  expect(cleanAnswer({ id: 1, reply: "x".repeat(2001), done: false })).toContain("2000");
});

it("makes a mail link only for a real address", () => {
  expect(replyMailto("a.b@x.com", "Idea", "Done!", true)).toMatch(/^mailto:a\.b@x\.com\?subject=.*Done!/);
  expect(replyMailto("a@x.com?bcc=b@y.com", "Idea", "", false)).toBeNull();
  expect(replyMailto("insta: ann", "Idea", "", false)).toBeNull();
  expect(replyMailto(null, "Idea", "", false)).toBeNull();
});
