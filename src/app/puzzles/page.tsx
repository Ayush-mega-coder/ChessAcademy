import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PuzzleTrainer } from "@/components/puzzles/PuzzleTrainer";
import { PageNotes } from "@/components/ui/PageNotes";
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
      <PageNotes>
        <h2>How to use the puzzle trainer</h2>
        <p>
          Each position has one best move for the side to play, and you find it on the board. Your first attempt at a puzzle
          counts towards your rating, so treat it like a move in a real game: look at the whole board, decide, then play.
        </p>
        <ul>
          <li>Look at checks, captures and threats first, in that order.</li>
          <li>Find your opponent&apos;s strongest reply before you move, not after.</li>
          <li>If you are stuck, take a break from your favourite idea and look at a different piece.</li>
          <li>Use a hint when you have really tried. A hint after ten seconds teaches you nothing.</li>
        </ul>
        <h2>Which type of training should you choose?</h2>
        <p>
          This page is for careful solving. If you want to learn one idea properly, go to the{" "}
          <Link href="/puzzles/themes">Tactics Academy</Link>, where every theme has a written guide and a worked example. If you
          want to find out how quickly you recognise patterns, try <Link href="/puzzles/rush">Puzzle Rush</Link>. And if you only
          have two minutes, the <Link href="/puzzles/daily">daily puzzle</Link> is enough.
        </p>
        <p>
          A good mix for most players is a lot of theme training, some careful solving, and a Puzzle Rush now and then as a test.
          Our article on <Link href="/articles/how-to-calculate">how to calculate</Link> explains the thinking process in more detail.
        </p>
      </PageNotes>
    </div>
  );
}
