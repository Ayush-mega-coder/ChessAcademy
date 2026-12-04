import { PUZZLES } from "@/data/puzzles";
import { OPENINGS } from "@/data/openings";
import type { LearningPath, PathStep } from "@/data/paths";
import { DEFAULT_RATING, type ProgressData } from "./types";

export interface StepProgress {
  done: number;
  total: number;
  complete: boolean;
}

export function stepProgress(data: ProgressData, step: PathStep): StepProgress {
  const t = step.target;
  let done = 0;
  let total = 1;
  switch (t.kind) {
    case "puzzles": {
      const ids = new Set(PUZZLES.filter((p) => p.difficulty === t.difficulty).map((p) => p.id));
      total = Math.min(t.count, ids.size);
      done = Object.entries(data.puzzles).filter(([id, r]) => r.solved && ids.has(id)).length;
      break;
    }
    case "opening": {
      const ids = t.lessonIds ?? OPENINGS.find((o) => o.slug === t.slug)?.lessons.map((l) => l.id) ?? [];
      const rec = data.openings[t.slug] ?? {};
      total = ids.length;
      done = ids.filter((id) => rec[id]?.studied || rec[id]?.practiced).length;
      break;
    }
    case "daily":
      total = t.count;
      done = Object.keys(data.dailyCompleted).length;
      break;
    case "rating":
      total = t.value - DEFAULT_RATING;
      done = Math.max(0, data.puzzleRating - DEFAULT_RATING);
      break;
  }
  done = Math.min(done, total);
  return { done, total, complete: total > 0 && done >= total };
}

export function pathProgress(data: ProgressData, path: LearningPath): number {
  if (!path.steps.length) return 0;
  const sum = path.steps.reduce((acc, s) => {
    const p = stepProgress(data, s);
    return acc + (p.total ? p.done / p.total : 0);
  }, 0);
  return (sum / path.steps.length) * 100;
}
