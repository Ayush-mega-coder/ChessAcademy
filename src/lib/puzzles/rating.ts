export const K_FACTOR = 32;
/** Bigger steps for a player's first puzzles, so strong players climb out of easy ones fast. */
export const PROVISIONAL_K = 64;
export const PROVISIONAL_GAMES = 20;
export const MIN_RATING = 400;

export function expectedScore(userRating: number, puzzleRating: number): number {
  return 1 / (1 + 10 ** ((puzzleRating - userRating) / 400));
}

/** Elo update: score is 1 for a clean solve, 0 otherwise. */
export function updateRating(userRating: number, puzzleRating: number, score: 0 | 1, k = K_FACTOR): number {
  const next = userRating + k * (score - expectedScore(userRating, puzzleRating));
  return Math.max(MIN_RATING, Math.round(next));
}
