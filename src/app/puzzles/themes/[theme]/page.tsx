import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { THEMES, THEME_BY_KEY } from "@/lib/puzzles/themes";
import { ThemeTrainer } from "@/components/puzzles/ThemeTrainer";
import { ThemeGuide } from "@/components/puzzles/ThemeGuide";
import { THEME_GUIDES } from "@/data/themeGuides";
import { Badge } from "@/components/ui/Badge";
import { breadcrumbs, JsonLd } from "@/components/seo/JsonLd";
import { Icon } from "@/components/ui/Icon";

// Pages are prerendered for every known slug; reading params is expected here.
export const instant = false;

export function generateStaticParams() {
  return THEMES.map((t) => ({ theme: t.key }));
}

export async function generateMetadata({ params }: PageProps<"/puzzles/themes/[theme]">): Promise<Metadata> {
  const { theme } = await params;
  const info = THEME_BY_KEY[theme];
  if (!info) return { title: "Theme not found" };
  return { title: `${info.label}: Free Chess Puzzles`, description: info.description };
}

export default async function ThemePage({ params }: PageProps<"/puzzles/themes/[theme]">) {
  const { theme } = await params;
  const info = THEME_BY_KEY[theme];
  if (!info) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-8 lg:px-8">
      <JsonLd data={breadcrumbs([["Chess tactics", "/puzzles/themes"], [info.label, `/puzzles/themes/${info.key}`]])} />
      <Link href="/puzzles/themes" className="inline-flex items-center gap-1 text-sm text-fog-400 hover:text-fog-100">
        <Icon name="arrow" className="h-4 w-4 rotate-180" /> All themes
      </Link>
      <header className="mt-2 animate-fade-up sm:mt-3">
        <span className="hidden sm:block">
          <Badge tone="blue">{info.group}</Badge>
        </span>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-fog-50 sm:mt-3 sm:text-4xl">{info.label}</h1>
        <p className="mt-1 text-sm text-fog-300 sm:mt-2 sm:text-base">{info.description}</p>
      </header>
      <div className="mt-4 sm:mt-6">
        <ThemeTrainer themeKey={info.key} label={info.label} />
      </div>
      {THEME_GUIDES[info.key] && <ThemeGuide label={info.label} guide={THEME_GUIDES[info.key]} />}
    </div>
  );
}
