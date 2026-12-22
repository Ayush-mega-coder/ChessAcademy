export interface ArticleSection {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
  /** A position: either `moves` from the starting position, or a FEN. */
  diagram?: { moves?: string; fen?: string; orientation?: "white" | "black"; caption: string };
}

export interface Article {
  slug: string;
  title: string;
  description: string;
  sections: ArticleSection[];
  links: { href: string; label: string }[];
}

export const ARTICLES: Article[] = [
  {
    slug: "stop-blundering-pieces",
    title: "How to stop blundering pieces",
    description: "A short checklist to run before every move, with an opening trap that shows why it works.",
    sections: [
      {
        paragraphs: [
          "Most games between newer players aren't lost because of a bad opening or a weak plan. Somebody leaves a piece where it can be taken, and the other player notices. If you can cut that down, your results will improve before you learn anything else.",
          "The good news is that blunders are mostly a habit problem. You usually have the skill to see the threat. You just didn't look.",
        ],
      },
      {
        heading: "Ask what their move does",
        paragraphs: [
          "When your opponent moves, it's tempting to go straight back to your own plan. Stop first and ask what the move attacks, what it stops defending and what it prepares. This takes about five seconds and catches most one-move threats.",
          "Here is a trap that punishes players who skip it. After 1.e4 e5 2.Nf3 Nc6 3.Bc4, Black plays 3...Nd4, and the pawn on e5 looks free. White takes it with 4.Nxe5 and Black answers 4...Qg5.",
        ],
        diagram: {
          moves: "e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5",
          caption: "After 4...Qg5. The queen attacks the knight on e5 and the pawn on g2.",
        },
      },
      {
        paragraphs: [
          "If White sees only the f7 square and plays 5.Nxf7, forking queen and rook, the game ends quickly: 5...Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3 is mate. White looked at his own idea and never asked what the queen was doing on g5.",
          "Asking the question one move earlier helps even more. Why did Black leave the e5 pawn? A calm move such as 4.Nxd4 or 4.c3 avoids the whole problem.",
        ],
      },
      {
        heading: "The checklist before you move",
        list: [
          "Checks: can they check me after this move, and does it hurt?",
          "Captures: what can they take, including the piece I am about to move?",
          "Left behind: what was my piece defending before I moved it?",
          "Undefended pieces: which of my pieces has no protection right now?",
        ],
        paragraphs: [
          "Do this after you have chosen your move and before you play it. If you check first and then change your mind, you have to check again.",
        ],
      },
      {
        heading: "Play slower games for a while",
        paragraphs: [
          "You can't build a checking habit in three-minute games, because there is no time to use it. Play ten minutes or longer for a few weeks. It will feel slow at first. After a while the questions become automatic, and then they come with you into faster games.",
          "Keep a simple count: after each game, write down how many pieces you gave away for nothing. That number is easier to improve than a rating, and it moves first.",
        ],
      },
    ],
    links: [
      { href: "/puzzles/themes/hangingPiece", label: "Practise spotting hanging pieces" },
      { href: "/play", label: "Play a slow game against the computer" },
    ],
  },
  {
    slug: "caro-kann-plans-for-beginners",
    title: "Caro-Kann plans for beginners",
    description: "What to do after the opening moves run out: bishop first, solid pawns, then the ...c5 break.",
    sections: [
      {
        paragraphs: [
          "The Caro-Kann is a good first defence against 1.e4 because the same few ideas work in almost every line. You can play it well without memorising much, as long as you know what you are aiming for.",
          "This article covers the plans. For the exact moves, use the course.",
        ],
      },
      {
        heading: "Plan 1: get the bishop out before ...e6",
        paragraphs: [
          "In the French Defence, Black's light-squared bishop often spends the whole game stuck behind its own pawns. The Caro-Kann avoids that. The bishop goes to f5 or g4 first, and only then do you play ...e6.",
        ],
        diagram: {
          moves: "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2",
          orientation: "black",
          caption: "Advance Variation. The bishop is already outside the pawn chain when ...e6 is played.",
        },
      },
      {
        heading: "Plan 2: break with ...c5",
        paragraphs: [
          "Your position is solid but slightly cramped. If you only make waiting moves, White slowly gains space. The move that changes this is ...c5, attacking the pawn on d4.",
          "In the Advance Variation shown above you can play it at once. In the Classical lines, finish developing and castle first. It can feel odd to move the c-pawn twice, but the position is usually closed enough that you can afford it.",
        ],
      },
      {
        heading: "Plan 3: trade when it helps you",
        paragraphs: [
          "Because White has more space, each trade makes your position easier to play. You need fewer good squares when you have fewer pieces. Trading light-squared bishops on d3 is a typical example in the Classical Variation, since it removes a dangerous attacker.",
          "Your pawn structure has few weak points, so endgames are rarely something to fear.",
        ],
      },
      {
        heading: "One thing to watch",
        paragraphs: [
          "When your bishop leaves c8, nothing guards b7. If White plays Qb3, check whether that pawn is hanging. A queen on b6 or c7, or a knight move that gains time, is normally enough, but you have to notice it.",
          "The other classic accident comes in the 4...Nd7 line. If White has a queen on e2, don't play ...Ngf6 automatically: Nd6 is mate, because the e7 pawn is pinned to your king.",
        ],
        diagram: {
          moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6 Nd6#",
          orientation: "black",
          caption: "Checkmate on move six. The pawn on e7 can't take because it is pinned.",
        },
      },
    ],
    links: [
      { href: "/openings/caro-kann", label: "Open the Caro-Kann course" },
      { href: "/games/deep-blue-kasparov-1997", label: "See how Kasparov lost with it in 19 moves" },
    ],
  },
  {
    slug: "how-to-analyse-your-own-games",
    title: "How to analyse your own games",
    description: "Think first, use the engine second, and leave each game with one lesson you can use.",
    sections: [
      {
        paragraphs: [
          "Turning on an engine and scrolling through the red marks feels like studying, but most of it is gone by the next day. The engine tells you what was wrong. It doesn't tell you why you played it, and that is the part you can fix.",
        ],
      },
      {
        heading: "Step 1: go through it without the engine",
        paragraphs: [
          "Do this soon after the game, while you still remember what you were thinking. Stop at the moments where you weren't sure and write one line about each: what you were worried about, what you wanted to do, and what you missed.",
          "Mark the move where you think the game turned. You will compare it with the engine later.",
        ],
      },
      {
        heading: "Step 2: look at the biggest swings only",
        paragraphs: [
          "Now run the analysis and find the two or three moves where the evaluation changed most. Ignore small inaccuracies. At club level they decide very few games.",
          "For each big swing, cover the engine's answer and try to find the better move yourself. If you can find it when you know something is there, the problem was attention. If you can't, the problem is a pattern you haven't learned yet. Those need different training.",
        ],
      },
      {
        heading: "Step 3: name the mistake",
        list: [
          "I didn't see their threat. Work on your checklist before moving.",
          "I missed a tactic. Note which one, and do that puzzle theme this week.",
          "I didn't know what to do. Look at typical plans in that opening.",
          "I rushed, or ran out of time. Look at where your clock went.",
          "I was winning and lost it. Practise endgames and simple conversions.",
        ],
      },
      {
        heading: "Step 4: write one sentence",
        paragraphs: [
          "End with a single lesson, short enough to remember: for example, \"check b7 before moving my bishop\". Keep these sentences in one place. After ten games read them all together. The one that keeps coming back is what you should train next.",
        ],
      },
      {
        heading: "Which games are worth it?",
        paragraphs: [
          "Long games teach more than fast ones, and losses usually teach more than wins. But don't skip the wins completely. It is common to win a game in which your opponent missed something serious, and you'd rather find that out now.",
        ],
      },
    ],
    links: [
      { href: "/board", label: "Analyse a game" },
      { href: "/report", label: "Get a report on your last 10 or 20 games" },
    ],
  },
  {
    slug: "king-and-pawn-endings",
    title: "King and pawn endings: two ideas you need",
    description: "The rule of the square and the opposition, explained with two simple positions.",
    sections: [
      {
        paragraphs: [
          "When the other pieces are gone, one pawn can win the game. Whether it does depends on a couple of simple rules. Learn these two and you will know whether to trade into a pawn ending or stay away from it.",
        ],
      },
      {
        heading: "The rule of the square",
        paragraphs: [
          "Suppose your pawn is running and your own king is too far away to help. Can the enemy king catch it? You don't need to count move by move. Draw a square from the pawn to the promotion rank, with sides of equal length. If the enemy king can step into that square, it catches the pawn. If not, the pawn queens.",
          "One exception: a pawn on its starting square can move two squares, so draw the square as if it stood one rank further forward.",
        ],
        diagram: {
          fen: "8/8/8/2k5/7P/8/8/K7 b - - 0 1",
          caption: "The square runs from h4 to d4, d8 and h8. Black to move steps onto the d-file and catches the pawn. White to move plays h5 and wins.",
        },
      },
      {
        heading: "The opposition",
        paragraphs: [
          "Now put the kings face to face with one square between them. Whoever has to move must give way. The player who does not have to move is said to have the opposition.",
          "This matters because the attacking king wants to walk in front of its pawn and clear a path. The defender wants to stand in the way.",
        ],
        diagram: {
          fen: "8/8/8/4k3/8/4K3/4P3/8 w - - 0 1",
          caption: "White to move: a draw, because Black keeps facing the white king. Black to move: White wins, because the black king has to step aside.",
        },
      },
      {
        paragraphs: [
          "With Black to move, say 1...Kd5, White goes around the other side with 2.Kf4 and reaches the key squares in front of the pawn. With White to move, 1.Kd3 is met by 1...Kd5 and White gets nowhere.",
          "So king first, pawn second. The most common mistake is pushing the pawn too early. That takes away the squares your own king needs.",
        ],
      },
      {
        heading: "How to use this in a real game",
        paragraphs: [
          "Before you trade the last pieces, picture the board with only kings and pawns. Is there a passed pawn, and can the king catch it? If the kings meet, who has to move? If you can't answer, it is usually safer to keep a piece on the board.",
          "Watch out for rook pawns. With a pawn on the a- or h-file, the defending king only needs to reach the corner in front of it to draw, even if it loses the opposition.",
        ],
      },
    ],
    links: [
      { href: "/endgames", label: "Play these endings against Stockfish" },
      { href: "/puzzles/themes/pawnEndgame", label: "Solve pawn endgame puzzles" },
    ],
  },
  {
    slug: "ten-minute-training-routine",
    title: "A ten-minute training routine",
    description: "What to do with a short daily session, and how to change it as you improve.",
    sections: [
      {
        paragraphs: [
          "Ten minutes a day beats an hour on Sunday, mainly because you keep meeting the same patterns before you forget them. The hard part is deciding what to do with the time. This is a plan you can follow without thinking about it.",
        ],
      },
      {
        heading: "The basic session",
        list: [
          "Two minutes: the daily puzzle, solved without guessing.",
          "Six minutes: puzzles from one theme. Keep the same theme all week.",
          "Two minutes: replay one opening line from memory, then check it.",
        ],
        paragraphs: [
          "Solve slowly. Six careful puzzles teach you more than twenty quick ones, because you practise seeing the whole line. If you get one wrong, spend the next thirty seconds on why.",
        ],
      },
      {
        heading: "Choosing the week's theme",
        paragraphs: [
          "If you are new, go in this order: hanging pieces, forks, pins, back-rank mates. They come up in almost every beginner game. After that, let your own losses choose. If you lost two games to the same idea, that idea is next.",
        ],
      },
      {
        heading: "Once a week, do something longer",
        paragraphs: [
          "Swap one session for a slow game and a proper look at it afterwards. Puzzles tell you that a tactic exists. Games don't, and finding out whether you notice it on your own is the real test.",
          "Every second week, use the time for an endgame drill instead. Basic mates and simple pawn endings are quick to learn and stay with you.",
        ],
      },
      {
        heading: "When you miss a day",
        paragraphs: [
          "Carry on the next day as normal. Don't try to make up the lost session with a double one. A streak is useful if it gets you to the board, and useless if breaking it makes you stop.",
        ],
      },
    ],
    links: [
      { href: "/puzzles/daily", label: "Today's puzzle" },
      { href: "/puzzles/themes", label: "Pick a theme" },
    ],
  },
];

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
