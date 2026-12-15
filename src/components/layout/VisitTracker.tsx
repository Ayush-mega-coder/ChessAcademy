"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type { VisitWindow } from "@/lib/stats/visitScript";
import { supabase } from "@/lib/account/supabase";

const PING_MS = 30_000;
const SESSION_IDLE_MS = 30 * 60_000;
/** Pings stop if nobody has touched the page for this long (a tab left open doesn't count as time spent). */
const ACTIVE_MS = 5 * 60_000;

let lastActive = Date.now();
let lastSent = Date.now();
let started = false;
let linkedFor: string | null = null;

/** Tells the server which player uses this browser (once per sign-in per tab), so /admin can see return visits. */
async function linkVisitor(token: string, userId: string) {
  if (linkedFor === userId) return;
  let v: string | null = null;
  try {
    v = localStorage.getItem("64sq.vid");
    const key = `64sq.linked.${userId}`;
    if (!v || sessionStorage.getItem(key) === v) return;
    linkedFor = userId;
    const res = await fetch("/api/visit/link", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ v }),
      keepalive: true,
    });
    if (res.ok) sessionStorage.setItem(key, v);
    else linkedFor = null;
  } catch {
    linkedFor = null;
  }
}

function send(kind: "view" | "ping", path: string) {
  lastSent = Date.now();
  (window as VisitWindow).__visit?.(kind, path);
}

/**
 * Counts page changes and time on the site for the admin dashboard. The first page of a visit is
 * already counted by the early script in the layout (see visitScript.ts), before this code loads.
 */
export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const w = window as VisitWindow;
    // A page the browser loads ahead of time is counted by the early script once it is really opened.
    if (!pathname || w.__visitPath === pathname || (document as Document & { prerendering?: boolean }).prerendering) return;
    w.__visitPath = pathname;
    send("view", pathname);
  }, [pathname]);

  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    void sb.auth.getSession().then(({ data }) => {
      const sess = data.session;
      if (sess) void linkVisitor(sess.access_token, sess.user.id);
    });
    const { data } = sb.auth.onAuthStateChange((_event, sess) => {
      if (sess) void linkVisitor(sess.access_token, sess.user.id);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (started) return;
    started = true;
    const touch = () => (lastActive = Date.now());
    for (const ev of ["pointerdown", "keydown", "scroll", "touchstart"]) window.addEventListener(ev, touch, { passive: true });
    // Coming back to a tab left open for a long time is a new visit.
    const back = () => {
      if (document.visibilityState !== "visible") return;
      touch();
      if (Date.now() - lastSent >= SESSION_IDLE_MS) send("view", location.pathname);
    };
    document.addEventListener("visibilitychange", back);
    window.addEventListener("pageshow", (e) => e.persisted && back());
    setInterval(() => {
      const now = Date.now();
      if (document.visibilityState !== "visible" || now - lastActive > ACTIVE_MS || now - lastSent < PING_MS - 1000) return;
      send("ping", location.pathname);
    }, 5_000);
  }, []);

  return null;
}
