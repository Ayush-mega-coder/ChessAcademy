import type { Article } from "@/data/articles";
import { SITE_URL } from "@/lib/site";

/** Structured data: tells Google what a page is, in its own format. Not visible on the page. */
export function JsonLd({ data }: { data: object }) {
  // "<" is escaped so that text can never close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

const ORGANISATION = { "@type": "Organization", name: "64 Squares", url: SITE_URL, logo: `${SITE_URL}/logo.png` };

export function website() {
  return { "@context": "https://schema.org", "@type": "WebSite", name: "64 Squares", alternateName: "64squares.online", url: `${SITE_URL}/`, publisher: ORGANISATION };
}

/** The trail Google can show instead of the web address: Home › Articles › This page. */
export function breadcrumbs(trail: [name: string, path: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"], ...trail].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })),
  };
}

export function articleData(a: Article) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    image: `${SITE_URL}/og.png`,
    datePublished: a.published,
    dateModified: a.updated ?? a.published,
    author: { "@type": "Person", name: "Ayush Purohit", url: `${SITE_URL}/about` },
    publisher: ORGANISATION,
    mainEntityOfPage: `${SITE_URL}/articles/${a.slug}`,
  };
}
