"""Keep every article independent of its versions in other languages.

Owner's rule (Dec 21 2026): no article is linked to a translation. Each language's
article stands alone in Google, even when it covers the same topic.

For every article and guide page (articles/, guides/ and their /fr /es /zh copies) this:
- removes <link rel="alternate" hreflang> from the head;
- removes the "Français" / "English" link to the other-language article in the intro;
- points the language picker at each language's blog instead of the translated article.
Run from the repository root with Python 3. Safe to run again.
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
BLOGS = {'en': '/blog', 'fr': '/fr/blog', 'es': '/es/blog', 'zh': '/zh/blog'}
FOLDERS = ['articles', 'guides'] + [f'{lg}/{d}' for lg in ('fr', 'es', 'zh') for d in ('articles', 'guides')]

ALTERNATE = re.compile(r'<link\b(?=[^>]*\brel="alternate")(?=[^>]*\bhreflang=)[^>]*>\s*', re.I)
# "Lire en français", "Read in English" or " · Français" links to the other-language article.
INTRO_TRANSLATION = re.compile(
    r'(?:\s*·\s*)?<a\b[^>]*\bhref="/(?:(?:fr|es|zh)/)?(?:articles|guides)/[^"]*"[^>]*>'
    r'(?:English|Français|Español|中文|Lire en français|Read in English)</a>')
# Small FR/EN switch used by a few hand-written articles.
LANGUAGE_LINK = re.compile(r'<a class="language-link" lang="(en|fr|es|zh)" hreflang="\1"( aria-label="[^"]*")? href="[^"]*">')
PICKER = re.compile(r'<details class="public-locales"[\s\S]*?</details>')
PICKER_LINK = re.compile(r'<a href="([^"]*)" hreflang="(en|fr|es|zh)" lang="\2"( aria-current="page")?>')


def article_paths():
    for folder in FOLDERS:
        d = ROOT / folder
        if d.is_dir():
            yield from sorted(d.glob('*.html'))


def unlink(source):
    source = ALTERNATE.sub('', source)
    source = INTRO_TRANSLATION.sub('', source)

    def picker(match):
        def option(m):
            href, lang, current = m.groups()
            return f'<a href="{href if current else BLOGS[lang]}" hreflang="{lang}" lang="{lang}"{current or ""}>'
        return PICKER_LINK.sub(option, match.group())
    source = LANGUAGE_LINK.sub(lambda m: f'<a class="language-link" lang="{m[1]}" hreflang="{m[1]}"{m[2] or ""} href="{BLOGS[m[1]]}">', source)
    return PICKER.sub(picker, source)


def main():
    changed = 0
    for path in article_paths():
        before = path.read_text()
        after = unlink(before)
        if after != before:
            path.write_text(after)
            changed += 1
    print(f'{changed} article pages unlinked from their translations.')


if __name__ == '__main__':
    main()
