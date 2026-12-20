-- LUMINOS — first-party visit counter for /admin (Dec 2026). Safe to run again.
-- visit.js on every public page -> /api/track -> one row per visit (no personal data:
-- day, country from Vercel's geo header, landing page, referring site, utm_source).
create table if not exists public.site_visits (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  country text, path text, referrer text, utm text
);
create index if not exists site_visits_created_idx on public.site_visits (created_at);
alter table public.site_visits enable row level security;
revoke all privileges on public.site_visits from public, anon, authenticated;
grant select, insert on public.site_visits to service_role;

-- Daily totals per country, and per source, read by the admin server only.
create or replace view public.site_visits_daily with (security_invoker = true) as
  select (created_at at time zone 'utc')::date as day, coalesce(country, 'XX') as country, count(*)::int as visits
  from public.site_visits group by 1, 2;
create or replace view public.site_visits_sources with (security_invoker = true) as
  select (created_at at time zone 'utc')::date as day, coalesce(nullif(referrer, ''), '') as referrer, coalesce(utm, '') as utm, count(*)::int as visits
  from public.site_visits group by 1, 2, 3;
revoke all privileges on public.site_visits_daily, public.site_visits_sources from public, anon, authenticated;
grant select on public.site_visits_daily, public.site_visits_sources to service_role;
