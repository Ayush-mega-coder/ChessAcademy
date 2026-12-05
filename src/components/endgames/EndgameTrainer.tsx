"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Arrow } from "react-chessboard";
import type { EndgameDrill } from "@/data/endgames";
import { ChessBoard } from "@/components/board/ChessBoard";
import { MoveList } from "@/components/board/MoveList";
import { Button } from "@/components/ui/Button";
import { Badge, difficultyTone } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import type { MoveInput } from "@/lib/chess/moves";
import { judgeDrill } from "@/lib/endgames/judge";
import { uciToMove } from "@/lib/engine/stockfish";
import { useEngine } from "@/lib/engine/useEngine";
import { useEngineGame } from "@/lib/engine/useEngineGame";
import { progressActions, useProgress } from "@/lib/progress/useProgress";
import { useToday } from "@/lib/progress/useToday";
import type { Achievement } from "@/lib/progress/achievements";

const ENGINE_OPTIONS = { skill: 20, movetime: 500 };

export function EndgameTrainer({ drill, nextId }: { drill: EndgameDrill; nextId: string | null }) {
  const [round, setRound] = useState(0);
  return <Drill key={round} drill={drill} nextId={nextId} onRetry={() => setRound((r) => r + 1)} />;
}

function Drill({ drill, nextId, onRetry }: { drill: EndgameDrill; nextId: string | null; onRetry: () => void }) {
  const { engineRef, status: engineStatus } = useEngine();
  const { progress, hydrated } = useProgress();
  const today = useToday();
  const userColor = drill.fen.split(" ")[1] === "b" ? "b" : "w";
  const [orientation, setOrientation] = useState<"white" | "black">(userColor === "w" ? "white" : "black");
  const [tipsShown, setTipsShown] = useState(0);
  const [hint, setHint] = useState<{ fen: string; arrow: Arrow } | null>(null);
  const [unlocked, setUnlocked] = useState<Achievement[]>([]);
  const recorded = useRef(false);

  const chooseMove = useCallback(async (fen: string) => {
    const engine = engineRef.current;
    if (!engine) return null;
    return (await engine.search(fen, ENGINE_OPTIONS)).bestMove;
  }, [engineRef]);

  const stopWhen = useCallback((sans: string[]) => judgeDrill(drill, sans).state !== "playing", [drill]);
  const g = useEngineGame({ startFen: drill.fen, userColor, chooseMove, enabled: engineStatus === "ready", stopWhen });
  const verdict = judgeDrill(drill, g.sans);
  const done = verdict.state !== "playing";

  useEffect(() => {
    if (!done || recorded.current) return;
    recorded.current = true;
    const res = progressActions.recordEndgame({ id: drill.id, success: verdict.state === "success", date: today ?? new Date().toISOString().slice(0, 10) });
    queueMicrotask(() => setUnlocked(res.unlocked));
  }, [done, verdict.state, drill.id, today]);

  const onMove = (input: MoveInput) => {
    if (done) return false;
    const m = g.userMove(input);
    if (m) setHint(null);
    return m !== null;
  };

  const askHint = async () => {
    const engine = engineRef.current;
    if (!engine || g.engineTurn || done) return;
    const fen = g.fen;
    const res = await engine.search(fen, { skill: 20, movetime: 800 });
    if (res.bestMove) {
      const m = uciToMove(res.bestMove);
      setHint({ fen, arrow: { startSquare: m.from, endSquare: m.to, color: "rgba(242, 201, 76, 0.9)" } });
    }
  };

  const userMoves = g.history.filter((m) => m.color === userColor).length;
  const counter = drill.moveLimit
    ? `Move ${userMoves}/${drill.moveLimit}`
    : drill.holdMoves
      ? `Held ${Math.min(userMoves, drill.holdMoves)}/${drill.holdMoves}`
      : `Move ${userMoves}`;
  const completedBefore = hydrated && progress.endgames[drill.id]?.completed;
  const startParts = drill.fen.split(" ");

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
      <div className="mx-auto w-full min-w-0 max-w-[min(640px,calc(100svh-13rem))]">
        <div className="mb-2 flex items-center justify-between gap-3 rounded-xl bg-ink-800/70 px-3 py-2 text-sm ring-1 ring-white/10">
          <span className="min-w-0 truncate font-medium text-fog-100" data-testid="drill-task">{drill.task}</span>
          <span className="shrink-0 font-mono text-xs tabular-nums text-fog-400">{counter}</span>
        </div>
        <ChessBoard
          id="endgame"
          fen={g.fen}
          orientation={orientation}
          interactive={!done && !g.engineTurn && engineStatus === "ready"}
          movableColor={userColor}
          lastMove={g.lastMove}
          arrows={hint && hint.fen === g.fen ? [hint.arrow] : []}
          onMove={onMove}
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={g.takeBack} disabled={done || !g.canTakeBack} data-testid="drill-undo">
            <Icon name="undo" className="h-4 w-4" /> Undo
          </Button>
          <Button variant="secondary" size="sm" onClick={askHint} disabled={done || g.engineTurn || engineStatus !== "ready"}>
            <Icon name="spark" className="h-4 w-4 text-gold" /> Best move
          </Button>
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Restart
          </Button>
          <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}>
            Flip
          </Button>
        </div>
        <p className="mt-2 text-xs text-fog-500">
          {engineStatus === "loading" ? "Loading Stockfish…" : engineStatus === "error" ? "The engine couldn't load in this browser." : g.thinking ? "Stockfish is thinking…" : `You play ${userColor === "w" ? "White" : "Black"} against full-strength Stockfish.`}
        </p>
      </div>

      <aside className="space-y-4">
        {done && (
          <div
            className={`rounded-2xl p-5 ring-1 animate-pop ${verdict.state === "success" ? "bg-success/10 ring-success/30" : "bg-danger/10 ring-danger/30"}`}
            data-testid="drill-result"
          >
            <p className={`font-display text-2xl font-semibold ${verdict.state === "success" ? "text-success" : "text-danger"}`}>
              {verdict.state === "success" ? "Well done!" : "Not this time"}
            </p>
            <p className="mt-1 text-sm text-fog-200">{verdict.message}</p>
            {unlocked.map((a) => (
              <p key={a.id} className="mt-3 rounded-xl bg-azure-500/15 px-3 py-2 text-sm text-azure-100 ring-1 ring-azure-400/30">
                🏆 Achievement unlocked: {a.title}
              </p>
            ))}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant={verdict.state === "success" ? "secondary" : "primary"} onClick={onRetry}>
                Try again
              </Button>
              {nextId ? (
                <Link href={`/endgames/${nextId}`} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-azure-500 to-azure-600 px-5 text-sm font-medium text-white">
                  Next drill <Icon name="arrow" className="h-4 w-4" />
                </Link>
              ) : (
                <Link href="/endgames" className="inline-flex h-11 items-center justify-center rounded-xl bg-ink-700/70 px-5 text-sm font-medium text-fog-50 ring-1 ring-white/10">
                  All drills
                </Link>
              )}
            </div>
          </div>
        )}
        <div className="glass rounded-2xl p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={difficultyTone(drill.difficulty)}>{drill.difficulty}</Badge>
            <Badge>{drill.category}</Badge>
            {completedBefore && <Badge tone="green">Completed</Badge>}
          </div>
          <h2 className="mt-3 font-display text-xl font-semibold text-fog-50">What to know</h2>
          <ul className="mt-2 space-y-2 text-sm leading-relaxed text-fog-300">
            {drill.lesson.map((p) => (
              <li key={p} className="flex gap-2">
                <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-azure-400" /> {p}
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-2">
            {drill.tips.slice(0, tipsShown).map((t, i) => (
              <p key={t} className="rounded-xl bg-gold/10 px-3 py-2 text-sm text-fog-100 ring-1 ring-gold/25 animate-fade-up">
                <span className="font-semibold text-gold">Tip {i + 1}:</span> {t}
              </p>
            ))}
            {tipsShown < drill.tips.length && (
              <button type="button" className="text-sm text-gold hover:text-gold/80" onClick={() => setTipsShown((n) => n + 1)}>
                {tipsShown === 0 ? "Show a tip" : "Another tip"}
              </button>
            )}
          </div>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">Moves</p>
          <MoveList sans={g.sans} startsWithBlack={startParts[1] === "b"} firstMoveNumber={Number(startParts[5] ?? 1)} className="mt-2 max-h-56" emptyText="Make your first move." />
        </div>
      </aside>
    </div>
  );
}
