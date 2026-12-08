"use client";

import { useEffect, useRef } from "react";

/** Two-column move list (White / Black) that keeps the latest move in view. */
export function MoveList({
  sans,
  startsWithBlack = false,
  firstMoveNumber = 1,
  activeIndex,
  onSelect,
  className = "",
  emptyText = "No moves yet.",
}: {
  sans: string[];
  startsWithBlack?: boolean;
  firstMoveNumber?: number;
  activeIndex?: number;
  /** Makes the moves clickable; called with the move's index. */
  onSelect?: (index: number) => void;
  className?: string;
  emptyText?: string;
}) {
  const ref = useRef<HTMLOListElement>(null);
  const active = activeIndex ?? sans.length - 1;
  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    // Scroll only the list (scrollIntoView would also move the page).
    const row = list.querySelector<HTMLElement>("[data-active]")?.closest("li");
    const top = active >= sans.length - 1 ? list.scrollHeight : row ? row.offsetTop - list.clientHeight / 2 : 0;
    list.scrollTo({ top, behavior: "smooth" });
  }, [sans.length, active]);

  const cells: (string | null)[] = startsWithBlack ? [null, ...sans] : [...sans];
  const rows: { no: number; w: string | null; b: string | null; wi: number; bi: number }[] = [];
  for (let i = 0; i < cells.length; i += 2) {
    const offset = startsWithBlack ? -1 : 0;
    rows.push({ no: firstMoveNumber + i / 2, w: cells[i], b: cells[i + 1] ?? null, wi: i + offset, bi: i + 1 + offset });
  }

  const cell = (san: string | null, index: number, blank: string) => {
    const on = index === active;
    const style = `rounded px-2 py-1 text-left ${on ? "bg-azure-500/25 text-azure-100" : "text-fog-200"}`;
    if (!san || !onSelect) return <span className={style} data-active={on || undefined}>{san ?? blank}</span>;
    return (
      <button type="button" className={`${style} hover:bg-white/10`} data-active={on || undefined} onClick={() => onSelect(index)}>
        {san}
      </button>
    );
  };

  if (!sans.length) return <p className={`text-sm text-fog-500 ${className}`}>{emptyText}</p>;

  return (
    <ol ref={ref} className={`scroll-thin relative overflow-y-auto font-mono text-sm ${className}`} data-testid="move-list">
      {rows.map((r) => (
        <li key={r.no} className="grid grid-cols-[2.5rem_1fr_1fr] items-center rounded-md odd:bg-white/[0.02]">
          <span className="px-2 py-1 text-fog-500">{r.no}.</span>
          {cell(r.w, r.wi, "…")}
          {cell(r.b, r.bi, "")}
        </li>
      ))}
    </ol>
  );
}
