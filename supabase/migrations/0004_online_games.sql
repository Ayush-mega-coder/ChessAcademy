-- 64 Squares Chess Academy: live games between two players (play a friend by invite link).
-- Run this once in the Supabase dashboard (SQL Editor → New query → paste → Run), after 0001–0003.
-- Safe to run more than once.
--
-- How it works:
--   * Everyone can READ a live game (players and spectators), so both boards can subscribe to
--     changes with Supabase Realtime.
--   * Nobody can WRITE to the table from the browser. Every action (create, join, move, resign,
--     draw offers, timeouts, rematch) goes through the website's /api/online route, which checks
--     the move with chess.js and writes with the server-only secret key. That keeps games cheat-proof.

create table if not exists public.online_games (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Bumped on every change; the server only writes when nobody else changed the game meanwhile.
  version integer not null default 0,
  created_by uuid not null references public.profiles (id) on delete cascade,
  white_id uuid references public.profiles (id) on delete set null,
  black_id uuid references public.profiles (id) on delete set null,
  status text not null default 'waiting' check (status in ('waiting', 'active', 'finished', 'aborted')),
  start_fen text not null,
  -- Moves in SAN, in order.
  moves text[] not null default '{}',
  -- Clock. initial_ms is null for games without a clock.
  initial_ms integer check (initial_ms is null or initial_ms > 0),
  increment_ms integer not null default 0 check (increment_ms >= 0),
  white_ms integer,
  black_ms integer,
  -- When the side to move started thinking (server time).
  turn_started_at timestamptz,
  draw_offer text check (draw_offer in ('w', 'b')),
  rematch_offer text check (rematch_offer in ('w', 'b')),
  rematch_id uuid references public.online_games (id) on delete set null,
  result text check (result in ('1-0', '0-1', '1/2-1/2')),
  end_reason text,
  constraint moves_length check (cardinality(moves) <= 1000)
);

create index if not exists online_games_white_idx on public.online_games (white_id, status);
create index if not exists online_games_black_idx on public.online_games (black_id, status);
create index if not exists online_games_creator_idx on public.online_games (created_by, status);

alter table public.online_games enable row level security;

drop policy if exists "Live games are public" on public.online_games;
create policy "Live games are public" on public.online_games for select using (true);

-- Read-only for the website's key; writes happen on the server with the secret key.
grant select on public.online_games to anon, authenticated;
revoke insert, update, delete on public.online_games from anon, authenticated;
-- The website's server writes with the secret (service_role) key.
grant select, insert, update, delete on public.online_games to service_role;
grant select on public.profiles to service_role;
grant select, insert on public.games to service_role;

drop trigger if exists online_games_touch on public.online_games;
create trigger online_games_touch before update on public.online_games
  for each row execute function public.touch_updated_at();

-- Send every change to subscribed browsers (Supabase Realtime).
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'online_games'
  ) then
    alter publication supabase_realtime add table public.online_games;
  end if;
end;
$$;

notify pgrst, 'reload schema';
