import type { AnnotatedMove } from "@/lib/chess/annotated";

export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";
export type LessonKind = "main" | "variation" | "mistake";

export interface Lesson {
  id: string;
  title: string;
  kind: LessonKind;
  summary: string;
  moves: AnnotatedMove[];
  /** Whether Practice mode is offered (default: true except for mistake lines). */
  practice?: boolean;
}

export interface MiddlegamePlan {
  title: string;
  text: string;
}

export interface OpeningCourse {
  slug: string;
  name: string;
  eco: string;
  /** The side the learner plays in this course. */
  side: "white" | "black";
  level: CourseLevel;
  status: "full" | "sample";
  tagline: string;
  /** Moves that define the opening, e.g. "1.e4 c6". */
  signature: string;
  intro: string[];
  keyIdeas: string[];
  middlegamePlans: MiddlegamePlan[];
  lessons: Lesson[];
}

export function lessonIsPracticable(lesson: Lesson): boolean {
  return lesson.practice ?? lesson.kind !== "mistake";
}
