import { parseAnnotatedLine as line } from "@/lib/chess/annotated";
import type { OpeningCourse } from "./types";

export const vienna: OpeningCourse = {
  slug: "vienna",
  name: "Vienna Game",
  eco: "C25–C29",
  side: "white",
  level: "Beginner",
  status: "sample",
  tagline: "Develop first, then hit e5 with f4.",
  signature: "1.e4 e5 2.Nc3",
  intro: [
    "2.Nc3 protects e4 and keeps the f-pawn free. White often follows with f4, like a King's Gambit with the e4 pawn already defended.",
    "It is easy to learn: a few set-ups cover most of Black's replies, and careless play gets punished fast.",
  ],
  keyIdeas: [
    "Protect e4 with Nc3 before anything else.",
    "Strike with f4 to open the f-file and challenge e5.",
    "Put the bishop on c4 or d3, aiming at Black's king.",
    "Castle short so the rook lands on the half-open f-file.",
  ],
  middlegamePlans: [
    { title: "f-file pressure", text: "After fxe5 or f5, the rook on f1 and the bishop on c4 aim at f7." },
    { title: "Central space", text: "With pawns on d4 and e5, White keeps Black's knight away from f6 and attacks on the kingside." },
  ],
  lessons: [
    {
      id: "vienna-gambit",
      title: "Vienna Gambit: 3.f4 d5",
      kind: "main",
      summary: "Black's best answer is to hit back in the centre.",
      moves: line(`
        1. e4 e5 2. Nc3 Nf6 3. f4 {The Vienna Gambit. White attacks e5 straight away.}
        d5! {The right reply: a counter-strike in the centre.}
        4. fxe5 Nxe4 5. Nf3 {Covers h4, so there is no annoying queen check.}
        Be7 6. d4 O-O 7. Bd3 {White challenges the e4 knight and points the bishop at h7.}
      `),
    },
    {
      id: "vienna-bc4",
      title: "Quiet line: 3.Bc4",
      kind: "variation",
      summary: "Slow development first, f4 later.",
      moves: line(`
        1. e4 e5 2. Nc3 Nf6 3. Bc4 {Aims at f7 and keeps f4 for later.}
        Nc6 4. d3 Bc5 5. f4 {Now the pawn strike comes with everything protected.}
        d6 6. Nf3 {White can continue with Qe2 or Na4, trading off the c5 bishop.}
      `),
    },
    {
      id: "vienna-exf4",
      title: "Common mistake: taking on f4",
      kind: "mistake",
      summary: "Unlike in the King's Gambit, 3...exf4 lets White kick the knight at once.",
      moves: line(`
        1. e4 e5 2. Nc3 Nf6 3. f4 exf4? {Natural, but the f6 knight has no good square after the next move.}
        4. e5 Ng8 {All the way back home.}
        5. Nf3 d6 6. d4 {White has a big centre and will win back f4, while Black has no pieces out.}
      `),
    },
  ],
};

