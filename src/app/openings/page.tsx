import type { Metadata } from "next";
import { OPENINGS } from "@/data/openings";
import { OpeningCard } from "@/components/home/OpeningCard";
import { CourseProgress } from "@/components/openings/CourseProgress";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Opening Courses",
  description: "Interactive opening courses: Caro-Kann, Sicilian, French, Italian, Queen's Gambit, London System, Nimzo-Indian, King's Gambit and more.",
};

export default function OpeningsPage() {
  const groups = [
    { title: "Repertoire for Black", items: OPENINGS.filter((o) => o.side === "black") },
    { title: "Repertoire for White", items: OPENINGS.filter((o) => o.side === "white") },
  ];
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Opening courses"
        title="Learn openings move by move"
        description="Each course explains the ideas behind the moves, shows typical plans and traps, and lets you practise the lines until you know them. Start with the complete Caro-Kann course."
      />
      {groups.map((g) => (
        <section key={g.title} className="mt-12">
          <h2 className="mb-5 font-display text-2xl font-semibold text-fog-50">{g.title}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((o) => (
              <div key={o.slug} className="flex flex-col gap-3">
                <OpeningCard opening={o} />
                <div className="px-1">
                  <CourseProgress slug={o.slug} lessonIds={o.lessons.map((l) => l.id)} />
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
