begin;
alter table public.project_payments
  add column if not exists access_email_claimed_at timestamptz,
  add column if not exists access_email_sent_at timestamptz,
  add column if not exists claimed_by uuid references auth.users(id);

-- Only the server can call this after validating the customer's access token.
create or replace function public.attach_luminos_payment(customer_id uuid, verified_email text)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  address text;
  paid public.project_payments%rowtype;
  existing public.dossiers%rowtype;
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
  select * into existing from public.dossiers where user_id = customer_id order by order_date desc limit 1 for update;
  if not found then
    insert into public.dossiers(user_id,company_name,status,product_type,amount_paid,stripe_session_id)
    values(customer_id,paid.company_name,'payment_confirmed',case when paid.plan='renewal' then 'renewal' else 'creation' end,paid.amount_paid,paid.stripe_session_id);
  elsif existing.status is null or existing.status='pending' then
    update public.dossiers set status='payment_confirmed',company_name=coalesce(nullif(existing.company_name,''),paid.company_name),
      product_type=case when paid.plan='renewal' then 'renewal' else 'creation' end,
      amount_paid=paid.amount_paid,stripe_session_id=paid.stripe_session_id,updated_at=now()
      where id=existing.id;
  end if;
  update public.project_payments set claimed_by=customer_id where stripe_session_id=paid.stripe_session_id;
  return true;
end $$;
revoke all on function public.attach_luminos_payment(uuid,text) from public, anon, authenticated;
grant execute on function public.attach_luminos_payment(uuid,text) to service_role;
create or replace function public.luminos_needs_password(customer_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from auth.users where id = customer_id and nullif(encrypted_password,'') is null);
$$;
revoke all on function public.luminos_needs_password(uuid) from public, anon, authenticated;
grant execute on function public.luminos_needs_password(uuid) to service_role;
commit;
