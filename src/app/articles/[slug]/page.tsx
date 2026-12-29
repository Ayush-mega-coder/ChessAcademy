import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { MiniBoard } from "@/components/board/MiniBoard";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { ARTICLES, getArticle, type ArticleSection } from "@/data/articles";
import { InPageAd } from "@/components/ads/AdSlot";
import { articleData, breadcrumbs, JsonLd } from "@/components/seo/JsonLd";
import { START_FEN, validateLine } from "@/lib/chess/moves";
import { OPEN_GRAPH } from "@/lib/site";

// Pages are prerendered for every known slug; reading params is expected here.
export const instant = false;

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return { title: "Article not found" };
  return {
    title: article.title,
    description: article.description,
    authors: [{ name: "Ayush Purohit", url: "/about" }],
    openGraph: { ...OPEN_GRAPH, type: "article", publishedTime: article.published, modifiedTime: article.updated ?? article.published },
  };
}

const showDate = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));

function diagramFen(d: NonNullable<ArticleSection["diagram"]>): string {
  return d.fen ?? validateLine(START_FEN, (d.moves ?? "").split(" ")).finalFen;
}

export default async function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();
  const index = ARTICLES.indexOf(article);
  const more = [1, 2, 3].map((n) => ARTICLES[(index + n) % ARTICLES.length]);
  // The ad goes before a heading near the middle, never inside a section.
  const adBefore = article.sections.findIndex((s, i) => i >= article.sections.length / 2 && s.heading);

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <JsonLd data={articleData(article)} />
      <JsonLd data={breadcrumbs([["Articles", "/articles"], [article.title, `/articles/${article.slug}`]])} />
      <Link href="/articles" className="mb-6 inline-flex items-center gap-1 text-sm text-fog-400 hover:text-fog-100">
        <Icon name="arrow" className="h-4 w-4 rotate-180" /> All articles
      </Link>
      <PageHeader title={article.title} description={article.description} />
      <p className="mt-4 text-sm text-fog-400">
        By{" "}
        <Link href="/about#author" className="text-azure-300 hover:text-azure-200">Ayush Purohit</Link>
        {" · "}
        <time dateTime={article.published}>{showDate(article.published)}</time>
        {article.updated && <> · Updated <time dateTime={article.updated}>{showDate(article.updated)}</time></>}
      </p>
      <div className="mt-8 text-lg leading-relaxed text-fog-200">
        {article.sections.map((s, i) => (
          <Fragment key={i}>
          {i === adBefore && <InPageAd />}
          <section className={s.heading ? "mt-10" : "mt-5"}>
            {s.heading && <h2 className="font-display text-2xl font-semibold text-fog-50">{s.heading}</h2>}
            {s.list && (
              <ul className="mt-4 list-disc space-y-2 pl-6">
                {s.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {s.paragraphs?.map((p) => (
              <p key={p} className="mt-4">{p}</p>
            ))}
            {s.diagram && (
              <figure className="mx-auto mt-6 max-w-sm">
                <MiniBoard fen={diagramFen(s.diagram)} orientation={s.diagram.orientation} />
                <figcaption className="mt-3 text-center text-sm text-fog-400">{s.diagram.caption}</figcaption>
              </figure>
            )}
          </section>
          </Fragment>
        ))}
      </div>
      <section className="glass mt-12 rounded-2xl p-6">
        <h2 className="font-semibold text-fog-50">Practise it now</h2>
        <ul className="mt-3 space-y-2">
          {article.links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex items-center gap-2 text-azure-300 hover:text-azure-200">
                {l.label} <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-12">
        <h2 className="font-display text-2xl font-semibold text-fog-50">Keep reading</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {more.map((a) => (
            <li key={a.slug}>
              <Link href={`/articles/${a.slug}`} className="glass block h-full rounded-2xl p-4 font-semibold text-fog-100 transition hover:text-azure-200 hover:ring-1 hover:ring-azure-400/40">
                {a.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
