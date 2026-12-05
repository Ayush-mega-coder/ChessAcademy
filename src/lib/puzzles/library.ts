import type { Difficulty, Puzzle } from "@/data/puzzles";
import { THEME_BY_KEY, themeLabel } from "./themes";

/** Compact puzzle format stored in public/puzzle-data (see scripts/build-puzzles.mjs). */
export interface LibraryPuzzle {
  /** Lichess puzzle id */
  i: string;
  /** FEN with the solver to move */
  f: string;
  /** Solution in UCI, space separated: solver, reply, solver, … */
  m: string;
  /** Lichess puzzle rating */
  r: number;
  /** Theme keys, space separated */
  t: string;
  /** Opponent's last move (UCI), for highlighting */
  l: string;
}

export function difficultyFor(rating: number): Difficulty {
  if (rating < 1200) return "Beginner";
  if (rating < 1800) return "Intermediate";
  return "Advanced";
}

export function toPuzzle(lp: LibraryPuzzle, focusTheme?: string): Puzzle {
  const solution = lp.m.split(" ");
  const keys = lp.t ? lp.t.split(" ") : [];
  const side = lp.f.split(" ")[1] === "b" ? "Black" : "White";
  const solverMoves = Math.ceil(solution.length / 2);
  const mate = keys.find((k) => /^mateIn\d$/.test(k));
  const goal = mate
    ? `${side} to move and mate in ${mate.slice(-1)}.`
    : solverMoves === 1
      ? `${side} to move. Find the best move.`
      : `${side} to move. Find the best ${solverMoves} moves.`;
  const ordered = focusTheme && keys.includes(focusTheme) ? [focusTheme, ...keys.filter((k) => k !== focusTheme)] : keys;
  const ideas = ordered
    .map((k) => THEME_BY_KEY[k])
    .filter(Boolean)
    .slice(0, 2)
    .map((t) => `${t.label}: ${t.description.charAt(0).toLowerCase()}${t.description.slice(1)}`);
  return {
    id: `li-${lp.i}`,
    title: ordered.length ? themeLabel(ordered[0]) : "Tactic",
    fen: lp.f,
    solution,
    rating: lp.r,
    difficulty: difficultyFor(lp.r),
    themes: ordered.slice(0, 3).map(themeLabel),
    themeKeys: keys,
    goal,
    explanation: `${ideas.join(" ")} This position comes from a real game played on Lichess (puzzle ${lp.i}).`.trim(),
    lastMove: lp.l ? { from: lp.l.slice(0, 2), to: lp.l.slice(2, 4) } : undefined,
    sourceUrl: `https://lichess.org/training/${lp.i}`,
  };
}

const cache = new Map<string, Promise<LibraryPuzzle[]>>();

function load(path: string): Promise<LibraryPuzzle[]> {
  let p = cache.get(path);
  if (!p) {
    p = fetch(path).then((res) => {
      if (!res.ok) throw new Error(`Could not load ${path}`);
      return res.json() as Promise<LibraryPuzzle[]>;
    });
    p.catch(() => cache.delete(path));
    cache.set(path, p);
  }
  return p;
}

export function loadTheme(key: string): Promise<LibraryPuzzle[]> {
  if (!THEME_BY_KEY[key]) return Promise.reject(new Error(`Unknown theme ${key}`));
  return load(`/puzzle-data/themes/${key}.json`);
}

export function loadRushPool(): Promise<LibraryPuzzle[]> {
  return load("/puzzle-data/rush.json");
}
