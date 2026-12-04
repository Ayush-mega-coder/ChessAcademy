# 64 Squares Chess Academy — Build Plan

## 1. Inspection summary

- Workspace was empty. Scaffolded with `create-next-app` → **Next.js 16.5 (App Router, `cacheComponents` on)**, React 19, TypeScript, Tailwind CSS v4, ESLint.
- Chess logic: **chess.js 1.4** (all legality, SAN/UCI parsing, check/mate/draw detection, FEN/PGN).
- Board UI: **react-chessboard 5.x** (drag & drop, animations, arrows, square styles). We wrap it in our own
  `ChessBoard` component that adds click-to-move, legal-move dots, last-move / check highlighting and a promotion picker.
- No chess rule is implemented by hand: every move goes through `chess.js`.

## 2. Architecture

```
src/
  app/                      Routes (server components that render client islands)
    page.tsx                Home
    puzzles/page.tsx        Puzzle trainer (all puzzles, filters)
    puzzles/daily/page.tsx  Daily puzzle
    openings/page.tsx       Opening catalogue
    openings/[slug]/page.tsx Opening course (static params)
    learn/page.tsx          Learning paths (beginner / intermediate / advanced)
    dashboard/page.tsx      Progress, rating, streak, achievements
    board/page.tsx          Analysis board (FEN / PGN import & export, undo, flip)
  components/
    board/                  ChessBoard, PromotionPicker, useChessGame, MoveList
    puzzles/                PuzzleTrainer, DailyPuzzle
    openings/               OpeningTrainer, course sections
    home/                   Homepage sections
    dashboard/              Stat cards, rating chart, achievements
    layout/                 Navbar, Footer, Logo
    ui/                     Button, Card, Badge, ProgressBar …
  data/
    puzzles.ts              Puzzle bank (FEN + SAN/UCI solution + theme + explanation)
    openings/*.ts           Opening courses (Caro-Kann full, five sample courses)
    paths.ts                Learning paths
  lib/
    chess/                  move parsing (SAN/UCI), line validation, helpers
    puzzles/                pure puzzle-session engine, Elo rating, daily selection
    progress/               ProgressData model, pure reducers, achievements,
                            repository interface + LocalStorage implementation, store
```

### Key design decisions

- **Puzzle format**: `{ fen, solution: string[] }` where `solution` alternates player / opponent moves,
  starting with the player (side to move in the FEN). Each move may be SAN (`Qxf7#`) or UCI (`h5f7`, `e7e8q`).
  On the final move any checkmate is accepted, so alternative mates are never marked wrong.
- **Opening format**: course → lessons → moves (`san` + optional `comment`). Each lesson has a `kind`
  (`main`, `variation`, `mistake`) and a learner side. Practice mode auto-plays the opponent and asks
  the learner to find their moves.
- **Validation**: a unit test replays every puzzle solution and every lesson line through chess.js, so
  an illegal or mistyped move fails the build pipeline (`npm test`).
- **Progress**: `ProgressRepository` interface (`load` / `save`). v1 ships `LocalStorageProgressRepository`;
  a future `CloudProgressRepository` (API + auth) can be swapped in without touching UI. All state changes
  are pure reducer functions (unit tested), exposed through a tiny external store + `useSyncExternalStore`.
- **Rating**: Elo-style update against the puzzle rating (K = 32, first attempt only; a hint or a mistake
  counts as a loss).
- **Streak**: consecutive local calendar days with at least one solved puzzle or completed lesson.
- **Daily puzzle**: deterministic pick from the bank by local date, so every user sees the same puzzle.

## 3. Phases

| Phase | Scope | Exit criteria |
|------|-------|---------------|
| 1 | Design system, layout, navbar/footer, homepage (hero, CTAs, board preview, popular openings, daily challenge, learning paths, progress preview) | Renders on mobile / tablet / desktop |
| 2 | `ChessBoard` + `useChessGame`: drag & drop, click-to-move, selection + legal destinations, last move, check, promotion picker, undo, restart, flip, FEN/PGN | Analysis board page fully usable |
| 3 | Puzzle bank, puzzle engine, trainer UI (hint, solution, explanation, next/restart, score, difficulty, theme, terminal states), daily puzzle | Puzzles solvable by drag and click |
| 4 | Caro-Kann full course + 5 sample courses, Learn & Practice modes, course content sections | Every line legal; practice completes |
| 5 | Progress store, rating, streak, achievements, dashboard, learning paths | Progress persists across reloads |
| 6 | Unit tests (Vitest), E2E smoke tests (Playwright), lint, production build, README | `npm test`, `npm run lint`, `npm run build`, E2E all green |

## 4. Status

All six phases complete. Quality gate (`npm run check` + `npm run test:e2e`):
196 unit tests, 58 E2E tests (incl. every page at 375 / 820 / 1440 px with no horizontal overflow or console errors),
clean typecheck, lint and production build.

## 5. Future work (post v1)

- User accounts (NextAuth / Clerk) + cloud progress (Postgres via Prisma) behind `ProgressRepository`.
- Larger puzzle bank (Lichess puzzle DB import with the same `{fen, solution}` format).
- Engine analysis (Stockfish WASM) on the analysis board.
- Spaced-repetition scheduling for opening lines; premium courses / subscriptions.
