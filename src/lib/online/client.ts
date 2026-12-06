"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/account/supabase";
import type { OnlineGameRow } from "./rules";

export interface PlayerInfo {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  puzzle_rating: number;
  /** Chess Elo (null until the database has migration 0005). */
  elo?: number | null;
}

/** Calls the /api/online route as the signed-in player. */
export async function callOnline(action: string, payload: Record<string, unknown> = {}): Promise<{ game?: OnlineGameRow; error?: string }> {
  const sb = supabase();
  if (!sb) return { error: "Accounts are not set up on this site." };
  const { data } = await sb.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return { error: "Please sign in to play online." };
  try {
    const res = await fetch("/api/online", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ action, ...payload }),
    });
    const json = (await res.json().catch(() => ({}))) as { game?: OnlineGameRow; error?: string };
    if (!res.ok) return { error: json.error ?? `Something went wrong (${res.status}).` };
    return json;
  } catch {
    return { error: "Network problem — check your connection." };
  }
}

/** Server time minus local time, so clocks agree on both screens. */
async function measureOffset(): Promise<number> {
  try {
    const t0 = Date.now();
    const res = await fetch("/api/online", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "time" }) });
    const { now } = (await res.json()) as { now: number };
    const t1 = Date.now();
    return now - (t0 + t1) / 2;
  } catch {
    return 0;
  }
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type LoadState = "loading" | "ok" | "missing" | "error";

/**
 * Loads a live game and keeps it up to date with Supabase Realtime.
 * Rows only move forward (by `version`), so a late response never rewinds the board.
 */
export function useOnlineGame(id: string) {
  const [game, setGameState] = useState<OnlineGameRow | null>(null);
  const [load, setLoad] = useState<LoadState>("loading");
  const [players, setPlayers] = useState<Record<string, PlayerInfo>>({});
  const [offset, setOffset] = useState(0);
  const [connected, setConnected] = useState(true);
  const versionRef = useRef(-1);

  const accept = useCallback((row: OnlineGameRow | null | undefined) => {
    if (!row || row.version <= versionRef.current) return;
    versionRef.current = row.version;
    setGameState(row);
  }, []);

  const refetch = useCallback(async () => {
    const sb = supabase();
    if (!sb || !UUID_RE.test(id)) return;
    const { data, error } = await sb.from("online_games").select("*").eq("id", id).maybeSingle<OnlineGameRow>();
    if (error) {
      setLoad((l) => (l === "loading" ? "error" : l));
      return;
    }
    if (!data) {
      setLoad("missing");
      return;
    }
    accept(data);
    setLoad("ok");
  }, [id, accept]);

  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    if (!UUID_RE.test(id)) {
      queueMicrotask(() => setLoad("missing"));
      return;
    }
    queueMicrotask(() => void refetch());
    void measureOffset().then(setOffset);
    const channel = sb
      .channel(`online-game-${id}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "online_games", filter: `id=eq.${id}` }, (payload) => accept(payload.new as OnlineGameRow))
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setConnected(true);
          void refetch(); // catch anything missed while (re)connecting
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          setConnected(false);
        }
      });
    const onVisible = () => document.visibilityState === "visible" && void refetch();
    document.addEventListener("visibilitychange", onVisible);
    // Safety net in case a Realtime message is ever lost.
    const poll = setInterval(() => void refetch(), 15000);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      clearInterval(poll);
      void sb.removeChannel(channel);
    };
  }, [id, accept, refetch]);

  // Player names and avatars.
  const whiteId = game?.white_id ?? null;
  const blackId = game?.black_id ?? null;
  useEffect(() => {
    const sb = supabase();
    const ids = [whiteId, blackId].filter((x): x is string => Boolean(x));
    if (!sb || !ids.length) return;
    let cancelled = false;
    void (async () => {
      const cols = "id, username, display_name, avatar_url, puzzle_rating";
      const withElo = await sb.from("profiles").select(`${cols}, elo`).in("id", ids);
      const data = (withElo.error ? (await sb.from("profiles").select(cols).in("id", ids)).data : withElo.data) as PlayerInfo[] | null;
      if (cancelled || !data) return;
      setPlayers((p) => ({ ...p, ...Object.fromEntries(data.map((r) => [r.id, r])) }));
    })();
    return () => {
      cancelled = true;
    };
  }, [whiteId, blackId]);

  return { game, load, players, offset, connected, accept, refetch };
}
