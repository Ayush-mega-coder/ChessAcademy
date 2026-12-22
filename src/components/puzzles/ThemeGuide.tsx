import { Chess } from "chess.js";
import type { ThemeGuideData } from "@/data/themeGuides";
import { MiniBoard } from "@/components/board/MiniBoard";

export function ThemeGuide({ label, guide }: { label: string; guide: ThemeGuideData }) {
  const black = new Chess(guide.example.fen).turn() === "b";
  return (
    <article id="guide" className="glass mt-10 scroll-mt-24 rounded-2xl p-6 leading-relaxed text-fog-300 sm:p-8">
      <h2 className="font-display text-2xl font-semibold text-fog-50">{label}: a short guide</h2>
      {guide.what.map((p) => (
        <p key={p} className="mt-4 max-w-3xl">{p}</p>
      ))}
      <h3 className="mt-8 font-display text-xl font-semibold text-fog-50">How to spot it</h3>
      <ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5">
        {guide.spot.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <h3 className="mt-8 font-display text-xl font-semibold text-fog-50">Worked example</h3>
      <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,320px)_1fr]">
        <figure>
          <MiniBoard fen={guide.example.fen} orientation={black ? "black" : "white"} />
          <figcaption className="mt-2 text-center text-sm text-fog-400">{black ? "Black" : "White"} to move</figcaption>
        </figure>
        <div>
          <p className="font-mono text-sm text-azure-200">{guide.example.line}</p>
          {guide.example.text.map((p) => (
            <p key={p} className="mt-3">{p}</p>
          ))}
        </div>
      </div>
      <h3 className="mt-8 font-display text-xl font-semibold text-fog-50">Common mistake</h3>
      <p className="mt-3 max-w-3xl">{guide.mistake}</p>
    </article>
  );
}
