import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageNotes } from "@/components/ui/PageNotes";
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
        <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-ink-700/40" />}>
          <PuzzleRush />
        </Suspense>
      </div>
      <PageNotes>
        <h2>What Puzzle Rush trains</h2>
        <p>
          Rush tests pattern recognition: how many ideas you see at once, without working them out. The first puzzles are easy on
          purpose. As the run goes on, they get harder, and at some point you have to choose between speed and certainty.
        </p>
        <h2>How to get a better score</h2>
        <ul>
          <li>Go quickly through the easy ones, but still look at the whole board. Careless mistakes there cost the most.</li>
          <li>Check whose turn it is and which way the board is facing before anything else.</li>
          <li>Look for mate first. Many early puzzles end in one or two moves.</li>
          <li>With two mistakes on the board, slow down. The third one ends the run.</li>
        </ul>
        <h2>Don&apos;t only play Rush</h2>
        <p>
          It is the most entertaining mode, and that is also its danger. You get faster at patterns you already know, but you
          learn few new ones. When you notice that you keep failing at the same kind of position, stop and study that theme in
          the <Link href="/puzzles/themes">Tactics Academy</Link>. Your next score will show the difference.
        </p>
      </PageNotes>
    </div>
  );
}
