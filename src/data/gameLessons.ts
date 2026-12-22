/** A practical lesson for each famous game, by slug. */
export const GAME_LESSONS: Record<string, string> = {
  "opera-game":
    "Count the developed pieces after move 9. White has two bishops, a knight and the queen in play; Black has a queen that blocks its own bishop and one knight. That gap is why the sacrifice on b5 works. In your own games, when you are well ahead in development and the enemy king is still in the centre, look for a way to open lines at once. If you wait, the lead disappears.",
  "immortal-game":
    "Don't copy the sacrifices, copy the reason for them. Black's queen wins material far away on a1 while the rest of his army is at home. White's remaining pieces are all near the king. When you are tempted by a pawn or rook in the corner, ask how many moves your queen will need to come back.",
  "evergreen-game":
    "The move to study is 19.Rad1, because it isn't a check or a capture. White brings the last piece into the attack before starting the combination. Many attacks fail because they begin one piece short. Before you sacrifice, look for the piece that isn't helping yet and see if you have time to include it.",
  "lasker-bauer":
    "This is a pattern you can reuse. It needs two bishops aimed at the king, a queen that can reach the h-file quickly and a rook that can swing across the third rank. If the rook lift is missing, the king usually escapes. Notice too that Lasker doesn't end with mate: he finishes with 22.Qd7, a simple fork.",
  "game-of-the-century":
    "After giving up the queen, Black wins material back with a series of discovered checks. The knight moves away, takes something, and returns, while the bishop on c4 keeps checking. Play through moves 18 to 23 slowly and count the material after each one. A queen sacrifice is much less frightening when you can add up what comes back.",
  "fischer-spassky-1972-g6":
    "There is no single brilliant move that wins this game. White gets a bishop that is better than Black's knight, opens the position with 20.e4, and then ties Black to defence until nothing can move. Watch how long White waits before 38.Rxf6. When your opponent has no active plan, you don't need to hurry.",
  "kasparovs-immortal":
    "The rook sacrifice works because the black king loses its shelter and every white piece can join in. For your own games, take the smaller lesson: once the king is out, keep giving checks and threats that leave few replies. The fewer choices your opponent has, the easier it is to calculate.",
  "deep-blue-kasparov-1997":
    "One careless pawn move in the opening cost a world champion the game. After 7...h6 the knight takes on e6 and Black's king never finds safety. If you play the Caro-Kann with 4...Nd7, learn this line. More generally, be suspicious of moves that chase a piece before you have checked what it can capture on the way out.",
  "rubinsteins-immortal":
    "Compare the bishops. Black's sit on b7 and b6, both pointing at the white king. White has spent extra moves with his queen and king's bishop to reach the same kind of position. Those lost moves are what Black uses to attack first. In symmetrical positions, being one or two moves ahead is a real advantage.",
  "reti-tartakower":
    "Black's mistake starts with 5...e5, which opens the centre while his king is still there and White has more pieces out. The queen sacrifice then drags the king to the one square where a double check mates. If you are behind in development, keep the centre closed and get your king away first.",
  "gold-coins-game":
    "Test yourself on the final position. The queen on g3 can be taken by the h-pawn, the f-pawn or White's own queen. Work out Black's reply to each before looking anything up. It is a good exercise in checking every capture, including the ones that look absurd.",
  "lasker-thomas":
    "Every white move after the queen sacrifice is a check, and that makes the line easier to calculate than it looks. The king usually has only one or two squares. When you look at a king hunt, follow the checks first and stop only when they run out. If they never run out, you have found the win.",
  "botvinnik-capablanca":
    "Black wins a pawn on the queenside, but it takes his knight far from the action. White uses that time to push in the centre. The bishop and knight sacrifices at the end have one purpose, to let the e-pawn advance. A passed pawn close to promotion can be worth more than two pieces.",
  "tals-knight-sacrifice":
    "Tal's sacrifice was not a proven win, and later analysis found better defences. It worked because White had to solve hard problems with little time. That is worth knowing, and worth using with care: a risky move is most effective when your opponent's position is awkward to play and your own pieces are ready.",
  "larsen-spassky":
    "White's knight moves three times and is then traded, so his kingside has no defenders. Black castles long, throws the h-pawn forward and wins before White finishes developing. If you like flank openings such as 1.b3, the warning is clear: you still have to develop and castle on time.",
  "octopus-knight":
    "Look at what the knight on d3 does. It takes away squares such as c1, e1 and b2, so White's rooks and queen have nowhere useful to go. The bishop on f5 protects it. A strong outpost needs support and must be hard to challenge. When you get one, don't rush to trade the knight for a pawn.",
  "shorts-king-walk":
    "Bringing the king forward with queens on the board is normally a terrible idea. Here it works because White's queen and rooks have taken every active move away from Black. The lesson is to ask which piece isn't helping. When your opponent is completely tied up, that piece can even be the king.",
  "anands-immortal":
    "Black leaves pieces to be taken because he sees that both his bishops can reach open diagonals to the white king. Compare it with Rubinstein's Immortal, played 106 years earlier: the bishops do the same work. Knowing old games gives you patterns, and patterns are what let you find moves like 16...Nde5.",
  "carlsen-karjakin-2016":
    "In the final position White faces mate himself, so only a forcing move will do. The habit that finds 50.Qh6+ is a simple one: when things look desperate, check every check, even the ones that give away your queen. Both captures allow a different mate, by a rook on h8 or on f7.",
  "gukesh-ding-2024":
    "The endgame before move 55 was a draw, but White still had to choose the right trades. Before you exchange the last pieces, work out the pawn endgame that follows. If you can't tell whether it is drawn, keep the pieces on. A king and pawn ending gives you no second chance.",
};
