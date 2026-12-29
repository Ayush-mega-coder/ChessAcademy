import { describe, expect, it } from "vitest";
import { buildAnalysesByPlayer, buildUserStats, dayKey, isAdminEmail, lastDays } from "@/lib/stats/admin";
import { cleanEvent, deviceOf, referrerHost } from "@/lib/stats/track";
import { ago, formatDuration } from "@/components/admin/AdminDashboard";

const now = new Date("2026-12-06T06:00:00Z"); // 11:30 in India

describe("visit events", () => {
  const ok = { v: "visitor-1234", s: "session-1234", k: "view", p: "/board?x=1", d: "phone", r: "google.com" };
  it("accepts a clean event and strips the query string", () => {
    expect(cleanEvent(ok)).toEqual({ visitor_id: "visitor-1234", session_id: "session-1234", kind: "view", path: "/board", device: "phone", referrer: "google.com" });
  });
  it("drops bad ids, admin and sign-in pages; pings carry no referrer", () => {
    expect(cleanEvent({ ...ok, v: "x" })).toBeNull();
    expect(cleanEvent({ ...ok, p: "/admin" })).toBeNull();
    expect(cleanEvent({ ...ok, p: "/auth/callback?code=1" })).toBeNull();
    expect(cleanEvent({ ...ok, k: "click" })).toBeNull();
    expect(cleanEvent({ ...ok, k: "ping" })?.referrer).toBeNull();
  });
  it("names the referring site, ignoring our own", () => {
    expect(referrerHost("https://www.google.com/search?q=chess", "64squares.online")).toBe("google.com");
    expect(referrerHost("https://64squares.online/board", "64squares.online")).toBeNull();
    expect(referrerHost("android-app://com.whatsapp/", "64squares.online")).toBe("whatsapp");
    expect(referrerHost("https://accounts.google.com/", "64squares.online")).toBeNull();
    expect(referrerHost("", "64squares.online")).toBeNull();
  });
  it("tells phones from desktops", () => {
    expect(deviceOf("Mozilla/5.0 (Linux; Android 14; Pixel 7) Mobile Safari", 412)).toBe("phone");
    expect(deviceOf("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131", 1440)).toBe("desktop");
    expect(deviceOf("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)", 820)).toBe("tablet");
  });
});

describe("admin numbers", () => {
  it("buckets days in India time", () => {
    expect(dayKey("2026-12-05T20:00:00Z")).toBe("2026-12-06");
    expect(lastDays(3, now)).toEqual(["2026-12-04", "2026-12-05", "2026-12-06"]);
  });

  it("counts players, sign-ins and activity", () => {
    const users = [
      { id: "a", email: "a@x.com", created_at: "2026-12-06T01:00:00Z", last_sign_in_at: "2026-12-06T05:00:00Z" },
      { id: "b", email: "b@x.com", created_at: "2026-12-01T01:00:00Z", last_sign_in_at: "2026-12-02T01:00:00Z" },
      { id: "c", email: "c@x.com", created_at: "2026-10-01T01:00:00Z", last_sign_in_at: null },
    ];
    const profiles = [
      { id: "a", username: "ann", display_name: "Ann", avatar_url: null, games_played: 2, current_streak: 1, updated_at: "2026-12-06T05:00:00Z", solved: 10, active_days: ["2026-12-05"] },
      { id: "b", username: "bob", display_name: null, avatar_url: null, games_played: 0, current_streak: 0, updated_at: "2026-12-06T00:00:00Z", solved: 0, active_days: ["2026-11-01"] },
    ];
    const s = buildUserStats(users, profiles, ["2026-12-06T02:00:00Z", "2026-11-01T00:00:00Z"], { days: 7, now });
    expect(s.players).toBe(3);
    expect(s.newToday).toBe(1);
    expect(s.newInRange).toBe(2);
    expect(s.signedIn).toEqual({ day: 1, week: 2, month: 2 });
    expect(s.activeInRange).toBe(1);
    // Playing or analysing counts too; deleted accounts don't.
    expect(buildUserStats(users, profiles, [], { days: 7, now, playedOrAnalysed: ["c", "a", "gone"] }).activeInRange).toBe(2);
    expect(s.gamesInRange).toBe(1);
    expect(s.puzzlesSolved).toBe(10);
    expect(s.signupsDaily.at(-1)).toEqual({ day: "2026-12-06", value: 1 });
    expect(s.recentSignups.map((p) => p.name)).toEqual(["Ann", "bob", "c"]);
    expect(s.topPlayers.map((p) => p.username)).toEqual(["ann"]);
  });

  it("only listed emails are admins", () => {
    expect(isAdminEmail("Me@Gmail.com", "me@gmail.com, other@x.com")).toBe(true);
    expect(isAdminEmail("someone@gmail.com", "me@gmail.com")).toBe(false);
    expect(isAdminEmail("me@gmail.com", "")).toBe(false);
    expect(isAdminEmail(null, "me@gmail.com")).toBe(false);
  });

  it("formats time and dates", () => {
    expect(formatDuration(42)).toBe("42s");
    expect(formatDuration(125)).toBe("2m 05s");
    expect(formatDuration(3720)).toBe("1h 2m");
    expect(ago("2026-12-06T05:30:00Z", now.getTime())).toBe("30 min ago");
  });
});

describe("games analysed per player", () => {
  const user = (id: string) => ({ id, email: `${id}@x.com`, created_at: "2026-11-01T00:00:00Z" });
  const row = (id: number, user_id: string | null, created_at: string) => ({ id, user_id, created_at });
  it("counts range and all time per player, with guests apart", () => {
    const r = buildAnalysesByPlayer(
      [
        row(6, "b", "2026-12-06T05:00:00Z"),
        row(5, "a", "2026-12-05T05:00:00Z"),
        row(4, "b", "2026-12-04T05:00:00Z"),
        row(3, null, "2026-12-04T05:00:00Z"),
        row(2, "a", "2026-11-01T05:00:00Z"),
        row(1, "a", "2026-11-01T04:00:00Z"),
      ],
      [user("a"), user("b")],
      [],
      { days: 7, now },
    );
    expect(r.players.map((p) => [p.name, p.inRange, p.total, p.at])).toEqual([
      ["b", 2, 2, "2026-12-06T05:00:00Z"],
      ["a", 1, 3, "2026-12-05T05:00:00Z"],
    ]);
    expect(r.guests).toEqual({ inRange: 1, total: 1 });
  });
  it("starts the range at midnight in India", () => {
    // 7 days ending 6 Dec start on 30 Nov, 00:00 IST = 29 Nov, 18:30 UTC.
    const r = buildAnalysesByPlayer([row(2, "a", "2026-11-29T18:30:00Z"), row(1, "a", "2026-11-29T18:29:00Z")], [user("a")], [], { days: 7, now });
    expect(r.players[0]).toMatchObject({ inRange: 1, total: 2 });
  });
});
