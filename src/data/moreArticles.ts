import type { Article } from "./articles";

/** Longer guides. Shown after the first five in articles.ts. */
export const MORE_ARTICLES: Article[] = [
  {
    slug: "opening-principles",
    title: "How to play the opening without memorising moves",
    description: "Four habits that get you to a good middlegame against any opening, and what to do when your opponent ignores them.",
    published: "2026-12-27",
    sections: [
      {
        paragraphs: [
          "Opening books are full of long variations, and it is easy to believe you need them. For most players that isn't true. Your opponents will leave the book by move five or six, and then you are both on your own. What helps at that point is knowing what the opening is for.",
          "The opening has one job: getting your pieces ready before the fight begins. If you come out of it with your pieces active, your king safe and no weaknesses, it went well, whatever the name of the variation.",
        ],
      },
      {
        heading: "1. Put a pawn in the centre",
        paragraphs: [
          "The four squares in the middle, e4, d4, e5 and d5, matter because pieces in the centre reach more of the board. A knight on e4 can jump to eight squares. On the edge it has four or fewer.",
          "Start with 1.e4 or 1.d4 and, if your opponent allows it, play both. As Black, either put your own pawn there with 1...e5 or 1...d5, or prepare to attack White's pawns soon.",
        ],
      },
      {
        heading: "2. Bring out a new piece with every move",
        paragraphs: [
          "Knights normally go to f3 and c3, or f6 and c6 for Black. Bishops go where they have an open diagonal. Try not to move the same piece twice before the others are out, unless you win something or have to escape an attack.",
          "Be careful with the queen. If she comes out early, your opponent attacks her with a knight or a pawn, and each of those attacks is a useful move for them and a lost one for you.",
        ],
        diagram: {
          moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6",
          caption: "A healthy opening for both sides. The pieces are coming out and nobody has wasted a move.",
        },
      },
      {
        heading: "3. Castle early",
        paragraphs: [
          "Castling does two things. It takes your king away from the centre, where lines are about to open, and it brings a rook into the game. Aim to do it within the first ten moves.",
          "After castling, leave the pawns in front of your king alone unless you have a good reason. Each step forward opens a hole behind it. One small pawn move to h3 or h6 is usually harmless. Two or three are not.",
        ],
      },
      {
        heading: "4. Connect your rooks",
        paragraphs: [
          "When your minor pieces are developed and your king has castled, move the queen up one or two squares. The rooks now protect each other along the back rank. This is a good sign that the opening is over. Then put a rook on a file that is open, or that will open soon.",
        ],
      },
      {
        heading: "What if they don't follow the rules?",
        paragraphs: [
          "People play strange openings, and that throws a lot of players off. Don't try to punish every odd move at once. First check whether it threatens something. If it doesn't, carry on developing.",
          "The punishment comes later and by itself. If your opponent has moved pawns on the edge while you have developed four pieces, you are ahead. At that point open the position, preferably with a central pawn move. More pieces in play means your attacks arrive first.",
        ],
      },
      {
        heading: "A check before you go on",
        list: [
          "Do I have a pawn, or at least influence, in the centre?",
          "Are both knights and both bishops off their starting squares?",
          "Has my king castled?",
          "Are my rooks connected?",
        ],
        paragraphs: [
          "If one answer is no around move ten, that is your next move. You will be surprised how often this simple list gives you the same choice as a strong player would make.",
        ],
      },
    ],
    links: [
      { href: "/openings", label: "Choose an opening course" },
      { href: "/puzzles/themes/opening", label: "Practise opening tactics" },
    ],
  },
  {
    slug: "stop-scholars-mate",
    title: "How to stop Scholar's Mate and get a better game",
    description: "The four-move checkmate explained, three ways to meet it, and why the attacker usually ends up worse.",
    published: "2026-12-27",
    sections: [
      {
        paragraphs: [
          "Almost everyone loses to Scholar's Mate once. It takes four moves, it needs only a queen and a bishop, and it is very common in beginners' games online. The good news is that once you know what to do, you'll be glad to see it.",
        ],
      },
      {
        heading: "How it works",
        paragraphs: [
          "White aims at f7. At the start of the game that pawn is guarded only by the king, so if two white pieces attack it and nothing else defends it, the queen can take it with checkmate.",
          "The usual order is 1.e4 e5 2.Qh5 Nc6 3.Bc4. If Black now plays the natural 3...Nf6, attacking the queen, White answers 4.Qxf7 and the game is over. The bishop protects the queen, so the king can't take her.",
        ],
        diagram: {
          moves: "e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#",
          orientation: "black",
          caption: "Checkmate after 4.Qxf7. Black attacked the queen but didn't answer the threat.",
        },
      },
      {
        heading: "The best defence against 2.Qh5",
        paragraphs: [
          "First protect the pawn on e5 with 2...Nc6, because the queen is attacking that as well. After 3.Bc4 play 3...g6. The pawn blocks the queen's path to f7 and attacks her at the same time.",
          "White often continues 4.Qf3, renewing the threat along the f-file. Now 4...Nf6 is right, because the knight stands in the way. Next you can play ...Bg7 and castle.",
        ],
        diagram: {
          moves: "e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6",
          orientation: "black",
          caption: "The threat is over. Black has two knights out, and White's queen stands where the knight on g1 would like to go.",
        },
      },
      {
        paragraphs: [
          "Count the developed pieces here. Black has two knights in play and the bishop is about to join them. White has a queen and a bishop, and the queen is taking the knight's best square. White has spent two moves on a threat that is gone.",
        ],
      },
      {
        heading: "Other versions",
        paragraphs: [
          "Sometimes White starts with 2.Bc4 and brings the queen out next, to f3 or h5. The idea is the same. If you have already played ...Nf6, the queen can't go to h5 and the f-file is blocked, so you are safe.",
          "Whatever the order, look at two things whenever an enemy queen comes out early: does she attack f7, and does she attack an unprotected pawn? Deal with those, and then develop with gain of time by attacking her.",
        ],
      },
      {
        heading: "The mistakes to avoid",
        list: [
          "Playing 2...g6 at once. White takes on e5 with check and then wins the rook on h8.",
          "Attacking the queen before you have checked what she threatens.",
          "Moving the king to e7 to protect f7. It works for one move and ruins the rest of your game.",
          "Getting angry and attacking too soon. You are better developed, so you have time.",
        ],
      },
      {
        heading: "Should you play it yourself?",
        paragraphs: [
          "It will win you a few games against new players. The trouble is that it teaches you to hope for a mistake. As soon as your opponents know the defence, you start every game a little worse. If you like attacking f7, play the Italian Game with 2.Nf3 and 3.Bc4 instead. You keep the pressure on the same square and your pieces come out where they belong.",
        ],
      },
    ],
    links: [
      { href: "/puzzles/themes/attackingF2F7", label: "Solve puzzles on f2 and f7" },
      { href: "/openings/italian", label: "Learn the Italian Game" },
    ],
  },
  {
    slug: "how-to-calculate",
    title: "How to calculate: checks, captures, threats",
    description: "A simple order for looking at moves, how far to look, and a famous trap that shows why captures deserve a second look.",
    published: "2026-12-27",
    sections: [
      {
        paragraphs: [
          "Calculation sounds like a talent, something you have or don't have. Most of it is really order. Strong players don't look at everything. They look at the right moves first and stop when the position calms down.",
        ],
      },
      {
        heading: "Start with the forcing moves",
        paragraphs: [
          "A forcing move is one that limits your opponent's answers. There are three kinds, and it helps to look at them in this order.",
        ],
        list: [
          "Checks. The king has to respond, so there are only a few replies.",
          "Captures. Your opponent will usually want to take back.",
          "Threats. If you attack something valuable, they have to deal with it.",
        ],
      },
      {
        paragraphs: [
          "Look at all of them, including the ones that seem pointless. It takes a few seconds to reject a bad check. Skipping a good one can cost you the game. And do the same from your opponent's side: what are their checks, captures and threats after your move?",
        ],
      },
      {
        heading: "Look one move past the capture",
        paragraphs: [
          "The most common calculation error is stopping too early. You see that a piece is protected, decide the capture doesn't work and move on. Here is a classic position where that habit costs the game.",
          "After 1.e4 e5 2.Nf3 d6 3.Bc4 Bg4 4.Nc3 g6, the knight on f3 is pinned to the queen. If it moves, Black takes the queen. Most players would leave it there. But follow the line further: 5.Nxe5 Bxd1 6.Bxf7+ Ke7 7.Nd5 is checkmate.",
        ],
        diagram: {
          moves: "e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#",
          caption: "White gave up the queen and three minor pieces give mate. This is known as Légal's Mate.",
        },
      },
      {
        paragraphs: [
          "Black can do better by taking the knight with 5...dxe5. Then 6.Qxg4 leaves White a pawn ahead. That is the second part of the lesson: a good calculation covers the best reply as well as the greedy one. White's idea works because both answers are fine for White.",
        ],
      },
      {
        heading: "How far should you look?",
        paragraphs: [
          "Until things are quiet, meaning that neither side has a check, a capture or a serious threat left. Sometimes that is two moves and sometimes it is six. If you stop in the middle of an exchange, the count is wrong.",
          "At the end of the line, do two things. Add up the material, and check whether your king and your pieces are safe. If you like what you see, go back to the start and look for the reply you may have missed.",
        ],
      },
      {
        heading: "Don't calculate when you don't need to",
        paragraphs: [
          "In many positions nothing is being attacked and there are no forcing moves worth a look. Long calculation is a waste of time there. Choose a sensible plan, check that your move doesn't lose anything, and play it. Save your energy for the moments when pieces are in contact.",
        ],
      },
      {
        heading: "How to practise",
        list: [
          "Solve puzzles without moving the pieces until you have seen the whole line.",
          "Say the moves to yourself. If you can't name the square, you haven't really seen it.",
          "When you get one wrong, find out whether you missed your move or your opponent's.",
          "Choose puzzles you solve about three times out of four. Harder ones turn into guessing.",
        ],
      },
    ],
    links: [
      { href: "/puzzles/themes/mateIn2", label: "Train with mates in two" },
      { href: "/puzzles/themes/intermezzo", label: "Practise in-between moves" },
    ],
  },
  {
    slug: "when-to-trade-pieces",
    title: "When to trade pieces and when to keep them",
    description: "Equal trades are rarely equal. Five questions that tell you whether an exchange helps you or your opponent.",
    published: "2026-12-27",
    sections: [
      {
        paragraphs: [
          "A bishop for a knight, a rook for a rook: on paper nothing changes. On the board, almost every trade helps one side more than the other. Players who trade out of habit give away small advantages all game long, and often don't notice where the game slipped.",
          "Before you exchange anything, take a few seconds to go through these questions.",
        ],
      },
      {
        heading: "Who is ahead in material?",
        paragraphs: [
          "If you are ahead, trade pieces. An extra knight matters a little when each side has six pieces, and a lot when it is the only piece left. If you are behind, do the opposite and keep the position complicated.",
          "Pawns work the other way round. When you are ahead, keep your pawns, because you need one of them to become a queen. When you are behind, trade pawns, since many endings can't be won without them.",
        ],
        diagram: {
          fen: "4k3/5ppp/8/8/8/4K3/P4PPP/8 w - - 0 1",
          caption: "One extra pawn and nothing else on the board. White wins by running the a-pawn, which drags Black's king away from the other side.",
        },
      },
      {
        heading: "Which piece is better?",
        paragraphs: [
          "Compare the two pieces, not their point values. A bishop stuck behind its own pawns is worth much less than a knight in the middle of the board. Offer your bad pieces for their good ones, and refuse the reverse.",
          "A simple test is to count what each piece attacks right now. If yours hits seven squares and theirs hits two, there is no reason to trade.",
        ],
      },
      {
        heading: "Who has more space?",
        paragraphs: [
          "If your pawns are further back and your pieces are tripping over each other, trades help you breathe. Four pieces fit into a small area more comfortably than six do.",
          "If you are the one with more room, avoid exchanges for a while. Your opponent's pieces have nowhere good to go, and every trade solves a problem for them.",
        ],
      },
      {
        heading: "Whose king is in danger?",
        paragraphs: [
          "Attackers need pieces. If you are attacking, keep them on, above all the queen. If you are under attack, a queen trade is often the easiest way to survive, even if it costs you a slightly worse pawn structure.",
        ],
      },
      {
        heading: "What does the position look like afterwards?",
        paragraphs: [
          "This one gets forgotten most often. When you take something, your opponent takes back, and the piece or pawn that recaptures ends up on a new square. Did you just help it develop? Did a rook get an open file? Did their doubled pawns turn into a strong centre?",
          "A useful habit is to let the other side start the exchange. If you wait, they have to spend the move, and your recapture brings a piece forward.",
        ],
      },
      {
        heading: "Trades that are usually wrong",
        list: [
          "Taking just because you can, when the tension suited you.",
          "Giving up a castled king's best defender, usually the knight on f3 or f6.",
          "Trading your only active rook when you are defending an ending.",
          "Going into a pawn ending without counting it. Those are won or lost by a single move.",
        ],
        paragraphs: [
          "If you can't decide, leave the pieces where they are and improve something else. The exchange will often still be there next move, and maybe on better terms.",
        ],
      },
    ],
    links: [
      { href: "/puzzles/themes/capturingDefender", label: "Practise trades that win material" },
      { href: "/endgames", label: "Learn the endings you are trading into" },
    ],
  },
  {
    slug: "how-to-win-won-games",
    title: "How to win when you are already winning",
    description: "Being a piece up isn't the same as winning. A calm method for turning an advantage into a full point.",
    published: "2026-12-27",
    sections: [
      {
        paragraphs: [
          "You win a knight on move eighteen, feel great, and lose on move forty. Most players know this story from both sides. Turning an advantage into a win is a skill of its own, and it is one of the quickest ways to gain points, because you have already done the hard part.",
        ],
      },
      {
        heading: "First, slow down",
        paragraphs: [
          "Right after you win something, you relax and your opponent wakes up. They have nothing to lose any more, so expect tricks. Take a moment before your next move to look at the whole board: is your king safe, is anything unprotected, what would they love to play?",
          "You don't need brilliant moves from here on. You need moves that give nothing back. If you have two options and one is safer, take that one, even when the other wins faster.",
        ],
      },
      {
        heading: "Remove their chances",
        paragraphs: [
          "Ask what your opponent's best hope is. It might be an attack on your king, a passed pawn or one very active piece. Trade that piece or block that pawn, and the game becomes much easier.",
          "Queens deserve special attention. As long as they are on the board, there can be a perpetual check or a mating threat. If you are ahead and can trade queens without damaging your position, it is nearly always right.",
        ],
      },
      {
        heading: "Trade pieces, keep pawns",
        paragraphs: [
          "Each exchanged piece makes your extra one count for more. But keep enough pawns, because in the end one of them has to become a queen. A bishop or a knight alone can't give mate, so with no pawns left a whole extra piece may be worth nothing.",
        ],
        diagram: {
          fen: "8/5pk1/6p1/1P5p/7P/6P1/5PK1/8 w - - 0 1",
          caption: "The kind of position to aim for. White's passed b-pawn is far from Black's king, so it queens or costs Black the other side of the board.",
        },
      },
      {
        heading: "Use your king and rooks",
        paragraphs: [
          "Once the queens are gone and the big pieces have been traded, your king stops being a weakness. Walk it to the centre. It attacks pawns, supports your own and takes squares away from the enemy king. Many won endings fail only because the king stayed on g1.",
          "Put rooks behind passed pawns or on open files. A rook that has to sit and protect something isn't helping you win.",
        ],
      },
      {
        heading: "Watch out for stalemate",
        paragraphs: [
          "The last trap comes when your opponent has only a king. Before each move, make sure it has at least one legal move, or that you are giving check. This matters most with a queen, because she takes away so many squares.",
          "Learn the mates with a queen and with a rook well enough that you can play them with thirty seconds on the clock. If you know that the ending is easy, you can also trade into it with confidence.",
        ],
      },
      {
        heading: "A short checklist",
        list: [
          "What is their best chance, and can I end it now?",
          "Is there a safe trade?",
          "Is my king safe from checks?",
          "Which of my pieces is doing nothing?",
          "Do I still have a pawn that can queen?",
        ],
      },
    ],
    links: [
      { href: "/endgames/queen-mate", label: "Practise mate with a queen" },
      { href: "/endgames/rook-mate", label: "Practise mate with a rook" },
    ],
  },
  {
    slug: "how-to-make-a-plan",
    title: "What to do when you don't know what to do",
    description: "The opening is over and nothing is being attacked. How to find a useful plan in under a minute.",
    published: "2026-12-27",
    sections: [
      {
        paragraphs: [
          "Everybody knows the feeling. You have developed, you have castled, and now there is no obvious move. This is where a lot of games drift: a pawn push here, a queen move there, and ten moves later the position is worse without a clear mistake.",
          "A plan doesn't have to be deep. It only has to give your next three or four moves the same purpose.",
        ],
      },
      {
        heading: "Check for tactics first",
        paragraphs: [
          "Before you plan anything, make sure there is nothing urgent. Look at checks, captures and threats for both sides. If something is hanging, planning can wait. If not, go on to the next questions.",
        ],
      },
      {
        heading: "Improve your worst piece",
        paragraphs: [
          "This is the most reliable plan in chess. Go through your pieces and find the one that does the least. It might be a knight on the edge, a bishop blocked by its own pawns or a rook that has never moved. Decide where it would like to be and take it there, even if it needs three moves.",
          "The advice is powerful because there is always a worst piece. When you have fixed one, another takes its place, and your position keeps getting better.",
        ],
      },
      {
        heading: "Find a target",
        paragraphs: [
          "Look for something in your opponent's camp that is hard to defend. The best targets can't run away: a backward pawn, an isolated pawn or a square that no pawn can guard any more.",
          "Once you have one, attack it with as many pieces as you can. You may not win it, but the defenders will be tied down, and that gives you chances somewhere else.",
        ],
        diagram: {
          fen: "r2q1rk1/pp2bppp/1nn1b3/8/3P4/2N2N2/PPB2PPP/R1BQ1RK1 b - - 0 1",
          orientation: "black",
          caption: "Black's plan is easy to find here. The pawn on d4 has no neighbours, so Black blocks it on d5 and puts pressure on it.",
        },
      },
      {
        heading: "Let the pawns point the way",
        paragraphs: [
          "Pawns show you where to play. If your pawn chain leans towards the kingside, you usually have more room there, so that is your side. If it leans towards the queenside, play there.",
          "Then ask which pawn move would open the position in your favour. Rooks need open files, and files only open when pawns are exchanged. Preparing one good pawn break is a complete plan by itself.",
        ],
      },
      {
        heading: "Ask what they want",
        paragraphs: [
          "If you still have no idea, look at the board from the other side. What would your opponent play if it were their move? Sometimes the best plan is to stop theirs. If you make their next five moves harder, you've used your time well.",
        ],
      },
      {
        heading: "When nothing works",
        list: [
          "Put a rook on an open or half-open file.",
          "Move your king to a slightly safer square.",
          "Protect something that is loose.",
          "Give your king air with a small pawn move, so there is no back-rank mate.",
        ],
        paragraphs: [
          "None of these will win the game at once, and none will harm you either. The moves to avoid are pawn moves with no purpose. Pieces can come back. Pawns can't.",
        ],
      },
    ],
    links: [
      { href: "/games", label: "See how masters improve their pieces" },
      { href: "/play", label: "Try it in a game against the computer" },
    ],
  },
  {
    slug: "pawn-structure-basics",
    title: "Pawn structure: weak pawns, strong pawns and what to do with them",
    description: "Passed, isolated, doubled and backward pawns in plain language, with a plan for each.",
    published: "2026-12-27",
    sections: [
      {
        paragraphs: [
          "Pieces move around all the time, but pawns stay where they are for long stretches. That makes them the skeleton of the position. If you can read it, you will know which side of the board to play on and which endings to look for.",
          "You only need four terms to start with.",
        ],
      },
      {
        heading: "Passed pawns",
        paragraphs: [
          "A passed pawn has no enemy pawn in front of it, and none on the files next to it that could capture it on the way. Only pieces can stop it. The closer it gets to the last rank, the more pieces are needed.",
          "If you have one, push it when it is safe and support it from behind with a rook. If your opponent has one, block it as early as possible. A knight is the ideal blocker, because it can still jump out and attack from there.",
          "The further the passed pawn is from the other pawns, the better. In an ending it pulls the enemy king away, and your king collects what is left.",
        ],
      },
      {
        heading: "Isolated pawns",
        paragraphs: [
          "An isolated pawn has no friendly pawn on the files beside it, so only pieces can protect it. The square in front of it is a problem as well, since no pawn can chase an enemy piece away from there.",
          "It isn't only a weakness. An isolated pawn on d4 gives you space and open files next to it. The side that has it should keep the pieces on and attack. The other side should trade pieces, block the pawn and win it in the ending.",
        ],
        diagram: {
          fen: "r2q1rk1/pp2bppp/1nn1b3/8/3P4/2N2N2/PPB2PPP/R1BQ1RK1 w - - 0 1",
          caption: "White's d4 pawn is isolated. White has free play for the pieces, and Black has a target and a good square on d5.",
        },
      },
      {
        heading: "Doubled pawns",
        paragraphs: [
          "Doubled pawns are two pawns of the same colour on one file. They can't protect each other, and in endings two of them often do the work of one.",
          "Early in the game they are less serious than their reputation. You get an open file for a rook, and sometimes better control of the centre. Think of them as a price: ask what you got for it. If you got nothing, avoid them.",
        ],
      },
      {
        heading: "Backward pawns",
        paragraphs: [
          "A backward pawn has fallen behind its neighbours and can't move forward safely. It is like an isolated pawn, except that its friends are too far ahead to help.",
          "If the file in front of it is half-open, your opponent will put rooks there. The cure is to push the pawn at the right moment, even if you have to prepare it for a while. If you can get rid of it with one good move, most of your problems disappear.",
        ],
      },
      {
        heading: "Before you push a pawn",
        list: [
          "Which squares will this pawn stop guarding?",
          "Can an enemy knight or bishop settle there?",
          "Does it open a line for me, or for them?",
          "Will I want this pawn back on its old square in ten moves?",
        ],
        paragraphs: [
          "A pawn move is the only kind you can never take back. That isn't a reason to be afraid of them, because you can't open lines without them. It is a reason to spend five more seconds.",
        ],
      },
      {
        heading: "How to practise this",
        paragraphs: [
          "Take one of your own games, go to move twenty and remove all the pieces in your head. Look only at the pawns. Write down each side's weakest pawn and the pawn break you would like to play. Then check what you did in the game. This takes three minutes and quickly changes how you look at a position.",
        ],
      },
    ],
    links: [
      { href: "/puzzles/themes/advancedPawn", label: "Practise with advanced pawns" },
      { href: "/puzzles/themes/pawnEndgame", label: "Solve pawn endings" },
    ],
  },
  {
    slug: "clock-management",
    title: "How to stop losing on time",
    description: "Where the minutes really go, how to split your time, and what to do when only seconds are left.",
    published: "2026-12-27",
    sections: [
      {
        paragraphs: [
          "If you regularly get into good positions and then lose because the clock runs out, more puzzles won't fix it. Time is a resource like material, and you can learn to spend it better.",
        ],
      },
      {
        heading: "Find out where it goes",
        paragraphs: [
          "Open one of your recent games and look at the time used for each move. You will nearly always find two or three moves that swallowed a large part of it. Often those weren't even the difficult ones. They were quiet positions in which you couldn't decide between two moves that were about equally good.",
          "That is the first thing to change. When two moves both look fine, the difference is small. Pick one and go on.",
        ],
      },
      {
        heading: "Split the game into three parts",
        paragraphs: [
          "As a rough guide, use about a fifth of your time for the first ten or twelve moves, about half for the middlegame, and keep the rest for the ending. In a ten-minute game that means around eight minutes left after the opening and three when the queens come off.",
          "If you are far behind that in the opening, the reason is usually that you are working out moves you could have known. Learn the first six or seven moves of one opening for each colour. That alone can save you a minute a game.",
        ],
      },
      {
        heading: "Think in their time",
        paragraphs: [
          "While your opponent is thinking, don't stare at the move you hope for. Use the time for general questions that don't depend on their reply. Which of my pieces is badly placed? What is weak? What is their plan?",
          "When they move, first check what it threatens. Then you can start on concrete moves with half the work already done.",
        ],
      },
      {
        heading: "Spend it where it matters",
        list: [
          "When pieces are in contact and captures are possible.",
          "Before a sacrifice or any decision you can't take back.",
          "Before trading into an ending.",
          "When your opponent plays something you don't understand.",
        ],
        paragraphs: [
          "Everywhere else, play sensible moves at a steady pace. Taking thirty seconds on five critical moves is better than taking fifteen on every one.",
        ],
      },
      {
        heading: "When you are nearly out of time",
        paragraphs: [
          "Keep it simple. Protect your pieces, avoid long lines and make moves your opponent has to answer. A safe check gives you a moment to think and costs you very little.",
          "Don't start hunting for the best move. With ten seconds left, a decent move played now beats a great one played too late. On most sites you can also set a premove, so use it when the reply is obvious, for example in a recapture.",
          "Know your basic mates by heart. Many players flag with a queen against a bare king, only because they have to work it out from the beginning.",
        ],
      },
      {
        heading: "Choose the right time control",
        paragraphs: [
          "If you want to improve, play some games that are long enough to think in. Ten or fifteen minutes with a few seconds added per move is a good balance. The added seconds mean you can always finish a won position.",
          "Fast games are fun, and they test what you already know. They just aren't where you learn new things. If all your games are three minutes long, most of your moves are guesses, and guessing is what you are training.",
        ],
      },
    ],
    links: [
      { href: "/puzzles/rush", label: "Practise quick decisions in Puzzle Rush" },
      { href: "/report", label: "See how you use your time in your own games" },
    ],
  },
  {
    slug: "basic-checkmates-in-order",
    title: "The basic checkmates, and the order to learn them in",
    description: "Which mates you really need, which can wait, and the patterns that finish middlegames.",
    published: "2026-12-27",
    sections: [
      {
        paragraphs: [
          "Knowing how to finish is the most practical knowledge in chess. It changes the rest of your game too. If you are sure you can win with an extra queen, you will be happy to push a pawn. If you aren't, you will hesitate.",
          "There are many named mates, and you don't have to learn them all at once. This order puts the useful ones first.",
        ],
      },
      {
        heading: "First: two rooks, or a queen and a rook",
        paragraphs: [
          "The ladder is the easiest. The two pieces take turns giving check on neighbouring ranks and push the king to the edge. You don't need your own king. The only thing to remember is to move a rook to the far side when the king comes close.",
        ],
      },
      {
        heading: "Second: king and queen",
        paragraphs: [
          "This is the one you will use most often, because promoted pawns become queens. Use the queen to shut the king in, walk your own king over, and give mate with its support. Be careful near the corners, where stalemate happens.",
        ],
        diagram: {
          fen: "4k3/4Q3/4K3/8/8/8/8/8 b - - 0 1",
          caption: "The standard finish. The queen stands right in front of the king, and White's own king protects her.",
        },
      },
      {
        heading: "Third: king and rook",
        paragraphs: [
          "It takes longer and needs both pieces. The key picture is the two kings standing opposite each other with one square between them, and then a rook check from the side. Practise it until you can do it in about twenty moves without help.",
        ],
      },
      {
        heading: "Then: the mates that end middlegames",
        paragraphs: [
          "Most games don't last until there is only a king left. They end with a pattern against a castled king. Learn to recognise these four, both to play them and to avoid them.",
        ],
        list: [
          "Back-rank mate: the king is locked in by its own pawns and a rook or queen lands on the last rank.",
          "Queen on h7 or h2: a second piece, often a bishop or a knight, supports her.",
          "Smothered mate: a knight checks a king that is surrounded by its own pieces.",
          "Opera mate: a rook on the back rank, protected by a bishop.",
        ],
      },
      {
        paragraphs: [
          "For each one, remember two things: which squares the king is missing, and which piece gives the check. When you see part of the pattern in a game, look for a way to add the rest.",
        ],
      },
      {
        heading: "What can wait",
        paragraphs: [
          "Two bishops against a king is a nice exercise in teamwork, but you will rarely need it. Bishop and knight is hard even for experienced players and comes up perhaps once in many hundreds of games. Leave it until you enjoy endings for their own sake.",
          "Two knights can't force mate against a bare king at all, so if that is what you have left, it is a draw with correct play. The same goes for a single bishop or knight. Keep this in mind before you trade your last pawn.",
        ],
      },
      {
        heading: "How to practise",
        paragraphs: [
          "Play each basic mate against the computer five times in a row without a mistake. Then come back a week later and do it once more. If you can still do it quickly, it will stay with you.",
          "For the patterns, short puzzles work best. Do ten of the same kind in a row, so that your eye learns the shape. After that, mix them.",
        ],
      },
    ],
    links: [
      { href: "/endgames/two-rooks-mate", label: "Start with the rook ladder" },
      { href: "/puzzles/themes/backRankMate", label: "Practise back-rank mates" },
      { href: "/puzzles/themes/smotheredMate", label: "Practise smothered mates" },
    ],
  },
  {
    slug: "first-opening-repertoire",
    title: "How to build your first opening repertoire",
    description: "One opening as White, two answers as Black, and how to learn them without drowning in theory.",
    published: "2026-12-27",
    sections: [
      {
        paragraphs: [
          "A repertoire is simply the set of openings you have decided to play. Its purpose is to save you work. If you play the same positions again and again, you start to understand them, and your losses teach you something you can use the next day.",
          "You need three things: one opening as White, one answer to 1.e4 and one answer to 1.d4.",
        ],
      },
      {
        heading: "As White: choose a style",
        paragraphs: [
          "If you like open positions with quick development, start with 1.e4 and the Italian Game: 2.Nf3 and 3.Bc4. The moves make sense by themselves, and you learn to attack along open lines.",
          "If you prefer a calm set-up you can play against nearly anything, try the London System: a pawn on d4, a bishop on f4, pawns on e3 and c3. You learn one structure and use it all the time. The price is that you put less pressure on Black at the beginning.",
        ],
        diagram: {
          moves: "d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2",
          caption: "The London set-up. The bishop comes out before the pawn goes to e3, so it isn't shut in.",
        },
      },
      {
        heading: "As Black against 1.e4",
        paragraphs: [
          "The classical choice is 1...e5. You fight for the centre straight away and learn the basic ideas of open games. You will meet many different openings, though, so be ready for some surprises.",
          "The Caro-Kann, 1...c6, is more compact. The same plans work in most lines and your king is usually safe. It is a good choice if you don't have much time to study.",
          "The Sicilian, 1...c5, is the most popular reply among strong players. It also has the most theory. You can start with it, but expect some rough games while you learn.",
        ],
      },
      {
        heading: "As Black against 1.d4",
        paragraphs: [
          "Start with 1...d5. After 2.c4 you can hold the centre with 2...e6 or with 2...c6, which is the Slav. If you already play the Caro-Kann, the Slav will feel familiar, because the pawn structures are related.",
          "The King's Indian is an alternative for players who like to attack. You let White build a big centre and strike back later. It is exciting, but less forgiving if you don't know the plans.",
        ],
      },
      {
        heading: "How to learn an opening",
        list: [
          "Learn the first six or seven moves of the main line, and the reason for each.",
          "Learn where each piece normally goes.",
          "Learn one plan for the middlegame.",
          "Learn one trap to avoid.",
          "Then play it. Ten games will teach you more than another evening of variations.",
        ],
      },
      {
        heading: "After each game",
        paragraphs: [
          "Look up the first move where you or your opponent left what you know. Add just that one move to your repertoire. In a few months you will have built up exactly the knowledge your opponents ask of you, and nothing you don't need.",
          "Keep the losses in perspective. If you lose because you left a rook hanging on move thirty, your opening wasn't the problem, and changing it won't help.",
        ],
      },
      {
        heading: "When should you switch?",
        paragraphs: [
          "Give an opening at least thirty games. If you still dislike the positions after that, try something else. Don't switch because of one bad loss, or because you watched an exciting video. Players who change openings every week are always beginners in all of them.",
        ],
      },
    ],
    links: [
      { href: "/openings/italian", label: "Italian Game course" },
      { href: "/openings/london", label: "London System course" },
      { href: "/openings/caro-kann", label: "Caro-Kann course" },
      { href: "/openings/slav", label: "Slav Defence course" },
    ],
  },
];
