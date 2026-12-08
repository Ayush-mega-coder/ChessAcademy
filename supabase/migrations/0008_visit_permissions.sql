-- Lets the website's server save visits. Run once in the Supabase SQL editor, after 0006.
-- Safe to run more than once. Newer Supabase projects don't give the server key access to new tables
-- automatically, and 0006 forgot to, so every visit was refused and the dashboard stayed at 0.

grant usage on schema public to service_role;
grant select, insert on public.site_events to service_role;

notify pgrst, 'reload schema';
