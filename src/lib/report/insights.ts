import { gameAccuracy, type MoveClass, type Phase } from "@/lib/analysis/classify";
import type { GameResult, PlayerGame, PlayerMove } from "./games";

/**
 * Turns 10–20 analysed games into a player report: metrics, a score per skill,
 * strengths, weaknesses and tips. Pure, so it is unit-tested.
 */

export type SkillKey = "opening" | "middlegame" | "endgame" | "tactics" | "conversion" | "time";

export interface Skill {
  key: SkillKey;
  label: string;
  /** 0–100, null when the games don't show enough of it. */
  score: number | null;
  detail: string;
}

export interface Record3 {
  games: number;
  wins: number;
  draws: number;
  losses: number;
  /** Points scored, 0–100%. */
  score: number;
}

export interface OpeningStat extends Record3 {
  name: string;
  color: "w" | "b";
  accuracy: number | null;
}

export interface Finding {
  title: string;
  text: string;
}

export interface Tip {
  title: string;
  text: string;
  href?: string;
  linkLabel?: string;
}

export interface KeyMistake {
  game: PlayerGame;
  move: PlayerMove;
}

export interface PlayerInsights {
  games: number;
  record: Record3;
  accuracy: number | null;
  /** Average per game. */
  perGame: { blunders: number; mistakes: number; misses: number; inaccuracies: number; brilliant: number; great: number };
  phaseAccuracy: Record<Phase, number | null>;
  /** Which phase most of the player's blunders and mistakes happen in. */
  errorsByPhase: Record<Phase, number>;
  skills: Skill[];
  byColor: { w: Record3 & { accuracy: number | null }; b: Record3 & { accuracy: number | null } };
  bySpeed: (Record3 & { speed: string })[];
  vsStronger: Record3;
  vsWeaker: Record3;
  openings: OpeningStat[];
  /** Games where the player was clearly winning (≥ 85%) and how many they won. */
  conversion: { chances: number; won: number };
  /** Games where the player was clearly losing (≤ 15%) and how many they saved. */
  comebacks: { chances: number; saved: number };
  time: { gamesWithClocks: number; gamesInTimeTrouble: number; errors: number; errorsInTimeTrouble: number } | null;
  strengths: Finding[];
  weaknesses: Finding[];
  tips: Tip[];
  keyMistakes: KeyMistake[];
  bestGame: PlayerGame | null;
}

const ERRORS = new Set<MoveClass>(["mistake", "blunder", "miss"]);
const PHASES: Phase[] = ["opening", "middlegame", "endgame"];

const points = (r: GameResult) => (r === "win" ? 1 : r === "draw" ? 0.5 : 0);

export function recordOf(games: PlayerGame[]): Record3 {
  const wins = games.filter((g) => g.result === "win").length;
  const draws = games.filter((g) => g.result === "draw").length;
  const losses = games.length - wins - draws;
  const score = games.length ? (games.reduce((s, g) => s + points(g.result), 0) / games.length) * 100 : 0;
  return { games: games.length, wins, draws, losses, score: Math.round(score) };
}

const mean = (xs: (number | null)[]): number | null => {
  const v = xs.filter((x): x is number => x !== null && Number.isFinite(x));
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
};

const r1 = (n: number) => Math.round(n * 10) / 10;
const clamp = (n: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n));

/** Opening family: "Sicilian Defense: Najdorf Variation" → "Sicilian Defense". */
export function openingFamily(name: string | null): string {
  if (!name) return "Unknown opening";
  return name.split(/[:,]/)[0].trim() || "Unknown opening";
}

/** Seconds left that count as time trouble for a time control: 10% of the start, between 10 and 30 seconds. */
export function lowTimeLimit(baseTime: number): number {
  return clamp(baseTime * 0.1, 10, 30);
}

function inTimeTrouble(g: PlayerGame, m: PlayerMove): boolean {
  return g.baseTime !== null && m.clock !== null && m.clock < lowTimeLimit(g.baseTime);
}

/** Accuracy over all the player's moves in one phase, across games (moves weigh equally). */
function phaseAccuracyAcross(games: PlayerGame[], phase: Phase): { accuracy: number | null; moves: number } {
  const losses = games.flatMap((g) => g.moves.filter((m) => m.phase === phase && m.cls !== "book" && m.cls !== "forced").map((m) => m.accuracyLoss));
  const gameMoves = games.reduce((s, g) => s + g.moves.length, 0) / Math.max(1, games.length);
  return { accuracy: losses.length >= 6 ? gameAccuracy(losses, gameMoves) : null, moves: losses.length };
}

