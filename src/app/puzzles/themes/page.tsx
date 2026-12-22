import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ThemeGrid } from "@/components/puzzles/ThemeGrid";
import { PuzzleModes } from "@/components/puzzles/PuzzleModes";
import { LIBRARY_SIZE } from "@/data/library";
import Link from "next/link";
import { THEME_GUIDES } from "@/data/themeGuides";
import { THEMES } from "@/lib/puzzles/themes";

export const metadata: Metadata = {
  title: "Tactics Academy",
  description: "Train chess tactics by theme: forks, pins, skewers, discovered attacks, sacrifices and checkmate patterns.",
};

export default function ThemesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Tactics Academy"
        title="Train one idea at a time"
        description={`${LIBRARY_SIZE.toLocaleString("en")} puzzles from real games across ${THEMES.length} themes. Puzzles adapt to your rating, and your weakest themes are tracked automatically.`}
      />
      <div className="mt-6">
        <PuzzleModes active="themes" />
      </div>
      <div className="mt-10">
        <ThemeGrid />
      </div>
      <section className="mt-14 max-w-3xl leading-relaxed text-fog-300">
        <h2 className="font-display text-2xl font-semibold text-fog-50">How to train by theme</h2>
        <p className="mt-3">
          Pick one theme and stay with it for a week. Solving twenty forks in a row teaches your eye the shape of a fork;
          twenty mixed puzzles mostly test what you already know. Switch to Puzzle Rush afterwards to check whether you
          can spot the idea when nobody tells you it is there.
        </p>
        <p className="mt-3">
          Take your time. Name the target, work out the whole line including your opponent&apos;s best reply, and only then
          move. A wrong first guess is worth more than a lucky one if you stop to see why it failed.
        </p>
        <h3 className="mt-6 font-semibold text-fog-100">Themes with a written guide and a worked example</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {THEMES.filter((t) => THEME_GUIDES[t.key]).map((t) => (
            <li key={t.key}>
              <Link href={`/puzzles/themes/${t.key}#guide`} className="inline-block rounded-lg bg-ink-700/70 px-3 py-1.5 text-sm text-fog-100 ring-1 ring-white/10 hover:ring-azure-400/40">
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
