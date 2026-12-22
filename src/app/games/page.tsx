import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { GameCards } from "@/components/games/GameCards";

export const metadata: Metadata = {
  title: "Famous Games",
  description: "Replay the most famous chess games ever played — the Opera Game, the Immortal Game, Fischer's Game of the Century, Kasparov's Immortal and more.",
};

export default function GamesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader eyebrow="Famous games" title="Learn from the legends" description="Replay the classics move by move, or guess the winner's moves yourself." />
      <div className="mt-8">
        <GameCards />
      </div>
      <section className="mt-14 max-w-3xl leading-relaxed text-fog-300">
        <h2 className="font-display text-2xl font-semibold text-fog-50">How to study a classic game</h2>
        <p className="mt-3">
          Don&apos;t click straight to the end. Play through the opening quickly, then slow down at the first move marked
          with a note. Before you read it, ask what the move threatens and what the other side would like to play.
        </p>
        <p className="mt-3">
          On your second pass, use <strong className="text-fog-100">Guess the move</strong>. You play the winner&apos;s side
          and look for each move yourself. Your score matters less than the moves you didn&apos;t consider: those show you
          which ideas are missing from your own games.
        </p>
        <p className="mt-3">
          New to old games? Start with the Opera Game for development, then Rubinstein&apos;s Immortal for attack, and
          Fischer&apos;s win over Spassky for quiet pressure.
        </p>
      </section>
    </div>
  );
}