export const kingsGambit: OpeningCourse = {
  slug: "kings-gambit",
  name: "King's Gambit",
  eco: "C30–C39",
  side: "white",
  level: "Intermediate",
  status: "sample",
  tagline: "The romantic classic: a pawn for the centre and an attack.",
  signature: "1.e4 e5 2.f4",
  intro: [
    "White offers the f-pawn to pull Black's e-pawn away, then builds a centre with d4 and attacks down the f-file.",
    "It was the favourite of the 19th-century masters — Anderssen's Immortal Game began this way — and it still leads to sharp, open play.",
  ],
  keyIdeas: [
    "Play Nf3 early to stop the check on h4.",
    "Take the centre with d4 once Black's e-pawn has gone.",
    "Use the f-file and the bishop on c4 against f7.",
    "Your own king is a little open, so develop fast.",
  ],
  middlegamePlans: [
    { title: "Attack f7", text: "Bc4, O-O and a rook on f1 all point at the same square." },
    { title: "Win back f4", text: "The pawn on f4 is often weak later; Bxf4 regains it with a better centre." },
  ],
  lessons: [
    {
      id: "kg-kieseritzky",
      title: "Accepted: Kieseritzky Gambit",
      kind: "main",
      summary: "Black holds the pawn with ...g5 and White breaks the chain with h4.",
      moves: line(`
        1. e4 e5 2. f4 exf4 3. Nf3 {Stops ...Qh4+.}
        g5 {Black protects the extra pawn.}
        4. h4 {Undermining the chain before it gets solid.}
        g4 5. Ne5 {The knight lands in the centre, eyeing f7 and g4.}
        Nf6 6. Bc4 d5 7. exd5 Bd6 8. d4 {White has the centre and open lines for the pawn. Engines slightly prefer Black, but both kings have to be careful.}
      `),
    },
    {
      id: "kg-modern",
      title: "Accepted: 3...d5",
      kind: "variation",
      summary: "Black gives the pawn back to develop freely.",
      moves: line(`
        1. e4 e5 2. f4 exf4 3. Nf3 d5 4. exd5 Nf6 5. Bc4 Nxd5 6. O-O Be7
        7. Bxd5 {Giving up the bishop to gain time against the queen.}
        Qxd5 8. Nc3 Qd8 9. d4 {White has a strong centre and will pick up f4.}
      `),
    },
    {
      id: "kg-declined",
      title: "Declined: 2...Bc5",
      kind: "variation",
      summary: "Black leaves the pawn and stops White from castling easily.",
      moves: line(`
        1. e4 e5 2. f4 Bc5 {The bishop eyes g1.}
        3. Nf3 d6 4. Nc3 Nf6 5. Bc4 Nc6 6. d3 {Solid. Na4 next will chase the strong bishop on c5.}
      `),
    },
    {
      id: "kg-fxe5",
      title: "Common mistake: grabbing e5",
      kind: "mistake",
      summary: "After 2...Bc5 the e5 pawn is poisoned.",
      moves: line(`
        1. e4 e5 2. f4 Bc5 3. fxe5?? {It looks free, but it opens the h4–e1 diagonal.}
        Qh4+ 4. g3 {4.Ke2 is even worse: 4...Qxe4 is checkmate.}
        Qxe4+ 5. Qe2 Qxh1 {Black has won a rook.}
      `),
    },
  ],
};

export const catalan: OpeningCourse = {
  slug: "catalan",
  name: "Catalan Opening",
  eco: "E00–E09",
  side: "white",
  level: "Advanced",
  status: "sample",
  tagline: "A long-diagonal bishop and quiet, lasting pressure.",
  signature: "1.d4 Nf6 2.c4 e6 3.g3",
  intro: [
    "White combines the Queen's Gambit with a kingside fianchetto. The bishop on g2 looks all the way to b7 and makes Black's queenside hard to develop.",
    "It is a favourite at world-championship level because White keeps pressure with very little risk.",
  ],
  keyIdeas: [
    "Put the bishop on g2 and castle early.",
    "If Black takes on c4, win the pawn back with Qc2 or Qa4.",
    "Aim for e4 when Black plays a closed set-up.",
    "Make it hard for Black to develop the c8 bishop and play ...c5.",
  ],
  middlegamePlans: [
    { title: "Queenside pressure", text: "Rooks on c1 and d1 plus the g2 bishop squeeze b7 and c7." },
    { title: "The e4 break", text: "Against ...c6 set-ups, Nbd2 (or Nc3) and e4 open the centre for White's better pieces." },
  ],
  lessons: [
    {
      id: "cat-open",
      title: "Open Catalan",
      kind: "main",
      summary: "Black takes on c4 and White calmly regains the pawn.",
      moves: line(`
        1. d4 Nf6 2. c4 e6 3. g3 d5 4. Bg2 Be7 5. Nf3 O-O 6. O-O dxc4 {The Open Catalan.}
        7. Qc2 {No hurry: the pawn cannot be held comfortably.}
        a6 8. Qxc4 b5 9. Qc2 Bb7 {Black opposes the long diagonal.}
        10. Bd2 {Planning Ba5 or Rc1 to stop the freeing move ...c5.}
      `),
    },
    {
      id: "cat-closed",
      title: "Closed Catalan",
      kind: "variation",
      summary: "Black keeps the centre closed; White prepares e4.",
      moves: line(`
        1. d4 Nf6 2. c4 e6 3. g3 d5 4. Bg2 Be7 5. Nf3 O-O 6. O-O Nbd7 7. Qc2 {Protects c4 and supports e4.}
        c6 8. Nbd2 b6 9. e4 {The thematic break. White opens lines while Black is still unpacking the queenside.}
      `),
    },
    {
      id: "cat-b5",
      title: "Common mistake: holding on to c4",
      kind: "mistake",
      summary: "Keeping the pawn with an early ...b5 runs into the g2 bishop.",
      moves: line(`
        1. d4 Nf6 2. c4 e6 3. g3 d5 4. Bg2 dxc4 5. Nf3 b5? {Trying to keep the extra pawn.}
        6. a4 {Chipping at the chain.}
        c6 7. axb5 cxb5 8. Ne5 {Opening the long diagonal with an attack on the a8 rook.}
        Nd5 9. Nc3 {White develops with threats and Black's queenside is falling apart.}
      `),
    },
  ],
};

