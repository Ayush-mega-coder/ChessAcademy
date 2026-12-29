"use client";

import { useMemo, useRef, useState } from "react";
import type { Arrow } from "react-chessboard";
import type { Puzzle } from "@/data/puzzles";
import { ChessBoard, type HighlightKind } from "@/components/board/ChessBoard";
import { MoveList } from "@/components/board/MoveList";
import { Button } from "@/components/ui/Button";
import { Badge, difficultyTone } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { describeStatus, getStatus, type MoveInput } from "@/lib/chess/moves";
import { expectedMove, judgeMove, positionAt, solutionSan, solverColor } from "@/lib/puzzles/engine";
import { progressActions, useProgress } from "@/lib/progress/useProgress";
import { useToday } from "@/lib/progress/useToday";
import { themeKey } from "@/lib/puzzles/themes";
import { playSound } from "@/lib/sound/sounds";
import type { Achievement } from "@/lib/progress/achievements";

type Phase = "solving" | "opponent" | "wrong" | "solved" | "revealed";

interface ViewState {
  ply: number;
  fen: string;
  lastMove: { from: string; to: string } | null;
  phase: Phase;
  wrongSquares: { from: string; to: string } | null;
}

interface Outcome {
  ratingDelta: number;
  newRating: number;
  unlocked: Achievement[];
}

const OPPONENT_DELAY = 450;
const WRONG_DELAY = 750;
const REVEAL_STEP = 650;

/** Green tick on the square of the solving move. Always passing a badge keeps the board from being rebuilt mid-animation. */
const NO_BADGE = { square: "", node: null };
const SOLVED_TICK = (
  <span className="absolute right-0 top-0 flex h-[145%] w-[145%] items-center justify-center rounded-full bg-[#1fa971] text-white shadow-md ring-2 ring-white animate-pop" role="img" aria-label="Solved">
    <Icon name="check" className="h-[70%] w-[70%]" />
  </span>
);

export interface PuzzleSolverProps {
  puzzle: Puzzle;
  isDaily?: boolean;
  onNext?: () => void;
  nextLabel?: string;
  /** Session counters shown in the header (trainer mode). */
  sessionScore?: { solved: number; attempted: number };
  onFinished?: (solved: boolean) => void;
}

