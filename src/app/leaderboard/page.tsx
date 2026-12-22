import { PageHeader } from "@/components/ui/PageHeader";
import { Leaderboard } from "@/components/account/Leaderboard";

export const metadata = { title: "Leaderboard", description: "Top players by puzzle rating, Puzzle Rush score and training streak.", robots: { index: false, follow: true } };

export default function LeaderboardPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageHeader eyebrow="Community" title="Leaderboard" description="Top 50 players. Updated as people train." />
      <div className="mt-8">
        <Leaderboard />
      </div>
    </div>
  );
}
