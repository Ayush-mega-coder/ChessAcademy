import type { Puzzle } from "@/data/puzzles";
import { DAILY_LIBRARY } from "@/data/daily";
import { dayNumber } from "@/lib/progress/dates";
import { toPuzzle } from "./library";

/** Real Lichess puzzles rated 1400–1900 (see scripts/build-daily.mjs). */
export const DAILY_BANK: Puzzle[] = DAILY_LIBRARY.map((lp) => toPuzzle(lp));

/**
 * Deterministic daily pick: everyone sees the same puzzle on the same local date.
 * Steps through the bank with a stride coprime to its length so consecutive days vary in theme.
 */
export function dailyPuzzleIndex(dateKey: string, count: number): number {
  if (count <= 0) return 0;
  let stride = 7;
  while (gcd(stride, count) !== 1) stride++;
  return (((dayNumber(dateKey) * stride) % count) + count) % count;
}

export function dailyPuzzle(dateKey: string, bank: Puzzle[] = DAILY_BANK): Puzzle {
  return bank[dailyPuzzleIndex(dateKey, bank.length)];
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}
