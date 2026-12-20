"use client";

import { useState } from "react";
import { Chess } from "chess.js";
import { ChessBoard } from "@/components/board/ChessBoard";
import { MiniBoard } from "@/components/board/MiniBoard";
import { MoveBadge } from "@/components/analysis/MoveBadge";
import { Button } from "@/components/ui/Button";
import { CLASS_INFO } from "@/lib/analysis/classify";
import type { MoveInput } from "@/lib/chess/moves";
import type { PlayerGame } from "@/lib/report/games";
import type { KeyMistake } from "@/lib/report/insights";

type Verdict = "waiting" | "right" | "wrong" | "shown";

const moveNo = (ply: number) => `${Math.floor(ply / 2) + 1}${ply % 2 === 0 ? "." : "…"}`;

/**
 * The player's own worst moves as puzzles: the position before the mistake, find the engine's move.
 */
export function MistakeTrainer({ mistakes, onOpenGame }: { mistakes: KeyMistake[]; onOpenGame: (g: PlayerGame) => void }) {
  const [active, setActive] = useState(0);
  const [verdict, setVerdict] = useState<Verdict>("waiting");
  const [fen, setFen] = useState<string | null>(null);
  const [solved, setSolved] = useState<Set<number>>(new Set());

  const current = mistakes[Math.min(active, mistakes.length - 1)];
  const { game, move } = current;
  const startFen = move.fenBefore!;
  const shownFen = fen ?? startFen;
  const orientation = game.color === "w" ? "white" : "black";

  const pick = (i: number) => {
    setActive(i);
    setVerdict("waiting");
    setFen(null);
  };

  const showBest = () => {
    if (!move.bestUci) return;
    const g = new Chess(startFen);
    try {
      g.move({ from: move.bestUci.slice(0, 2), to: move.bestUci.slice(2, 4), promotion: move.bestUci[4] });
      setFen(g.fen());
    } catch {
      // Keep the position.
    }
    setVerdict("shown");
  };

  const onMove = (m: MoveInput): boolean => {
    if (verdict === "right" || verdict === "shown") return false;
    const g = new Chess(startFen);
    let played;
    try {
      played = g.move(m);
    } catch {
      return false;
    }
    const uci = `${played.from}${played.to}${played.promotion ?? ""}`;
    if (uci === move.bestUci || played.san === move.bestSan) {
      setFen(g.fen());
      setVerdict("right");
      setSolved((s) => new Set(s).add(active));
    } else {
      setVerdict("wrong");
    }
    return false;
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,420px)_1fr]">
      <div>
        <ChessBoard
          id="mistake-trainer"
          fen={shownFen}
          orientation={orientation}
          onMove={onMove}
          interactive={verdict === "waiting" || verdict === "wrong"}
          movableColor={game.color}
        />
      </div>
      <div className="space-y-4">
        <div className="space-y-2" data-testid="mistake-panel">
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <MoveBadge cls={move.cls} className="h-5 w-5" />
            <span className="text-fog-300">
              Move {moveNo(move.ply)} vs {game.opponent}: you played{" "}
              <span className="font-mono font-semibold" style={{ color: CLASS_INFO[move.cls].color }}>{move.san}</span>
            </span>
          </p>
          <p className="text-xs text-fog-500">Your winning chances went from {Math.round(move.winBefore)}% to {Math.round(move.winAfter)}%.</p>
          <p className="text-base font-semibold text-fog-50">Find a better move for {game.color === "w" ? "White" : "Black"}.</p>
          {verdict === "right" && <p className="text-sm font-semibold" style={{ color: CLASS_INFO.best.color }}>Correct — {move.bestSan} is the engine&apos;s move.</p>}
          {verdict === "wrong" && <p className="text-sm text-danger">Not the engine&apos;s choice. Try again.</p>}
          {verdict === "shown" && <p className="text-sm text-fog-200">The best move was <span className="font-mono font-semibold" style={{ color: CLASS_INFO.best.color }}>{move.bestSan}</span>.</p>}
          <div className="flex flex-wrap gap-2 pt-1">
            {(verdict === "waiting" || verdict === "wrong") && move.bestUci && (
              <Button size="sm" variant="secondary" onClick={showBest}>Show answer</Button>
            )}
            {active < mistakes.length - 1 && (
              <Button size="sm" onClick={() => pick(active + 1)}>Next mistake →</Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => onOpenGame(game)}>Open game on the board</Button>
          </div>
        </div>

        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-8 lg:grid-cols-4">
          {mistakes.map((m, i) => (
            <li key={`${m.game.id}-${m.move.ply}`}>
              <button
                type="button"
                onClick={() => pick(i)}
                aria-label={`Mistake ${i + 1}: ${m.move.san}`}
                aria-pressed={i === active}
                className={`relative block w-full rounded-lg p-0.5 ring-2 transition ${i === active ? "ring-azure-400" : solved.has(i) ? "ring-success/60" : "ring-transparent hover:ring-white/20"}`}
              >
                <MiniBoard fen={m.move.fenBefore!} orientation={m.game.color === "w" ? "white" : "black"} />
                {solved.has(i) && <span className="absolute right-1 top-1 rounded bg-ink-950/80 px-1 text-[10px] text-success">✓</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
