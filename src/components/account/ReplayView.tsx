"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Chess } from "chess.js";
import { supabase, type GameRow } from "@/lib/account/supabase";
import { GameViewer } from "@/components/games/GameViewer";
import type { FamousGame } from "@/data/games";

type Load = { state: "loading" } | { state: "missing" } | { state: "ok"; game: FamousGame; username: string };

function toViewerGame(row: GameRow, username: string, name: string): FamousGame | null {
  const chess = new Chess();
  try {
    chess.loadPgn(row.pgn);
  } catch {
    return null;
  }
  const sans = chess.history();
  if (!sans.length) return null;
  const user = name || `@${username}`;
  const result = row.result === "draw" ? "1/2-1/2" : (row.result === "win") === (row.user_color === "w") ? "1-0" : "0-1";
  return {
    slug: row.id,
    title: `${user} vs ${row.opponent}`,
    white: row.user_color === "w" ? user : row.opponent,
    black: row.user_color === "b" ? user : row.opponent,
    year: new Date(row.played_at).getFullYear(),
    event: "64 Squares",
    opening: "",
    result,
    featuring: [],
    hook: "",
    story: [],
    ending: row.result === "win" ? `${user} won.` : row.result === "loss" ? `${row.opponent} won.` : "The game was drawn.",
    moves: sans.map((san) => ({ san })),
    highlights: [],
    source: "",
  };
}

export function ReplayView() {
  const id = useSearchParams().get("id");
  const [load, setLoad] = useState<Load>({ state: "loading" });

  useEffect(() => {
    const sb = supabase();
    if (!sb || !id) return;
    let cancelled = false;
    (async () => {
      const { data } = await sb.from("games").select("*, profiles(username, display_name)").eq("id", id).maybeSingle();
      if (cancelled) return;
      const row = data as (GameRow & { profiles: { username: string; display_name: string | null } | null }) | null;
      const game = row && row.profiles ? toViewerGame(row, row.profiles.username, row.profiles.display_name ?? "") : null;
      setLoad(game && row?.profiles ? { state: "ok", game, username: row.profiles.username } : { state: "missing" });
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!id || load.state === "missing") return <p className="text-fog-300">Game not found.</p>;
  if (load.state === "loading") return <div className="h-96 animate-pulse rounded-2xl bg-ink-700/40" />;
  return (
    <div>
      <Link href={`/u/${load.username}`} className="text-sm text-fog-400 hover:text-fog-100">← @{load.username}</Link>
      <h1 className="mt-2 font-display text-2xl font-semibold text-fog-50 sm:text-3xl">{load.game.title}</h1>
      <div className="mt-4">
        <GameViewer game={load.game} />
      </div>
    </div>
  );
}
