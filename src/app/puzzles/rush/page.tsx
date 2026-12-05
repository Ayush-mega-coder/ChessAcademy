import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { PuzzleRush } from "@/components/puzzles/PuzzleRush";
import { PuzzleModes } from "@/components/puzzles/PuzzleModes";

export const metadata: Metadata = {
  title: "Puzzle Rush",
  description: "Solve as many chess puzzles as you can before time runs out. 3-minute, 5-minute and survival modes.",
};

export default function RushPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader eyebrow="Puzzle Rush" title="Beat the clock" description="Puzzles get harder as you go. Three mistakes and the run is over." />
      <div className="mt-6 hidden sm:block">
        <PuzzleModes active="rush" />
      </div>
      <div className="mt-6">
        <PuzzleRush />
      </div>
    </div>
  );
}
