"use client";

import { useRouter } from "next/navigation";
import { PuzzleSolver } from "./PuzzleSolver";
import { dailyPuzzle } from "@/lib/puzzles/daily";
import { useToday } from "@/lib/progress/useToday";
import { useProgress } from "@/lib/progress/useProgress";
import { currentStreak } from "@/lib/progress/selectors";
import { FlameIcon } from "@/components/layout/Navbar";

export function DailyPuzzle() {
  const today = useToday();
  const router = useRouter();
  const { progress, hydrated } = useProgress();

  if (!today) {
    return <div className="aspect-square max-w-[640px] animate-pulse rounded-xl bg-ink-700/50" />;
  }

  const puzzle = dailyPuzzle(today);
  const completed = hydrated && Boolean(progress.dailyCompleted[today]);
  const streak = hydrated ? currentStreak(progress, today) : 0;
  const label = new Date(`${today}T12:00:00`).toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" });

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3 text-sm">
        <span className="rounded-full bg-ink-700/70 px-3 py-1 text-fog-200 ring-1 ring-white/10">{label}</span>
        <span className="flex items-center gap-1.5 rounded-full bg-gold/10 px-3 py-1 text-gold ring-1 ring-gold/25">
          <FlameIcon /> {streak}-day streak
        </span>
        {completed && (
          <span className="rounded-full bg-success/10 px-3 py-1 text-success ring-1 ring-success/25" data-testid="daily-complete">
            ✓ Today&apos;s puzzle completed — come back tomorrow!
          </span>
        )}
      </div>
      <PuzzleSolver key={puzzle.id} puzzle={puzzle} isDaily onNext={() => router.push("/puzzles")} nextLabel="More puzzles" />
    </div>
  );
}
