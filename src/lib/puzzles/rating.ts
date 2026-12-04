export const K_FACTOR = 32;
export const MIN_RATING = 400;

export function expectedScore(userRating: number, puzzleRating: number): number {
  return 1 / (1 + 10 ** ((puzzleRating - userRating) / 400));
}

/** Elo update: score is 1 for a clean solve, 0 otherwise. */
export function updateRating(userRating: number, puzzleRating: number, score: 0 | 1, k = K_FACTOR): number {
  const next = userRating + k * (score - expectedScore(userRating, puzzleRating));
  return Math.max(MIN_RATING, Math.round(next));
}
