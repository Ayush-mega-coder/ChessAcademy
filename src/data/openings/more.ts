import { parseAnnotatedLine as line } from "@/lib/chess/annotated";
import type { OpeningCourse } from "./types";

export const ruyLopez: OpeningCourse = {
  slug: "ruy-lopez",
  name: "Ruy Lopez",
  eco: "C60–C99",
  side: "white",
  level: "Intermediate",
  status: "sample",
  tagline: "The Spanish Game — 500 years old and still the main road after 1.e4 e5.",
  signature: "1.e4 e5 2.Nf3 Nc6 3.Bb5",
  intro: [
    "3.Bb5 attacks the knight that defends e5. There is no immediate threat to win the pawn, but the pressure lasts for the whole game.",
    "White aims for c3 and d4 to build a big centre, often manoeuvring the queen's knight via d2–f1–g3 to the kingside.",
  ],
  keyIdeas: [
    "Pressure the c6 knight, the defender of e5.",
    "Prepare d4 with c3, keeping the bishop on the a4–e8 or b3–g8 diagonal.",
    "h3 stops …Bg4 pinning the f3 knight before the centre opens.",
    "Re-route the b1 knight via d2 and f1 to g3.",
  ],
  middlegamePlans: [
    { title: "Kingside build-up", text: "Nbd2–f1–g3, Bc2 and sometimes Nh2–g4 to aim everything at Black's king." },
    { title: "Queenside expansion", text: "a4 challenges Black's b5 pawn and opens the a-file for the rook." },
  ],
  lessons: [
    {
      id: "ruy-closed",
      title: "Closed Ruy Lopez",
      kind: "main",
      summary: "The classical main line, with a slow fight for the centre.",
      moves: line(`
        1. e4 e5 2. Nf3 Nc6 3. Bb5 {Pressure on the defender of e5.}
        a6 4. Ba4 Nf6 5. O-O {e4 looks loose, but White can win it back.}
        Be7 6. Re1 b5 7. Bb3 d6 8. c3 {Preparing d4 and keeping a retreat square for the bishop on c2.}
        O-O 9. h3 {Stops ...Bg4. Now d4 is coming.}
      `),
    },
    {
      id: "ruy-berlin",
      title: "Berlin Defence",
      kind: "variation",
      summary: "Black heads for a solid endgame with the bishop pair.",
      moves: line(`
        1. e4 e5 2. Nf3 Nc6 3. Bb5 Nf6 4. O-O Nxe4 {Black takes the pawn at once.}
        5. d4 Nd6 6. Bxc6 dxc6 7. dxe5 Nf5 8. Qxd8+ Kxd8 {The "Berlin Wall": queens are off and Black's king is safe enough on d8.}
      `),
    },
    {
      id: "ruy-exchange",
      title: "Exchange Variation",
      kind: "variation",
      summary: "White gives up the bishop for a better pawn structure.",
      moves: line(`
        1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Bxc6 dxc6 {Black has the bishop pair but doubled pawns.}
        5. O-O f6 6. d4 exd4 7. Nxd4 c5 8. Nb3 Qxd1 9. Rxd1 {White's 4-vs-3 kingside majority can make a passed pawn in the endgame.}
      `),
    },
    {
      id: "ruy-noahs-ark",
      title: "Common mistake: Noah's Ark Trap",
      kind: "mistake",
      summary: "Grabbing the d4 pawn with the queen gets the b3 bishop trapped.",
      moves: line(`
        1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 d6 5. d4 b5 6. Bb3 Nxd4 7. Nxd4 exd4
        8. Qxd4?? {Natural, but now the bishop runs out of squares.}
        c5 9. Qd5 Be6 10. Qc6+ Bd7 11. Qd5 c4 {The b3 bishop is trapped by the a6, b5 and c4 pawns.}
      `),
    },
  ],
};

