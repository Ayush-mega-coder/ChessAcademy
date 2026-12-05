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
    </div>
  );
}
