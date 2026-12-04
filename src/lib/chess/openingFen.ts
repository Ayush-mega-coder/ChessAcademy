import type { OpeningCourse } from "@/data/openings/types";
import { START_FEN, validateLine } from "./moves";

export function signatureMoves(signature: string): string[] {
  return signature.replace(/\d+\.(\.\.)?/g, " ").trim().split(/\s+/);
}

/** Position after the opening's defining moves. */
export function signatureFen(opening: Pick<OpeningCourse, "signature">): string {
  return validateLine(START_FEN, signatureMoves(opening.signature)).finalFen;
}
