"use client";

import { defaultPieces } from "react-chessboard";
import type { PromotionPiece } from "@/lib/chess/moves";

const CHOICES: { piece: PromotionPiece; label: string }[] = [
  { piece: "q", label: "Queen" },
  { piece: "r", label: "Rook" },
  { piece: "b", label: "Bishop" },
  { piece: "n", label: "Knight" },
];

interface Props {
  color: "w" | "b";
  onSelect: (piece: PromotionPiece) => void;
  onCancel: () => void;
}

export function PromotionPicker({ color, onSelect, onCancel }: Props) {
  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center bg-ink-950/60 backdrop-blur-[2px] animate-pop"
      onClick={onCancel}
      role="dialog"
      aria-label="Choose promotion piece"
    >
      <div
        className="glass rounded-2xl p-4 shadow-2xl shadow-black/50"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="mb-3 text-center text-sm font-medium text-fog-200">Promote to</p>
        <div className="grid grid-cols-4 gap-2">
          {CHOICES.map(({ piece, label }) => {
            const render = defaultPieces[`${color}${piece.toUpperCase()}`];
            return (
              <button
                key={piece}
                type="button"
                data-testid={`promote-${piece}`}
                aria-label={`Promote to ${label}`}
                onClick={() => onSelect(piece)}
                className="flex h-16 w-16 items-center justify-center rounded-xl bg-ink-700/80 p-2 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:bg-azure-600/40 hover:ring-azure-400 sm:h-20 sm:w-20"
              >
                {render?.()}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="mt-3 w-full rounded-lg py-1.5 text-xs text-fog-400 hover:text-fog-200"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
