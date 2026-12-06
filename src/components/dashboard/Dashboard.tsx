"use client";

import Link from "next/link";
import { useState } from "react";
import { OPENINGS } from "@/data/openings";
import { PUZZLES } from "@/data/puzzles";
import { LEARNING_PATHS } from "@/data/paths";
import { ACHIEVEMENTS } from "@/lib/progress/achievements";
import { addDays } from "@/lib/progress/dates";
import { pathProgress } from "@/lib/progress/paths";
import { currentStreak, lessonsCompleted, puzzleAccuracy } from "@/lib/progress/selectors";
import { progressActions, useProgress } from "@/lib/progress/useProgress";
import { useToday } from "@/lib/progress/useToday";
import { dailyPuzzle } from "@/lib/puzzles/daily";
import { DEFAULT_RATING } from "@/lib/progress/types";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button, LinkButton } from "@/components/ui/Button";
import { Badge, difficultyTone } from "@/components/ui/Badge";
import { RatingChart } from "./RatingChart";
import { displayElo } from "@/lib/rating/elo";
import { LinkedAccounts } from "@/components/rating/LinkedAccounts";
import { TodayPanel } from "@/components/home/TodayPanel";
import { useAccount } from "@/lib/account/account";
import { ENDGAMES } from "@/data/endgames";
import { themeScores } from "@/lib/progress/selectors";

