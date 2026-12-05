"use client";

import Link from "next/link";
import { ENDGAMES, ENDGAME_CATEGORIES } from "@/data/endgames";
import { MiniBoard } from "@/components/board/MiniBoard";
import { Badge, difficultyTone } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useProgress } from "@/lib/progress/useProgress";

const GOAL_LABEL = { mate: "Checkmate", promote: "Promote", bareKing: "Win material", draw: "Hold the draw" } as const;

export function EndgameList() {
  const { progress, hydrated } = useProgress();
  const completed = hydrated ? ENDGAMES.filter((e) => progress.endgames[e.id]?.completed).length : 0;

  return (
    <div className="space-y-10">
      <div className="glass max-w-md rounded-2xl p-4">
        <ProgressBar value={(completed / ENDGAMES.length) * 100} label={`${completed} of ${ENDGAMES.length} drills completed`} />
      </div>
      {ENDGAME_CATEGORIES.map((cat) => (
        <section key={cat}>
          <h2 className="font-display text-2xl font-semibold text-fog-50">{cat}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {ENDGAMES.filter((e) => e.category === cat).map((e) => {
              const rec = hydrated ? progress.endgames[e.id] : undefined;
              return (
                <Link
                  key={e.id}
                  href={`/endgames/${e.id}`}
                  className="glass group flex flex-col overflow-hidden rounded-2xl transition hover:-translate-y-0.5 hover:ring-1 hover:ring-azure-400/40"
                  data-testid={`endgame-${e.id}`}
                >
                  <div className="relative p-3 pb-0">
                    <MiniBoard fen={e.fen} orientation={e.fen.split(" ")[1] === "b" ? "black" : "white"} />
                    {rec?.completed && (
                      <span className="absolute right-5 top-5 flex h-7 w-7 items-center justify-center rounded-full bg-success text-white shadow-lg">
                        <Icon name="check" className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone={difficultyTone(e.difficulty)}>{e.difficulty}</Badge>
                      <Badge>{GOAL_LABEL[e.goal]}</Badge>
                    </div>
                    <p className="mt-2 font-semibold text-fog-50 group-hover:text-azure-200">{e.title}</p>
                    <p className="mt-1 text-sm text-fog-400">{e.task}</p>
                    {rec && !rec.completed && <p className="mt-auto pt-2 text-xs text-gold">{rec.attempts} attempt{rec.attempts === 1 ? "" : "s"} — keep going</p>}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
