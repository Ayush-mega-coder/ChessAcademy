import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { FriendLobby } from "@/components/online/FriendLobby";

export const metadata: Metadata = {
  title: "Play a Friend Online",
  description: "Create a game, send your friend the link and play live with a chess clock.",
};

export default function PlayFriendPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader eyebrow="Play online" title="Play a friend" description="Pick a time control, create the game and send the invite link. Moves appear on both screens instantly." />
      <div className="mt-6">
        <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-ink-700/40" />}>
          <FriendLobby />
        </Suspense>
      </div>
    </div>
  );
}
