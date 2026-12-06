-- Chess Elo for the top bar, profiles and leaderboard.
-- `elo` is the player's linked Chess.com / Lichess rating if they set one in Settings,
-- otherwise their Elo from games played on the site. Safe to run more than once.

alter table public.profiles add column if not exists elo integer not null default 1200;
create index if not exists profiles_elo_idx on public.profiles (elo desc);

-- Fill it in for existing players from their saved progress.
update public.profiles
set elo = coalesce(
  (progress -> 'linked' -> 'rating' ->> 'value')::integer,
  (progress ->> 'gameRating')::integer,
  1200
)
where elo = 1200 and progress is not null;

notify pgrst, 'reload schema';
