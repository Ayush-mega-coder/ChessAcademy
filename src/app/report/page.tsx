import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PlayerReport } from "@/components/report/PlayerReport";
import { PageNotes } from "@/components/ui/PageNotes";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Analyse Your Last 20 Chess.com Games Free",
  description:
    "Analyse your last 10 or 20 Chess.com or Lichess games with Stockfish and get a report: accuracy, mistakes, strengths, weaknesses, openings, endgames, time management and personal tips.",
};

export default function ReportPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Game report"
        title="What your games say about you"
        description="Stockfish analyses your last 10 or 20 games and finds your strong points, your weaknesses, your best and worst openings — then tells you what to practise. Free with an account."
      />
      <div className="mt-8">
        <Suspense>
          <PlayerReport />
        </Suspense>
      </div>
      <PageNotes>
        <h2>What the report shows you</h2>
        <p>
          One game tells you what went wrong that day. Ten or twenty games show you what goes wrong every time. The report takes
          your recent games, checks each move with the Stockfish engine and puts the results together: accuracy, typical mistakes,
          your openings, how you play endgames and how you use your time.
        </p>
        <h2>How to read it</h2>
        <ul>
          <li>Start with your weakest area and leave the rest for later. Working on one thing at a time gives quicker results.</li>
          <li>Look at openings by result and by position. An opening can score badly only because you lose the endings after it.</li>
          <li>Compare mistakes with your clock. Errors played in two seconds need a different cure from errors after long thought.</li>
          <li>Don&apos;t worry about one bad game. Look for the things that repeat.</li>
        </ul>
        <h2>What to do next</h2>
        <p>
          Pick one theme from the report and train it for a week in the <Link href="/puzzles/themes">Tactics Academy</Link> or the{" "}
          <Link href="/endgames">endgame trainer</Link>. Play another ten games, then run the report again and compare. If you want
          to go deeper into a single game, our guide on{" "}
          <Link href="/articles/how-to-analyse-your-own-games">analysing your own games</Link> takes you through it step by step.
        </p>
        <p>
          Accuracy numbers depend on the type of game as well as on your play. A quiet draw often scores higher than a wild win, so
          compare games of a similar kind.
        </p>
      </PageNotes>
    </div>
  );
}
