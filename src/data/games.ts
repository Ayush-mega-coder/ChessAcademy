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
];

export function getFamousGame(slug: string): FamousGame | undefined {
  return FAMOUS_GAMES.find((g) => g.slug === slug);
}

export const FAMOUS_PLAYERS = Array.from(new Set(FAMOUS_GAMES.flatMap((g) => g.featuring)));
