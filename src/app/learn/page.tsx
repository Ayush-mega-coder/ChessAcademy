import type { Metadata } from "next";
import { LearningPaths } from "@/components/dashboard/LearningPaths";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Learning Paths",
  description: "Beginner, intermediate and advanced chess learning paths combining tactics and openings.",
};

export default function LearnPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Learning paths"
        title="Pick your path"
        description="Each path mixes puzzles and opening study at the right level. Steps complete automatically as you train."
      />
      <div className="mt-10">
        <LearningPaths />
      </div>
    </div>
  );
}
