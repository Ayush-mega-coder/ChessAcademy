import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OPENINGS, getOpening } from "@/data/openings";
import { OpeningTrainer } from "@/components/openings/OpeningTrainer";
import { Badge, difficultyTone } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { formatMoveList } from "@/lib/chess/moves";

// Pages are prerendered for every known slug; reading params is expected here.
export const instant = false;

export function generateStaticParams() {
  return OPENINGS.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: PageProps<"/openings/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const opening = getOpening(slug);
  if (!opening) return { title: "Opening not found" };
  return { title: `${opening.name} (${opening.eco})`, description: opening.tagline };
}

export default async function OpeningPage({ params }: PageProps<"/openings/[slug]">) {
  const { slug } = await params;
  const opening = getOpening(slug);
  if (!opening) notFound();

  const variations = opening.lessons.filter((l) => l.kind !== "mistake");
  const mistakes = opening.lessons.filter((l) => l.kind === "mistake");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/openings" className="inline-flex items-center gap-1 text-sm text-fog-400 hover:text-fog-100">
        <Icon name="arrow" className="h-4 w-4 rotate-180" /> All courses
      </Link>
      <header className="mt-4 animate-fade-up">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="blue">ECO {opening.eco}</Badge>
          <Badge tone={difficultyTone(opening.level)}>{opening.level}</Badge>
          <Badge>Play as {opening.side === "white" ? "White" : "Black"}</Badge>
          {opening.status === "full" ? <Badge tone="gold">Full course</Badge> : <Badge>Sample course</Badge>}
        </div>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-fog-50 sm:text-5xl">{opening.name}</h1>
        <p className="mt-3 max-w-3xl text-lg text-fog-300">{opening.tagline}</p>
        <p className="mt-2 font-mono text-sm text-azure-300">{opening.signature}</p>
      </header>

      <div className="mt-8">
        <OpeningTrainer opening={opening} />
      </div>

      <div className="mt-16 grid gap-6 lg:grid-cols-2">
        <section className="glass rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-fog-50">Introduction</h2>
          {opening.intro.map((p, i) => (
            <p key={i} className="mt-4 leading-relaxed text-fog-300">{p}</p>
          ))}
        </section>
        <section className="glass rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-fog-50">Strategic ideas</h2>
          <ul className="mt-4 space-y-3">
            {opening.keyIdeas.map((idea) => (
              <li key={idea} className="flex gap-3 text-fog-200">
                <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-azure-400" /> {idea}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-6">
        <h2 className="font-display text-2xl font-semibold text-fog-50">Typical middlegame plans</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {opening.middlegamePlans.map((plan) => (
            <div key={plan.title} className="glass rounded-2xl p-5">
              <h3 className="font-semibold text-fog-50">{plan.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fog-300">{plan.text}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="glass rounded-2xl p-6">
          <h2 className="font-display text-2xl font-semibold text-fog-50">Variations</h2>
          <ul className="mt-4 divide-y divide-white/5">
            {variations.map((l) => (
              <li key={l.id} className="py-3">
                <p className="font-medium text-fog-100">{l.title}</p>
                <p className="mt-1 font-mono text-xs leading-relaxed text-fog-400">{formatMoveList(l.moves.map((m) => m.san))}</p>
              </li>
            ))}
          </ul>
        </section>
        <section className="glass rounded-2xl p-6">
          <h2 className="font-display text-2xl font-semibold text-fog-50">Common mistakes</h2>
          <ul className="mt-4 divide-y divide-white/5">
            {mistakes.map((l) => {
              const key = l.moves.findLast((m) => m.comment)?.comment;
              return (
                <li key={l.id} className="py-3">
                  <p className="font-medium text-danger/90">{l.title}</p>
                  <p className="mt-1 text-sm text-fog-300">{l.summary}</p>
                  <p className="mt-1 font-mono text-xs leading-relaxed text-fog-400">{formatMoveList(l.moves.map((m) => m.san))}</p>
                  {key && <p className="mt-2 text-sm text-fog-300">{key}</p>}
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-fog-500">Open these lines in the trainer above to step through them on the board.</p>
        </section>
      </div>
    </div>
  );
}
