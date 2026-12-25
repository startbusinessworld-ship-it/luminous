-- LUMINOS — steps of the Hong Kong purchase, for /admin (Dec 2026). Safe to run again.
-- visit.js on the site -> /api/track -> one row per step and per visit. No personal data:
-- `run` is a random id that the browser forgets with the tab.
create table if not exists public.funnel_steps (
  run uuid not null,
  step text not null check (step in ('page','activity','email','country','other','address','plan','payment','paid')),
  created_at timestamptz not null default now(),
  lang text, device text,
  primary key (run, step)
);
create index if not exists funnel_steps_created_idx on public.funnel_steps (created_at);
alter table public.funnel_steps enable row level security;
revoke all privileges on public.funnel_steps from public, anon, authenticated;
grant select, insert, update on public.funnel_steps to service_role;

-- Per day of arrival: visits that saw each step, and visits for which it was the last one.
-- A visit still active in the last 30 minutes has not stopped yet.
create or replace view public.funnel_daily with (security_invoker = true) as
  with ranked as (
    select run, step, created_at,
      array_position(array['page','activity','email','country','other','address','plan','payment','paid'], step) as pos
    from public.funnel_steps
  ), runs as (
    select run, (min(created_at) at time zone 'utc')::date as day, max(pos) as furthest, max(created_at) as last_at
    from ranked group by run
  )
  select r.day, s.step, count(*)::int as seen,
    count(*) filter (where s.pos = r.furthest and r.last_at < now() - interval '30 minutes')::int as stopped
  from runs r join ranked s using (run)
  group by r.day, s.step;
revoke all privileges on public.funnel_daily from public, anon, authenticated;
grant select on public.funnel_daily to service_role;
