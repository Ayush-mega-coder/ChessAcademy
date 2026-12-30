"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { describeTimeControl } from "@/lib/online/rules";
import { seekActions, useSeek } from "@/lib/online/seek";
import { elapsed, useNow } from "@/lib/online/useNow";
import { playSound } from "@/lib/sound/sounds";

const LOBBY = "/play/online";

/** Follows the search for an opponent around the site: a slim bar while searching, and a message when one is found. */
export function SeekBanner() {
  const seek = useSeek();
  const pathname = usePathname();
  const router = useRouter();
  const now = useNow(seek.status === "searching");
  const foundId = seek.status === "matched" ? seek.game.id : null;
  const inLobby = pathname === LOBBY;

  useEffect(() => {
    if (!foundId) return;
    playSound("game-start");
    const title = document.title;
    document.title = "♟ Opponent found!";
    return () => {
      if (document.title === "♟ Opponent found!") document.title = title;
    };
  }, [foundId]);

  // Someone waiting in the lobby goes straight to the board. Anyone busy elsewhere is asked first.
  useEffect(() => {
    if (!foundId) return;
    if (pathname === `/g/${foundId}`) seekActions.joined();
    else if (inLobby) router.push(`/g/${foundId}`);
  }, [foundId, inLobby, pathname, router]);

  if (seek.status === "searching" && !inLobby) {
    return (
      <div className="border-b border-azure-400/20 bg-azure-500/10 px-4 py-2 text-sm text-fog-100" data-testid="seek-bar">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-azure-400" />
          <Link href={LOBBY} className="min-w-0 flex-1 truncate hover:text-azure-200">
            Looking for an opponent… <span className="tabular-nums text-fog-400">{elapsed(seek.startedAt, now)}</span>
          </Link>
          <button type="button" className="shrink-0 text-fog-300 hover:text-fog-50" onClick={() => void seekActions.cancel()}>
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (seek.status === "matched" && !inLobby) {
    return (
      <div className="fixed inset-x-3 top-20 z-50 mx-auto max-w-md rounded-2xl bg-ink-800 p-4 shadow-2xl ring-1 ring-azure-400/50 animate-pop" role="alert" data-testid="seek-found">
        <p className="font-display text-lg font-semibold text-fog-50">Opponent found!</p>
        <p className="mt-1 text-sm text-fog-300">
          {describeTimeControl(seek.game)} game.{pathname === "/play" ? " Joining ends your game against the computer." : ""}
        </p>
        <div className="mt-3 flex gap-2">
          <Button className="flex-1" onClick={() => router.push(`/g/${seek.game.id}`)} data-testid="seek-join">Join game</Button>
          <Button variant="secondary" onClick={() => seekActions.decline()}>Not now</Button>
        </div>
      </div>
    );
  }
  return null;
}
