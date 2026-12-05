"use client";

import Link from "next/link";
import { useState } from "react";
import { FAMOUS_GAMES, FAMOUS_PLAYERS, type FamousGame } from "@/data/games";
import { MiniBoard } from "@/components/board/MiniBoard";
import { Badge } from "@/components/ui/Badge";
import { Chess } from "chess.js";

function finalFen(g: FamousGame): string {
  const c = new Chess();
  for (const m of g.moves) c.move(m.san);
  return c.fen();
}

const FINAL = Object.fromEntries(FAMOUS_GAMES.map((g) => [g.slug, finalFen(g)]));

export function GameCards({ limit }: { limit?: number }) {
  const [player, setPlayer] = useState<string>("All");
  const list = FAMOUS_GAMES.filter((g) => player === "All" || g.featuring.includes(player)).slice(0, limit);

  return (
    <div>
      {!limit && (
        <div className="scroll-thin -mx-4 mb-6 overflow-x-auto px-4">
          <div className="flex min-w-max gap-2" role="group" aria-label="Filter by player">
            {["All", ...FAMOUS_PLAYERS].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlayer(p)}
                aria-pressed={player === p}
                className={`rounded-full px-3.5 py-1.5 text-sm ring-1 transition ${
                  player === p ? "bg-azure-500 text-white ring-azure-400" : "bg-ink-800/70 text-fog-300 ring-white/10 hover:text-fog-50"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((g) => (
          <Link
            key={g.slug}
            href={`/games/${g.slug}`}
            className="glass group flex flex-col overflow-hidden rounded-2xl transition hover:-translate-y-0.5 hover:ring-1 hover:ring-azure-400/40"
            data-testid={`game-${g.slug}`}
          >
            <div className="p-3 pb-0">
              <MiniBoard fen={FINAL[g.slug]} orientation={g.result === "0-1" ? "black" : "white"} />
            </div>
            <div className="flex flex-1 flex-col p-4">
              <div className="flex flex-wrap gap-1.5">
                <Badge tone="gold">{g.year}</Badge>
                <Badge>{g.result}</Badge>
              </div>
              <p className="mt-2 font-display text-lg font-semibold text-fog-50 group-hover:text-azure-200">{g.title}</p>
              <p className="text-xs text-fog-400">
                {g.white} – {g.black}
              </p>
              <p className="mt-2 text-sm text-fog-300">{g.hook}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
