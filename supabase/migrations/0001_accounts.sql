-- 64 Squares Chess Academy: player accounts, public profiles, cloud progress and game history.
-- Run this once in the Supabase dashboard (SQL Editor → New query → paste → Run).

-- ─────────────────────────────────────────────────────────────
-- Profiles: one row per user, readable by everyone (public profiles)
-- ─────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  display_name text,
  avatar_url text,
  bio text,
  -- Denormalised numbers for profile cards and leaderboards
  puzzle_rating integer not null default 1200,
  rush_best integer not null default 0,
  games_played integer not null default 0,
  games_won integer not null default 0,
  current_streak integer not null default 0,
  -- Full training progress (same shape as the app's ProgressData)
  progress jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint username_format check (username ~ '^[a-z0-9_]{3,20}$'),
  constraint bio_length check (char_length(bio) <= 200),
  constraint display_name_length check (char_length(display_name) <= 40)
);

create index if not exists profiles_rating_idx on public.profiles (puzzle_rating desc);
create index if not exists profiles_rush_idx on public.profiles (rush_best desc);

alter table public.profiles enable row level security;

drop policy if exists "Profiles are public" on public.profiles;
create policy "Profiles are public" on public.profiles for select using (true);

drop policy if exists "Users update their own profile" on public.profiles;
create policy "Users update their own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- ─────────────────────────────────────────────────────────────
-- Games against the computer (public, shown on profiles)
-- ─────────────────────────────────────────────────────────────
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  played_at timestamptz not null default now(),
  result text not null check (result in ('win', 'draw', 'loss')),
  user_color text not null check (user_color in ('w', 'b')),
  opponent text not null,
  start_fen text,
  pgn text not null check (char_length(pgn) <= 20000),
  move_count integer not null default 0
);

create index if not exists games_user_idx on public.games (user_id, played_at desc);

alter table public.games enable row level security;

drop policy if exists "Games are public" on public.games;
create policy "Games are public" on public.games for select using (true);

drop policy if exists "Users add their own games" on public.games;
create policy "Users add their own games" on public.games
  for insert with check (auth.uid() = user_id);

drop policy if exists "Users delete their own games" on public.games;
create policy "Users delete their own games" on public.games
  for delete using (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- Create a profile automatically when someone signs up
-- ─────────────────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  base text;
  candidate text;
  n integer := 0;
begin
  base := lower(regexp_replace(
    coalesce(new.raw_user_meta_data ->> 'user_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1), 'player'),
    '[^a-zA-Z0-9_]', '', 'g'));
  if char_length(base) < 3 then base := base || 'player'; end if;
  base := left(base, 14);
  candidate := base;
  while exists (select 1 from public.profiles where username = candidate) loop
    n := n + 1;
    candidate := base || floor(random() * 100000)::text;
    exit when n > 20;
  end loop;

  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    candidate,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', candidate), 40),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep updated_at fresh
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ─────────────────────────────────────────────────────────────
-- Let a signed-in user delete their own account
-- ─────────────────────────────────────────────────────────────
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;
