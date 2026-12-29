/** Shared checks for visit tracking (used by the browser tracker and the /api/visit route). */

export interface TrackEvent {
  /** Anonymous visitor id (random, kept in this browser). */
  v: string;
  /** Visit id (new after 30 minutes without activity, or in a new tab). */
  s: string;
  k: "view" | "ping";
  p: string;
  d?: "phone" | "tablet" | "desktop";
  r?: string | null;
}

const ID_RE = /^[A-Za-z0-9-]{8,64}$/;

export function deviceOf(ua: string, width: number): "phone" | "tablet" | "desktop" {
  if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "tablet";
  if (/Mobi|iPhone|Android/i.test(ua) || width < 640) return "phone";
  return "desktop";
}

/** Coming back from the Google sign-in page isn't a visit from another site. */
export function isSignInHost(host: string): boolean {
  return host === "accounts.google.com" || host.endsWith(".supabase.co");
}

/** The referring site's name ("google.com", "whatsapp"), or null for direct visits and our own pages. */
export function referrerHost(referrer: string, ownHost: string): string | null {
  if (!referrer) return null;
  try {
    const u = new URL(referrer);
    if (u.protocol === "android-app:") return u.host.replace(/^com\./, "");
    const host = u.hostname.replace(/^www\./, "");
    if (isSignInHost(host)) return null;
    if (!host || host === ownHost.replace(/^www\./, "")) return null;
    return host.slice(0, 200);
  } catch {
    return null;
  }
}

/** Validates an event from the browser; returns a clean row or null. Admin pages are never counted. */
export function cleanEvent(raw: unknown): { visitor_id: string; session_id: string; kind: "view" | "ping"; path: string; device: string | null; referrer: string | null } | null {
  if (!raw || typeof raw !== "object") return null;
  const e = raw as Partial<TrackEvent>;
  if (typeof e.v !== "string" || !ID_RE.test(e.v) || typeof e.s !== "string" || !ID_RE.test(e.s)) return null;
  if (e.k !== "view" && e.k !== "ping") return null;
  if (typeof e.p !== "string" || !e.p.startsWith("/")) return null;
  const path = e.p.split(/[?#]/)[0].slice(0, 200);
  if (path === "/admin" || path.startsWith("/admin/") || path.startsWith("/auth/")) return null;
  const device = e.d === "phone" || e.d === "tablet" || e.d === "desktop" ? e.d : null;
  const referrer = typeof e.r === "string" && e.r ? e.r.slice(0, 200) : null;
  return { visitor_id: e.v, session_id: e.s, kind: e.k, path, device, referrer: e.k === "view" ? referrer : null };
}
