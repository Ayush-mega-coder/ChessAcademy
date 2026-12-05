import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { PlayComputer } from "@/components/play/PlayComputer";
import { LinkButton } from "@/components/ui/Button";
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
    </div>
  );
}