export function buildInsights(games: PlayerGame[]): PlayerInsights {
  const n = games.length;
  const count = (cls: MoveClass) => games.reduce((s, g) => s + (g.counts[cls] ?? 0), 0);
  const perGame = {
    blunders: n ? r1(count("blunder") / n) : 0,
    mistakes: n ? r1(count("mistake") / n) : 0,
    misses: n ? r1(count("miss") / n) : 0,
    inaccuracies: n ? r1(count("inaccuracy") / n) : 0,
    brilliant: n ? r1(count("brilliant") / n) : 0,
    great: n ? r1(count("great") / n) : 0,
  };

  const phaseAccuracy = Object.fromEntries(PHASES.map((p) => [p, phaseAccuracyAcross(games, p).accuracy])) as Record<Phase, number | null>;
  const errorsByPhase = Object.fromEntries(
    PHASES.map((p) => [p, games.reduce((s, g) => s + g.moves.filter((m) => m.phase === p && ERRORS.has(m.cls)).length, 0)]),
  ) as Record<Phase, number>;
  const endgameGames = games.filter((g) => g.moves.some((m) => m.phase === "endgame")).length;

  // Conversion and comebacks
  const winning = games.filter((g) => g.maxWin >= 85);
  const conversion = { chances: winning.length, won: winning.filter((g) => g.result === "win").length };
  const losing = games.filter((g) => g.minWin <= 15);
  const comebacks = { chances: losing.length, saved: losing.filter((g) => g.result !== "loss").length };

  // Time
  const timed = games.filter((g) => g.baseTime !== null && g.moves.some((m) => m.clock !== null));
  const time = timed.length
    ? {
        gamesWithClocks: timed.length,
        gamesInTimeTrouble: timed.filter((g) => g.moves.some((m) => inTimeTrouble(g, m))).length,
        errors: timed.reduce((s, g) => s + g.moves.filter((m) => ERRORS.has(m.cls)).length, 0),
        errorsInTimeTrouble: timed.reduce((s, g) => s + g.moves.filter((m) => ERRORS.has(m.cls) && inTimeTrouble(g, m)).length, 0),
      }
    : null;

  // Skills
  const tacticalErrors = n ? (count("blunder") + count("miss")) / n : 0;
  const skills: Skill[] = [
    {
      key: "opening",
      label: "Opening",
      score: round(phaseAccuracy.opening),
      detail: phaseAccuracy.opening === null ? "Not enough opening moves out of book." : `${phaseAccuracy.opening.toFixed(0)}% accuracy after leaving theory.`,
    },
    {
      key: "middlegame",
      label: "Middlegame",
      score: round(phaseAccuracy.middlegame),
      detail: phaseAccuracy.middlegame === null ? "Not enough middlegame moves." : `${phaseAccuracy.middlegame.toFixed(0)}% accuracy.`,
    },
    {
      key: "endgame",
      label: "Endgame",
      score: endgameGames >= 2 ? round(phaseAccuracy.endgame) : null,
      detail: endgameGames >= 2 && phaseAccuracy.endgame !== null ? `${phaseAccuracy.endgame.toFixed(0)}% accuracy in ${endgameGames} endgames.` : "Too few games reached an endgame.",
    },
    {
      key: "tactics",
      label: "Tactics",
      score: n ? Math.round(clamp(100 - tacticalErrors * 25)) : null,
      detail: `${r1(tacticalErrors)} blunders or missed wins per game.`,
    },
    {
      key: "conversion",
      label: "Converting wins",
      score: conversion.chances >= 2 ? Math.round((conversion.won / conversion.chances) * 100) : null,
      detail: conversion.chances >= 2 ? `Won ${conversion.won} of ${conversion.chances} games where you were clearly winning.` : "Too few clearly winning positions to judge.",
    },
    {
      key: "time",
      label: "Time management",
      score:
        time && time.gamesWithClocks >= 3
          ? Math.round(clamp(100 - (time.gamesInTimeTrouble / time.gamesWithClocks) * 50 - (time.errors ? (time.errorsInTimeTrouble / time.errors) * 50 : 0)))
          : null,
      detail: time
        ? `Short on time in ${time.gamesInTimeTrouble} of ${time.gamesWithClocks} games; ${time.errorsInTimeTrouble} of ${time.errors} serious errors came in time trouble.`
        : "These games have no clock times.",
    },
  ];

  // Colour, speed, rating gap
  const colorStat = (c: "w" | "b") => {
    const gs = games.filter((g) => g.color === c);
    return { ...recordOf(gs), accuracy: mean(gs.map((g) => g.accuracy)) };
  };
  const byColor = { w: colorStat("w"), b: colorStat("b") };
  const speeds = [...new Set(games.map((g) => g.speed).filter(Boolean))];
  const bySpeed = speeds.map((speed) => ({ speed, ...recordOf(games.filter((g) => g.speed === speed)) })).sort((a, b) => b.games - a.games);
  const rated = games.filter((g) => g.myRating !== null && g.oppRating !== null);
  const vsStronger = recordOf(rated.filter((g) => g.oppRating! - g.myRating! >= 50));
  const vsWeaker = recordOf(rated.filter((g) => g.myRating! - g.oppRating! >= 50));

  // Openings, per family and colour
  const groups = new Map<string, PlayerGame[]>();
  for (const g of games) {
    const key = `${g.color}|${openingFamily(g.opening)}`;
    groups.set(key, [...(groups.get(key) ?? []), g]);
  }
  const openings: OpeningStat[] = [...groups.entries()]
    .map(([key, gs]) => {
      const [color, name] = key.split("|") as ["w" | "b", string];
      return { name, color, ...recordOf(gs), accuracy: mean(gs.map((g) => g.phases.opening ?? g.accuracy)) };
    })
    .sort((a, b) => b.games - a.games || b.score - a.score);

  const keyMistakes: KeyMistake[] = games
    .flatMap((game) => game.moves.filter((m) => ERRORS.has(m.cls) && m.fenBefore).map((move) => ({ game, move })))
    .sort((a, b) => b.move.loss - a.move.loss)
    .slice(0, 8);

  const bestGame = games.filter((g) => g.accuracy !== null).sort((a, b) => b.accuracy! - a.accuracy!)[0] ?? null;

  const base = {
    games: n,
    record: recordOf(games),
    accuracy: mean(games.map((g) => g.accuracy)),
    perGame,
    phaseAccuracy,
    errorsByPhase,
    skills,
    byColor,
    bySpeed,
    vsStronger,
    vsWeaker,
    openings,
    conversion,
    comebacks,
    time,
    keyMistakes,
    bestGame,
  };
  const { strengths, weaknesses, tips } = judge(base);
  return { ...base, strengths, weaknesses, tips };
}

