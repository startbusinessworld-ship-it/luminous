-- =====================================================
-- LUMINOS — Client accounting (Dec 2026)
-- Run once in Supabase > SQL Editor > New query. Safe to run again.
--
-- Clients drop bank statements and the invoices they issued; the lines are
-- extracted, checked by the team in /admin, then published to the client.
-- Every table is server-only: the browser never reads them directly. The API
-- (lib/accounting.js) filters on the signed-in user, so a client can only
-- ever receive their own accounts. Files go to a private storage bucket.
-- =====================================================
begin;

-- One row per client who has (or had) the service.
create table if not exists public.accounting_clients (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default false,            -- switched on by the team, without a Stripe subscription
  stripe_subscription_id text,                       -- subscription bought from the client space
  lang text not null default 'en',
  tax_status text not null default 'review' check (tax_status in ('review','onshore','offshore_claim','offshore_confirmed')),
  filing_year int,
  filing_status text not null default 'none' check (filing_status in ('none','preparing','audit','filed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.accounting_months (
  user_id uuid not null references auth.users(id) on delete cascade,
  month date not null check (extract(day from month) = 1),
  status text not null default 'open' check (status in ('open','received','question','published')),
  question text,
  rates jsonb not null default '{}',                 -- value of 1 unit in USD, per currency
  totals jsonb,                                      -- figures shown to the client, frozen at publication
  published_at timestamptz,
  published_by text,
  reminders jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, month)
);

create table if not exists public.accounting_files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  month date not null,
  kind text not null check (kind in ('statement','sales_invoice','purchase_invoice','other')),
  file_name text not null,
  file_size int,
  mime text not null,
  storage_path text not null unique,
  sha256 text,
  status text not null default 'uploading' check (status in ('uploading','received','reading','read','duplicate','failed')),
  error text,
  details jsonb,                                     -- balances of a statement, or number/date/total of an invoice
  read_started_at timestamptz,
  uploaded_at timestamptz not null default now()
);
create index if not exists accounting_files_user_idx on public.accounting_files(user_id, month);

create table if not exists public.accounting_lines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  file_id uuid references public.accounting_files(id) on delete cascade,   -- null = typed by the team
  month date not null,
  line_date date not null,
  description text not null,
  amount numeric(16,2) not null,                     -- money in > 0, money out < 0
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  category text not null,
  flag text check (flag in ('unsure','duplicate')),
  excluded boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists accounting_lines_user_idx on public.accounting_lines(user_id, month);

do $$ declare t text; begin
  foreach t in array array['accounting_clients','accounting_months','accounting_files','accounting_lines'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
  end loop;
end $$;

-- Private bucket, no policy: files are reachable only through short-lived links signed by the server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('accounting', 'accounting', false, 10485760, array['application/pdf','image/jpeg','image/png','image/webp','text/csv'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

commit;