export const fourKnights: OpeningCourse = {
  slug: "four-knights",
  name: "Four Knights Game",
  eco: "C47–C49",
  side: "white",
  level: "Beginner",
  status: "sample",
  tagline: "Simple, sound development — all the knights come out.",
  signature: "1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6",
  intro: [
    "Both sides bring out their knights before anything else. The position is balanced and easy to understand, which makes it a great first opening.",
    "White can choose the calm 4.Bb5 or open the centre at once with 4.d4.",
  ],
  keyIdeas: [
    "Develop knights before bishops and castle early.",
    "4.Bb5 puts pressure on the c6 knight.",
    "4.d4 opens the centre while your pieces are ready.",
    "Watch out for the fork trick after 4.Bc4.",
  ],
  middlegamePlans: [
    { title: "Slow centre", text: "With pawns on d3 and c3, White prepares d4 at the right moment." },
    { title: "Pin and press", text: "Bg5 pins the f6 knight; Nd5 or a rook on e1 can increase the pressure." },
  ],
  lessons: [
    {
      id: "four-spanish",
      title: "Spanish Four Knights: 4.Bb5",
      kind: "main",
      summary: "Classical development for both sides.",
      moves: line(`
        1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Bb5 {Pressure on the knight that guards e5.}
        Bb4 {Black copies.}
        5. O-O O-O 6. d3 d6 7. Bg5 {An annoying pin.}
        Bxc3 8. bxc3 Qe7 9. Re1 Nd8 {Heading for e6 to question the g5 bishop.}
        10. d4 {White takes space in the centre.}
      `),
    },
    {
      id: "four-scotch",
      title: "Scotch Four Knights: 4.d4",
      kind: "variation",
      summary: "White opens the centre straight away.",
      moves: line(`
        1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. d4 exd4 5. Nxd4 Bb4 {Pinning c3 and attacking e4.}
        6. Nxc6 bxc6 7. Bd3 {Protects e4 and gets ready to castle.}
        d5 8. exd5 cxd5 9. O-O O-O 10. Bg5 {An open, level position with active pieces for White.}
      `),
    },
    {
      id: "four-fork-trick",
      title: "Common mistake: the fork trick",
      kind: "mistake",
      summary: "4.Bc4 looks natural but lets Black win the bishop pair and the centre.",
      moves: line(`
        1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Bc4?! Nxe4! {The fork trick.}
        5. Nxe4 d5 {One pawn attacks the bishop and the knight, so Black gets the piece back.}
        6. Bd3 dxe4 7. Bxe4 Bd6 {Black has an easy game and more of the centre. White's opening advantage is gone.}
      `),
    },
  ],
};

