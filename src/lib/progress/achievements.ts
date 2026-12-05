import { OPENINGS } from "@/data/openings";
import { currentStreak, goalDays } from "./selectors";
import type { ProgressData } from "./types";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: "spark" | "target" | "crown" | "flame" | "book" | "trophy" | "star" | "compass" | "bolt" | "knight" | "puzzle" | "flag";
  check: (data: ProgressData, today: string) => boolean;
}

const caroKannIds = OPENINGS.find((o) => o.slug === "caro-kann")?.lessons.map((l) => l.id) ?? [];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-solve",
    title: "First Move",
    description: "Solve your first puzzle.",
    icon: "spark",
    check: (d) => d.stats.puzzlesSolved >= 1,
  },
  {
    id: "sharp-eye",
    title: "Sharp Eye",
    description: "Solve 5 puzzles cleanly — no hints, no mistakes.",
    icon: "target",
    check: (d) => d.stats.cleanSolves >= 5,
  },
  {
    id: "tactician",
    title: "Tactician",
    description: "Solve 15 different puzzles.",
    icon: "trophy",
    check: (d) => Object.values(d.puzzles).filter((p) => p.solved).length >= 15,
  },
  {
    id: "daily-devotee",
    title: "Daily Devotee",
    description: "Complete a daily puzzle.",
    icon: "star",
    check: (d) => Object.keys(d.dailyCompleted).length >= 1,
  },
  {
    id: "streak-3",
    title: "On Fire",
    description: "Reach a 3-day training streak.",
    icon: "flame",
    check: (d, today) => Math.max(d.stats.bestStreak, currentStreak(d, today)) >= 3,
  },
  {
    id: "streak-7",
    title: "Unstoppable",
    description: "Reach a 7-day training streak.",
    icon: "flame",
    check: (d, today) => Math.max(d.stats.bestStreak, currentStreak(d, today)) >= 7,
  },
  {
    id: "rating-1400",
    title: "Club Player",
    description: "Reach a puzzle rating of 1400.",
    icon: "crown",
    check: (d) => d.puzzleRating >= 1400,
  },
  {
    id: "first-lesson",
    title: "Opening Student",
    description: "Complete your first opening practice.",
    icon: "book",
    check: (d) => Object.values(d.openings).some((lessons) => Object.values(lessons).some((l) => l.practiced)),
  },
  {
    id: "explorer",
    title: "Explorer",
    description: "Study lessons from 3 different openings.",
    icon: "compass",
    check: (d) =>
      Object.values(d.openings).filter((lessons) => Object.values(lessons).some((l) => l.studied || l.practiced)).length >= 3,
  },
  {
    id: "caro-kann-graduate",
    title: "Caro-Kann Graduate",
    description: "Complete every lesson of the Caro-Kann course.",
    icon: "trophy",
    check: (d) => {
      const rec = d.openings["caro-kann"] ?? {};
      return caroKannIds.length > 0 && caroKannIds.every((id) => rec[id]?.studied || rec[id]?.practiced);
    },
  },
  {
    id: "goal-getter",
    title: "Goal Getter",
    description: "Hit your daily training goal.",
    icon: "flag",
    check: (d) => goalDays(d) >= 1,
  },
  {
    id: "rush-10",
    title: "Speed Demon",
    description: "Score 10 in any Puzzle Rush.",
    icon: "bolt",
    check: (d) => Object.values(d.rush.best).some((s) => (s ?? 0) >= 10),
  },
  {
    id: "rush-25",
    title: "Lightning Brain",
    description: "Score 25 in any Puzzle Rush.",
    icon: "bolt",
    check: (d) => Object.values(d.rush.best).some((s) => (s ?? 0) >= 25),
  },
  {
    id: "well-rounded",
    title: "Well-Rounded",
    description: "Solve puzzles from 8 different tactical themes.",
    icon: "puzzle",
    check: (d) => Object.values(d.themeStats).filter((t) => t.solved > 0).length >= 8,
  },
  {
    id: "first-game",
    title: "Game On",
    description: "Finish a game against the computer.",
    icon: "knight",
    check: (d) => d.stats.gamesPlayed >= 1,
  },
  {
    id: "first-win",
    title: "Machine Slayer",
    description: "Beat the computer.",
    icon: "trophy",
    check: (d) => d.stats.gamesWon >= 1,
  },
  {
    id: "endgame-3",
    title: "Endgame Student",
    description: "Complete 3 endgame drills.",
    icon: "crown",
    check: (d) => Object.values(d.endgames).filter((e) => e.completed).length >= 3,
  },
];

/** Returns data with any newly satisfied achievements unlocked (pure). */
export function unlockAchievements(data: ProgressData, today: string): { data: ProgressData; unlocked: Achievement[] } {
  const unlocked = ACHIEVEMENTS.filter((a) => !data.achievements[a.id] && a.check(data, today));
  if (!unlocked.length) return { data, unlocked };
  const achievements = { ...data.achievements };
  for (const a of unlocked) achievements[a.id] = today;
  return { data: { ...data, achievements }, unlocked };
}
