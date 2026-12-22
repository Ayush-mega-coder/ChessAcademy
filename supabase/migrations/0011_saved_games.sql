-- Games a player saved from the analysis board (/board). Private: only their owner can see them.
-- Run once in the Supabase SQL editor, after 0001–0010. Safe to run more than once.

create table if not exists public.saved_games (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  -- Player names, ratings and result from the PGN.
  headers jsonb not null default '{}'::jsonb check (char_length(headers::text) <= 4000),
  start_fen text not null check (char_length(start_fen) <= 100),
  -- Moves in SAN, separated by spaces.
  moves text not null check (char_length(moves) between 1 and 20000)
);

create index if not exists saved_games_user_idx on public.saved_games (user_id, created_at desc);
-- The same game is saved once per player.
create unique index if not exists saved_games_once_idx on public.saved_games (user_id, md5(start_fen || '|' || moves));

alter table public.saved_games enable row level security;

drop policy if exists "Players see their saved games" on public.saved_games;
create policy "Players see their saved games" on public.saved_games for select using (auth.uid() = user_id);

drop policy if exists "Players save games" on public.saved_games;
create policy "Players save games" on public.saved_games for insert with check (auth.uid() = user_id);

drop policy if exists "Players delete their saved games" on public.saved_games;
create policy "Players delete their saved games" on public.saved_games for delete using (auth.uid() = user_id);

revoke all on public.saved_games from anon, authenticated;
grant select, insert, delete on public.saved_games to authenticated;

notify pgrst, 'reload schema';
