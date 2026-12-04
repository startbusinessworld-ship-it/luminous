begin;
create extension if not exists pg_cron;
create extension if not exists pg_net;
create table if not exists public.application_reminders (
  email text primary key, activity text not null, token uuid not null unique default gen_random_uuid(),
  dispatch_key uuid not null unique default gen_random_uuid(), session_id text,
  started_at timestamptz not null default now(), due_at timestamptz not null default (now()+interval '29 minutes'),
  sent_at timestamptz, stopped boolean not null default false
);
alter table public.application_reminders enable row level security;
revoke all on public.application_reminders from public, anon, authenticated;
grant select, insert, update, delete on public.application_reminders to service_role;
select cron.schedule('luminos-application-reminders','* * * * *',$job$
  select net.http_post(url := 'https://www.luminoscorp.com/api/project-lead?action=deliver',body := jsonb_build_object('key',dispatch_key),timeout_milliseconds := 20000)
  from public.application_reminders where sent_at is null and not stopped and due_at <= now() and due_at > now()-interval '30 minutes';
$job$);
select cron.schedule('luminos-reminder-retention','17 3 * * *',$job$delete from public.application_reminders where started_at < now()-interval '30 days'$job$);
commit;
