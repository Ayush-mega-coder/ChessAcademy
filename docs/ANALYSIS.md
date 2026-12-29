# How the game report scores moves

Stockfish 19 (lite) searches every position in the visitor's browser. The code is in `src/lib/analysis/classify.ts`.

## Winning chances

Evaluations become winning chances with a logistic curve. Its slope depends on the mover's rating: flatter up to
1200, rising to Lichess' curve at 2300, because weaker players convert an advantage less often. The rating comes from
the PGN; without one, 1200 is assumed. The slope values are our own estimate.

## Labels

Chess.com publishes its cut-offs for the winning chances a move gives up, and the report uses the same ones:
up to 2% excellent, 5% good, 10% inaccuracy, 20% mistake, more is a blunder.

- **Brilliant**: a good piece sacrifice that isn't won straight back, played by choice (a piece that was lost anyway doesn't count), when no ordinary move was
  already about a piece ahead.
- **Great**: the only good move at a moment that matters.
- **Miss**: the opponent's error left a winning position and the move lets much of it go.

Chess.com doesn't publish the exact rules for these three, so they can differ on single moves.

## Accuracy

Chess.com's accuracy formula is secret. Ours is a curve with two constants, fitted to the accuracies Chess.com gave 38 public
games (76 scores): 50 for players rated 580–1180, 16 in games rated about 1100–1560, and 10 for players rated 2850+. Games rated between
about 1560 and 2850 weren't in the sample.

| At depth 14 | Average gap to Chess.com | Average difference |
|---|---|---|
| Before (Lichess-style formula) | 8.7 points | +7.6 (too generous) |
| Now | 3.5 points | +0.4 |
| Now, on games left out of the fit (cross-validation) | 3.7 points | +0.4 |

61 of 76 scores are within 5 points and the largest gap is 12. The same game can vary by a point or two between runs
and depth settings. `tests/fixtures/chesscom-review.json` keeps one of the games as a regression test.

The "Fast" setting (depth 10) averages 3.7 points from Chess.com on the same games. "Deep" (depth 18) was checked on 11
of them, and wasn't used for the fit: 3.2 points, against 10.3 before.

## Games played on this site

"Analyse this game" appears when a game against the computer or a friend ends, on every game in a player's history and on
its replay page. It opens `/board` and starts the report. The "64 Squares" option under "My games" on `/board` lists
a signed-in player's games too. Games played by hand on `/board` have "Analyse my game" under
the board. Games against a friend can only be analysed once they are over.

## Who can analyse, and saved games

Single-game analysis is open to everyone. To ask for sign-in again, set `ANALYSIS_NEEDS_SIGN_IN` to `true` in
`src/lib/features.ts`; nothing else needs to change. The 10/20-game report always needs an account.

"Save game" needs [`supabase/migrations/0011_saved_games.sql`](../supabase/migrations/0011_saved_games.sql), run once in
the Supabase SQL editor. Saved games are private to the player.
