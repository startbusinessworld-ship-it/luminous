-- =====================================================
-- LUMINOS — A company file opens only once it is paid (Dec 2026)
-- Run once in Supabase > SQL Editor, AFTER the site with lib/creation.js is live. Safe to run again.
--
-- Clients could insert and update their own rows of public.dossiers, status included, so the payment could be skipped.
-- They now only read them: files are opened and sent through the server (/api/project-access?companies=1).
-- Documents still go straight to the database, but only into a company that is open. No row is changed or deleted.
-- =====================================================
begin;
drop policy if exists own_insert on public.dossiers;
drop policy if exists own_update on public.dossiers;

drop policy if exists own_insert on public.documents;
create policy own_insert on public.documents for insert to authenticated with check (
  auth.uid() = user_id and (
    (dossier_id is null and type like 'renewal\_%') -- renewal of an order made before the client space
    or exists (select 1 from public.dossiers d where d.id = dossier_id and d.user_id = auth.uid()
      and (type like 'renewal\_%' or coalesce(d.status, 'pending') <> 'pending'))));
commit;
