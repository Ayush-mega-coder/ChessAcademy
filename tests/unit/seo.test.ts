import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { articleData, breadcrumbs } from "@/components/seo/JsonLd";
import { ARTICLES } from "@/data/articles";

describe("what Google reads", () => {
  it("dates every page in the sitemap, articles with their own date", () => {
    const pages = sitemap();
    for (const p of pages) expect(p.lastModified, p.url).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const a = ARTICLES[0];
    expect(pages.find((p) => p.url.endsWith(a.slug))?.lastModified).toBe(a.updated);
  });
  it("gives articles real dates and a trail", () => {
    for (const a of ARTICLES) {
      expect(Date.parse(a.published)).not.toBeNaN();
      if (a.updated) expect(a.updated >= a.published).toBe(true);
      expect(articleData(a).headline.length).toBeLessThanOrEqual(110);
    }
    expect(breadcrumbs([["Articles", "/articles"]]).itemListElement[1]).toEqual({ "@type": "ListItem", position: 2, name: "Articles", item: "https://www.64squares.online/articles" });
  });
});
