-- Shows who has seen their 10/20-game report (/report) on the /admin dashboard. Run once in the
-- Supabase SQL editor, after 0001–0011. Safe to run more than once.
--
-- One row per report a signed-in player runs, updated as games are added to it. The website's
-- /api/report route writes here with the server-only secret key; the browser can't read or write
-- this table (row-level security on, no policies). The report itself isn't stored.

create table if not exists public.player_reports (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Random id made by the browser for one run of the report.
  run_id text not null check (char_length(run_id) between 8 and 64),
  site text not null check (site in ('chesscom', 'lichess')),
  chess_username text not null check (char_length(chess_username) between 1 and 40),
  games_requested smallint not null check (games_requested in (10, 20)),
  games_analysed smallint not null check (games_analysed between 1 and games_requested),
  finished boolean not null default false,
  unique (user_id, run_id)
);

create index if not exists player_reports_time_idx on public.player_reports (created_at desc);

alter table public.player_reports enable row level security;
revoke all on public.player_reports from anon, authenticated;
grant usage on schema public to service_role;
grant select, insert, update, delete on public.player_reports to service_role;

notify pgrst, 'reload schema';
