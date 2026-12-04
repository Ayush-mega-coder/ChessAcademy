import { parseAnnotatedLine as line } from "@/lib/chess/annotated";
import type { OpeningCourse } from "./types";

export const sicilian: OpeningCourse = {
  slug: "sicilian",
  name: "Sicilian Defence",
  eco: "B20–B99",
  side: "black",
  level: "Advanced",
  status: "sample",
  tagline: "The fighting reply to 1.e4 — imbalance, counterplay and winning chances.",
  signature: "1.e4 c5",
  intro: [
    "1...c5 fights for d4 from the side instead of mirroring White in the centre. After the Open Sicilian (2.Nf3 and 3.d4), Black trades a flank pawn for White's central d-pawn and gets a half-open c-file plus a central pawn majority.",
    "The resulting positions are sharp and asymmetrical: White often attacks the king, Black counterattacks on the queenside. It is the most popular and best-scoring answer to 1.e4 at master level.",
  ],
  keyIdeas: [
    "Trade the c-pawn for White's d-pawn to gain a central majority.",
    "Use the half-open c-file: rooks on c8, pressure on c3 and c2.",
    "Prepare the central breaks …d5 or …e5 at the right moment.",
    "…a6 and …b5 gain queenside space and prepare …b4.",
  ],
  middlegamePlans: [
    { title: "Queenside counter-attack", text: "Push …b5–b4 to chase the c3 knight, then pressure e4 and the c-file." },
    { title: "Central break with …d5", text: "When …d5 can be played safely, Black usually equalises or takes over the initiative." },
  ],
  lessons: [
    {
      id: "sic-najdorf",
      title: "Najdorf: 5...a6",
      kind: "main",
      summary: "The most famous Sicilian — flexible and ambitious.",
      moves: line(`
        1. e4 c5 2. Nf3 d6 3. d4 cxd4 {Trading a wing pawn for a centre pawn.}
        4. Nxd4 Nf6 5. Nc3 a6 {The Najdorf: controls b5 and prepares ...e5 or ...b5.}
        6. Be3 e5 {Gains space and kicks the knight.}
        7. Nb3 Be6 8. f3 Be7 {The English Attack structure. Black aims for ...d5 or a queenside expansion.}
      `),
    },
    {
      id: "sic-alapin",
      title: "Alapin: 2.c3",
      kind: "variation",
      summary: "White prepares d4 with a pawn; Black hits e4 at once.",
      moves: line(`
        1. e4 c5 2. c3 {White wants to recapture on d4 with a pawn.}
        Nf6 {Attacking e4 straight away.}
        3. e5 Nd5 4. d4 cxd4 5. Nf3 Nc6 6. cxd4 d6 {Black challenges the e5 pawn and develops freely.}
      `),
    },
    {
      id: "sic-mistake-siberian",
      title: "Common mistake: the Siberian Trap",
      kind: "mistake",
      summary: "In the Smith-Morra Gambit, a routine h3 loses the queen.",
      moves: line(`
        1. e4 c5 2. d4 cxd4 3. c3 dxc3 4. Nxc3 Nc6 5. Nf3 e6 6. Bc4 Qc7 7. O-O Nf6 8. Qe2 Ng4
        9. h3?? {Natural — but it loses.}
        Nd4! {The queen is attacked, and Nxd4 is met by ...Qh2#. White loses the queen.}
      `),
    },
  ],
};

export const french: OpeningCourse = {
  slug: "french",
  name: "French Defence",
  eco: "C00–C19",
  side: "black",
  level: "Intermediate",
  status: "sample",
  tagline: "A resilient counter-punching defence built around …e6 and …d5.",
  signature: "1.e4 e6",
  intro: [
    "1...e6 prepares 2...d5, attacking e4 with a pawn. The trade-off is clear: Black's pawn chain is very solid but the c8 bishop is temporarily locked in.",
    "Black's play revolves around pawn breaks against White's chain — …c5 against d4 and …f6 against e5.",
  ],
  keyIdeas: [
    "Attack the base of White's pawn chain with …c5.",
    "Undermine the head of the chain with …f6.",
    "Activate or trade the 'French bishop' on c8 (…b6/…Ba6 or …Bd7–b5).",
  ],
  middlegamePlans: [
    { title: "Pressure on d4", text: "…c5, …Nc6, …Qb6 and …Nge7–f5 all hit d4. If it falls, White's centre collapses." },
    { title: "The …f6 break", text: "Once your king is safe, …f6 opens the f-file for your rooks." },
  ],
  lessons: [
    {
      id: "fr-winawer",
      title: "Winawer: 3.Nc3 Bb4",
      kind: "main",
      summary: "Pin the knight and fight for e4 — sharp and principled.",
      moves: line(`
        1. e4 e6 2. d4 d5 3. Nc3 Bb4 {The Winawer: pin the knight that defends e4.}
        4. e5 c5 {Hitting the chain at once.}
        5. a3 Bxc3+ 6. bxc3 Ne7 {Black has doubled White's pawns; White has the bishop pair and kingside chances.}
      `),
    },
    {
      id: "fr-advance",
      title: "Advance: 3.e5",
      kind: "variation",
      summary: "Pile up on d4 and gain queenside space.",
      moves: line(`
        1. e4 e6 2. d4 d5 3. e5 c5 4. c3 Nc6 5. Nf3 Qb6 {Three pieces now attack d4.}
        6. a3 c4 {Gains queenside space and fixes White's b-pawn.}
      `),
    },
    {
      id: "fr-mistake-milner-barry",
      title: "Common mistake: grabbing d4 too early",
      kind: "mistake",
      summary: "The Milner-Barry trap — a discovered attack wins the queen.",
      moves: line(`
        1. e4 e6 2. d4 d5 3. e5 c5 4. c3 Nc6 5. Nf3 Qb6 6. Bd3 cxd4 7. cxd4
        Nxd4? 8. Nxd4 Qxd4?? {Black has won a pawn... or has he?}
        9. Bb5+ {The bishop checks and uncovers the d1 queen's attack on d4. Black loses the queen.}
      `),
    },
  ],
};

