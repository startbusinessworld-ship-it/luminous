-- =====================================================
-- LUMINOS — Admin CRM + security lock-down (Dec 2026)
-- Run once in Supabase > SQL Editor > New query.
-- Safe to run again: every step is idempotent.
--
-- 1. Adds the CRM tables used by /admin (client records, notes, tasks).
-- 2. Adds opt-in affiliates (joined_at) and referral tracking at payment.
-- 3. Closes the public read/write access: before this script, the public
--    key in the website could read every client, dossier and document and
--    change affiliate balances. After it, each signed-in user only sees
--    their own rows and the admin reads everything through the server.
-- =====================================================
begin;

-- ---------- 1. CRM ----------
create table if not exists public.crm_clients (
  email text primary key check (email = lower(trim(email))),
  full_name text,
  phone text,
  country text,
  company text,
  service text default 'hong_kong',          -- hong_kong | china | china_visa | renewal | other
  stage text,                                 -- pipeline stage when there is no website dossier
  assigned_to text,
  source text,
  renewal_date date,
  incorporation_date date,
  tags text[] default '{}',
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.crm_notes (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  kind text not null default 'note',          -- note | call | whatsapp | email | meeting | status | document | payment | affiliate
  body text not null,
  author text,
  created_at timestamptz not null default now()
);
create index if not exists crm_notes_email_idx on public.crm_notes(email, created_at desc);

create table if not exists public.crm_tasks (
  id uuid primary key default gen_random_uuid(),
  email text,
  title text not null,
  due_date date,
  assigned_to text,
  created_by text,
  done_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists crm_tasks_open_idx on public.crm_tasks(done_at, due_date);

alter table public.dossiers add column if not exists service text default 'hong_kong';
alter table public.dossiers add column if not exists assigned_to text;
alter table public.dossiers add column if not exists incorporation_date date;
alter table public.dossiers add column if not exists renewal_date date;

-- Server-only tables.
alter table public.crm_clients enable row level security;
alter table public.crm_notes enable row level security;
alter table public.crm_tasks enable row level security;
revoke all on public.crm_clients, public.crm_notes, public.crm_tasks from public, anon, authenticated;
grant select, insert, update, delete on public.crm_clients, public.crm_notes, public.crm_tasks to service_role;

-- ---------- 2. Affiliates ----------
alter table public.affiliates add column if not exists joined_at timestamptz;
alter table public.affiliates add column if not exists clicks int default 0;
alter table public.affiliates add column if not exists conversions int default 0;
alter table public.referrals add column if not exists stripe_session_id text;
alter table public.referrals add column if not exists amount_paid int;
create unique index if not exists referrals_stripe_session_key on public.referrals(stripe_session_id);
alter table public.project_payments add column if not exists referral_code text;

-- Until now every account got an affiliate row automatically. Only keep as
-- "real" affiliates the ones who actually used the programme. Nothing is
-- deleted: the others simply stay inactive until they click "Become an affiliate".
do $$ begin
  update public.affiliates a set joined_at = a.created_at
  where a.joined_at is null and (
    coalesce(a.clicks,0) > 0 or coalesce(a.total_earned,0) > 0 or coalesce(a.pending_payout,0) > 0
    or coalesce(a.paid_out,0) > 0
    or exists (select 1 from public.referrals r where r.affiliate_id = a.id));
  if to_regclass('public.payout_info') is not null then
    update public.affiliates a set joined_at = a.created_at
    where a.joined_at is null
      and exists (select 1 from public.payout_info p where p.user_id = a.user_id and p.stripe_account_id is not null);
  end if;
end $$;

-- ---------- 3. Row level security ----------
-- Drop every existing policy on the client tables, then recreate a strict set.
do $$
declare t text; p record;
begin
  foreach t in array array['profiles','dossiers','documents','official_documents','affiliates','referrals','notifications','payout_info','payout_requests'] loop
    if to_regclass('public.'||t) is not null then
      execute format('alter table public.%I enable row level security', t);
      for p in select policyname from pg_policies where schemaname='public' and tablename=t loop
        execute format('drop policy %I on public.%I', p.policyname, t);
      end loop;
    end if;
  end loop;
end $$;

-- Profiles: a user reads and edits only their own profile.
create policy own_select on public.profiles for select to authenticated using (auth.uid() = id);
create policy own_insert on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy own_update on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Dossiers: the client fills in their own file.
create policy own_select on public.dossiers for select to authenticated using (auth.uid() = user_id);
create policy own_insert on public.dossiers for insert to authenticated with check (auth.uid() = user_id);
create policy own_update on public.dossiers for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Documents uploaded by the client.
create policy own_select on public.documents for select to authenticated using (auth.uid() = user_id);
create policy own_insert on public.documents for insert to authenticated with check (auth.uid() = user_id);

-- Official documents are uploaded by the admin (server) and read by the client.
do $$ begin
  if to_regclass('public.official_documents') is not null then
    execute 'create policy own_select on public.official_documents for select to authenticated using (auth.uid() = user_id)';
  end if;
end $$;

-- Affiliates, referrals, payouts: read-only for the owner. Every change goes through the server.
create policy own_select on public.affiliates for select to authenticated using (auth.uid() = user_id);
create policy own_select on public.referrals for select to authenticated
  using (affiliate_id in (select id from public.affiliates where user_id = auth.uid()));
do $$ begin
  if to_regclass('public.payout_info') is not null then
    execute 'create policy own_select on public.payout_info for select to authenticated using (auth.uid() = user_id)';
  end if;
  if to_regclass('public.payout_requests') is not null then
    execute 'create policy own_select on public.payout_requests for select to authenticated using (auth.uid() = user_id)';
  end if;
end $$;

-- Notifications: the website can still create them; nobody can read the admin feed from the browser.
create policy create_own on public.notifications for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
create policy own_select on public.notifications for select to authenticated using (user_id = auth.uid());

-- Requests sent from the contact form of /hong-kong, /china and /china-visa (written by the server only).
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text, phone text,
  service text not null default 'hong_kong' check (service in ('hong_kong','china','china_visa')),
  topic text, message text, page text, lang text,
  created_at timestamptz not null default now()
);
create index if not exists enquiries_email_idx on public.enquiries (email);
alter table public.enquiries enable row level security;
revoke all privileges on public.enquiries from public, anon, authenticated;
grant select, insert, update, delete on public.enquiries to service_role;

-- Admin settings (employee password hash). Server only.
create table if not exists public.admin_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
alter table public.admin_settings enable row level security;
revoke all privileges on public.admin_settings from public, anon, authenticated;
grant select, insert, update, delete on public.admin_settings to service_role;

commit;