export const scandinavian: OpeningCourse = {
  slug: "scandinavian",
  name: "Scandinavian Defence",
  eco: "B01",
  side: "black",
  level: "Beginner",
  status: "sample",
  tagline: "Hit e4 on move one and get a simple, healthy position.",
  signature: "1.e4 d5",
  intro: [
    "1...d5 challenges e4 straight away. After 2.exd5 Black takes back, usually with the queen, and avoids the long theory of 1...e5 or 1...c5.",
    "The queen comes out early, so Black must place it on a safe square (a5 or d6) and develop quickly.",
  ],
  keyIdeas: [
    "Recapture on d5 and put the queen on a5 or d6, away from White's knights.",
    "Develop the light-squared bishop to f5 or g4 before playing …e6.",
    "…c6 gives the queen a retreat and makes a solid Caro-Kann-like structure.",
  ],
  middlegamePlans: [
    { title: "Solid set-up", text: "…c6, …e6, …Nbd7 and short castling: few weaknesses and easy development." },
    { title: "Queenside castling", text: "In sharper lines, …Bf5, …e6, …Nbd7 and …O-O-O put pressure on d4." },
  ],
  lessons: [
    {
      id: "scan-qa5",
      title: "Main line: 3...Qa5",
      kind: "main",
      summary: "The classical set-up with the queen on a5 and the bishop on f5.",
      moves: line(`
        1. e4 d5 2. exd5 Qxd5 3. Nc3 {Gaining time by hitting the queen.}
        Qa5 {Safe on a5, where it also pins the c3 knight once d2 moves.}
        4. d4 Nf6 5. Nf3 c6 {A retreat square for the queen.}
        6. Bc4 Bf5 {The bishop comes out before ...e6 shuts it in.}
        7. Bd2 e6 8. Qe2 Bb4 {Black is fully developed and solid.}
      `),
    },
    {
      id: "scan-qd6",
      title: "Modern line: 3...Qd6",
      kind: "variation",
      summary: "The queen goes to d6, eyeing the kingside.",
      moves: line(`
        1. e4 d5 2. exd5 Qxd5 3. Nc3 Qd6 4. d4 Nf6 5. Nf3 a6 {Keeps White's knights off b5.}
        6. g3 Bg4 7. Bg2 Nc6 {Pressure on d4.}
      `),
    },
    {
      id: "scan-nf6",
      title: "2...Nf6: take back with the knight",
      kind: "variation",
      summary: "Keep the queen at home and recapture later.",
      moves: line(`
        1. e4 d5 2. exd5 Nf6 3. d4 Nxd5 4. Nf3 g6 5. c4 Nb6 6. Nc3 Bg7 {A Grünfeld-style fianchetto aims at d4.}
      `),
    },
  ],
};

export const kingsIndian: OpeningCourse = {
  slug: "kings-indian",
  name: "King's Indian Defence",
  eco: "E60–E99",
  side: "black",
  level: "Advanced",
  status: "sample",
  tagline: "Let White take the centre, then attack it — and White's king.",
  signature: "1.d4 Nf6 2.c4 g6",
  intro: [
    "Black fianchettoes the bishop, castles, and only then strikes at the centre with …e5 (or …c5). White gets space; Black gets counterplay.",
    "In the main lines White attacks on the queenside while Black storms the kingside with …f5–f4 and …g5. It was a favourite of Fischer and Kasparov.",
  ],
  keyIdeas: [
    "Fianchetto the dark-squared bishop and castle quickly.",
    "Hit the centre with …e5; after d5, the position locks.",
    "With the centre closed, play …f5 and attack on the kingside.",
  ],
  middlegamePlans: [
    { title: "Kingside pawn storm", text: "…Nd7 (or …Ne8), …f5, …f4, …g5–g4: Black throws pawns at White's king." },
    { title: "Queenside race", text: "White pushes c5 and opens the c-file. The race is about who gets there first." },
  ],
  lessons: [
    {
      id: "kid-classical",
      title: "Classical: Mar del Plata",
      kind: "main",
      summary: "The famous race: White on the queenside, Black on the kingside.",
      moves: line(`
        1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. Be2 e5 {The central strike.}
        7. O-O Nc6 8. d5 {The centre is closed: now both sides attack on opposite wings.}
        Ne7 9. Ne1 Nd7 10. Be3 f5 {Black's attack begins.}
      `),
    },
    {
      id: "kid-samisch",
      title: "Sämisch: 5.f3",
      kind: "variation",
      summary: "White guards e4 with a pawn and may castle long.",
      moves: line(`
        1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. f3 O-O 6. Be3 e5 7. d5 Nh5 {Preparing ...f5.}
        8. Qd2 f5 {Black still gets the thematic break.}
      `),
    },
    {
      id: "kid-fianchetto",
      title: "Fianchetto: g3 and Bg2",
      kind: "variation",
      summary: "White shields the king first, so Black plays in the centre instead of attacking at once.",
      moves: line(`
        1. d4 Nf6 2. c4 g6 3. Nf3 Bg7 4. g3 {White's bishop will defend the king from g2.}
        O-O 5. Bg2 d6 6. O-O Nbd7 7. Nc3 e5 {The same central strike as in the Classical.}
        8. e4 c6 {Covers d5 and lets the queen come out to b6 or a5. Black presses on d4 rather than racing with pawns.}
      `),
    },
    {
      id: "kid-nxe5",
      title: "Does 9.Nxe5 win a pawn?",
      kind: "variation",
      summary: "After the early queen trade, the e5 pawn looks free. It isn't.",
      moves: line(`
        1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. Be2 e5 7. dxe5 dxe5 8. Qxd8 Rxd8
        9. Nxe5 {White takes the pawn that looks undefended.}
        Nxe4! {The point: the g7 bishop now attacks the e5 knight.}
        10. Nxe4 Bxe5 {Black has the pawn back with an active bishop. Remember this trick and you need not fear 7.dxe5.}
      `),
    },
  ],
};