export const italian: OpeningCourse = {
  slug: "italian",
  name: "Italian Game",
  eco: "C50–C54",
  side: "white",
  level: "Beginner",
  status: "sample",
  tagline: "Classical development and a timeless attack on f7.",
  signature: "1.e4 e5 2.Nf3 Nc6 3.Bc4",
  intro: [
    "One of the oldest openings in chess. White develops quickly, aims the bishop at the weak f7 square and prepares to castle.",
    "Modern practice favours the slow 'Giuoco Pianissimo' with c3 and d3, building up for a later d4 break.",
  ],
  keyIdeas: [
    "Develop knights before bishops, castle early.",
    "Target f7 — the square only Black's king defends.",
    "Prepare d4 with c3 to build a big centre.",
  ],
  middlegamePlans: [
    { title: "Slow build-up", text: "c3, d3, Re1, Nbd2–f1–g3 and a well-timed d4 or a kingside attack." },
    { title: "Queenside space", text: "a4 and b4 gain space and keep the c5 bishop under pressure." },
  ],
  lessons: [
    {
      id: "it-pianissimo",
      title: "Giuoco Pianissimo",
      kind: "main",
      summary: "The modern, slow Italian with c3 and d3.",
      moves: line(`
        1. e4 e5 2. Nf3 Nc6 3. Bc4 {The bishop eyes f7.}
        Bc5 4. c3 {Preparing d4.}
        Nf6 5. d3 {Solid: protects e4 and keeps options.}
        d6 6. O-O O-O 7. Re1 a6 8. a4 {Gains queenside space; the bishop on c4 keeps a retreat on a2.}
      `),
    },
    {
      id: "it-two-knights",
      title: "Two Knights: 4.Ng5",
      kind: "variation",
      summary: "White attacks f7 directly; Black gambits a pawn.",
      moves: line(`
        1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 {Double attack on f7.}
        d5 5. exd5 Na5 {The main line: Black hits the bishop.}
        6. Bb5+ c6 7. dxc6 bxc6 8. Be2 h6 9. Nf3 e4 10. Ne5 {White keeps the extra pawn; Black has activity.}
      `),
    },
    {
      id: "it-mistake-fried-liver",
      title: "Common mistake: 5...Nxd5 — the Fried Liver",
      kind: "mistake",
      practice: true,
      summary: "Punish the natural recapture with a knight sacrifice on f7.",
      moves: line(`
        1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5
        Nxd5? {Natural, but now f7 collapses.}
        6. Nxf7! Kxf7 7. Qf3+ Ke6 8. Nc3 {Black's king is dragged into the centre and the pinned d5 knight is under triple attack.}
      `),
    },
  ],
};

