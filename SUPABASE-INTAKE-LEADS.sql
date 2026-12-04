begin;
create table if not exists public.intake_leads (
  email text primary key check (email = lower(trim(email)) and length(email) between 3 and 254),
  created_at timestamptz not null default now()
);
alter table public.intake_leads enable row level security;
revoke all privileges on public.intake_leads from public, anon, authenticated;
grant select, insert on public.intake_leads to service_role;
commit;
