import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ThemeGrid } from "@/components/puzzles/ThemeGrid";
import { PuzzleModes } from "@/components/puzzles/PuzzleModes";
import { LIBRARY_SIZE } from "@/data/library";
import { THEMES } from "@/lib/puzzles/themes";

export const metadata: Metadata = {
  title: "Tactics Academy",
  description: "Train chess tactics by theme: forks, pins, skewers, discovered attacks, sacrifices and checkmate patterns.",
};

export default function ThemesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Tactics Academy"
        title="Train one idea at a time"
        description={`${LIBRARY_SIZE.toLocaleString("en")} puzzles from real games across ${THEMES.length} themes. Puzzles adapt to your rating, and your weakest themes are tracked automatically.`}
      />
      <div className="mt-6">
        <PuzzleModes active="themes" />
      </div>
      <div className="mt-10">
        <ThemeGrid />
      </div>
    </div>
  );
}
