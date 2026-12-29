"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Chess } from "chess.js";
import { supabase, type GameRow } from "@/lib/account/supabase";
import { AnalyseGameButton } from "@/components/analysis/AnalyseGameButton";
import { GameViewer } from "@/components/games/GameViewer";
import type { FamousGame } from "@/data/games";
import { historyPgn, historyResult } from "@/lib/account/history";

type Load = { state: "loading" } | { state: "missing" } | { state: "ok"; game: FamousGame; username: string; row: GameRow };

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
  const result = historyResult(row);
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
    startFen: chess.getHeaders().FEN || undefined,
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
      setLoad(game && row?.profiles ? { state: "ok", game, username: row.profiles.username, row } : { state: "missing" });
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
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold text-fog-50 sm:text-3xl">{load.game.title}</h1>
        <AnalyseGameButton pgn={historyPgn(load.row, load.game)} color={load.row.user_color} />
      </div>
      <div className="mt-4">
        <GameViewer game={load.game} />
      </div>
    </div>
  );
}
