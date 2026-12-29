-- Leaves the site owner's own visits out of the /admin visit numbers, and stops counting the Google
-- sign-in page as a place visitors come from. Run once in the Supabase SQL editor, after 0001-0013.
-- Safe to run more than once. No visits are deleted: they are only left out of the totals.
--
-- `hide` is the list of accounts to leave out. The website fills it in from ADMIN_EMAILS (and the
-- optional STATS_HIDE_EMAILS). Browsers count as theirs once they have signed in on them.

drop function if exists public.admin_site_stats(integer, text);

create or replace function public.admin_site_stats(days integer default 30, tz text default 'Asia/Kolkata', hide uuid[] default '{}')
returns json
language sql
stable
security definer
set search_path = public
as $$
  with own as (
    select distinct visitor_id from public.visitor_links where user_id = any (hide)
  ),
  ev as (
    select * from public.site_events
    where created_at >= now() - make_interval(days => days)
      and visitor_id not in (select visitor_id from own)
  ),
  sessions as (
    select session_id,
           min(visitor_id) as visitor_id,
           min(created_at) as started,
           -- time on site: first event to last "still here" ping, plus half a ping interval
           extract(epoch from max(created_at) - min(created_at)) + 15 as seconds,
           count(*) filter (where kind = 'view') as views,
           min(device) as device,
           min(referrer) filter (where referrer <> 'accounts.google.com' and referrer not like '%.supabase.co') as referrer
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
    'onlineNow', (select count(distinct session_id) from public.site_events where created_at >= now() - interval '2 minutes' and visitor_id not in (select visitor_id from own)),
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

revoke all on function public.admin_site_stats(integer, text, uuid[]) from public, anon, authenticated;
grant execute on function public.admin_site_stats(integer, text, uuid[]) to service_role;

notify pgrst, 'reload schema';
