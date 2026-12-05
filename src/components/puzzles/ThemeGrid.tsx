"use client";

import Link from "next/link";
import { THEMES, THEME_GROUPS } from "@/lib/puzzles/themes";
import { THEME_COUNTS } from "@/data/library";
import { themeScores } from "@/lib/progress/selectors";
import { useProgress } from "@/lib/progress/useProgress";
import { Icon } from "@/components/ui/Icon";

export function ThemeGrid() {
  const { progress, hydrated } = useProgress();
  const weakest = hydrated ? themeScores(progress).filter((t) => t.rate < 70).slice(0, 3) : [];

  return (
    <div className="space-y-10">
      {weakest.length > 0 && (
        <section className="rounded-2xl bg-danger/10 p-5 ring-1 ring-danger/25" data-testid="weak-themes">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-danger">Recommended for you</p>
          <p className="mt-1 text-sm text-fog-200">These themes trip you up most often. A few minutes on each makes a big difference.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {weakest.map((t) => (
              <Link key={t.key} href={`/puzzles/themes/${t.key}`} className="inline-flex items-center gap-2 rounded-xl bg-ink-800/80 px-3 py-2 text-sm text-fog-100 ring-1 ring-white/10 hover:ring-danger/40">
                {t.label} <span className="text-xs text-danger">{t.rate}%</span>
              </Link>
            ))}
          </div>
        </section>
      )}
      {THEME_GROUPS.map(({ group, blurb }) => (
        <section key={group}>
          <h2 className="font-display text-2xl font-semibold text-fog-50">{group}</h2>
          <p className="mt-1 text-sm text-fog-400">{blurb}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {THEMES.filter((t) => t.group === group).map((t) => {
              const stat = hydrated ? progress.themeStats[t.key] : undefined;
              const rate = stat?.attempts ? Math.round((stat.solved / stat.attempts) * 100) : null;
              return (
                <Link
                  key={t.key}
                  href={`/puzzles/themes/${t.key}`}
                  className="glass group flex flex-col rounded-2xl p-4 transition hover:-translate-y-0.5 hover:ring-1 hover:ring-azure-400/40"
                  data-testid={`theme-${t.key}`}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-fog-50 group-hover:text-azure-200">{t.label}</span>
                    <span className="shrink-0 text-xs tabular-nums text-fog-500">{THEME_COUNTS[t.key] ?? 0}</span>
                  </span>
                  <span className="mt-1 text-sm text-fog-400">{t.description}</span>
                  <span className="mt-auto flex items-center justify-between pt-3 text-xs">
                    {rate === null ? (
                      <span className="text-fog-500">Not started</span>
                    ) : (
                      <span className={rate >= 70 ? "text-success" : rate >= 40 ? "text-gold" : "text-danger"}>
                        {rate}% clean · {stat!.attempts} tried
                      </span>
                    )}
                    <Icon name="arrow" className="h-4 w-4 text-fog-500 transition group-hover:translate-x-1 group-hover:text-azure-300" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
