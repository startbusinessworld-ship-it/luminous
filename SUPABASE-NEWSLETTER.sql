-- News from Hong Kong by e-mail: the addresses left on the site (lib/newsletter.js).
-- Run once in Supabase > SQL Editor, BEFORE the site is updated. Safe to run again.
begin;
create table if not exists public.newsletter_subscribers (
  email text primary key check (email = lower(trim(email)) and length(email) between 3 and 254),
  token uuid not null unique default gen_random_uuid(),   -- unsubscribe link
  lang text not null default 'en',
  page text,                                               -- page where the address was left
  created_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);
alter table public.newsletter_subscribers enable row level security;
revoke all privileges on public.newsletter_subscribers from public, anon, authenticated;
grant select, insert, update, delete on public.newsletter_subscribers to service_role;
commit;
