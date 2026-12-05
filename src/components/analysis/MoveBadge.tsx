import { CLASS_INFO, type MoveClass } from "@/lib/analysis/classify";

/** Round marker with the annotation symbol for a move class. */
export function MoveBadge({ cls, className = "h-4 w-4", title }: { cls: MoveClass; className?: string; title?: string }) {
  const info = CLASS_INFO[cls];
  const glyph = cls === "book" ? <BookGlyph /> : info.symbol;
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold leading-none text-ink-950 shadow-[0_1px_4px_rgba(0,0,0,0.45)] ring-1 ring-black/20 ${className}`}
      style={{ background: info.color, containerType: "size" }}
      title={title ?? info.label}
      aria-label={info.label}
      data-class={cls}
    >
      <span style={{ fontSize: "58cqh" }}>{glyph}</span>
    </span>
  );
}

function BookGlyph() {
  return (
    <svg viewBox="0 0 16 16" style={{ width: "1em", height: "1em" }} aria-hidden>
      <path d="M2 3.5C4 2.6 6 2.6 8 3.6c2-1 4-1 6-.1V13c-2-.9-4-.9-6 .1-2-1-4-1-6-.1z" fill="currentColor" />
      <path d="M8 3.6V13" stroke="#fff" strokeOpacity=".55" strokeWidth="1" />
    </svg>
  );
}