export const petrov: OpeningCourse = {
  slug: "petrov",
  name: "Petrov Defence",
  eco: "C42–C43",
  side: "black",
  level: "Beginner",
  status: "sample",
  tagline: "Answer an attack on e5 with an attack on e4.",
  signature: "1.e4 e5 2.Nf3 Nf6",
  intro: [
    "Instead of protecting e5, Black attacks e4. The centre usually opens and both sides develop quickly in a symmetrical position.",
    "Also called the Russian Game, it is one of the most solid answers to 1.e4.",
  ],
  keyIdeas: [
    "After 3.Nxe5, play 3...d6 first and only then take on e4.",
    "Support the e4 knight with ...d5.",
    "Develop with ...Bd6 or ...Be7 and castle short.",
    "The e-file is open, so get your king off it quickly.",
  ],
  middlegamePlans: [
    { title: "Hold e4", text: "The knight on e4, backed by ...d5 and sometimes ...f5, gives Black active play." },
    { title: "Trade and equalise", text: "The open e-file often leads to rook trades and a level endgame." },
  ],
  lessons: [
    {
      id: "petrov-main",
      title: "Main line: 3.Nxe5",
      kind: "main",
      summary: "Drive the knight back, then take on e4.",
      moves: line(`
        1. e4 e5 2. Nf3 Nf6 3. Nxe5 d6 {Always this first. The knight must move.}
        4. Nf3 Nxe4 5. d4 d5 {The knight on e4 is firmly supported.}
        6. Bd3 Nc6 7. O-O Be7 8. c4 {White attacks the support of the knight.}
        Nb4 {Hitting the d3 bishop. Black stands fine.}
      `),
    },
    {
      id: "petrov-d4",
      title: "Steinitz Attack: 3.d4",
      kind: "variation",
      summary: "White opens the centre instead of taking on e5.",
      moves: line(`
        1. e4 e5 2. Nf3 Nf6 3. d4 Nxe4 4. Bd3 d5 5. Nxe5 Nd7 {Challenging the strong e5 knight.}
        6. Nxd7 Bxd7 7. O-O Bd6 {Easy development and equal chances.}
      `),
    },
    {
      id: "petrov-nxe4",
      title: "Common mistake: copying with 3...Nxe4",
      kind: "mistake",
      summary: "Taking back at once can cost Black the queen.",
      moves: line(`
        1. e4 e5 2. Nf3 Nf6 3. Nxe5 Nxe4? {Too early.}
        4. Qe2 {Now the e4 knight is attacked and the e-file is loaded.}
        Nf6?? {The natural retreat loses at once.}
        5. Nc6+ {A discovered check from the queen. The knight takes Black's queen next.}
      `),
    },
  ],
};

export const nimzoIndian: OpeningCourse = {
  slug: "nimzo-indian",
  name: "Nimzo-Indian Defence",
  eco: "E20–E59",
  side: "black",
  level: "Intermediate",
  status: "sample",
  tagline: "Pin the knight, control e4, and play for structure.",
  signature: "1.d4 Nf6 2.c4 e6 3.Nc3 Bb4",
  intro: [
    "3...Bb4 pins the c3 knight, so White cannot easily play e4. Black is often ready to trade the bishop for the knight.",
    "In return for the bishop pair, White can be left with doubled c-pawns, which become a long-term target.",
  ],
  keyIdeas: [
    "Control e4 with the pin, the f6 knight and often ...b6 and ...Bb7.",
    "Be ready to play ...Bxc3 when it damages White's pawns.",
    "Hit the centre with ...c5 or ...d5.",
    "Keep the position closed if White has two bishops.",
  ],
  middlegamePlans: [
    { title: "Target c4", text: "With doubled c-pawns, ...b6, ...Ba6 and ...Na5 all attack c4." },
    { title: "Central break", text: "...c5 and ...d5 (or ...e5) open the game when Black is better developed." },
  ],
  lessons: [
    {
      id: "nimzo-rubinstein",
      title: "Rubinstein: 4.e3",
      kind: "main",
      summary: "The classical battle for the centre.",
      moves: line(`
        1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 {The pin stops e4.}
        4. e3 O-O 5. Bd3 d5 6. Nf3 c5 {Black has a full share of the centre.}
        7. O-O Nc6 8. a3 Bxc3 9. bxc3 dxc4 10. Bxc4 Qc7 {Black eyes c4 and prepares ...e5.}
      `),
    },
    {
      id: "nimzo-qc2",
      title: "Classical: 4.Qc2",
      kind: "variation",
      summary: "White avoids doubled pawns but spends time with the queen.",
      moves: line(`
        1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. Qc2 {The queen will recapture on c3.}
        O-O 5. a3 Bxc3+ 6. Qxc3 d5 7. Nf3 dxc4 8. Qxc4 b6 {Preparing ...Ba6 with a gain of time.}
        9. Bg5 Ba6 {Black is ahead in development; White has the two bishops.}
      `),
    },
    {
      id: "nimzo-samisch",
      title: "Sämisch: 4.a3",
      kind: "variation",
      summary: "White takes the bishop pair and accepts doubled pawns.",
      moves: line(`
        1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. a3 Bxc3+ 5. bxc3 c5 {Fixing the doubled pawns.}
        6. e3 Nc6 7. Bd3 O-O 8. Ne2 b6 9. e4 Ne8! {A typical retreat: it avoids the Bg5 pin, and ...Ba6 and ...Na5 will attack c4.}
      `),
    },
  ],
};