export function Dashboard() {
  const { progress, hydrated } = useProgress();
  const today = useToday();
  const [confirmReset, setConfirmReset] = useState(false);
  const account = useAccount();

  if (!hydrated || !today) {
    return <div className="grid gap-6 md:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-ink-700/40" />)}</div>;
  }

  const streak = currentStreak(progress, today);
  const best = Math.max(progress.stats.bestStreak, streak);
  const ratingChange = progress.puzzleRating - DEFAULT_RATING;
  const elo = displayElo(progress);
  const totalLessons = OPENINGS.reduce((n, o) => n + o.lessons.length, 0);
  const lessonsDone = OPENINGS.reduce((n, o) => n + lessonsCompleted(progress, o.slug, o.lessons.map((l) => l.id)), 0);
  const uniqueSolved = Object.values(progress.puzzles).filter((p) => p.solved).length;
  const daily = dailyPuzzle(today);
  const dailyDone = Boolean(progress.dailyCompleted[today]);
  const activeDays = new Set(progress.activityDays);
  const calendar = Array.from({ length: 28 }, (_, i) => addDays(today, i - 27));
  const recent = Object.entries(progress.puzzles)
    .sort((a, b) => b[1].lastPlayed.localeCompare(a[1].lastPlayed))
    .slice(0, 6)
    .map(([id, rec]) => ({ puzzle: PUZZLES.find((p) => p.id === id), rec }))
    .filter((r) => r.puzzle);

  const stats = [
    { label: "Chess Elo", value: elo.value, sub: elo.source === "Games here" ? "From games here · tap to link Chess.com" : `${elo.source} · tap to change`, icon: "crown", tone: "text-azure-300", href: "#elo" },
    { label: "Current streak", value: `${streak} day${streak === 1 ? "" : "s"}`, sub: `Best: ${best}`, icon: "flame", tone: "text-gold" },
    { label: "Puzzles solved", value: uniqueSolved, sub: `${puzzleAccuracy(progress)}% clean-solve accuracy`, icon: "puzzle", tone: "text-success" },
    { label: "Lessons completed", value: `${lessonsDone}/${totalLessons}`, sub: `${OPENINGS.length} courses`, icon: "book", tone: "text-azure-200" },
  ];

  const scores = themeScores(progress);
  const weakest = scores.filter((t) => t.rate < 70).slice(0, 4);
  const strongest = [...scores].reverse().filter((t) => t.rate >= 70).slice(0, 4);
  const endgamesDone = ENDGAMES.filter((e) => progress.endgames[e.id]?.completed).length;
  const { gamesPlayed, gamesWon, gamesDrawn } = progress.stats;
  const extra = [
    { label: "Puzzle Rush best", value: Math.max(0, ...Object.values(progress.rush.best).map((v) => v ?? 0)), sub: `${progress.rush.runs.length} runs`, icon: "bolt", href: "/puzzles/rush" },
    { label: "Endgame drills", value: `${endgamesDone}/${ENDGAMES.length}`, sub: "completed", icon: "crown", href: "/endgames" },
    { label: "Games vs computer", value: gamesPlayed, sub: `${gamesWon}W · ${gamesDrawn}D · ${gamesPlayed - gamesWon - gamesDrawn}L`, icon: "knight", href: "/play" },
  ];

  return (
    <div className="space-y-6">
      <TodayPanel />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="glass relative rounded-2xl p-5 animate-fade-up" data-testid={`stat-${s.label.toLowerCase().replace(/\s/g, "-")}`}>
            {s.href && <a href={s.href} className="absolute inset-0 rounded-2xl" aria-label={`${s.label}: change`} />}
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-fog-400">{s.label}</p>
              <Icon name={s.icon} className={`h-5 w-5 ${s.tone}`} />
            </div>
            <p className="mt-3 font-display text-2xl font-semibold tabular-nums text-fog-50 sm:text-3xl">{s.value}</p>
            <p className="mt-1 text-xs text-fog-400">{s.sub}</p>
          </div>
        ))}
      </div>

      <div id="elo" className="scroll-mt-20">
        <LinkedAccounts />
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {extra.map((s) => (
          <Link key={s.label} href={s.href} className="glass rounded-2xl p-4 transition hover:ring-1 hover:ring-azure-400/40 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium text-fog-400 sm:text-xs">{s.label}</p>
              <Icon name={s.icon} className="hidden h-5 w-5 text-azure-300 sm:block" />
            </div>
            <p className="mt-2 font-display text-xl font-semibold tabular-nums text-fog-50 sm:text-2xl">{s.value}</p>
            <p className="mt-0.5 text-[11px] text-fog-400 sm:text-xs">{s.sub}</p>
          </Link>
        ))}
      </div>

      <section className="glass rounded-2xl p-6" data-testid="strengths">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-fog-50">Strengths &amp; weaknesses</h2>
          <Link href="/puzzles/themes" className="text-sm text-azure-300 hover:text-azure-200">All themes</Link>
        </div>
        {scores.length === 0 ? (
          <p className="mt-3 text-sm text-fog-400">
            Solve at least 3 puzzles in a theme to see how you do with it. <Link href="/puzzles/themes" className="text-azure-300">Open the Tactics Academy →</Link>
          </p>
        ) : (
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-danger">Needs work</p>
              {weakest.length === 0 ? (
                <p className="mt-2 text-sm text-fog-400">Nothing below 70% — impressive.</p>
              ) : (
                <ul className="mt-2 space-y-3">
                  {weakest.map((t) => (
                    <li key={t.key}>
                      <Link href={`/puzzles/themes/${t.key}`} className="group block">
                        <div className="mb-1 flex justify-between text-sm">
                          <span className="text-fog-100 group-hover:text-azure-200">{t.label} <span className="text-xs text-azure-300">· train →</span></span>
                          <span className="tabular-nums text-fog-400">{t.rate}% of {t.attempts}</span>
                        </div>
                        <ProgressBar value={t.rate} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-success">Strong</p>
              {strongest.length === 0 ? (
                <p className="mt-2 text-sm text-fog-400">Keep training — your best themes will show up here.</p>
              ) : (
                <ul className="mt-2 space-y-3">
                  {strongest.map((t) => (
                    <li key={t.key}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="text-fog-100">{t.label}</span>
                        <span className="tabular-nums text-fog-400">{t.rate}% of {t.attempts}</span>
                      </div>
                      <ProgressBar value={t.rate} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-fog-50">
              Puzzle rating <span className="tabular-nums text-azure-300">{progress.puzzleRating}</span>
            </h2>
            <span className="text-xs text-fog-400">
              {ratingChange >= 0 ? "+" : ""}
              {ratingChange} · {progress.ratingHistory.length} rated attempts
            </span>
          </div>
          <div className="mt-4">
            <RatingChart history={progress.ratingHistory} />
          </div>
        </section>
        <section className="glass flex flex-col rounded-2xl p-6">
          <h2 className="font-display text-xl font-semibold text-fog-50">Daily puzzle</h2>
          <p className="mt-1 text-sm text-fog-300">{daily.title}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone={difficultyTone(daily.difficulty)}>{daily.difficulty}</Badge>
            <Badge>Rating {daily.rating}</Badge>
          </div>
          <p className={`mt-4 text-sm font-medium ${dailyDone ? "text-success" : "text-fog-300"}`}>
            {dailyDone ? "✓ Completed today" : "Not solved yet — keep your streak going."}
          </p>
          <LinkButton href="/puzzles/daily" className="mt-auto" variant={dailyDone ? "secondary" : "primary"}>
            {dailyDone ? "Review" : "Solve now"}
          </LinkButton>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-fog-50">Training streak</h2>
            <span className="flex items-center gap-1 text-sm text-gold"><Icon name="flame" className="h-4 w-4" /> {streak}</span>
          </div>
          <p className="mt-1 text-xs text-fog-400">Last 4 weeks — any solved puzzle or completed lesson counts.</p>
          <div className="mt-4 grid max-w-sm grid-cols-7 gap-1.5" data-testid="streak-calendar">
            {calendar.map((d) => (
              <div
                key={d}
                title={d}
                className={`aspect-square rounded-md ring-1 ${
                  activeDays.has(d) ? "bg-gold/70 ring-gold/50" : d === today ? "bg-ink-600 ring-azure-400/50" : "bg-ink-800 ring-white/5"
                }`}
              />
            ))}
          </div>
        </section>

        <section className="glass rounded-2xl p-6">
          <h2 className="font-display text-xl font-semibold text-fog-50">Opening courses</h2>
          <ul className="mt-4 space-y-4">
            {OPENINGS.map((o) => {
              const ids = o.lessons.map((l) => l.id);
              const done = lessonsCompleted(progress, o.slug, ids);
              return (
                <li key={o.slug}>
                  <Link href={`/openings/${o.slug}`} className="group block">
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="text-fog-100 group-hover:text-azure-200">{o.name}</span>
                      <span className="tabular-nums text-fog-400">{done}/{ids.length}</span>
                    </div>
                    <ProgressBar value={(done / ids.length) * 100} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-fog-50">Learning paths</h2>
          <Link href="/learn" className="text-sm text-azure-300 hover:text-azure-200">View paths</Link>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {LEARNING_PATHS.map((p) => (
            <Link key={p.id} href={`/learn#${p.id}`} className="rounded-xl bg-ink-800/60 p-4 ring-1 ring-white/5 transition hover:ring-azure-400/30">
              <Badge tone={difficultyTone(p.level)}>{p.level}</Badge>
              <p className="mt-2 font-semibold text-fog-50">{p.title}</p>
              <ProgressBar className="mt-3" value={pathProgress(progress, p)} label="Progress" />
            </Link>
          ))}
        </div>
      </section>

      <section className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-fog-50">Achievements</h2>
          <span className="text-sm text-fog-400">{Object.keys(progress.achievements).length}/{ACHIEVEMENTS.length}</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5" data-testid="achievements">
          {ACHIEVEMENTS.map((a) => {
            const date = progress.achievements[a.id];
            return (
              <div
                key={a.id}
                className={`rounded-xl p-4 ring-1 transition ${date ? "bg-azure-500/15 ring-azure-400/30" : "bg-ink-800/50 ring-white/5 opacity-60"}`}
                data-unlocked={date ? "true" : "false"}
              >
                <Icon name={date ? a.icon : "lock"} className={`h-6 w-6 ${date ? "text-azure-200" : "text-fog-500"}`} />
                <p className="mt-3 text-sm font-semibold text-fog-50">{a.title}</p>
                <p className="mt-1 text-xs text-fog-400">{a.description}</p>
                {date && <p className="mt-2 text-[11px] text-azure-300">Unlocked {date}</p>}
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="glass rounded-2xl p-6">
          <h2 className="font-display text-xl font-semibold text-fog-50">Recent puzzles</h2>
          {recent.length === 0 ? (
            <p className="mt-3 text-sm text-fog-400">No puzzles yet. <Link href="/puzzles" className="text-azure-300">Start training →</Link></p>
          ) : (
            <ul className="mt-3 divide-y divide-white/5">
              {recent.map(({ puzzle, rec }) => (
                <li key={puzzle!.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="min-w-0 truncate text-fog-100">{puzzle!.title}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    <Badge tone={difficultyTone(puzzle!.difficulty)}>{puzzle!.difficulty}</Badge>
                    {rec.solved ? <Badge tone="green">{rec.clean ? "Clean" : "Solved"}</Badge> : <Badge tone="red">Missed</Badge>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="glass rounded-2xl p-6">
          <h2 className="font-display text-xl font-semibold text-fog-50">Your data</h2>
          <p className="mt-2 text-sm text-fog-300">
            {account.status === "signed-in"
              ? `Synced to your account${account.sync === "saving" ? " (saving…)" : account.sync === "error" ? " — last save failed, it will try again on your next activity" : ""}.`
              : account.status === "signed-out"
                ? "Saved in this browser only. Sign in to keep it safe and use it on any device."
                : "Progress is stored in this browser."}
          </p>
          {confirmReset ? (
            <div className="mt-4 flex gap-2">
              <Button variant="danger" size="sm" onClick={() => { progressActions.reset(); setConfirmReset(false); }} data-testid="confirm-reset">
                Yes, erase everything
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirmReset(false)}>Cancel</Button>
            </div>
          ) : (
            <Button variant="secondary" size="sm" className="mt-4" onClick={() => setConfirmReset(true)} data-testid="reset">
              Reset progress
            </Button>
          )}
        </section>
      </div>
    </div>
  );
}
