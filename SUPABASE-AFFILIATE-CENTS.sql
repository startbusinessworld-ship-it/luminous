-- Affiliate amounts with cents: half of the monthly accounting is $49.50 and these columns held whole dollars.
-- Run once in Supabase (SQL Editor) BEFORE the code goes live. Existing amounts do not change. Safe to run again.
begin;
alter table public.referrals alter column commission type numeric(10,2);
alter table public.affiliates alter column total_earned type numeric(10,2), alter column pending_payout type numeric(10,2), alter column paid_out type numeric(10,2);
alter table public.payout_requests alter column amount type numeric(10,2);
commit;
