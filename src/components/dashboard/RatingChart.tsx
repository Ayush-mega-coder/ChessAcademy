import { DEFAULT_RATING } from "@/lib/progress/types";

/** Minimal SVG line chart of puzzle-rating history. */
export function RatingChart({ history }: { history: { date: string; rating: number }[] }) {
  const points = [{ date: "start", rating: DEFAULT_RATING }, ...history];
  if (history.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl bg-ink-900/50 text-sm text-fog-500">
        Solve puzzles to see your rating graph.
      </div>
    );
  }
  const W = 600;
  const H = 160;
  const pad = 12;
  const values = points.map((p) => p.rating);
  const min = Math.min(...values) - 20;
  const max = Math.max(...values) + 20;
  const x = (i: number) => pad + (i / Math.max(1, points.length - 1)) * (W - pad * 2);
  const y = (v: number) => pad + (1 - (v - min) / (max - min)) * (H - pad * 2);
  const d = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.rating).toFixed(1)}`).join(" ");
  const area = `${d} L${x(points.length - 1).toFixed(1)},${H - pad} L${x(0).toFixed(1)},${H - pad} Z`;
  const last = points.at(-1)!;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-40 w-full" role="img" aria-label={`Rating history: from ${DEFAULT_RATING} to ${last.rating} over ${history.length} rated puzzles`}>
      <defs>
        <linearGradient id="rating-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a7fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#4a7fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <line x1={pad} x2={W - pad} y1={y(DEFAULT_RATING)} y2={y(DEFAULT_RATING)} stroke="#34436a" strokeDasharray="4 4" />
      <path d={area} fill="url(#rating-fill)" />
      <path d={d} fill="none" stroke="#6e9dff" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.rating)} r={i === points.length - 1 ? 4.5 : 2.5} fill={i === points.length - 1 ? "#c6d9ff" : "#4a7fff"}>
          <title>{`${p.date === "start" ? "Start" : p.date}: ${p.rating}`}</title>
        </circle>
      ))}
    </svg>
  );
}
