import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { PlayComputer } from "@/components/play/PlayComputer";
import { LinkButton } from "@/components/ui/Button";
import { ENGINE_LEVELS } from "@/lib/engine/stockfish";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = {
  title: "Play the Computer",
  description: "Play full chess games against Stockfish, from beginner to master strength, or from any position.",
};

export default function PlayPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader eyebrow="Practice" title="Play the computer" description="Five levels from absolute beginner to master. Use hints and takebacks while you learn.">
        <LinkButton href="/play/friend" variant="secondary" data-testid="play-friend-link">
          <Icon name="users" className="h-4 w-4" /> Play a friend online
        </LinkButton>
      </PageHeader>
      <div className="mt-6">
        <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-ink-700/40" />}>
          <PlayComputer />
        </Suspense>
      </div>
      <section className="mt-14 max-w-3xl leading-relaxed text-fog-300">
        <h2 className="font-display text-2xl font-semibold text-fog-50">Which level should you play?</h2>
        <p className="mt-3">
          Choose the level you beat about half the time. If you win every game you are practising winning, not improving,
          and if you lose every game you rarely reach a position worth thinking about. The ratings are rough estimates.
        </p>
        <ul className="mt-4 space-y-2">
          {ENGINE_LEVELS.map((l) => (
            <li key={l.id}>
              <strong className="text-fog-100">{l.label} ({l.elo}).</strong> {l.description}
            </li>
          ))}
        </ul>
        <h2 className="mt-10 font-display text-2xl font-semibold text-fog-50">Getting more from each game</h2>
        <p className="mt-3">
          Decide on one thing to practise before you start, such as castling by move ten or checking every capture before
          you move. Use a takeback to see what you missed, not to hide it: find the better move yourself first, then play on.
        </p>
        <p className="mt-3">
          When the game ends, run it through the analysis board and look at the biggest swing only. One mistake understood
          is worth more than a page of engine lines.
        </p>
      </section>
    </div>
  );
}
