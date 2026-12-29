# Admin dashboard (`/admin`)

Shows players, sign-ups, logins, visits, time on the site, popular pages, devices, where visitors come from,
and the most active players. Only the emails you list can open it; for everyone else it says "not found".

## Turn it on (about 5 minutes)

1. **Supabase → SQL Editor → New query**: paste [`supabase/migrations/0006_site_stats.sql`](../supabase/migrations/0006_site_stats.sql) and click **Run**.
   It creates the `site_events` table (visits) and the function that adds them up.
2. **Vercel → Settings → Environment Variables** (Production):
   - `ADMIN_EMAILS` = the Google email(s) you sign in with, comma-separated, e.g. `you@gmail.com`
   - `SUPABASE_SECRET_KEY` must already be set (it is, if online play works).
   - Optional: `ADMIN_TIMEZONE` (default `Asia/Kolkata`) for how days are grouped.
3. Redeploy, sign in on the site and open **/admin** (also in the menu: Account → Admin · site stats).

Sign-up and login numbers work straight away (they come from Supabase). Visit numbers start counting after step 1.

If visits stay at 0, run [`supabase/migrations/0008_visit_permissions.sql`](../supabase/migrations/0008_visit_permissions.sql)
(needed if 0006 was run before December 8, 2026). The dashboard shows a yellow note when visits can't be saved.

## Games analysed

Run [`supabase/migrations/0007_game_analyses.sql`](../supabase/migrations/0007_game_analyses.sql) the same way as step 1.
Counting starts from then; earlier analyses weren't recorded. A game counts when its report finishes, once per player
and game (guests share one count per game). Only a fingerprint of the moves is stored.

## Who saw their game report

Run [`supabase/migrations/0012_player_reports.sql`](../supabase/migrations/0012_player_reports.sql) the same way as step 1.
From then on, the "Who saw their game report" list shows each signed-in player who ran the 10/20-game report: their
Chess.com or Lichess name, how many reports, when, and whether the latest one finished. Earlier reports weren't recorded.

## Replying to feedback

Run [`supabase/migrations/0013_feedback_replies.sql`](../supabase/migrations/0013_feedback_replies.sql) the same way as step 1.
Each message in "Feedback & suggestions" then has **Reply** and **Mark as done**. The person sees a bar at the top of the site
on their next visit, and the reply on `/feedback`. You see "Seen by them" once they have looked.

- Signed-in players see replies on any device. Signed-out visitors see them in the browser they wrote from.
- Messages sent signed out before this step can only be answered by email, if they left one.
- "Email them" opens your own mail app with the reply filled in. The site doesn't send emails itself.

## How visits are counted

- Each browser gets an anonymous random id. A **visit** is a run of page views with no gap longer than 30 minutes
  (a new tab is also a new visit).
- **Time on site**: while a tab is visible and was used in the last 5 minutes, the page sends a "still here" ping every
  30 seconds. A visit lasts from its first page view to its last ping (capped at 4 hours).
- The first page view is sent by a tiny script at the top of the page, before the rest loads, so a one-second visit counts.
- **Page views** go up every time a page is opened or reloaded.
- Visits aren't linked to accounts. No IP addresses, names or page contents are stored.
- `/admin` and sign-in pages aren't counted.
- To keep only a year of visits, run the `delete` line at the bottom of the migration now and then.

## Leaving your own visits out

Run [`supabase/migrations/0014_hide_own_visits.sql`](../supabase/migrations/0014_hide_own_visits.sql) the same way as step 1.
Visits from browsers where an `ADMIN_EMAILS` account has signed in are then left out of the visit numbers. Nothing is deleted.
To leave out a second account of yours without making it an admin, set `STATS_HIDE_EMAILS` on Vercel (comma-separated).
