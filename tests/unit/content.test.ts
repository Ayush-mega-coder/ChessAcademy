import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { ARTICLES } from "@/data/articles";
import { FAMOUS_GAMES } from "@/data/games";
import { GAME_LESSONS } from "@/data/gameLessons";
import { THEME_GUIDES } from "@/data/themeGuides";
import { ENDGAMES } from "@/data/endgames";
import { ENDGAME_GUIDES } from "@/data/endgameGuides";
import { THEMES, THEME_BY_KEY } from "@/lib/puzzles/themes";
import { START_FEN, validateLine } from "@/lib/chess/moves";
import sitemap from "@/app/sitemap";

describe("written content", () => {
  for (const [key, g] of Object.entries(THEME_GUIDES)) {
    it(`${key} guide: known theme and legal example`, () => {
      expect(THEME_BY_KEY[key]).toBeDefined();
      const sans = g.example.line.split(/\s+/).filter((t) => !/^\d+\.+$/.test(t));
      const r = validateLine(g.example.fen, sans);
      expect(r.error).toBeUndefined();
      expect(r.sans).toEqual(sans);
      expect(new Chess(r.finalFen).isCheckmate()).toBe(sans.at(-1)!.endsWith("#"));
    });
  }

  it("every theme has a guide", () => {
    for (const t of THEMES) expect(THEME_GUIDES[t.key], t.key).toBeTruthy();
  });

  for (const e of ENDGAMES) {
    it(`${e.id}: has a guide with a legal example`, () => {
      const g = ENDGAME_GUIDES[e.id];
      expect(g).toBeTruthy();
      expect(() => new Chess(g.example.fen)).not.toThrow();
      if (!g.example.line) return;
      const sans = g.example.line.split(/\s+/).filter((t) => !/^\d+\.+$/.test(t));
      const r = validateLine(g.example.fen, sans);
      expect(r.error).toBeUndefined();
      expect(r.sans).toEqual(sans);
    });
  }

  it("the stalemate examples really are stalemate", () => {
    expect(new Chess(ENDGAME_GUIDES["queen-mate"].example.fen).isStalemate()).toBe(true);
    const r = validateLine(ENDGAME_GUIDES["corner-draw"].example.fen, ["Kg8", "h6", "Kh8", "h7"]);
    expect(new Chess(r.finalFen).isStalemate()).toBe(true);
  });

  it("article links and slugs are unique and known", () => {
    expect(new Set(ARTICLES.map((a) => a.slug)).size).toBe(ARTICLES.length);
    for (const l of ARTICLES.flatMap((a) => a.links)) {
      const [, section, slug] = l.href.split("/");
      if (section === "endgames" && slug) expect(ENDGAME_GUIDES[slug], l.href).toBeTruthy();
      if (l.href.startsWith("/puzzles/themes/")) expect(THEME_BY_KEY[l.href.split("/")[3]], l.href).toBeDefined();
    }
  });

  it("article diagrams are legal positions", () => {
    for (const d of ARTICLES.flatMap((a) => a.sections).flatMap((s) => s.diagram ?? [])) {
      if (d.fen) expect(() => new Chess(d.fen)).not.toThrow();
      else expect(validateLine(START_FEN, d.moves!.split(" ")).error).toBeUndefined();
    }
  });

  it("the trap in the blunder article ends in mate", () => {
    const r = validateLine(START_FEN, "e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#".split(" "));
    expect(r.error).toBeUndefined();
    expect(new Chess(r.finalFen).isCheckmate()).toBe(true);
  });

  it("every famous game has a lesson", () => {
    for (const g of FAMOUS_GAMES) expect(GAME_LESSONS[g.slug], g.slug).toBeTruthy();
  });

  it("the sitemap has unique www addresses and no private pages", () => {
    const urls = sitemap().map((u) => u.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const u of urls) {
      expect(u.startsWith("https://www.64squares.online")).toBe(true);
      expect(u).not.toMatch(/\/(login|admin|settings|dashboard|profile|replay|u|g)(\/|$)/);
    }
  });
});
