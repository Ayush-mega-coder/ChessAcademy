import type { Metadata } from "next";
import { DailyPuzzle } from "@/components/puzzles/DailyPuzzle";
import { PageHeader } from "@/components/ui/PageHeader";
import { PuzzleModes } from "@/components/puzzles/PuzzleModes";

export const metadata: Metadata = {
  title: "Daily Puzzle",
  description: "One new chess puzzle every day. Keep your streak alive.",
};

export default function DailyPuzzlePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader eyebrow="Daily puzzle" title="Today's challenge" description="Everyone gets the same position today. Solve it to extend your streak." />
      <div className="mt-6">
        <PuzzleModes active="daily" />
      </div>
      <div className="mt-6">
        <DailyPuzzle />
      </div>
    </div>
  );
}
