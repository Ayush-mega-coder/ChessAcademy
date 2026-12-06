import { describe, expect, it } from "vitest";
import { DEFAULT_ELO, displayElo, headline, nextElo, parseChessComStats, parseLichessUser } from "@/lib/rating/elo";
import { applyGameResult } from "@/lib/progress/reducers";
import { mergeProgress } from "@/lib/progress/merge";
import { createDefaultProgress, normalizeProgress } from "@/lib/progress/types";
import { hasStoredSession, isMissingColumn } from "@/lib/account/account";

const game = { result: "win" as const, level: "easy", color: "w" as const, moves: 30, date: "2026-12-06" };

describe("game Elo", () => {
  it("rises after a win, falls after a loss", () => {
    expect(nextElo(1200, 1200, "win", 30)).toBe(1212);
    expect(nextElo(1200, 1200, "loss", 30)).toBe(1188);
    expect(nextElo(1200, 1200, "draw", 30)).toBe(1200);
    expect(nextElo(1200, 1200, "win", 0)).toBe(1224); // provisional
  });

  it("uses the computer level's strength", () => {
    const beatMaster = applyGameResult(createDefaultProgress(), { ...game, level: "master" }).data.gameRating;
    const beatBeginner = applyGameResult(createDefaultProgress(), { ...game, level: "beginner" }).data.gameRating;
    expect(beatMaster).toBeGreaterThan(beatBeginner);
    expect(beatBeginner).toBeGreaterThanOrEqual(DEFAULT_ELO);
  });

  it("rates an online game only once", () => {
    const once = applyGameResult(createDefaultProgress(), { ...game, level: "online", opponentRating: 1300, gameId: "g1" }).data;
    const twice = applyGameResult(once, { ...game, level: "online", opponentRating: 1300, gameId: "g1" }).data;
    expect(twice).toBe(once);
    expect(twice.stats.gamesPlayed).toBe(1);
  });

  it("old saved progress gets the default Elo", () => {
    const p = normalizeProgress({ puzzleRating: 1500 });
    expect(p.gameRating).toBe(DEFAULT_ELO);
    expect(p.linked).toEqual({ chesscom: null, lichess: null, rating: null });
  });
});

describe("linked rating", () => {
  it("shows the linked rating, else the Elo from games here", () => {
    const p = createDefaultProgress();
    expect(displayElo(p)).toEqual({ value: DEFAULT_ELO, source: "Games here" });
    const linked = { ...p, linked: { chesscom: "Spunkey12", lichess: null, rating: { value: 798, site: "chesscom" as const, timeClass: "blitz", ratings: { blitz: 798 }, fetchedAt: "x" } } };
    expect(displayElo(linked)).toEqual({ value: 798, source: "Chess.com blitz" });
    // Unlinked site: the stale rating is ignored.
    expect(displayElo({ ...linked, linked: { ...linked.linked, chesscom: null } }).value).toBe(DEFAULT_ELO);
  });

  it("reads rapid, blitz and bullet and shows rapid first", () => {
    const cc = parseChessComStats({
      chess_rapid: { last: { rating: 950 } },
      chess_blitz: { last: { rating: 805 } },
      chess_bullet: { last: { rating: 700 } },
      chess_daily: { last: { rating: 1400 } },
    });
    expect(cc).toEqual({ rapid: 950, blitz: 805, bullet: 700 });
    expect(headline(cc)).toEqual({ value: 950, timeClass: "rapid" });
    expect(headline({ blitz: 805 })).toEqual({ value: 805, timeClass: "blitz" });
    expect(headline({})).toBeNull();
    expect(parseLichessUser({ perfs: { blitz: { rating: 1500, games: 10 }, rapid: { rating: 1600, games: 0 }, puzzle: { rating: 2000, games: 900 } } })).toEqual({ blitz: 1500 });
  });

  it("old saved ratings without the per-time-control list still load", () => {
    const p = normalizeProgress({ linked: { chesscom: "a", rating: { value: 800, site: "chesscom", timeClass: "blitz", fetchedAt: "x" } } });
    expect(p.linked.rating?.ratings).toEqual({ blitz: 800 });
  });

  it("merge keeps the account's link and the Elo of the copy with more games", () => {
    const cloud = { ...createDefaultProgress(), linked: { chesscom: "a", lichess: null, rating: null } };
    const local = applyGameResult(createDefaultProgress(), game).data;
    const merged = mergeProgress(cloud, local);
    expect(merged.linked.chesscom).toBe("a");
    expect(merged.gameRating).toBe(local.gameRating);
  });
});

describe("account helpers", () => {
  it("detects a saved Supabase sign-in", () => {
    const store = (entries: Record<string, string>) => ({
      length: Object.keys(entries).length,
      key: (i: number) => Object.keys(entries)[i] ?? null,
      getItem: (k: string) => entries[k] ?? null,
    });
    expect(hasStoredSession(store({ "sb-abc-auth-token": "{}" }))).toBe(true);
    expect(hasStoredSession(store({ "64squares.progress.v1": "{}" }))).toBe(false);
  });

  it("recognises a missing database column", () => {
    expect(isMissingColumn({ code: "PGRST204", message: "Could not find the 'elo' column" })).toBe(true);
    expect(isMissingColumn({ code: "42501", message: "permission denied" })).toBe(false);
  });
});
