-- Lets the /admin dashboard see when signed-in players come back. Run once in the Supabase SQL
-- editor, after 0001–0009. Safe to run more than once.
--
-- When someone is signed in, the site links their browser's anonymous visitor id to their account.
-- After that, every visit from that browser counts for that player, even on days they don't sign in.
-- Server-only, like the other stats tables: the browser can't read or write it.

create table if not exists public.visitor_links (
  visitor_id text not null check (char_length(visitor_id) <= 64),
  user_id uuid not null references auth.users (id) on delete cascade,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  primary key (visitor_id, user_id)
);

create index if not exists visitor_links_user_idx on public.visitor_links (user_id);
create index if not exists site_events_visitor_idx on public.site_events (visitor_id, created_at);

alter table public.visitor_links enable row level security;
revoke all on public.visitor_links from anon, authenticated;
grant usage on schema public to service_role;
grant select, insert, update, delete on public.visitor_links to service_role;

-- One row per linked player: visits and active days in the range, plus all-time totals.
create or replace function public.admin_player_visits(days integer default 30, tz text default 'Asia/Kolkata')
returns json
language sql
stable
security definer
set search_path = public
as $$
  with ev as (
    select l.user_id, e.session_id, e.created_at
    from public.visitor_links l
    join public.site_events e on e.visitor_id = l.visitor_id
  ),
  sessions as (
    select user_id, session_id, min(created_at) as started,
           extract(epoch from max(created_at) - min(created_at)) + 15 as seconds
    from ev group by user_id, session_id
  ),
  per_user as (
    select user_id,
           count(*) filter (where started >= now() - make_interval(days => days)) as visits,
           count(distinct (started at time zone tz)::date) filter (where started >= now() - make_interval(days => days)) as active_days,
           count(*) as visits_all,
           count(distinct (started at time zone tz)::date) as active_days_all,
           round(sum(least(seconds, 4 * 3600)) filter (where started >= now() - make_interval(days => days))) as seconds,
           max(started) as last_visit,
           min(started) as first_visit
    from sessions group by user_id
  )
  select coalesce(json_agg(per_user order by last_visit desc), '[]') from per_user;
$$;

revoke all on function public.admin_player_visits(integer, text) from public, anon, authenticated;
grant execute on function public.admin_player_visits(integer, text) to service_role;

notify pgrst, 'reload schema';