const round = (x: number | null) => (x === null ? null : Math.round(x));

type Base = Omit<PlayerInsights, "strengths" | "weaknesses" | "tips">;

const SKILL_TIPS: Record<SkillKey, Tip> = {
  opening: {
    title: "Learn your openings one move deeper",
    text: "You lose ground soon after the opening theory ends. Pick one opening for White and one defence for each of 1.e4 and 1.d4, and learn the plans, not just the moves.",
    href: "/openings",
    linkLabel: "Opening courses",
  },
  middlegame: {
    title: "Slow down in the middlegame",
    text: "Most of your accuracy drops when the position gets complicated. Before each move, ask what your opponent's last move threatens, then check every capture and check.",
    href: "/puzzles/themes",
    linkLabel: "Tactics by theme",
  },
  endgame: {
    title: "Practise basic endgames",
    text: "You give away points once the queens come off. King activity, passed pawns and rook endings decide most endgames — learn the key positions.",
    href: "/endgames",
    linkLabel: "Endgame trainer",
  },
  tactics: {
    title: "Blunder-check every move",
    text: "Before you let go of a piece, check: is anything I own undefended? Can my opponent give check or capture something? Daily tactics practice makes this automatic.",
    href: "/puzzles/themes/hangingPiece",
    linkLabel: "Hanging-piece puzzles",
  },
  conversion: {
    title: "Finish the job when you're winning",
    text: "You reach winning positions but don't always win them. When ahead, trade pieces (not pawns), remove your opponent's counterplay first, and don't rush.",
    href: "/endgames",
    linkLabel: "Practise winning endgames",
  },
  time: {
    title: "Manage your clock",
    text: "Many of your errors come when you're short on time. Play the opening faster, think longer only at critical moments, and keep at least a fifth of your time for the end.",
    href: "/puzzles/rush",
    linkLabel: "Puzzle Rush for speed",
  },
};

