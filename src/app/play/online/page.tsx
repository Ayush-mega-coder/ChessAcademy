import type { Metadata } from "next";
import Link from "next/link";
import { OnlineLobby } from "@/components/online/OnlineLobby";
import { PlayModes } from "@/components/play/PlayModes";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageNotes } from "@/components/ui/PageNotes";

export const metadata: Metadata = {
  title: "Play Chess Online",
  description: "Find an opponent and play a live chess game with a clock, or play the computer while you wait.",
};

export default function PlayOnlinePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader eyebrow="Play" title="Play online" description="Play a live game against another player on 64 Squares." />
      <PlayModes current="online" />
      <div className="mt-6">
        <OnlineLobby />
      </div>
      <PageNotes>
        <h2>How it works</h2>
        <ul>
          <li>Pick a time control and press Find an opponent, or choose someone from the waiting list.</li>
          <li>The search goes on while you use the rest of the site, so you can <Link href="/play">play the computer</Link> meanwhile.</li>
          <li>Colours are random. The clock starts once both players have made a move, and until then either player can abort.</li>
        </ul>
        <h2>Nobody around?</h2>
        <p>
          Bring your own opponent: <Link href="/play/friend">send a friend a link</Link> and the game starts as soon as they join.
        </p>
      </PageNotes>
    </div>
  );
}
