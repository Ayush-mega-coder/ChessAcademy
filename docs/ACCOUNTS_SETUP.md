# Turning on accounts (Google sign-in, profiles, game history)

The site works without this — progress is then kept in each visitor's browser.
Once these steps are done, players can sign in, get a public profile at `/u/<username>`,
keep their rating and progress on every device, see their game history and appear on `/leaderboard`.

Allow about 15 minutes.

## 1. Create a Supabase project

1. Go to <https://supabase.com>, sign up and click **New project**.
2. Pick a name (e.g. `chess-academy`), a database password (save it somewhere) and the region closest to your players.
3. Wait until the project is ready.

## 2. Create the database tables

1. In the Supabase dashboard open **SQL Editor → New query**.
2. Copy everything from [`supabase/migrations/0001_accounts.sql`](../supabase/migrations/0001_accounts.sql), paste it, and click **Run**.
   It creates the `profiles` and `games` tables, the security rules (everyone can read profiles; only you can change yours)
   and a trigger that creates a profile when someone signs up.

3. Then run [`supabase/migrations/0002_backfill_profiles.sql`](../supabase/migrations/0002_backfill_profiles.sql) the same way.
   It creates profiles for anyone who signed in before step 2, and lets the site create a missing profile itself.
4. Finally run [`supabase/migrations/0003_grants.sql`](../supabase/migrations/0003_grants.sql). It gives the website's key
   access to the tables (newer Supabase projects don't do this automatically — without it you'll see
   "permission denied for table profiles").
5. Run [`supabase/migrations/0005_elo.sql`](../supabase/migrations/0005_elo.sql). It adds each player's chess Elo, used by
   the **Elo** leaderboard. (Until it's run, everything else keeps working and the Elo leaderboard shows a reminder.)

## 3. Turn on Google sign-in

1. Open <https://console.cloud.google.com>, create (or pick) a project.
2. **APIs & Services → OAuth consent screen**: choose *External*, fill in the app name, support email and your site URL, then publish.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**, type *Web application*.
   - **Authorized redirect URIs**: add the callback URL that Supabase shows on its Google provider page.
     It looks like `https://<your-project-ref>.supabase.co/auth/v1/callback`.
4. Copy the **Client ID** and **Client secret**.
5. In Supabase open **Authentication → Sign In / Providers → Google**, switch it on and paste the ID and secret. Save.

Email sign-in links work out of the box (Supabase's built-in mailer has a low hourly limit; add your own SMTP under
**Authentication → Emails** if you get many sign-ups).

## 4. Tell Supabase where your site lives

**Authentication → URL Configuration**:

- **Site URL**: your live address, e.g. `https://64squares.online`
- **Redirect URLs**: add
  - `https://64squares.online/auth/callback`
  - `http://localhost:3000/auth/callback` (for local development)
  - optionally `https://*-your-team.vercel.app/auth/callback` for Vercel preview deployments

> **Players keep getting signed out?** A sign-in only counts on the address it was made on. Make sure the **Site URL**
> is exactly the address people use (e.g. `https://64squares.online`) and that its `/auth/callback` is in
> **Redirect URLs**. The site also sends visitors from other addresses of the same deployment to the main one.
> Sign-ins can't carry over into the built-in browsers of WhatsApp, Instagram and similar apps; the site shows those
> players an "Open in Chrome" button.

## 5. Add the keys to Vercel

1. In Supabase open **Project Settings → API Keys** (or **Connect**) and copy the **Project URL** and the **publishable** key
   (older projects call it the **anon** key). Never use the *secret* / *service_role* key in the website.
2. In Vercel open your project → **Settings → Environment Variables** and add:

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | the Project URL |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | the publishable (or anon) key |
   | `NEXT_PUBLIC_SITE_URL` | `https://64squares.online` |

3. **Redeploy** (Deployments → ⋯ → Redeploy) so the new values are built in.

For local development copy `.env.example` to `.env.local` and fill in the same two values.

## Done — check it

1. Open the site: a **Sign in** button appears in the top bar.
2. Sign in with Google. You land on your profile; progress you had in that browser has moved into your account.
3. Play a game on `/play` — it shows up under **Game history** on your profile.
4. Change your username under **Settings**.

## Good to know

- Ratings and scores are calculated in the browser and saved by the player's own session. That's fine for a learning site,
  but a determined user could edit their own numbers. Server-side verification (re-checking each puzzle on the server)
  is the next step if the leaderboard ever needs to be cheat-proof.
- Deleting an account (Settings → Delete account) removes the profile, progress and games permanently.

## Next: online play

To let players play each other by invite link, follow [ONLINE_PLAY_SETUP.md](ONLINE_PLAY_SETUP.md).
