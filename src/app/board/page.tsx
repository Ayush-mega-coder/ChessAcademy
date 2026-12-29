import type { Metadata } from "next";
import { GameAnalysis } from "@/components/analysis/GameAnalysis";
import { PageHeader } from "@/components/ui/PageHeader";
import { ANALYSIS_NEEDS_SIGN_IN } from "@/lib/features";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Free Chess Game Analysis with Stockfish",
  description:
    "Import a PGN or your Chess.com / Lichess games and get a full game report: accuracy, brilliant and great moves, book moves, inaccuracies, mistakes and blunders, with live Stockfish lines.",
};

export default function BoardPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Analysis board"
        title="Analyse your games"
        description={`Pick a game you played here, on Chess.com or on Lichess, or paste a PGN. Get a move-by-move report from Stockfish, or explore any position. ${ANALYSIS_NEEDS_SIGN_IN ? "Free with an account." : "Free, no account needed."}`}
      >
        <LinkButton href="/report" variant="secondary">Report on my last 20 games →</LinkButton>
      </PageHeader>
      <div className="mt-8">
        <GameAnalysis />
      </div>
    </div>
  );
}
