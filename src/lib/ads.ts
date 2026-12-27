// Google AdSense settings. Everything stays off until these are set (e.g. on Vercel → Settings →
// Environment Variables), then redeploy. NEXT_PUBLIC_* values are inlined at build time, so they
// must be read literally.
//
//   NEXT_PUBLIC_ADSENSE_CLIENT  your publisher ID, e.g. ca-pub-1234567890123456
//                               (loads the AdSense script on reading pages, the verification tag and /ads.txt)
//   NEXT_PUBLIC_ADSENSE_SLOT    the "data-ad-slot" number of a display ad unit you create in AdSense
//                               (shows the ad boxes on reading pages; leave empty while waiting for approval)

const CLIENT = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "").trim();

/** Publisher ID in the form ca-pub-…, or null when ads are off. */
export const ADSENSE_CLIENT = /^ca-pub-\d{10,20}$/.test(CLIENT) ? CLIENT : null;

/** Ad unit id, or null (no ad boxes). */
export const ADSENSE_SLOT = /^\d{5,20}$/.test((process.env.NEXT_PUBLIC_ADSENSE_SLOT || "").trim())
  ? (process.env.NEXT_PUBLIC_ADSENSE_SLOT || "").trim()
  : null;

export const ADS_ON = Boolean(ADSENSE_CLIENT && ADSENSE_SLOT);

/** The line Google expects in /ads.txt, or null. */
export function adsTxtLine(client: string | null = ADSENSE_CLIENT): string | null {
  if (!client) return null;
  return `google.com, ${client.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0`;
}

/**
 * Pages that load the AdSense script and show an ad box: reading and browsing pages only. Never on a live board (play, puzzles,
 * analysis, endgame drills, opening practice happens on /openings/:slug but below the trainer), the
 * account pages, profiles, the leaderboard, contact, or /admin — ads next to a board you are clicking cause accidental clicks, which
 * AdSense penalises.
 */
export function showsAd(path: string): boolean {
  const p = path.replace(/\/+$/, "") || "/";
  if (p === "/" || p === "/learn" || p === "/about") return true;
  if (p === "/openings" || p.startsWith("/openings/")) return true;
  if (p === "/endgames") return true;
  if (p === "/games" || p.startsWith("/games/")) return true;
  if (p === "/puzzles/themes") return true;
  if (p === "/articles" || p.startsWith("/articles/")) return true;
  return false;
}
