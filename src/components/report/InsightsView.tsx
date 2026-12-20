"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { savePendingGame } from "@/lib/analysis/session";
import type { PlayerGame } from "@/lib/report/games";
import type { PlayerInsights, Record3 } from "@/lib/report/insights";
import { MistakeTrainer } from "./MistakeTrainer";

const scoreColor = (s: number) => (s >= 80 ? "#4ade80" : s >= 65 ? "#86efac" : s >= 50 ? "#facc15" : s >= 35 ? "#fb923c" : "#f43f5e");

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="glass rounded-2xl p-4">
      <p className="text-xs uppercase tracking-wider text-fog-500">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold text-fog-50">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-fog-400">{sub}</p>}
    </div>
  );
}

const wdl = (r: Record3) => `${r.wins}W · ${r.draws}D · ${r.losses}L`;

function Section({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`glass rounded-2xl p-5 ${className}`}>
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">{title}</h2>
      {children}
    </section>
  );
}

/** Puts the game on the analysis board (it picks up the saved game on load). */
function useOpenOnBoard() {
  const router = useRouter();
  return (g: PlayerGame) => {
    savePendingGame({ startFen: g.startFen, sans: g.sans, headers: g.headers, locked: true, orientation: g.color === "w" ? "white" : "black" });
    router.push("/board");
  };
}