export const dutch: OpeningCourse = {
  slug: "dutch",
  name: "Dutch Defence",
  eco: "A80–A99",
  side: "black",
  level: "Intermediate",
  status: "sample",
  tagline: "Fight for e4 and the kingside from move one.",
  signature: "1.d4 f5",
  intro: [
    "1...f5 grabs control of e4 and creates an unbalanced game right away. Black often attacks on the kingside.",
    "The price is a slightly weaker king, so Black must know the first few moves.",
  ],
  keyIdeas: [
    "Control e4 with the f-pawn and the f6 knight.",
    "Choose a set-up: Leningrad (...g6) or Stonewall (...d5, ...e6, ...c6).",
    "The queen often goes to e8 and then h5.",
    "Take care of the e8–h5 diagonal early on.",
  ],
  middlegamePlans: [
    { title: "The ...e5 break", text: "In the Leningrad, ...d6 and ...Qe8 prepare ...e5." },
    { title: "Stonewall attack", text: "A knight on e4 and the queen on the kingside give Black attacking chances." },
  ],
  lessons: [
    {
      id: "dutch-leningrad",
      title: "Leningrad Dutch",
      kind: "main",
      summary: "A King's Indian set-up with the f-pawn already on f5.",
      moves: line(`
        1. d4 f5 2. g3 Nf6 3. Bg2 g6 4. Nf3 Bg7 5. O-O O-O 6. c4 d6 7. Nc3 Qe8 {The key move: it supports ...e5 and can swing to the kingside.}
      `),
    },
    {
      id: "dutch-stonewall",
      title: "Stonewall Dutch",
      kind: "variation",
      summary: "A wall of pawns gives Black an iron grip on e4.",
      moves: line(`
        1. d4 f5 2. c4 Nf6 3. g3 e6 4. Bg2 d5 5. Nf3 c6 {The Stonewall: pawns on c6, d5, e6 and f5.}
        6. O-O Bd6 7. b3 {White would like Ba3 to trade Black's good bishop.}
        Qe7 {Stops Ba3. Next come ...O-O and ...Ne4.}
      `),
    },
    {
      id: "dutch-bg5-trap",
      title: "Common mistake: trapping the bishop",
      kind: "mistake",
      summary: "Chasing the bishop on g5 too greedily walks into mate.",
      moves: line(`
        1. d4 f5 2. Bg5 h6 3. Bh4 g5 4. Bg3 f4? {It looks as if the bishop is trapped...}
        5. e3 {...but this opens the d1–h5 diagonal and threatens Qh5 mate.}
        h5 6. Bd3 {Now Bg6 is a threat too.}
        Rh6?? 7. Qxh5+! {The queen pulls the rook away from g6.}
        Rxh5 8. Bg6# {Mate. The black king never moved.}
      `),
    },
  ],
};

