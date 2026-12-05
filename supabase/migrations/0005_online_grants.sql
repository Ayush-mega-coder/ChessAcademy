-- Fix for "Couldn't create the game" / "permission denied for table online_games" (42501).
-- Newer Supabase projects don't grant table access automatically — not even to the secret
-- (service_role) key the website's server uses for online games. Safe to run more than once.

grant usage on schema public to service_role;
grant select, insert, update, delete on public.online_games to service_role;
grant select on public.profiles to service_role;
grant select, insert on public.games to service_role;

notify pgrst, 'reload schema';
