import type { Metadata } from "next";
import { Suspense } from "react";
import { PlayerReport } from "@/components/report/PlayerReport";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "My Chess Report",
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
    </div>
  );
}
