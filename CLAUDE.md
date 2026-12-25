# Luminos site

Static HTML, deployed by Vercel from `main`. Many pages are written by the scripts in `scripts/`.

## Locked pages: do not change them

The owner's rule (25 December 2026): the articles that rank on Google are never touched, whatever else changes on the site.
They are listed in `scripts/locked-pages.json`. Before you edit an article, run a generator or do a site-wide replacement, read that list. Afterwards, run:

    node scripts/locked-pages.cjs

The same check runs before every Vercel deployment (`preinstall` in `package.json`). If a locked page has changed, the deployment fails and the site stays as it was. It checks the result, so a page rewritten by a generator is caught too.

**Locked:** address (file, redirects, sitemap, robots rules), title, description, canonical and language tags, structured data, and everything inside the article: text, headings, links, images, videos.

**Not locked:** the shared menu and footer, CSS and JavaScript files, inline styles, the share image, and the inside of an image or video file (only its presence is checked). They may change, but a style or script must not hide, move or rewrite the text of a locked article: the check cannot see that.

If the check fails:

1. Undo the change to the locked page. If a generator made it, make the generator skip that page: write it with `write_page` from `scripts/locked_pages.py`.
2. Never edit `scripts/locked-pages.json` by hand, remove a page from it, or bypass the check to get a deployment through.

If a locked page is wrong or out of date (an official fee, a deadline, a law), do not correct it yourself. Show the owner the sentence, the official source and the proposed wording, and wait for a yes that names that page or that correction. A general request about the site is not that yes. Then:

    node scripts/locked-pages.cjs accept /articles/the-page --approval "the owner's words, date"

`unlock` (same options) removes a page from the list, also only with the owner's yes. `lock /articles/the-page --why "..."` adds one; it needs no approval.
A page qualifies when it is on page one of Google (average position 10 or better, at least 30 impressions in 28 days) or shown at least 30 times in Google's AI answers (3 months).
