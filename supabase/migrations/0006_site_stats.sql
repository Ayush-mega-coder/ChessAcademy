-- Visit tracking for the /admin dashboard. Run once in the Supabase SQL editor, after 0001–0005.
-- Safe to run more than once.
--
-- The website's /api/visit route writes here with the server-only secret key; the browser can't
-- read or write this table (row-level security on, no policies). Visitors who aren't signed in are an
-- anonymous random id; no IP addresses or names are stored.

create table if not exists public.site_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  visitor_id text not null check (char_length(visitor_id) <= 64),
  session_id text not null check (char_length(session_id) <= 64),
  user_id uuid references auth.users (id) on delete set null,
  -- 'view' = a page was opened; 'ping' = still on the page (every 30 s while the tab is visible).
  kind text not null check (kind in ('view', 'ping')),
  path text not null check (char_length(path) <= 200),
  device text check (device in ('phone', 'tablet', 'desktop')),
  referrer text check (char_length(referrer) <= 200)
);

create index if not exists site_events_time_idx on public.site_events (created_at desc);
create index if not exists site_events_session_idx on public.site_events (session_id, created_at);

alter table public.site_events enable row level security;
revoke all on public.site_events from anon, authenticated;
grant usage on schema public to service_role;
grant select, insert on public.site_events to service_role;

-- All visit numbers for the dashboard in one call. `tz` buckets days in the owner's time zone.
create or replace function public.admin_site_stats(days integer default 30, tz text default 'Asia/Kolkata')
returns json
language sql
stable
security definer
set search_path = public
as $$
  with ev as (
    select * from public.site_events where created_at >= now() - make_interval(days => days)
  ),
  sessions as (
    select session_id,
           min(visitor_id) as visitor_id,
           min(created_at) as started,
           -- time on site: first event to last "still here" ping, plus half a ping interval
           extract(epoch from max(created_at) - min(created_at)) + 15 as seconds,
           count(*) filter (where kind = 'view') as views,
           min(device) as device,
           min(referrer) filter (where referrer is not null) as referrer
    from ev group by session_id
  ),
  per_day as (
    select (started at time zone tz)::date as d, count(*) as visits, count(distinct visitor_id) as visitors
    from sessions group by 1
  ),
  daily as (
    select to_char(g.d::date, 'YYYY-MM-DD') as day, coalesce(p.visits, 0) as visits, coalesce(p.visitors, 0) as visitors
    from generate_series(((now() at time zone tz)::date - (days - 1))::timestamp, (now() at time zone tz)::date::timestamp, interval '1 day') as g(d)
    left join per_day p on p.d = g.d::date
  )
  select json_build_object(
    'visits', (select count(*) from sessions),
    'visitors', (select count(distinct visitor_id) from sessions),
    'pageViews', (select count(*) from ev where kind = 'view'),
    'avgSeconds', (select coalesce(round(avg(least(seconds, 4 * 3600))), 0) from sessions),
    'totalHours', (select coalesce(round(sum(least(seconds, 4 * 3600)) / 3600.0, 1), 0) from sessions),
    'visitorsToday', (select count(distinct visitor_id) from ev where (created_at at time zone tz)::date = (now() at time zone tz)::date),
    'onlineNow', (select count(distinct session_id) from public.site_events where created_at >= now() - interval '2 minutes'),
    'daily', (select coalesce(json_agg(daily order by day), '[]') from daily),
    'topPages', (select coalesce(json_agg(t), '[]') from (
        select path, count(*) as views, count(distinct visitor_id) as visitors
        from ev where kind = 'view' group by path order by views desc limit 12) t),
    'devices', (select coalesce(json_agg(t), '[]') from (
        select coalesce(device, 'unknown') as device, count(*) as visits from sessions group by 1 order by visits desc) t),
    'referrers', (select coalesce(json_agg(t), '[]') from (
        select referrer, count(*) as visits from sessions where referrer is not null group by referrer order by visits desc limit 8) t)
  );
$$;

revoke all on function public.admin_site_stats(integer, text) from public, anon, authenticated;
grant execute on function public.admin_site_stats(integer, text) to service_role;

-- Optional clean-up: keep a year of visits.
-- delete from public.site_events where created_at < now() - interval '365 days';

notify pgrst, 'reload schema';
