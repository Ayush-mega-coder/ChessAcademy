import { caroKann } from "./caro-kann";
import { french, italian, london, queensGambit, sicilian } from "./samples";
import { english, kingsIndian, ruyLopez, scandinavian, scotch, slav } from "./more";
import { alekhine, catalan, dutch, fourKnights, grunfeld, kingsGambit, nimzoIndian, petrov, pirc, vienna } from "./extra";
import type { OpeningCourse } from "./types";

export type { OpeningCourse, Lesson, LessonKind, MiddlegamePlan } from "./types";
export { lessonIsPracticable } from "./types";

export const OPENINGS: OpeningCourse[] = [
  caroKann,
  sicilian,
  french,
  italian,
  queensGambit,
  london,
  ruyLopez,
  scandinavian,
  kingsIndian,
  english,
  slav,
  scotch,
  vienna,
  petrov,
  nimzoIndian,
  kingsGambit,
  fourKnights,
  dutch,
  pirc,
  catalan,
  grunfeld,
  alekhine,
];

export function getOpening(slug: string): OpeningCourse | undefined {
  return OPENINGS.find((o) => o.slug === slug);
}
