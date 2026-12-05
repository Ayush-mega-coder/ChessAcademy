# Turning on online play (play a friend)

Players create a game at **/play/friend**, send the invite link (`/g/<id>`) to a friend, and play live
with a chess clock, draw offers, resign, abort and rematch. Finished games appear in both players' game history.
Anyone with the link can watch.

It builds on accounts, so do [ACCOUNTS_SETUP.md](ACCOUNTS_SETUP.md) first. Then allow about 5 minutes.

## 1. Create the live-games table

In Supabase open **SQL Editor → New query**, paste everything from
[`supabase/migrations/0004_online_games.sql`](../supabase/migrations/0004_online_games.sql) and click **Run**.

It creates the `online_games` table (read-only for the website's public key) and turns on Realtime for it, so
moves reach the other player instantly.

Then run [`supabase/migrations/0005_online_grants.sql`](../supabase/migrations/0005_online_grants.sql) the same way
(it lets the website's server write to the table — newer Supabase projects need this).

Check: **Database → Publications → supabase_realtime** should list `online_games`.

## 2. Give the website's server the secret key

Moves are checked on the server (`/api/online`) before they are saved, so nobody can play an illegal move or
move for their opponent. That route needs Supabase's secret key.

1. Supabase → **Project Settings → API Keys** → copy the **secret** key (older projects: **service_role**).
2. Vercel → your project → **Settings → Environment Variables** → add

   | Name | Value |
   | --- | --- |
   | `SUPABASE_SECRET_KEY` | the secret key |

   Do **not** add `NEXT_PUBLIC_` in front — that would publish the key to every visitor.
3. **Redeploy**.

For local development add the same line to `.env.local`.

## Done — check it

1. Sign in, open **Play → Play a friend online**, pick a time control and click **Create game**.
2. Open the invite link in another browser (or a private window) and sign in with a different account. Click **Join game**.
3. Make a move — it appears on the other screen straight away.

## Good to know

- The clock starts after each side has made its first move; until then either player can abort.
- If a player's time runs out, the other player's screen ends the game (the server double-checks the time).
- Online games go into the game history on profiles, but don't change the puzzle rating or the "games played" counter
  (those count games against the computer).
