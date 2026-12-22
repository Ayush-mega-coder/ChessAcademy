import type { Metadata } from "next";
import Link from "next/link";
import { LearningPaths } from "@/components/dashboard/LearningPaths";
import { PageHeader } from "@/components/ui/PageHeader";
import { Icon } from "@/components/ui/Icon";
import { OPENINGS } from "@/data/openings";
import { ENDGAMES } from "@/data/endgames";
import { THEMES } from "@/lib/puzzles/themes";
import { FAMOUS_GAMES } from "@/data/games";

export const metadata: Metadata = {
  title: "Learn Chess",
  description: "Beginner, intermediate and advanced chess learning paths, plus opening courses, endgame drills and tactics by theme.",
};

const TOPICS = [
  { href: "/openings", icon: "book", title: "Openings", text: `${OPENINGS.length} courses with move-by-move lessons and a practice mode.` },
  { href: "/puzzles/themes", icon: "target", title: "Tactics", text: `${THEMES.length} themes, from forks to smothered mates.` },
  { href: "/endgames", icon: "crown", title: "Endgames", text: `${ENDGAMES.length} essential positions to play out against Stockfish.` },
  { href: "/games", icon: "trophy", title: "Famous games", text: `${FAMOUS_GAMES.length} classics from Morphy to Gukesh.` },
  { href: "/articles", icon: "book", title: "Articles", text: "Short guides on blunders, plans and training." },
];

export default function LearnPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader eyebrow="Learn" title="Pick your path" description="Follow a path, or jump straight into a topic. Everything you do counts towards your daily goal." />
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {TOPICS.map((t) => (
          <Link key={t.href} href={t.href} className="glass group flex items-center gap-4 rounded-2xl p-4 transition hover:ring-1 hover:ring-azure-400/40">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-azure-500/15 text-azure-300">
              <Icon name={t.icon} className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block font-semibold text-fog-50 group-hover:text-azure-200">{t.title}</span>
              <span className="block text-xs text-fog-400">{t.text}</span>
            </span>
          </Link>
        ))}
      </div>
      <h2 className="mt-12 font-display text-2xl font-semibold text-fog-50">Learning paths</h2>
      <div className="mt-6">
        <LearningPaths />
      </div>
    </div>
  );
}