function judge(b: Base): { strengths: Finding[]; weaknesses: Finding[]; tips: Tip[] } {
  const strengths: Finding[] = [];
  const weaknesses: Finding[] = [];
  const tips: Tip[] = [];
  if (b.games === 0) return { strengths, weaknesses, tips };

  // Skills compared with the player's own average, so every level gets useful feedback.
  const scored = b.skills.filter((s) => s.score !== null) as (Skill & { score: number })[];
  const avg = scored.length ? scored.reduce((s, x) => s + x.score, 0) / scored.length : 0;
  const sorted = [...scored].sort((x, y) => y.score - x.score);
  for (const s of sorted.slice(0, 2)) if (s.score >= avg && s.score >= 55) strengths.push({ title: s.label, text: s.detail });
  const weak = [...sorted].reverse().filter((s) => s.score < avg || s.score < 60).slice(0, 2);
  for (const s of weak) {
    weaknesses.push({ title: s.label, text: s.detail });
    tips.push(SKILL_TIPS[s.key]);
  }

  // Openings with at least 2 games
  const known = b.openings.filter((o) => o.games >= 2 && o.name !== "Unknown opening");
  const best = [...known].sort((x, y) => y.score - x.score)[0];
  const worst = [...known].sort((x, y) => x.score - y.score)[0];
  const side = (c: "w" | "b") => (c === "w" ? "White" : "Black");
  if (best && best.score >= 60) strengths.push({ title: `${best.name} as ${side(best.color)}`, text: `${best.score}% score in ${best.games} games. Keep playing it.` });
  if (worst && worst !== best && worst.score <= 40) {
    weaknesses.push({ title: `${worst.name} as ${side(worst.color)}`, text: `${worst.score}% score in ${worst.games} games.` });
    tips.push({
      title: `Fix your ${worst.name}`,
      text: `You scored ${worst.score}% with it as ${side(worst.color)}. Review those games' first 15 moves, or switch to a simpler line you understand.`,
      href: "/openings",
      linkLabel: "Browse openings",
    });
  }

  // Colour gap
  const { w, b: bl } = b.byColor;
  if (w.games >= 3 && bl.games >= 3 && Math.abs(w.score - bl.score) >= 20) {
    const [good, bad] = w.score > bl.score ? (["White", "Black"] as const) : (["Black", "White"] as const);
    weaknesses.push({ title: `Results with ${bad}`, text: `${Math.min(w.score, bl.score)}% with ${bad} against ${Math.max(w.score, bl.score)}% with ${good}.` });
    tips.push({
      title: `Build a solid repertoire for ${bad}`,
      text: `Your ${bad} games go noticeably worse. Choose one reliable opening with ${bad} and stick with it for your next 20 games.`,
      href: "/openings",
      linkLabel: "Opening courses",
    });
  }

  // Comebacks
  if (b.comebacks.chances >= 3 && b.comebacks.saved / b.comebacks.chances >= 0.34) {
    strengths.push({ title: "Fighting spirit", text: `You saved ${b.comebacks.saved} of ${b.comebacks.chances} games where you were clearly losing.` });
  }

  // Brilliant / great moves
  if (b.perGame.brilliant + b.perGame.great >= 0.5) {
    strengths.push({ title: "Finds strong moves", text: `${r1(b.perGame.brilliant + b.perGame.great)} brilliant or great moves per game.` });
  }

  // Missed wins (the opponent erred and the player didn't punish it)
  if (b.perGame.misses >= 0.5 && !tips.some((t) => t.href === "/puzzles/themes/hangingPiece")) {
    tips.push({
      title: "Punish your opponent's mistakes",
      text: `You missed ${b.perGame.misses} winning chances per game after your opponent erred. When they make an unexpected move, look for what it left undefended.`,
      href: "/puzzles/themes/fork",
      linkLabel: "Fork puzzles",
    });
  }

  // Where the errors happen
  const totalErrors = PHASES.reduce((s, p) => s + b.errorsByPhase[p], 0);
  if (totalErrors >= 4) {
    const worstPhase = PHASES.reduce((x, y) => (b.errorsByPhase[y] > b.errorsByPhase[x] ? y : x));
    const share = Math.round((b.errorsByPhase[worstPhase] / totalErrors) * 100);
    if (share >= 50 && !weaknesses.some((w) => w.title.toLowerCase() === worstPhase)) {
      weaknesses.push({ title: `Errors in the ${worstPhase}`, text: `${share}% of your mistakes and blunders happen in the ${worstPhase}.` });
    }
  }

  // Always end with a review habit.
  tips.push({
    title: "Review every loss",
    text: "Open each game you lose on the analysis board and find the moment it went wrong. Retry your mistakes below until you find the better move.",
    href: "/board",
    linkLabel: "Analysis board",
  });

  return { strengths: strengths.slice(0, 4), weaknesses: weaknesses.slice(0, 4), tips: dedupe(tips).slice(0, 5) };
}

function dedupe(tips: Tip[]): Tip[] {
  const seen = new Set<string>();
  return tips.filter((t) => (seen.has(t.title) ? false : (seen.add(t.title), true)));
}
