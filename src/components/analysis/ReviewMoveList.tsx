"use client";

import { Fragment, useEffect, useRef } from "react";
import type { Move } from "chess.js";
import type { ReviewedMove } from "@/lib/analysis/review";
import type { Variation } from "./useAnalysisGame";
import { MoveBadge } from "./MoveBadge";

interface Props {
  moves: Move[];
  review: ReviewedMove[] | null;
  startFen: string;
  cursor: { line: "main" | "var"; ply: number };
  variation: Variation | null;
  variationMoves: Move[];
  onSelect: (ply: number) => void;
  onSelectVar: (ply: number) => void;
  onExitVariation: () => void;
}

function moveNumberAt(startFen: string, index: number) {
  const [, turn, , , , full] = startFen.split(" ");
  const offset = turn === "b" ? 1 : 0;
  return { no: Number(full ?? 1) + Math.floor((index + offset) / 2), white: (index + offset) % 2 === 0 };
}

export function ReviewMoveList({ moves, review, startFen, cursor, variation, variationMoves, onSelect, onSelectVar, onExitVariation }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const active = cursor.line === "main" ? cursor.ply - 1 : -1;

  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>("[data-active='true']");
    if (el && ref.current) {
      const box = ref.current;
      const top = el.offsetTop - box.offsetTop;
      if (top < box.scrollTop || top > box.scrollTop + box.clientHeight - 40) box.scrollTo({ top: top - box.clientHeight / 2, behavior: "smooth" });
    }
  }, [cursor, moves.length]);

  if (!moves.length && !variationMoves.length) return <p className="text-sm text-fog-500">No moves yet — play on the board or load a game.</p>;

  const blackFirst = startFen.split(" ")[1] === "b";
  const cells: (number | null)[] = blackFirst ? [null, ...moves.map((_, i) => i)] : moves.map((_, i) => i);
  const rows: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 2) rows.push([cells[i], cells[i + 1] ?? null]);
  const firstNo = moveNumberAt(startFen, 0).no;

  const cell = (i: number | null) => {
    if (i === null) return <span className="px-2 py-1 text-fog-500">…</span>;
    const r = review?.[i];
    const isActive = i === active;
    return (
      <button
        type="button"
        onClick={() => onSelect(i + 1)}
        data-active={isActive}
        className={`flex items-center gap-1.5 rounded px-2 py-1 text-left transition ${isActive ? "bg-azure-500/25 text-azure-100" : "text-fog-200 hover:bg-white/5"}`}
      >
        {r && <MoveBadge cls={r.cls} className="h-4 w-4" />}
        <span>{moves[i].san}</span>
      </button>
    );
  };

  const branchRow = variation ? Math.floor((variation.from + (blackFirst ? 1 : 0)) / 2) : -1;
  const varBlock = variation && (
    <li className="my-1 rounded-lg bg-ink-900/70 px-2 py-1.5 ring-1 ring-azure-400/20" data-testid="variation">
      <div className="flex flex-wrap items-center gap-x-1 gap-y-0.5">
        {variationMoves.map((m, k) => {
          const { no, white } = moveNumberAt(startFen, variation.from + k);
          const isActive = cursor.line === "var" && cursor.ply === k + 1;
          return (
            <Fragment key={k}>
              {(white || k === 0) && <span className="text-xs text-fog-500">{white ? `${no}.` : `${no}…`}</span>}
              <button
                type="button"
                onClick={() => onSelectVar(k + 1)}
                data-active={isActive}
                className={`rounded px-1.5 py-0.5 text-xs ${isActive ? "bg-azure-500/30 text-azure-100" : "text-fog-300 hover:bg-white/5"}`}
              >
                {m.san}
              </button>
            </Fragment>
          );
        })}
        <button type="button" onClick={onExitVariation} className="ml-auto text-[11px] text-azure-300 hover:text-azure-200" aria-label="Delete variation">
          ✕ close
        </button>
      </div>
    </li>
  );

  return (
    <div ref={ref} className="scroll-thin relative max-h-80 overflow-y-auto font-mono text-sm">
      <ol data-testid="move-list">
        {rows.map(([w, b], r) => (
          <Fragment key={r}>
            <li className="grid grid-cols-[2.5rem_1fr_1fr] items-center rounded-md odd:bg-white/[0.02]">
              <span className="px-2 py-1 text-fog-500">{firstNo + r}.</span>
              {cell(w)}
              {b === null && w !== null && r === rows.length - 1 ? <span /> : cell(b)}
            </li>
            {r === Math.min(branchRow, rows.length - 1) && varBlock}
          </Fragment>
        ))}
        {!rows.length && varBlock}
      </ol>
    </div>
  );
}
