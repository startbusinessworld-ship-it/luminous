-- =====================================================
-- LUMINOS — Accounting subscription taken in the client space (Dec 2026)
-- Safe to run more than once. Kept apart from project_payments, so paying
-- for accounting never counts as a paid company formation.
-- =====================================================
alter table public.accounting_clients
  add column if not exists stripe_checkout_id text,       -- last payment page opened by the client
  add column if not exists stripe_subscription_id text;   -- subscription paid on that page
