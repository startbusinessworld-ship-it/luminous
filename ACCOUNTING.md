# Luminos monthly accounting

The client opens `/dashboard?tab=accounting`. The administrator opens
`/admin#/comptabilite` or follows Comptabilité on a client record. Existing
staff accounts have no access to bank files or the accounting API.
Both menus stay hidden until an authenticated readiness check can read
the three accounting tables, including the provisional totals column.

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
- Check the estimates before submitting. Add an invoice and a statement
  containing its payment in both orders. Remove each in turn. Verify that
  the balance, income and costs update after each successful attachment or
  removal. Review the issues for any skipped or incomplete documents.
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

The browser reads CSV, digital PDFs, photos and scanned PDFs during upload
using local assets. Keep the tab open until attachment completes. English and
French labels are supported, with OCR optimized for English. A PDF is limited
to 60 pages including up to 12 OCR pages. Unreadable, incomplete or oversized
analyses are flagged for review. Files remain available after a failed scan.

The server validates the proposed rows and computes a separate estimate in
each currency. Only identifiable commercial credits count toward estimated
income. Recognized internal transfers, balances and loans are excluded.
For each direction, currency and amount within the month, match one payment
to one invoice by reference, description or same day. Uncertain overlaps
are flagged. Check other equal amounts, partial payments, settlement fees,
cross-month items, foreign exchange and refunds against the originals.
Estimates can include unpaid invoices. They are neither reconciled cash
balances nor final accounts.

Treat all suggestions as untrusted. The administrator compares the proposals
with the documents and can copy selected lines into a private draft. A manual
scan preview covers the first page or beginning of the CSV. Review the full
originals before publishing. Approved rows require a source file, date,
category, description, original currency and positive amount with up to two
decimals. Each period supports up to 5,000 entries within the request size
limits. Publication replaces the estimate with the reviewed totals.

The CSV includes published periods only. Check the months shown before
exporting and prepare the Hong Kong filing separately. This module does not
file anything with a government authority.
