"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAccount } from "@/lib/account/account";
import { historyPgn, historyResult, listSiteGames, SITE_PAGE } from "@/lib/account/history";
import type { GameRow } from "@/lib/account/supabase";
import { Button, LinkButton } from "@/components/ui/Button";

type Pick = (pgn: string, color: "w" | "b") => void;

/** The signed-in player's games on this site (computer and friends), to load on the analysis board. */
export function SiteGames({ onPick }: { onPick: Pick }) {
  const account = useAccount();
  if (account.status === "loading") return <div className="h-24 animate-pulse rounded-lg bg-ink-700/40" />;
  if (account.status !== "signed-in" || !account.userId)
    return (
      <div className="space-y-3" data-testid="site-games-sign-in">
        <p className="text-sm text-fog-200">Sign in to see the games you played here. Games played while signed out aren&apos;t kept.</p>
        <LinkButton href="/login?next=/board" size="sm" className="w-full">Sign in</LinkButton>
      </div>
    );
  const me = account.profile?.display_name || account.profile?.username || "You";
  return <GameList key={account.userId} userId={account.userId} me={me} onPick={onPick} />;
}

function GameList({ userId, me, onPick }: { userId: string; me: string; onPick: Pick }) {
  const [games, setGames] = useState<GameRow[]>([]);
  const [state, setState] = useState<"loading" | "idle" | "error" | "end">("loading");
  const [selected, setSelected] = useState<string | null>(null);

  const apply = useCallback((page: GameRow[] | null) => {
    if (!page) return setState("error");
    setGames((old) => [...old, ...page.filter((n) => !old.some((g) => g.id === n.id))]);
    setState(page.length < SITE_PAGE ? "end" : "idle");
  }, []);

  useEffect(() => {
    let cancelled = false;
    void listSiteGames(userId).then((page) => !cancelled && apply(page));
    return () => {
      cancelled = true;
    };
  }, [userId, apply]);

  const more = async () => {
    setState("loading");
    apply(await listSiteGames(userId, games.length));
  };

  if (!games.length && state === "end")
    return (
      <p className="text-sm text-fog-300">
        No games here yet. <Link href="/play" className="text-azure-300 hover:text-azure-200">Play the computer</Link> or{" "}
        <Link href="/play/friend" className="text-azure-300 hover:text-azure-200">a friend</Link>.
      </p>
    );

  return (
    <div className="scroll-thin max-h-72 space-y-1 overflow-y-auto" data-testid="site-games">
      <ul className="space-y-1">
        {games.map((g) => {
          const [white, black] = g.user_color === "w" ? [me, g.opponent] : [g.opponent, me];
          const result = historyResult(g);
          return (
            <li key={g.id}>
              <button
                type="button"
                onClick={() => {
                  setSelected(g.id);
                  onPick(historyPgn(g, { white, black, result }), g.user_color);
                }}
                aria-pressed={selected === g.id}
                data-testid="site-game"
                className={`w-full rounded-lg px-3 py-2 text-left text-xs ring-1 transition ${
                  selected === g.id ? "bg-azure-500/20 ring-azure-400/60" : "bg-ink-900/50 ring-white/5 hover:bg-ink-700/70 hover:ring-azure-400/30"
                }`}
              >
                <span className="flex justify-between gap-2 text-fog-100">
                  <span className="truncate">{white} vs {black}</span>
                  <span className={`shrink-0 font-semibold ${g.result === "win" ? "text-success" : g.result === "loss" ? "text-danger" : "text-gold"}`}>
                    {g.result === "win" ? "Won" : g.result === "loss" ? "Lost" : "Draw"}
                  </span>
                </span>
                <span className="mt-0.5 block text-fog-500">
                  {new Date(g.played_at).toLocaleDateString()} · {g.user_color === "w" ? "White" : "Black"} · {Math.ceil(g.move_count / 2)} moves
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {state === "loading" && <p className="py-2 text-xs text-fog-500">Loading your games…</p>}
      {state === "error" && <p className="py-1 text-xs text-danger">Couldn&apos;t load your games.</p>}
      {(state === "idle" || state === "error") && (
        <Button size="sm" variant="ghost" className="w-full" onClick={() => void more()}>{state === "error" ? "Try again" : "Show more games"}</Button>
      )}
    </div>
  );
}
