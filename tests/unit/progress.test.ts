import { describe, expect, it } from "vitest";
import { applyEndgameResult, applyGameResult, applyLessonResult, applyPuzzleResult, applyRushResult, POINTS } from "@/lib/progress/reducers";
import { createDefaultProgress, normalizeProgress } from "@/lib/progress/types";
import { currentStreak, dailyPoints, goalReached, longestStreak, lastWeek, themeScores } from "@/lib/progress/selectors";
import { LocalStorageProgressRepository } from "@/lib/progress/repository";
import { addDays, diffDays, todayKey } from "@/lib/progress/dates";
import { stepProgress } from "@/lib/progress/paths";
import { LEARNING_PATHS } from "@/data/paths";
import { OPENINGS } from "@/data/openings";

const base = { puzzleRating: 1200, hintUsed: false, isDaily: false, date: "2026-12-04" };

describe("dates", () => {
  it("adds and diffs days across month/year boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(diffDays("2026-12-30", "2027-01-02")).toBe(3);
  });
  it("formats local date keys", () => {
    expect(todayKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});

describe("puzzle results", () => {
  it("updates rating, stats, activity and achievements on a clean solve", () => {
    const r = applyPuzzleResult(createDefaultProgress(), { ...base, puzzleId: "p001", solved: true, clean: true });
    expect(r.data.puzzleRating).toBe(1232); // provisional K for the first puzzles
    expect(r.ratingDelta).toBe(32);
    expect(r.data.stats).toMatchObject({ puzzlesAttempted: 1, puzzlesSolved: 1, cleanSolves: 1 });
    expect(r.data.activityDays).toEqual(["2026-12-04"]);
    expect(r.unlocked.map((a) => a.id)).toContain("first-solve");
    expect(r.data.ratingHistory).toHaveLength(1);
  });

  it("only rates the first attempt of a puzzle", () => {
    const first = applyPuzzleResult(createDefaultProgress(), { ...base, puzzleId: "p001", solved: false, clean: false });
    const again = applyPuzzleResult(first.data, { ...base, puzzleId: "p001", solved: true, clean: true });
    expect(again.ratingDelta).toBe(0);
    expect(again.data.puzzles.p001).toMatchObject({ solved: true, clean: false, attempts: 2 });
  });

  it("does not mark activity for a failed puzzle", () => {
    const r = applyPuzzleResult(createDefaultProgress(), { ...base, puzzleId: "p001", solved: false, clean: false });
    expect(r.data.activityDays).toEqual([]);
  });

  it("records the daily puzzle once per day", () => {
    const r = applyPuzzleResult(createDefaultProgress(), { ...base, puzzleId: "p002", solved: true, clean: true, isDaily: true });
    expect(r.data.dailyCompleted).toEqual({ "2026-12-04": "p002" });
    expect(r.unlocked.map((a) => a.id)).toContain("daily-devotee");
  });

  it("does not mutate the previous state", () => {
    const prev = createDefaultProgress();
    const snapshot = JSON.stringify(prev);
    applyPuzzleResult(prev, { ...base, puzzleId: "p001", solved: true, clean: true });
    expect(JSON.stringify(prev)).toBe(snapshot);
  });
});

describe("lesson results", () => {
  it("tracks study and best practice score", () => {
    let d = applyLessonResult(createDefaultProgress(), { slug: "caro-kann", lessonId: "ck-classical", mode: "study", mistakes: 0, date: "2026-12-04" }).data;
    d = applyLessonResult(d, { slug: "caro-kann", lessonId: "ck-classical", mode: "practice", mistakes: 3, date: "2026-12-04" }).data;
    const r = applyLessonResult(d, { slug: "caro-kann", lessonId: "ck-classical", mode: "practice", mistakes: 1, date: "2026-12-05" });
    expect(r.data.openings["caro-kann"]["ck-classical"]).toMatchObject({ studied: true, practiced: true, bestMistakes: 1 });
    expect(r.data.activityDays).toEqual(["2026-12-04", "2026-12-05"]);
    expect(r.data.achievements["first-lesson"]).toBe("2026-12-04");
  });

  it("unlocks Caro-Kann Graduate after every lesson", () => {
    let d = createDefaultProgress();
    let unlocked: string[] = [];
    for (const l of OPENINGS[0].lessons) {
      const r = applyLessonResult(d, { slug: "caro-kann", lessonId: l.id, mode: "study", mistakes: 0, date: "2026-12-04" });
      d = r.data;
      unlocked = unlocked.concat(r.unlocked.map((a) => a.id));
    }
    expect(unlocked).toContain("caro-kann-graduate");
  });
});

describe("streaks", () => {
  it("counts consecutive days, allowing today to be pending", () => {
    const data = { activityDays: ["2026-12-01", "2026-12-02", "2026-12-03"] };
    expect(currentStreak(data, "2026-12-03")).toBe(3);
    expect(currentStreak(data, "2026-12-04")).toBe(3); // still alive today
    expect(currentStreak(data, "2026-12-05")).toBe(0); // broken
  });
  it("computes the longest streak and last week", () => {
    expect(longestStreak(["2026-11-01", "2026-11-02", "2026-11-05", "2026-11-06", "2026-11-07"])).toBe(3);
    const week = lastWeek({ activityDays: ["2026-12-04"] }, "2026-12-04");
    expect(week).toHaveLength(7);
    expect(week.at(-1)).toEqual({ key: "2026-12-04", active: true });
  });
  it("records the best streak", () => {
    let d = createDefaultProgress();
    for (const day of ["2026-12-01", "2026-12-02", "2026-12-03"]) {
      d = applyPuzzleResult(d, { ...base, date: day, puzzleId: `p00${day.slice(-1)}`, solved: true, clean: true }).data;
    }
    expect(d.stats.bestStreak).toBe(3);
    expect(d.achievements["streak-3"]).toBe("2026-12-03");
  });
});

describe("storage", () => {
  const memory = () => {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
  };

  it("round-trips progress", () => {
    const repo = new LocalStorageProgressRepository(memory());
    const d = applyPuzzleResult(createDefaultProgress(), { ...base, puzzleId: "p001", solved: true, clean: true }).data;
    repo.save(d);
    expect(repo.load()).toEqual(d);
    repo.clear();
    expect(repo.load()).toEqual(createDefaultProgress());
  });

  it("survives corrupt JSON and partial data", () => {
    const s = memory();
    s.setItem("64squares.progress.v1", "{not json");
    expect(new LocalStorageProgressRepository(s).load()).toEqual(createDefaultProgress());
    const partial = normalizeProgress({ puzzleRating: 1500, stats: { puzzlesSolved: 2 } });
    expect(partial.puzzleRating).toBe(1500);
    expect(partial.stats.puzzlesSolved).toBe(2);
    expect(partial.stats.cleanSolves).toBe(0);
    expect(normalizeProgress({ puzzleRating: "x" }).puzzleRating).toBe(1200);
  });

  it("survives a throwing storage (private mode / quota)", () => {
    const broken = { getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("quota"); }, removeItem: () => {} };
    const repo = new LocalStorageProgressRepository(broken);
    expect(() => repo.save(createDefaultProgress())).not.toThrow();
    expect(repo.load()).toEqual(createDefaultProgress());
  });
});

describe("learning paths", () => {
  it("every step target references real content", () => {
    for (const path of LEARNING_PATHS) {
      for (const step of path.steps) {
        const target = step.target;
        if (target.kind === "opening") {
          const o = OPENINGS.find((x) => x.slug === target.slug);
          expect(o, step.id).toBeDefined();
          for (const id of target.lessonIds ?? []) expect(o!.lessons.some((l) => l.id === id)).toBe(true);
        }
        expect(stepProgress(createDefaultProgress(), step).done).toBe(0);
      }
    }
  });
  it("reports puzzle step progress", () => {
    const step = LEARNING_PATHS[0].steps[0];
    const d = applyPuzzleResult(createDefaultProgress(), { ...base, puzzleId: "p001", solved: true, clean: true }).data;
    expect(stepProgress(d, step)).toMatchObject({ done: 1, total: 5, complete: false });
  });
});

describe("training modes", () => {
  it("tracks theme stats and daily goal points from puzzles", () => {
    const r = applyPuzzleResult(createDefaultProgress(), { ...base, puzzleId: "li-abc", solved: true, clean: true, themes: ["fork", "fork", "pin"] });
    expect(r.data.themeStats).toEqual({ fork: { attempts: 1, solved: 1 }, pin: { attempts: 1, solved: 1 } });
    expect(dailyPoints(r.data, base.date)).toBe(POINTS.puzzle);
    const miss = applyPuzzleResult(r.data, { ...base, puzzleId: "li-def", solved: false, clean: false, themes: ["fork"] });
    expect(miss.data.themeStats.fork).toEqual({ attempts: 2, solved: 1 });
  });

  it("ranks weakest themes first", () => {
    const data = { ...createDefaultProgress(), themeStats: { fork: { attempts: 4, solved: 4 }, pin: { attempts: 4, solved: 1 }, skewer: { attempts: 1, solved: 0 } } };
    expect(themeScores(data).map((t) => t.key)).toEqual(["pin", "fork"]);
  });

  it("keeps the best rush score per mode", () => {
    let d = applyRushResult(createDefaultProgress(), { mode: "3min", score: 12, date: base.date }).data;
    d = applyRushResult(d, { mode: "3min", score: 7, date: base.date }).data;
    expect(d.rush.best["3min"]).toBe(12);
    expect(d.rush.runs).toHaveLength(2);
    expect(d.achievements["rush-10"]).toBe(base.date);
  });

  it("records endgames and games, and unlocks the daily goal", () => {
    let d = applyEndgameResult(createDefaultProgress(), { id: "queen-mate", success: true, date: base.date }).data;
    d = applyGameResult(d, { result: "win", level: "easy", color: "w", moves: 30, date: base.date }).data;
    d = applyEndgameResult(d, { id: "rook-mate", success: false, date: base.date }).data;
    expect(d.endgames["queen-mate"]).toMatchObject({ completed: true, attempts: 1 });
    expect(d.endgames["rook-mate"]).toMatchObject({ completed: false, attempts: 1 });
    expect(d.stats).toMatchObject({ gamesPlayed: 1, gamesWon: 1, gamesDrawn: 0 });
    expect(goalReached(d, base.date)).toBe(true);
    expect(d.achievements).toHaveProperty("goal-getter");
    expect(d.achievements).toHaveProperty("first-win");
  });

  it("fills new fields when loading old saved data", () => {
    const old = { puzzleRating: 1300, stats: { puzzlesAttempted: 3 } };
    const n = normalizeProgress(old);
    expect(n.rush).toEqual({ best: {}, runs: [] });
    expect(n.themeStats).toEqual({});
    expect(n.games).toEqual([]);
    expect(n.stats.gamesPlayed).toBe(0);
  });
});
