"use client";

import { useState } from "react";

const fmtDay = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

/** One series per day as thin bars. Hover or tap a bar to read its value. */
export function BarChart({ data, unit, testId }: { data: { day: string; value: number }[]; unit: [string, string]; testId?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 600;
  const H = 150;
  const top = 8;
  const max = Math.max(1, ...data.map((d) => d.value));
  const slot = W / Math.max(1, data.length);
  const gap = Math.min(4, slot * 0.25);
  const total = data.reduce((n, d) => n + d.value, 0);
  const shown = hover !== null ? data[hover] : null;
  const label = (n: number) => `${n} ${n === 1 ? unit[0] : unit[1]}`;

  return (
    <div data-testid={testId}>
      <p className="mb-2 h-5 text-sm text-fog-300" aria-live="polite">
        {shown ? (
          <>
            <span className="font-semibold tabular-nums text-fog-50">{label(shown.value)}</span> on {fmtDay(shown.day)}
          </>
        ) : (
          <>
            <span className="font-semibold tabular-nums text-fog-50">{label(total)}</span> in {data.length} days
          </>
        )}
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-36 w-full" role="img" aria-label={`${label(total)} over ${data.length} days`} onMouseLeave={() => setHover(null)}>
        <line x1="0" x2={W} y1={top} y2={top} stroke="#22304d" strokeDasharray="3 4" />
        <line x1="0" x2={W} y1={H - 0.5} y2={H - 0.5} stroke="#34436a" />
        {data.map((d, i) => {
          const h = d.value === 0 ? 0 : Math.max(3, ((H - top) * d.value) / max);
          const x = i * slot + gap / 2;
          const w = Math.max(1, slot - gap);
          const r = Math.min(4, w / 2, h);
          const y = H - h;
          const path = h ? `M${x},${H} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${H} Z` : "";
          return (
            <g key={d.day} onMouseEnter={() => setHover(i)} onClick={() => setHover(i)}>
              <rect x={i * slot} y={0} width={slot} height={H} fill="transparent" />
              {path && <path d={path} fill={hover === i ? "#9cbcff" : "#4a7fff"} />}
            </g>
          );
        })}
      </svg>
      <div className="mt-1 flex justify-between text-[11px] text-fog-500">
        <span>{data[0] ? fmtDay(data[0].day) : ""}</span>
        <span>max {max}</span>
        <span>{data.at(-1) ? fmtDay(data.at(-1)!.day) : ""}</span>
      </div>
    </div>
  );
}
