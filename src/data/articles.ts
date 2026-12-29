import { MORE_ARTICLES } from "./moreArticles";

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
  /** YYYY-MM-DD. Set `updated` when you change what an article says. */
  published: string;
  updated?: string;
  sections: ArticleSection[];
  links: { href: string; label: string }[];
}

export const ARTICLES: Article[] = [
  {
    slug: "stop-blundering-pieces",
    title: "How to stop blundering pieces",
    description: "A short checklist to run before every move, with an opening trap that shows why it works.",
    published: "2026-12-22",
    updated: "2026-12-27",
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
      {
        heading: "Learn what a loose piece looks like",
        paragraphs: [
          "A piece with no protection isn't lost yet, but it is where most tactics begin. A fork needs two targets, and an undefended piece is an easy one. The same is true of pins, skewers and discovered attacks.",
          "So don't wait until something is attacked. Every few moves, look over your own army and count the pieces nobody is guarding. If there are two or more, spend a move tidying up. Then do the same for your opponent. Their loose pieces tell you where to look for your own chances.",
          "Queens and rooks deserve extra care. Being protected doesn't help them much, because a bishop or a pawn that attacks them wins material anyway. For those pieces, ask if anything cheaper can reach them.",
        ],
      },
      {
        heading: "The moments when it usually happens",
        list: [
          "Right after a trade, when the piece that did the protecting has disappeared.",
          "When you are winning and start to relax.",
          "When you are excited about an attack and stop looking at your own side of the board.",
          "Just after your opponent plays something you didn't expect.",
        ],
        paragraphs: [
          "If you recognise one of these, take ten extra seconds. You don't need to think harder on every move, only on the ones where mistakes tend to gather.",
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
    published: "2026-12-22",
    updated: "2026-12-27",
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
      {
        heading: "Where the pieces go",
        list: [
          "Light-squared bishop: f5 or g4, before the pawn goes to e6.",
          "King's knight: f6 in the Classical lines. In the Advance Variation White's pawn on e5 covers f6, so use e7 and then f5 or g6.",
          "Queen's knight: d7 supports the other knight and the ...c5 break. After White's pawn goes to e5, c6 is often better once the c-pawn has moved.",
          "Dark-squared bishop: e7 or d6, depending on what White is doing on the kingside.",
          "Queen: c7 or b6. On b6 it guards b7 and attacks d4 and b2.",
        ],
        paragraphs: [
          "You won't get this set-up in every game, but if you know the normal squares you will rarely be out of ideas. When you aren't sure what to play, find the piece that isn't on its square yet.",
        ],
      },
      {
        heading: "Is the Caro-Kann right for you?",
        paragraphs: [
          "It suits you if you like clear plans and don't mind defending for a while. White usually has a little more room, and some lines ask you to be patient. In return, you get a structure without real holes and you seldom lose in fifteen moves.",
          "If you want open positions with early attacks, you may be happier answering 1.e4 with 1...e5. There is no wrong choice at club level. Pick one, play it for a few months, and let your own games show you what to study next.",
        ],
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
    published: "2026-12-22",
    updated: "2026-12-27",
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
      {
        heading: "An example of what this looks like",
        paragraphs: [
          "Say you lost a rook on move 24. The engine shows a big drop and suggests a different rook move. If you stop there, the lesson is \"don't play that move\", and you will never see that position again.",
          "Go one step further. Why did you put the rook there? Perhaps you wanted to double on the open file and didn't check what the enemy knight could reach. Then the mistake isn't about rooks. It is about forgetting forks when you are busy with your own plan. That is a lesson you can use in your next game, whatever the opening.",
        ],
      },
      {
        heading: "What the engine is bad at telling you",
        paragraphs: [
          "An engine has no idea how hard a move is to find. It might mark your move as a mistake because of a six-move line that nobody at your level would see. You can ignore those with a clear conscience.",
          "It also calls a position equal when one side has a much easier time playing it. If the evaluation says 0.0 but you felt under pressure for ten moves, trust that feeling and ask how you ended up there.",
          "Finally, look at the clock. A move that took two seconds and lost a piece tells you something different from a move that took four minutes and lost a piece.",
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
    published: "2026-12-22",
    updated: "2026-12-27",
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
      {
        heading: "Key squares: the shortcut",
        paragraphs: [
          "Once you understand the opposition, there is a quicker way to judge many of these endings. Every pawn that isn't on the edge has key squares. If your king reaches one of them, you win, no matter who is to move.",
          "For a pawn on the second, third or fourth rank, the key squares are the three squares two ranks in front of it: directly ahead, and one to each side. With a pawn on e2 they are d4, e4 and f4. With a pawn on e4 they are d6, e6 and f6.",
          "This is why the king goes first. You are racing for those squares, and the pawn only changes where they are.",
        ],
      },
      {
        heading: "Spare moves decide close games",
        paragraphs: [
          "When there are more pawns on the board, both sides often reach a point where neither king wants to move. The player who still has a harmless pawn move can pass the turn, and the other has to give way.",
          "So don't use up your pawn moves without a reason. A pawn on its starting square is especially useful, because it can move one square or two, and you can choose which one puts your opponent on the wrong foot.",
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
    published: "2026-12-22",
    updated: "2026-12-27",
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
      {
        heading: "Adjusting it to your level",
        paragraphs: [
          "If you are new to the game, spend most of the time on one-move and two-move puzzles. You want them to become obvious. Learn the mates with a queen and with two rooks, and leave opening study for later.",
          "If you already play regularly and know the basic tactics, give more time to your own games. Two sessions a week on one lost game will show you more than another hundred puzzles. Add rook endings, since they turn up more than any others.",
          "Once puzzles start to feel easy, don't go faster. Move up a level, and make yourself see the full line before you touch a piece.",
        ],
      },
      {
        heading: "How to tell whether it is working",
        paragraphs: [
          "Ratings go up and down for reasons that have nothing to do with training, so don't check yours every day. Compare month with month instead.",
          "Better signs are smaller. You notice a fork in your own game that you have practised. You stop losing pieces in one move. You know what to do when only pawns are left. When those things happen, the rating follows, normally a few weeks later.",
          "If nothing has changed after a month, change the content and keep the habit. Look at your last ten losses, find the most common reason, and use the six-minute block for that.",
        ],
      },
    ],
    links: [
      { href: "/puzzles/daily", label: "Today's puzzle" },
      { href: "/puzzles/themes", label: "Pick a theme" },
    ],
  },
  ...MORE_ARTICLES,
];

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
