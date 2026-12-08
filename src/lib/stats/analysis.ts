/** Validates the game sent to /api/analysis; null when it isn't one. */
export function cleanAnalysis(raw: unknown): { startFen: string; moves: string[] } | null {
  if (!raw || typeof raw !== "object") return null;
  const { startFen, moves } = raw as { startFen?: unknown; moves?: unknown };
  if (typeof startFen !== "string" || !startFen || startFen.length > 100) return null;
  if (!Array.isArray(moves) || !moves.length || moves.length > 2000) return null;
  if (!moves.every((m) => typeof m === "string" && m.length > 0 && m.length <= 10)) return null;
  return { startFen, moves };
}
