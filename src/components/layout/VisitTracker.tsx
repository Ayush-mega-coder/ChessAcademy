"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { supabase } from "@/lib/account/supabase";
import { deviceOf, referrerHost, type TrackEvent } from "@/lib/stats/track";

const PING_MS = 30_000;
const SESSION_IDLE_MS = 30 * 60_000;
/** Pings stop if nobody has touched the page for this long (a tab left open doesn't count as time spent). */
const ACTIVE_MS = 5 * 60_000;

let lastActive = Date.now();
let lastSent = 0;
let started = false;

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function ids(): { v: string; s: string; fresh: boolean } {
  let v = "";
  let s = "";
  let fresh = false;
  try {
    v = localStorage.getItem("64sq.vid") || "";
    if (!v) localStorage.setItem("64sq.vid", (v = newId()));
  } catch {
    v ||= newId();
  }
  try {
    const raw = sessionStorage.getItem("64sq.sid");
    const [id, at] = raw ? raw.split("|") : [];
    if (id && Date.now() - Number(at) < SESSION_IDLE_MS) s = id;
    else fresh = true;
    s ||= newId();
    sessionStorage.setItem("64sq.sid", `${s}|${Date.now()}`);
  } catch {
    s = newId();
    fresh = true;
  }
  return { v, s, fresh };
}

let lastView = { path: "", at: 0 };

async function send(kind: TrackEvent["k"], path: string) {
  const now = Date.now();
  if (kind === "view") {
    // One view per page open (React may run effects twice in development).
    if (lastView.path === path && now - lastView.at < 2000) return;
    lastView = { path, at: now };
  }
  lastSent = now;
  const { v, s, fresh } = ids();
  const event: TrackEvent = {
    v,
    s,
    k: kind,
    p: path,
    d: deviceOf(navigator.userAgent, window.innerWidth),
    r: kind === "view" && fresh ? referrerHost(document.referrer, location.hostname) : null,
  };
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (kind === "view") {
    try {
      const token = (await supabase()?.auth.getSession())?.data.session?.access_token;
      if (token) headers.authorization = `Bearer ${token}`;
    } catch {
      // not signed in
    }
  }
  void fetch("/api/track", { method: "POST", headers, body: JSON.stringify(event), keepalive: true }).catch(() => undefined);
}

/** Counts visits and time on the site for the admin dashboard. Anonymous unless signed in; nothing else is collected. */
export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname) void send("view", pathname);
  }, [pathname]);

  useEffect(() => {
    if (started) return;
    started = true;
    const touch = () => (lastActive = Date.now());
    for (const ev of ["pointerdown", "keydown", "scroll", "touchstart"]) window.addEventListener(ev, touch, { passive: true });
    setInterval(() => {
      const now = Date.now();
      if (document.visibilityState !== "visible" || now - lastActive > ACTIVE_MS || now - lastSent < PING_MS - 1000) return;
      void send("ping", location.pathname);
    }, 5_000);
  }, []);

  return null;
}
