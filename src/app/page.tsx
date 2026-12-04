import Link from "next/link";
import { HeroBoard } from "@/components/home/HeroBoard";
import { DailyChallenge } from "@/components/home/DailyChallenge";
import { ProgressPreview } from "@/components/home/ProgressPreview";
import { OpeningCard } from "@/components/home/OpeningCard";
import { LinkButton } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/Card";
import { Badge, difficultyTone } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { OPENINGS } from "@/data/openings";
import { PUZZLES } from "@/data/puzzles";
import { LEARNING_PATHS } from "@/data/paths";

export default function HomePage() {
  const totalLessons = OPENINGS.reduce((n, o) => n + o.lessons.length, 0);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-8">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full bg-azure-500/10 px-3 py-1 text-xs font-medium text-azure-200 ring-1 ring-azure-400/25">
              <span className="h-1.5 w-1.5 rounded-full bg-azure-400" /> Puzzles · Openings · Learning paths
            </p>
            <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-fog-50 sm:text-6xl xl:text-7xl">
              Improve Your Chess, <span className="text-gradient">One Move at a Time</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-fog-300">
              Train with hand-picked tactical puzzles, learn openings move by move with clear explanations, and watch your
              rating and streak grow — all on a board that feels great to play on.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <LinkButton href="/puzzles/daily" size="lg">
                <Icon name="puzzle" className="h-5 w-5" /> Start Daily Puzzle
              </LinkButton>
              <LinkButton href="/openings" size="lg" variant="secondary">
                <Icon name="book" className="h-5 w-5" /> Learn Chess Openings
              </LinkButton>
            </div>
            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-white/5 pt-8">
              {[
                { k: "Puzzles", v: PUZZLES.length },
                { k: "Opening courses", v: OPENINGS.length },
                { k: "Lessons", v: totalLessons },
              ].map((s) => (
                <div key={s.k}>
                  <dt className="text-xs text-fog-400">{s.k}</dt>
                  <dd className="mt-1 font-display text-3xl font-semibold text-fog-50">{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="mx-auto w-full max-w-[560px] animate-fade-up [animation-delay:150ms]">
            <HeroBoard />
          </div>
        </div>
      </section>

      {/* Popular openings */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Popular openings"
            title="Courses that explain the why"
            description="Every course has move-by-move lessons, typical plans, common traps and a practice mode where you find the moves yourself."
          />
          <LinkButton href="/openings" variant="ghost">
            All courses <Icon name="arrow" className="h-4 w-4" />
          </LinkButton>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {OPENINGS.map((o) => (
            <OpeningCard key={o.slug} opening={o} />
          ))}
        </div>
      </section>

      {/* Daily challenge */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <DailyChallenge />
      </section>

      {/* Learning paths */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Learning paths"
          title="A clear route from beginner to tournament player"
          description="Follow a structured path that mixes tactics and openings at the right level. Your progress is tracked automatically."
          align="center"
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {LEARNING_PATHS.map((path, i) => (
            <Link
              key={path.id}
              href={`/learn#${path.id}`}
              className="glass group relative flex flex-col overflow-hidden rounded-2xl p-6 transition duration-300 hover:-translate-y-1 hover:ring-1 hover:ring-azure-400/40"
            >
              <span className="absolute -right-4 -top-6 font-display text-[7rem] font-bold leading-none text-white/[0.03]">
                {i + 1}
              </span>
              <Badge tone={difficultyTone(path.level)} className="self-start">
                {path.level}
              </Badge>
              <h3 className="mt-4 font-display text-2xl font-semibold text-fog-50">{path.title}</h3>
              <p className="text-xs text-fog-400">Rating {path.ratingRange}</p>
              <p className="mt-3 text-sm leading-relaxed text-fog-300">{path.description}</p>
              <ul className="mt-5 space-y-2 text-sm text-fog-200">
                {path.outcomes.map((o) => (
                  <li key={o} className="flex gap-2">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-azure-400" /> {o}
                  </li>
                ))}
              </ul>
              <span className="mt-auto inline-flex items-center gap-1 pt-6 text-sm font-medium text-azure-300 group-hover:text-azure-200">
                {path.steps.length} steps <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Progress */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Your progress"
          title="Streaks, rating and achievements"
          description="Solve a puzzle or finish a lesson every day to keep your streak alive. Progress is saved in this browser — accounts and cloud sync are coming."
        />
        <div className="mt-10">
          <ProgressPreview />
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-azure-700 via-azure-600 to-ink-700 p-10 text-center sm:p-16">
          <div className="bg-grid absolute inset-0 opacity-60" aria-hidden="true" />
          <h2 className="relative font-display text-3xl font-semibold text-white sm:text-5xl">Your next move starts here</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-azure-100/90">
            Ten minutes a day is enough. Solve the daily puzzle, then take the next lesson in your path.
          </p>
          <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <LinkButton href="/puzzles/daily" size="lg" variant="secondary" className="bg-white text-ink-900 ring-0 hover:bg-azure-200 hover:text-ink-900">
              Start Daily Puzzle
            </LinkButton>
            <LinkButton href="/learn" size="lg" variant="ghost" className="text-white ring-1 ring-white/30 hover:bg-white/10 hover:text-white">
              Choose a learning path
            </LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}
