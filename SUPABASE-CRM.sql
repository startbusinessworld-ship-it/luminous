-- =====================================================
-- LUMINOS — Real CRM: automatic client emails, sales pipeline, monthly accounting follow-up (Dec 2026)
-- Run once in Supabase > SQL Editor > New query, BEFORE the site is deployed. Safe to run again.
-- Nothing is deleted and no email leaves: client emails and team alerts stay off until switched on in /admin > Équipe et accès.
-- =====================================================
begin;

-- Why a document was refused. The client sees it in their space and in the email.
alter table public.documents add column if not exists reject_reason text;
alter table public.documents add column if not exists reject_note text;

-- Emails to clients: waiting (sent_at null) and sent. One row per event, so nothing is ever sent twice.
create table if not exists public.client_emails (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(trim(email))),
  dossier_id uuid references public.dossiers(id) on delete cascade,
  kind text not null check (kind in ('stage','reject','official','paid','accounting')),
  ref text not null,                       -- company:stage, document id, payment:d1, user:month:step
  due_at timestamptz not null default now(),
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  unique (kind, ref)
);
create index if not exists client_emails_waiting_idx on public.client_emails(due_at) where sent_at is null;
alter table public.client_emails enable row level security;
revoke all on public.client_emails from public, anon, authenticated;
grant select, insert, update, delete on public.client_emails to service_role;

-- Sales: where a prospect stands, what the deal is worth, why it was lost.
alter table public.crm_clients add column if not exists sales_stage text;
alter table public.crm_clients add column if not exists deal_amount numeric(12,2);
alter table public.crm_clients add column if not exists lost_reason text;

-- Accounting: a month checked and closed by the team.
create table if not exists public.accounting_months (
  user_id uuid not null references auth.users(id) on delete cascade,
  month date not null,
  closed_at timestamptz not null default now(),
  closed_by text,
  primary key (user_id, month)
);
alter table public.accounting_months enable row level security;
revoke all on public.accounting_months from public, anon, authenticated;
grant select, insert, update, delete on public.accounting_months to service_role;

commit;
