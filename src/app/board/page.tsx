import type { Metadata } from "next";
import { AnalysisBoard } from "@/components/board/AnalysisBoard";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Analysis Board",
  description: "Play through positions, import and export FEN and PGN, undo moves and flip the board.",
};

export default function BoardPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Analysis board"
        title="Explore any position"
        description="Drag or tap to move. Every move is checked for legality, promotions offer a piece choice, and you can import or export FEN and PGN."
      />
      <div className="mt-8">
        <AnalysisBoard />
      </div>
    </div>
  );
}
