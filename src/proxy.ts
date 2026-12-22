import { NextResponse, type NextRequest } from "next/server";
import { OPENINGS } from "@/data/openings";
import { ENDGAMES } from "@/data/endgames";
import { THEMES } from "@/lib/puzzles/themes";
import { FAMOUS_GAMES } from "@/data/games";
import { ARTICLES } from "@/data/articles";

const KNOWN: Record<string, Set<string>> = {
  openings: new Set(OPENINGS.map((o) => o.slug)),
  endgames: new Set(ENDGAMES.map((e) => e.id)),
  themes: new Set(THEMES.map((t) => t.key)),
  games: new Set(FAMOUS_GAMES.map((g) => g.slug)),
  articles: new Set(ARTICLES.map((a) => a.slug)),
};

/**
 * The one address the live site uses. Sign-ins are kept per address, so someone signed in on
 * `chess-academy-self.vercel.app` looks signed out on another address of the same site (an older
 * deployment link, or where Supabase sends people back after Google sign-in).
 * Set NEXT_PUBLIC_SITE_URL to override; on Vercel the production domain is used automatically.
 */
export function canonicalHost(env: Record<string, string | undefined> = process.env): string | null {
  if (env.NEXT_PUBLIC_SITE_URL) {
    try {
      return new URL(env.NEXT_PUBLIC_SITE_URL).host;
    } catch {
      return null;
    }
  }
  if (env.VERCEL_ENV === "production" && env.VERCEL_PROJECT_PRODUCTION_URL) return env.VERCEL_PROJECT_PRODUCTION_URL;
  return null;
}

/**
 * With Cache Components, a page that calls notFound() after streaming starts keeps a 200 status.
 * Reject unknown slugs before rendering so they return a real 404.
 */
export function proxy(request: NextRequest) {
  const canonical = canonicalHost();
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (canonical && host && host !== canonical && !host.startsWith("localhost") && (request.method === "GET" || request.method === "HEAD")) {
    // Same path and query, so a sign-in code (?code=…) still reaches the page that finishes signing in.
    const url = new URL(request.nextUrl.pathname + request.nextUrl.search, `https://${canonical}`);
    return NextResponse.redirect(url, 308);
  }
  const parts = request.nextUrl.pathname.split("/").filter(Boolean);
  // /openings/:slug, /endgames/:id, /puzzles/themes/:theme
  const [section, slug] = parts[0] === "puzzles" ? [parts[1], parts[2]] : [parts[0], parts[1]];
  const known = KNOWN[section];
  if (known && slug && !known.has(slug)) {
    return NextResponse.rewrite(new URL("/__not-found", request.url), { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  // Every page (not API routes, Next.js files or static files such as the engine and puzzle data).
  matcher: ["/((?!api/|_next/|.*\\..*).*)"],
};
