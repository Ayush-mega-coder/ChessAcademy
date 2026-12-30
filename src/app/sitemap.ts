import type { MetadataRoute } from "next";
import { ARTICLES } from "@/data/articles";
import { ENDGAMES } from "@/data/endgames";
import { FAMOUS_GAMES } from "@/data/games";
import { OPENINGS } from "@/data/openings";
import { THEME_GUIDES } from "@/data/themeGuides";
import { SITE_URL } from "@/lib/site";

/** Pages worth finding in search. Theme pages are listed once they have a written guide. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "", "/learn", "/articles", "/openings", "/games", "/endgames", "/puzzles", "/puzzles/themes", "/puzzles/daily", "/puzzles/rush",
    "/play", "/play/online", "/play/friend", "/board", "/report", "/about", "/contact", "/privacy",
    ...ARTICLES.map((a) => `/articles/${a.slug}`),
    ...OPENINGS.map((o) => `/openings/${o.slug}`),
    ...FAMOUS_GAMES.map((g) => `/games/${g.slug}`),
    ...ENDGAMES.map((e) => `/endgames/${e.id}`),
    ...Object.keys(THEME_GUIDES).map((t) => `/puzzles/themes/${t}`),
  ];
  return paths.map((p) => ({ url: `${SITE_URL}${p}` }));
}
