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

Chess.com's accuracy formula is secret. Ours is fitted to the accuracies Chess.com itself gave real games:

    accuracy = 100 x mean(e^(-0.0453 x loss)) ^ (2.918 x (1 + 0.0774 x ln(moves / 30)))

`loss` is the win% a move gave up, on a flatter win-chance curve than the labels use (`accuracySlope`). `moves` is how
many moves the player made, kept between 10 and 80. The earlier formula had no length term, so easy moves in long games
pushed the score up: it was 3 points too high past 40 moves and about 1 too low in short games.

### Data

- **Club level**: 215 public games with Chess.com's accuracies for both sides (430 scores), nearly all rapid and nearly
  all from one player's published history, rated about 300-1600, most of them 800-1200.
- **2800 and up**: no games with both moves and Chess.com accuracy were available. Instead, 67 scores from Chess.com
  blitz tournament games were fitted to the published median and middle half for 2800+ blitz (86.1; 81.4-90.6, from
  whatsthisposition.com/chess-accuracy). So this end is right on average, but not checked game by game.
- **1400-2800** is interpolated between the two and is the least certain.

### Result

| Standard (depth 14) | Average gap to Chess.com | Average difference | More than 5 too high |
|---|---|---|---|
| Before, 215 games | 3.7 points | +1.8 (too generous) | 22% |
| Now, same games (cross-validation) | 3.1 points | +0.1 | |
| Before, 46 new games | 3.4 points | +1.3 | 14% |
| Now, 46 new games never used for the fit | 2.7 points | 0.0 | 9% |

Single games can still differ, by 22 points in the worst case seen: Chess.com searches with another engine setup and its
formula isn't known. "Fast" (depth 10) is rougher: 3.8 points on average and 0.7 too low, about as far off as before.
"Deep" (depth 18) was checked on 17 of the fitted games: 3.0 points on average and 1.3 too low.
`tests/fixtures/chesscom-review.json` keeps one game as a regression test.

The 10/20-game report keeps analysed games in the browser. Raise the version of `KEY` in `src/lib/report/cache.ts` when
the formula changes, or old games keep their old accuracy.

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
