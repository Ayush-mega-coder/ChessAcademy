"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Puzzle } from "@/data/puzzles";
import { ChessBoard, type HighlightKind } from "@/components/board/ChessBoard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { judgeMove, positionAt, solverColor } from "@/lib/puzzles/engine";
import { loadRushPool, toPuzzle, type LibraryPuzzle } from "@/lib/puzzles/library";
import type { MoveInput } from "@/lib/chess/moves";
import { useHistoryStep } from "@/lib/history/useHistoryStep";
import { playSound } from "@/lib/sound/sounds";
import { progressActions, useProgress } from "@/lib/progress/useProgress";
import { useToday } from "@/lib/progress/useToday";
import type { RushMode } from "@/lib/progress/types";
import type { Achievement } from "@/lib/progress/achievements";

const MODES: { id: RushMode; label: string; detail: string; seconds: number | null; step: number }[] = [
  { id: "3min", label: "3 minutes", detail: "Solve as many as you can. 3 mistakes and you're out.", seconds: 180, step: 55 },
  { id: "5min", label: "5 minutes", detail: "More time, steeper climb. 3 mistakes and you're out.", seconds: 300, step: 45 },
  { id: "survival", label: "Survival", detail: "No clock. Puzzles get harder until you miss 3.", seconds: null, step: 40 },
];

const MAX_STRIKES = 3;
const START_RATING = 1000;
const REPLY_DELAY = 250;

interface Attempt {
  puzzle: Puzzle;
  solved: boolean;
}

type Phase = "menu" | "playing" | "over";

function pickPuzzle(pool: LibraryPuzzle[], target: number, used: Set<string>): LibraryPuzzle | null {
  const candidates = pool.filter((p) => !used.has(p.i) && Math.abs(p.r - target) <= 90);
  const list = candidates.length ? candidates : pool.filter((p) => !used.has(p.i));
  if (!list.length) return null;
  if (!candidates.length) list.sort((a, b) => Math.abs(a.r - target) - Math.abs(b.r - target));
  return candidates.length ? list[Math.floor(Math.random() * list.length)] : list[0];
}

