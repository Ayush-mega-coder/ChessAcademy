import { caroKann } from "./caro-kann";
import { french, italian, london, queensGambit, sicilian } from "./samples";
import type { OpeningCourse } from "./types";

export type { OpeningCourse, Lesson, LessonKind, MiddlegamePlan } from "./types";
export { lessonIsPracticable } from "./types";

export const OPENINGS: OpeningCourse[] = [caroKann, sicilian, french, italian, queensGambit, london];

export function getOpening(slug: string): OpeningCourse | undefined {
  return OPENINGS.find((o) => o.slug === slug);
}
