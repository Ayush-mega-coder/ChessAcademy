"use client";

import Link from "next/link";
import { LEARNING_PATHS } from "@/data/paths";
import { pathProgress, stepProgress } from "@/lib/progress/paths";
import { useProgress } from "@/lib/progress/useProgress";
import { Badge, difficultyTone } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";

export function LearningPaths() {
  const { progress, hydrated } = useProgress();
  return (
    <div className="space-y-10">
      {LEARNING_PATHS.map((path, pi) => {
        const pct = hydrated ? pathProgress(progress, path) : 0;
        return (
          <section key={path.id} id={path.id} className="glass scroll-mt-24 rounded-3xl p-6 sm:p-8">
            <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
              <div>
                <p className="font-display text-6xl font-bold text-white/10">0{pi + 1}</p>
                <Badge tone={difficultyTone(path.level)}>{path.level}</Badge>
                <h2 className="mt-3 font-display text-3xl font-semibold text-fog-50">{path.title}</h2>
                <p className="text-sm text-fog-400">Rating {path.ratingRange}</p>
                <p className="mt-3 leading-relaxed text-fog-300">{path.description}</p>
                <ProgressBar className="mt-6" value={pct} label="Path progress" />
              </div>
              <ol className="relative space-y-3">
                {path.steps.map((step, i) => {
                  const sp = hydrated ? stepProgress(progress, step) : { done: 0, total: 1, complete: false };
                  return (
                    <li key={step.id}>
                      <Link
                        href={step.href}
                        className={`group flex items-center gap-4 rounded-2xl p-4 ring-1 transition ${
                          sp.complete ? "bg-success/10 ring-success/25" : "bg-ink-800/60 ring-white/5 hover:ring-azure-400/40"
                        }`}
                      >
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-semibold ${
                            sp.complete ? "bg-success/20 text-success" : "bg-ink-600 text-fog-200"
                          }`}
                        >
                          {sp.complete ? <Icon name="check" className="h-5 w-5" /> : i + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium text-fog-50">{step.title}</span>
                          <span className="block text-sm text-fog-400">{step.description}</span>
                          <ProgressBar className="mt-2" value={(sp.done / sp.total) * 100} />
                        </span>
                        <Icon name="arrow" className="h-5 w-5 shrink-0 text-fog-500 transition group-hover:translate-x-1 group-hover:text-azure-300" />
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>
        );
      })}
    </div>
  );
}
