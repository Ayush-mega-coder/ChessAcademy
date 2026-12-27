import type { ThemeGuideData } from "./themeGuides";

/** Guides for the rest of the themes. Merged into THEME_GUIDES in themeGuides.ts. */
export const MORE_THEME_GUIDES: Record<string, ThemeGuideData> = {
  mateIn1: {
    what: [
      "A mate in one is a single move that ends the game. The king is in check, it has no safe square, nothing can block the check and nothing can take the checking piece.",
      "These look too easy to practise, but plenty of real games are lost because someone walked past one. The aim here is speed and certainty: you want to see the finish without having to search for it.",
    ],
    spot: [
      "Mark the squares around the king first. Which ones are already covered, or blocked by its own pieces?",
      "Then list every check you have, including the ones that look silly. The answer has to be a check.",
      "For each check, ask the three questions in order: can the king move, can something block, can something capture?",
      "Pay attention to your own king in endgames. It often covers two or three escape squares.",
    ],
    example: {
      fen: "8/8/8/R7/5kPK/p7/8/r7 b - - 3 64",
      line: "1... Rh1#",
      text: [
        "It is tempting to push the a-pawn towards promotion. Look at the white king instead. Black's king on f4 covers g3 and g5, and White's own pawn sits on g4. The only squares left are on the h-file.",
        "So a check along the h-file covers everything at once. After 1...Rh1 the king cannot step to h3 or h5, because the rook controls the whole file, and White's rook is too far away to block.",
      ],
    },
    mistake:
      "Stopping at the first check that looks strong. A check is only mate if all three escapes fail. Say them to yourself, move, block, capture, before you play it.",
  },
  mateIn2: {
    what: [
      "In a mate in two, your first move leaves the opponent without a defence, and your second move is checkmate. Usually the first move is a check, because a check limits the replies to a handful.",
      "The skill being trained is looking at the position after their answer, not the position in front of you. If you can hold that picture for one move, you can solve most of these.",
    ],
    spot: [
      "Try the checks first, then captures near the king, then quiet moves that threaten mate.",
      "After each candidate, write down every legal reply in your head. With a check there are often only one or two.",
      "Work backwards: find a mating pattern that almost works and ask what is missing. The first move often supplies it.",
      "Make sure your second move mates against every reply, not only the one you expect.",
    ],
    example: {
      fen: "8/3B1R2/8/2r2p2/5kpp/7P/6PK/8 b - - 1 48",
      line: "1... g3+ 2. Kg1 Rc1#",
      text: [
        "Black's rook would like to check on the first rank, but if it does so now the white king has room to move. The first move takes that room away.",
        "1...g3+ is safe because the h4 pawn guards g3. The king has to drop to the back rank, and the new pawn on g3 covers both f2 and h2. Now 2...Rc1 is mate. If White tries 2.Kh1 instead, the same rook move ends the game.",
      ],
    },
    mistake:
      "Finding a line that works against one reply and playing it. Your opponent will choose the other one. If there are two legal answers, you need a mate for both.",
  },
  mateIn3: {
    what: [
      "A mate in three asks you to calculate your move, their reply, your move, their reply, and your final move. That sounds like a lot, but most of these lines are narrow: each check leaves only one or two answers.",
      "Longer mates are normally built from short ones you know. Two moves drive the king into place and the last is a familiar pattern.",
    ],
    spot: [
      "Start with moves that leave the fewest replies. A forced line of three moves is easier than a free choice of two.",
      "Ask where you want the king to be, then look for the check that sends it there.",
      "Count blocks too. A defender that can only put a piece in the way delays the mate by one move.",
      "When you reach the end, go back and check the first reply again for something you skipped.",
    ],
    example: {
      fen: "8/5pkp/1R6/8/8/4N1P1/r4PKP/2r5 w - - 5 38",
      line: "1. Nf5+ Kh8 2. Rb8+ Rc8 3. Rxc8#",
      text: [
        "White's rook on b6 already covers the whole sixth rank, so Black's king cannot come forward. It can only live on the back rank, and that is where White wants it.",
        "1.Nf5+ sends it there and also puts the knight on a square that guards g7 and e7. Then 2.Rb8+ checks along the rank. Black has one block, 2...Rc8, and it only lasts a move. After 3.Rxc8 the king has nowhere to go. The result is the same if the king picks g8 or f8 on move one.",
      ],
    },
    mistake:
      "Calculating one long line and never looking sideways. Before you trust a mate in three, check each of the opponent's alternatives at the first step, where it matters most.",
  },
  operaMate: {
    what: [
      "In the opera mate, a rook gives check on the back rank and a bishop protects it. The king cannot take the rook, and its other squares are blocked or covered.",
      "The name comes from a game Paul Morphy played at the Paris opera in 1858, which ended with a rook on d8 supported by a bishop on g5. You can replay it in the Famous games section.",
    ],
    spot: [
      "Look for a bishop that controls a square next to the king on the back rank.",
      "See whether a rook or queen can land on that square with check.",
      "Check the squares in front of the king. They need to be filled by its own pieces or covered by yours.",
      "In the opening, a king still in the centre with an open d- or e-file is the usual victim.",
    ],
    example: {
      fen: "6k1/8/4KB2/7R/8/4prr1/8/8 w - - 1 62",
      line: "1. Rh8#",
      text: [
        "Black has two rooks and a pawn close to promotion, so White needs to finish at once. The bishop on f6 looks along the diagonal to h8, which means a rook arriving there is protected.",
        "After 1.Rh8 the black king cannot take. The bishop also covers g7, the white king covers f7, and the rook controls the h-file and the back rank. Every square is accounted for.",
      ],
    },
    mistake:
      "Checking with the rook before the bishop is in place. Without the support the king simply captures. Put the bishop on the right diagonal first, even if it costs a move.",
  },
  pillsburysMate: {
    what: [
      "Pillsbury's mate uses a rook on the g-file and a bishop on the long diagonal. The rook checks the castled king, and the bishop takes away the corner square it wants to run to.",
      "It is named after Harry Nelson Pillsbury, one of the strongest American players of the 1890s. It appears when the pawn in front of the king has been captured or has moved, so the g-file is open.",
    ],
    spot: [
      "Look for an open g-file in front of a castled king.",
      "See whether your bishop controls the corner: h8 against Black, h1 against White.",
      "Check that the king's own rook or pawn blocks the f-file squares. If not, it may slip out that way.",
      "If the g-pawn is still there, ask whether you can sacrifice something to remove it.",
    ],
    example: {
      fen: "r5k1/ppp3pp/2b1p2r/4Pp2/5P2/2P5/PP1N1P1P/R4RK1 b - - 0 18",
      line: "1... Rg6#",
      text: [
        "White's g-pawn is gone, and Black's bishop on c6 looks straight down the long diagonal to g2 and h1. The king is already short of squares: its own rook is on f1 and its own pawns are on f2 and h2.",
        "The only thing missing is a check on the g-file. 1...Rg6 supplies it. The king cannot go to h1 or g2 because of the bishop, and no white piece can reach the g-file to block.",
      ],
    },
    mistake:
      "Trading the long-diagonal bishop too early. The rook check alone is only a check. When the g-file opens, that bishop is usually worth more than the piece it could take.",
  },
  epauletteMate: {
    what: [
      "Epaulettes are the ornaments on the shoulders of a uniform. In this mate, the king's own pieces stand on both sides of it like epaulettes and block its way out, while the attacker checks from the front or behind.",
      "It is a good reminder that pieces close to a king don't always protect it. Two rooks or a rook and a pawn beside the king can be a cage.",
    ],
    spot: [
      "Notice when the squares left and right of a king are both filled by its own pieces.",
      "Look for a check along the file, from a distance of at least one square, by a queen or a rook.",
      "A queen is the usual attacker, since it also covers the diagonal squares next to the king.",
      "Check whether the blocking pieces can capture yours or step in between.",
    ],
    example: {
      fen: "2Q5/8/p3rkp1/1b3p1p/5P1P/8/6PK/8 w - - 3 60",
      line: "1. Qf8#",
      text: [
        "Black's king stands on f6 with a rook on e6 on one side and a pawn on g6 on the other. Its own pawn also blocks f5. White's pawn on f4 covers e5 and g5.",
        "That leaves e7, f7 and g7. A queen on f8 attacks all three and gives check at the same time. Black has no piece that can reach f7 to block, so the game is over.",
      ],
    },
    mistake:
      "Checking from the side, where the blocking pieces stand. That often lets one of them capture or move away with gain of time. The check has to come along the open line, front or back.",
  },
  sacrifice: {
    what: [
      "A sacrifice gives up material on purpose. You are paying for something: an exposed king, a mating pattern, a passed pawn, or a bigger gain a few moves later.",
      "Most sacrifices in these puzzles are calculated, not brave. You can see the point within a few moves. Real speculative sacrifices exist too, but learn the ones that work by force first.",
    ],
    spot: [
      "Find the pattern you want, such as a back-rank mate, and ask which enemy piece prevents it. A sacrifice can remove that piece.",
      "Look at captures that seem to lose material and follow them one move further than usual.",
      "Prefer sacrifices that come with check, because the reply is limited.",
      "Count at the end. If it doesn't lead to mate, add up what you gave and what you got back.",
    ],
    example: {
      fen: "4r1k1/1p4pp/5p2/1p1p4/6Q1/2q1B3/5PPP/2R3K1 b - - 1 27",
      line: "1... Qxc1+ 2. Bxc1 Re1#",
      text: [
        "White's king has three pawns in front of it and no air, so a rook check on the back rank would be mate. Two pieces are in the way: the rook on c1 guards the rank and the bishop on e3 blocks the e-file.",
        "One move deals with both. 1...Qxc1+ removes the rook, and the bishop has to recapture. As it does, it leaves the e-file, and 2...Re1 follows as checkmate. Black gives a queen for a rook and doesn't need it back.",
      ],
    },
    mistake:
      "Sacrificing because the position feels attacking. If you can't name what you will have after three moves, look for a normal strong move first. It is often there.",
  },
  capturingDefender: {
    what: [
      "Many pieces look safe only because one other piece is guarding them. Removing the defender means capturing that guard. Whatever it was protecting then falls.",
      "The trade itself may be even. The profit comes on the next move, when your opponent has to recapture and has no time to save what was left behind.",
    ],
    spot: [
      "Pick a target you would like to take and ask what defends it. If there is one defender, that is your real target.",
      "Look for defenders you can capture with an equal trade.",
      "Overloaded pieces are the best targets: a queen guarding two things can't recapture and still guard both.",
      "Check that their recapture doesn't defend the target again.",
    ],
    example: {
      fen: "8/p6k/1p1qp3/8/1P3Q1P/P5P1/3r1R1K/8 b - - 6 43",
      line: "1... Qxf4 2. gxf4 Rxf2+",
      text: [
        "Black's rook attacks the rook on f2. It is protected by the queen on f4, and by nothing else. The f2 rook is also pinned, since moving it off the second rank would leave the king in check.",
        "So Black trades the guard. After 1...Qxf4 the pinned rook is not allowed to recapture on the f-file, and only the pawn can. Then 2...Rxf2+ wins a whole rook. If White answers 2.Rxd2 instead, the queen on f4 takes back on d2.",
      ],
    },
    mistake:
      "Taking the defender when a second one is waiting. Count every piece that protects the target, including those behind another piece on the same line.",
  },
  clearance: {
    what: [
      "Sometimes your own piece is the problem. It stands on the square or line that another piece needs. A clearance move gets it out of the way, and does so with a threat so the opponent has no time to react.",
      "The tempo is what makes it a tactic. If you simply step aside, your opponent uses the free move to defend. If you step aside with check or an attack, they can't.",
    ],
    spot: [
      "Imagine your blocking piece has vanished. If the position is suddenly winning, look for a way to move it with gain of time.",
      "Try checks with the blocking piece first, even if it can be captured.",
      "Look at pawns one step from promotion with your own piece on the queening square.",
      "Ask whether losing the blocking piece matters. Often it doesn't.",
    ],
    example: {
      fen: "8/8/8/7R/4k3/6B1/3p1PKP/3r4 b - - 0 48",
      line: "1... Rg1+ 2. Kh3 d1=Q",
      text: [
        "Black's pawn is on d2 and would promote right now, except that Black's own rook is standing on d1.",
        "A quiet rook move gives White a free turn to stop the pawn. The check 1...Rg1+ does not. If White takes the rook, the pawn queens with check. If the king moves to h3, the pawn queens anyway and Black keeps the rook too.",
      ],
    },
    mistake:
      "Clearing the line with a slow move because it keeps the piece safe. When the idea is good, the piece you are moving is often worth less than the tempo.",
  },
  interference: {
    what: [
      "Interference means cutting the line between two enemy pieces, so that one can no longer protect the other. Usually you put a piece in the way. Sometimes you force the opponent to block the line with a piece of their own.",
      "It only works against pieces that move along lines: bishops, rooks and queens. A knight's protection can't be cut.",
    ],
    spot: [
      "Look for a piece that is protected from far away along a rank, file or diagonal.",
      "List the squares between the protector and the piece. Those are the squares to aim for.",
      "See whether a check can push the king onto one of them.",
      "If you place a piece in between, make sure taking it costs them the protection anyway.",
    ],
    example: {
      fen: "8/7r/8/2pk4/8/3K4/2R4P/8 b - - 3 50",
      line: "1... Rh3+ 2. Kd2 Rxh2+",
      text: [
        "Black's rook attacks the pawn on h2, but White's rook on c2 defends it along the second rank. Taking at once just loses the rook.",
        "1...Rh3+ is a check along the third rank. Black's king covers c4, d4 and e4, so White's king has to step down to d2 or e2. Both squares lie between the rook and the pawn. The defence is cut by White's own king, and 2...Rxh2+ takes the pawn for free.",
      ],
    },
    mistake:
      "Assuming a defended piece is untouchable. Protection along a line is only as good as the empty squares on that line. If you can fill one of them with tempo, the piece is loose.",
  },
  intermezzo: {
    what: [
      "An in-between move, also called a zwischenzug or intermezzo, is a stronger move played before the one everybody expects. Instead of recapturing at once, you first give a check or make a bigger threat, and recapture later.",
      "It works because we all calculate exchanges on autopilot: they take, I take. The player who stops to look for something better in the middle often finds it.",
    ],
    spot: [
      "Each time you are about to recapture, ask whether the piece you want to take can run away. If it can't, you have time.",
      "Look for checks first. They cost the opponent their move.",
      "Compare the position after recapturing now with the position after recapturing one move later.",
      "Do the same check for your opponent before you start an exchange.",
    ],
    example: {
      fen: "8/8/1k6/1p6/1pPK4/P7/8/8 w - - 0 49",
      line: "1. c5+ Kc7 2. axb4",
      text: [
        "Black has just captured on b4, and White's hand reaches for 1.axb4. But then 1...bxc4 follows, and after the king takes back, White has a single pawn with Black's king standing close to it.",
        "The pawn on b4 isn't going anywhere, so White inserts 1.c5+ first. The c-pawn escapes with check. Only then does White take on b4. The b4 pawn protects the one on c5, and White is winning. With the immediate recapture the game is only a draw.",
      ],
    },
    mistake:
      "Playing an in-between move that lets the opponent make one of their own. If your check can be answered by a capture or a bigger threat, the simple recapture was better.",
  },
  xRayAttack: {
    what: [
      "In an X-ray, a queen, rook or bishop exerts its power through another piece standing on the same line. The piece in the middle hides the attack, but it doesn't remove it.",
      "You use this mostly for support. A square can look defended by the enemy, but if your piece is lined up behind their defender, you control that square as well.",
    ],
    spot: [
      "Follow your long-range pieces past the first thing they hit. What is on the next square?",
      "When you count attackers and defenders, include pieces lined up behind others.",
      "Doubled rooks are the everyday example: the one behind joins in as soon as the front one is traded.",
      "Look for sacrifices on squares your hidden piece will control after the recapture.",
    ],
    example: {
      fen: "6k1/5rp1/p6p/2PR4/8/P7/6PP/1q1Q3K b - - 2 40",
      line: "1... Rf1+ 2. Qxf1 Qxf1#",
      text: [
        "The square f1 seems safe for White, because the queen on d1 covers it. Black's queen is on b1, on the far side of White's queen.",
        "But both queens are on the same rank. Black plays 1...Rf1+ and White must capture with the queen, since nothing else can stop the check. As the white queen steps to f1, the line from b1 is open, and Black's queen captures with checkmate.",
      ],
    },
    mistake:
      "Counting only the pieces that attack a square directly. In exchanges on one file or rank, the second and third pieces in line decide the result.",
  },
  quietMove: {
    what: [
      "A quiet move is not a check, not a capture, and often doesn't look like a threat. It still wins, because the opponent has no good answer to what comes next.",
      "These are the hardest puzzles for most players. We are trained to look for forcing moves, and a quiet move only shows up when the forcing ones have been checked and don't work.",
    ],
    spot: [
      "Try the checks and captures first. If they fail by one move, ask which move would fix that.",
      "Look for moves that take away the last escape square or the last useful check.",
      "Ask what your opponent would do if you could pass. If the answer is \"nothing much\", you have time for a quiet move.",
      "In endgames, look for bishop and king moves that shut a rook out.",
    ],
    example: {
      fen: "6R1/8/8/8/4Kb2/8/5kp1/8 b - - 3 80",
      line: "1... Bg3 2. Rg5 g1=Q",
      text: [
        "Black's pawn is one step from queening, but the white rook guards g1 along the g-file. Promoting at once gives up the pawn after 1...g1=Q 2.Rxg1 Kxg1, and a bishop alone can't win.",
        "The quiet 1...Bg3 closes the file. The bishop is protected by the king, and the rook is now cut off from g1. White can shuffle or check from the side, but the pawn will promote.",
      ],
    },
    mistake:
      "Giving up after the checks don't work. When a position is marked as winning and nothing forcing succeeds, that is the clue that the answer is quiet.",
  },
  defensiveMove: {
    what: [
      "Not every tactic attacks. In a defensive puzzle you are under pressure, and one move holds the position or turns it around while the others lose.",
      "Good defenders look for active answers first. The best defence is frequently a capture, a counter-threat or a well-timed trade, and not a passive retreat.",
    ],
    spot: [
      "Name the threat exactly. You can't meet it if you only know that something feels wrong.",
      "Go through your options in order: capture the attacker, block it, move away, or create something bigger.",
      "If two of your pieces are attacked, look for a way to give one up at a fair price.",
      "Compare the endings you could reach. A trade that leaves you with a strong passed pawn may solve everything.",
    ],
    example: {
      fen: "8/6p1/r6p/2N1p3/8/p5P1/K1Rk3P/8 b - - 0 51",
      line: "1... Kxc2 2. Nxa6 e4",
      text: [
        "Black is in check from the rook on c2, and the knight on c5 is attacking the rook on a6. If the king just steps away, White takes the rook and stays far ahead.",
        "The rook on c2 has no protection, because White's king on a2 is two files away. So 1...Kxc2 answers the check by taking it. White wins the rook on a6 in return, but now the knight is stuck on the edge while Black's e-pawn runs, with the king close by to help. Black goes from trouble to a winning ending.",
      ],
    },
    mistake:
      "Defending the first thing you see. When there are two threats, protecting against one often allows the other. Look for a single move that answers both.",
  },
  discoveredCheck: {
    what: [
      "A discovered check happens when a piece moves away and opens a line for another piece to check the king. The opponent must answer the check, so the piece that moved gets a free turn.",
      "That free turn is what makes it so strong. The moving piece can take something, even on a protected square, or go where it would normally be captured.",
    ],
    spot: [
      "Look for your rook, bishop or queen facing the enemy king with only one of your own pieces in between.",
      "List everything the front piece can reach. It moves for free, so aim for the most valuable target.",
      "If the line isn't there yet, see whether a check can push the king onto it.",
      "Check that the king can't answer by capturing one of your two pieces.",
    ],
    example: {
      fen: "8/1R5p/p2N2pk/3pb3/r7/8/6PP/6K1 w - - 4 35",
      line: "1. Nf7+ Kg7 2. Nxe5+",
      text: [
        "White's rook controls the seventh rank, and Black's bishop on e5 attacks the knight. White can move the knight with check and prepare something better at the same time.",
        "1.Nf7+ forks the king and the bishop. If the king goes to g7 to attack the knight, it steps onto the rook's rank with only the knight in between. Then 2.Nxe5 takes the bishop and uncovers a check from b7. Black has to deal with the check and has no time to look for a way back.",
      ],
    },
    mistake:
      "Using the discovery at the first chance to win something small. The threat of a discovered check doesn't disappear on its own. Look at all the squares the front piece can reach before you choose.",
  },
  kingsideAttack: {
    what: [
      "A kingside attack aims at the castled king. The usual targets are the pawns in front of it, above all h2 and g2, or h7 and g7. Once a queen lands there with support, the game is normally over.",
      "Attacks succeed when you have more pieces near the king than your opponent has defenders. Count them before you begin. Three attackers against one defender is a good sign. One queen on her own is not.",
    ],
    spot: [
      "Look for a queen and a second piece aiming at the same square next to the king.",
      "Notice which defenders are missing. A king without a knight on f3 or f6 is much easier to attack.",
      "Consider a check that brings in another attacker before the queen strikes.",
      "Remember the squares the king could run to. Often f1 or f8 matters more than the corner.",
    ],
    example: {
      fen: "5r1k/p6p/4p3/2Qp1pnq/P2P2p1/R3P1P1/5P1P/5BK1 b - - 1 29",
      line: "1... Nf3+ 2. Kh1 Qxh2#",
      text: [
        "Black's queen points at h2, but taking there now fails, because the king recaptures. The queen needs support.",
        "The knight provides it with check. On f3 it is protected by the pawn on g4, and it guards h2 and g1. White's king can only go to h1 or g2, and in either case 2...Qxh2 is mate. White's own queen is far away on c5, where it cannot help.",
      ],
    },
    mistake:
      "Attacking with the queen alone. She gets chased around and your opponent develops with every move. Bring the second and third piece first, even if it feels slow.",
  },
  exposedKing: {
    what: [
      "A king without pawn cover, or one caught in the open, can be checked again and again. Each check costs the opponent a move, and with enough free moves you can rearrange the whole position in your favour.",
      "The goal isn't always mate. Checks on an exposed king also win loose pieces, force trades you want, or gain the time you need to promote a pawn.",
    ],
    spot: [
      "Count how many checks you have available. If there are several, you control what happens next.",
      "Look for checks that also improve your piece or attack something.",
      "Ask which exchange would win the game for you, then see whether a check can force it.",
      "Think about the king's route. Push it towards your pieces, not towards safety.",
    ],
    example: {
      fen: "8/8/8/1P4k1/2P5/pr4P1/R7/5K2 b - - 1 46",
      line: "1... Rb1+ 2. Kf2 Rb2+ 3. Rxb2 axb2",
      text: [
        "Black's pawn on a3 is two steps from queening, but White's rook on a2 stands in front of it. White also has two passed pawns, so Black can't afford to wait.",
        "The white king has no shelter from checks along the ranks. 1...Rb1+ pushes it up a rank, onto the same rank as its own rook. Then 2...Rb2+ offers a trade that White can hardly refuse. After the exchange the a-pawn has become a b-pawn on b2, one step from queening, and the king is too far away to stop it.",
      ],
    },
    mistake:
      "Giving checks just because you can. Each one should improve something. Random checks often drive the king to a safer square and use up your chances.",
  },
  advancedPawn: {
    what: [
      "A pawn on the sixth or seventh rank is much more than a pawn. It threatens to become a queen, it ties down enemy pieces, and it covers squares deep in the opponent's position.",
      "That changes the usual values. Giving up a rook to push a pawn one square further can be correct, because the opponent may have to give back even more to stop it.",
    ],
    spot: [
      "Check whether any pawn is two moves or less from promotion. If so, look at pushes before anything else.",
      "See which enemy piece is stopping it, and whether you can chase, block or trade that piece.",
      "Remember that an advanced pawn also helps in attack. It takes away escape squares and supports mating moves.",
      "Two pawns side by side on the sixth rank usually beat a rook.",
    ],
    example: {
      fen: "7k/5K2/5NPP/6r1/8/8/8/8 w - - 1 75",
      line: "1. g7+ Rxg7+ 2. hxg7#",
      text: [
        "White's king and knight already hold the black king in the corner. The knight on f6 guards h7 and g8, and the king on f7 guards g8 and g7. A pawn check would finish the job.",
        "After 1.g7+ the king has no square, so Black must capture with the rook. That is where the second pawn matters. 2.hxg7 recaptures with check, the king protects the pawn, and Black is mated.",
      ],
    },
    mistake:
      "Queening too fast. A pawn on the seventh is a lasting threat, so check for a stronger move first. And always look out for stalemate when the enemy king is short of squares.",
  },
  promotion: {
    what: [
      "When a pawn reaches the last rank it becomes a queen, rook, bishop or knight. In practice this is how most endgames are won: one player gets a new queen and the other doesn't.",
      "Promotion puzzles are about timing. You need the pawn to arrive before the defender does, or you need to deal with the defender on the way.",
    ],
    spot: [
      "Count the moves. How many until the pawn queens, and how many for the enemy to stop it?",
      "Look at whether your own king can escort the pawn and cover the promotion square.",
      "Against a knight, check which squares it can reach in one or two moves. Knights are slow defenders.",
      "Consider other pieces besides a queen. A knight can fork, and a rook avoids some stalemates.",
    ],
    example: {
      fen: "8/3K4/2P5/4k3/3n3p/7P/8/8 w - - 0 50",
      line: "1. c7 Ke4 2. c8=Q",
      text: [
        "The knight on d4 is attacking the pawn on c6. White's king protects it, but that isn't enough: if Black gives up the knight for this pawn, White has no winning chances left. The pawn has to go forward now.",
        "After 1.c7 the knight can attack the pawn from b5 or e6, but attacking it is one move too slow. The pawn queens on the next turn. White's king on d7 covers c8, so the new queen is safe.",
      ],
    },
    mistake:
      "Forgetting what the enemy king can do. A new queen that is captured straight away is just a lost pawn. Before you push to the last rank, check who controls that square.",
  },
  rookEndgame: {
    what: [
      "Rook endgames come up more often than any other kind, because rooks are usually the last pieces to be developed and the last to be traded. They have a reputation for being drawn even a pawn down.",
      "One idea covers a lot of them: active rooks win and passive rooks lose. A rook that checks, attacks pawns or stands behind a passed pawn is worth more than one that sits and defends.",
    ],
    spot: [
      "Look for checks that line up the enemy king with its rook or an unprotected pawn.",
      "Put your rook behind passed pawns, both yours and theirs.",
      "Use the rook to cut the enemy king off along a file or rank.",
      "Bring your own king into the game. In a rook ending it is a fighting piece.",
    ],
    example: {
      fen: "8/3r4/8/8/3k4/1K6/8/7R w - - 24 72",
      line: "1. Rd1+ Ke5 2. Rxd7",
      text: [
        "With one rook each and no pawns, this should be a draw. But Black's king and rook are standing on the same file, and nothing protects the rook on d7.",
        "1.Rd1+ is a skewer. The king has to leave the d-file, and it is too far from d7 to protect the rook afterwards. White takes it and has king and rook against king, which is a basic win. If you aren't sure how, practise it in the endgame trainer.",
      ],
    },
    mistake:
      "Leaving your rook unprotected on the same line as your king. Many equal rook endings are lost in one move this way. Before each king move, glance along the rank and file.",
  },
  bishopEndgame: {
    what: [
      "In a bishop ending, colour is everything. A bishop only ever controls half of the board, so you win or draw depending on whether the important squares are its colour.",
      "With bishops on opposite colours, even two extra pawns may not be enough. With bishops on the same colour, one extra pawn often is.",
    ],
    spot: [
      "Check the colour of the promotion square. Can the enemy bishop control it?",
      "Put your pawns on the opposite colour to your own bishop, so it isn't blocked by them.",
      "Look at what protects the enemy bishop. If it is only the king, a pawn push can pull the king away.",
      "Use your king on the squares the enemy bishop can't touch.",
    ],
    example: {
      fen: "8/8/8/4k3/3pBp2/4pK2/8/8 b - - 1 57",
      line: "1... e2 2. Kxe2 Kxe4",
      text: [
        "White's bishop on e4 is attacked by the black king and protected only by White's own king on f3. That king has a second job as well: it has to stop the pawn on e3.",
        "1...e2 asks it to do both. If White takes the pawn, the bishop is lost, and Black still has two passed pawns with the king right beside them. If White leaves the pawn alone, it promotes. One small pawn move overloads the only defender.",
      ],
    },
    mistake:
      "Fixing your own pawns on the colour of your bishop. They get in its way, and the enemy king walks in on the other colour. Before you push a pawn, look at which colour it will land on.",
  },
  knightEndgame: {
    what: [
      "Knight endings behave a lot like pawn endings. An extra pawn, a better king or a far-off passed pawn is often enough to win.",
      "The knight's weakness is distance. It needs several moves to cross the board, and it struggles most against pawns on the edge. Its strength is the fork, which makes every king move worth a second look.",
    ],
    spot: [
      "Look for passed pawns on the a- or h-file. The knight handles those badly.",
      "Before moving your king, check which squares are one knight move away. Avoid the forks.",
      "Remember that a knight can't lose a move. It changes square colour with every jump, so it can't pass the turn.",
      "Use your king to take squares away from the knight.",
    ],
    example: {
      fen: "8/8/8/8/8/p1k1K3/4N3/8 b - - 4 62",
      line: "1... Kb2 2. Ke4 a2",
      text: [
        "The black king is in check from the knight. Black has one pawn, two steps from queening, and the knight wants to reach a square from which it can stop it.",
        "The choice of king move decides the game. On b2 the king supports the pawn and also covers c1 and c3, the squares the knight needs in order to guard a2. Now the pawn goes to a2 and then queens. After 1...Kb3 instead, White draws: the pawn reaches a2, but the knight arrives on c1 with a fork.",
      ],
    },
    mistake:
      "Treating the king move as an afterthought. In knight endings, the difference between two neighbouring squares is often a fork, or a knight that arrives one move sooner.",
  },
  queenEndgame: {
    what: [
      "Queen endings are full of checks. The side with the safer king usually has the better chances, sometimes even when it is a pawn behind.",
      "Because a queen attacks in eight directions, kings and queens fall into line all the time. That makes skewers the most common tactic here, along with checks that force a trade of queens.",
    ],
    spot: [
      "Look for a check that puts the enemy king and queen on the same line.",
      "If you are ahead in pawns, look for checks that force a queen trade into a won pawn ending.",
      "Keep your queen in the centre. From there it checks and defends at the same time.",
      "Hide your king near the enemy king or behind pawns. That reduces the checks against you.",
    ],
    example: {
      fen: "8/8/8/8/3k4/5QKp/8/q7 w - - 0 57",
      line: "1. Qf6+ Kd5 2. Qxa1",
      text: [
        "Black's queen is in the corner on a1, and the king is on d4. Draw the long diagonal from a1 through d4 and carry on: it reaches f6.",
        "The white queen can get there in one move, with check. The king has to step off the diagonal, and the queen behind it is lost. Black's queen has no protector on a1, so it can't be saved.",
      ],
    },
    mistake:
      "Pushing a pawn while your king is open to checks. A perpetual check turns a win into a draw. Before you advance, find out where your king will hide.",
  },
  zugzwang: {
    what: [
      "Zugzwang means that a player would be fine if they could skip a turn, but they can't. Every legal move makes the position worse.",
      "In the middlegame there is nearly always a harmless move available, so zugzwang is rare. In endgames, and most of all in king and pawn endings, it decides a large share of games.",
    ],
    spot: [
      "Look at positions where the enemy king is tied to defending one pawn or one square.",
      "Count their free moves. Blocked pawns have none.",
      "Try to reach the same position with the other side to move. That is what a waiting move is for.",
      "Save your own spare pawn moves. They are useful at exactly this moment.",
    ],
    example: {
      fen: "8/5p2/3K1Pk1/8/8/8/8/8 w - - 2 53",
      line: "1. Ke7 Kf5 2. Kxf7",
      text: [
        "Each side has one pawn, and the two pawns block each other. Black's king protects f7 and attacks f6. White's king attacks nothing yet.",
        "After 1.Ke7 the pawn on f7 is attacked, and it is still protected by the king on g6. If Black could pass, nothing would happen. But Black has to move, the f7 pawn is blocked, and any king move that stays legal gives up its protection. White takes on f7 and the f6 pawn will become a queen.",
      ],
    },
    mistake:
      "Capturing or pushing when you should wait. If your opponent is running out of moves, don't change the position for them. Keep everything as it is and hand over the turn.",
  },
  opening: {
    what: [
      "Opening tactics happen in the first fifteen or twenty moves, before both sides have finished developing. The reasons repeat themselves: a king still in the centre, an undefended piece, or a queen that came out too soon.",
      "You don't need to memorise traps to use them. Knowing which weaknesses to look for helps you in every opening, including ones you have never played.",
    ],
    spot: [
      "Check the king first. Has it castled, and are the pieces around it blocking its own way out?",
      "Compare development. The side with more pieces out should look for a way to open the position.",
      "Look at the diagonals leading to the king, especially those opened by a missing f-pawn.",
      "Ask what your opponent's last move stopped protecting.",
    ],
    example: {
      fen: "rn1q1bkr/ppp3pp/6n1/4N3/3P2Q1/8/PPP3PP/RN2K2R w KQ - 1 11",
      line: "1. Qe6#",
      text: [
        "Black has pieces on f8, g6 and h8 around the king, and pawns on g7 and h7. It looks crowded and safe. In fact the king has no free square except f7.",
        "The f-pawn is missing, so the diagonal from e6 to g8 is open. 1.Qe6 gives check along it. The queen and the knight on e5 both cover f7, no black piece can block there, and none can take the queen. It is mate on move eleven.",
      ],
    },
    mistake:
      "Hoping for a trap instead of developing. If your opponent sees it, you have often wasted a move. Play good developing moves and check for tactics each time they reply.",
  },
  attackingF2F7: {
    what: [
      "At the start of the game, f2 and f7 are protected by the king and by nothing else. That makes them the weakest squares on the board until a player castles.",
      "Most quick wins between beginners happen there. A queen or bishop attacks the pawn, a second piece supports it, and the king has no good way to recapture.",
    ],
    spot: [
      "Count attackers and defenders of the pawn. If only the king defends it, two attackers are enough.",
      "Look for a knight on e4 or g4, or on e5 or g5 for White, ready to support a queen on the square.",
      "Check the king's escape squares. A rook or queen of its own beside it often blocks the way.",
      "When you defend, castle in good time. The rook then guards the pawn as well.",
    ],
    example: {
      fen: "1B3k2/p4p2/2Q4p/3p2p1/4n3/4PN2/q4PPP/3RK3 b - - 0 28",
      line: "1... Qxf2#",
      text: [
        "White never castled. The king is on e1, the rook on d1 blocks one side, and only the king protects f2.",
        "Black's queen reaches f2 along the second rank, and the knight on e4 supports it. That means the king can't capture. The queen covers e2, f1 and d2, and White's own rook fills d1. So 1...Qxf2 is mate, even though White's queen and bishop are deep in Black's position.",
      ],
    },
    mistake:
      "Attacking f7 with the queen on move two and nothing behind her. A prepared opponent defends easily and gains time by chasing the queen. Bring the supporting piece out first.",
  },
};
