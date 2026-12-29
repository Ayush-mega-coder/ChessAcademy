"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PUZZLES, PUZZLE_THEMES, type Difficulty } from "@/data/puzzles";
import { PuzzleSolver } from "./PuzzleSolver";
import { useProgress } from "@/lib/progress/useProgress";
import { Icon } from "@/components/ui/Icon";

const LEVELS: ("All" | Difficulty)[] = ["All", "Beginner", "Intermediate", "Advanced"];

function parseLevel(value: string | null): "All" | Difficulty {
  return LEVELS.includes(value as Difficulty) ? (value as Difficulty) : "All";
}

export function PuzzleTrainer() {
  const params = useSearchParams();
  const [level, setLevel] = useState<"All" | Difficulty>(() => parseLevel(params.get("level")));
  const [theme, setTheme] = useState<string>("All");
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [session, setSession] = useState({ solved: 0, attempted: 0 });
  const { progress, hydrated } = useProgress();

  // The page is kept when it is left, so a link to another level has to change the level here.
  const linkLevel = params.get("level");
  const [seenLink, setSeenLink] = useState(linkLevel);
  if (linkLevel !== seenLink) {
    setSeenLink(linkLevel);
    if (linkLevel) {
      setLevel(parseLevel(linkLevel));
      setTheme("All");
      setCurrentId(null);
    }
  }

  const list = useMemo(
    () =>
      PUZZLES.filter((p) => (level === "All" || p.difficulty === level) && (theme === "All" || p.themes.includes(theme))).sort(
        (a, b) => a.rating - b.rating,
      ),
    [level, theme],
  );

  // Default to the first unsolved puzzle in the filtered list.
  const firstUnsolved = list.find((p) => !(hydrated && progress.puzzles[p.id]?.solved)) ?? list[0];
  const current = list.find((p) => p.id === currentId) ?? firstUnsolved;

  const next = () => {
    if (!current) return;
    const idx = list.findIndex((p) => p.id === current.id);
    const after = [...list.slice(idx + 1), ...list.slice(0, idx)];
    const target = after.find((p) => !progress.puzzles[p.id]?.solved) ?? after[0] ?? current;
    setCurrentId(target.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="order-2 space-y-4 xl:order-1">
        <div className="glass rounded-2xl p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">Difficulty</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {LEVELS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => {
                  setLevel(l);
                  setCurrentId(null);
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  level === l ? "bg-azure-500 text-white" : "bg-ink-700/70 text-fog-300 hover:bg-ink-600"
                }`}
                data-testid={`level-${l}`}
              >
                {l}
              </button>
            ))}
          </div>
          <label htmlFor="theme" className="mt-4 block text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">
            Theme
          </label>
          <select
            id="theme"
            value={theme}
            onChange={(e) => {
              setTheme(e.target.value);
              setCurrentId(null);
            }}
            className="mt-2 w-full rounded-lg bg-ink-900/80 px-3 py-2 text-sm text-fog-100 ring-1 ring-white/10 focus:outline-none focus:ring-azure-400"
          >
            <option>All</option>
            {PUZZLE_THEMES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="glass rounded-2xl p-2">
          <p className="px-2 pb-2 pt-2 text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">
            {list.length} puzzles
          </p>
          <ul className="scroll-thin max-h-[420px] space-y-1 overflow-y-auto">
            {list.map((p) => {
              const rec = hydrated ? progress.puzzles[p.id] : undefined;
              const active = current?.id === p.id;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setCurrentId(p.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition ${
                      active ? "bg-azure-500/15 ring-1 ring-azure-400/30" : "hover:bg-white/5"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] ${
                        rec?.solved ? "bg-success/20 text-success" : rec ? "bg-danger/15 text-danger" : "bg-ink-600 text-fog-400"
                      }`}
                    >
                      {rec?.solved ? <Icon name="check" className="h-3.5 w-3.5" /> : rec ? "✕" : ""}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-fog-100">{p.title}</span>
                      <span className="text-[11px] text-fog-500">
                        {p.difficulty} · {p.rating}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>
      <div className="order-1 xl:order-2">
        {current ? (
          <PuzzleSolver
            key={current.id}
            puzzle={current}
            onNext={next}
            sessionScore={session}
            onFinished={(solved) => {
              // Pin the puzzle so the "first unsolved" default doesn't jump away once it is solved.
              setCurrentId(current.id);
              setSession((s) => ({ solved: s.solved + (solved ? 1 : 0), attempted: s.attempted + 1 }));
            }}
          />
        ) : (
          <p className="text-fog-300">No puzzles match these filters.</p>
        )}
      </div>
    </div>
  );
}
