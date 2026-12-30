"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/lib/account/supabase";
import type { OpenSeek } from "./match";
import type { AheadMove, OnlineGameRow } from "./rules";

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
export async function callOnline(action: string, payload: Record<string, unknown> = {}): Promise<{ game?: OnlineGameRow | null; error?: string }> {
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
    const json = (await res.json().catch(() => ({}))) as { game?: OnlineGameRow | null; error?: string };
    if (!res.ok) return { error: json.error ?? `Something went wrong (${res.status}).` };
    return json;
  } catch {
    return { error: "Network problem — check your connection." };
  }
}

/** Players looking for an opponent right now, or null if that couldn't be loaded. */
export async function fetchSeeks(): Promise<OpenSeek[] | null> {
  try {
    const res = await fetch("/api/online", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "seeks" }) });
    if (!res.ok) return null;
    return ((await res.json()) as { seeks?: OpenSeek[] }).seeks ?? null;
  } catch {
    return null;
  }
}

/** Server time minus local time, so clocks agree on both screens. The quickest of three answers is the most exact. */
async function measureOffset(): Promise<number> {
  let best = { trip: Infinity, offset: 0 };
  for (let i = 0; i < 3; i++) {
    const s = await sampleOffset();
    if (s && s.trip < best.trip) best = s;
  }
  return best.offset;
}

async function sampleOffset(): Promise<{ trip: number; offset: number } | null> {
  try {
    const t0 = Date.now();
    const res = await fetch("/api/online", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "time" }) });
    const { now } = (await res.json()) as { now: number };
    const t1 = Date.now();
    return { trip: t1 - t0, offset: now - (t0 + t1) / 2 };
  } catch {
    return null;
  }
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** How long an opponent's move may stay on the board without the server confirming it. */
const CONFIRM_MS = 8000;

/** Checks a move that came straight from another browser. Legality and turn are checked by `withAhead`. */
export function readPeerMove(payload: unknown): Pick<AheadMove, "ply" | "san" | "prev"> | null {
  const p = payload as Partial<AheadMove> | null;
  const san = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length <= 10;
  if (!p || !Number.isInteger(p.ply) || p.ply! < 0 || !san(p.san) || !(p.prev === null || san(p.prev))) return null;
  return { ply: p.ply!, san: p.san, prev: p.prev };
}

export type LoadState = "loading" | "ok" | "missing" | "error";

/**
 * Loads a live game and keeps it up to date with Supabase Realtime.
 * Rows only move forward (by `version`), so a late response never rewinds the board.
 *
 * Moves also go straight to the other browser (Realtime Broadcast), so they show at once instead of after
 * the server has checked and saved them. Anyone with the link could send such a message, so it is only a
 * preview: a reply to it is held back until the saved game has the move, and it disappears if that never happens.
 */
export function useOnlineGame(id: string) {
  const [game, setGameState] = useState<OnlineGameRow | null>(null);
  const [load, setLoad] = useState<LoadState>("loading");
  const [players, setPlayers] = useState<Record<string, PlayerInfo>>({});
  const [offset, setOffset] = useState(0);
  const [connected, setConnected] = useState(true);
  const [ahead, setAhead] = useState<AheadMove[]>([]);
  const versionRef = useRef(-1);
  const pliesRef = useRef(0);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const joinedRef = useRef(false);

  const accept = useCallback((row: OnlineGameRow | null | undefined) => {
    if (!row || row.version <= versionRef.current) return;
    versionRef.current = row.version;
    pliesRef.current = row.moves.length;
    setAhead((list) => (list.some((a) => a.ply < row.moves.length) ? list.filter((a) => a.ply >= row.moves.length) : list));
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

  const tell = useCallback((event: "move" | "changed", payload: Record<string, unknown>) => {
    if (joinedRef.current) void channelRef.current?.send({ type: "broadcast", event, payload });
  }, []);

  /** Shows my move at once. The caller sends it to the other board and to the server. */
  const playAhead = useCallback(
    (move: Pick<AheadMove, "ply" | "san" | "prev">) => setAhead((list) => [...list.filter((a) => a.ply < move.ply), { ...move, mine: true, at: Date.now() }]),
    [],
  );
  /** Takes back a move that wasn't accepted, and anything played after it. */
  const dropAhead = useCallback((ply: number) => setAhead((list) => list.filter((a) => a.ply < ply)), []);

  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    if (!UUID_RE.test(id)) {
      queueMicrotask(() => setLoad("missing"));
      return;
    }
    queueMicrotask(() => void refetch());
    void measureOffset().then(setOffset);
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const onPeerMove = (payload: unknown) => {
      const move = readPeerMove(payload);
      // Quick replies can run a few moves ahead of the saved game, never more.
      if (!move || move.ply < pliesRef.current || move.ply > pliesRef.current + 8) return;
      setAhead((list) => (list.some((a) => a.ply === move.ply) ? list : [...list, { ...move, mine: false, at: Date.now() }]));
      const t = setTimeout(() => {
        timers.delete(t);
        if (pliesRef.current > move.ply) return;
        dropAhead(move.ply);
        void refetch();
      }, CONFIRM_MS);
      timers.add(t);
    };
    const channel = sb
      .channel(`online-game-${id}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "online_games", filter: `id=eq.${id}` }, (payload) => accept(payload.new as OnlineGameRow))
      .on("broadcast", { event: "move" }, ({ payload }) => onPeerMove(payload))
      .on("broadcast", { event: "changed" }, ({ payload }) => {
        if (Number(payload?.version) > versionRef.current) void refetch();
      })
      .subscribe((status) => {
        joinedRef.current = status === "SUBSCRIBED";
        if (status === "SUBSCRIBED") {
          setConnected(true);
          void refetch(); // catch anything missed while (re)connecting
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          setConnected(false);
        }
      });
    channelRef.current = channel;
    const onVisible = () => document.visibilityState === "visible" && void refetch();
    document.addEventListener("visibilitychange", onVisible);
    // Safety net in case a Realtime message is ever lost; quicker while the live connection is down.
    let ticks = 0;
    const poll = setInterval(() => {
      if (++ticks % 5 === 0 || !joinedRef.current) void refetch();
    }, 3000);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      clearInterval(poll);
      timers.forEach(clearTimeout);
      joinedRef.current = false;
      channelRef.current = null;
      void sb.removeChannel(channel);
    };
  }, [id, accept, refetch, dropAhead]);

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

  return { game, load, players, offset, connected, accept, refetch, ahead, playAhead, dropAhead, tell };
}
