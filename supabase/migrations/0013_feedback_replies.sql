-- Lets the admin answer feedback from /admin, and people see the answer on /feedback.
-- Run once in the Supabase SQL editor, after 0001–0012. Safe to run more than once.
--
-- Like the rest of this table, everything goes through the website's own routes with the
-- server-only secret key. The browser still can't read or write it.

alter table public.feedback add column if not exists reply text check (char_length(reply) <= 2000);
alter table public.feedback add column if not exists done boolean not null default false;
-- When the reply or "done" was last sent, and when the person last looked at it.
alter table public.feedback add column if not exists answered_at timestamptz;
alter table public.feedback add column if not exists seen_at timestamptz;
-- Random key kept in the browser of someone who wasn't signed in, so they can find their messages again.
alter table public.feedback add column if not exists guest_key text check (char_length(guest_key) between 16 and 64);

create index if not exists feedback_user_idx on public.feedback (user_id, created_at desc) where user_id is not null;
create index if not exists feedback_guest_idx on public.feedback (guest_key, created_at desc) where guest_key is not null;

grant select, insert, update, delete on public.feedback to service_role;

notify pgrst, 'reload schema';
