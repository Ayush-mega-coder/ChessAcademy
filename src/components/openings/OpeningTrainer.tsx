"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chess, type Move } from "chess.js";
import type { Arrow } from "react-chessboard";
import { lessonIsPracticable, type Lesson, type OpeningCourse } from "@/data/openings";
import { ChessBoard, type HighlightKind } from "@/components/board/ChessBoard";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { START_FEN, describeStatus, getStatus, toUci, type MoveInput } from "@/lib/chess/moves";
import { lessonsCompleted } from "@/lib/progress/selectors";
import { progressActions, useProgress } from "@/lib/progress/useProgress";
import { useToday } from "@/lib/progress/useToday";
import { playSound } from "@/lib/sound/sounds";

type Mode = "learn" | "practice";

interface BuiltLine {
  fens: string[];
  moves: Move[];
  glyphs: string[];
}

function buildLine(lesson: Lesson): BuiltLine {
  const game = new Chess(START_FEN);
  const fens = [game.fen()];
  const moves: Move[] = [];
  const glyphs: string[] = [];
  for (const m of lesson.moves) {
    moves.push(game.move(m.san)); // validated by unit tests; throws loudly if data is broken
    fens.push(game.fen());
    glyphs.push(/[?!]+$/.exec(m.san)?.[0] ?? "");
  }
  return { fens, moves, glyphs };
}

const KIND_LABEL: Record<Lesson["kind"], string> = { main: "Main line", variation: "Variation", mistake: "Common mistake" };

