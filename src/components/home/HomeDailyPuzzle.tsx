"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChessBoard, type HighlightKind } from "@/components/board/ChessBoard";
import { Badge, difficultyTone } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import type { MoveInput } from "@/lib/chess/moves";
import { playSound } from "@/lib/sound/sounds";
import { judgeMove, positionAt, solverColor } from "@/lib/puzzles/engine";
import { dailyPuzzle } from "@/lib/puzzles/daily";
import { themeKey } from "@/lib/puzzles/themes";
import { progressActions, useProgress } from "@/lib/progress/useProgress";
import { useToday } from "@/lib/progress/useToday";

type Phase = "solving" | "reply" | "solved";

/** Today's puzzle, playable right on the home page. */
export function HomeDailyPuzzle() {
  const today = useToday();
  if (!today) return <div className="glass aspect-[4/5] w-full animate-pulse rounded-3xl" />;
  return <Solver key={today} today={today} />;
}

function Solver({ today }: { today: string }) {
  const puzzle = dailyPuzzle(today);
  const color = solverColor(puzzle);
  const { progress, hydrated } = useProgress();
  const [ply, setPly] = useState(0);
  const [fen, setFen] = useState(puzzle.fen);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(puzzle.lastMove ?? null);
  const [phase, setPhase] = useState<Phase>("solving");
  const [wrong, setWrong] = useState<string[] | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const recorded = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const solvedBefore = hydrated && Boolean(progress.dailyCompleted[today]);

  const record = (solved: boolean) => {
    if (recorded.current || solvedBefore) return;
    recorded.current = true;
    progressActions.recordPuzzle({
      puzzleId: puzzle.id,
      puzzleRating: puzzle.rating,
      solved,
      clean: solved && mistakes === 0,
      hintUsed: false,
      isDaily: true,
      date: today,
      themes: puzzle.themeKeys ?? puzzle.themes.map(themeKey).filter((k): k is string => k !== null),
    });
  };

  const onMove = (input: MoveInput): boolean => {
    if (phase !== "solving") return false;
    const v = judgeMove(puzzle, ply, input);
    if (v.kind === "incorrect") {
      setMistakes((m) => m + 1);
      playSound("puzzle-wrong");
      if (v.move) {
        setWrong([v.move.from, v.move.to]);
        timers.current.push(setTimeout(() => setWrong(null), 700));
      }
      return false;
    }
    setFen(v.move.after);
    setLastMove({ from: v.move.from, to: v.move.to });
    if (v.complete) {
      setPhase("solved");
      record(true);
      timers.current.push(setTimeout(() => playSound("puzzle-correct"), 250));
      return true;
    }
    setPhase("reply");
    timers.current.push(
      setTimeout(() => {
        const g = positionAt(puzzle, ply + 2);
        const last = g.history({ verbose: true }).at(-1);
        setFen(g.fen());
        setLastMove(last ? { from: last.from, to: last.to } : null);
        setPly(ply + 2);
        setPhase("solving");
      }, 450),
    );
    return true;
  };

  const highlights: Partial<Record<string, HighlightKind>> = {};
  if (wrong) for (const sq of wrong) highlights[sq] = "wrong";
  if (phase === "solved" && lastMove) highlights[lastMove.to] = "good";

  const status =
    phase === "solved"
      ? "Solved! Come back tomorrow for a new one."
      : wrong
        ? "Not quite — try again."
        : solvedBefore
          ? "You solved today's puzzle. Play it again for fun."
          : puzzle.goal;

  return (
    <div className="relative" data-testid="home-daily">
      <div className="absolute -inset-6 rounded-[2rem] bg-azure-500/10 blur-3xl" aria-hidden="true" />
      <div className="glass relative rounded-3xl p-3 sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-2 px-1">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-azure-300">
            <Icon name="star" className="h-4 w-4 text-gold" /> Today&apos;s puzzle
          </p>
          <span className="flex gap-1.5">
            <Badge tone={difficultyTone(puzzle.difficulty)}>{puzzle.difficulty}</Badge>
            <Badge>{puzzle.rating}</Badge>
          </span>
        </div>
        <ChessBoard
          id="home-daily"
          fen={fen}
          orientation={color === "w" ? "white" : "black"}
          interactive={phase === "solving"}
          movableColor={color}
          lastMove={lastMove}
          highlights={highlights}
          onMove={onMove}
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <p className={`text-sm ${phase === "solved" ? "font-semibold text-success" : wrong ? "text-danger" : "text-fog-200"}`} aria-live="polite">
            {status}
          </p>
          <Link href={phase === "solved" ? "/puzzles/themes" : "/puzzles/daily"} className="text-sm font-medium text-azure-300 hover:text-azure-200">
            {phase === "solved" ? "More puzzles →" : "Need a hint? →"}
          </Link>
        </div>
      </div>
    </div>
  );
}
