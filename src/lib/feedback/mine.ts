"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useAccount } from "@/lib/account/account";
import { supabase } from "@/lib/account/supabase";
import { isGuestKey, isUnread, type MyFeedback } from "./rules";

const KEY = "64squares:feedback-key";
const RECHECK_MS = 5 * 60_000;

/** The key this browser keeps so a signed-out visitor can see replies. Made when they first send something. */
export function guestKey(create = false): string | null {
  try {
    const saved = window.localStorage.getItem(KEY);
    if (isGuestKey(saved)) return saved;
    if (!create || !window.crypto?.randomUUID) return null;
    const key = window.crypto.randomUUID();
    window.localStorage.setItem(KEY, key);
    return key;
  } catch {
    return null; // storage blocked
  }
}

export async function feedbackHeaders(): Promise<Record<string, string>> {
  const token = (await supabase()?.auth.getSession())?.data.session?.access_token;
  const key = guestKey();
  return { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(key ? { "x-feedback-key": key } : {}) };
}

interface State {
  status: "loading" | "ok" | "error";
  items: MyFeedback[];
}

const INITIAL: State = { status: "loading", items: [] };
let state = INITIAL;
let latest = 0;
let checkedAt = 0;
const listeners = new Set<() => void>();
const set = (next: State) => {
  state = next;
  listeners.forEach((l) => l());
};

export async function refreshMyFeedback(): Promise<void> {
  const run = ++latest;
  checkedAt = Date.now();
  let next: State;
  try {
    const headers = await feedbackHeaders();
    if (!Object.keys(headers).length) next = { status: "ok", items: [] };
    else {
      const res = await fetch("/api/feedback/mine", { headers, cache: "no-store" });
      next = res.ok ? { status: "ok", items: ((await res.json()) as { items: MyFeedback[] }).items } : { status: "error", items: [] };
    }
  } catch {
    next = { status: "error", items: [] };
  }
  if (run === latest) set(next);
}

/** Tells the server these replies have been read. */
export async function markRepliesSeen(items: MyFeedback[]): Promise<void> {
  const times = items.filter(isUnread).map((f) => f.answered_at!);
  if (!times.length) return;
  const upTo = times.reduce((a, b) => (Date.parse(a) > Date.parse(b) ? a : b));
  const ids = new Set(items.map((f) => f.id));
  const seen_at = new Date(Math.max(Date.now(), Date.parse(upTo))).toISOString();
  set({ ...state, items: state.items.map((f) => (ids.has(f.id) && isUnread(f) ? { ...f, seen_at } : f)) });
  try {
    await fetch("/api/feedback/mine", {
      method: "POST",
      headers: { "content-type": "application/json", ...(await feedbackHeaders()) },
      body: JSON.stringify({ upTo }),
      keepalive: true,
    });
  } catch {
    // They'll be marked next time.
  }
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export const useMyFeedback = () => useSyncExternalStore(subscribe, () => state, () => INITIAL);

/** Keeps the list fresh for whoever is using the site. Mounted once, in the layout. */
export function useFeedbackSync() {
  const { status, userId } = useAccount();
  useEffect(() => {
    if (status === "loading") return;
    void refreshMyFeedback();
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - checkedAt > RECHECK_MS) void refreshMyFeedback();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [status, userId]);
}
