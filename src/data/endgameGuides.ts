export interface EndgameGuideData {
  why: string[];
  /** The method, one step per item. */
  steps: string[];
  /** A position worth remembering, with moves checked by tests/unit/content.test.ts. */
  example: { fen: string; line?: string; caption: string; text: string[] };
  mistakes: string[];
}

/** Written guides shown under each endgame drill, by drill id. */
export const ENDGAME_GUIDES: Record<string, EndgameGuideData> = {
  "queen-mate": {
    why: [
      "This is the first checkmate to learn, because it is where most won games end up. You promote a pawn, your opponent has a bare king, and now you have to finish. With good technique it never takes more than ten moves, so there is no reason to fear the fifty-move rule.",
      "The queen can push the king to the edge without help. She can't mate alone, though, so your own king has to walk over for the last step.",
    ],
    steps: [
      "Place the queen a knight's move away from the enemy king. It is now shut in a box.",
      "Copy the king. When it moves one square, move your queen one square in the same direction. The box gets smaller each time.",
      "Stop as soon as the king is on the edge and has two squares to shuffle between. Leave the queen where she is.",
      "Bring your king up until it stands two squares away from the enemy king, facing it.",
      "Give mate, either along the edge or directly in front of the king with your own king protecting the queen.",
    ],
    example: {
      fen: "7k/8/5KQ1/8/8/8/8/8 b - - 0 1",
      caption: "Black to move: stalemate",
      text: [
        "This is the accident to avoid. The queen is close to the king and White looks completely winning. But Black isn't in check and has no legal move, so the game is a draw.",
        "The knight's-move trick is safe in the middle of the board. In the corner it takes away every square. Once the king reaches the corner area, count its legal moves before you let go of the queen.",
      ],
    },
    mistakes: [
      "Checking all the time. Checks let the king choose where to go. Quiet moves that shrink the box are faster.",
      "Continuing to move the queen after the king is trapped on the edge. That is when stalemates happen.",
    ],
  },
  "two-rooks-mate": {
    why: [
      "The ladder is the easiest mate of all. Two rooks, or a queen and a rook, push the king to the edge one rank at a time, and your own king can stay at home.",
      "It is worth practising until it is automatic, because it often comes up when you are short of time. You should be able to play it in a few seconds.",
    ],
    steps: [
      "Use one rook to cut the king off along a rank. It can't cross that line.",
      "Check with the other rook on the next rank. The king has to move back.",
      "Now the first rook jumps over and checks on the rank after that. Keep alternating.",
      "If the king comes close enough to attack a rook, slide that rook to the far side of the board on the same rank. You lose one move and nothing else.",
      "The last check on the edge is mate.",
    ],
    example: {
      fen: "8/8/3k4/8/8/8/8/R3K2R w - - 0 1",
      line: "1. Ra5 Kc6 2. Rh6+ Kb7 3. Rg5 Kc7 4. Rg7+ Kd8 5. Rh8#",
      caption: "White to move",
      text: [
        "The first rook takes the fifth rank, and the second checks on the sixth. Black's king heads for the a-file to bother the rooks, so White moves the rook from a5 to g5 before it can be attacked.",
        "That costs one quiet move. Then the ladder carries on: 4.Rg7+ covers the seventh rank and 5.Rh8 finishes on the eighth.",
      ],
    },
    mistakes: [
      "Putting both rooks on neighbouring files next to the king. It attacks one of them and gains time.",
      "Checking with the wrong rook. The rook that holds the line has to stay until the other one has taken over.",
    ],
  },
  "rook-mate": {
    why: [
      "King and rook against king is a forced win in at most sixteen moves, but only if both of your pieces work together. Unlike the queen, a rook can't drive the king back alone.",
      "This drill also teaches something you will use in many other endings: how one king takes squares away from the other by standing opposite it.",
    ],
    steps: [
      "Cut the king off with the rook along a rank or a file. That is one wall of the box.",
      "Walk your king towards the enemy king. Keep the rook protected or far away.",
      "When the kings face each other with one square between them, check with the rook. The king has to step back a rank.",
      "If the kings are not quite opposite each other, make a waiting move with the rook along its line. Your opponent has to move and will step opposite you or go backwards.",
      "Repeat until the king is on the edge. The same check is then mate.",
    ],
    example: {
      fen: "4k3/8/4K3/8/8/8/8/7R w - - 0 1",
      line: "1. Rh8#",
      caption: "White to move",
      text: [
        "Remember this picture. The kings stand opposite each other on the e-file, so White's king covers d7, e7 and f7. The rook check on the eighth rank covers the rest.",
        "Every step of the method aims for this position. On the way there, the same arrangement one rank lower forces the king back instead of mating it.",
      ],
    },
    mistakes: [
      "Checking when the kings aren't opposite each other. The king walks around your check and may escape from the box.",
      "Letting the enemy king attack the rook next to your own unprotected side. Move the rook far away along its line, not to a random square.",
    ],
  },
  "two-bishops-mate": {
    why: [
      "Two bishops win by force against a bare king, though it can take up to nineteen moves. You won't meet it often. The value of the drill is learning to coordinate three pieces with a clear goal.",
      "Each bishop covers one colour. Next to each other they control two diagonals side by side, and a king can't get through.",
    ],
    steps: [
      "Put the bishops beside each other near the centre, for example on d4 and e4. They form a wall.",
      "Bring your king up in front of the wall. It guards the squares the bishops leave open.",
      "Move the wall forward one step at a time. Whenever the king gives way, take the space.",
      "Drive the king to the edge, and then along the edge into a corner.",
      "Finish with one bishop covering the square beside the corner and the other giving check on the long diagonal.",
    ],
    example: {
      fen: "7k/8/6K1/3B4/8/8/8/2B5 w - - 0 1",
      line: "1. Bb2#",
      caption: "White to move",
      text: [
        "The black king is in the corner. White's king on g6 covers g7 and h7, and the bishop on d5 covers g8. Only the check is missing, and the dark-squared bishop gives it from b2.",
        "Look at how each piece has one job. If your mate doesn't work, one of the three is usually doing something another piece already does.",
      ],
    },
    mistakes: [
      "Trying to do it without the king. The bishops alone can restrict the enemy king, but they can't force it into the corner.",
      "Rushing the last moves. A king in the corner with no moves and no check is stalemate, so leave it one square until you are ready to check.",
    ],
  },
  "square-rule": {
    why: [
      "In pawn endings you often need one quick answer: can the king catch this pawn? Counting moves works, but it is slow and easy to get wrong. The square gives you the answer at a glance.",
      "It also helps you earlier in the game. Before you trade the last pieces, you can see whether the pawn you will be left with is going to run home.",
    ],
    steps: [
      "Take the distance from the pawn to its promotion square and draw a line of that length.",
      "Make a square from it, on the side where the enemy king is.",
      "If the king is inside the square, or can step into it on its move, it catches the pawn.",
      "If it can't, push the pawn and don't stop.",
      "For a pawn on its starting square, draw the square as if it stood one rank further forward, because the double step saves it a move.",
    ],
    example: {
      fen: "8/8/8/8/k7/8/6P1/7K w - - 0 1",
      line: "1. g4 Kb5 2. g5 Kc6 3. g6 Kd7 4. g7 Ke7 5. g8=Q",
      caption: "White to move",
      text: [
        "After 1.g4 the square has its corners on g4, c4, c8 and g8. Black's king is on a4 and can only reach the b-file, so it stays outside. You can see that it arrives one move late every time.",
        "Put the king on b4 and give Black the move, and the result changes. The king steps onto the c-file, enters the square and catches the pawn.",
      ],
    },
    mistakes: [
      "Forgetting that something stands in the way. If the king has to walk around a pawn, the square rule no longer applies.",
      "Moving your own king when the pawn could simply run. Each wasted move lets the enemy king into the square.",
    ],
  },
  "king-in-front": {
    why: [
      "King and pawn against king is the most important ending in chess, because so many others turn into it. Whether it is a win or a draw comes down to where your king is.",
      "The rule to remember: a king on the sixth rank, in front of its own pawn, wins no matter whose turn it is. The one exception is a pawn on the a- or h-file.",
    ],
    steps: [
      "Lead with the king and keep the pawn behind it.",
      "Try to stand directly opposite the enemy king with one square between you and with the other side to move. That is called having the opposition.",
      "When the enemy king steps to one side, go forward on the other.",
      "Push the pawn once your king controls the squares in front of it.",
      "Check the last step: the pawn should reach the seventh rank without giving check. If it arrives with check, look again, because it is often a draw.",
    ],
    example: {
      fen: "4k3/8/4K3/4P3/8/8/8/8 w - - 0 1",
      line: "1. Kd6 Kd8 2. e6 Ke8 3. e7 Kf7 4. Kd7",
      caption: "White to move",
      text: [
        "White steps to the side with 1.Kd6. Black stands opposite again, and White now pushes. After 2.e6 Ke8 3.e7 the pawn reaches the seventh rank without check.",
        "Black has to leave the back rank with 3...Kf7, and 4.Kd7 takes control of e8. The pawn queens on the next move.",
      ],
    },
    mistakes: [
      "Pushing the pawn in front of the king. With the pawn on e7, your king on e6 and Black's king on e8 to move, it is stalemate.",
      "Hurrying. The pawn isn't going to run away, and spare pawn moves are useful for gaining the opposition later.",
    ],
  },
  "catch-the-pawn": {
    why: [
      "This is the rule of the square from the defender's side. You have only a king, your opponent has a pawn on the run, and one accurate decision makes the difference between a draw and a loss.",
      "It also shows something surprising about how kings move. A diagonal step takes you along the board and up the board at the same time, so it covers more ground than it seems to.",
    ],
    steps: [
      "Draw the square from the pawn to its promotion rank. If the pawn is still on its starting square, allow for the double step.",
      "Step into the square straight away. If you wait a move it may be too late.",
      "Move diagonally towards the pawn's path, not straight at the pawn.",
      "After each pawn move, check that you are still inside the new, smaller square.",
      "Capture the pawn. With only kings left, the game is drawn.",
    ],
    example: {
      fen: "8/8/8/2k5/8/8/6P1/K7 b - - 0 1",
      line: "1... Kd4 2. g4 Ke5 3. g5 Kf5 4. g6 Kxg6",
      caption: "Black to move",
      text: [
        "Black's king goes to d4, which is inside the square even after the pawn jumps to g4. From there it follows the diagonal to e5 and then steps to f5.",
        "The pawn never gets away. White's king is far off on a1 and can't protect it, so Black takes it on the fourth move.",
      ],
    },
    mistakes: [
      "Chasing the pawn from behind. Aim for the squares in front of it.",
      "Forgetting the double step. A king that looks close enough while the pawn is on g2 can be outside the square once it lands on g4.",
    ],
  },
  "corner-draw": {
    why: [
      "A pawn on the a- or h-file is the weakest kind to have in an ending. If the defending king gets to the corner in front of it, even a perfectly placed attacker can't win.",
      "The reason is simple. With any other pawn, the attacking king can go around either side. At the edge of the board there is only one side, so the defender can't be pushed out of the corner.",
    ],
    steps: [
      "Head for the corner in front of the pawn as early as you can.",
      "Once you are there, move back and forth between the corner and the square next to it.",
      "Don't leave to attack the pawn. It isn't worth it.",
      "If the pawn reaches the seventh rank while you are in the corner, it is stalemate.",
      "If your opponent keeps shuffling, claim the draw by repetition.",
    ],
    example: {
      fen: "7k/8/6K1/7P/8/8/8/8 b - - 0 1",
      line: "1... Kg8 2. h6 Kh8 3. h7",
      caption: "Black to move",
      text: [
        "White's king is on the sixth rank, which would be winning with nearly any other pawn. Here Black simply steps to g8 and back to h8.",
        "After 3.h7 the pawn takes g8 away and White's king covers g7. Black is not in check and has no move, so the game ends in stalemate.",
      ],
    },
    mistakes: [
      "Walking out of the corner towards the centre. If White's king gets to g7, you can't come back and the pawn queens.",
      "Trading into this ending as the stronger side. If your last pawn is on the a- or h-file, check where the defending king can go before you simplify.",
    ],
  },
  lucena: {
    why: [
      "If you learn one rook ending, make it this one. Your pawn is one step from queening and your king is stuck in front of it. The enemy rook checks from the side or behind whenever your king steps out.",
      "The solution is called building a bridge. Your rook goes to the fourth rank, so that it can block the final check. Nearly every winning rook ending with an extra pawn aims for this position.",
    ],
    steps: [
      "Make sure the enemy king is cut off from the pawn by at least one file. If needed, check it away with the rook.",
      "Play your rook to the fourth rank.",
      "Bring your king out from in front of the pawn.",
      "Walk towards your rook when the checks begin, staying close to the pawn.",
      "Block the last check with the rook. The pawn can't be stopped any more.",
    ],
    example: {
      fen: "1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1",
      line: "1. Rd1+ Ke7 2. Rd4 Ra1 3. Kc7 Rc1+ 4. Kb6 Rb1+ 5. Kc6 Rc1+ 6. Kb5 Rb1+ 7. Rb4",
      caption: "White to move",
      text: [
        "The check on d1 pushes the king one file further away. Then 2.Rd4 looks mysterious, because nothing happens at once. Its purpose shows up on move seven.",
        "The white king comes out and walks down the board under checks. When it reaches b5, the rook on d4 can step to b4 and block. Black has no more checks, and the pawn will queen.",
      ],
    },
    mistakes: [
      "Bringing the king out before the rook is on the fourth rank. The checks never end and the king has to go back.",
      "Going to the fifth or third rank with the rook by accident. The fourth is the one where king and rook meet at the right moment.",
    ],
  },
  philidor: {
    why: [
      "This is the drawing method every player should know. You are a pawn down in a rook ending, but your king is in front of the pawn. With the right plan, you hold the game without difficulty.",
      "The plan has two phases. First you stop the enemy king from coming forward. Then, once the pawn has moved and the king has lost its shelter, you give checks from far away.",
    ],
    steps: [
      "Keep your king on the promotion square or next to it.",
      "Put your rook on the rank directly in front of the enemy pawn, so that the enemy king can't step onto it.",
      "Wait. Move the rook sideways along that rank for as long as your opponent does nothing.",
      "When the pawn advances to that rank, move your rook to the far end of the board at once.",
      "Check the king from behind. It has nowhere to hide, because its own pawn no longer covers it.",
    ],
    example: {
      fen: "3k4/7R/r7/3PK3/8/8/8/8 b - - 0 1",
      line: "1... Rg6 2. d6 Rg1 3. Ke6 Re1+ 4. Kd5 Rd1+",
      caption: "Black to move",
      text: [
        "Black's rook holds the sixth rank, so White's king can't get to d6 or e6. The only way to make progress is to push the pawn.",
        "After 2.d6 the rook drops to the first rank. White's king goes to e6 and threatens mate on the back rank, but the checks arrive first. They keep coming until White gives up.",
      ],
    },
    mistakes: [
      "Leaving the sixth rank too early. If the king gets in front of its pawn, you are suddenly in a much harder ending.",
      "Checking from close range. The king approaches the rook and the checks run out. Go all the way to the other end.",
    ],
  },
  "queen-vs-pawn": {
    why: [
      "Both sides race to promote, you get there first, and your opponent's pawn is one step away. Can your queen stop it? With a pawn on the b-, d-, e- or g-file the answer is nearly always yes.",
      "Pawns on the a-, c-, f- and h-files are different. There the defender has a stalemate trick, and it is usually a draw unless your king is already nearby. It pays to know this before you start the race.",
    ],
    steps: [
      "Bring the queen closer with checks or by pinning the pawn.",
      "Aim for a check that forces the king to step in front of its own pawn.",
      "Now the pawn can't move, so you have one free turn. Use it to bring your king one step closer.",
      "Repeat the same sequence. Each cycle gains one king move.",
      "When your king arrives, win the pawn or give mate.",
    ],
    example: {
      fen: "K7/8/8/8/8/8/3pk3/7Q w - - 0 1",
      line: "1. Qe4+ Kf2 2. Qd3 Ke1 3. Qe3+ Kd1 4. Kb7",
      caption: "White to move",
      text: [
        "White checks, then attacks the pawn from d3. Black's king has to go back to protect it. The check on e3 leaves only d1, unless Black wants to give up the pawn.",
        "Now the black king blocks its own pawn and White has time for 4.Kb7. After the king comes out again, White repeats the pattern and gains another step.",
      ],
    },
    mistakes: [
      "Giving checks with no plan. If the king never lands in front of the pawn, your own king never gets to move.",
      "Assuming it always wins. With a pawn on the c- or f-file the defender can let it go and play for stalemate in the corner.",
    ],
  },
};
