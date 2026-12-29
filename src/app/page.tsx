import Link from "next/link";
import { JsonLd, website } from "@/components/seo/JsonLd";
import { HomeDailyPuzzle } from "@/components/home/HomeDailyPuzzle";
import { LinkButton } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/Card";
import { Badge, difficultyTone } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { OPENINGS } from "@/data/openings";
import { PUZZLES } from "@/data/puzzles";
import { LEARNING_PATHS } from "@/data/paths";
import { LIBRARY_SIZE } from "@/data/library";
import { ENDGAMES } from "@/data/endgames";

const MODES = [
  { href: "/puzzles/themes", icon: "target", title: "Tactics Academy", text: "Forks, pins, skewers, sacrifices and mating patterns — puzzles matched to your rating.", tag: "Build your eye" },
  { href: "/puzzles/rush", icon: "bolt", title: "Puzzle Rush", text: "As many puzzles as you can in 3 minutes. Three mistakes and you're out.", tag: "Most addictive" },
  { href: "/endgames", icon: "crown", title: "Endgame Trainer", text: "Basic mates, king and pawn, Lucena and Philidor — played out against Stockfish.", tag: `${ENDGAMES.length} drills` },
  { href: "/play", icon: "knight", title: "Play the Computer", text: "Full games from beginner to master level, with hints and takebacks.", tag: "5 levels" },
];

const EXPLORE = [
  { href: "/openings", icon: "book", title: "Openings", text: `${OPENINGS.length} courses with lessons and traps` },
  { href: "/games", icon: "trophy", title: "Famous games", text: "Replay Morphy, Fischer, Kasparov and more" },
  { href: "/articles", icon: "spark", title: "Articles", text: "Short guides you can use in your next game" },
];

/** Tighter on phones, so both analysis buttons fit side by side on one line. */
const ANALYSE_BUTTON = "px-1.5! text-sm! gap-1.5! sm:px-6! sm:text-base! sm:gap-2!";

