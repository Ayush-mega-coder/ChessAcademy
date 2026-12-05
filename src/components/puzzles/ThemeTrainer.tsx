"use client";

import { useEffect, useMemo, useState } from "react";
import type { Difficulty } from "@/data/puzzles";
import { PuzzleSolver } from "./PuzzleSolver";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { loadTheme, toPuzzle, type LibraryPuzzle } from "@/lib/puzzles/library";
import { useProgress } from "@/lib/progress/useProgress";

const LEVELS: ("Adaptive" | Difficulty)[] = ["Adaptive", "Beginner", "Intermediate", "Advanced"];
const RANGES: Record<Difficulty, [number, number]> = {
  Beginner: [1000, 1399],
  Intermediate: [1400, 1899],
  Advanced: [1900, 4000],
};
/** Adaptive puzzles sit a bit above the player's rating so they stretch them. */
const STRETCH = 200;

export function ThemeTrainer({ themeKey, label }: { themeKey: string; label: string }) {
  const { progress, hydrated } = useProgress();
  const [puzzles, setPuzzles] = useState<LibraryPuzzle[] | null>(null);
  const [error, setError] = useState(false);
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("Adaptive");
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [session, setSession] = useState({ solved: 0, attempted: 0 });

  useEffect(() => {
    loadTheme(themeKey).then(setPuzzles, () => setError(true));
  }, [themeKey]);

  const done = useMemo(
    () => (puzzles ?? []).filter((p) => hydrated && progress.puzzles[`li-${p.i}`]?.solved).length,
    [puzzles, progress.puzzles, hydrated],
  );

  // Pick the unplayed puzzle closest to the player's rating (or inside the chosen band).
  const pick = (exclude: string[] = []): LibraryPuzzle | null => {
    if (!puzzles?.length) return null;
    const fresh = puzzles.filter((p) => !progress.puzzles[`li-${p.i}`] && !exclude.includes(p.i));
    const pool = fresh.length ? fresh : puzzles.filter((p) => !exclude.includes(p.i));
    if (level !== "Adaptive") {
      const [lo, hi] = RANGES[level];
      const inBand = pool.filter((p) => p.r >= lo && p.r <= hi);
      if (inBand.length) return inBand[(exclude.length * 7) % inBand.length];
    }
    const target = progress.puzzleRating + STRETCH;
    const sorted = [...pool].sort((a, b) => Math.abs(a.r - target) - Math.abs(b.r - target));
    return sorted[0] ?? puzzles[0];
  };

  const currentLp = puzzles?.find((p) => p.i === currentId) ?? (hydrated ? pick(skipped) : null);
  const puzzle = useMemo(() => (currentLp ? toPuzzle(currentLp, themeKey) : null), [currentLp, themeKey]);

  const next = () => {
    if (!currentLp) return;
    const exclude = [...skipped, currentLp.i];
    setSkipped(exclude);
    setCurrentId(pick(exclude)?.i ?? null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (error) return <p className="text-danger">Couldn&apos;t load these puzzles. Check your connection and refresh.</p>;
  if (!puzzles || !puzzle) return <div className="aspect-square w-full max-w-[640px] animate-pulse rounded-xl bg-ink-700/50" />;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="glass flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl p-3 sm:p-4">
        <div className="min-w-[200px] flex-1">
          <ProgressBar value={(done / puzzles.length) * 100} label={`${label}: ${done} of ${puzzles.length} solved`} />
        </div>
        <div className="scroll-thin -mx-1 flex gap-1.5 overflow-x-auto px-1" role="group" aria-label="Difficulty">
          {LEVELS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => {
                setLevel(l);
                setCurrentId(null);
              }}
              className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${level === l ? "bg-azure-500 text-white" : "bg-ink-700/70 text-fog-300 hover:bg-ink-600"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <PuzzleSolver
        key={puzzle.id}
        puzzle={puzzle}
        onNext={next}
        sessionScore={session}
        onFinished={(solved) => {
          setCurrentId(currentLp!.i);
          setSession((s) => ({ solved: s.solved + (solved ? 1 : 0), attempted: s.attempted + 1 }));
        }}
      />
    </div>
  );
}
