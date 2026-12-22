import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { ARTICLES } from "@/data/articles";

export const metadata: Metadata = {
  title: "Chess Articles",
  description: "Short, practical chess guides: stop blundering, understand your opening, analyse your games and win simple endings.",
};

export default function ArticlesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader eyebrow="Articles" title="Short guides for your next game" description="One idea at a time, each with something to practise straight afterwards." />
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {ARTICLES.map((a) => (
          <Link key={a.slug} href={`/articles/${a.slug}`} className="glass group rounded-2xl p-6 transition hover:ring-1 hover:ring-azure-400/40">
            <h2 className="font-display text-xl font-semibold text-fog-50 group-hover:text-azure-200">{a.title}</h2>
            <p className="mt-2 text-fog-300">{a.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