export default function HomePage() {

  return (
    <>
      <JsonLd data={website()} />
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center px-4 pb-12 pt-6 sm:px-6 sm:pb-20 sm:pt-20 lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-16 lg:px-8">
          <div className="animate-fade-up">
            <p className="hidden items-center gap-2 rounded-full bg-azure-500/10 sm:inline-flex px-3 py-1 text-xs font-medium text-azure-200 ring-1 ring-azure-400/25">
              <span className="h-1.5 w-1.5 rounded-full bg-azure-400" /> Puzzles · Openings · Endgames · Play
            </p>
            <h1 className="font-display text-4xl font-semibold sm:mt-6 sm:text-5xl leading-[1.05] tracking-tight text-fog-50 sm:text-6xl xl:text-7xl">
              Improve Your Chess, <span className="text-gradient">One Move at a Time</span>
            </h1>
            <p className="mt-3 max-w-xl text-fog-300 sm:mt-5 sm:text-lg">Ten minutes a day. Puzzles, openings, endgames and real games.</p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-9 sm:max-w-lg">
              <LinkButton href="/play" size="lg">
                <Icon name="knight" className="h-5 w-5" /> Play
              </LinkButton>
              <LinkButton href="/puzzles/themes" size="lg" variant="secondary">
                <Icon name="puzzle" className="h-5 w-5" /> Tactics
              </LinkButton>
              <LinkButton href="/board" size="lg" variant="secondary" className={ANALYSE_BUTTON}>
                <Icon name="chart" className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" /> Analyse a game
              </LinkButton>
              <LinkButton href="/report?games=20" size="lg" variant="secondary" className={ANALYSE_BUTTON} data-testid="home-report">
                <Icon name="trophy" className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" /> Analyse 20 games
              </LinkButton>
            </div>
            <dl className="mt-12 hidden max-w-md grid-cols-3 sm:grid gap-6 border-t border-white/5 pt-8">
              {[
                { k: "Puzzles", v: `${(Math.floor((LIBRARY_SIZE + PUZZLES.length) / 100) * 100).toLocaleString("en")}+` },
                { k: "Opening courses", v: OPENINGS.length },
                { k: "Endgame drills", v: ENDGAMES.length },
              ].map((s) => (
                <div key={s.k}>
                  <dt className="text-xs text-fog-400">{s.k}</dt>
                  <dd className="mt-1 font-display text-3xl font-semibold text-fog-50">{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="mx-auto w-full max-w-[560px] animate-fade-up [animation-delay:150ms]">
            <HomeDailyPuzzle />
          </div>
        </div>
      </section>

      {/* Training modes */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Train your way"
          description="Short sessions with instant feedback."
        />
        <div className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {MODES.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className="glass group flex items-center gap-4 rounded-2xl p-4 transition duration-300 hover:-translate-y-1 hover:ring-1 hover:ring-azure-400/40 sm:flex-col sm:items-start sm:p-6"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-azure-500/15 text-azure-300 ring-1 ring-azure-400/25">
                <Icon name={m.icon} className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-gold sm:mt-0">{m.tag}</span>
                <span className="mt-0.5 block font-display text-lg font-semibold text-fog-50 sm:text-xl">{m.title}</span>
                <span className="mt-2 hidden text-sm leading-relaxed text-fog-300 sm:block">{m.text}</span>
              </span>
              <Icon name="arrow" className="h-5 w-5 shrink-0 text-azure-300 transition group-hover:translate-x-1 sm:hidden" />
            </Link>
          ))}
        </div>
      </section>

      {/* Explore: openings and famous games live on their own pages */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <SectionHeading eyebrow="Explore" title="Study and replay" />
        <div className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-4">
          {EXPLORE.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              className="glass group flex items-center gap-4 rounded-2xl p-4 transition duration-300 hover:-translate-y-1 hover:ring-1 hover:ring-azure-400/40 sm:p-6"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-azure-500/15 text-azure-300 ring-1 ring-azure-400/25">
                <Icon name={e.icon} className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-semibold text-fog-50 sm:text-xl">{e.title}</span>
                <span className="block text-sm text-fog-400">{e.text}</span>
              </span>
              <Icon name="arrow" className="h-5 w-5 shrink-0 text-azure-300 transition group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </section>

      {/* Learning paths */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Learning paths" title="Pick your level" />
          <LinkButton href="/learn" variant="ghost">
            All paths <Icon name="arrow" className="h-4 w-4" />
          </LinkButton>
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-3 md:gap-4">
          {LEARNING_PATHS.map((path) => (
            <Link
              key={path.id}
              href={`/learn#${path.id}`}
              className="glass group flex items-center gap-4 rounded-2xl p-4 transition duration-300 hover:-translate-y-1 hover:ring-1 hover:ring-azure-400/40 sm:p-5"
            >
              <span className="min-w-0 flex-1">
                <Badge tone={difficultyTone(path.level)}>{path.level}</Badge>
                <span className="mt-2 block font-display text-lg font-semibold text-fog-50">{path.title}</span>
                <span className="block text-xs text-fog-400">
                  Rating {path.ratingRange} · {path.steps.length} steps
                </span>
              </span>
              <Icon name="arrow" className="h-5 w-5 shrink-0 text-azure-300 transition group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </section>
      {/* Reading: how to use the site */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <SectionHeading eyebrow="Getting better" title="How to improve at chess with ten minutes a day" />
        <div className="mt-6 grid gap-8 leading-relaxed text-fog-300 md:grid-cols-3 [&_a]:text-azure-300 [&_a:hover]:text-azure-200 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-fog-50 [&_p]:mt-2">
          <div>
            <h3>Learn the patterns</h3>
            <p>
              Most games between club players are decided by a short tactic. Train one theme at a time, such as{" "}
              <Link href="/puzzles/themes/fork">forks</Link> or <Link href="/puzzles/themes/pin">pins</Link>, until you see it
              without searching. Each theme has a written guide and a worked example.
            </p>
          </div>
          <div>
            <h3>Know where you are going</h3>
            <p>
              You don&apos;t need to memorise long variations. Learn the ideas of one opening for each colour, and the basic
              endings. Our articles on <Link href="/articles/opening-principles">opening principles</Link> and{" "}
              <Link href="/articles/how-to-make-a-plan">making a plan</Link> are a good place to start.
            </p>
          </div>
          <div>
            <h3>Study your own games</h3>
            <p>
              Your losses show you what to work on next. Put a game on the <Link href="/board">analysis board</Link>, find the
              moment where it turned, and write down one lesson. Here is{" "}
              <Link href="/articles/how-to-analyse-your-own-games">how to do that in four steps</Link>.
            </p>
          </div>
        </div>
      </section>

    </>
  );
}