function formatClock(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function PuzzleRush() {
  const { progress, hydrated } = useProgress();
  const today = useToday();
  const [pool, setPool] = useState<LibraryPuzzle[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [phase, setPhase] = useState<Phase>("menu");
  const [mode, setMode] = useState<RushMode>("3min");
  const step = useHistoryStep("run");
  const inRun = phase !== "menu" && step.active;
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [current, setCurrent] = useState<Puzzle | null>(null);
  const [ply, setPly] = useState(0);
  const [fen, setFen] = useState("");
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [flash, setFlash] = useState<{ kind: HighlightKind; squares: string[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [result, setResult] = useState<{ score: number; best: number; newBest: boolean; unlocked: Achievement[] } | null>(null);
  const [copied, setCopied] = useState(false);
  const used = useRef(new Set<string>());
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    loadRushPool().then(setPool, () => setLoadError(true));
    // Timers keep running when the page is left: it can be shown again, and would be stuck mid-puzzle.
  }, []);

  const config = MODES.find((m) => m.id === mode)!;
  const score = attempts.filter((a) => a.solved).length;
  const strikes = attempts.length - score;
  const remaining = deadline ? deadline - now : null;

  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const showPuzzle = useCallback((p: Puzzle) => {
    setCurrent(p);
    setPly(0);
    setFen(p.fen);
    setLastMove(p.lastMove ?? null);
    setBusy(false);
  }, []);

  const nextPuzzle = useCallback(
    (count: number) => {
      if (!pool) return;
      const target = START_RATING + count * config.step;
      const lp = pickPuzzle(pool, target, used.current);
      if (!lp) return;
      used.current.add(lp.i);
      showPuzzle(toPuzzle(lp));
    },
    [pool, config.step, showPuzzle],
  );

  const finish = useCallback(
    (finalAttempts: Attempt[]) => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      setPhase("over");
      setDeadline(null);
      const finalScore = finalAttempts.filter((a) => a.solved).length;
      const previousBest = progress.rush.best[mode] ?? 0;
      const res = progressActions.recordRush({ mode, score: finalScore, date: today ?? new Date().toISOString().slice(0, 10) });
      setResult({ score: finalScore, best: Math.max(previousBest, finalScore), newBest: finalScore > previousBest, unlocked: res.unlocked });
    },
    [mode, progress.rush.best, today],
  );

  // Clock: the interval ends the run when time is up.
  const attemptsRef = useRef<Attempt[]>([]);
  const finishRef = useRef(finish);
  useEffect(() => {
    attemptsRef.current = attempts;
    finishRef.current = finish;
  }, [attempts, finish]);

  useEffect(() => {
    if (phase !== "playing" || !deadline) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= deadline) {
        clearInterval(id);
        finishRef.current(attemptsRef.current);
      }
    }, 200);
    return () => clearInterval(id);
  }, [phase, deadline]);

  useEffect(() => {
    if (inRun) document.getElementById("rush-area")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [inRun]);

  /** Drops a run that was left with Back, so it can't end (and be saved) under another mode. */
  const abandon = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setDeadline(null);
    setPhase("menu");
  };

  const start = () => {
    abandon();
    used.current = new Set();
    setAttempts([]);
    setResult(null);
    setCopied(false);
    setFlash(null);
    setPhase("playing");
    const t = Date.now();
    setNow(t);
    setDeadline(config.seconds ? t + config.seconds * 1000 : null);
    nextPuzzle(0);
    step.enter();
    requestAnimationFrame(() => document.getElementById("rush-area")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const record = (solved: boolean) => {
    if (!current) return;
    const next = [...attempts, { puzzle: current, solved }];
    setAttempts(next);
    const strikesNow = next.length - next.filter((a) => a.solved).length;
    if (strikesNow >= MAX_STRIKES) {
      later(() => finish(next), 600);
      return;
    }
    later(() => nextPuzzle(next.filter((a) => a.solved).length + strikesNow), solved ? 300 : 650);
  };

  const handleMove = (input: MoveInput): boolean => {
    if (!current || busy || phase !== "playing") return false;
    const verdict = judgeMove(current, ply, input);
    if (verdict.kind === "incorrect") {
      setBusy(true);
      playSound("puzzle-wrong");
      if (verdict.move) {
        setFen(verdict.move.after);
        setFlash({ kind: "wrong", squares: [verdict.move.from, verdict.move.to] });
      }
      later(() => setFlash(null), 600);
      record(false);
      return Boolean(verdict.move);
    }
    setLastMove({ from: verdict.move.from, to: verdict.move.to });
    setFen(verdict.move.after);
    if (verdict.complete) {
      setBusy(true);
      setFlash({ kind: "good", squares: [verdict.move.to] });
      later(() => playSound("puzzle-correct"), 200);
      later(() => setFlash(null), 300);
      record(true);
      return true;
    }
    setBusy(true);
    const replyPly = ply + 1;
    later(() => {
      const game = positionAt(current, replyPly + 1);
      const last = game.history({ verbose: true }).at(-1);
      setFen(game.fen());
      setLastMove(last ? { from: last.from, to: last.to } : null);
      setPly(replyPly + 1);
      setBusy(false);
    }, REPLY_DELAY);
    return true;
  };

  const share = async () => {
    const text = `I scored ${result?.score ?? score} in ${config.label} Puzzle Rush on 64 Squares ⚡♟️`;
    const url = typeof window !== "undefined" ? `${window.location.origin}/puzzles/rush` : "";
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
    } catch {
      /* user cancelled */
    }
  };

  const highlights = useMemo(() => {
    const h: Partial<Record<string, HighlightKind>> = {};
    if (flash) for (const sq of flash.squares) h[sq] = flash.kind;
    return h;
  }, [flash]);

  if (!inRun) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="grid gap-4 sm:grid-cols-3">
          {MODES.map((m) => {
            const best = hydrated ? progress.rush.best[m.id] : undefined;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  abandon();
                  setMode(m.id);
                }}
                className={`glass flex flex-col rounded-2xl p-5 text-left transition ${active ? "ring-2 ring-azure-400" : "hover:ring-1 hover:ring-azure-400/40"}`}
                data-testid={`rush-mode-${m.id}`}
                aria-pressed={active}
              >
                <Icon name={m.seconds ? "clock" : "shield"} className={`h-7 w-7 ${active ? "text-azure-300" : "text-fog-400"}`} />
                <span className="mt-3 font-display text-xl font-semibold text-fog-50">{m.label}</span>
                <span className="mt-1 text-sm text-fog-300">{m.detail}</span>
                <span className="mt-4 text-xs text-fog-400">
                  Personal best: <span className="font-semibold tabular-nums text-gold">{best ?? "—"}</span>
                </span>
              </button>
            );
          })}
          <div className="sm:col-span-3">
            <Button size="lg" className="w-full sm:w-auto" onClick={start} disabled={!pool} data-testid="rush-start">
              <Icon name="bolt" className="h-5 w-5" /> {pool ? `Start ${config.label}` : loadError ? "Couldn't load puzzles" : "Loading puzzles…"}
            </Button>
          </div>
        </div>
        <aside className="glass rounded-2xl p-5">
          <h2 className="font-display text-lg font-semibold text-fog-50">How it works</h2>
          <ul className="mt-3 space-y-2 text-sm text-fog-300">
            <li className="flex gap-2"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-azure-400" /> Puzzles start easy and get harder with every one you see.</li>
            <li className="flex gap-2"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-azure-400" /> One wrong move = one strike. Three strikes ends the run.</li>
            <li className="flex gap-2"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-azure-400" /> Rush doesn&apos;t change your puzzle rating — go fast and have fun.</li>
          </ul>
          {hydrated && progress.rush.runs.length > 0 && (
            <>
              <h3 className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">Recent runs</h3>
              <ul className="mt-2 space-y-1 text-sm">
                {progress.rush.runs.slice(-5).reverse().map((r, i) => (
                  <li key={i} className="flex justify-between text-fog-300">
                    <span>{MODES.find((m) => m.id === r.mode)?.label} · {r.date}</span>
                    <span className="font-semibold tabular-nums text-fog-100">{r.score}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </aside>
      </div>
    );
  }

  const color = current ? solverColor(current) : "w";

  return (
    <div id="rush-area" className="grid scroll-mt-20 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
      <div className="mx-auto w-full max-w-[min(640px,calc(100svh-12rem))]">
        {/* Score bar sits above the board so it stays visible on phones */}
        <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl bg-ink-800/70 px-4 py-2.5 ring-1 ring-white/10">
          <div className="flex items-center gap-2">
            <span className="font-display text-3xl font-semibold tabular-nums text-fog-50" data-testid="rush-score">{score}</span>
            <span className="text-xs text-fog-400">solved</span>
          </div>
          <div className="flex gap-1.5" aria-label={`${strikes} of ${MAX_STRIKES} strikes`}>
            {Array.from({ length: MAX_STRIKES }, (_, i) => (
              <span key={i} className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${i < strikes ? "bg-danger text-white" : "bg-ink-600 text-fog-500"}`}>
                ✕
              </span>
            ))}
          </div>
          <span className={`font-mono text-xl tabular-nums ${remaining !== null && remaining < 15000 ? "text-danger" : "text-fog-100"}`} data-testid="rush-clock">
            {remaining !== null ? formatClock(remaining) : "∞"}
          </span>
        </div>
        {current && (
          <ChessBoard
            id="rush"
            fen={fen}
            orientation={color === "w" ? "white" : "black"}
            interactive={phase === "playing" && !busy}
            movableColor={color}
            lastMove={lastMove}
            highlights={highlights}
            onMove={handleMove}
          />
        )}
        {phase === "playing" && current && (
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-fog-200">
              <span className={`h-3 w-3 rounded-full ring-1 ring-white/30 ${color === "w" ? "bg-white" : "bg-ink-950"}`} />
              {color === "w" ? "White" : "Black"} to move · rated {current.rating}
            </span>
            <button type="button" className="text-fog-400 hover:text-fog-100" onClick={() => finish(attempts)}>
              End run
            </button>
          </div>
        )}
      </div>

      <aside className="space-y-4">
        {phase === "over" && result && (
          <div className="glass rounded-2xl p-6 text-center animate-pop" data-testid="rush-result">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-azure-400">{config.label} · run over</p>
            <p className="mt-2 font-display text-6xl font-semibold tabular-nums text-fog-50">{result.score}</p>
            {result.newBest && result.score > 0 ? (
              <p className="mt-1 font-semibold text-gold">New personal best! 🎉</p>
            ) : (
              <p className="mt-1 text-sm text-fog-400">Personal best: {result.best}</p>
            )}
            {result.unlocked.map((a) => (
              <p key={a.id} className="mt-3 rounded-xl bg-azure-500/15 px-3 py-2 text-sm text-azure-100 ring-1 ring-azure-400/30">
                🏆 Achievement unlocked: {a.title}
              </p>
            ))}
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Button onClick={start} data-testid="rush-again">Play again</Button>
              <Button variant="secondary" onClick={share}>
                <Icon name="share" className="h-4 w-4" /> {copied ? "Copied!" : "Share"}
              </Button>
            </div>
            <button type="button" className="mt-3 text-sm text-fog-400 hover:text-fog-100" onClick={() => {
                abandon();
                step.leave();
              }}>
              Change mode
            </button>
          </div>
        )}
        <div className="glass rounded-2xl p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">This run</p>
          {attempts.length === 0 ? (
            <p className="mt-2 text-sm text-fog-400">Solve the first puzzle to get going.</p>
          ) : (
            <ol className="scroll-thin mt-3 grid max-h-64 grid-cols-6 gap-1.5 overflow-y-auto sm:grid-cols-8 lg:grid-cols-6">
              {attempts.map((a, i) => (
                <li key={i}>
                  <a
                    href={a.puzzle.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    title={`Rated ${a.puzzle.rating} — open on Lichess`}
                    className={`flex h-9 items-center justify-center rounded-lg text-[11px] font-semibold tabular-nums ${a.solved ? "bg-success/15 text-success" : "bg-danger/15 text-danger"}`}
                  >
                    {a.puzzle.rating}
                  </a>
                </li>
              ))}
            </ol>
          )}
          {phase === "over" && attempts.some((a) => !a.solved) && (
            <p className="mt-3 text-xs text-fog-400">Tap a red square to review the puzzle you missed.</p>
          )}
        </div>
        {phase === "over" && (
          <Link href="/puzzles/themes" className="glass flex items-center justify-between rounded-2xl p-4 text-sm text-fog-200 hover:ring-1 hover:ring-azure-400/40">
            Train a theme without the clock <Icon name="arrow" className="h-4 w-4" />
          </Link>
        )}
      </aside>
    </div>
  );
}
