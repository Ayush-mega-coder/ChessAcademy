import { formatScore, winPercent, type Score } from "@/lib/analysis/classify";

/** Vertical evaluation bar. White's share grows from White's side of the board. */
export function EvalBar({ score, orientation }: { score: Score | null; orientation: "white" | "black" }) {
  const white = score ? winPercent(score) : 50;
  const label = score ? formatScore(score) : "0.0";
  const whiteAhead = white >= 50;
  const whiteAtBottom = orientation === "white";
  return (
    <div
      className="relative h-full w-full overflow-hidden rounded-md bg-[#2b2f38] ring-1 ring-white/10"
      data-testid="eval-bar"
      aria-label={`Evaluation ${label}`}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(white)}
    >
      <div
        className="absolute inset-x-0 bg-[#eef1f6] transition-[height] duration-500 ease-out"
        style={{ height: `${white}%`, [whiteAtBottom ? "bottom" : "top"]: 0 }}
      />
      <span
        className={`absolute inset-x-0 text-center font-mono text-[10px] font-bold ${whiteAhead ? "text-ink-900" : "text-fog-50"}`}
        style={{ [whiteAhead === whiteAtBottom ? "bottom" : "top"]: 4 }}
      >
        {label.replace(/^\+/, "")}
      </span>
    </div>
  );
}
