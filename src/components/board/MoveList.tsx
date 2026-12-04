"use client";

import { useEffect, useRef } from "react";

/** Two-column move list (White / Black) that keeps the latest move in view. */
export function MoveList({
  sans,
  startsWithBlack = false,
  firstMoveNumber = 1,
  activeIndex,
  className = "",
  emptyText = "No moves yet.",
}: {
  sans: string[];
  startsWithBlack?: boolean;
  firstMoveNumber?: number;
  activeIndex?: number;
  className?: string;
  emptyText?: string;
}) {
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [sans.length]);

  const cells: (string | null)[] = startsWithBlack ? [null, ...sans] : [...sans];
  const rows: { no: number; w: string | null; b: string | null; wi: number; bi: number }[] = [];
  for (let i = 0; i < cells.length; i += 2) {
    const offset = startsWithBlack ? -1 : 0;
    rows.push({ no: firstMoveNumber + i / 2, w: cells[i], b: cells[i + 1] ?? null, wi: i + offset, bi: i + 1 + offset });
  }
  const active = activeIndex ?? sans.length - 1;

  if (!sans.length) return <p className={`text-sm text-fog-500 ${className}`}>{emptyText}</p>;

  return (
    <ol ref={ref} className={`scroll-thin overflow-y-auto font-mono text-sm ${className}`} data-testid="move-list">
      {rows.map((r) => (
        <li key={r.no} className="grid grid-cols-[2.5rem_1fr_1fr] items-center rounded-md odd:bg-white/[0.02]">
          <span className="px-2 py-1 text-fog-500">{r.no}.</span>
          <span className={`rounded px-2 py-1 ${r.wi === active ? "bg-azure-500/25 text-azure-100" : "text-fog-200"}`}>{r.w ?? "…"}</span>
          <span className={`rounded px-2 py-1 ${r.bi === active ? "bg-azure-500/25 text-azure-100" : "text-fog-200"}`}>{r.b ?? ""}</span>
        </li>
      ))}
    </ol>
  );
}
