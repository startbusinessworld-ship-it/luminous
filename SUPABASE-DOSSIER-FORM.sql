-- Client space "Submit my file" form: columns the form writes to.
-- Safe to run more than once. Nothing is deleted or modified.
alter table public.dossiers add column if not exists company_name_2 text;
alter table public.dossiers add column if not exists company_name_3 text;
alter table public.dossiers add column if not exists business_activity text;
notify pgrst, 'reload schema';