export function PuzzleSolver({ puzzle, isDaily = false, onNext, nextLabel = "Next puzzle", sessionScore, onFinished }: PuzzleSolverProps) {
  const color = solverColor(puzzle);
  const initial = useMemo<ViewState>(
    () => ({ ply: 0, fen: puzzle.fen, lastMove: puzzle.lastMove ?? null, phase: "solving", wrongSquares: null }),
    [puzzle.fen, puzzle.lastMove],
  );
  const [view, setView] = useState<ViewState>(initial);
  const [orientation, setOrientation] = useState<"white" | "black">(color === "w" ? "white" : "black");
  const [mistakes, setMistakes] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "good" | "bad" | "info"; text: string } | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const recorded = useRef(false);
  const today = useToday();
  const { progress, hydrated } = useProgress();
  const sans = useMemo(() => solutionSan(puzzle), [puzzle]);

  // Pending timers are not cancelled when the page is left: the page can be shown again, and would be stuck mid-move.
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const finish = (solved: boolean, usedHint: boolean, mistakeCount: number) => {
    if (recorded.current) return;
    recorded.current = true;
    const result = progressActions.recordPuzzle({
      puzzleId: puzzle.id,
      puzzleRating: puzzle.rating,
      solved,
      clean: solved && !usedHint && mistakeCount === 0,
      hintUsed: usedHint,
      isDaily,
      date: today ?? new Date().toISOString().slice(0, 10),
      themes: puzzle.themeKeys ?? puzzle.themes.map(themeKey).filter((k): k is string => k !== null),
    });
    setOutcome({
      ratingDelta: result.ratingDelta,
      newRating: result.data.puzzleRating,
      unlocked: result.unlocked,
    });
    onFinished?.(solved);
  };

  const applyPly = (ply: number) => {
    const game = positionAt(puzzle, ply);
    const last = game.history({ verbose: true }).at(-1);
    return { fen: game.fen(), lastMove: last ? { from: last.from, to: last.to } : (puzzle.lastMove ?? null) };
  };

  const handleMove = (input: MoveInput): boolean => {
    if (view.phase !== "solving") return false;
    const verdict = judgeMove(puzzle, view.ply, input);

    if (verdict.kind === "incorrect") {
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      setShakeKey((k) => k + 1);
      setFeedback({ tone: "bad", text: "Not the best move — look again. Checks, captures and threats first." });
      playSound("puzzle-wrong");
      if (verdict.move) {
        setView({ ...view, fen: verdict.move.after, lastMove: null, phase: "wrong", wrongSquares: { from: verdict.move.from, to: verdict.move.to } });
        const restore = view;
        later(() => setView({ ...restore, phase: "solving", wrongSquares: null }), WRONG_DELAY);
      }
      return false;
    }

    const solverPly = view.ply + 1;
    setHintLevel(0);
    if (verdict.complete) {
      setView({ ply: solverPly, fen: verdict.move.after, lastMove: { from: verdict.move.from, to: verdict.move.to }, phase: "solved", wrongSquares: null });
      setFeedback({
        tone: "good",
        text: verdict.alternativeMate ? "Checkmate! A different mate from the main line — that counts." : "Puzzle solved!",
      });
      finish(true, hintUsed, mistakes);
      setTimeout(() => playSound("puzzle-correct"), 250);
      return true;
    }

    setView({ ply: solverPly, fen: verdict.move.after, lastMove: { from: verdict.move.from, to: verdict.move.to }, phase: "opponent", wrongSquares: null });
    setFeedback({ tone: "good", text: "Correct! Keep going…" });
    later(() => {
      const after = applyPly(solverPly + 1);
      setView({ ply: solverPly + 1, ...after, phase: "solving", wrongSquares: null });
    }, OPPONENT_DELAY);
    return true;
  };

  const showHint = () => {
    if (view.phase !== "solving") return;
    setHintUsed(true);
    setHintLevel((h) => Math.min(2, h + 1));
    setFeedback({ tone: "info", text: hintLevel === 0 ? "Hint: move the highlighted piece." : "Hint: follow the arrow." });
  };

  const revealSolution = () => {
    if (view.phase === "solved" || view.phase === "revealed") return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setHintLevel(0);
    setFeedback({ tone: "info", text: "Here's the solution. Study the idea, then try the next one." });
    // view.ply always counts the solution moves already on the board (a wrong move is never counted).
    const start = view.ply;
    setView((v) => ({ ...v, ...applyPly(start), ply: start, phase: "revealed", wrongSquares: null }));
    for (let p = start + 1; p <= puzzle.solution.length; p++) {
      later(() => setView((v) => ({ ...v, ...applyPly(p), ply: p })), REVEAL_STEP * (p - start));
    }
    finish(false, true, mistakes);
  };

  const restart = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    recorded.current = false;
    setView(initial);
    setMistakes(0);
    setHintLevel(0);
    setHintUsed(false);
    setFeedback(null);
    setOutcome(null);
  };

  const hint = view.phase === "solving" && hintLevel > 0 ? expectedMove(puzzle, view.ply) : null;
  const highlights: Partial<Record<string, HighlightKind>> = {};
  if (hint) highlights[hint.from] = "hint";
  if (view.wrongSquares) {
    highlights[view.wrongSquares.from] = "wrong";
    highlights[view.wrongSquares.to] = "wrong";
  }
  if (view.phase === "solved" && view.lastMove) highlights[view.lastMove.to] = "good";
  const arrows: Arrow[] = hint && hintLevel >= 2 ? [{ startSquare: hint.from, endSquare: hint.to, color: "rgba(242, 201, 76, 0.9)" }] : [];

  const done = view.phase === "solved" || view.phase === "revealed";
  const finalStatus = getStatus(positionAt(puzzle, done ? Math.min(view.ply, puzzle.solution.length) : view.ply));
  const terminal = done && (finalStatus.kind === "checkmate" || finalStatus.kind === "stalemate" || finalStatus.kind === "draw");
  const alreadySolved = hydrated && progress.puzzles[puzzle.id]?.solved;
  const startParts = puzzle.fen.split(" ");

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:gap-8">
      <div className="mx-auto w-full max-w-[min(680px,calc(100svh-9rem))]">
        <div key={shakeKey} className={shakeKey ? "animate-shake" : ""}>
          <ChessBoard
            id="puzzle"
            fen={view.fen}
            orientation={orientation}
            interactive={view.phase === "solving"}
            movableColor={color}
            lastMove={view.lastMove}
            highlights={highlights}
            arrows={arrows}
            badge={view.phase === "solved" && view.lastMove ? { square: view.lastMove.to, node: SOLVED_TICK } : NO_BADGE}
            onMove={handleMove}
          />
        </div>
        {/* Right under the board; once the puzzle is over it stays on screen (above the phone menu) while the board is in view. */}
        <div
          className={`mt-3 flex min-h-14 items-center gap-3 rounded-2xl px-4 py-2 text-sm ring-1 transition ${
            done ? "sticky bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 shadow-xl shadow-ink-950/60 animate-pop lg:bottom-4" : ""
          } ${
            feedback?.tone === "good"
              ? "bg-[color-mix(in_srgb,var(--color-success)_16%,var(--color-ink-900))] text-success ring-success/40"
              : feedback?.tone === "bad"
                ? "bg-danger/10 text-danger ring-danger/30"
                : "bg-ink-800 text-fog-200 ring-white/10"
          }`}
          data-testid="puzzle-bar"
        >
          <div className="min-w-0 flex-1" role="status" aria-live="polite" data-testid="puzzle-feedback">
            {view.phase === "solved" && <Icon name="check" className="mr-1.5 inline h-5 w-5 align-[-0.3em]" />}
            <span className={view.phase === "solved" ? "font-semibold" : ""}>
              {feedback?.text ?? (view.phase === "opponent" ? "Opponent is replying…" : "Find the best move. Drag or tap a piece.")}
            </span>
          </div>
          {done && onNext && (
            <Button onClick={onNext} className="shrink-0" data-testid="next">
              {nextLabel} <Icon name="arrow" className="h-4 w-4" />
            </Button>
          )}
        </div>
        <div className="mt-3 flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-fog-300">
            <span className={`h-3 w-3 rounded-full ring-1 ring-white/30 ${color === "w" ? "bg-white" : "bg-ink-950"}`} />
            You play {color === "w" ? "White" : "Black"}
          </span>
          <button
            type="button"
            className="text-fog-400 hover:text-fog-100"
            onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}
            data-testid="flip"
          >
            Flip board
          </button>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="glass rounded-2xl p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-azure-400">
                {isDaily ? "Daily puzzle" : puzzle.id.startsWith("li-") ? `Rated ${puzzle.rating}` : `Puzzle ${puzzle.id.replace("p", "#")}`}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-fog-50">{puzzle.title}</h2>
            </div>
            {alreadySolved && !done && <Badge tone="green">Solved before</Badge>}
          </div>
          <p className="mt-2 text-fog-200" data-testid="puzzle-goal">{puzzle.goal}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone={difficultyTone(puzzle.difficulty)}>{puzzle.difficulty}</Badge>
            <Badge>Rating {puzzle.rating}</Badge>
            {puzzle.themes.map((t) => (
              <Badge key={t} tone="blue">{t}</Badge>
            ))}
          </div>
          {sessionScore && (
            <p className="mt-4 text-xs text-fog-400">
              Session: <span className="font-semibold text-fog-100">{sessionScore.solved}</span> solved of {sessionScore.attempted} ·
              Mistakes this puzzle: <span className="font-semibold text-fog-100">{mistakes}</span>
            </p>
          )}
        </div>

        {terminal && (
          <div className="rounded-2xl bg-gold/10 p-4 text-center ring-1 ring-gold/30 animate-pop" data-testid="terminal-state">
            <p className="font-display text-xl font-semibold text-gold">{finalStatus.kind === "checkmate" ? "Checkmate!" : "Game over"}</p>
            <p className="text-sm text-fog-200">{describeStatus(finalStatus)}</p>
          </div>
        )}

        {!done ? (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={showHint} disabled={view.phase !== "solving" || hintLevel >= 2} data-testid="hint">
              <Icon name="spark" className="h-4 w-4 text-gold" /> {hintLevel === 0 ? "Hint" : "More help"}
            </Button>
            <Button variant="ghost" onClick={revealSolution} data-testid="reveal">
              Show solution
            </Button>
            <Button variant="ghost" className="col-span-2" onClick={restart} disabled={view.ply === 0 && mistakes === 0} data-testid="restart">
              Restart puzzle
            </Button>
          </div>
        ) : (
          <div className="space-y-4 animate-fade-up">
            {outcome && (
              <div className="glass flex items-center justify-between rounded-2xl p-4" data-testid="puzzle-result">
                <div>
                  <p className="text-xs text-fog-400">{view.phase === "solved" ? "Solved" : "Solution revealed"}</p>
                  <p className="font-display text-2xl font-semibold text-fog-50 tabular-nums">{outcome.newRating}</p>
                </div>
                <span
                  className={`rounded-lg px-2.5 py-1 text-sm font-semibold tabular-nums ${
                    outcome.ratingDelta > 0 ? "bg-success/15 text-success" : outcome.ratingDelta < 0 ? "bg-danger/15 text-danger" : "bg-white/5 text-fog-400"
                  }`}
                >
                  {outcome.ratingDelta > 0 ? "+" : ""}
                  {outcome.ratingDelta === 0 ? "Practice — rating unchanged" : outcome.ratingDelta}
                </span>
              </div>
            )}
            {outcome?.unlocked.map((a) => (
              <div key={a.id} className="flex items-center gap-3 rounded-2xl bg-azure-500/15 p-3 ring-1 ring-azure-400/30 animate-pop">
                <Icon name={a.icon} className="h-6 w-6 text-azure-200" />
                <div>
                  <p className="text-sm font-semibold text-fog-50">Achievement unlocked: {a.title}</p>
                  <p className="text-xs text-fog-300">{a.description}</p>
                </div>
              </div>
            ))}
            <div className="glass rounded-2xl p-5" data-testid="explanation">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">Solution</p>
              <MoveList sans={sans} startsWithBlack={startParts[1] === "b"} firstMoveNumber={Number(startParts[5] ?? 1)} activeIndex={view.ply - 1} className="mt-2" />
              <p className="mt-4 text-sm leading-relaxed text-fog-200">{puzzle.explanation}</p>
              {puzzle.sourceUrl && (
                <a href={puzzle.sourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-azure-300 hover:text-azure-200">
                  View on Lichess ↗
                </a>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={restart} data-testid="restart">
                Restart
              </Button>
              {onNext && (
                <Button onClick={onNext} data-testid="next-bottom">
                  {nextLabel} <Icon name="arrow" className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
