"use client";

import { useSyncExternalStore } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/lib/account/supabase";
import { callOnline } from "./client";
import { PING_MS } from "./match";
import type { OnlineGameRow } from "./rules";

/**
 * The search for an opponent. It lives outside React, so it goes on while the player moves around the site,
 * for example to play the computer in the meantime. Closing or reloading the site ends it.
 */
export type SeekState =
  | { status: "idle"; error: string | null }
  | { status: "searching"; timeControl: string; any: boolean; startedAt: number; gameId: string | null }
  | { status: "matched"; game: OnlineGameRow };

const IDLE: SeekState = { status: "idle", error: null };
const MATCHED_POLL_MS = 4000;

let state: SeekState = IDLE;
/** Goes up with every new search, so an answer to an earlier one is ignored. */
let run = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
let channel: RealtimeChannel | null = null;
let token: string | null = null;
const listeners = new Set<() => void>();

function set(next: SeekState) {
  state = next;
  listeners.forEach((l) => l());
}

function stopWatching() {
  clearTimeout(timer);
  if (channel) void supabase()?.removeChannel(channel);
  channel = null;
}

function finish(error: string | null = null) {
  run++;
  stopWatching();
  set(error ? { status: "idle", error } : IDLE);
}

/** Tells us at once when someone joins; the regular ping is the fallback. */
function watch(gameId: string, id: number) {
  const sb = supabase();
  if (!sb) return;
  if (channel) void sb.removeChannel(channel);
  channel = sb
    .channel(`seek-${gameId}`)
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "online_games", filter: `id=eq.${gameId}` }, (p) => {
      if (id === run && state.status === "searching") handle(p.new as OnlineGameRow, id);
    })
    .subscribe();
}

function handle(game: OnlineGameRow, id: number) {
  if (game.status === "waiting") {
    if (state.status !== "searching") return;
    if (state.gameId !== game.id) {
      set({ ...state, gameId: game.id });
      watch(game.id, id);
    }
  } else if (game.status === "active") {
    stopWatching();
    set({ status: "matched", game });
    timer = setTimeout(() => void checkMatched(id), MATCHED_POLL_MS);
  } else {
    finish("Your opponent left before the game started.");
  }
}

async function search(id: number) {
  if (state.status !== "searching") return;
  const r = await callOnline("seek", { timeControl: state.timeControl, any: state.any });
  if (id !== run) {
    // Cancelled (or restarted) while the request was on its way.
    if (r.game?.status === "active") void callOnline("abort", { gameId: r.game.id });
    else if (state.status !== "searching") void callOnline("seek-cancel");
    return;
  }
  if (r.error || !r.game) return finish(r.error ?? "Couldn't start the search. Please try again.");
  handle(r.game, id);
  if (state.status === "searching") schedule(id);
}

function schedule(id: number) {
  clearTimeout(timer);
  timer = setTimeout(() => void ping(id), PING_MS);
}

async function ping(id: number) {
  if (id !== run || state.status !== "searching" || !state.gameId) return;
  const r = await callOnline("seek-ping", { gameId: state.gameId });
  if (id !== run || state.status !== "searching") return;
  if (!r.error && r.game === null) return search(id); // our place expired, e.g. after the device slept
  if (r.game) handle(r.game, id);
  if (state.status === "searching") schedule(id); // also after a network problem: just try again
}

/** While the "opponent found" message is up, notice if the other player gives up. */
async function checkMatched(id: number) {
  if (id !== run || state.status !== "matched") return;
  const r = await callOnline("seek-ping", { gameId: state.game.id });
  if (id !== run || state.status !== "matched") return;
  if (r.game && r.game.status !== "active") return finish("Your opponent left before the game started.");
  timer = setTimeout(() => void checkMatched(id), MATCHED_POLL_MS);
}

async function rememberToken() {
  token = (await supabase()?.auth.getSession())?.data.session?.access_token ?? null;
}

// Closing the site: leave the queue, so nobody is matched with an empty chair.
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => {
    if (state.status !== "searching" || !token) return;
    void fetch("/api/online", {
      method: "POST",
      keepalive: true,
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ action: "seek-cancel" }),
    });
  });
}

export const seekActions = {
  start(timeControl: string, any: boolean) {
    stopWatching();
    const id = ++run;
    set({ status: "searching", timeControl, any, startedAt: Date.now(), gameId: null });
    void rememberToken();
    void search(id);
  },
  async cancel() {
    if (state.status !== "searching") return;
    finish();
    await callOnline("seek-cancel");
  },
  /** The player has gone to the game. */
  joined() {
    if (state.status === "matched") finish();
  },
  /** Says no to the game that was found. */
  decline() {
    if (state.status !== "matched") return;
    const { id } = state.game;
    finish();
    void callOnline("abort", { gameId: id });
  },
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function useSeek(): SeekState {
  return useSyncExternalStore(subscribe, () => state, () => IDLE);
}
