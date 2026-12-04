import type { Difficulty } from "./puzzles";

export type StepTarget =
  | { kind: "puzzles"; difficulty: Difficulty; count: number }
  | { kind: "opening"; slug: string; lessonIds?: string[] }
  | { kind: "daily"; count: number }
  | { kind: "rating"; value: number };

export interface PathStep {
  id: string;
  title: string;
  description: string;
  href: string;
  target: StepTarget;
}

export interface LearningPath {
  id: "beginner" | "intermediate" | "advanced";
  title: string;
  level: Difficulty;
  ratingRange: string;
  description: string;
  outcomes: string[];
  steps: PathStep[];
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: "beginner",
    title: "Foundations",
    level: "Beginner",
    ratingRange: "Up to 1000",
    description: "Learn the essential mating patterns, simple tactics and two easy-to-play openings.",
    outcomes: ["Spot back-rank and queen mates", "Use forks and pins", "A complete White repertoire"],
    steps: [
      {
        id: "b-mates",
        title: "Checkmate patterns",
        description: "Solve 5 beginner puzzles: back-rank, Arabian and queen mates.",
        href: "/puzzles?level=Beginner",
        target: { kind: "puzzles", difficulty: "Beginner", count: 5 },
      },
      {
        id: "b-italian",
        title: "Your first opening: the Italian Game",
        description: "Study the Italian Game sample course.",
        href: "/openings/italian",
        target: { kind: "opening", slug: "italian" },
      },
      {
        id: "b-london",
        title: "A system for 1.d4: the London",
        description: "Learn a set-up that works against almost everything.",
        href: "/openings/london",
        target: { kind: "opening", slug: "london" },
      },
      {
        id: "b-daily",
        title: "Build the habit",
        description: "Complete 3 daily puzzles.",
        href: "/puzzles/daily",
        target: { kind: "daily", count: 3 },
      },
    ],
  },
  {
    id: "intermediate",
    title: "Club Player",
    level: "Intermediate",
    ratingRange: "1000 – 1500",
    description: "Combine tactics into short combinations and build a reliable Black repertoire with the Caro-Kann.",
    outcomes: ["Two-move combinations", "Caro-Kann main lines", "Queen's Gambit ideas"],
    steps: [
      {
        id: "i-tactics",
        title: "Combinations",
        description: "Solve 5 intermediate puzzles: forks, discovered attacks and sacrifices.",
        href: "/puzzles?level=Intermediate",
        target: { kind: "puzzles", difficulty: "Intermediate", count: 5 },
      },
      {
        id: "i-caro-main",
        title: "Caro-Kann: the main lines",
        description: "Complete the Foundations, Classical and Advance lessons.",
        href: "/openings/caro-kann",
        target: { kind: "opening", slug: "caro-kann", lessonIds: ["ck-foundations", "ck-classical", "ck-advance"] },
      },
      {
        id: "i-qg",
        title: "The Queen's Gambit",
        description: "Study the Queen's Gambit sample course.",
        href: "/openings/queens-gambit",
        target: { kind: "opening", slug: "queens-gambit" },
      },
      {
        id: "i-french",
        title: "Understand the French",
        description: "Learn the pawn-chain battles of the French Defence.",
        href: "/openings/french",
        target: { kind: "opening", slug: "french" },
      },
    ],
  },
  {
    id: "advanced",
    title: "Tournament Ready",
    level: "Advanced",
    ratingRange: "1500+",
    description: "Classic sacrificial mates, the complete Caro-Kann course and the sharp Sicilian.",
    outcomes: ["Smothered, Boden's and Anastasia's mates", "Full Caro-Kann repertoire", "Sicilian structures"],
    steps: [
      {
        id: "a-tactics",
        title: "Sacrificial mates",
        description: "Solve 4 advanced puzzles.",
        href: "/puzzles?level=Advanced",
        target: { kind: "puzzles", difficulty: "Advanced", count: 4 },
      },
      {
        id: "a-caro-full",
        title: "Caro-Kann: complete course",
        description: "Finish every lesson, including variations and common mistakes.",
        href: "/openings/caro-kann",
        target: { kind: "opening", slug: "caro-kann" },
      },
      {
        id: "a-sicilian",
        title: "The Sicilian Defence",
        description: "Study the Najdorf, Alapin and the Siberian Trap.",
        href: "/openings/sicilian",
        target: { kind: "opening", slug: "sicilian" },
      },
      {
        id: "a-rating",
        title: "Reach 1500",
        description: "Push your puzzle rating to 1500.",
        href: "/puzzles",
        target: { kind: "rating", value: 1500 },
      },
    ],
  },
];
