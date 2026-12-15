-- Feedback and suggestions from the box in the site footer. Run once in the Supabase SQL editor,
-- after 0001–0008. Safe to run more than once.
--
-- The website's /api/feedback route writes here with the server-only secret key, and the /admin
-- dashboard reads it. The browser can't read or write this table (row-level security on, no policies).

create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null,
  kind text not null default 'suggestion' check (kind in ('suggestion', 'bug', 'other')),
  message text not null check (char_length(message) between 3 and 2000),
  contact text check (char_length(contact) <= 120),
  path text check (char_length(path) <= 200)
);

create index if not exists feedback_time_idx on public.feedback (created_at desc);

alter table public.feedback enable row level security;
revoke all on public.feedback from anon, authenticated;
grant usage on schema public to service_role;
grant select, insert, delete on public.feedback to service_role;

notify pgrst, 'reload schema';