export const english: OpeningCourse = {
  slug: "english",
  name: "English Opening",
  eco: "A10–A39",
  side: "white",
  level: "Intermediate",
  status: "sample",
  tagline: "Control d5 from the side and outplay your opponent slowly.",
  signature: "1.c4",
  intro: [
    "1.c4 controls d5 without committing the centre pawns. White often fianchettoes the king's bishop, so it bears down on the long diagonal.",
    "Against 1...e5 it is a Sicilian Defence with an extra move for White.",
  ],
  keyIdeas: [
    "Fianchetto with g3 and Bg2 to pressure d5 and b7.",
    "Control d5 with c4 and Nc3.",
    "Expand on the queenside with a3, b4 and b5.",
  ],
  middlegamePlans: [
    { title: "Queenside expansion", text: "Rb1, a3 and b4–b5 gain space and open lines for the rooks." },
    { title: "Central break", text: "Choose the moment for d4 (or d3 and e4) to fight for the centre." },
  ],
  lessons: [
    {
      id: "eng-reversed-sicilian",
      title: "Reversed Sicilian: 1...e5",
      kind: "main",
      summary: "A Sicilian with colours reversed — and White has the extra move.",
      moves: line(`
        1. c4 e5 2. Nc3 Nf6 3. Nf3 Nc6 4. g3 d5 5. cxd5 Nxd5 6. Bg2 {The bishop hits the d5 knight and the long diagonal.}
        Nb6 7. O-O Be7 8. d3 O-O {A rich middlegame where White plays on the queenside.}
      `),
    },
    {
      id: "eng-symmetrical",
      title: "Symmetrical: 1...c5",
      kind: "variation",
      summary: "Black mirrors White; White opens the centre with d4.",
      moves: line(`
        1. c4 c5 2. Nc3 Nc6 3. g3 g6 4. Bg2 Bg7 5. Nf3 Nf6 6. O-O O-O 7. d4 {Breaking the symmetry.}
        cxd4 8. Nxd4 {White's pieces are slightly more active.}
      `),
    },
    {
      id: "eng-botvinnik",
      title: "Botvinnik set-up: c4 and e4",
      kind: "variation",
      summary: "White clamps down on d5 with two pawns, at the cost of a hole on d4.",
      moves: line(`
        1. c4 e5 2. Nc3 Nc6 3. g3 g6 4. Bg2 Bg7 5. e4 {Pawns on c4 and e4 both guard d5.}
        d6 6. Nge2 {The knight goes to e2 so the f-pawn stays free to advance.}
        Nf6 7. O-O O-O 8. d3 {White can now choose between f4 on the kingside and Rb1 with b4 on the queenside. Keep an eye on d4: a black knight would love that square.}
      `),
    },
  ],
};

