-- Newer Supabase projects don't grant table access to the website's key automatically.
-- Without these, the site gets "permission denied for table profiles" (42501).
-- Row-level security (0001) still decides WHICH rows each user can see or change.
-- Safe to run more than once.

grant usage on schema public to anon, authenticated;

grant select on public.profiles, public.games to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, delete on public.games to authenticated;

grant execute on function public.delete_my_account() to authenticated;

notify pgrst, 'reload schema';