export function InsightsView({ insights: ins, player, partial }: { insights: PlayerInsights; player: string; partial: boolean }) {
  const openOnBoard = useOpenOnBoard();
  const errors = ins.perGame.blunders + ins.perGame.mistakes + ins.perGame.misses;

  return (
    <div className="space-y-6" data-testid="player-report">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-2xl font-semibold text-fog-50">
          {player}&apos;s report <span className="text-base font-normal text-fog-400">· {ins.games} {ins.games === 1 ? "game" : "games"}</span>
        </h2>
        {partial && <p className="text-xs text-azure-300">Updating as games finish…</p>}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Average accuracy" value={ins.accuracy === null ? "—" : ins.accuracy.toFixed(1)} sub={ins.bestGame?.accuracy != null ? `Best game ${ins.bestGame.accuracy.toFixed(1)}` : undefined} />
        <Tile label="Results" value={`${ins.record.score}%`} sub={wdl(ins.record)} />
        <Tile label="Blunders per game" value={ins.perGame.blunders.toFixed(1)} sub={`${ins.perGame.mistakes.toFixed(1)} mistakes · ${ins.perGame.misses.toFixed(1)} misses`} />
        <Tile label="Brilliant + great" value={(ins.perGame.brilliant + ins.perGame.great).toFixed(1)} sub="per game" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Skills">
          <ul className="space-y-3">
            {ins.skills.map((s) => (
              <li key={s.key}>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium text-fog-100">{s.label}</span>
                  <span className="font-mono text-fog-200">{s.score ?? "—"}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-ink-900">
                  {s.score !== null && <div className="h-full rounded-full" style={{ width: `${Math.max(3, s.score)}%`, background: scoreColor(s.score) }} />}
                </div>
                <p className="mt-1 text-xs text-fog-500">{s.detail}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[11px] text-fog-500">Scores out of 100, from Stockfish&apos;s view of your moves. They compare your skills with each other, not with other players.</p>
        </Section>

        <div className="space-y-6">
          <Section title="Strong points">
            {ins.strengths.length ? (
              <ul className="space-y-2">
                {ins.strengths.map((f) => (
                  <li key={f.title} className="flex gap-2 text-sm">
                    <span className="text-success">▲</span>
                    <span><span className="font-semibold text-fog-100">{f.title}.</span> <span className="text-fog-300">{f.text}</span></span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-fog-400">Play a few more games to see your strengths.</p>
            )}
          </Section>
          <Section title="Weaknesses">
            {ins.weaknesses.length ? (
              <ul className="space-y-2">
                {ins.weaknesses.map((f) => (
                  <li key={f.title} className="flex gap-2 text-sm">
                    <span className="text-danger">▼</span>
                    <span><span className="font-semibold text-fog-100">{f.title}.</span> <span className="text-fog-300">{f.text}</span></span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-fog-400">No clear weakness in these games.</p>
            )}
          </Section>
        </div>
      </div>

      <Section title="Tips for you">
        <ol className="grid gap-3 md:grid-cols-2">
          {ins.tips.map((t, i) => (
            <li key={t.title} className="rounded-xl bg-ink-900/50 p-4 ring-1 ring-white/5">
              <p className="font-semibold text-fog-50"><span className="mr-2 text-azure-300">{i + 1}.</span>{t.title}</p>
              <p className="mt-1 text-sm text-fog-300">{t.text}</p>
              {t.href && (
                <Link href={t.href} className="mt-2 inline-block text-sm font-medium text-azure-300 hover:text-azure-200">
                  {t.linkLabel ?? "Practise"} →
                </Link>
              )}
            </li>
          ))}
        </ol>
      </Section>

      {ins.keyMistakes.length > 0 && (
        <Section title="Train your mistakes">
          <p className="-mt-2 mb-4 text-sm text-fog-400">Your costliest moves from these games. Find the move you should have played.</p>
          <MistakeTrainer mistakes={ins.keyMistakes} onOpenGame={openOnBoard} />
        </Section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Openings">
          {ins.openings.length ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-fog-500">
                  <th className="pb-2 font-normal">Opening</th>
                  <th className="pb-2 text-center font-normal">Games</th>
                  <th className="pb-2 text-center font-normal">W/D/L</th>
                  <th className="pb-2 text-right font-normal">Score</th>
                </tr>
              </thead>
              <tbody>
                {ins.openings.slice(0, 10).map((o) => (
                  <tr key={`${o.color}${o.name}`} className="border-t border-white/5">
                    <td className="py-1.5 pr-2">
                      <span className={`mr-2 inline-block h-3 w-3 rounded-sm align-middle ${o.color === "w" ? "bg-[#eef1f6]" : "bg-ink-950 ring-1 ring-white/30"}`} title={o.color === "w" ? "As White" : "As Black"} />
                      <span className="text-fog-100">{o.name}</span>
                    </td>
                    <td className="py-1.5 text-center font-mono text-fog-300">{o.games}</td>
                    <td className="py-1.5 text-center font-mono text-fog-400">{o.wins}/{o.draws}/{o.losses}</td>
                    <td className="py-1.5 text-right font-mono font-semibold" style={{ color: scoreColor(o.score) }}>{o.score}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-fog-400">No opening names found.</p>
          )}
        </Section>

        <Section title="More numbers">
          <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-sm">
            {(["w", "b"] as const).map((c) => (
              <div key={c} className="contents">
                <dt className="text-fog-300">As {c === "w" ? "White" : "Black"}</dt>
                <dd className="text-right font-mono text-fog-100">
                  {ins.byColor[c].games ? `${ins.byColor[c].score}% · ${wdl(ins.byColor[c])}` : "—"}
                </dd>
              </div>
            ))}
            {ins.bySpeed.map((s) => (
              <div key={s.speed} className="contents">
                <dt className="capitalize text-fog-300">{s.speed}</dt>
                <dd className="text-right font-mono text-fog-100">{s.score}% · {wdl(s)}</dd>
              </div>
            ))}
            <dt className="text-fog-300">Against stronger players</dt>
            <dd className="text-right font-mono text-fog-100">{ins.vsStronger.games ? `${ins.vsStronger.score}% · ${wdl(ins.vsStronger)}` : "—"}</dd>
            <dt className="text-fog-300">Against weaker players</dt>
            <dd className="text-right font-mono text-fog-100">{ins.vsWeaker.games ? `${ins.vsWeaker.score}% · ${wdl(ins.vsWeaker)}` : "—"}</dd>
            <dt className="text-fog-300">Won from a winning position</dt>
            <dd className="text-right font-mono text-fog-100">{ins.conversion.chances ? `${ins.conversion.won} of ${ins.conversion.chances}` : "—"}</dd>
            <dt className="text-fog-300">Saved a lost position</dt>
            <dd className="text-right font-mono text-fog-100">{ins.comebacks.chances ? `${ins.comebacks.saved} of ${ins.comebacks.chances}` : "—"}</dd>
            {(["opening", "middlegame", "endgame"] as const).map((p) => (
              <div key={p} className="contents">
                <dt className="capitalize text-fog-300">{p} accuracy</dt>
                <dd className="text-right font-mono text-fog-100">{ins.phaseAccuracy[p]?.toFixed(1) ?? "—"}</dd>
              </div>
            ))}
            <dt className="text-fog-300">Serious errors per game</dt>
            <dd className="text-right font-mono text-fog-100">{errors.toFixed(1)}</dd>
            <dt className="text-fog-300">Inaccuracies per game</dt>
            <dd className="text-right font-mono text-fog-100">{ins.perGame.inaccuracies.toFixed(1)}</dd>
          </dl>
        </Section>
      </div>
    </div>
  );
}
