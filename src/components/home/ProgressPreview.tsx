"use client";

import Link from "next/link";
import { useProgress } from "@/lib/progress/useProgress";
import { useToday } from "@/lib/progress/useToday";
import { currentStreak, lastWeek, puzzleAccuracy } from "@/lib/progress/selectors";
import { ACHIEVEMENTS } from "@/lib/progress/achievements";
import { Icon } from "@/components/ui/Icon";
import { displayElo } from "@/lib/rating/elo";

export function ProgressPreview() {
  const { progress, hydrated } = useProgress();
  const today = useToday();
  const ready = hydrated && today;
  const streak = ready ? currentStreak(progress, today) : 0;
  const week = ready ? lastWeek(progress, today) : Array.from({ length: 7 }, (_, i) => ({ key: String(i), active: false }));
  const unlocked = Object.keys(progress.achievements).length;

  const stats = [
    { label: "Day streak", value: streak, icon: "flame", tone: "text-gold" },
    { label: "Chess Elo", value: displayElo(progress).value, icon: "crown", tone: "text-azure-300" },
    { label: "Puzzles solved", value: progress.stats.puzzlesSolved, icon: "puzzle", tone: "text-success" },
    { label: "Accuracy", value: `${puzzleAccuracy(progress)}%`, icon: "target", tone: "text-azure-200" },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="glass rounded-3xl p-6 sm:p-8">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-ink-800/60 p-4 ring-1 ring-white/5">
              <Icon name={s.icon} className={`h-5 w-5 ${s.tone}`} />
              <p className="mt-3 font-display text-3xl font-semibold tabular-nums text-fog-50">{ready ? s.value : "–"}</p>
              <p className="mt-1 text-xs text-fog-400">{s.label}</p>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">This week</p>
          <div className="flex gap-2">
            {week.map((d, i) => (
              <div key={d.key} className="flex flex-1 flex-col items-center gap-1.5">
                <div
                  className={`flex h-10 w-full items-center justify-center rounded-xl ring-1 transition ${
                    d.active ? "bg-gold/20 text-gold ring-gold/40" : "bg-ink-800/60 text-fog-500 ring-white/5"
                  }`}
                >
                  <Icon name={d.active ? "flame" : "spark"} className="h-4 w-4 opacity-80" />
                </div>
                <span className="text-[10px] text-fog-500">{i === 6 ? "Today" : ready ? weekday(d.key) : ""}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="glass flex flex-col rounded-3xl p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">Achievements</p>
        <p className="mt-2 font-display text-2xl font-semibold text-fog-50">
          {ready ? unlocked : 0} <span className="text-fog-400">/ {ACHIEVEMENTS.length} unlocked</span>
        </p>
        <div className="mt-5 grid grid-cols-5 gap-2">
          {ACHIEVEMENTS.map((a) => {
            const got = ready && Boolean(progress.achievements[a.id]);
            return (
              <div
                key={a.id}
                title={`${a.title} — ${a.description}`}
                className={`flex aspect-square items-center justify-center rounded-xl ring-1 ${
                  got ? "bg-azure-500/20 text-azure-200 ring-azure-400/40" : "bg-ink-800/60 text-fog-500/60 ring-white/5"
                }`}
              >
                <Icon name={a.icon} className="h-5 w-5" />
              </div>
            );
          })}
        </div>
        <Link href="/dashboard" className="mt-auto inline-flex items-center gap-1 pt-6 text-sm font-medium text-azure-300 hover:text-azure-200">
          Open your dashboard <Icon name="arrow" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

function weekday(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en", { weekday: "short" });
}
