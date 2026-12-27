import type { Metadata } from "next";
import Link from "next/link";
import { DailyPuzzle } from "@/components/puzzles/DailyPuzzle";
import { PageNotes } from "@/components/ui/PageNotes";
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
      <PageNotes>
        <h2>How to get the most from one puzzle a day</h2>
        <p>
          One position a day sounds like very little. Its value is in the way you solve it. There is no clock here and only one
          puzzle, so you can afford to look at everything before you touch a piece.
        </p>
        <p>
          Start by finding out what is unusual about the position. Is a king short of squares? Is something unprotected? Are two
          pieces standing on the same line? Then go through your checks, captures and threats, and follow each one to the end,
          including your opponent&apos;s best answer.
        </p>
        <p>
          Play the first move only when you know the second. If you are wrong, don&apos;t just click on. Ask whether you missed
          your own move or their reply, because those are two different habits to work on.
        </p>
        <h2>After you have solved it</h2>
        <p>
          Name the idea in a word or two: a fork, a pin, a back-rank mate. Then open that theme in the{" "}
          <Link href="/puzzles/themes">Tactics Academy</Link> and solve three or four more of the same kind. Seeing one idea
          several times in a row is what makes you notice it in your own games.
        </p>
        <p>
          Solving the puzzle also keeps your streak going. If you miss a day, simply start again. For a complete short session,
          see our <Link href="/articles/ten-minute-training-routine">ten-minute training routine</Link>.
        </p>
      </PageNotes>
    </div>
  );
}
