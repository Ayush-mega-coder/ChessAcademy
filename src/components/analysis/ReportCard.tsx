"use client";

import { CLASS_INFO, CLASS_ORDER, type MoveClass } from "@/lib/analysis/classify";
import type { GameReview, SideReport } from "@/lib/analysis/review";
import { MoveBadge } from "./MoveBadge";
import { EvalGraph } from "./EvalGraph";

const PHASES = [
  ["opening", "Opening"],
  ["middlegame", "Middlegame"],
  ["endgame", "Endgame"],
] as const;

function phaseMark(acc: number | null) {
  if (acc === null) return <span className="text-fog-500">—</span>;
  const cls: MoveClass = acc >= 90 ? "best" : acc >= 80 ? "excellent" : acc >= 65 ? "good" : acc >= 50 ? "inaccuracy" : acc >= 35 ? "mistake" : "blunder";
  return <MoveBadge cls={cls} className="h-5 w-5" title={`${acc.toFixed(1)}% accuracy`} />;
}

const fmt = (a: number | null) => (a === null ? "—" : a.toFixed(1));

export function ReportCard({
  review,
  names,
  ply,
  onSelect,
  onNextKeyMove,
}: {
  review: GameReview;
  names: { white: string; black: string; whiteElo?: string; blackElo?: string };
  ply: number;
  onSelect: (ply: number) => void;
  onNextKeyMove: (color: "w" | "b") => void;
}) {
  const sides: [SideReport, string, string | undefined, "w" | "b"][] = [
    [review.white, names.white, names.whiteElo, "w"],
    [review.black, names.black, names.blackElo, "b"],
  ];
  return (
    <div className="glass space-y-4 rounded-2xl p-5" data-testid="report">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">Game report</p>
        <p className="text-[11px] text-fog-500">Stockfish depth {review.depth}</p>
      </div>
      {review.opening && <p className="-mt-2 text-sm text-fog-300">{review.opening}</p>}

      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3 text-center">
        {sides.map(([side, name, elo, color], i) => (
          <div key={color} className={i === 1 ? "order-3" : ""}>
            <p className="truncate text-sm font-medium text-fog-100" title={name}>{name}</p>
            {elo && <p className="text-[11px] text-fog-500">{elo}</p>}
            <p
              className={`mx-auto mt-2 w-fit rounded-lg px-3 py-1.5 font-display text-2xl font-semibold ${color === "w" ? "bg-[#eef1f6] text-ink-900" : "bg-ink-950 text-fog-50 ring-1 ring-white/15"}`}
              data-testid={`accuracy-${color}`}
            >
              {fmt(side.accuracy)}
            </p>
          </div>
        ))}
        <p className="order-2 pb-2 text-xs uppercase tracking-wider text-fog-500">Accuracy</p>
      </div>

      <EvalGraph review={review} ply={ply} onSelect={onSelect} />

      <table className="w-full text-sm">
        <tbody>
          {CLASS_ORDER.filter((c) => c !== "forced" || review.white.counts.forced + review.black.counts.forced > 0).map((c) => (
            <tr key={c} className="border-t border-white/5">
              <td className="w-10 py-1 text-center font-mono font-semibold" style={{ color: CLASS_INFO[c].color }}>
                {review.white.counts[c]}
              </td>
              <td className="py-1">
                <span className="flex items-center justify-center gap-2 text-fog-200">
                  <MoveBadge cls={c} className="h-5 w-5" />
                  <span className="w-20">{CLASS_INFO[c].label}</span>
                </span>
              </td>
              <td className="w-10 py-1 text-center font-mono font-semibold" style={{ color: CLASS_INFO[c].color }}>
                {review.black.counts[c]}
              </td>
            </tr>
          ))}
          {PHASES.map(([key, label]) => (
            <tr key={key} className="border-t border-white/5">
              <td className="py-1.5"><span className="flex justify-center">{phaseMark(review.white.phases[key])}</span></td>
              <td className="py-1.5 text-center text-fog-400">{label}</td>
              <td className="py-1.5"><span className="flex justify-center">{phaseMark(review.black.phases[key])}</span></td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => onNextKeyMove("w")} className="rounded-lg bg-ink-900/60 px-2 py-2 text-xs text-fog-200 ring-1 ring-white/10 hover:ring-azure-400/40">
          Next White mistake →
        </button>
        <button type="button" onClick={() => onNextKeyMove("b")} className="rounded-lg bg-ink-900/60 px-2 py-2 text-xs text-fog-200 ring-1 ring-white/10 hover:ring-azure-400/40">
          Next Black mistake →
        </button>
      </div>
    </div>
  );
}
