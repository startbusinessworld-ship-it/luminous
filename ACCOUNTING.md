# Luminos monthly accounting

The client opens `/dashboard?tab=accounting`. The administrator opens
`/admin#/comptabilite` or follows Comptabilité on a client record. Existing
staff accounts have no access to bank files or the accounting API.

## Installation

1. Use the Supabase project associated with this installation of Luminos. Check
   that the CRM setup is installed, including the per-user policies on dossiers.
   Apply [SUPABASE-ACCOUNTING.sql](SUPABASE-ACCOUNTING.sql) in the SQL editor.
   It is transactional and can be applied again. The three new tables are
   reserved to the server. The Storage policy is restricted to this bucket.
2. Keep the existing server variables `NEXT_PUBLIC_SUPABASE_URL` and
   `SUPABASE_SERVICE_ROLE_KEY`. The dashboard and the server need to use the
   same project. The private bucket `luminos-accounts-v1` is created through
   the Storage API during the first upload. An existing public bucket or a
   different size limit is rejected. Use a private staging project and synthetic
   records for testing.
3. Run `npm ci` on Node 24. The install script copies the pinned, self-hosted
   OCR and PDF assets to `accounting-vendor/`. Deploy these static assets with
   the website and its serverless functions. Do not disable install scripts.
4. Run `npm run test:accounting`. With Playwright and Chromium available, set
   `SCAN_BROWSER_TEST=1` and `CHROMIUM_PATH` to test extraction in the browser.
   The database test runs the installer twice against disposable PGlite and
   checks access grants, ownership, stale writes and publication history.
   The API test uses simulated Auth, Storage and PostgREST responses.
5. Before accepting client files, perform the checks below on the target
   deployment. Retain the database and private objects together when backing
   up the application. Removing the menu does not erase existing accounts.

## Acceptance checks

- Use two verified client accounts with different dossiers. Upload a bank
  statement and separate purchase and sales invoices. Try a duplicate. Confirm
  that only the owning account and the admin can retrieve the files. Verify
  privately signed uploads, download expiry and the absence of access through
  anonymous and authenticated Storage listing on the target project.
- Submit a month. Check that the client cannot publish or alter a submitted
  month. Request another document as admin and resubmit as the client.
- Scan a sample invoice, compare suggestions with the original and correct
  an entry. Check two currencies, an unused file, a duplicate warning,
  publication, the client summary and the multi-month CSV.
- Reopen the month. Check that the draft becomes private again. Verify the
  publication history before republishing and test an edit in a stale tab.
- Check that staff cannot open the accounting page or fetch the underlying
  records, even if the admin link is copied directly.

## Operating scope

The period is a Hong Kong calendar month, scoped to one dossier and its owner.
Clients can attach up to 100 files per month, each at most 15 MiB. Accept PDF,
JPEG, PNG or CSV. An explicit no-invoices declaration still needs a statement.
Requests for missing items appear inside the dashboard. No automated messages
are sent. Pending and removed file cleanup runs on later upload requests.

The reviewer can read a digital PDF or perform English OCR on the first page
or an image. CSV shows a text preview. Review the full statements separately.
Reconcile invoices against bank movements so that each transaction is entered
once. A purchase is counted separately from other expenses. Entries have a
source file, date, category, description, original currency and positive amount
with up to two decimals. Each period supports up to 5,000 entries. Currencies
are never summed together or converted. The summary is based on reviewed
income, purchases and other spending. It does not compute tax or generate
statutory accounts.

The CSV includes published periods only. Check the months shown before
exporting and prepare the Hong Kong filing separately. This module does not
file anything with a government authority.
