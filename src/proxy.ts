import { NextResponse, type NextRequest } from "next/server";
import { OPENINGS } from "@/data/openings";
import { ENDGAMES } from "@/data/endgames";
import { THEMES } from "@/lib/puzzles/themes";
import { FAMOUS_GAMES } from "@/data/games";

const KNOWN: Record<string, Set<string>> = {
  openings: new Set(OPENINGS.map((o) => o.slug)),
  endgames: new Set(ENDGAMES.map((e) => e.id)),
  themes: new Set(THEMES.map((t) => t.key)),
  games: new Set(FAMOUS_GAMES.map((g) => g.slug)),
};

/**
 * With Cache Components, a page that calls notFound() after streaming starts keeps a 200 status.
 * Reject unknown slugs before rendering so they return a real 404.
 */
export function proxy(request: NextRequest) {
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
  matcher: ["/openings/:slug", "/endgames/:id", "/puzzles/themes/:theme", "/games/:slug"],
};
