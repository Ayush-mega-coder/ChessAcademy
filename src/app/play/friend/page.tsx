import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageNotes } from "@/components/ui/PageNotes";
import { PageHeader } from "@/components/ui/PageHeader";
import { PlayModes } from "@/components/play/PlayModes";
import { FriendLobby } from "@/components/online/FriendLobby";

export const metadata: Metadata = {
  title: "Play a Friend Online",
  description: "Create a game, send your friend the link and play live with a chess clock.",
};

export default function PlayFriendPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader eyebrow="Play online" title="Play a friend" description="Pick a time control, create the game and send the invite link. Moves appear on both screens instantly." />
      <PlayModes current="friend" />
      <div className="mt-6">
        <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-ink-700/40" />}>
          <FriendLobby />
        </Suspense>
      </div>
      <PageNotes>
        <h2>How to play a friend</h2>
        <ul>
          <li>Choose how much time each player gets.</li>
          <li>Create the game and send the invite link by any messenger.</li>
          <li>Your friend opens the link, and the game starts on both screens.</li>
        </ul>
        <h2>Which time control should you pick?</h2>
        <p>
          Short games are fun, but they are mostly decided by speed. If one of you is new to chess, choose ten minutes or more, so
          that there is time to think. If you are at different levels, a longer game is also fairer to the weaker player.
        </p>
        <h2>Make it worth more than one game</h2>
        <p>
          Play twice, so that each of you has White once. Afterwards look at one game together. Each player says where they felt
          worst, and then you compare that with the <Link href="/board">analysis board</Link>. Two people nearly always see
          different things in the same position, and you learn as much from what your friend was afraid of as from the engine.
        </p>
        <p>
          If nobody is online, you can <Link href="/play">play against the computer</Link> at five levels, or read our article on{" "}
          <Link href="/articles/opening-principles">opening principles</Link> before the next match.
        </p>
      </PageNotes>
    </div>
  );
}
