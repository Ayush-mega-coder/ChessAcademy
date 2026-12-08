/**
 * Remembers which page to go back to after signing in.
 *
 * It is kept in this browser rather than in the callback address: Supabase compares the whole address,
 * query included, with its Redirect URLs list, and sends people to the Site URL when it doesn't match.
 */
const KEY = "64squares:return-to";
const MAX_AGE = 60 * 60 * 1000;
export const DEFAULT_RETURN = "/profile";

/** Only pages of this site ("/board"), never another address ("https://…", "//…", "/\…"). */
export function safePath(path: string | null | undefined): string | null {
  if (!path) return null;
  try {
    const base = "https://site.invalid";
    const url = new URL(path, base);
    return path.startsWith("/") && url.origin === base ? url.pathname + url.search + url.hash : null;
  } catch {
    return null;
  }
}

export function saveReturnTo(path: string, now = Date.now()) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ at: now, path }));
  } catch {
    // Storage blocked: they land on their profile.
  }
}

export function readReturnTo(now = Date.now()): string | null {
  try {
    const { at, path } = JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as { at?: number; path?: string };
    return typeof at === "number" && now - at <= MAX_AGE && typeof path === "string" ? safePath(path) : null;
  } catch {
    return null;
  }
}

/** A sign-in that came back to an ordinary page (the Site URL) instead of /auth/callback. */
export function isStraySignIn(pathname: string, search: string): boolean {
  return pathname !== "/auth/callback" && new URLSearchParams(search).has("code");
}