export const slav: OpeningCourse = {
  slug: "slav",
  name: "Slav Defence",
  eco: "D10–D19",
  side: "black",
  level: "Intermediate",
  status: "sample",
  tagline: "Defend d5 with the c-pawn and keep the light-squared bishop free.",
  signature: "1.d4 d5 2.c4 c6",
  intro: [
    "2...c6 supports d5 without blocking the c8 bishop (unlike 2...e6). The bishop can come out to f5 or g4 before Black plays …e6.",
    "It is one of the most solid answers to the Queen's Gambit and a favourite of many world champions.",
  ],
  keyIdeas: [
    "Support d5 with c6 and keep the c8 bishop's diagonal open.",
    "Take on c4 and develop the bishop to f5 when White spends time winning the pawn back.",
    "…e6 and …Bb4 complete development smoothly.",
  ],
  middlegamePlans: [
    { title: "Solid centre", text: "Pawns on c6, d5 and e6 make a wall; Black then aims for …c5 or …e5." },
    { title: "Pressure on c3", text: "…Bb4 pins the knight and fights for e4." },
  ],
  lessons: [
    {
      id: "slav-main",
      title: "Main line: 4...dxc4",
      kind: "main",
      summary: "Black takes on c4, develops the bishop to f5, then gives the pawn back.",
      moves: line(`
        1. d4 d5 2. c4 c6 3. Nf3 Nf6 4. Nc3 dxc4 {Taking the pawn to gain time for development.}
        5. a4 {Stops ...b5, which would hold the pawn.}
        Bf5 {The bishop gets out before ...e6.}
        6. e3 e6 7. Bxc4 Bb4 8. O-O O-O 9. Qe2 {Balanced: Black is solid, White has a little more space.}
      `),
    },
    {
      id: "slav-exchange",
      title: "Exchange Variation",
      kind: "variation",
      summary: "A symmetrical structure where active pieces matter most.",
      moves: line(`
        1. d4 d5 2. c4 c6 3. cxd5 cxd5 4. Nc3 Nf6 5. Bf4 Nc6 6. e3 Bf5 {Black copies White's set-up and is fine.}
      `),
    },
    {
      id: "slav-mistake-bf5",
      title: "Common mistake: 4...Bf5 too soon",
      kind: "mistake",
      summary: "Copying the main-line bishop move before taking on c4 leaves b7 weak.",
      moves: line(`
        1. d4 d5 2. c4 c6 3. Nf3 Nf6 4. Nc3 Bf5?! {The right square, one move too early.}
        5. cxd5 {White removes the c6 pawn's cover first.}
        cxd5 6. Qb3 {Now b7 and d5 are both attacked, and the bishop is no longer on c8 to help. Black often has to go back with ...Bc8. Take on c4 first, then play ...Bf5.}
      `),
    },
  ],
};

export const scotch: OpeningCourse = {
  slug: "scotch",
  name: "Scotch Game",
  eco: "C44–C45",
  side: "white",
  level: "Beginner",
  status: "sample",
  tagline: "Open the centre on move three and develop fast.",
  signature: "1.e4 e5 2.Nf3 Nc6 3.d4",
  intro: [
    "3.d4 forces the issue in the centre at once. After 3...exd4 4.Nxd4 White has a pawn on e4 against none in the centre and quick, easy development.",
    "It was revived at the top level by Kasparov and is a great choice for players who like open positions.",
  ],
  keyIdeas: [
    "Trade the d-pawn for the e-pawn to gain a central majority.",
    "Develop quickly: Nc3, Be3 or Bc4, and castle.",
    "Watch for …Bc5 and …Qf6 hitting the d4 knight.",
  ],
  middlegamePlans: [
    { title: "e4–e5 push", text: "After Nxc6 bxc6, the e5 push gains space and kicks Black's knight." },
    { title: "Kingside attack", text: "With the centre open, piece play against the black king comes quickly." },
  ],
  lessons: [
    {
      id: "scotch-mieses",
      title: "Mieses Variation: 4...Nf6",
      kind: "main",
      summary: "White trades knights and pushes e5.",
      moves: line(`
        1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Nf6 5. Nxc6 bxc6 6. e5 {Kicking the knight.}
        Qe7 7. Qe2 Nd5 8. c4 Ba6 {Sharp play: Black pins the c4 pawn against the queen.}
      `),
    },
    {
      id: "scotch-classical",
      title: "Classical: 4...Bc5",
      kind: "variation",
      summary: "Black develops the bishop and hits d4.",
      moves: line(`
        1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Bc5 5. Be3 Qf6 {Double attack on d4.}
        6. c3 {Holding d4 with a pawn.}
        Nge7 7. Bc4 Ne5 8. Be2 {White keeps a solid centre.}
      `),
    },
    {
      id: "scotch-gambit",
      title: "Scotch Gambit: 4.Bc4",
      kind: "variation",
      summary: "Instead of taking back on d4, White develops and aims at f7.",
      moves: line(`
        1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Bc4 {White leaves the pawn for a move and develops.}
        Nf6 5. e5 d5 {Black hits back in the centre at once. This is the move to know.}
        6. Bb5 Ne4 7. Nxd4 {White has the pawn back.}
        Bd7 8. Bxc6 bxc6 9. O-O Bc5 {Balanced and lively: Black has the two bishops, White has play against the doubled pawns.}
      `),
    },
  ],
};
