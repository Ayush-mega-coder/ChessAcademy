export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export interface Puzzle {
  id: string;
  title: string;
  /** Starting position. The side to move is the solver. */
  fen: string;
  /**
   * Solution line: solver move, opponent reply, solver move, …
   * Each entry is SAN ("Qxf7#") or UCI ("h5f7", "b7b8q"). Always ends with a solver move.
   */
  solution: string[];
  rating: number;
  difficulty: Difficulty;
  themes: string[];
  /** Short prompt shown before solving. */
  goal: string;
  /** Explanation shown after solving (or revealing) the puzzle. */
  explanation: string;
  /** Theme keys (lib/puzzles/themes). Derived from `themes` when absent. */
  themeKeys?: string[];
  /** The opponent's previous move, highlighted on the board. */
  lastMove?: { from: string; to: string };
  /** Where the puzzle comes from (e.g. Lichess). */
  sourceUrl?: string;
}

export const PUZZLES: Puzzle[] = [
  {
    id: "p001",
    title: "The Open Back Rank",
    fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
    solution: ["Rd8#"],
    rating: 600,
    difficulty: "Beginner",
    themes: ["Mate in 1", "Back rank"],
    goal: "White to move and mate in one.",
    explanation:
      "Black's own pawns on f7, g7 and h7 trap the king on the back rank. Rd8 gives check along the eighth rank and the king has no escape square — a textbook back-rank mate. Always give your king 'luft' (an escape square) once the middlegame begins.",
  },
  {
    id: "p002",
    title: "Scholar's Punishment",
    fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
    solution: ["h5f7"],
    rating: 650,
    difficulty: "Beginner",
    themes: ["Mate in 1", "Opening trap"],
    goal: "White to move and mate in one.",
    explanation:
      "f7 is defended only by the king. Queen and bishop both aim at it, so Qxf7 is checkmate: the queen is protected by the c4 bishop and every flight square is covered. Black should have defended with ...g6 or ...Qe7 instead of 3...Nf6??.",
  },
  {
    id: "p003",
    title: "Queen and King Team-Up",
    fen: "k7/8/1K6/8/8/8/7Q/8 w - - 0 1",
    solution: ["Qh8#"],
    rating: 700,
    difficulty: "Beginner",
    themes: ["Mate in 1", "Endgame"],
    goal: "White to move and mate in one.",
    explanation:
      "The white king controls a7 and b7, so the queen only needs to check along the eighth rank. Qh8 (or any safe check on the back rank) covers b8 — checkmate. Notice how the king does half the work.",
  },
  {
    id: "p004",
    title: "Arabian Night",
    fen: "7k/1R6/5N2/8/8/8/8/6K1 w - - 0 1",
    solution: ["Rh7#"],
    rating: 750,
    difficulty: "Beginner",
    themes: ["Mate in 1", "Arabian mate"],
    goal: "White to move and mate in one.",
    explanation:
      "The Arabian mate: the knight on f6 protects h7 and covers g8, while the rook on h7 checks the cornered king and controls g7. One of the oldest mating patterns in chess literature.",
  },
  {
    id: "p005",
    title: "Royal Fork on the Diagonals",
    fen: "r5k1/6pp/8/8/8/8/5PPP/3Q2K1 w - - 0 1",
    solution: ["Qd5+", "Kh8", "Qxa8+"],
    rating: 800,
    difficulty: "Beginner",
    themes: ["Fork", "Double attack"],
    goal: "White to move and win material.",
    explanation:
      "Qd5+ attacks the king along the a2–g8 diagonal and the a8 rook along the long diagonal at the same time. After the king steps away, Qxa8+ collects the rook. Look for queen moves that create two threats at once.",
  },
  {
    id: "p006",
    title: "Pin and Win",
    fen: "4k3/8/8/4q3/8/8/5K2/7R w - - 0 1",
    solution: ["Re1", "Qxe1+", "Kxe1"],
    rating: 850,
    difficulty: "Beginner",
    themes: ["Pin", "Winning material"],
    goal: "White to move and win the queen.",
    explanation:
      "Re1 pins the queen to the black king — it can no longer leave the e-file. The best Black can do is Qxe1+, but the rook is protected by the king. Trading a rook for a queen is a winning endgame.",
  },
  {
    id: "p007",
    title: "Fool's Revenge",
    fen: "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2",
    solution: ["Qh4#"],
    rating: 600,
    difficulty: "Beginner",
    themes: ["Mate in 1", "Opening trap"],
    goal: "Black to move and mate in one.",
    explanation:
      "The fastest checkmate in chess. White weakened the e1–h4 diagonal with f3 and g4, and nothing can block or capture the queen on h4. A lesson in why you shouldn't loosen the pawns in front of your king.",
  },
  {
    id: "p008",
    title: "Back Rank, Reversed",
    fen: "3r2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1",
    solution: ["Rd1#"],
    rating: 650,
    difficulty: "Beginner",
    themes: ["Mate in 1", "Back rank"],
    goal: "Black to move and mate in one.",
    explanation:
      "The same pattern seen from Black's side: White's king is boxed in by its own pawns, so Rd1 is mate. Recognising patterns from both colours makes them stick.",
  },
  {
    id: "p009",
    title: "Discovered Check",
    fen: "4k3/1q3ppp/8/8/4B3/8/5PPP/4R1K1 w - - 0 1",
    solution: ["Bxb7+"],
    rating: 950,
    difficulty: "Intermediate",
    themes: ["Discovered attack", "Winning material"],
    goal: "White to move and win the queen.",
    explanation:
      "The bishop is blocking the e1 rook's line to the black king. Moving it uncovers check — and the bishop uses that free move to capture the queen on b7. Black must deal with the check, so the queen is simply lost.",
  },
  {
    id: "p010",
    title: "Knight Fork in the Corner",
    fen: "r3k2r/ppp2ppp/8/3N4/8/8/PPP2PPP/4K2R w Kk - 0 1",
    solution: ["Nxc7+", "Kd8", "Nxa8"],
    rating: 1050,
    difficulty: "Intermediate",
    themes: ["Fork", "Knight"],
    goal: "White to move and win material.",
    explanation:
      "Nxc7+ grabs a pawn with check and forks the king on e8 and the rook on a8. Knights are the best forking pieces because their attacks can't be blocked — always check squares a knight's jump from the enemy king.",
  },
  {
    id: "p011",
    title: "Greek Gift Finish",
    fen: "r1b2rk1/ppp2ppp/8/7Q/8/3B4/PPP2PPP/R3K2R w KQ - 0 1",
    solution: ["Qxh7#"],
    rating: 900,
    difficulty: "Intermediate",
    themes: ["Mate in 1", "Battery"],
    goal: "White to move and mate in one.",
    explanation:
      "The bishop on d3 and queen on h5 form a battery against h7. Qxh7 is checkmate because the queen is protected by the bishop, f8 is blocked by Black's own rook, and h8 is covered by the queen.",
  },
  {
    id: "p012",
    title: "Back-Rank Sacrifice",
    fen: "r3r1k1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1",
    solution: ["Qxe8+", "Rxe8", "Rxe8#"],
    rating: 1250,
    difficulty: "Intermediate",
    themes: ["Mate in 2", "Back rank", "Sacrifice"],
    goal: "White to move and mate in two.",
    explanation:
      "The e8 rook is the only defender of Black's back rank. Qxe8+ deflects it — Black must recapture — and the white rook follows with Rxe8#. Count attackers and defenders on key squares: two attackers beat one defender.",
  },
  {
    id: "p013",
    title: "Queen Fork, Black to Play",
    fen: "3q2k1/5ppp/8/8/8/8/6PP/R5K1 b - - 0 1",
    solution: ["Qd4+", "Kh1", "Qxa1#"],
    rating: 1100,
    difficulty: "Intermediate",
    themes: ["Fork", "Mate in 2", "Back rank"],
    goal: "Black to move and win.",
    explanation:
      "Qd4+ checks the king along the g1–a7 diagonal and attacks the a1 rook on the fourth rank. After Kh1 the queen takes on a1 with check — and since White's king is stuck behind its own pawns, it is even checkmate.",
  },
  {
    id: "p014",
    title: "Legal's Mate",
    fen: "rn1qkbnr/ppp2p1p/3p2p1/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 6",
    solution: ["Bxf7+", "Ke7", "Nd5#"],
    rating: 1350,
    difficulty: "Intermediate",
    themes: ["Mate in 2", "Sacrifice", "Opening trap"],
    goal: "White to move and mate in two.",
    explanation:
      "Black grabbed the queen, but White's minor pieces deliver mate. Bxf7+ forces Ke7 (the bishop is protected by the e5 knight), then Nd5# — the king is surrounded by its own pieces and every flight square is covered. Development beats material.",
  },
  {
    id: "p015",
    title: "Philidor's Legacy",
    fen: "r4r1k/6pp/7N/3Q4/8/8/5PPP/6K1 w - - 0 1",
    solution: ["Qg8+", "Rxg8", "Nf7#"],
    rating: 1500,
    difficulty: "Advanced",
    themes: ["Mate in 2", "Smothered mate", "Sacrifice"],
    goal: "White to move and mate in two.",
    explanation:
      "Qg8+! cannot be taken by the king because the knight on h6 guards g8, so the rook must capture. Now the king is completely smothered by its own pieces and Nf7# finishes. The queen sacrifice exists only to block the king's last escape square.",
  },
  {
    id: "p016",
    title: "Anastasia's Mate",
    fen: "r2q1r1k/ppp1Nppp/8/7Q/8/3R4/PPP2PPP/6K1 w - - 0 1",
    solution: ["Qxh7+", "Kxh7", "Rh3#"],
    rating: 1600,
    difficulty: "Advanced",
    themes: ["Mate in 2", "Anastasia's mate", "Sacrifice"],
    goal: "White to move and mate in two.",
    explanation:
      "The knight on e7 controls g6 and g8. Qxh7+! drags the king to h7, and the rook swings over with Rh3#. The king is trapped between the edge of the board, its own g7 pawn and the knight — the classic Anastasia's mate.",
  },
  {
    id: "p017",
    title: "Boden's Bishops",
    fen: "2kr3r/pp1nqppp/2n5/8/5B2/5Q2/PPP1BPPP/6K1 w - - 0 1",
    solution: ["Qxc6+", "bxc6", "Ba6#"],
    rating: 1750,
    difficulty: "Advanced",
    themes: ["Mate in 2", "Boden's mate", "Sacrifice"],
    goal: "White to move and mate in two.",
    explanation:
      "After Qxc6+! bxc6 the b-file and the a6–c8 diagonal open up. Ba6# is Boden's mate: two bishops on crossing diagonals (f4–b8 and a6–c8) cover every square around the castled king, and the d7 knight and d8 rook block the rest.",
  },
  {
    id: "p018",
    title: "Blackburne Shilling Trap",
    fen: "r1b1kbnr/pppp1Npp/8/6q1/2BnP3/8/PPPP1PPP/RNBQK2R b KQkq - 0 5",
    solution: ["Qxg2", "Rf1", "Qxe4+", "Be2", "Nf3#"],
    rating: 1850,
    difficulty: "Advanced",
    themes: ["Mate in 3", "Opening trap", "Smothered mate"],
    goal: "Black to move and mate in three.",
    explanation:
      "White's knight went greedy on f7. Qxg2 attacks the h1 rook, forcing Rf1. Then Qxe4+ forces Be2 to block, and Nf3# is a smothered mate: the e2 bishop and f1 rook box in their own king, and the knight's check cannot be blocked.",
  },
  {
    id: "p019",
    title: "Promotion Breakthrough",
    fen: "6k1/1P3ppp/8/8/8/8/5PPP/6K1 w - - 0 1",
    solution: ["b7b8q"],
    rating: 700,
    difficulty: "Beginner",
    themes: ["Mate in 1", "Promotion", "Back rank"],
    goal: "White to move and mate in one.",
    explanation:
      "Promoting on b8 creates a new queen that checks along the open eighth rank. With f7, g7 and h7 still in place the king cannot move — checkmate. (Promoting to a rook mates too!)",
  },
];

export const PUZZLE_THEMES = Array.from(new Set(PUZZLES.flatMap((p) => p.themes))).sort();

export function getPuzzle(id: string): Puzzle | undefined {
  return PUZZLES.find((p) => p.id === id);
}
