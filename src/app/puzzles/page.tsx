import type { Metadata } from "next";
import { Suspense } from "react";
import { PuzzleTrainer } from "@/components/puzzles/PuzzleTrainer";
import { PageHeader } from "@/components/ui/PageHeader";
import { PuzzleModes } from "@/components/puzzles/PuzzleModes";

export const metadata: Metadata = {
  title: "Puzzle Trainer",
  description: "Solve tactical chess puzzles by theme and difficulty. Hints, explanations and an Elo-style puzzle rating.",
};

export default function PuzzlesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Classic puzzles"
        title="Sharpen your tactics"
        description="Find the best move for the side to play. Solve cleanly (no hints, no mistakes) to gain rating — your first attempt at each puzzle counts."
      />
      <div className="mt-6">
        <PuzzleModes active="classic" />
      </div>
      <div className="mt-8">
        <Suspense fallback={<div className="aspect-square max-w-[640px] animate-pulse rounded-xl bg-ink-700/50" />}>
          <PuzzleTrainer />
        </Suspense>
      </div>
    </div>
  );
}
