import type { AnnotatedMove } from "@/lib/chess/annotated";

/** Moves with their notes as readable text (the same notes the board shows one at a time). */
export function AnnotatedLine({ moves }: { moves: AnnotatedMove[] }) {
  const rows: { text: string; note?: string }[] = [];
  let current: string[] = [];
  moves.forEach((m, i) => {
    const number = `${Math.floor(i / 2) + 1}`;
    current.push(i % 2 === 0 ? `${number}. ${m.san}` : current.length === 0 ? `${number}... ${m.san}` : m.san);
    if (m.comment || i === moves.length - 1) {
      rows.push({ text: current.join(" "), note: m.comment });
      current = [];
    }
  });
  return (
    <ol className="mt-3 space-y-2 text-sm leading-relaxed">
      {rows.map((r) => (
        <li key={r.text}>
          <span className="font-mono text-[13px] text-azure-200">{r.text}</span>
          {r.note && <span className="text-fog-300"> — {r.note}</span>}
        </li>
      ))}
    </ol>
  );
}