export const queensGambit: OpeningCourse = {
  slug: "queens-gambit",
  name: "Queen's Gambit",
  eco: "D06–D69",
  side: "white",
  level: "Intermediate",
  status: "sample",
  tagline: "Offer a wing pawn for lasting central control.",
  signature: "1.d4 d5 2.c4",
  intro: [
    "2.c4 attacks Black's d5 pawn from the side. It isn't a true gambit — if Black takes, White can usually regain the pawn — but it lures the d-pawn away from the centre.",
    "The Queen's Gambit leads to strategic positions rich in classical ideas: minority attacks, isolated pawns and hanging pawns.",
  ],
  keyIdeas: [
    "Use c4 to challenge d5 and win central space.",
    "Develop with Nc3, Bg5 / Bf4, e3 and Nf3.",
    "In the Exchange structure, play the minority attack (b4–b5).",
  ],
  middlegamePlans: [
    { title: "Minority attack", text: "Two queenside pawns (a & b) attack three to create a weak c-pawn for Black." },
    { title: "Central break e4", text: "After full development, e3–e4 frees White's pieces and gains space." },
  ],
  lessons: [
    {
      id: "qg-qgd",
      title: "Queen's Gambit Declined: Orthodox",
      kind: "main",
      summary: "Black holds d5 with …e6 — the classical main line.",
      moves: line(`
        1. d4 d5 2. c4 e6 {Declining: d5 is defended by a pawn.}
        3. Nc3 Nf6 4. Bg5 {Pinning the knight that defends d5.}
        Be7 5. e3 O-O 6. Nf3 Nbd7 7. Rc1 c6 8. Bd3 dxc4 9. Bxc4 Nd5 {Capablanca's freeing manoeuvre — Black trades pieces to relieve the cramp.}
      `),
    },
    {
      id: "qg-qga",
      title: "Queen's Gambit Accepted",
      kind: "variation",
      summary: "Black takes on c4; White regains it with rapid development.",
      moves: line(`
        1. d4 d5 2. c4 dxc4 3. Nf3 Nf6 4. e3 e6 5. Bxc4 {The pawn is regained.}
        c5 6. O-O a6 {Black prepares ...b5; White has a pleasant centre.}
      `),
    },
    {
      id: "qg-mistake-elephant",
      title: "Common mistake: the Elephant Trap",
      kind: "mistake",
      summary: "Grabbing the 'pinned' knight loses a piece.",
      moves: line(`
        1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Nbd7 5. cxd5 exd5
        6. Nxd5?? {White thinks the f6 knight is pinned.}
        Nxd5! 7. Bxd8 Bb4+ {The point: a check that wins back the queen.}
        8. Qd2 Bxd2+ 9. Kxd2 Kxd8 {Black is a piece up.}
      `),
    },
  ],
};

export const london: OpeningCourse = {
  slug: "london",
  name: "London System",
  eco: "D02 / A46",
  side: "white",
  level: "Beginner",
  status: "sample",
  tagline: "A reliable set-up you can play against almost anything.",
  signature: "1.d4 d5 2.Bf4",
  intro: [
    "The London is a system: White develops the dark-squared bishop to f4 early, then builds a solid pyramid with e3, c3, Nf3, Nbd2 and Bd3.",
    "It is easy to learn and leads to comfortable middlegames, which is why it is popular from club level to world class.",
  ],
  keyIdeas: [
    "Bf4 before e3 so the bishop isn't locked in.",
    "Build the c3–d4–e3 pyramid and support e4 or a kingside attack with Ne5.",
    "Keep the bishop when Black plays …Bd6: retreat to g3.",
  ],
  middlegamePlans: [
    { title: "Ne5 and the kingside", text: "A knight on e5 supported by f4 and Qf3/Qh5 ideas creates attacking chances." },
    { title: "The e4 break", text: "With Nbd2 and Bd3, e3–e4 opens the centre in White's favour." },
  ],
  lessons: [
    {
      id: "lon-main",
      title: "The London Set-up vs …d5",
      kind: "main",
      summary: "Build the pyramid and keep the f4 bishop.",
      moves: line(`
        1. d4 d5 2. Bf4 {Develop the bishop before e3.}
        Nf6 3. e3 e6 4. Nf3 c5 5. c3 {The pyramid: c3–d4–e3.}
        Nc6 6. Nbd2 Bd6 7. Bg3 {Keep the bishop; if ...Bxg3 then hxg3 opens the h-file.}
        O-O 8. Bd3 {Natural development; e4 or Ne5 come next.}
      `),
    },
    {
      id: "lon-kid",
      title: "Against the King's Indian set-up",
      kind: "variation",
      summary: "Same pieces, same squares — with h3 to keep the bishop safe.",
      moves: line(`
        1. d4 Nf6 2. Bf4 g6 3. e3 Bg7 4. Nf3 O-O 5. Be2 d6 6. h3 {A retreat square for the bishop.}
        c5 7. c3 {Solid; White plans O-O and a later e4.}
      `),
    },
    {
      id: "lon-mistake-b2",
      title: "Common mistake: forgetting b2",
      kind: "mistake",
      summary: "After Bf4 leaves c1, …Qb6 hits the b2 pawn.",
      moves: line(`
        1. d4 d5 2. Bf4 c5 3. e3 Qb6 {The queen hits b2, which the bishop no longer defends.}
        4. Nc3 {White offers the pawn...}
        Qxb2?! 5. Nb5 {...and the knight threatens Nc7+, forking king and rook. Grabbing b2 is very risky for Black; for White, know this resource or defend with Qc1/Nc3.}
      `),
    },
  ],
};
