-- Prospect follow-ups (emails D+1, D+3, D+7, review request) and the hourly job that sends them.
-- Run once in Supabase > SQL Editor. Safe to run again.
begin;
create extension if not exists pg_cron;
create extension if not exists pg_net;

create table if not exists public.lead_followups (
  email text primary key check (email = lower(trim(email))),
  token uuid not null unique default gen_random_uuid(),   -- unsubscribe link
  lang text,
  email_sent jsonb not null default '{}'::jsonb,           -- {"d1": "2026-12-22T…", "d3": …}
  whatsapp_sent jsonb not null default '{}'::jsonb,        -- sent by the team from the admin
  review_email_at timestamptz,
  review_whatsapp_at timestamptz,
  stopped_at timestamptz,
  stop_reason text,                                        -- team | paid
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.lead_followups enable row level security;
revoke all privileges on public.lead_followups from public, anon, authenticated;
grant select, insert, update, delete on public.lead_followups to service_role;

-- Secret the hourly job sends to the site (never leaves the database otherwise).
insert into public.admin_settings (key, value) values ('followup_key', gen_random_uuid()::text)
on conflict (key) do nothing;

-- Every hour at minute 7: ask the site to send the follow-ups that are due.
select cron.unschedule(jobid) from cron.job where jobname = 'luminos-lead-followups';
select cron.schedule('luminos-lead-followups', '7 * * * *', $job$
  select net.http_post(
    url := 'https://www.luminoscorp.com/api/project-lead?action=followups',
    body := jsonb_build_object('key', (select value from public.admin_settings where key = 'followup_key')),
    timeout_milliseconds := 60000);
$job$);
commit;
