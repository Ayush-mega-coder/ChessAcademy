import type { Metadata } from "next";
import { GameAnalysis } from "@/components/analysis/GameAnalysis";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Analysis Board",
  description:
    "Import a PGN or your Chess.com / Lichess games and get a full game report: accuracy, brilliant and great moves, book moves, inaccuracies, mistakes and blunders, with live Stockfish lines.",
};

export default function BoardPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Analysis board"
        title="Analyse your games"
        description="Paste a PGN or pull in your Chess.com or Lichess games, then get a move-by-move report from Stockfish — or just explore any position with the live engine. Free with an account."
      />
      <div className="mt-8">
        <GameAnalysis />
      </div>
    </div>
  );
}
