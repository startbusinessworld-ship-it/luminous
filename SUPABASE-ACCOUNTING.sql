-- Luminos accounting. Run after SUPABASE-ADMIN-CRM.sql on the Luminos project.
-- The server provisions the private bucket via the Storage API on first upload.
begin;

create table if not exists public.accounting_months (
  dossier_id uuid not null references public.dossiers(id) on delete restrict,
  owner_id uuid not null,
  month text not null check (month ~ '^20[0-9]{2}-(0[1-9]|1[0-2])$'),
  version integer not null check (version > 0),
  status text not null check (status in ('collecting','submitted','requested','published')),
  note text not null default '' check (length(note) <= 500),
  no_invoices boolean not null default false,
  files jsonb not null default '[]' check (jsonb_typeof(files) = 'array' and jsonb_array_length(files) <= 100),
  entries jsonb not null default '[]' check (jsonb_typeof(entries) = 'array' and jsonb_array_length(entries) <= 5000),
  counts jsonb not null,
  totals jsonb not null check (jsonb_typeof(totals) = 'array' and (status='published' or totals='[]')),
  last_action text not null check (last_action in ('attach','remove','submit','request','save','publish','reopen')),
  updated_at timestamptz not null default now(),
  primary key (dossier_id, month)
);
alter table public.accounting_months add column if not exists estimate_totals jsonb not null default '[]'
  check (jsonb_typeof(estimate_totals)='array');
create index if not exists accounting_months_owner on public.accounting_months(owner_id, month);

-- Every signed upload has one random, non-overwritable object key. The ticket is
-- tied to one owner/dossier/month/version and can only be attached once.
create table if not exists public.accounting_uploads (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  dossier_id uuid not null,
  month text not null,
  version integer not null,
  name text not null,
  kind text not null check (kind in ('bank','purchase','sale')),
  size integer not null check (size between 1 and 15728640),
  state text not null default 'pending' check (state in ('pending','linked','removed')),
  created_at timestamptz not null default now()
);
create index if not exists accounting_pending on public.accounting_uploads(owner_id, created_at) where state='pending';
create index if not exists accounting_cleanup on public.accounting_uploads(created_at) where state<>'linked';

-- Keep the publication history when an accountant reopens and corrects a period.
create table if not exists public.accounting_history (
  dossier_id uuid not null, owner_id uuid not null, month text not null,
  version integer not null, action text not null, status text not null,
  occurred_at timestamptz not null default now(), publication jsonb,
  primary key (dossier_id, month, version)
);
alter table public.accounting_months enable row level security;
alter table public.accounting_uploads enable row level security;
alter table public.accounting_history enable row level security;
revoke all on public.accounting_months, public.accounting_uploads, public.accounting_history
  from public, anon, authenticated, service_role;
grant select, insert, update on public.accounting_months to service_role;
grant select, insert, update, delete on public.accounting_uploads to service_role;
grant select, insert on public.accounting_history to service_role;

-- Restrict this bucket even if some other feature has permissive Storage policies.
drop policy if exists luminos_accounting_isolated on storage.objects;
create policy luminos_accounting_isolated on storage.objects as restrictive for all
  to anon, authenticated using (bucket_id <> 'luminos-accounts-v1')
  with check (bucket_id <> 'luminos-accounts-v1');

create or replace function public.accounting_revision() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare
  prior jsonb := '[]';
  doc jsonb;
begin
  if tg_op='UPDATE' then
    if (old.dossier_id, old.owner_id, old.month, old.version+1)
       is distinct from (new.dossier_id, new.owner_id, new.month, new.version)
    then raise exception 'Invalid accounting revision'; end if;
    prior := old.files;
  elsif new.version<>1 then raise exception 'Invalid first accounting revision';
  end if;
  perform 1 from public.dossiers where id=new.dossier_id and user_id=new.owner_id for share;
  if not found then raise exception 'Accounting owner mismatch'; end if;

  if prior is distinct from new.files then
    for doc in select value from jsonb_array_elements(new.files) except select value from jsonb_array_elements(prior) loop
      update public.accounting_uploads set state='linked'
      where id=(doc->>'id')::uuid and owner_id=new.owner_id and dossier_id=new.dossier_id
        and month=new.month and version=new.version-1 and state='pending'
        and created_at > now() - interval '2 hours';
      if not found then raise exception 'Invalid upload'; end if;
    end loop;
    for doc in select value from jsonb_array_elements(prior) except select value from jsonb_array_elements(new.files) loop
      update public.accounting_uploads set state='removed' where id=(doc->>'id')::uuid
        and owner_id=new.owner_id and dossier_id=new.dossier_id and month=new.month and state='linked';
      if not found then raise exception 'Invalid removal'; end if;
    end loop;
  end if;
  new.updated_at := now();
  insert into public.accounting_history(dossier_id,owner_id,month,version,action,status,publication)
  values(new.dossier_id,new.owner_id,new.month,new.version,new.last_action,new.status,
    case when new.status='published' then jsonb_build_object('files',new.files,'entries',new.entries,'totals',new.totals) end);
  return new;
end $$;
revoke all on function public.accounting_revision() from public, anon, authenticated;
grant execute on function public.accounting_revision() to service_role;
drop trigger if exists record_accounting_revision on public.accounting_months;
create trigger record_accounting_revision before insert or update on public.accounting_months
  for each row execute function public.accounting_revision();
notify pgrst, 'reload schema';
commit;
