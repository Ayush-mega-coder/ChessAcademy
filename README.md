# 64 Squares

A modern chess-learning web app: interactive tactical puzzles, a daily puzzle, move-by-move opening courses
(full Caro-Kann course plus five sample courses), learning paths, and progress tracking with rating, streaks
and achievements.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**,
**chess.js** (all chess rules) and **react-chessboard** (board UI).

## Quick start

Requires **Node.js 20.9+** (developed on Node 22).

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000.

### Production

```bash
npm run build
```

```bash
npm start
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run typecheck` | TypeScript, no emit |
| `npm run lint` | ESLint (Next.js core-web-vitals + TS rules) |
| `npm test` | Vitest unit tests — includes replaying **every puzzle solution and every opening line** through chess.js |
| `npm run test:e2e` | Playwright end-to-end tests against the production server (run `npm run build` first) |
| `npm run check` | typecheck + lint + unit tests + production build |

First-time E2E setup on a new machine (downloads Chromium for Playwright):

```bash
npx playwright install chromium
```

## Features

- **Homepage** — hero, live playable board preview, popular openings, daily challenge, learning paths, progress & streak preview.
- **Chessboard** (`src/components/board/ChessBoard.tsx`) — drag & drop, click-to-move, selected square, legal-move dots/capture rings,
  last-move and check highlights, promotion picker (incl. under-promotion), board flipping. Every move is validated by chess.js.
- **Analysis board & game report** (`/board`) — import a PGN (paste, file, multi-game files) or pull recent games from
  Chess.com / Lichess by username. Stockfish 19 (in-browser WASM) analyses every move and labels it brilliant, great, best,
  excellent, good, book, forced, inaccuracy, mistake, miss or blunder, with accuracy per player and per game phase, an
  evaluation bar and graph, best-move arrows, "show best line", retry-the-mistake practice, live multi-line engine,
  variations, and keyboard navigation. Book moves come from the Lichess chess-openings list (CC0) —
  rebuild with `node scripts/build-opening-book.mjs`. Logic lives in `src/lib/analysis/`.
- **Puzzles** (`/puzzles`, `/puzzles/daily`) — FEN start positions, SAN *or* UCI solutions, automatic opponent replies,
  correct/incorrect detection (any checkmate accepted on the final move), two-level hints, animated solution, explanations,
  restart/next, difficulty, rating and themes, filters, session score, Elo-style puzzle rating (first attempt only).
- **Opening trainer** (`/openings/[slug]`) — Learn mode (step through with commentary, arrow keys, play the move yourself) and
  Practice mode (find your side's moves; opponent auto-plays; mistakes counted; hints). Each course has ECO code, introduction,
  strategic ideas, variations, common mistakes and typical middlegame plans.
- **Dashboard** (`/dashboard`) — rating chart, streak calendar, course & path progress, achievements, recent puzzles, reset.
- **Learning paths** (`/learn`) — Beginner, Intermediate, Advanced; steps complete automatically.

## Project structure

```
src/
  app/                 routes (server components) + proxy.ts (real 404s for unknown courses)
  components/          board/, puzzles/, openings/, dashboard/, home/, layout/, ui/
  data/                puzzles.ts, openings/*.ts, paths.ts — plain typed data
  lib/chess/           SAN/UCI parsing, line validation, status helpers, annotated-line parser
  lib/puzzles/         pure puzzle engine, rating, daily selection
  lib/progress/        data model, pure reducers, achievements, repository + store, hooks
tests/unit/            Vitest
tests/e2e/             Playwright
```

## Adding content

**Puzzle** — append to `src/data/puzzles.ts`:

```ts
{ id: "p020", title: "…", fen: "<FEN, solver to move>", solution: ["Qxf7+", "Kh8", "Qf8#"], // or UCI: ["h5f7", …]
  rating: 1300, difficulty: "Intermediate", themes: ["Mate in 2"], goal: "White to move and mate in two.", explanation: "…" }
```

**Opening lesson** — lines are PGN-like text with `{comments}`:

```ts
moves: line(`1. e4 {Comment on e4} c6 2. d4 d5 {Comment on d5}`)
```

Run `npm test`: it fails if any move is illegal, if written SAN differs from canonical SAN, or if a "Mate in N" puzzle doesn't end in mate.

## Accounts & cloud storage (next step)

Progress is stored in `localStorage` through the `ProgressRepository` interface (`src/lib/progress/repository.ts`).
To add accounts: implement `ProgressRepository` against your API (e.g. NextAuth + Postgres), then call
`setProgressRepository(new CloudProgressRepository(userId))` after sign-in. All state changes are pure reducers in
`src/lib/progress/reducers.ts`, so they can run identically on the server.

## Deployment

Any Node host works (`npm run build && npm start`). On Vercel, import the repository — no environment variables are required.

## Training modes

| Page | What it does |
| --- | --- |
| `/puzzles/themes` | Tactics Academy: 38 themes (forks, pins, mating patterns, endgames…), puzzles adapt to your rating |
| `/puzzles/rush` | Puzzle Rush: 3-minute, 5-minute and survival modes with personal bests |
| `/endgames` | Endgame trainer: basic mates, king and pawn, Lucena, Philidor — played against Stockfish |
| `/play` | Play the computer at five levels, from any position (`/play?fen=…&level=easy`) |
| `/play/online` | Find an opponent online |
| `/dashboard` | Daily goal, streak, strengths and weaknesses by theme, rush/endgame/game stats |

### Puzzle library

Library puzzles come from the [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0) and live in
`public/puzzle-data/` as small JSON files, loaded only when a theme or Rush is opened. To rebuild them from a
Lichess CSV (the full file or any subset with the same columns):

```bash
npm run puzzles:build -- path/to/lichess_db_puzzle.csv
```

`PER_THEME` and `RUSH_PER_BAND` environment variables control how many puzzles are kept.

### Engine

`public/engine/` holds the single-threaded "lite" WebAssembly build of Stockfish 19 (from the `stockfish` npm
package, GPLv3 — see `public/engine/README.md`). It runs in a Web Worker in the browser; no server or special
headers are needed.

## Accounts (optional)

Google / email sign-in, public profiles (`/u/<username>`), cloud-synced progress, game history and a leaderboard,
powered by [Supabase](https://supabase.com). Without the two `NEXT_PUBLIC_SUPABASE_*` variables the site runs exactly as
before, with progress kept in the browser. Setup steps: [docs/ACCOUNTS_SETUP.md](docs/ACCOUNTS_SETUP.md).

## Play online (optional)

`/play/online` finds an opponent among the players who are looking at that moment. The search goes on while the player uses the
rest of the site (for example to play the computer), and `SeekBanner` tells them when someone turns up. Searches are
`waiting` rows in `online_games` marked in `end_reason` (`src/lib/online/match.ts`), so there is no extra SQL to run: it
works as soon as play-a-friend does.

## Play a friend online (optional)

`/play/friend` creates a live game with a clock and an invite link (`/g/<id>`). Both boards update in real time through
Supabase Realtime; every move is checked with chess.js on the server (`src/app/api/online/route.ts`) before it is saved,
so the game is cheat-proof. Draw offers, resign, abort, flag on time and rematch are included, and finished games go
into both players' history. Needs accounts plus one more SQL file and the server-only `SUPABASE_SECRET_KEY`:
[docs/ONLINE_PLAY_SETUP.md](docs/ONLINE_PLAY_SETUP.md).
