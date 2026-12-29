import { parseAnnotatedLine as line, type AnnotatedMove } from "@/lib/chess/annotated";

export interface FamousGame {
  slug: string;
  title: string;
  white: string;
  black: string;
  year: number;
  event: string;
  opening: string;
  result: "1-0" | "0-1" | "1/2-1/2";
  /** Players this game is listed under (filter chips). */
  featuring: string[];
  /** One-line hook shown on cards. */
  hook: string;
  /** Why the game is famous (shown above the board). */
  story: string[];
  /** How the game ended, shown at the final move. */
  ending: string;
  moves: AnnotatedMove[];
  /** Set when the game began from a custom position. */
  startFen?: string;
  /** Ply indexes (0-based) of the key moments, for the "jump to" buttons. */
  highlights: { ply: number; label: string }[];
  source: string;
}

function ply(moves: AnnotatedMove[], san: string, occurrence = 1): number {
  let seen = 0;
  const i = moves.findIndex((m) => m.san === san && ++seen === occurrence);
  if (i < 0) throw new Error(`Move ${san} not found`);
  return i;
}

function game(g: Omit<FamousGame, "highlights"> & { highlights: [string, string][] }): FamousGame {
  return { ...g, highlights: g.highlights.map(([san, label]) => ({ ply: ply(g.moves, san), label })) };
}

