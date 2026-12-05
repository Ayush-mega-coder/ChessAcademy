-- Fix: accounts created before 0001 was run have no profile row.
-- Safe to run more than once.

-- 1. Let a signed-in user create their own profile row (the site does this if one is missing).
drop policy if exists "Users create their own profile" on public.profiles;
create policy "Users create their own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- 2. Create profiles for every existing user that doesn't have one yet.
insert into public.profiles (id, username, display_name, avatar_url)
select
  u.id,
  left(coalesce(nullif(lower(regexp_replace(split_part(coalesce(u.email, ''), '@', 1), '[^a-zA-Z0-9_]', '', 'g')), ''), 'player'), 14)
    || floor(random() * 10000)::text,
  left(coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', split_part(coalesce(u.email, 'Player'), '@', 1)), 40),
  u.raw_user_meta_data ->> 'avatar_url'
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict do nothing;
