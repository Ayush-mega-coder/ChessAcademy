import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FAMOUS_GAMES, getFamousGame } from "@/data/games";
import { GameViewer } from "@/components/games/GameViewer";
import { AnnotatedLine } from "@/components/ui/AnnotatedLine";
import { GAME_LESSONS } from "@/data/gameLessons";
import { breadcrumbs, JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";

// Pages are prerendered for every known slug; reading params is expected here.
export const instant = false;

export function generateStaticParams() {
  return FAMOUS_GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/games/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const game = getFamousGame(slug);
  if (!game) return { title: "Game not found" };
  return { title: `${game.title} (${game.white} vs ${game.black}, ${game.year})`, description: game.hook };
}

export default async function FamousGamePage({ params }: PageProps<"/games/[slug]">) {
  const { slug } = await params;
  const game = getFamousGame(slug);
  if (!game) notFound();
  const index = FAMOUS_GAMES.findIndex((g) => g.slug === slug);
  const next = FAMOUS_GAMES[(index + 1) % FAMOUS_GAMES.length];

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-8 lg:px-8">
      <JsonLd data={breadcrumbs([["Famous games", "/games"], [game.title, `/games/${game.slug}`]])} />
      <Link href="/games" className="inline-flex items-center gap-1 text-sm text-fog-400 hover:text-fog-100">
        <Icon name="arrow" className="h-4 w-4 rotate-180" /> All famous games
      </Link>
      <header className="mt-2 sm:mt-3">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-fog-50 sm:text-4xl">{game.title}</h1>
        <p className="mt-1 text-sm text-fog-300">
          {game.white} – {game.black} · {game.event}, {game.year}
        </p>
      </header>
      <div className="mt-4">
        <GameViewer game={game} />
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="glass rounded-2xl p-6">
          <h2 className="font-display text-xl font-semibold text-fog-50">Why it&apos;s famous</h2>
          {game.story.map((p) => (
            <p key={p} className="mt-3 text-sm leading-relaxed text-fog-300">{p}</p>
          ))}
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="blue">{game.opening}</Badge>
            <Badge>{game.result}</Badge>
          </div>
          <a href={game.source} target="_blank" rel="noreferrer" className="mt-4 inline-block text-xs text-azure-300 hover:text-azure-200">
            Read more ↗
          </a>
        </section>
        <Link href={`/games/${next.slug}`} className="glass group flex flex-col justify-center rounded-2xl p-6 transition hover:ring-1 hover:ring-azure-400/40">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">Next game</p>
          <p className="mt-2 font-display text-xl font-semibold text-fog-50 group-hover:text-azure-200">{next.title}</p>
          <p className="text-sm text-fog-400">{next.white} – {next.black}, {next.year}</p>
          <span className="mt-3 inline-flex items-center gap-1 text-sm text-azure-300">Replay <Icon name="arrow" className="h-4 w-4" /></span>
        </Link>
      </div>
      {GAME_LESSONS[game.slug] && (
        <section className="glass mt-6 rounded-2xl p-6">
          <h2 className="font-display text-xl font-semibold text-fog-50">What to take from this game</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-fog-300">{GAME_LESSONS[game.slug]}</p>
        </section>
      )}
      <section className="glass mt-6 rounded-2xl p-6">
        <h2 className="font-display text-xl font-semibold text-fog-50">The moves with notes</h2>
        <AnnotatedLine moves={game.moves} />
        <p className="mt-4 text-sm text-fog-300">{game.ending}</p>
      </section>
    </div>
  );
}
