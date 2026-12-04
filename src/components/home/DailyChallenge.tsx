"use client";

import { MiniBoard } from "@/components/board/MiniBoard";
import { Badge, difficultyTone } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { dailyPuzzle } from "@/lib/puzzles/daily";
import { useProgress } from "@/lib/progress/useProgress";
import { useToday } from "@/lib/progress/useToday";

export function DailyChallenge() {
  const today = useToday();
  const { progress, hydrated } = useProgress();
  const puzzle = today ? dailyPuzzle(today) : null;
  const solved = hydrated && today ? Boolean(progress.dailyCompleted[today]) : false;
  const orientation = puzzle?.fen.split(" ")[1] === "b" ? "black" : "white";

  return (
    <div className="glass grid gap-8 overflow-hidden rounded-3xl p-6 sm:p-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-center">
      <div className="mx-auto w-full max-w-sm">
        {puzzle ? (
          <MiniBoard fen={puzzle.fen} orientation={orientation} className="shadow-2xl shadow-black/40" />
        ) : (
          <div className="aspect-square animate-pulse rounded-lg bg-ink-700/60" />
        )}
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-azure-400">Daily challenge</p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fog-50 sm:text-4xl">
          {puzzle ? puzzle.title : "Today's puzzle"}
        </h2>
        <p className="mt-3 text-fog-300">{puzzle ? puzzle.goal : "Loading today's position…"}</p>
        {puzzle && (
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge tone={difficultyTone(puzzle.difficulty)}>{puzzle.difficulty}</Badge>
            <Badge tone="neutral">Rating {puzzle.rating}</Badge>
            {puzzle.themes.map((t) => (
              <Badge key={t} tone="blue">
                {t}
              </Badge>
            ))}
          </div>
        )}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <LinkButton href="/puzzles/daily" size="lg">
            {solved ? "Review today's puzzle" : "Solve today's puzzle"}
          </LinkButton>
          {solved && <span className="text-sm font-medium text-success">✓ Completed today</span>}
        </div>
        <p className="mt-4 text-xs text-fog-500">A new puzzle every day — the same for every player.</p>
      </div>
    </div>
  );
}
