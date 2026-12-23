-- =====================================================
-- LUMINOS — Several companies per client + annual renewal (Dec 2026)
-- Run once in Supabase > SQL Editor > New query. Safe to run again.
--
-- A company = one row of public.dossiers. Official documents and payments now say which company they belong to.
-- Nothing is deleted. Documents that could belong to two companies stay unattached: the team attaches them in /admin.
-- =====================================================
begin;

alter table public.official_documents add column if not exists dossier_id uuid references public.dossiers(id);
alter table public.project_payments add column if not exists dossier_id uuid references public.dossiers(id);

-- Payment that created the dossier.
update public.project_payments p set dossier_id = d.id
from public.dossiers d where p.dossier_id is null and d.stripe_session_id = p.stripe_session_id;

-- Documents of clients who have exactly one dossier, sent since that dossier exists.
with single as (select user_id, (array_agg(id))[1] as id, min(order_date) as since from public.dossiers group by user_id having count(*) = 1)
update public.documents x set dossier_id = s.id from single s
where x.dossier_id is null and x.user_id = s.user_id and x.uploaded_at >= s.since - interval '1 day';
with single as (select user_id, (array_agg(id))[1] as id, min(order_date) as since from public.dossiers group by user_id having count(*) = 1)
update public.official_documents x set dossier_id = s.id from single s
where x.dossier_id is null and x.user_id = s.user_id and x.created_at >= s.since - interval '1 day';

-- A client can only attach a document to their own company.
drop policy if exists own_insert on public.documents;
create policy own_insert on public.documents for insert to authenticated with check (
  auth.uid() = user_id and (dossier_id is null or exists (select 1 from public.dossiers d where d.id = dossier_id and d.user_id = auth.uid())));

-- One row per company and per year: changes declared by the client and reminders already sent. Server only.
create table if not exists public.renewals (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(trim(email))),
  dossier_id uuid references public.dossiers(id) on delete cascade,   -- null = order made before the client space
  due_on date not null,
  changes text,
  submitted_at timestamptz,
  emails jsonb not null default '{}'::jsonb,                          -- {"m3": "2026-12-23T…", "m1": …}
  created_at timestamptz not null default now()
);
create index if not exists renewals_email_idx on public.renewals(email);
alter table public.renewals enable row level security;
revoke all on public.renewals from public, anon, authenticated;
grant select, insert, update, delete on public.renewals to service_role;

-- A formation paid by an existing client opens a second company instead of being lost on the first one.
create or replace function public.attach_luminos_payment(customer_id uuid, verified_email text)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  address text;
  paid public.project_payments%rowtype;
  target uuid;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(customer_id::text,0));
  address := nullif(lower(trim(verified_email)),'');
  if address is null then return false; end if;

  select * into paid from public.project_payments
    where lower(trim(email)) = address and live_mode and claimed_by is null
    order by recorded_at limit 1 for update;
  if not found then
    return exists(select 1 from public.project_payments where claimed_by = customer_id and live_mode);
  end if;
  insert into public.profiles(id,email,type) values(customer_id,address,'client')
    on conflict(id) do nothing;

  if paid.plan = 'renewal' then
    -- Attached only when there is no doubt; otherwise the team sees it as a payment without company.
    if (select count(*) from public.dossiers where user_id = customer_id) = 1 then
      select id into target from public.dossiers where user_id = customer_id;
      update public.dossiers set status='payment_confirmed',product_type='renewal',amount_paid=paid.amount_paid,stripe_session_id=paid.stripe_session_id,updated_at=now()
        where id = target and coalesce(status,'pending') = 'pending';
    end if;
  else
    -- The oldest company still waiting for its payment.
    select d.id into target from public.dossiers d
      where d.user_id = customer_id and coalesce(d.amount_paid,0) = 0 and coalesce(d.status,'pending') in ('pending','docs_submitted','docs_verified')
        and not exists (select 1 from public.project_payments p where p.dossier_id = d.id)
      order by d.order_date limit 1 for update;
    if target is not null then
      update public.dossiers set status=case when coalesce(status,'pending')='pending' then 'payment_confirmed' else status end,
        company_name=coalesce(nullif(company_name,''),paid.company_name),product_type='creation',
        amount_paid=paid.amount_paid,stripe_session_id=paid.stripe_session_id,updated_at=now() where id = target;
    end if;
  end if;
  if target is null and (paid.plan <> 'renewal' or not exists (select 1 from public.dossiers where user_id = customer_id)) then
    insert into public.dossiers(user_id,company_name,status,product_type,amount_paid,stripe_session_id)
    values(customer_id,paid.company_name,'payment_confirmed',case when paid.plan='renewal' then 'renewal' else 'creation' end,paid.amount_paid,paid.stripe_session_id)
    returning id into target;
  end if;
  update public.project_payments set claimed_by=customer_id, dossier_id=coalesce(dossier_id,target) where stripe_session_id=paid.stripe_session_id;
  return true;
end $$;
revoke all on function public.attach_luminos_payment(uuid,text) from public, anon, authenticated;
grant execute on function public.attach_luminos_payment(uuid,text) to service_role;

commit;
