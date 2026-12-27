import { MORE_THEME_GUIDES } from "./moreThemeGuides";

export interface ThemeGuideData {
  what: string[];
  spot: string[];
  /** A puzzle from the site's own library (Lichess database, CC0), explained. */
  example: { fen: string; line: string; text: string[] };
  mistake: string;
}

/** Written guides, by theme key. Moves in `line` are checked by tests/unit/content.test.ts. */
export const THEME_GUIDES: Record<string, ThemeGuideData> = {
  fork: {
    what: [
      "A fork is one move that attacks two things at once. Your opponent gets one move in reply, so they can save one target and lose the other. Any piece can fork, including a pawn or the king.",
      "Knights are the most dangerous forkers. A knight attacks squares that a queen, rook or bishop standing there cannot attack back, so a queen caught in a knight fork can rarely fix the problem by taking the knight.",
    ],
    spot: [
      "Look for two loose pieces, or a king and one loose piece. Two targets are the raw material of every fork.",
      "For knights, check whether both targets stand on squares of the same colour. A knight always attacks squares of the opposite colour to its own, so only same-coloured targets can be forked.",
      "Start with forks that give check. A check takes away your opponent's chance to answer with a threat of their own.",
      "Ask whether the forking square is guarded. If it is, see whether you can trade off the guard first.",
    ],
    example: {
      fen: "8/pp3k1p/4pPq1/3pBn2/6Q1/2P2P2/PP4KP/8 b - - 4 33",
      line: "1... Ne3+ 2. Kg3 Nxg4",
      text: [
        "The queens face each other on the g-file and a trade looks natural. But notice where White's king and queen stand: g2 and g4, both light squares. One dark square touches both of them, e3, and the knight on f5 can reach it.",
        "1...Ne3+ checks the king and attacks the queen. Because it is check, White has no time to take on g6. The king moves, and the knight collects the queen.",
      ],
    },
    mistake:
      "Playing the fork without checking the reply. If one of your targets can move away with check, or capture something bigger, the fork is worth less than it looks. Before you play it, find your opponent's most annoying answer.",
  },
  pin: {
    what: [
      "A pinned piece stands between an attacker and something more valuable. If the piece behind it is the king, the pinned piece is not allowed to leave the line at all: that is an absolute pin. If it is a queen or rook, moving is legal but expensive: a relative pin.",
      "Only bishops, rooks and queens can pin, because the attack has to travel through one piece to reach the next.",
    ],
    spot: [
      "Look along every open line that ends at the enemy king. One piece on that line is a pin waiting to happen.",
      "Once a piece is pinned, attack it again, ideally with a pawn. It cannot run.",
      "Remember that a pinned piece is a poor defender. A square it seems to guard may really be free.",
      "If no pin exists yet, see whether a check can push the king onto the line you need.",
    ],
    example: {
      fen: "6k1/1p3pp1/7p/PB1n4/4r3/7P/5KP1/2R5 w - - 1 36",
      line: "1. Rc8+ Kh7 2. Bd3",
      text: [
        "Playing Bd3 at once attacks the rook on e4, but the rook simply moves away. White needs it stuck.",
        "So White checks first. After 1.Rc8+ the king's only square is h7, since putting the rook on e8 just loses it. Now 2.Bd3 hits the rook again, and this time the king stands behind it on the same diagonal. A rook cannot move along a diagonal, so it cannot move at all, and White wins it for a bishop.",
      ],
    },
    mistake:
      "Taking the pinned piece too soon. A pin gets stronger when you add attackers, and trading at once often lets the pressure go. First ask whether you can attack the pinned piece again with something cheaper.",
  },
  skewer: {
    what: [
      "A skewer is a pin turned around. The more valuable piece stands in front, it has to move, and the piece behind it falls.",
      "The front piece is often the king. A check along a line cannot be ignored, so whatever stands behind the king is lost unless something can defend it. Skewers appear most often in endgames, when lines are open and kings walk into the middle.",
    ],
    spot: [
      "Look for a king and an unprotected piece on the same rank, file or diagonal.",
      "Check the back rank. A king pushed to the edge often has a rook standing behind it.",
      "If they are not lined up yet, look for a check that drives the king onto the line.",
      "Make sure your checking piece is safe from the king.",
    ],
    example: {
      fen: "1r4k1/1p3pp1/p2p1q1p/2p5/4Q1P1/3BP2P/PP6/6K1 w - - 3 29",
      line: "1. Qh7+ Kf8 2. Qh8+ Ke7 3. Qxb8",
      text: [
        "Black's rook on b8 has no defender, and the king shares the back rank with it. White's queen needs to reach the far end of that rank.",
        "1.Qh7+ is safe because the bishop on d3 covers h7. The king has to go to f8. Then 2.Qh8+ looks right along the back rank. Black's queen cannot take on h8, because its own pawn on g7 is in the way. The king steps up to e7 and the rook behind it is lost.",
      ],
    },
    mistake:
      "Giving the check from the wrong side. A skewer only works if the king's move opens the line to the piece behind it. Picture the king gone and ask what your piece is now attacking.",
  },
  discoveredAttack: {
    what: [
      "In a discovered attack, one piece moves and opens a line for the piece behind it. You make two threats with one move: whatever the moving piece does, and whatever the uncovered piece now attacks.",
      "The moving piece gets a kind of free turn. If it gives check or captures something, your opponent has to deal with that first, and the second threat goes through.",
    ],
    spot: [
      "Look for your own bishop, rook or queen aimed at a target with one of your own pieces in between.",
      "List every forcing move that middle piece has: checks first, then captures.",
      "Pawns count. A pawn capture can open a diagonal and give check at the same time.",
      "Do the same check for your opponent. If their piece is lined up with your queen, move before the line opens.",
    ],
    example: {
      fen: "8/6b1/p6p/1p1kp3/5P2/P3K3/PB5P/8 b - - 4 41",
      line: "1... exf4+ 2. Kxf4 Bxb2",
      text: [
        "The two bishops stare at each other along the long diagonal, with only Black's pawn on e5 between them. Neither bishop is defended.",
        "1...exf4+ does two jobs. The pawn captures and checks the king on e3, and by leaving e5 it opens the diagonal. White would love to play Bxg7, but the check has to be answered first. After 2.Kxf4 Black takes the bishop on b2.",
      ],
    },
    mistake:
      "Moving the front piece to a quiet square. If the move that opens the line does not check, capture or threaten something, your opponent has a free move to save the target.",
  },
  doubleCheck: {
    what: [
      "A double check happens when a discovered check also gives check with the moving piece. The king is attacked twice at once.",
      "That leaves only one kind of answer. You cannot capture two pieces with one move or block two lines, so the king itself must move. If it has no safe square, it is mate, even when both checking pieces could be captured.",
    ],
    spot: [
      "Find a line from your rook, bishop or queen to the king with your own piece in the way.",
      "Ask whether that piece can move away and give check too.",
      "Count the king's escape squares before anything else. They are the only replies you need to calculate.",
      "Don't reject a move just because the checking piece can be taken. In a double check, only the king may take it.",
    ],
    example: {
      fen: "r6k/1p1R2r1/5p1P/2b3p1/6P1/pP3P2/P7/q1BK3R w - - 0 28",
      line: "1. hxg7+ Kg8 2. Rh8#",
      text: [
        "White is badly behind in material, so only something forcing will do. The pawn on h6 blocks White's own rook on h1.",
        "1.hxg7+ takes a rook, checks with the pawn, and opens the h-file for a second check. The king cannot take on g7 because the rook on d7 protects the pawn along the seventh rank. It must go to g8.",
        "Then 2.Rh8 is mate. The pawn on g7 guards h8, and the rook on d7 covers f7.",
      ],
    },
    mistake:
      "Spending time on replies that aren't legal. After a double check, blocks and captures by other pieces don't exist. Look only at king moves and you can calculate much deeper.",
  },
  hangingPiece: {
    what: [
      "A hanging piece is one that can be taken for free. It has no defender, or its defender is not really able to help.",
      "This is the least glamorous theme and probably the most useful one. Beginner games are full of pieces left where they can simply be captured, and seeing them first is worth more than knowing any opening.",
    ],
    spot: [
      "After every opponent move, ask two questions: what did that piece stop defending, and is it safe where it landed?",
      "Check whether defenders are blocked. A rook does not defend through its own pawn.",
      "Look at long diagonals. Bishops and queens capture from far away, and those captures are easy to overlook.",
      "Compare captures. If two things are hanging, prefer the one that comes with check.",
    ],
    example: {
      fen: "2r3k1/5ppp/Q1p5/2r2p2/4q3/1P2P1P1/P4P1P/2R3K1 w - - 0 26",
      line: "1. Qxc8+ Qe8 2. Qxe8#",
      text: [
        "Black's rooks on c5 and c8 seem to protect each other along the c-file. They don't: the pawn on c6 stands between them.",
        "So the rook on c8 is hanging to the queen on a6, along the diagonal through b7. 1.Qxc8+ wins it with check. The king has no room behind its pawns, and blocking with the queen only delays mate by a move.",
      ],
    },
    mistake:
      "Seeing two pieces on the same file and assuming they defend each other. Trace the line square by square. One pawn in the way changes everything.",
  },
  trappedPiece: {
    what: [
      "A piece is trapped when it is attacked and every square it could go to is worse. You don't need a clever combination, just a count of its escape squares.",
      "Knights near the edge, bishops shut in by pawns and queens that went hunting for pawns are the usual victims.",
    ],
    spot: [
      "When an enemy piece is deep in your half of the board, list all its moves. If there are only one or two safe squares, look for a way to cover them.",
      "Attack a trapped piece with the cheapest thing you have, usually a pawn.",
      "Take away the exits first and attack second. If you attack at once, the piece runs through the open door.",
      "Before you send your own piece forward, check that it has a way back.",
    ],
    example: {
      fen: "r5k1/6pp/1ppB1p2/3n4/8/P4P2/1KP2P1P/3R4 w - - 0 25",
      line: "1. c4 Kf7 2. cxd5",
      text: [
        "The knight on d5 looks strong in the centre, but count its squares. White's bishop on d6 covers b4, c7, e7 and f4. The king covers c3 and the f2 pawn covers e3. Black's own pawns stand on b6 and f6.",
        "That is all eight squares. So 1.c4 attacks the knight with a pawn and it has nowhere to go. Black can only take a pawn for it.",
      ],
    },
    mistake:
      "Attacking with a big piece out of habit. If a rook or queen attacks the trapped piece, your opponent can simply defend it. If a pawn attacks it, defending doesn't help.",
  },
  backRankMate: {
    what: [
      "After castling, the pawns in front of the king keep it safe from the front. They also shut it in. If a rook or queen reaches the back rank with check and nothing can block or capture, it is mate.",
      "The threat matters even when mate is not there yet. A rook that has to stay at home to guard the back rank cannot do anything else, and that makes it easy to overload.",
    ],
    spot: [
      "Look for a castled king with all three pawns unmoved in front of it.",
      "Count the defenders of the back rank, then count your pieces that can reach it.",
      "See who can block the check. A piece that can only step in and be taken does not save the king.",
      "Check your own back rank too. If your opponent's rooks are active, a move like h3 gives your king a way out.",
    ],
    example: {
      fen: "6k1/1p3ppp/2p5/1p2r3/3P4/1P3q1P/1P5K/R7 w - - 0 26",
      line: "1. Ra8+ Re8 2. Rxe8#",
      text: [
        "White has a rook against a queen and a rook. Counting material, the game is over. But Black's king sits behind pawns on f7, g7 and h7, and nothing guards the back rank.",
        "1.Ra8+ goes straight there. Black's only move is to put the rook in the way on e8, where White takes it with mate. Being a queen ahead did not help, because the queen could not get back.",
      ],
    },
    mistake:
      "Feeling safe because you are winning. Many back-rank mates happen to the player with more material. When you are ahead, spend one move on an escape square for your king.",
  },
  smotheredMate: {
    what: [
      "In a smothered mate a knight checks a king that is completely boxed in by its own pieces. Nothing can block a knight's check, so if the knight can't be captured the game is over.",
      "The best-known version uses a queen sacrifice on g8 to force a rook into the last free square. It is one of the few long combinations worth learning by heart, because it comes up again and again in the same shape.",
    ],
    spot: [
      "Look for a king in the corner with its own pawns on g7 and h7.",
      "You need a queen on the diagonal that leads to g8, and a knight that can reach f7.",
      "Check that the queen on g8 will be protected by your knight on h6. Then the king cannot take it.",
      "Make sure no enemy piece can capture on f7 at the end.",
    ],
    example: {
      fen: "r4rk1/pp3Npp/2p1Q3/3n4/8/7P/PPq3PK/8 w - - 2 26",
      line: "1. Nh6+ Kh8 2. Qg8+ Rxg8 3. Nf7#",
      text: [
        "When the knight leaves f7 it opens the queen's diagonal to g8, so 1.Nh6+ is a double check and the king has to move. The only square is h8.",
        "Now comes the famous move, 2.Qg8+. The knight on h6 protects the queen, so the king cannot take it. The rook must. That fills the king's last free square.",
        "3.Nf7 is mate. The rook on g8 and the pawns on g7 and h7 leave the king nowhere to go, and nothing can take the knight.",
      ],
    },
    mistake:
      "Playing Qg8+ when a knight can take back. If a knight captures on g8 instead of the rook, the rook may still be able to take your knight on f7. Always check which piece will be forced to capture.",
  },
  deflection: {
    what: [
      "Deflection means pulling a defender away from its job. You offer it something it has to take, or give a check it has to answer, and the thing it was guarding is left alone.",
      "It works best against overloaded pieces, the ones guarding two things at once. They can do either job, but not both on the same move.",
    ],
    spot: [
      "Find the target you would win if one defender disappeared. Then look for a way to make it disappear.",
      "Ask of each enemy piece: what happens if this one moves? The piece with the worst answer is the one to deflect.",
      "Use checks and captures. A quiet move gives the defender a choice.",
      "Compare what you give with what you get. The sacrifice only has to be smaller than the prize.",
    ],
    example: {
      fen: "3r4/3r3p/1p4pk/2p2pN1/1nP4P/4P1P1/5P2/R2R2K1 w - - 3 36",
      line: "1. Nf7+ Rxf7 2. Rxd8",
      text: [
        "Black's rooks protect each other on the d-file, so White cannot just take one. But the rook on d7 also has to watch f7.",
        "1.Nf7+ checks the king and attacks the rook on d8. If the king moves, the knight takes on d8. If the d7 rook takes the knight, it leaves the d-file, and 2.Rxd8 wins a rook for the knight.",
      ],
    },
    mistake:
      "Giving something up before checking that the defender must accept. If it can decline and keep doing its job, you have only lost material. Look at the refusal before you look at the capture.",
  },
  attraction: {
    what: [
      "Attraction is the opposite of deflection. Instead of pushing a piece away from a good square, you drag it onto a bad one. The piece is usually the king.",
      "Most famous queen sacrifices are attractions. The queen is given on a square where the king has to take her, and once the king stands there a simple check ends the game.",
    ],
    spot: [
      "Look for a check that would be mate if only the king stood one square over.",
      "Then look for a sacrifice on that square.",
      "Check that the king really has to take. If it can step away, calculate that too.",
      "The follow-up should be a check. If you have given up a queen, you can't afford a quiet move unless it threatens mate.",
    ],
    example: {
      fen: "5rk1/2R2ppp/4p3/8/1Qp4P/6P1/2r1qP2/3R2K1 w - - 4 32",
      line: "1. Qxf8+ Kxf8 2. Rd8#",
      text: [
        "White's rook would like to give mate on d8, but the black rook on f8 guards the back rank.",
        "So the queen takes it: 1.Qxf8+. The king has to recapture, and now it stands on f8 with no defender beside it. After 2.Rd8+ the rook on c7 covers e7, the king's only way out, and it is mate.",
        "The queen removed a defender and pulled the king closer in one move.",
      ],
    },
    mistake:
      "Falling in love with the sacrifice. Work backwards instead. Find the final mate first, then ask how to get the king there. If you can't name the last move, don't give the queen.",
  },
  pawnEndgame: {
    what: [
      "When only kings and pawns are left, the king becomes the strongest piece on the board. A single tempo often decides between a win and a draw, so these positions reward counting more than intuition.",
      "Three ideas cover most of them: bring your king forward, take the opposition, and count pawn races move by move.",
    ],
    spot: [
      "If both sides have a running pawn, count. Write down how many moves each needs to promote and who moves first.",
      "Before you push a pawn, ask whether your king could take a better square first. King moves are often stronger.",
      "Look for shielding moves, where your king blocks the enemy king and protects your pawn at the same time.",
      "Check whether one side promotes with check. That can turn a lost race around.",
    ],
    example: {
      fen: "8/8/8/2k5/3pK3/8/6P1/8 b - - 1 74",
      line: "1... Kc4 2. g4 d3",
      text: [
        "White's king attacks the d-pawn. Pushing it at once with 1...d3 just loses it to Kxd3.",
        "1...Kc4 protects the pawn and prepares to walk beside it. White has nothing better than to run with the g-pawn, so 2.g4 d3 and now count: Black needs two more moves to make a queen, White needs four. If the white king tries to stop the pawn with 3.Ke3, Black plays 3...Kc3 and escorts it home.",
      ],
    },
    mistake:
      "Pushing the pawn first because it feels faster. The pawn can't go backwards, but the king can always improve. Unless you have counted a clear win in the race, try the king move first.",
  },
  ...MORE_THEME_GUIDES,
};
