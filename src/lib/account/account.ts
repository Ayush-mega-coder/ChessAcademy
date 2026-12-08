"use client";

import { useSyncExternalStore } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase, accountsEnabled, type ProfileRow } from "./supabase";
import { mergeProgress } from "@/lib/progress/merge";
import { LocalStorageProgressRepository, type ProgressRepository } from "@/lib/progress/repository";
import { getSnapshot as getProgress, setProgressRepository } from "@/lib/progress/store";
import { createDefaultProgress, type ProgressData } from "@/lib/progress/types";
import { currentStreak } from "@/lib/progress/selectors";
import { todayKey } from "@/lib/progress/dates";
import { displayElo } from "@/lib/rating/elo";
import { DEFAULT_RETURN, isStraySignIn, saveReturnTo } from "./returnTo";

export interface AccountState {
  /** "loading" until Supabase has told us whether someone is signed in. */
  status: "disabled" | "loading" | "signed-out" | "signed-in";
  userId: string | null;
  email: string | null;
  profile: Omit<ProfileRow, "progress"> | null;
  /** "saving" while progress is being uploaded. */
  sync: "idle" | "saving" | "error";
  /** Why the profile couldn't be loaded, if it couldn't. */
  error?: string | null;
}

const INITIAL: AccountState = { status: accountsEnabled ? "loading" : "disabled", userId: null, email: null, profile: null, sync: "idle" };
let state: AccountState = INITIAL;
const listeners = new Set<() => void>();
let started = false;
let straySignIn = false;

/** True once if this page load finished a sign-in outside /auth/callback. */
export function takeStraySignIn() {
  const was = straySignIn;
  straySignIn = false;
  return was;
}

function set(patch: Partial<AccountState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

/** Writes progress to this browser and, a moment later, to the player's account. */
class CloudProgressRepository implements ProgressRepository {
  private local: LocalStorageProgressRepository;
  private timer: ReturnType<typeof setTimeout> | null = null;
  constructor(
    private readonly userId: string,
    private data: ProgressData,
  ) {
    this.local = new LocalStorageProgressRepository(window.localStorage);
    this.local.save(data);
  }
  load() {
    return this.data;
  }
  save(data: ProgressData) {
    this.data = data;
    this.local.save(data);
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.flush(), 1200);
  }
  clear() {
    this.data = createDefaultProgress();
    this.local.clear();
    void this.flush();
  }
  async flush() {
    const sb = supabase();
    if (!sb) return;
    set({ sync: "saving" });
    const d = this.data;
    const row = {
      progress: d,
      puzzle_rating: d.puzzleRating,
      rush_best: Math.max(0, ...Object.values(d.rush.best).map((v) => v ?? 0)),
      games_played: d.stats.gamesPlayed,
      games_won: d.stats.gamesWon,
      current_streak: currentStreak(d, todayKey()),
      elo: displayElo(d).value,
    };
    let { error } = await sb.from("profiles").update(row).eq("id", this.userId);
    if (error && isMissingColumn(error)) {
      // Database not upgraded yet (supabase/migrations/0005_elo.sql): save everything else.
      const { elo: _skip, ...rest } = row;
      void _skip;
      ({ error } = await sb.from("profiles").update(rest).eq("id", this.userId));
    }
    set({ sync: error ? "error" : "idle" });
    if (!error && state.profile) set({ profile: { ...state.profile, puzzle_rating: row.puzzle_rating, rush_best: row.rush_best } });
  }
}

let cloudRepo: CloudProgressRepository | null = null;

/** Postgres / PostgREST errors for a column the database doesn't have yet. */
export function isMissingColumn(error: { code?: string; message?: string }) {
  return error.code === "42703" || error.code === "PGRST204" || /column .* does not exist|could not find the .* column/i.test(error.message ?? "");
}

function newProfileRow(session: Session) {
  const meta = (session.user.user_metadata ?? {}) as Record<string, string | undefined>;
  const base =
    (meta.user_name || meta.name || session.user.email?.split("@")[0] || "player")
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "")
      .slice(0, 14) || "player";
  return {
    id: session.user.id,
    username: `${base.length < 3 ? "player" : base}${Math.floor(Math.random() * 10000)}`,
    display_name: (meta.full_name || meta.name || base).slice(0, 40),
    avatar_url: meta.avatar_url ?? null,
  };
}

/** Try loading the profile again (e.g. after the database was fixed). */
export async function retryProfile() {
  const sb = supabase();
  if (!sb) return;
  const { data } = await sb.auth.getSession();
  set({ profile: null, userId: null, error: null });
  await onSession(data.session);
}

async function onSession(session: Session | null) {
  const sb = supabase();
  if (!sb) return;
  if (!session) {
    if (state.status === "signed-in") {
      // Signed out: keep this browser clean for the next person.
      const local = new LocalStorageProgressRepository(window.localStorage);
      local.clear();
      setProgressRepository(local);
    }
    cloudRepo = null;
    set({ status: "signed-out", userId: null, email: null, profile: null, sync: "idle" });
    return;
  }
  if (state.userId === session.user.id && state.profile) return;
  let { data, error } = await sb.from("profiles").select("*").eq("id", session.user.id).maybeSingle<ProfileRow>();
  if (!error && !data) {
    // No profile yet (e.g. the account existed before the database was set up): create one.
    const created = await sb.from("profiles").insert(newProfileRow(session)).select("*").single<ProfileRow>();
    data = created.data;
    error = created.error;
  }
  if (error || !data) {
    set({
      status: "signed-in",
      userId: session.user.id,
      email: session.user.email ?? null,
      profile: null,
      sync: "error",
      error: error ? `${error.message}${error.code ? ` (${error.code})` : ""}` : "No profile found.",
    });
    return;
  }
  const { progress, ...profile } = data;
  const merged = mergeProgress(progress, getProgress().progress);
  cloudRepo = new CloudProgressRepository(session.user.id, merged);
  setProgressRepository(cloudRepo);
  set({ status: "signed-in", userId: session.user.id, email: session.user.email ?? null, profile, error: null });
  void cloudRepo.flush();
}

