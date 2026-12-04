"use client";

import { useMemo } from "react";
import { Chess } from "chess.js";
import { defaultPieces } from "react-chessboard";

/** Lightweight, non-interactive board for previews and cards (no drag-and-drop runtime). */
export function MiniBoard({
  fen,
  orientation = "white",
  className = "",
  highlight = [],
}: {
  fen: string;
  orientation?: "white" | "black";
  className?: string;
  highlight?: string[];
}) {
  const squares = useMemo(() => {
    let board;
    try {
      board = new Chess(fen).board();
    } catch {
      board = new Chess().board();
    }
    const rows = orientation === "white" ? board : [...board].reverse().map((r) => [...r].reverse());
    return rows.flatMap((row, r) =>
      row.map((piece, c) => {
        const file = orientation === "white" ? c : 7 - c;
        const rank = orientation === "white" ? 8 - r : r + 1;
        const name = `${"abcdefgh"[file]}${rank}`;
        return { name, light: (file + rank) % 2 === 1, piece };
      }),
    );
  }, [fen, orientation]);

  return (
    <div
      className={`grid aspect-square grid-cols-8 overflow-hidden rounded-lg ring-1 ring-azure-300/15 ${className}`}
      role="img"
      aria-label={`Chess position ${fen}`}
    >
      {squares.map((sq) => (
        <div
          key={sq.name}
          className="relative"
          style={{
            backgroundColor: sq.light ? "#dfe6f2" : "#6079a6",
            boxShadow: highlight.includes(sq.name) ? "inset 0 0 0 999px rgba(110,157,255,0.4)" : undefined,
          }}
        >
          {sq.piece && (
            <div className="absolute inset-0 p-[6%]">
              {defaultPieces[`${sq.piece.color}${sq.piece.type.toUpperCase()}`]?.({ svgStyle: { width: "100%", height: "100%" } })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
