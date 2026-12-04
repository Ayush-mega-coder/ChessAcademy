export interface AnnotatedMove {
  san: string;
  comment?: string;
}

/**
 * Parses a PGN-like annotated line:
 *   "1. e4 {Controls the centre.} c6 2. d4 d5 {The Caro-Kann tabiya.}"
 * Move numbers are ignored; a {comment} attaches to the move before it.
 */
export function parseAnnotatedLine(text: string): AnnotatedMove[] {
  const moves: AnnotatedMove[] = [];
  const re = /\{([^}]*)\}|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m[1] !== undefined) {
      const comment = m[1].trim().replace(/\s+/g, " ");
      const last = moves.at(-1);
      if (!last) throw new Error(`Comment before first move: "${comment}"`);
      last.comment = last.comment ? `${last.comment} ${comment}` : comment;
      continue;
    }
    const token = m[2];
    if (/^\d+\.(\.\.)?$/.test(token)) continue; // "1." or "1..."
    const san = token.replace(/^\d+\.(\.\.)?/, ""); // "1.e4" → "e4"
    if (san) moves.push({ san });
  }
  return moves;
}
