import type { Difficulty } from "./puzzles";

/**
 * Endgame drills: the user plays the side to move against full-strength Stockfish.
 *  - mate:     deliver checkmate (within `moveLimit` of your moves, if set)
 *  - promote:  make a new queen that can't be captured straight away
 *  - bareKing: win all the opponent's material except the king (then the mate is routine)
 *  - draw:     reach a draw, or survive `holdMoves` of your moves without losing
 */
export type EndgameGoal = "mate" | "promote" | "bareKing" | "draw";

export interface EndgameDrill {
  id: string;
  title: string;
  category: "Basic checkmates" | "King and pawn" | "Rook endgames" | "Queen endgames";
  difficulty: Difficulty;
  fen: string;
  goal: EndgameGoal;
  moveLimit?: number;
  holdMoves?: number;
  /** One-line task shown above the board. */
  task: string;
  /** What to learn, shown before playing. */
  lesson: string[];
  /** Short tips revealed one at a time. */
  tips: string[];
}

export const ENDGAMES: EndgameDrill[] = [
  {
    id: "queen-mate",
    title: "Queen and king vs king",
    category: "Basic checkmates",
    difficulty: "Beginner",
    fen: "8/8/8/4k3/8/8/8/3QK3 w - - 0 1",
    goal: "mate",
    moveLimit: 15,
    task: "Checkmate the lone king within 15 moves.",
    lesson: [
      "The queen alone can't mate. Use it to shrink the king's box, then bring your own king up to help.",
      "Keep a knight's-move distance between your queen and the enemy king to restrict it without giving check.",
      "Watch out for stalemate: when the king has very few squares, make sure it always has a move until you deliver mate.",
    ],
    tips: [
      "Put your queen a knight's jump away from the black king to cut it off.",
      "Once the king is on the edge, stop moving the queen and walk your king over.",
      "Mate on the edge: your king guards the escape squares, the queen gives the check.",
    ],
  },
  {
    id: "two-rooks-mate",
    title: "The rook ladder",
    category: "Basic checkmates",
    difficulty: "Beginner",
    fen: "8/8/3k4/8/8/8/8/R3K2R w - - 0 1",
    goal: "mate",
    moveLimit: 12,
    task: "Mate with two rooks within 12 moves — no king needed.",
    lesson: [
      "Two rooks mate on their own: one rook cuts off a rank, the other gives check on the next rank, and they leapfrog towards the edge.",
      "If the king attacks a rook, move that rook far away along the same rank — to the other side of the board.",
    ],
    tips: ["Cut the king off with one rook on a rank.", "Check with the other rook on the next rank up.", "If a rook is attacked, slide it to the far side and keep laddering."],
  },
  {
    id: "rook-mate",
    title: "Rook and king vs king",
    category: "Basic checkmates",
    difficulty: "Intermediate",
    fen: "8/8/8/4k3/8/8/8/R3K3 w - - 0 1",
    goal: "mate",
    moveLimit: 30,
    task: "Checkmate with king and rook within 30 moves.",
    lesson: [
      "Use the rook to build a box around the enemy king and make the box smaller step by step.",
      "Bring your king up to protect the rook and take away squares. When the kings stand in opposition, a rook check on the edge is mate.",
      "Need a waiting move? Shuffle the rook along its line while keeping the box closed.",
    ],
    tips: ["Cut the king off with the rook on a file or rank.", "Walk your king towards the enemy king.", "When the kings face each other, check on the edge."],
  },
  {
    id: "two-bishops-mate",
    title: "Two bishops vs king",
    category: "Basic checkmates",
    difficulty: "Advanced",
    fen: "8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1",
    goal: "mate",
    moveLimit: 35,
    task: "Mate with two bishops within 35 moves.",
    lesson: [
      "Side by side, the two bishops form a wall the king can't cross. Push the king to a corner with that wall, using your king to take the remaining squares.",
      "Mate only happens in a corner, so drive the king there patiently.",
    ],
    tips: ["Place the bishops next to each other in the centre.", "Bring your king close.", "Push towards the nearest corner — the mate comes with a bishop check on the long diagonal."],
  },
  {
    id: "square-rule",
    title: "The rule of the square",
    category: "King and pawn",
    difficulty: "Beginner",
    fen: "8/8/8/8/k7/8/6P1/7K w - - 0 1",
    goal: "promote",
    task: "Promote the pawn to a queen the king can't capture.",
    lesson: [
      "Draw a square from the pawn to its promotion rank. If the enemy king can't step into that square, it can never catch the pawn.",
      "The pawn's first move can go two squares — so count the square from where the pawn lands.",
    ],
    tips: ["The black king is outside the square of a pawn on g4.", "Just run: g4, g5, g6…"],
  },
  {
    id: "king-in-front",
    title: "King in front of the pawn",
    category: "King and pawn",
    difficulty: "Intermediate",
    fen: "4k3/8/4K3/4P3/8/8/8/8 w - - 0 1",
    goal: "promote",
    task: "Win by promoting the e-pawn safely.",
    lesson: [
      "With your king on the sixth rank in front of the pawn, the position is always won (except for a rook's pawn).",
      "Use the opposition: put your king directly facing the enemy king with one square between, so it has to give way.",
      "Push the pawn only when your king already controls the squares in front of it.",
    ],
    tips: ["Step your king to the side, e.g. Kf6 or Kd6.", "Push the pawn with check when the king can't block it.", "Keep your king next to the pawn so it can't be captured."],
  },
  {
    id: "catch-the-pawn",
    title: "Catch the pawn",
    category: "King and pawn",
    difficulty: "Beginner",
    fen: "8/8/8/2k5/8/8/6P1/K7 b - - 0 1",
    goal: "draw",
    holdMoves: 12,
    task: "You are Black. Stop the white pawn.",
    lesson: [
      "Defending is the rule of the square in reverse: step into the pawn's square and you will catch it.",
      "Head diagonally — a diagonal king move gets closer on both the file and the rank.",
    ],
    tips: ["Move towards the pawn diagonally: Kd4 or Kd5.", "Stay inside the square after every pawn move.", "Capture the pawn — king vs king is a draw."],
  },
  {
    id: "corner-draw",
    title: "The rook-pawn fortress",
    category: "King and pawn",
    difficulty: "Beginner",
    fen: "7k/8/6K1/7P/8/8/8/8 b - - 0 1",
    goal: "draw",
    holdMoves: 10,
    task: "You are Black. Hold the draw for 10 moves.",
    lesson: [
      "A rook's pawn (a- or h-pawn) can't win against a king in the corner: the defending king just shuffles between h8 and g8.",
      "The attacker's only hope is that you walk out of the corner. Don't!",
    ],
    tips: ["Shuffle between g8 and h8.", "Never leave the corner."],
  },
  {
    id: "lucena",
    title: "Lucena position: build a bridge",
    category: "Rook endgames",
    difficulty: "Advanced",
    fen: "1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1",
    goal: "promote",
    task: "Promote the b-pawn and keep your new queen.",
    lesson: [
      "The Lucena position is the most important winning position in rook endgames.",
      "First cut the defending king off with a rook check. Then move your rook to the fourth rank to 'build a bridge': it will block the rook checks when your king steps out.",
    ],
    tips: ["Start with a check on the d-file: Rd1+.", "Bring your rook to the 4th rank: Rd4.", "Walk your king out; when the checks come, block with the rook."],
  },
  {
    id: "philidor",
    title: "Philidor position: the third-rank defence",
    category: "Rook endgames",
    difficulty: "Intermediate",
    fen: "3k4/7R/r7/3PK3/8/8/8/8 b - - 0 1",
    goal: "draw",
    holdMoves: 15,
    task: "You are Black. Hold the draw for 15 moves.",
    lesson: [
      "Keep your rook on the 6th rank (your 3rd rank) so the white king can't come forward.",
      "When the pawn advances to the 6th, the king loses its shelter: swing your rook to the back rank and check from behind.",
    ],
    tips: ["Keep the rook on the 6th rank for now.", "If the pawn moves to d6, play your rook to the first rank.", "Then check the white king from behind — it can't hide."],
  },
  {
    id: "queen-vs-pawn",
    title: "Queen vs pawn on the 7th",
    category: "Queen endgames",
    difficulty: "Intermediate",
    fen: "K7/8/8/8/8/8/3pk3/7Q w - - 0 1",
    goal: "bareKing",
    moveLimit: 30,
    task: "Win the black pawn within 30 moves.",
    lesson: [
      "Against a centre or knight pawn, the queen wins with a simple method: give checks (or pins) until the king has to step in front of its own pawn.",
      "Each time the king blocks the pawn, you have a free move to bring your king one step closer. Repeat until your king helps win the pawn.",
    ],
    tips: ["Check from a distance, getting closer each time.", "When the king stands on d1 in front of the pawn, walk your king.", "Keep the queen guarding d1 so the pawn can't promote."],
  },
];

export function getEndgame(id: string): EndgameDrill | undefined {
  return ENDGAMES.find((e) => e.id === id);
}

export const ENDGAME_CATEGORIES = Array.from(new Set(ENDGAMES.map((e) => e.category)));
