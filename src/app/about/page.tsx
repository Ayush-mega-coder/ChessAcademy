import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Prose } from "@/components/ui/Prose";
import { OPENINGS } from "@/data/openings";
import { ENDGAMES } from "@/data/endgames";
import { THEMES } from "@/lib/puzzles/themes";
import { FAMOUS_GAMES } from "@/data/games";

export const metadata: Metadata = {
  title: "About",
  description: "What 64 Squares is, who it is for and how it helps you improve at chess.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader eyebrow="About" title="About 64 Squares" description="Free chess training, one move at a time." />
      <Prose>
        <h2>What this site is</h2>
        <p>
          64 Squares is a free place to get better at chess. Instead of just playing game after game, you train
          the skills that win games: spotting tactics, knowing your openings, converting endgames and learning
          from your own mistakes.
        </p>
        <h2>What you can do here</h2>
        <ul>
          <li>
            <Link href="/puzzles">Solve puzzles</Link> — a daily puzzle, Puzzle Rush, and {THEMES.length} tactical
            themes from forks to smothered mates.
          </li>
          <li>
            <Link href="/openings">Learn openings</Link> — {OPENINGS.length} courses with move-by-move explanations,
            common traps and a practice mode.
          </li>
          <li>
            <Link href="/endgames">Drill endgames</Link> — {ENDGAMES.length} essential positions to play out against
            Stockfish.
          </li>
          <li>
            <Link href="/games">Study famous games</Link> — {FAMOUS_GAMES.length} classics with commentary.
          </li>
          <li>
            <Link href="/board">Analyse your games</Link> — paste a game from Chess.com or Lichess and get move
            accuracy, mistakes and best moves from the Stockfish engine.
          </li>
          <li>
            <Link href="/play">Play</Link> — against the computer or a friend online.
          </li>
        </ul>
        <h2>Who it is for</h2>
        <p>
          Beginners who want a clear path, and club players who want structured practice. The learning paths on the{" "}
          <Link href="/learn">Learn</Link> page tell you what to work on next.
        </p>
        <h2 id="author">Who runs it</h2>
        <p>
          Hi, I&apos;m Ayush Purohit, and I run 64 Squares. I love chess, and I love creating content about it. This site is
          where I bring the two together: puzzles, lessons and guides that anyone can use for free.
        </p>
        <p>
          If something here helped you, or you spotted a mistake, <Link href="/contact">write to me</Link>.
        </p>
        <h2>Credits</h2>
        <p>
          Library puzzles come from the open Lichess puzzle database, and analysis runs on the open-source Stockfish
          engine.
        </p>
        <h2>Get in touch</h2>
        <p>
          Ideas, bugs or questions? Use the <Link href="/contact">contact page</Link>.
        </p>
      </Prose>
    </div>
  );
}