export function OpeningTrainer({ opening }: { opening: OpeningCourse }) {
  const [lessonId, setLessonId] = useState(opening.lessons[0].id);
  const [mode, setMode] = useState<Mode>("learn");
  const lesson = opening.lessons.find((l) => l.id === lessonId) ?? opening.lessons[0];
  const { progress, hydrated } = useProgress();
  const ids = opening.lessons.map((l) => l.id);
  const completed = hydrated ? lessonsCompleted(progress, opening.slug, ids) : 0;
  const practicable = lessonIsPracticable(lesson);
  const effectiveMode: Mode = practicable ? mode : "learn";

  const selectLesson = (id: string) => {
    setLessonId(id);
    document.getElementById("trainer")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div id="trainer" className="grid scroll-mt-24 gap-6 lg:grid-cols-[minmax(0,1fr)_380px] xl:gap-8">
      <LessonPlayer key={`${lesson.id}-${effectiveMode}`} opening={opening} lesson={lesson} mode={effectiveMode} />
      <aside className="space-y-4">
        <div className="glass rounded-2xl p-2">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-ink-900/60 p-1" role="tablist" aria-label="Training mode">
            {(["learn", "practice"] as const).map((m) => (
              <button
                key={m}
                role="tab"
                aria-selected={effectiveMode === m}
                disabled={m === "practice" && !practicable}
                onClick={() => setMode(m)}
                data-testid={`mode-${m}`}
                className={`rounded-lg py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  effectiveMode === m ? "bg-azure-500 text-white shadow" : "text-fog-300 hover:text-fog-50"
                }`}
              >
                {m === "learn" ? "Learn" : "Practice"}
              </button>
            ))}
          </div>
          {!practicable && (
            <p className="px-3 pb-1 pt-2 text-xs text-fog-400">Mistake lines are for study — you don&apos;t want to practise blundering!</p>
          )}
        </div>
        <div className="glass rounded-2xl p-4">
          <ProgressBar value={(completed / ids.length) * 100} label={`Course progress · ${completed}/${ids.length} lessons`} />
          <ul className="scroll-thin mt-4 max-h-[440px] space-y-1 overflow-y-auto" data-testid="lesson-list">
            {opening.lessons.map((l, i) => {
              const rec = hydrated ? progress.openings[opening.slug]?.[l.id] : undefined;
              const active = l.id === lesson.id;
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => selectLesson(l.id)}
                    className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                      active ? "bg-azure-500/15 ring-1 ring-azure-400/30" : "hover:bg-white/5"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                        rec?.practiced ? "bg-success/20 text-success" : rec?.studied ? "bg-azure-500/20 text-azure-200" : "bg-ink-600 text-fog-400"
                      }`}
                    >
                      {rec?.practiced || rec?.studied ? <Icon name="check" className="h-3.5 w-3.5" /> : i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-fog-100">{l.title}</span>
                      <span className={`text-[11px] ${l.kind === "mistake" ? "text-danger/80" : "text-fog-500"}`}>
                        {KIND_LABEL[l.kind]}
                        {rec?.practiced ? ` · practised${rec.bestMistakes !== null ? ` (${rec.bestMistakes} mistakes)` : ""}` : rec?.studied ? " · studied" : ""}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>
    </div>
  );
}

function LessonPlayer({ opening, lesson, mode }: { opening: OpeningCourse; lesson: Lesson; mode: Mode }) {
  const line = useMemo(() => buildLine(lesson), [lesson]);
  const learner: "w" | "b" = opening.side === "white" ? "w" : "b";
  const total = line.moves.length;
  const [index, setIndex] = useState(0);
  const [orientation, setOrientation] = useState(opening.side);
  const [mistakes, setMistakes] = useState(0);
  const [hint, setHint] = useState(false);
  const [wrong, setWrong] = useState<{ from: string; to: string; fen: string } | null>(null);
  const [feedback, setFeedback] = useState<{ tone: "good" | "bad" | "info"; text: string } | null>(null);
  const [finished, setFinished] = useState(false);
  const recorded = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const today = useToday();

  const record = useCallback(
    (m: Mode, mistakeCount: number) => {
      if (recorded.current) return;
      recorded.current = true;
      progressActions.recordLesson({
        slug: opening.slug,
        lessonId: lesson.id,
        mode: m === "learn" ? "study" : "practice",
        mistakes: mistakeCount,
        date: today ?? new Date().toISOString().slice(0, 10),
      });
    },
    [opening.slug, lesson.id, today],
  );

  // Pending timers are not cancelled when the page is left: the page can be shown again, and would be stuck mid-move.

  // Practice: the opponent's book moves are played automatically.
  const sideToMove = index < total ? line.moves[index].color : null;
  const opponentTurn = mode === "practice" && sideToMove !== null && sideToMove !== learner && !finished;
  useEffect(() => {
    if (!opponentTurn) return;
    timer.current = setTimeout(() => {
      const next = index + 1;
      setIndex(next);
      if (next >= total) {
        setFinished(true);
        setFeedback({ tone: "good", text: "Line complete!" });
        record("practice", mistakes);
      }
    }, index === 0 ? 600 : 450);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [opponentTurn, index, total, mistakes, record]);

  const goTo = useCallback(
    (i: number) => {
      const clamped = Math.max(0, Math.min(total, i));
      setIndex(clamped);
      setWrong(null);
      setFeedback(null);
      if (mode === "learn" && clamped === total) {
        setFinished(true);
        record("learn", 0);
      }
    },
    [total, mode, record],
  );

  // Keyboard navigation in Learn mode.
  useEffect(() => {
    if (mode !== "learn") return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") goTo(index + 1);
      if (e.key === "ArrowLeft") goTo(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, index, goTo]);

  const handleMove = (input: MoveInput): boolean => {
    if (index >= total || wrong) return false;
    const expected = line.moves[index];
    const played = toUci({ from: input.from, to: input.to, promotion: input.promotion });
    if (played === toUci(expected)) {
      const next = index + 1;
      setIndex(next);
      setHint(false);
      setFeedback({ tone: "good", text: `${expected.san} — correct!` });
      if (next >= total) {
        setFinished(true);
        setFeedback({ tone: "good", text: mode === "practice" ? "Line complete!" : "Lesson complete!" });
        record(mode, mistakes);
        setTimeout(() => playSound("puzzle-correct"), 250);
      }
      return true;
    }
    // Wrong move: show it briefly (if legal), then take it back.
    const game = new Chess(line.fens[index]);
    let move: Move | null = null;
    try {
      move = game.move(input);
    } catch {
      move = null;
    }
    if (mode === "practice") setMistakes((m) => m + 1);
    playSound("puzzle-wrong");
    setFeedback({
      tone: "bad",
      text: mode === "practice" ? "That's not the book move. Try again — or use a hint." : `Not the lesson move. The book continues with ${expected.san}.`,
    });
    if (move) {
      setWrong({ from: move.from, to: move.to, fen: move.after });
      timer.current = setTimeout(() => setWrong(null), 700);
    }
    return false;
  };

  const restart = () => {
    if (timer.current) clearTimeout(timer.current);
    recorded.current = false;
    setIndex(0);
    setMistakes(0);
    setHint(false);
    setWrong(null);
    setFeedback(null);
    setFinished(false);
  };

  const fen = wrong?.fen ?? line.fens[index];
  const last = index > 0 ? line.moves[index - 1] : null;
  const nextMove = index < total ? line.moves[index] : null;
  const learnerToMove = nextMove?.color === learner;
  const showArrow = nextMove && !wrong && (mode === "learn" || (hint && learnerToMove));
  const arrows: Arrow[] = showArrow
    ? [{ startSquare: nextMove.from, endSquare: nextMove.to, color: mode === "learn" ? "rgba(110, 157, 255, 0.85)" : "rgba(242, 201, 76, 0.9)" }]
    : [];
  const highlights: Partial<Record<string, HighlightKind>> = {};
  if (wrong) {
    highlights[wrong.from] = "wrong";
    highlights[wrong.to] = "wrong";
  }
  const comment = last ? lesson.moves[index - 1].comment : null;
  const status = getStatus(new Chess(line.fens[index]));
  const interactive = !finished && !!nextMove && !wrong && (mode === "learn" || learnerToMove);

  return (
    <div className="min-w-0">
      <div className="mx-auto w-full max-w-[min(640px,calc(100svh-9rem))]">
        <ChessBoard
          id="opening"
          fen={fen}
          orientation={orientation}
          interactive={interactive}
          movableColor={mode === "practice" ? learner : undefined}
          lastMove={wrong ? null : last ? { from: last.from, to: last.to } : null}
          highlights={highlights}
          arrows={arrows}
          onMove={handleMove}
        />
      </div>
      <div className="mx-auto mt-4 w-full max-w-[min(640px,calc(100svh-9rem))] space-y-4">
        <div className="flex flex-wrap items-center gap-2" data-testid="trainer-controls">
          {mode === "learn" ? (
            <>
              <Button variant="secondary" size="sm" onClick={() => goTo(0)} disabled={index === 0} aria-label="First move">⏮</Button>
              <Button variant="secondary" size="sm" onClick={() => goTo(index - 1)} disabled={index === 0} data-testid="prev">◀ Prev</Button>
              <Button size="sm" onClick={() => goTo(index + 1)} disabled={index >= total} data-testid="next-move">Next ▶</Button>
              <Button variant="secondary" size="sm" onClick={() => goTo(total)} disabled={index >= total} aria-label="Last move">⏭</Button>
            </>
          ) : (
            <>
              <Button variant="secondary" size="sm" onClick={() => setHint(true)} disabled={finished || !learnerToMove || hint} data-testid="practice-hint">
                <Icon name="spark" className="h-4 w-4 text-gold" /> Hint
              </Button>
              <Button variant="secondary" size="sm" onClick={restart} data-testid="practice-restart">Restart line</Button>
              <span className="text-xs text-fog-400">Mistakes: <span className="font-semibold text-fog-100" data-testid="mistakes">{mistakes}</span></span>
            </>
          )}
          <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}>
            Flip
          </Button>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={lesson.kind === "mistake" ? "red" : lesson.kind === "main" ? "gold" : "blue"}>{KIND_LABEL[lesson.kind]}</Badge>
              <Badge>{mode === "learn" ? "Learn mode" : `Practice · you play ${learner === "w" ? "White" : "Black"}`}</Badge>
            </div>
            <span className="font-mono text-xs text-fog-400" data-testid="lesson-progress">
              {index}/{total}
            </span>
          </div>
          <h2 className="mt-3 font-display text-xl font-semibold text-fog-50">{lesson.title}</h2>
          <p className="text-sm text-fog-400">{lesson.summary}</p>

          {/* Move strip */}
          <div className="scroll-thin mt-4 flex flex-wrap gap-1 font-mono text-[13px]" data-testid="lesson-moves">
            {line.moves.map((m, i) => {
              const hidden = mode === "practice" && i >= index;
              const moveNo = Math.floor(i / 2) + 1;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={mode === "practice"}
                  onClick={() => goTo(i + 1)}
                  className={`rounded-md px-1.5 py-0.5 transition ${
                    i === index - 1 ? "bg-azure-500/30 text-azure-100" : hidden ? "text-fog-500" : "text-fog-200 hover:bg-white/5"
                  }`}
                >
                  {i % 2 === 0 && <span className="mr-1 text-fog-500">{moveNo}.</span>}
                  {hidden ? "···" : `${m.san}${line.glyphs[i]}`}
                </button>
              );
            })}
          </div>

          <div className="mt-4 min-h-[4.5rem] rounded-xl bg-ink-900/60 p-4 text-sm leading-relaxed text-fog-200 ring-1 ring-white/5" data-testid="lesson-comment">
            {mode === "learn" ? (
              comment ? (
                <>
                  <span className="mr-1 font-mono font-semibold text-azure-300">
                    {last && `${Math.floor((index - 1) / 2) + 1}${last.color === "w" ? "." : "..."} ${last.san}${line.glyphs[index - 1]}`}
                  </span>
                  {comment}
                </>
              ) : index === 0 ? (
                "Step through the line with the arrows (or ← → keys), or play the arrowed move on the board."
              ) : (
                <span className="text-fog-400">{nextMove ? `Next: ${nextMove.san}` : "End of line."}</span>
              )
            ) : finished ? (
              <span>
                Line complete with <strong className="text-fog-50">{mistakes}</strong> mistake{mistakes === 1 ? "" : "s"}.{" "}
                {mistakes === 0 ? "Perfect recall!" : "Run it again to make it stick."}
              </span>
            ) : learnerToMove ? (
              "Your move — play the book move for your side."
            ) : (
              "Opponent is playing…"
            )}
          </div>

          {feedback && (
            <p
              role="status"
              data-testid="lesson-feedback"
              className={`mt-3 text-sm ${feedback.tone === "good" ? "text-success" : feedback.tone === "bad" ? "text-danger" : "text-fog-300"}`}
            >
              {feedback.text}
            </p>
          )}
          {finished && status.kind !== "playing" && (
            <p className="mt-2 text-sm font-semibold text-gold">{describeStatus(status)}</p>
          )}
        </div>

      </div>
    </div>
  );
}
