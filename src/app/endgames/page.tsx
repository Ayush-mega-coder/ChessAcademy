import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { EndgameList } from "@/components/endgames/EndgameList";

export const metadata: Metadata = {
  title: "Endgame Trainer",
  description: "Learn the essential chess endgames by playing them out against Stockfish: basic mates, king and pawn, Lucena and Philidor.",
};

export default function EndgamesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Endgame trainer"
        title="Win the won positions"
        description="Each drill teaches one essential endgame. Read the idea, then play it out against full-strength Stockfish until you can do it every time."
      />
      <div className="mt-8">
        <EndgameList />
      </div>
    </div>
  );
}
