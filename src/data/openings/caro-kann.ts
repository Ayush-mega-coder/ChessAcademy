import { parseAnnotatedLine as line } from "@/lib/chess/annotated";
import type { OpeningCourse } from "./types";

export const caroKann: OpeningCourse = {
  slug: "caro-kann",
  name: "Caro-Kann Defence",
  eco: "B10–B19",
  side: "black",
  level: "Beginner",
  status: "full",
  tagline: "Rock-solid structure, healthy pieces and a plan you can trust against 1.e4.",
  signature: "1.e4 c6",
  intro: [
    "The Caro-Kann answers 1.e4 with 1...c6, preparing 2...d5 to challenge White's centre immediately. Unlike the French Defence, Black keeps the diagonal of the light-squared bishop open, so that bishop usually develops actively to f5 or g4 before ...e6 closes the pawn chain.",
    "It is a favourite of world champions from Capablanca to Karpov and Carlsen because it gives Black a sound pawn structure with few weaknesses. You accept slightly less space in return for a position where it is very hard for White to create a direct attack.",
  ],
  keyIdeas: [
    "Strike the centre with ...d5 on move two — the whole opening is built on it.",
    "Develop the light-squared bishop (…Bf5 / …Bg4) BEFORE playing …e6.",
    "Keep a compact, healthy pawn structure; endgames often favour Black.",
    "Use the c- and d-pawns to break with …c5 or …e5 at the right moment.",
    "Castle once your pieces are developed — don't rush, but don't wait forever.",
  ],
  middlegamePlans: [
    {
      title: "Classical: the solid fortress",
      text: "After …Bf5, …Bg6 and the exchange of light-squared bishops, Black builds with …e6, …Ngf6, …Be7, …Qc7 and often castles long or short depending on White's choice. The central break …c5 frees the position and challenges d4.",
    },
    {
      title: "Advance: hit the chain at its base",
      text: "With White's pawn on e5, Black attacks d4 with …c5 and pressures it with …Nc6, …Qb6 and sometimes …Ne7–f5. The f5 bishop is Black's best minor piece — keep it outside the pawn chain.",
    },
    {
      title: "Exchange & Panov: play around the isolated pawn",
      text: "In the Panov, White often gets an isolated d-pawn. Blockade it with a knight on d5, trade pieces, and the weakness becomes a long-term target. In the quiet Exchange, a minority attack with …b5–b4 is a typical way to create targets on the queenside.",
    },
  ],
  lessons: [
    {
      id: "ck-foundations",
      title: "Foundations: 1.e4 c6 2.d4 d5",
      kind: "main",
      summary: "The core moves and why …c6 prepares …d5.",
      moves: line(`
        1. e4 {White occupies the centre and opens lines for the queen and bishop.}
        c6 {The Caro-Kann. Black prepares ...d5 while keeping the c8 bishop's diagonal open.}
        2. d4 {White builds the ideal pawn centre.}
        d5 {Black immediately challenges e4. Now White must decide: defend (Nc3), advance (e5) or exchange (exd5).}
      `),
    },
    {
      id: "ck-classical",
      title: "Classical Variation: 4...Bf5",
      kind: "main",
      summary: "The main line — develop the bishop actively, then build a fortress.",
      moves: line(`
        1. e4 c6 2. d4 d5
        3. Nc3 {The most popular move: defends e4 with a piece.}
        dxe4 {Black releases the tension. The pawn on e4 cannot be held.}
        4. Nxe4
        Bf5 {The Classical. The bishop develops with tempo on the e4 knight — the main idea of the Caro-Kann.}
        5. Ng3 {Attacking the bishop.}
        Bg6 {The bishop stays on the active b1–h7 diagonal.}
        6. h4 {White threatens h5, trapping or harassing the bishop.}
        h6 {Gives the bishop a retreat on h7.}
        7. Nf3 Nd7 {Prevents Ne5, which would hit the g6 bishop.}
        8. h5 Bh7
        9. Bd3 Bxd3 {Trading off White's most dangerous attacking bishop.}
        10. Qxd3 e6 {Now the bishop is outside the chain, ...e6 is safe and natural.}
        11. Bd2 Ngf6
        12. O-O-O {White castles long, aiming for a kingside pawn storm.}
        Be7 {Solid development. Black will castle and later play ...c5 or ...Qc7 with a sound, flexible position.}
        13. Kb1 O-O
      `),
    },
    {
      id: "ck-advance",
      title: "Advance Variation: 3.e5 Bf5",
      kind: "main",
      summary: "White grabs space; Black develops the bishop then attacks d4 with …c5.",
      moves: line(`
        1. e4 c6 2. d4 d5
        3. e5 {White gains space and cramps Black's kingside knight.}
        Bf5 {Again the bishop comes out before ...e6 locks it in.}
        4. Nf3 {The Short System — calm development.}
        e6 5. Be2
        c5 {The key break: hit the d4 pawn, the base of White's chain.}
        6. Be3 cxd4 7. Nxd4 Ne7 {The knight heads for c6 or f5 and does not block the f-pawn.}
        8. O-O Nbc6 {Black has completed development and pressures the e5 pawn and d4 knight.}
      `),
    },
    {
      id: "ck-exchange",
      title: "Exchange Variation: 3.exd5 cxd5",
      kind: "variation",
      summary: "A symmetrical structure; Black develops harmoniously and watches the b7 pawn.",
      moves: line(`
        1. e4 c6 2. d4 d5
        3. exd5 cxd5 {Black recaptures toward the centre. The position is symmetrical.}
        4. Bd3 Nc6 {Pressure on d4.}
        5. c3 Nf6
        6. Bf4 Bg4 {Active development, pinning the future f3 knight.}
        7. Qb3 {Hitting b7.}
        Qd7 {Defends b7 along the seventh rank and connects with the bishop.}
        8. Nd2 e6 9. Ngf3 Bd6 {Challenging White's strong f4 bishop.}
        10. Bxd6 Qxd6 11. O-O O-O {Equal. Black can consider a minority attack with ...Rab8, ...b5–b4.}
      `),
    },
    {
      id: "ck-panov",
      title: "Panov–Botvinnik Attack: 4.c4",
      kind: "variation",
      summary: "White plays for an isolated queen's pawn and piece activity.",
      moves: line(`
        1. e4 c6 2. d4 d5 3. exd5 cxd5
        4. c4 {The Panov: a sharper, Queen's-Gambit-like approach.}
        Nf6 5. Nc3 e6 6. Nf3 Be7
        7. cxd5 Nxd5 {The knight occupies the blockade square in front of the d-pawn.}
        8. Bd3 Nc6 9. O-O O-O
        10. Re1 Bf6 {Pressure against d4. White has activity, Black has the better long-term structure.}
      `),
    },
    {
      id: "ck-two-knights",
      title: "Two Knights: 2.Nc3 d5 3.Nf3",
      kind: "variation",
      summary: "A flexible system — Black trades the bishop for a knight and plays solidly.",
      moves: line(`
        1. e4 c6
        2. Nc3 d5 3. Nf3 {White delays d4 to keep options.}
        Bg4 {Pin the knight.}
        4. h3 Bxf3 {Giving up the bishop pair, but damaging nothing and gaining time.}
        5. Qxf3 Nf6 6. d3 e6 7. Bd2 Nbd7 {Solid set-up: ...Bd6/...Be7, castling and later ...e5 or ...d4.}
      `),
    },
    {
      id: "ck-karpov",
      title: "Karpov System: 4...Nd7",
      kind: "variation",
      summary: "Prepare …Ngf6 without allowing a pawn-structure-damaging Nxf6+.",
      moves: line(`
        1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4
        Nd7 {Prepares ...Ngf6 so that after Nxf6+ Black recaptures with a knight and keeps a healthy structure.}
        5. Nf3 Ngf6 6. Nxf6+ Nxf6
        7. Bc4 Bf5 8. Qe2 e6 {The bishop is out first again — then ...e6.}
        9. Bg5 Be7 10. O-O-O O-O {Black is solid; plans include ...b5 and ...Nd5.}
      `),
    },
    {
      id: "ck-mistake-nd6",
      title: "Common mistake: the Nd6# trap",
      kind: "mistake",
      summary: "Why …Ngf6 is a blunder after Qe2 in the Karpov line.",
      moves: line(`
        1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Nd7
        5. Qe2 {A sneaky move: the queen lines up on the e-file with Black's king.}
        Ngf6?? {Natural-looking but a blunder. The e7 pawn is now pinned.}
        6. Nd6# {Smothered mate! The knight can't be taken because exd6 is illegal (the pawn is pinned to the king), and the king is surrounded by its own pieces. Lesson: after Qe2, play ...e6 or ...Ndf6 first.}
      `),
    },
    {
      id: "ck-mistake-ne6",
      title: "Common mistake: the …h6 Nxe6 sacrifice",
      kind: "mistake",
      summary: "The move-order slip that decided Deep Blue vs Kasparov, 1997.",
      moves: line(`
        1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Nd7
        5. Ng5 {Eyeing f7 and e6.}
        Ngf6 6. Bd3 e6 7. N1f3
        h6? {Kicking the knight looks natural, but the knight has a sacrifice.}
        8. Nxe6! {White gives a piece to rip open the e-file and trap Black's king in the centre.}
        Qe7 9. O-O fxe6
        10. Bg6+ Kd8 {Black's king is stuck and White's attack is crushing. The correct move order is 7...Bd6 followed by ...h6.}
      `),
    },
    {
      id: "ck-mistake-bg4",
      title: "Common mistake: an early …Bg4 in the Exchange",
      kind: "mistake",
      summary: "Developing the bishop too early leaves b7 loose.",
      moves: line(`
        1. e4 c6 2. d4 d5 3. exd5 cxd5 4. Bd3 Nc6 5. c3
        Bg4?! {The bishop leaves the queenside, and the b7 pawn is suddenly undefended.}
        6. Qb3 {Hitting b7 and d5 at once. Black has to make concessions (...Qd7 or ...Na5). Develop with ...Nf6 first, and bring the bishop out only when Qb3 can be met.}
      `),
    },
  ],
};