export const pirc: OpeningCourse = {
  slug: "pirc",
  name: "Pirc Defence",
  eco: "B07–B09",
  side: "black",
  level: "Intermediate",
  status: "sample",
  tagline: "Let White build a centre, then chip it away.",
  signature: "1.e4 d6 2.d4 Nf6 3.Nc3 g6",
  intro: [
    "Black lets White occupy the centre with pawns and develops behind the lines with ...g6 and ...Bg7. Then ...e5 or ...c5 attacks that centre.",
    "It is flexible and rich in counter-chances, but Black must react in time or be squeezed.",
  ],
  keyIdeas: [
    "Fianchetto the king's bishop and castle.",
    "Strike with ...e5 or ...c5 before White is fully ready.",
    "...Bg4 can remove a key defender of d4.",
    "Against Be3 and Qd2, delay castling and play ...c6 and ...b5.",
  ],
  middlegamePlans: [
    { title: "Pressure on d4", text: "The g7 bishop, a knight on c6 and ...Bg4 all work against d4." },
    { title: "Queenside expansion", text: "...c6 and ...b5 gain space and chase the c3 knight." },
  ],
  lessons: [
    {
      id: "pirc-classical",
      title: "Classical: 4.Nf3",
      kind: "main",
      summary: "Natural development, then a fight for d4.",
      moves: line(`
        1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Nf3 Bg7 5. Be2 O-O 6. O-O Bg4 {Pinning the defender of d4.}
        7. Be3 Nc6 8. Qd2 e5 {The central strike. White must decide what to do with the centre.}
      `),
    },
    {
      id: "pirc-austrian",
      title: "Austrian Attack: 4.f4",
      kind: "variation",
      summary: "White grabs everything; Black hits back with ...c5.",
      moves: line(`
        1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. f4 {The most aggressive set-up.}
        Bg7 5. Nf3 c5! {Do not wait: attack the centre.}
        6. dxc5 Qa5 {Threatens ...Nxe4.}
        7. Bd3 Qxc5 8. Qe2 O-O 9. Be3 Qa5 {White's big centre has shrunk and Black is safe.}
      `),
    },
    {
      id: "pirc-150",
      title: "150 Attack: 4.Be3 and Qd2",
      kind: "variation",
      summary: "White wants Bh6 and h4; Black counters on the queenside first.",
      moves: line(`
        1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be3 c6 {No rush to castle into an attack.}
        5. Qd2 b5 {Space on the queenside, with ideas of ...b4.}
        6. Bd3 Nbd7 7. Nf3 e5 {Black has a foothold in the centre and flexible pieces.}
      `),
    },
  ],
};

