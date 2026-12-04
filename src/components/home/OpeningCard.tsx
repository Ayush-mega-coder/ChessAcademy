import Link from "next/link";
import type { OpeningCourse } from "@/data/openings/types";
import { MiniBoard } from "@/components/board/MiniBoard";
import { Badge, difficultyTone } from "@/components/ui/Badge";
import { signatureFen } from "@/lib/chess/openingFen";

export function OpeningCard({ opening }: { opening: OpeningCourse }) {
  return (
    <Link
      href={`/openings/${opening.slug}`}
      className="glass group flex flex-col overflow-hidden rounded-2xl p-4 transition duration-300 hover:-translate-y-1 hover:ring-1 hover:ring-azure-400/40 hover:shadow-2xl hover:shadow-azure-900/30"
    >
      <MiniBoard fen={signatureFen(opening)} orientation={opening.side} className="transition duration-500 group-hover:brightness-110" />
      <div className="mt-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-semibold text-fog-50">{opening.name}</h3>
          <p className="font-mono text-xs text-fog-400">
            {opening.eco} · {opening.signature}
          </p>
        </div>
        {opening.status === "full" ? <Badge tone="gold">Full course</Badge> : <Badge>Sample</Badge>}
      </div>
      <p className="mt-2 line-clamp-2 text-sm text-fog-300">{opening.tagline}</p>
      <div className="mt-4 flex items-center gap-2 text-xs text-fog-400">
        <Badge tone={difficultyTone(opening.level)}>{opening.level}</Badge>
        <span>Play as {opening.side === "white" ? "White" : "Black"}</span>
        <span>·</span>
        <span>{opening.lessons.length} lessons</span>
      </div>
    </Link>
  );
}
