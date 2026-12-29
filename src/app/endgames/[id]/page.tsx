import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ENDGAMES, getEndgame } from "@/data/endgames";
import { ENDGAME_GUIDES } from "@/data/endgameGuides";
import { EndgameGuide } from "@/components/endgames/EndgameGuide";
import { EndgameTrainer } from "@/components/endgames/EndgameTrainer";
import { breadcrumbs, JsonLd } from "@/components/seo/JsonLd";
import { Icon } from "@/components/ui/Icon";

// Pages are prerendered for every known slug; reading params is expected here.
export const instant = false;

export function generateStaticParams() {
  return ENDGAMES.map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: PageProps<"/endgames/[id]">): Promise<Metadata> {
  const { id } = await params;
  const drill = getEndgame(id);
  if (!drill) return { title: "Endgame not found" };
  return { title: `${drill.title} · Endgame trainer`, description: drill.task };
}

export default async function EndgamePage({ params }: PageProps<"/endgames/[id]">) {
  const { id } = await params;
  const drill = getEndgame(id);
  if (!drill) notFound();
  const index = ENDGAMES.findIndex((e) => e.id === id);
  const next = ENDGAMES[index + 1]?.id ?? null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd data={breadcrumbs([["Endgames", "/endgames"], [drill.title, `/endgames/${drill.id}`]])} />
      <Link href="/endgames" className="inline-flex items-center gap-1 text-sm text-fog-400 hover:text-fog-100">
        <Icon name="arrow" className="h-4 w-4 rotate-180" /> All endgames
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fog-50 sm:text-4xl">{drill.title}</h1>
      <div className="mt-5">
        <EndgameTrainer drill={drill} nextId={next} />
      </div>
      {ENDGAME_GUIDES[drill.id] && <EndgameGuide title={drill.title} guide={ENDGAME_GUIDES[drill.id]} />}
    </div>
  );
}
