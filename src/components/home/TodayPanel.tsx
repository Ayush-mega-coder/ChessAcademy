"use client";

import Link from "next/link";
import { ENDGAMES } from "@/data/endgames";
import { OPENINGS } from "@/data/openings";
import { Icon } from "@/components/ui/Icon";
import { POINTS } from "@/lib/progress/reducers";
import { currentStreak, dailyPoints, lastWeek, themeScores } from "@/lib/progress/selectors";
import { DAILY_GOAL } from "@/lib/progress/types";
import { useProgress } from "@/lib/progress/useProgress";
import { useToday } from "@/lib/progress/useToday";

interface Suggestion {
  href: string;
  title: string;
  sub: string;
  icon: string;
  done?: boolean;
}

function GoalRing({ value, goal }: { value: number; goal: number }) {
  const pct = Math.min(1, value / goal);
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg viewBox="0 0 80 80" className="h-24 w-24 -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="currentColor" strokeWidth="7" className="text-ink-600" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className={`transition-[stroke-dashoffset] duration-700 ${pct >= 1 ? "text-success" : "text-azure-400"}`}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-2xl font-semibold tabular-nums text-fog-50">{Math.min(value, goal)}</span>
        <span className="text-[10px] text-fog-400">of {goal}</span>
      </span>
    </div>
  );
}

/** "Today" card: daily goal, streak and the next best things to do. */
export function TodayPanel({ hideForNewVisitors = false }: { hideForNewVisitors?: boolean }) {
  const { progress, hydrated } = useProgress();
  const today = useToday();

  if (!hydrated || !today) return hideForNewVisitors ? null : <div className="h-56 animate-pulse rounded-3xl bg-ink-700/40" />;

  const points = dailyPoints(progress, today);
  const streak = currentStreak(progress, today);
  const week = lastWeek(progress, today);
  const goalDone = points >= DAILY_GOAL;
  const isNew = progress.stats.puzzlesAttempted === 0 && progress.activityDays.length === 0;
  if (isNew && hideForNewVisitors) return null;

  const suggestions: Suggestion[] = [];
  suggestions.push({
    href: "/puzzles/daily",
    title: "Daily puzzle",
    sub: progress.dailyCompleted[today] ? "Solved today ✓" : "Keep your streak alive",
    icon: "star",
    done: Boolean(progress.dailyCompleted[today]),
  });
  const weak = themeScores(progress)[0];
  if (weak && weak.rate < 70) {
    suggestions.push({ href: `/puzzles/themes/${weak.key}`, title: `Fix a weakness: ${weak.label}`, sub: `${weak.rate}% clean so far`, icon: "target" });
  } else {
    suggestions.push({ href: "/puzzles/themes/fork", title: isNew ? "Learn your first tactic: forks" : "Tactics Academy", sub: "Puzzles matched to your rating", icon: "target" });
  }
  const nextEndgame = ENDGAMES.find((e) => !progress.endgames[e.id]?.completed);
  if (nextEndgame) suggestions.push({ href: `/endgames/${nextEndgame.id}`, title: `Endgame: ${nextEndgame.title}`, sub: `+${POINTS.endgame} goal points`, icon: "crown" });
  const openingInProgress = OPENINGS.find((o) => {
    const rec = progress.openings[o.slug];
    return rec && o.lessons.some((l) => !rec[l.id]?.practiced);
  });
  suggestions.push(
    openingInProgress
      ? { href: `/openings/${openingInProgress.slug}`, title: `Continue: ${openingInProgress.name}`, sub: "Pick up where you left off", icon: "book" }
      : { href: "/puzzles/rush", title: "Puzzle Rush", sub: progress.rush.best["3min"] ? `Best: ${progress.rush.best["3min"]} — beat it` : "How many in 3 minutes?", icon: "bolt" },
  );

  return (
    <div className="glass overflow-hidden rounded-3xl" data-testid="today-panel">
      <div className="grid gap-0 md:grid-cols-[minmax(0,320px)_1fr]">
        <div className="flex items-center gap-5 border-b border-white/5 p-5 md:border-b-0 md:border-r sm:p-6">
          <GoalRing value={points} goal={DAILY_GOAL} />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-azure-400">Today&apos;s goal</p>
            <p className="mt-1 font-display text-xl font-semibold text-fog-50">{goalDone ? "Goal reached! 🎉" : isNew ? "Welcome! Let's start" : `${DAILY_GOAL - points} point${DAILY_GOAL - points === 1 ? "" : "s"} to go`}</p>
            <p className="mt-1 text-xs text-fog-400">Puzzle or lesson = 1 · drill, rush or game = 2</p>
            <div className="mt-3 flex items-center gap-1.5" aria-label={`${streak} day streak`}>
              <Icon name="flame" className="h-4 w-4 text-gold" />
              <span className="mr-1 text-sm font-semibold tabular-nums text-fog-100">{streak}</span>
              {week.map((d) => (
                <span key={d.key} title={d.key} className={`h-2.5 w-2.5 rounded-full ${d.active ? "bg-gold" : d.key === today ? "bg-ink-500 ring-1 ring-azure-400/60" : "bg-ink-600"}`} />
              ))}
            </div>
          </div>
        </div>
        <ul className="grid gap-px bg-white/5 sm:grid-cols-2">
          {suggestions.slice(0, 4).map((s) => (
            <li key={s.href} className="bg-ink-800/80">
              <Link href={s.href} className="group flex h-full items-center gap-3 p-4 transition hover:bg-ink-700/60">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${s.done ? "bg-success/15 text-success" : "bg-azure-500/15 text-azure-300"}`}>
                  <Icon name={s.done ? "check" : s.icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-fog-50 group-hover:text-azure-200">{s.title}</span>
                  <span className="block truncate text-xs text-fog-400">{s.sub}</span>
                </span>
                <Icon name="arrow" className="h-4 w-4 shrink-0 text-fog-500 transition group-hover:translate-x-1 group-hover:text-azure-300" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