export const grunfeld: OpeningCourse = {
  slug: "grunfeld",
  name: "Grünfeld Defence",
  eco: "D70–D99",
  side: "black",
  level: "Advanced",
  status: "sample",
  tagline: "Give White a huge centre — then blow it up.",
  signature: "1.d4 Nf6 2.c4 g6 3.Nc3 d5",
  intro: [
    "Black invites White to build a big pawn centre and then attacks it with ...c5, ...Nc6 and the bishop on g7.",
    "Dynamic and theoretical, it was used by Fischer in the Game of the Century and often by Kasparov.",
  ],
  keyIdeas: [
    "Trade knights on c3 so the g7 bishop hits c3 and d4.",
    "Attack d4 with ...c5, ...Nc6 and ...Bg4.",
    "Use the queenside pawn majority in endgames.",
    "Activity matters more than a pawn.",
  ],
  middlegamePlans: [
    { title: "Siege of d4", text: "...c5, ...Nc6, ...Bg4 and a rook on d8 or c8 tie White down." },
    { title: "Queenside majority", text: "After trades, ...b6–b5 can create an outside passed pawn." },
  ],
  lessons: [
    {
      id: "grun-exchange",
      title: "Exchange Variation",
      kind: "main",
      summary: "The critical test: centre against pressure.",
      moves: line(`
        1. d4 Nf6 2. c4 g6 3. Nc3 d5 {The Grünfeld.}
        4. cxd5 Nxd5 5. e4 Nxc3 6. bxc3 Bg7 {The bishop aims straight at White's centre.}
        7. Bc4 c5 8. Ne2 {Avoids the ...Bg4 pin on f3.}
        Nc6 9. Be3 O-O 10. O-O Bg4 {Provoking f3 and adding to the pressure on d4.}
      `),
    },
    {
      id: "grun-russian",
      title: "Russian System: 5.Qb3",
      kind: "variation",
      summary: "White uses the queen to win control of the centre.",
      moves: line(`
        1. d4 Nf6 2. c4 g6 3. Nc3 d5 4. Nf3 Bg7 5. Qb3 dxc4 6. Qxc4 O-O 7. e4 {White has an ideal centre...}
        a6 {...and Black gets ready to chase the queen.}
        8. Be2 b5 {Gaining time and space.}
      `),
    },
    {
      id: "grun-bf4",
      title: "4.Bf4 and quick ...c5",
      kind: "variation",
      summary: "Against quiet development, Black strikes immediately.",
      moves: line(`
        1. d4 Nf6 2. c4 g6 3. Nc3 d5 4. Bf4 Bg7 5. e3 c5 {Opening the diagonal for the g7 bishop.}
        6. dxc5 Qa5 {Pinning c3 and threatening ...Ne4.}
      `),
    },
  ],
};

export const alekhine: OpeningCourse = {
  slug: "alekhine",
  name: "Alekhine Defence",
  eco: "B02–B05",
  side: "black",
  level: "Intermediate",
  status: "sample",
  tagline: "Tempt the pawns forward, then attack them.",
  signature: "1.e4 Nf6",
  intro: [
    "Black attacks e4 with the knight and invites White to chase it. White's pawns gain space, but they can also become targets.",
    "It takes most 1.e4 players out of their usual preparation.",
  ],
  keyIdeas: [
    "Let the pawns come, then hit them with ...d6.",
    "Put the light-squared bishop on g4 or f5 before ...e6.",
    "Pressure d4 and e5 with ...Nc6 and ...Be7–f6.",
    "Be patient: White has more space at first.",
  ],
  middlegamePlans: [
    { title: "Undermine e5", text: "...d6 and ...dxe5 open lines against an over-extended centre." },
    { title: "Target c4 and d4", text: "The knight on b6 and the bishop on g4 tie White's pieces to defence." },
  ],
  lessons: [
    {
      id: "alek-modern",
      title: "Modern: 4.Nf3",
      kind: "main",
      summary: "White keeps a small, solid centre.",
      moves: line(`
        1. e4 Nf6 {Come and get me.}
        2. e5 Nd5 3. d4 d6 {Attacking the advanced pawn.}
        4. Nf3 Bg4 5. Be2 e6 {The bishop is already outside the pawn chain.}
        6. O-O Be7 7. c4 Nb6 {Solid. Black will castle and press on d4.}
      `),
    },
    {
      id: "alek-four-pawns",
      title: "Four Pawns Attack",
      kind: "variation",
      summary: "White takes as much space as possible.",
      moves: line(`
        1. e4 Nf6 2. e5 Nd5 3. d4 d6 4. c4 Nb6 5. f4 {The biggest centre in chess.}
        dxe5 6. fxe5 Nc6 7. Be3 Bf5 8. Nc3 e6 9. Nf3 Be7 {Black is developed and will hit the centre with ...O-O and ...f6.}
      `),
    },
    {
      id: "alek-exchange",
      title: "Exchange Variation",
      kind: "variation",
      summary: "White trades on d6 and plays for a small plus.",
      moves: line(`
        1. e4 Nf6 2. e5 Nd5 3. d4 d6 4. c4 Nb6 5. exd6 exd6 {The simplest way to take back.}
        6. Nc3 Be7 7. Nf3 O-O 8. Be2 Bg4 {Comfortable development with pressure on d4.}
      `),
    },
  ],
};