export const FAMOUS_GAMES: FamousGame[] = [
  game({
    slug: "opera-game",
    title: "The Opera Game",
    white: "Paul Morphy",
    black: "Duke Karl of Brunswick & Count Isouard",
    year: 1858,
    event: "Paris, at the opera",
    opening: "Philidor Defence",
    result: "1-0",
    featuring: ["Paul Morphy"],
    hook: "Morphy plays in an opera box and shows how fast development wins.",
    story: [
      "Morphy played this game against two aristocrats who were consulting together, in the Duke's box during a performance at the Paris opera.",
      "It is the textbook example of development: every white move brings a new piece into play while Black's pieces stay at home.",
    ],
    ending: "Checkmate with a rook, supported by the bishop — Black's queen and kingside pieces never joined the game.",
    moves: line(`
      1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 {Two threats on f7.}
      Nf6 7. Qb3 {Attacking f7 and b7 at once.}
      Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5! {Morphy gives a knight to open lines against the uncastled king.}
      cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7! {Another sacrifice to remove a defender.}
      Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+!! {The queen sacrifice that forces mate.}
      Nxb8 17. Rd8# {Mate with the last two pieces.}
    `),
    highlights: [
      ["Nxb5!", "Knight sacrifice"],
      ["Qb8+!!", "Queen sacrifice"],
      ["Rd8#", "Checkmate"],
    ],
    source: "https://en.wikipedia.org/wiki/Opera_Game",
  }),
  game({
    slug: "immortal-game",
    title: "The Immortal Game",
    white: "Adolf Anderssen",
    black: "Lionel Kieseritzky",
    year: 1851,
    event: "London (casual game)",
    opening: "King's Gambit",
    result: "1-0",
    featuring: ["Adolf Anderssen"],
    hook: "Anderssen gives away a bishop, both rooks and his queen — and mates.",
    story: [
      "Played in London in 1851 as a casual game during the first international tournament, it became the symbol of the romantic era of chess.",
      "White sacrifices almost everything to get his minor pieces around Black's king. Kieseritzky reported resigning earlier; the famous finish shown here is the one usually given.",
    ],
    ending: "Mate by a bishop while White has given up both rooks and the queen.",
    moves: line(`
      1. e4 e5 2. f4 {The King's Gambit.}
      exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6 7. d3 Nh5 8. Nh4 Qg5 9. Nf5 c6 10. g4 Nf6
      11. Rg1! {Anderssen lets the bishop go to keep the attack.}
      cxb5 12. h4 Qg6 13. h5 Qg5 14. Qf3 Ng8 15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2
      18. Bd6! {Offering both rooks.}
      Bxg1 19. e5 Qxa1+ 20. Ke2 Na6 21. Nxg7+ Kd8 22. Qf6+!! {The queen goes too.}
      Nxf6 23. Be7# {Three minor pieces mate a king surrounded by its own army.}
    `),
    highlights: [
      ["Rg1!", "Bishop given up"],
      ["Bd6!", "Both rooks offered"],
      ["Qf6+!!", "Queen sacrifice"],
      ["Be7#", "Checkmate"],
    ],
    source: "https://en.wikipedia.org/wiki/Immortal_Game",
  }),
  game({
    slug: "evergreen-game",
    title: "The Evergreen Game",
    white: "Adolf Anderssen",
    black: "Jean Dufresne",
    year: 1852,
    event: "Berlin (casual game)",
    opening: "Evans Gambit",
    result: "1-0",
    featuring: ["Adolf Anderssen"],
    hook: "A quiet rook move, a queen sacrifice and a bishop mate.",
    story: [
      "Steinitz called it the 'evergreen in Anderssen's laurel wreath', and the name stuck.",
      "White ignores Black's threats on his own king and finds a forced mate through the open files.",
    ],
    ending: "Double check, then mate with the bishop.",
    moves: line(`
      1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 {The Evans Gambit: a pawn for fast development.}
      Bxb4 5. c3 Ba5 6. d4 exd4 7. O-O d3 8. Qb3 Qf6 9. e5 Qg6 10. Re1 Nge7 11. Ba3 b5 12. Qxb5 Rb8
      13. Qa4 Bb6 14. Nbd2 Bb7 15. Ne4 Qf5 16. Bxd3 Qh5 17. Nf6+! gxf6 18. exf6 Rg8
      19. Rad1!! {A quiet move that allows ...Qxf3 — but White's attack is faster.}
      Qxf3 20. Rxe7+! Nxe7 21. Qxd7+!! {The queen sacrifice.}
      Kxd7 22. Bf5+ {Double check.}
      Ke8 23. Bd7+ Kf8 24. Bxe7#
    `),
    highlights: [
      ["Rad1!!", "The quiet move"],
      ["Qxd7+!!", "Queen sacrifice"],
      ["Bxe7#", "Checkmate"],
    ],
    source: "https://en.wikipedia.org/wiki/Evergreen_Game",
  }),
  game({
    slug: "lasker-bauer",
    title: "The Double Bishop Sacrifice",
    white: "Emanuel Lasker",
    black: "Johann Bauer",
    year: 1889,
    event: "Amsterdam",
    opening: "Bird's Opening",
    result: "1-0",
    featuring: ["Emanuel Lasker"],
    hook: "The future world champion sacrifices both bishops to strip the king.",
    story: [
      "Lasker sacrificed both bishops on h7 and g7 to break open Black's castled king. The idea is now known as the Lasker–Bauer combination.",
      "After the sacrifices, a rook lift and a queen fork win back the material with interest.",
    ],
    ending: "White won the material back and more; Black resigned.",
    moves: line(`
      1. f4 d5 2. e3 Nf6 3. b3 e6 4. Bb2 Be7 5. Bd3 b6 6. Nc3 Bb7 7. Nf3 Nbd7 8. O-O O-O
      9. Ne2 c5 10. Ng3 Qc7 11. Ne5 Nxe5 12. Bxe5 Qc6 13. Qe2 a6 14. Nh5 Nxh5
      15. Bxh7+! {The first bishop.}
      Kxh7 16. Qxh5+ Kg8 17. Bxg7! {The second bishop.}
      Kxg7 18. Qg4+ Kh7 19. Rf3 {The rook joins the attack.}
      e5 20. Rh3+ Qh6 21. Rxh6+ Kxh6 22. Qd7! {A fork of both bishops wins material back.}
      Bf6 23. Qxb7 Kg7 24. Rf1 Rab8 25. Qd7 Rfd8 26. Qg4+ Kf8 27. fxe5 Bg7 28. e6 Rb7 29. Qg6 f6
      30. Rxf6+ Bxf6 31. Qxf6+ Ke8 32. Qh8+ Ke7 33. Qg7+ Kxe6 34. Qxb7 Rd6 35. Qxa6 d4 36. exd4 cxd4
      37. h4 d3 38. Qxd3
    `),
    highlights: [
      ["Bxh7+!", "First bishop"],
      ["Bxg7!", "Second bishop"],
      ["Qd7!", "The fork"],
    ],
    source: "https://en.wikipedia.org/wiki/Lasker_versus_Bauer,_Amsterdam,_1889",
  }),
  game({
    slug: "game-of-the-century",
    title: "The Game of the Century",
    white: "Donald Byrne",
    black: "Bobby Fischer",
    year: 1956,
    event: "Rosenwald Memorial, New York",
    opening: "Grünfeld Defence",
    result: "0-1",
    featuring: ["Bobby Fischer"],
    hook: "13-year-old Fischer sacrifices his queen against a top US master.",
    story: [
      "Bobby Fischer was 13 when he played this game at the Marshall Chess Club in New York.",
      "With 17...Be6 he gives up his queen for a crushing attack, then collects so much material that his pieces mate the white king.",
    ],
    ending: "A rook mate on c2, delivered by a swarm of minor pieces.",
    moves: line(`
      1. Nf3 Nf6 2. c4 g6 3. Nc3 Bg7 4. d4 O-O 5. Bf4 d5 6. Qb3 dxc4 7. Qxc4 c6 8. e4 Nbd7 9. Rd1 Nb6
      10. Qc5 Bg4 11. Bg5 Na4! {A shocking knight move that starts the fireworks.}
      12. Qa3 Nxc3 13. bxc3 Nxe4 14. Bxe7 Qb6 15. Bc4 Nxc3 16. Bc5 Rfe8+ 17. Kf1
      Be6!! {Fischer leaves his queen to be taken.}
      18. Bxb6 Bxc4+ 19. Kg1 Ne2+ 20. Kf1 Nxd4+ 21. Kg1 Ne2+ 22. Kf1 Nc3+ 23. Kg1 axb6
      {A windmill of checks: Black has won a rook, two bishops and a pawn for the queen.}
      24. Qb4 Ra4 25. Qxb6 Nxd1 26. h3 Rxa2 27. Kh2 Nxf2 28. Re1 Rxe1 29. Qd8+ Bf8 30. Nxe1 Bd5
      31. Nf3 Ne4 32. Qb8 b5 33. h4 h5 34. Ne5 Kg7 35. Kg1 Bc5+ 36. Kf1 Ng3+ 37. Ke1 Bb4+ 38. Kd1 Bb3+
      39. Kc1 Ne2+ 40. Kb1 Nc3+ 41. Kc1 Rc2#
    `),
    highlights: [
      ["Na4!", "The spark"],
      ["Be6!!", "Queen sacrifice"],
      ["Rc2#", "Checkmate"],
    ],
    source: "https://en.wikipedia.org/wiki/The_Game_of_the_Century_(chess)",
  }),
  game({
    slug: "fischer-spassky-1972-g6",
    title: "Fischer's Masterpiece",
    white: "Bobby Fischer",
    black: "Boris Spassky",
    year: 1972,
    event: "World Championship, Reykjavík, game 6",
    opening: "Queen's Gambit Declined",
    result: "1-0",
    featuring: ["Bobby Fischer"],
    hook: "Fischer opens 1.c4 and plays a flawless positional game.",
    story: [
      "Fischer almost always opened with 1.e4, so 1.c4 in the match of the century was a surprise.",
      "He won with smooth positional play — and Spassky is said to have joined the audience in applauding at the end.",
    ],
    ending: "Black resigned: the e-pawn and White's pieces are unstoppable.",
    moves: line(`
      1. c4 {A rare first move for Fischer.}
      e6 2. Nf3 d5 3. d4 Nf6 4. Nc3 Be7 5. Bg5 O-O 6. e3 h6 7. Bh4 b6 8. cxd5 Nxd5 9. Bxe7 Qxe7
      10. Nxd5 exd5 11. Rc1 Be6 12. Qa4 c5 13. Qa3 Rc8 14. Bb5 a6 15. dxc5 bxc5 16. O-O Ra7 17. Be2 Nd7
      18. Nd4 Qf8 19. Nxe6 fxe6 20. e4! {Opening the position for White's bishop and rooks.}
      d4 21. f4 Qe7 22. e5 Rb8 23. Bc4 Kh8 24. Qh3 Nf8 25. b3 a5 26. f5 exf5 27. Rxf5 Nh7 28. Rcf1 Qd8
      29. Qg3 Re7 30. h4 Rbb7 31. e6 Rbc7 32. Qe5 Qe8 33. a4 Qd8 34. R1f2 Qe8 35. R2f3 Qd8 36. Bd3 Qe8
      37. Qe4 Nf6 38. Rxf6! {The final breakthrough.}
      gxf6 39. Rxf6 Kg8 40. Bc4 Kh8 41. Qf4
    `),
    highlights: [
      ["c4", "A surprise"],
      ["e4!", "The breakthrough"],
      ["Rxf6!", "Exchange sacrifice"],
    ],
    source: "https://en.wikipedia.org/wiki/World_Chess_Championship_1972",
  }),
  game({
    slug: "kasparovs-immortal",
    title: "Kasparov's Immortal",
    white: "Garry Kasparov",
    black: "Veselin Topalov",
    year: 1999,
    event: "Wijk aan Zee",
    opening: "Pirc Defence",
    result: "1-0",
    featuring: ["Garry Kasparov"],
    hook: "A rook sacrifice starts a king hunt across the whole board.",
    story: [
      "Kasparov's 24.Rxd4!! is one of the most famous moves ever played: the black king is chased from b8 all the way to d1.",
      "Many of the winning lines were so deep that even computers of the time struggled to find them.",
    ],
    ending: "Topalov resigned: the king is caught on White's side of the board.",
    moves: line(`
      1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be3 Bg7 5. Qd2 c6 6. f3 b5 7. Nge2 Nbd7 8. Bh6 Bxh6 9. Qxh6 Bb7
      10. a3 e5 11. O-O-O Qe7 12. Kb1 a6 13. Nc1 O-O-O 14. Nb3 exd4 15. Rxd4 c5 16. Rd1 Nb6 17. g3 Kb8
      18. Na5 Ba8 19. Bh3 d5 20. Qf4+ Ka7 21. Rhe1 d4 22. Nd5 Nbxd5 23. exd5 Qd6
      24. Rxd4!! {The rook sacrifice that starts the king hunt.}
      cxd4 25. Re7+ Kb6 26. Qxd4+ Kxa5 27. b4+ Ka4 28. Qc3 Qxd5 29. Ra7 Bb7 30. Rxb7 Qc4 31. Qxf6 Kxa3
      32. Qxa6+ Kxb4 33. c3+ Kxc3 34. Qa1+ Kd2 35. Qb2+ Kd1 {The black king has walked to White's back rank.}
      36. Bf1 Rd2 37. Rd7 Rxd7 38. Bxc4 bxc4 39. Qxh8 Rd3 40. Qa8 c3 41. Qa4+ Ke1 42. f4 f5 43. Kc1 Rd2 44. Qa7
    `),
    highlights: [
      ["Rxd4!!", "Rook sacrifice"],
      ["Kd1", "King on d1"],
      ["Qa7", "Final position"],
    ],
    source: "https://en.wikipedia.org/wiki/Kasparov%27s_Immortal",
  }),
  game({
    slug: "deep-blue-kasparov-1997",
    title: "Deep Blue Beats the Champion",
    white: "Deep Blue",
    black: "Garry Kasparov",
    year: 1997,
    event: "IBM rematch, New York, game 6",
    opening: "Caro-Kann Defence",
    result: "1-0",
    featuring: ["Garry Kasparov", "Deep Blue"],
    hook: "The game that made a computer the winner of a match against the world champion.",
    story: [
      "This deciding game made IBM's Deep Blue the first computer to beat a reigning world champion in a match.",
      "Kasparov played 7...h6, allowing a known knight sacrifice on e6. The machine took the chance and Kasparov resigned after only 19 moves.",
    ],
    ending: "Kasparov resigned: Black's king and pieces are hopelessly tied up.",
    moves: line(`
      1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Nd7 5. Ng5 Ngf6 6. Bd3 e6 7. N1f3 h6? {This allows a known sacrifice.}
      8. Nxe6! {The knight sacrifice.}
      Qe7 9. O-O fxe6 10. Bg6+ Kd8 {Black's king is stuck in the centre.}
      11. Bf4 b5 12. a4 Bb7 13. Re1 Nd5 14. Bg3 Kc8 15. axb5 cxb5 16. Qd3 Bc6 17. Bf5 exf5 18. Rxe7 Bxe7 19. c4
    `),
    highlights: [
      ["h6?", "The mistake"],
      ["Nxe6!", "Knight sacrifice"],
      ["c4", "Kasparov resigns"],
    ],
    source: "https://en.wikipedia.org/wiki/Deep_Blue_versus_Garry_Kasparov",
  }),
  game({
    slug: "rubinsteins-immortal",
    title: "Rubinstein's Immortal",
    white: "Georg Rotlewi",
    black: "Akiba Rubinstein",
    year: 1907,
    event: "Łódź",
    opening: "Tarrasch Defence",
    result: "0-1",
    featuring: ["Akiba Rubinstein"],
    hook: "Black offers his queen and both rooks at once.",
    story: [
      "Rubinstein's bishops look straight at White's king, and he sacrifices almost everything else to open the diagonals.",
      "The combination from move 20 is one of the most admired in chess history.",
    ],
    ending: "White resigned: ...Rxh2 mate cannot be stopped.",
    moves: line(`
      1. d4 d5 2. Nf3 e6 3. e3 c5 4. c4 Nc6 5. Nc3 Nf6 6. dxc5 Bxc5 7. a3 a6 8. b4 Bd6 9. Bb2 O-O 10. Qd2 Qe7
      11. Bd3 dxc4 12. Bxc4 {White has lost time with the queen and bishop.}
      b5 13. Bd3 Rd8 14. Qe2 Bb7 15. O-O Ne5 16. Nxe5 Bxe5 17. f4 Bc7 18. e4 Rac8 19. e5 Bb6+ 20. Kh1 Ng4! {The attack begins.}
      21. Be4 Qh4 22. g3 Rxc3!! {Ignoring the attack on the queen.}
      23. gxh4 Rd2!! {Now both rooks and the queen are offered.}
      24. Qxd2 Bxe4+ 25. Qg2 Rh3 {A quiet finish: mate on h2 is coming.}
    `),
    highlights: [
      ["Ng4!", "The attack begins"],
      ["Rxc3!!", "Queen sacrifice"],
      ["Rd2!!", "Rook sacrifice"],
      ["Rh3", "The quiet finish"],
    ],
    source: "https://en.wikipedia.org/wiki/Rotlewi_versus_Rubinstein",
  }),
  game({
    slug: "reti-tartakower",
    title: "Réti's Eleven-Move Mate",
    white: "Richard Réti",
    black: "Savielly Tartakower",
    year: 1910,
    event: "Vienna (casual game)",
    opening: "Caro-Kann Defence",
    result: "1-0",
    featuring: ["Richard Réti"],
    hook: "A queen sacrifice and a double check win in 11 moves.",
    story: [
      "One of the most famous short games ever played, between two men who both became leading masters.",
      "It shows the power of a double check: the king has to move, whatever else is on the board. Some sources say Black resigned after 10.Bg5+; the final mate is shown here.",
    ],
    ending: "The bishop mates on d8, protected by the rook.",
    moves: line(`
      1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Nf6 5. Qd3 e5? {Opening the centre while behind in development.}
      6. dxe5 Qa5+ 7. Bd2 Qxe5 8. O-O-O Nxe4?? {Taking the knight walks into a forced mate.}
      9. Qd8+!! {The queen drags the king onto the d-file.}
      Kxd8 10. Bg5+ {Double check from the bishop and the rook.}
      Kc7 11. Bd8# {If the king had gone to e8, Rd8 would have been mate.}
    `),
    highlights: [
      ["Nxe4??", "The mistake"],
      ["Qd8+!!", "Queen sacrifice"],
      ["Bd8#", "Checkmate"],
    ],
    source: "https://www.chesshistory.com/winter/extra/retitartakower.html",
  }),
  game({
    slug: "gold-coins-game",
    title: "The Gold Coins Game",
    white: "Stepan Levitsky",
    black: "Frank Marshall",
    year: 1912,
    event: "Breslau",
    opening: "French Defence",
    result: "0-1",
    featuring: ["Frank Marshall"],
    hook: "Marshall puts his queen where three pieces can take it.",
    story: [
      "Marshall's 23...Qg3 is often called the most spectacular move ever played.",
      "Legend says spectators threw gold coins onto the board. Historians doubt it, but the name stuck.",
    ],
    ending: "White resigned: every way of taking the queen loses.",
    moves: line(`
      1. d4 e6 2. e4 d5 3. Nc3 c5 4. Nf3 Nc6 5. exd5 exd5 6. Be2 Nf6 7. O-O Be7 8. Bg5 O-O 9. dxc5 Be6 10. Nd4 Bxc5
      11. Nxe6 fxe6 12. Bg4 Qd6 13. Bh3 Rae8 14. Qd2 Bb4 15. Bxf6 Rxf6 16. Rad1 Qc5 17. Qe2 Bxc3 18. bxc3 Qxc3
      19. Rxd5 Nd4 {Hitting the queen and heading for f3.}
      20. Qh5 Ref8 21. Re5 Rh6 22. Qg5 Rxh3! {Wins a piece. If gxh3, then ...Nf3+ forks king and queen.}
      23. Rc5 Qg3!! {The queen can be taken three ways, and each one loses.}
    `),
    highlights: [
      ["Nd4", "The knight jumps in"],
      ["Rxh3!", "Winning a piece"],
      ["Qg3!!", "The famous move"],
    ],
    source: "https://en.wikipedia.org/wiki/Levitsky_versus_Marshall",
  }),
  game({
    slug: "lasker-thomas",
    title: "The King Hunt",
    white: "Edward Lasker",
    black: "George Alan Thomas",
    year: 1912,
    event: "London (casual game)",
    opening: "Dutch Defence",
    result: "1-0",
    featuring: ["Edward Lasker"],
    hook: "Black's king is chased from g8 to g1 and mated there.",
    story: [
      "Edward Lasker played this game on a visit to the City of London Chess Club.",
      "After the queen sacrifice every white move is a check. The black king has to cross the whole board.",
    ],
    ending: "A quiet king move uncovers the rook: mate on White's own back rank.",
    moves: line(`
      1. d4 f5 2. Nf3 Nf6 3. Bg5 e6 4. Nc3 Be7 5. Bxf6 Bxf6 6. e4 fxe4 7. Nxe4 b6 8. Ne5 O-O 9. Bd3 Bb7 10. Qh5 Qe7 {Black seems to have h7 covered.}
      11. Qxh7+!! {The queen sacrifice that starts the hunt.}
      Kxh7 12. Nxf6+ {Double check, so the king cannot simply hide.}
      Kh6 13. Neg4+ Kg5 14. h4+ Kf4 15. g3+ Kf3 16. Be2+ Kg2 17. Rh2+ Kg1 18. Kd2# {Castling long would have been mate too.}
    `),
    highlights: [
      ["Qxh7+!!", "Queen sacrifice"],
      ["Kg1", "King on g1"],
      ["Kd2#", "Checkmate"],
    ],
    source: "https://www.chesshistory.com/winter/extra/laskerthomas.html",
  }),
  game({
    slug: "botvinnik-capablanca",
    title: "Botvinnik's Masterpiece",
    white: "Mikhail Botvinnik",
    black: "José Raúl Capablanca",
    year: 1938,
    event: "AVRO tournament, Rotterdam",
    opening: "Nimzo-Indian Defence",
    result: "1-0",
    featuring: ["Mikhail Botvinnik", "José Raúl Capablanca"],
    hook: "Two pieces are sacrificed so that one pawn can run.",
    story: [
      "A future world champion beats a past one in a battle of plans: Black wins a pawn on the queenside while White builds in the centre.",
      "Botvinnik gives up a bishop and a knight to clear the way for his e-pawn.",
    ],
    ending: "Black has run out of checks and the e-pawn will queen.",
    moves: line(`
      1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. e3 d5 5. a3 Bxc3+ 6. bxc3 c5 7. cxd5 exd5 8. Bd3 O-O 9. Ne2 b6 10. O-O Ba6
      11. Bxa6 Nxa6 12. Bb2 Qd7 13. a4 Rfe8 14. Qd3 c4 15. Qc2 Nb8 16. Rae1 {All eyes on the e4 push.}
      Nc6 17. Ng3 Na5 18. f3 Nb3 19. e4! {Letting the a-pawn go for the centre.}
      Qxa4 20. e5 Nd7 21. Qf2 g6 22. f4 f5 23. exf6 Nxf6 24. f5 Rxe1 25. Rxe1 Re8 26. Re6! Rxe6 27. fxe6 {A giant passed pawn is born.}
      Kg7 28. Qf4 Qe8 29. Qe5 Qe7 30. Ba3!! {The bishop pulls the queen away from the pawn.}
      Qxa3 31. Nh5+! {The second piece goes.}
      gxh5 32. Qg5+ Kf8 33. Qxf6+ Kg8 34. e7 {Nothing stops the pawn except checks.}
      Qc1+ 35. Kf2 Qc2+ 36. Kg3 Qd3+ 37. Kh4 Qe4+ 38. Kxh5 Qe2+ 39. Kh4 Qe4+ 40. g4 Qe1+ 41. Kh5
    `),
    highlights: [
      ["e4!", "The centre breaks"],
      ["Ba3!!", "Bishop sacrifice"],
      ["Nh5+!", "Knight sacrifice"],
      ["e7", "The pawn runs"],
    ],
    source: "https://en.wikipedia.org/wiki/Botvinnik_versus_Capablanca,_AVRO_1938",
  }),
  game({
    slug: "tals-knight-sacrifice",
    title: "Tal's Knight Sacrifice",
    white: "Mikhail Botvinnik",
    black: "Mikhail Tal",
    year: 1960,
    event: "World Championship, Moscow, game 6",
    opening: "King's Indian Defence",
    result: "0-1",
    featuring: ["Mikhail Tal", "Mikhail Botvinnik"],
    hook: "Tal gives up a knight just to create chaos — against the world champion.",
    story: [
      "Tal's 21...Nf4 could not be fully calculated over the board. The audience became so loud that the game was moved to a back room.",
      "Analysts later found better defences for White, but with the clock running Botvinnik did not. Tal went on to win the title.",
    ],
    ending: "White resigned: Black's c-pawn cannot be stopped.",
    moves: line(`
      1. c4 Nf6 2. Nf3 g6 3. g3 Bg7 4. Bg2 O-O 5. d4 d6 6. Nc3 Nbd7 7. O-O e5 8. e4 c6 9. h3 Qb6 10. d5 cxd5 11. cxd5 Nc5
      12. Ne1 Bd7 13. Nd3 Nxd3 14. Qxd3 Rfc8 15. Rb1 Nh5 16. Be3 Qb4 17. Qe2 Rc4 18. Rfc1 Rac8 19. Kh2 f5 20. exf5 Bxf5
      21. Ra1 Nf4!? {The famous gamble.}
      22. gxf4 exf4 23. Bd2 Qxb2 {Black's pieces flood in.}
      24. Rab1 f3 25. Rxb2 fxe2 {A pawn on e2 ties White up.}
      26. Rb3 Rd4 27. Be1 Be5+ 28. Kg1 Bf4 29. Nxe2 Rxc1 30. Nxd4 Rxe1+ 31. Bf1 Be4 32. Ne2 Be5 33. f4 Bf6 34. Rxb7 Bxd5
      35. Rc7 Bxa2 36. Rxa7 Bc4 37. Ra8+ Kf7 38. Ra7+ Ke6 39. Ra3 d5 40. Kf2 Bh4+ 41. Kg2 Kd6 42. Ng3 Bxg3 43. Bxc4 dxc4
      44. Kxg3 Kd5 45. Ra7 c3 46. Rc7 Kd4 47. Rd7+
    `),
    highlights: [
      ["Nf4!?", "Knight sacrifice"],
      ["fxe2", "The pawn on e2"],
      ["Rd7+", "Final position"],
    ],
    source: "https://en.wikipedia.org/wiki/World_Chess_Championship_1960",
  }),
  game({
    slug: "larsen-spassky",
    title: "Spassky's Miniature",
    white: "Bent Larsen",
    black: "Boris Spassky",
    year: 1970,
    event: "USSR vs Rest of the World, Belgrade",
    opening: "Larsen's Opening",
    result: "0-1",
    featuring: ["Boris Spassky"],
    hook: "The world champion wins in 17 moves with a rook sacrifice on h1.",
    story: [
      "On the top board of the match between the USSR and the Rest of the World, Larsen used his own opening, 1.b3.",
      "Spassky developed faster, pushed his h-pawn and gave up a rook to make a new queen.",
    ],
    ending: "White resigned: Black makes a queen with check and mate follows.",
    moves: line(`
      1. b3 e5 2. Bb2 Nc6 3. c4 Nf6 4. Nf3 e4 5. Nd4 Bc5 6. Nxc6 dxc6 {Opening lines for both bishops.}
      7. e3 Bf5 8. Qc2 Qe7 9. Be2 O-O-O {Black is far ahead in development.}
      10. f4 Ng4! 11. g3 h5 12. h3 h4! {Leaving the knight to be taken.}
      13. hxg4 hxg3 14. Rg1 Rh1!! {The rook pulls White's rook away from g1.}
      15. Rxh1 g2 {The pawn attacks the rook and cannot be stopped.}
      16. Rf1 Qh4+ 17. Kd1 gxf1=Q+
    `),
    highlights: [
      ["h4!", "The knight is left"],
      ["Rh1!!", "Rook sacrifice"],
      ["gxf1=Q+", "A new queen"],
    ],
    source: "https://books.chessbase.com/es/modern-classics/larsen-spassky-1970",
  }),
  game({
    slug: "octopus-knight",
    title: "The Octopus Knight",
    white: "Anatoly Karpov",
    black: "Garry Kasparov",
    year: 1985,
    event: "World Championship, Moscow, game 16",
    opening: "Sicilian Defence",
    result: "0-1",
    featuring: ["Garry Kasparov", "Anatoly Karpov"],
    hook: "A single knight on d3 paralyses the whole white army.",
    story: [
      "Kasparov gave up a pawn in the opening and planted a knight on d3 on move 16. It stayed there for 18 moves.",
      "Karpov finally gave his queen to remove it. Kasparov won the match and became the youngest world champion so far, at 22.",
    ],
    ending: "White resigned: his back rank is collapsing.",
    moves: line(`
      1. e4 c5 2. Nf3 e6 3. d4 cxd4 4. Nxd4 Nc6 5. Nb5 d6 6. c4 Nf6 7. N1c3 a6 8. Na3 d5!? {A pawn for activity.}
      9. cxd5 exd5 10. exd5 Nb4 11. Be2 Bc5 12. O-O O-O 13. Bf3 Bf5 14. Bg5 Re8 15. Qd2 b5 16. Rad1 Nd3! {The octopus arrives.}
      17. Nab1 h6 18. Bh4 b4 19. Na4 Bd6 20. Bg3 Rc8 21. b3 g5! 22. Bxd6 Qxd6 23. g3 Nd7! 24. Bg2 Qf6 {White has almost no useful moves.}
      25. a3 a5 26. axb4 axb4 27. Qa2 Bg6 28. d6 g4 29. Qd2 Kg7 30. f3 Qxd6 31. fxg4 Qd4+ 32. Kh1 Nf6 33. Rf4 Ne4
      34. Qxd3 {Karpov gives his queen to get rid of the knight.}
      Nf2+ 35. Rxf2 Bxd3 36. Rfd2 Qe3 37. Rxd3 Rc1! 38. Nb2 Qf2 39. Nd2 Rxd1+ 40. Nxd1 Re1+
    `),
    highlights: [
      ["d5!?", "The gambit"],
      ["Nd3!", "The octopus"],
      ["Qxd3", "Queen for the knight"],
      ["Re1+", "Final blow"],
    ],
    source: "https://en.wikipedia.org/wiki/World_Chess_Championship_1985",
  }),
  game({
    slug: "shorts-king-walk",
    title: "Short's King Walk",
    white: "Nigel Short",
    black: "Jan Timman",
    year: 1991,
    event: "Tilburg",
    opening: "Alekhine Defence",
    result: "1-0",
    featuring: ["Nigel Short"],
    hook: "With queens on the board, the white king walks up to give mate.",
    story: [
      "White's pieces dominate, but they need one more attacker. Short uses his king.",
      "From move 31 the king strolls g1–h2–g3–f4–g5 in the middle of the battle, and Black can only watch.",
    ],
    ending: "Black resigned: Kh6 and Qg7 mate is coming.",
    moves: line(`
      1. e4 Nf6 2. e5 Nd5 3. d4 d6 4. Nf3 g6 5. Bc4 Nb6 6. Bb3 Bg7 7. Qe2 Nc6 8. O-O O-O 9. h3 a5 10. a4 dxe5 11. dxe5 Nd4
      12. Nxd4 Qxd4 13. Re1 e6 14. Nd2 Nd5 15. Nf3 Qc5 16. Qe4 Qb4 17. Bc4 Nb6 18. b3 Nxc4 19. bxc4 Re8 20. Rd1 Qc5
      21. Qh4 b6 22. Be3 Qc6 23. Bh6 Bh8 24. Rd8! {Taking over the d-file.}
      Bb7 25. Rad1 Bg7 26. R8d7 Rf8 27. Bxg7 Kxg7 28. R1d4 Rae8 29. Qf6+ Kg8 30. h4 h5 {Black is tied up, but how does White break in?}
      31. Kh2! {The walk begins.}
      Rc8 32. Kg3! Rce8 33. Kf4! Bc8 34. Kg5!! {The king joins the attack. If ...Bxd7, then Kh6 and mate on g7.}
    `),
    highlights: [
      ["Rd8!", "The d-file"],
      ["Kh2!", "The walk begins"],
      ["Kg5!!", "King on g5"],
    ],
    source: "https://en.wikipedia.org/wiki/King_walk",
  }),
  game({
    slug: "anands-immortal",
    title: "Anand's Immortal",
    white: "Levon Aronian",
    black: "Viswanathan Anand",
    year: 2013,
    event: "Tata Steel, Wijk aan Zee",
    opening: "Semi-Slav Defence",
    result: "0-1",
    featuring: ["Viswanathan Anand"],
    hook: "The world champion leaves his pieces hanging and wins in 23 moves.",
    story: [
      "Anand, the reigning world champion, beat one of the strongest players in the world with black in just 23 moves.",
      "With 15...Bc5 and 16...Nde5 he offers piece after piece to open the diagonals to White's king. The bishops recall Rubinstein's Immortal from 1907.",
    ],
    ending: "White resigned: ...Qxh3+ cannot be met.",
    moves: line(`
      1. d4 d5 2. c4 c6 3. Nf3 Nf6 4. Nc3 e6 5. e3 Nbd7 6. Bd3 dxc4 7. Bxc4 b5 8. Bd3 Bd6 9. O-O O-O 10. Qc2 Bb7 11. a3 Rc8
      12. Ng5 c5! {Ignoring the threat to h7.}
      13. Nxh7 Ng4! 14. f4 cxd4 15. exd4 Bc5!! {A bishop is offered to open the g1–a7 diagonal.}
      16. Be2 Nde5!! {And now a knight.}
      17. Bxg4 Bxd4+ 18. Kh1 Nxg4 19. Nxf8 f5! {Cutting the white queen off from h7.}
      20. Ng6 Qf6 21. h3 Qxg6 22. Qe2 Qh5 23. Qd3 Be3! {Blocks the third rank, so h3 can no longer be defended.}
    `),
    highlights: [
      ["c5!", "The counter-strike"],
      ["Bc5!!", "Bishop offered"],
      ["Nde5!!", "Knight offered"],
      ["Be3!", "The final move"],
    ],
    source: "https://en.wikipedia.org/wiki/Anand%27s_Immortal",
  }),
  game({
    slug: "carlsen-karjakin-2016",
    title: "Carlsen's Birthday Queen Sacrifice",
    white: "Magnus Carlsen",
    black: "Sergey Karjakin",
    year: 2016,
    event: "World Championship, New York, rapid tie-break, game 4",
    opening: "Sicilian Defence",
    result: "1-0",
    featuring: ["Magnus Carlsen"],
    hook: "The world title is decided by a queen sacrifice on the very last move.",
    story: [
      "After 12 classical games the match was level, so it went to a rapid tie-break on Carlsen's 26th birthday.",
      "Karjakin needed a win in this game. Carlsen finished the match with one of the prettiest moves in championship history.",
    ],
    ending: "Karjakin resigned: 50...Kxh6 51.Rh8 and 50...gxh6 51.Rxf7 are both mate.",
    moves: line(`
      1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. f3 e5 6. Nb3 Be7 7. c4 a5 8. Be3 a4 9. Nc1 O-O 10. Nc3 Qa5 11. Qd2 Na6
      12. Be2 Nc5 13. O-O Bd7 14. Rb1 Rfc8 15. b4 axb3 16. axb3 Qd8 17. Nd3 Ne6 18. Nb4 Bc6 19. Rfd1 h5 20. Bf1 h4 21. Qf2 Nd7
      22. g3 Ra3 23. Bh3 Rca8 24. Nc2 R3a6 25. Nb4 Ra5 26. Nc2 b6 27. Rd2 Qc7 28. Rbd1 Bf8 29. gxh4 Nf4 30. Bxf4 exf4
      31. Bxd7 Qxd7 32. Nb4 Ra3 33. Nxc6 Qxc6 34. Nb5 Rxb3 35. Nd4 {A fork of queen and rook.}
      Qxc4 36. Nxb3 Qxb3 37. Qe2 Be7 38. Kg2 Qe6 39. h5 Ra3 40. Rd3 Ra2 41. R3d2 Ra3 42. Rd3 Ra7 43. Rd5 Rc7 44. Qd2 Qf6 45. Rf5 Qh4
      46. Rc1 Ra7 47. Qxf4 Ra2+ 48. Kh1 Qf2 {Black threatens mate — but it is White's move.}
      49. Rc8+ Kh7 50. Qh6+!! {Whichever way Black takes, it is mate.}
    `),
    highlights: [
      ["Nd4", "The fork"],
      ["Qf2", "Black threatens mate"],
      ["Qh6+!!", "Queen sacrifice"],
    ],
    source: "https://en.wikipedia.org/wiki/World_Chess_Championship_2016",
  }),
  game({
    slug: "gukesh-ding-2024",
    title: "Gukesh Becomes World Champion",
    white: "Ding Liren",
    black: "Gukesh Dommaraju",
    year: 2024,
    event: "World Championship, Singapore, game 14",
    opening: "Réti Opening",
    result: "0-1",
    featuring: ["Gukesh Dommaraju"],
    hook: "One slip in a drawn endgame makes an 18-year-old world champion.",
    story: [
      "The match was level before the last classical game. Ding held a slightly worse endgame for hours and a draw looked certain.",
      "Then came 55.Rf2. Gukesh traded everything into a winning pawn endgame and became the youngest undisputed world champion.",
    ],
    ending: "White resigned: in the pawn endgame Black's extra pawn wins.",
    moves: line(`
      1. Nf3 d5 2. g3 c5 3. Bg2 Nc6 4. d4 e6 5. O-O cxd4 6. Nxd4 Nge7 7. c4 Nxd4 8. Qxd4 Nc6 9. Qd1 d4 10. e3 Bc5 11. exd4 Bxd4
      12. Nc3 O-O 13. Nb5 Bb6 14. b3 a6 15. Nc3 Bd4 16. Bb2 e5 17. Qd2 Be6 18. Nd5 b5 19. cxb5 axb5 20. Nf4 exf4 21. Bxc6 Bxb2
      22. Qxb2 Rb8 23. Rfd1 Qb6 24. Bf3 fxg3 25. hxg3 b4 26. a4 bxa3 27. Rxa3 g6 28. Qd4 Qb5 29. b4 Qxb4 30. Qxb4 Rxb4
      {Black is a pawn up, but with all the pawns on one side it should be a draw.}
      31. Ra8 Rxa8 32. Bxa8 g5 33. Bd5 Bf5 34. Rc1 Kg7 35. Rc7 Bg6 36. Rc4 Rb1+ 37. Kg2 Re1 38. Rb4 h5 39. Ra4 Re5 40. Bf3 Kh6
      41. Kg1 Re6 42. Rc4 g4 43. Bd5 Rd6 44. Bb7 Kg5 45. f3 f5 46. fxg4 hxg4 47. Rb4 Bf7 48. Kf2 Rd2+ 49. Kg1 Kf6 50. Rb6+ Kg5
      51. Rb4 Be6 52. Ra4 Rb2 53. Ba8 {The bishop is badly placed in the corner.}
      Kf6 54. Rf4 Ke5 55. Rf2?? {The blunder. Offering a rook trade loses.}
      Rxf2 56. Kxf2 Bd5! {The bishops come off too.}
      57. Bxd5 Kxd5 58. Ke3 Ke5
    `),
    highlights: [
      ["Qxb4", "A pawn up"],
      ["Rf2??", "The blunder"],
      ["Bd5!", "The winning trade"],
    ],
    source: "https://www.fide.com/fide-world-championship-game-14-gukesh-d-claims-title/",
  }),
].sort((a, b) => a.year - b.year);

export function getFamousGame(slug: string): FamousGame | undefined {
  return FAMOUS_GAMES.find((g) => g.slug === slug);
}

export const FAMOUS_PLAYERS = Array.from(new Set(FAMOUS_GAMES.flatMap((g) => g.featuring)));
