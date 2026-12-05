/**
 * Tactical themes used by the Tactics Academy. Keys match the Lichess puzzle
 * database tags, so library puzzles can be grouped without translation.
 */

export type ThemeGroup = "Core tactics" | "Tactical ideas" | "Checkmate patterns" | "Attack & pawns" | "Endgame technique" | "Opening";

export interface ThemeInfo {
  key: string;
  label: string;
  group: ThemeGroup;
  description: string;
}

export const THEME_GROUPS: { group: ThemeGroup; blurb: string }[] = [
  { group: "Core tactics", blurb: "The building blocks. Most games under 1800 are decided by one of these." },
  { group: "Checkmate patterns", blurb: "Recognise the mating net before your opponent sees it coming." },
  { group: "Tactical ideas", blurb: "The tricks that set up the core tactics: removing defenders, luring pieces, quiet killers." },
  { group: "Attack & pawns", blurb: "Go after the king and turn passed pawns into queens." },
  { group: "Endgame technique", blurb: "Precise calculation when there are only a few pieces left." },
  { group: "Opening", blurb: "Punish early mistakes and weak f2/f7 squares." },
];

export const THEMES: ThemeInfo[] = [
  // Core tactics
  { key: "fork", label: "Forks", group: "Core tactics", description: "One piece attacks two or more targets at once." },
  { key: "pin", label: "Pins", group: "Core tactics", description: "A piece can't move without exposing something more valuable behind it." },
  { key: "skewer", label: "Skewers", group: "Core tactics", description: "Attack a valuable piece so it moves and exposes the piece behind it." },
  { key: "discoveredAttack", label: "Discovered attacks", group: "Core tactics", description: "Move one piece out of the way to unleash an attack from another." },
  { key: "doubleCheck", label: "Double check", group: "Core tactics", description: "Two pieces give check at once — the king must move." },
  { key: "hangingPiece", label: "Hanging pieces", group: "Core tactics", description: "Spot and win the piece your opponent left undefended." },
  { key: "trappedPiece", label: "Trapped pieces", group: "Core tactics", description: "A piece with no safe squares can be hunted down." },
  // Checkmate patterns
  { key: "mateIn1", label: "Mate in 1", group: "Checkmate patterns", description: "Find the single move that ends the game." },
  { key: "mateIn2", label: "Mate in 2", group: "Checkmate patterns", description: "A forcing two-move combination to checkmate." },
  { key: "mateIn3", label: "Mate in 3", group: "Checkmate patterns", description: "Calculate three moves deep to a forced mate." },
  { key: "backRankMate", label: "Back-rank mate", group: "Checkmate patterns", description: "The king is trapped behind its own pawns." },
  { key: "smotheredMate", label: "Smothered mate", group: "Checkmate patterns", description: "A knight mates a king boxed in by its own pieces." },
  { key: "operaMate", label: "Opera mate", group: "Checkmate patterns", description: "Rook and bishop combine on the back rank." },
  { key: "pillsburysMate", label: "Pillsbury's mate", group: "Checkmate patterns", description: "Rook and bishop mate along the g-file and long diagonal." },
  { key: "epauletteMate", label: "Epaulette mate", group: "Checkmate patterns", description: "The king's own pieces block both side squares." },
  // Tactical ideas
  { key: "sacrifice", label: "Sacrifices", group: "Tactical ideas", description: "Give material to get something bigger back." },
  { key: "deflection", label: "Deflection", group: "Tactical ideas", description: "Drag a defender away from the square it guards." },
  { key: "attraction", label: "Attraction", group: "Tactical ideas", description: "Lure a piece (often the king) onto a fatal square." },
  { key: "capturingDefender", label: "Remove the defender", group: "Tactical ideas", description: "Capture the piece that holds the position together." },
  { key: "clearance", label: "Clearance", group: "Tactical ideas", description: "Clear a square or line with tempo for another piece." },
  { key: "interference", label: "Interference", group: "Tactical ideas", description: "Block the line between two enemy pieces." },
  { key: "intermezzo", label: "In-between moves", group: "Tactical ideas", description: "Insert a stronger move before the expected recapture." },
  { key: "xRayAttack", label: "X-ray attacks", group: "Tactical ideas", description: "A piece attacks through another piece along a line." },
  { key: "quietMove", label: "Quiet moves", group: "Tactical ideas", description: "No check, no capture — but an unstoppable threat." },
  { key: "defensiveMove", label: "Defensive moves", group: "Tactical ideas", description: "Find the only move that saves the position." },
  { key: "discoveredCheck", label: "Discovered check", group: "Tactical ideas", description: "Unmask a check and win something with the moving piece." },
  // Attack & pawns
  { key: "kingsideAttack", label: "Kingside attack", group: "Attack & pawns", description: "Break open the castled king." },
  { key: "exposedKing", label: "Exposed king", group: "Attack & pawns", description: "Punish a king with no pawn cover." },
  { key: "advancedPawn", label: "Advanced pawns", group: "Attack & pawns", description: "Pawns on the 6th/7th rank create decisive threats." },
  { key: "promotion", label: "Promotion", group: "Attack & pawns", description: "Push the pawn through and make a new queen." },
  // Endgame technique
  { key: "pawnEndgame", label: "Pawn endgames", group: "Endgame technique", description: "King and pawns only — every tempo counts." },
  { key: "rookEndgame", label: "Rook endgames", group: "Endgame technique", description: "The most common endgame in real games." },
  { key: "bishopEndgame", label: "Bishop endgames", group: "Endgame technique", description: "Bishops and pawns: colour complexes matter." },
  { key: "knightEndgame", label: "Knight endgames", group: "Endgame technique", description: "Knights and pawns: tricky forks and tempo moves." },
  { key: "queenEndgame", label: "Queen endgames", group: "Endgame technique", description: "Checks everywhere — find the winning one." },
  { key: "zugzwang", label: "Zugzwang", group: "Endgame technique", description: "Every move your opponent makes worsens their position." },
  // Opening
  { key: "opening", label: "Opening tactics", group: "Opening", description: "Tactics that appear in the first 20 moves." },
  { key: "attackingF2F7", label: "f2/f7 attacks", group: "Opening", description: "Strike at the weakest square near the uncastled king." },
];

export const THEME_BY_KEY: Record<string, ThemeInfo> = Object.fromEntries(THEMES.map((t) => [t.key, t]));

/** Display labels used by the hand-written puzzles → theme keys. */
const LABEL_TO_KEY: Record<string, string> = {
  "Mate in 1": "mateIn1",
  "Mate in 2": "mateIn2",
  "Mate in 3": "mateIn3",
  "Back rank": "backRankMate",
  "Smothered mate": "smotheredMate",
  Sacrifice: "sacrifice",
  Fork: "fork",
  Pin: "pin",
  Skewer: "skewer",
  "Discovered attack": "discoveredAttack",
  "Double attack": "fork",
  Promotion: "promotion",
  "Opening trap": "opening",
  Endgame: "pawnEndgame",
  Deflection: "deflection",
};

/** Normalises a theme label or key to a known theme key (or null). */
export function themeKey(labelOrKey: string): string | null {
  if (THEME_BY_KEY[labelOrKey]) return labelOrKey;
  return LABEL_TO_KEY[labelOrKey] ?? null;
}

export function themeLabel(key: string): string {
  return THEME_BY_KEY[key]?.label ?? key;
}
