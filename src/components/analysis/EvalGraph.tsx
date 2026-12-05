"use client";

import type { MouseEvent } from "react";
import { CLASS_INFO, winPercent } from "@/lib/analysis/classify";
import type { GameReview } from "@/lib/analysis/review";

const W = 600;
const H = 120;
const MARKED = new Set(["brilliant", "great", "inaccuracy", "mistake", "miss", "blunder"]);

/** Win-chance graph across the game. Click to jump to a move. */
export function EvalGraph({ review, ply, onSelect }: { review: GameReview; ply: number; onSelect: (ply: number) => void }) {
  const n = review.positions.length;
  const x = (i: number) => (n <= 1 ? 0 : (i / (n - 1)) * W);
  const y = (i: number) => H - (winPercent(review.positions[i].score) / 100) * H;
  const pts = review.positions.map((_, i) => `${x(i).toFixed(1)},${y(i).toFixed(1)}`);
  const area = `M0,${H} L${pts.join(" L")} L${W},${H} Z`;

  const pick = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width) * (n - 1));
    onSelect(Math.max(0, Math.min(n - 1, i)));
  };

  return (
    <div className="relative" data-testid="eval-graph">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="block h-24 w-full cursor-pointer rounded-lg bg-[#2b2f38]"
        onClick={pick}
        role="img"
        aria-label="Evaluation graph — click to jump to a move"
      >
        <path d={area} fill="#eef1f6" />
        <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke="#8592ab" strokeOpacity=".5" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        <line x1={x(ply)} x2={x(ply)} y1="0" y2={H} stroke="#6e9dff" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      {review.moves
        .filter((m) => MARKED.has(m.cls))
        .map((m) => (
          <button
            key={m.index}
            type="button"
            onClick={() => onSelect(m.index + 1)}
            className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-ink-900 transition-transform hover:scale-150"
            style={{ left: `${(x(m.index + 1) / W) * 100}%`, top: `${(y(m.index + 1) / H) * 100}%`, background: CLASS_INFO[m.cls].color }}
            title={`${m.san} — ${CLASS_INFO[m.cls].label}`}
            aria-label={`${m.san}, ${CLASS_INFO[m.cls].label}`}
          />
        ))}
    </div>
  );
}
