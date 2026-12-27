import { Chess } from "chess.js";
import type { EndgameGuideData } from "@/data/endgameGuides";
import { MiniBoard } from "@/components/board/MiniBoard";

export function EndgameGuide({ title, guide }: { title: string; guide: EndgameGuideData }) {
  const black = new Chess(guide.example.fen).turn() === "b";
  const heading = "mt-8 font-display text-xl font-semibold text-fog-50";
  return (
    <article id="guide" className="glass mt-10 scroll-mt-24 rounded-2xl p-6 leading-relaxed text-fog-300 sm:p-8">
      <h2 className="font-display text-2xl font-semibold text-fog-50">{title}: how it works</h2>
      {guide.why.map((p) => (
        <p key={p} className="mt-4 max-w-3xl">{p}</p>
      ))}
      <h3 className={heading}>The method, step by step</h3>
      <ol className="mt-3 max-w-3xl list-decimal space-y-2 pl-5">
        {guide.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <h3 className={heading}>A position to remember</h3>
      <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,320px)_1fr]">
        <figure>
          <MiniBoard fen={guide.example.fen} orientation={black ? "black" : "white"} />
          <figcaption className="mt-2 text-center text-sm text-fog-400">{guide.example.caption}</figcaption>
        </figure>
        <div>
          {guide.example.line && <p className="font-mono text-sm text-azure-200">{guide.example.line}</p>}
          {guide.example.text.map((p) => (
            <p key={p} className="mt-3">{p}</p>
          ))}
        </div>
      </div>
      <h3 className={heading}>Common mistakes</h3>
      <ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5">
        {guide.mistakes.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
    </article>
  );
}
