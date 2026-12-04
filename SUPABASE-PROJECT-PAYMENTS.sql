create table if not exists public.project_payments (
  stripe_session_id text primary key,
  stripe_subscription_id text,
  email text not null,
  plan text not null,
  activity text not null,
  registered_office text,
  company_name text,
  accounting text not null,
  amount_paid integer not null,
  currency text not null,
  live_mode boolean not null,
  recorded_at timestamptz not null default now()
);
alter table public.project_payments enable row level security;
revoke all on public.project_payments from public, anon, authenticated;
grant select, insert, update on public.project_payments to service_role;
