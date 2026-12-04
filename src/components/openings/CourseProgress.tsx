"use client";

import { ProgressBar } from "@/components/ui/ProgressBar";
import { lessonsCompleted } from "@/lib/progress/selectors";
import { useProgress } from "@/lib/progress/useProgress";

export function CourseProgress({ slug, lessonIds }: { slug: string; lessonIds: string[] }) {
  const { progress, hydrated } = useProgress();
  const done = hydrated ? lessonsCompleted(progress, slug, lessonIds) : 0;
  return <ProgressBar value={(done / lessonIds.length) * 100} label={`${done}/${lessonIds.length} lessons`} />;
}
