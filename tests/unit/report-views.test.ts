import { beforeEach, describe, expect, it, vi } from "vitest";

const rows = new Map<string, Record<string, unknown>>();
vi.mock("@/lib/online/server", () => ({
  adminClient: () => ({
    auth: { getUser: async (t: string) => ({ data: { user: t.startsWith("tok-") ? { id: t.slice(4) } : null } }) },
    from: () => ({
      upsert: async (r: Record<string, unknown>) => {
        rows.set(`${r.user_id}|${r.run_id}`, r);
        return { error: null };
      },
    }),
  }),
}));

import { POST } from "@/app/api/report/route";
import { buildReportViewers, type ReportRow } from "@/lib/stats/admin";
import { reportRecorder, type ReportView } from "@/lib/stats/report";

const view = { runId: "run-12345678", site: "chesscom", username: "Ann_1", requested: 20, analysed: 3, finished: false };
const post = (body: unknown, token?: string) =>
  POST(new Request("http://x/api/report", { method: "POST", body: JSON.stringify(body), headers: token ? { authorization: `Bearer ${token}` } : {} }));

describe("noting who saw their report", () => {
  beforeEach(() => rows.clear());
  it("keeps one row per run and updates it", async () => {
    expect((await post(view, "tok-a")).status).toBe(204);
    expect((await post({ ...view, analysed: 20, finished: true }, "tok-a")).status).toBe(204);
    expect([...rows.values()]).toMatchObject([{ user_id: "a", games_analysed: 20, finished: true }]);
  });
  it("needs a sign-in and a sensible report", async () => {
    expect((await post(view)).status).toBe(401);
    expect((await post(view, "bad")).status).toBe(401);
    for (const bad of [{ username: "a/../b" }, { requested: 15 }, { analysed: 21 }, { analysed: 0 }, { site: "x" }, { runId: "1" }])
      expect((await post({ ...view, ...bad }, "tok-a")).status).toBe(400);
    expect(rows.size).toBe(0);
  });
  it("sends updates in order and ends on the newest", async () => {
    const sent: ReportView[] = [];
    const record = reportRecorder({ runId: "run-12345678", site: "lichess", username: "ann", requested: 10 }, async (v) => {
      await new Promise((r) => setTimeout(r, 2));
      sent.push(v);
    });
    await Promise.all([record(1, false), record(2, false), record(3, false), record(3, true)]);
    expect(sent.map((v) => [v.analysed, v.finished])).toEqual([[1, false], [3, true]]);
  });
  it("groups runs by player, latest first", () => {
    const row = (user_id: string, created_at: string, games_requested: number, finished = true): ReportRow => ({
      user_id, created_at, games_requested, finished, games_analysed: 10, site: "chesscom", chess_username: user_id,
    });
    const v = buildReportViewers(
      [row("a", "2026-12-01T00:00:00Z", 20), row("b", "2026-12-02T00:00:00Z", 10), row("a", "2026-12-03T00:00:00Z", 20, false)],
      [{ id: "a", email: "a@x.com", created_at: "2026-11-01T00:00:00Z" }],
      [],
    );
    expect(v.map((p) => [p.id, p.name, p.reports20, p.reports10, p.lastFinished])).toEqual([["a", "a", 2, 0, false], ["b", "Player", 0, 1, true]]);
  });
});