/** Starts listening to Supabase auth (once). Safe to call from any component. */
export function startAccount() {
  if (started || typeof window === "undefined") return;
  started = true;
  // Looked at now: Supabase removes the code from the address once it has used it.
  straySignIn = isStraySignIn(window.location.pathname, window.location.search);
  const sb = supabase();
  if (!sb) return;
  sb.auth.onAuthStateChange((event, session) => {
    // Supabase recommends not awaiting other calls inside this callback.
    setTimeout(() => void onAuthEvent(event, session), 0);
  });
  const wake = () => {
    if (recovering && document.visibilityState === "visible") void recover();
  };
  window.addEventListener("online", wake);
  document.addEventListener("visibilitychange", wake);
}

/**
 * True when this browser still holds a saved sign-in. Supabase keeps it under
 * `sb-<project>-auth-token` and only deletes it on sign-out or a dead refresh token.
 */
export function hasStoredSession(storage: Pick<Storage, "length" | "key" | "getItem"> = window.localStorage): boolean {
  try {
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k && /^sb-.+-auth-token$/.test(k) && storage.getItem(k)) return true;
    }
  } catch {
    // Storage blocked: nothing to recover.
  }
  return false;
}

let recovering = false;
let recoverTimer: ReturnType<typeof setTimeout> | null = null;
const RETRY_DELAYS = [1500, 4000, 10000, 30000];

async function onAuthEvent(event: string, session: Session | null) {
  // When the site is reopened after the access token expired (about an hour), Supabase refreshes it first.
  // If that request fails for a moment (phone just woke up, flaky network), it reports "no session" while
  // keeping the saved sign-in. Showing the player as signed out then is wrong: retry instead.
  if (!session && event !== "SIGNED_OUT" && hasStoredSession()) {
    startRecovery();
    return;
  }
  stopRecovery();
  await onSession(session);
}

function startRecovery() {
  if (recovering) return;
  recovering = true;
  void recover(0);
}

function stopRecovery() {
  recovering = false;
  if (recoverTimer) clearTimeout(recoverTimer);
  recoverTimer = null;
}

async function recover(attempt = 0) {
  const sb = supabase();
  if (!sb || !recovering) return;
  if (recoverTimer) clearTimeout(recoverTimer);
  recoverTimer = null;
  const { data } = await sb.auth.getSession();
  if (!recovering) return;
  if (data.session) {
    stopRecovery();
    await onSession(data.session);
    return;
  }
  if (!hasStoredSession()) {
    // Supabase dropped the saved sign-in (refresh token revoked or expired): genuinely signed out.
    stopRecovery();
    await onSession(null);
    return;
  }
  if (attempt >= RETRY_DELAYS.length) {
    // Still offline: show signed-out for now, but keep the saved sign-in. It comes back on
    // reconnect or when the tab is shown again (see startAccount), or on Supabase's own next refresh.
    if (state.status === "loading") set({ status: "signed-out" });
    return;
  }
  recoverTimer = setTimeout(() => void recover(attempt + 1), RETRY_DELAYS[attempt]);
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useAccount(): AccountState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => INITIAL,
  );
}

/** Must stay free of query parameters so it matches Supabase's Redirect URLs list exactly (see returnTo.ts). */
function callbackUrl() {
  return `${window.location.origin}/auth/callback`;
}

export const accountActions = {
  async signInWithGoogle(next = DEFAULT_RETURN) {
    const sb = supabase();
    if (!sb) return { error: "Accounts are not set up yet." };
    saveReturnTo(next);
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callbackUrl() } });
    return { error: error?.message ?? null };
  },
  async signInWithEmail(email: string, next = DEFAULT_RETURN) {
    const sb = supabase();
    if (!sb) return { error: "Accounts are not set up yet." };
    saveReturnTo(next);
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: callbackUrl() } });
    return { error: error?.message ?? null };
  },
  async signOut() {
    await cloudRepo?.flush();
    await supabase()?.auth.signOut();
  },
  async updateProfile(patch: { username?: string; display_name?: string | null; bio?: string | null }) {
    const sb = supabase();
    if (!sb || !state.userId) return { error: "Not signed in." };
    const { data, error } = await sb.from("profiles").update(patch).eq("id", state.userId).select("*").single<ProfileRow>();
    if (error) return { error: error.code === "23505" ? "That username is taken." : error.message };
    const { progress: _ignored, ...profile } = data;
    void _ignored;
    set({ profile });
    return { error: null };
  },
  async saveGame(game: { result: "win" | "draw" | "loss"; userColor: "w" | "b"; opponent: string; startFen: string; pgn: string; moveCount: number }) {
    const sb = supabase();
    if (!sb || !state.userId) return;
    await sb.from("games").insert({
      user_id: state.userId,
      result: game.result,
      user_color: game.userColor,
      opponent: game.opponent,
      start_fen: game.startFen,
      pgn: game.pgn.slice(0, 20000),
      move_count: game.moveCount,
    });
  },
  async deleteAccount() {
    const sb = supabase();
    if (!sb) return { error: "Not signed in." };
    const { error } = await sb.rpc("delete_my_account");
    if (error) return { error: error.message };
    await sb.auth.signOut();
    return { error: null };
  },
};
