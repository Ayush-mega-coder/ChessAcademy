import { beforeEach, describe, expect, it, vi } from "vitest";

const rows: Record<string, unknown>[] = [];
let dbError: { code: string; message: string } | null = null;
vi.mock("@/lib/online/server", () => ({
  adminClient: () => ({
    from: () => ({
      insert: async (r: Record<string, unknown>) => {
        if (!dbError) rows.push(r);
        return { error: dbError };
      },
    }),
  }),
}));

import { POST } from "@/app/api/visit/route";

const event = { v: "visitor-1234", s: "session-1234", k: "view", p: "/board?x=1", w: 412, r: "https://www.google.com/" };
const post = (body: unknown) =>
  POST(new Request("http://x/api/visit", { method: "POST", body: JSON.stringify(body), headers: { host: "64squares.online", "user-agent": "Mozilla/5.0 (Linux; Android 14) Mobile" } }));

describe("saving visits", () => {
  beforeEach(() => {
    rows.length = 0;
    dbError = null;
  });
  it("stores the page, device and referring site", async () => {
    expect((await post(event)).status).toBe(204);
    expect(rows).toEqual([{ visitor_id: "visitor-1234", session_id: "session-1234", kind: "view", path: "/board", device: "phone", referrer: "google.com" }]);
  });
  it("ignores our own pages as a referrer, and admin pages altogether", async () => {
    await post({ ...event, r: "https://64squares.online/play" });
    expect(rows[0].referrer).toBeNull();
    await post({ ...event, p: "/admin" });
    expect(rows).toHaveLength(1);
  });
  it("doesn't hide a database refusal", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    dbError = { code: "42501", message: "permission denied for table site_events" };
    expect((await post(event)).status).toBe(500);
    expect(log).toHaveBeenCalled();
  });
});
