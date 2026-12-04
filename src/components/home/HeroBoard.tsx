"use client";

import { useState } from "react";
import { ChessBoard } from "@/components/board/ChessBoard";
import { useChessGame } from "@/components/board/useChessGame";
import { describeStatus, formatMoveList } from "@/lib/chess/moves";

export function HeroBoard() {
  const { fen, makeMove, lastMove, status, history, undo, reset } = useChessGame();
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const moves = formatMoveList(history.map((m) => m.san));

  return (
    <div className="relative">
      <div className="absolute -inset-6 rounded-[2rem] bg-azure-500/10 blur-3xl" aria-hidden="true" />
      <div className="glass relative rounded-3xl p-3 sm:p-4">
        <ChessBoard
          id="hero"
          fen={fen}
          orientation={orientation}
          lastMove={lastMove}
          onMove={(m) => makeMove(m) !== null}
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-sm text-fog-300" aria-live="polite">
            <span
              className={`mr-2 inline-block h-2 w-2 rounded-full ${status.kind === "checkmate" ? "bg-danger" : "bg-success"}`}
            />
            {history.length === 0 ? "Try it — drag or tap a piece" : describeStatus(status)}
          </p>
          <div className="flex gap-1">
            <BoardIconButton label="Undo move" onClick={undo} disabled={!history.length}>
              <path d="M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3" />
            </BoardIconButton>
            <BoardIconButton label="Flip board" onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}>
              <path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3" />
            </BoardIconButton>
            <BoardIconButton label="Reset board" onClick={reset} disabled={!history.length}>
              <path d="M4 4v6h6M20 20v-6h-6M5.6 15a7 7 0 0 0 12.3 2M18.4 9A7 7 0 0 0 6.1 7" />
            </BoardIconButton>
          </div>
        </div>
        <p className="mt-1 min-h-5 truncate px-1 font-mono text-xs text-fog-400">{moves}</p>
      </div>
    </div>
  );
}

export function BoardIconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="rounded-lg p-2 text-fog-300 ring-1 ring-white/10 transition hover:bg-white/5 hover:text-fog-50 disabled:opacity-30"
    >
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  );
}
