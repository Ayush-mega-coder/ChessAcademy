-- Counts analysed games for the /admin dashboard. Run once in the Supabase SQL editor, after 0001–0006.
-- Safe to run more than once.
--
-- The website's /api/analysis route writes here with the server-only secret key; the browser can't
-- read or write this table (row-level security on, no policies). The moves aren't stored, only a
-- fingerprint of them, so that the same game analysed twice by one player counts once.

create table if not exists public.game_analyses (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  -- Kept (without the player) when an account is deleted, so the total doesn't go down.
  user_id uuid references auth.users (id) on delete set null,
  game_hash text not null check (char_length(game_hash) = 64),
  unique (user_id, game_hash)
);

create index if not exists game_analyses_time_idx on public.game_analyses (created_at desc);

alter table public.game_analyses enable row level security;
revoke all on public.game_analyses from anon, authenticated;
grant select, insert on public.game_analyses to service_role;

create or replace function public.admin_analysis_stats(days integer default 30, tz text default 'Asia/Kolkata')
returns json
language sql
stable
security definer
set search_path = public
as $$
  with per_day as (
    select (created_at at time zone tz)::date as d, count(*) as n
    from public.game_analyses group by 1
  ),
  daily as (
    select to_char(g.d::date, 'YYYY-MM-DD') as day, coalesce(p.n, 0) as value
    from generate_series(((now() at time zone tz)::date - (days - 1))::timestamp, (now() at time zone tz)::date::timestamp, interval '1 day') as g(d)
    left join per_day p on p.d = g.d::date
  )
  select json_build_object(
    'total', (select count(*) from public.game_analyses),
    'inRange', (select coalesce(sum(value), 0) from daily),
    'today', (select count(*) from public.game_analyses where (created_at at time zone tz)::date = (now() at time zone tz)::date),
    'daily', (select coalesce(json_agg(daily order by day), '[]') from daily)
  );
$$;

revoke all on function public.admin_analysis_stats(integer, text) from public, anon, authenticated;
grant execute on function public.admin_analysis_stats(integer, text) to service_role;

notify pgrst, 'reload schema';
