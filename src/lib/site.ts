/** The live address (64squares.online redirects to www). Used for share links, the sitemap and robots.txt. */
export const SITE_URL = "https://www.64squares.online";

/** Share-preview defaults. A page that sets its own `openGraph` replaces these, so spread them in. */
export const OPEN_GRAPH = {
  siteName: "64 Squares",
  type: "website" as const,
  locale: "en_GB",
  url: "./",
  images: [{ url: "/og.png", width: 1200, height: 630, alt: "64 Squares — free chess game analysis, puzzles and openings" }],
};
