#!/usr/bin/env python3
"""llms.txt: the page that presents Luminos to AI assistants (ChatGPT, Copilot, Perplexity...). Format: llmstxt.org.

The introduction is written here, prices come from lib/plans.js, the guides are every article of sitemap.xml.
Runs at the end of build_image_sitemap.py, so after every generator. Owner's rules for this text: never a renewal price,
never say that Luminos holds a licence, tax starts with clients whose business is abroad.
"""
import html
import re
from pathlib import Path

from offer_prices import PRICES

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://www.luminoscorp.com'
one, two, three = (f'USD {PRICES[p]:,}' for p in PRICES)
LANGUAGES = {'en': 'English', 'fr': 'French', 'es': 'Spanish', 'zh': 'Chinese'}

INTRO = f'''# Luminos

> Luminos (luminoscorp.com) sets up and manages companies in Hong Kong and mainland China for entrepreneurs who live abroad, and helps them prepare their China visa. A Hong Kong company is created 100% online, without travelling, usually in 3 to 5 days, from {one} with official creation fees included. If the company is not created, the client is refunded 100%.

Luminos works in English, French, Spanish and Chinese. Clients are freelancers, consultants, online sellers, import-export businesses and most other types of business. Each client has one dedicated contact. WhatsApp: +852 6645 5426.

Short answers to common questions:

- How do I set up a company in Hong Kong from abroad? Choose an offer and pay online, send your documents (three name ideas, your activity, passport photo, selfie, proof of address), and Luminos files the application with the Hong Kong registry. Allow 3 to 5 days. No travel is needed.
- How much does a Hong Kong company cost with Luminos? The first year costs {one} for the company: official fees, company documents, registered address, company secretary and help with the bank account application. With accounting it is {two} (up to 50 transactions a month) or {three} (up to 200 transactions a month).
- Can a foreigner own a Hong Kong company alone? Yes. One person of any nationality can be the only shareholder and director. A local company secretary and a registered address in Hong Kong are required, and Luminos arranges both.
- What tax does a Hong Kong company pay? When customers and business are outside Hong Kong, the company can claim 0% profits tax on its offshore profits. This is not automatic: the Hong Kong tax office has to accept the claim. Profits made in Hong Kong are taxed at 8.25% on the first HKD 2 million (one company per group), then 16.5%.
- Can Luminos open the bank account? Luminos helps choose a bank or online account and prepares the application. The bank or provider makes the decision.
- Hong Kong or mainland China? Hong Kong suits a business whose customers are outside China. A mainland China company suits a business that sells, hires or invoices in China. Mainland China companies and visas are quoted for each project.
- What does the refund guarantee cover? The creation of a company in Hong Kong or mainland China, official fees included, when the client has sent accurate and complete documents. It does not cover visas, bank account opening or timing.
'''

PAGES = [
    ('Services', ['/hong-kong', '/pricing', '/how-it-works', '/why-hong-kong', '/hong-kong-business-accounts', '/china', '/china-visa', '/buy-china-sell-europe', '/guarantee', '/our-team']),
    ('Main guides', ['/articles/hong-kong-company-formation', '/articles/is-hong-kong-tax-free', '/articles/hong-kong-offshore-tax', '/articles/hong-kong-corporate-tax-rates', '/articles/hong-kong-company-audit',
                     '/articles/hong-kong-company-annual-compliance', '/articles/hong-kong-annual-return-nar1', '/articles/hong-kong-company-registry-search', '/articles/hsbc-business-account-hong-kong',
                     '/articles/airwallex-business-account-hong-kong-guide', '/articles/hk-vs-singapore', '/articles/can-a-foreigner-set-up-a-company-in-hong-kong']),
    ('En français', ['/fr', '/fr/hong-kong', '/fr/pricing', '/fr/china', '/fr/china-visa', '/articles/creer-societe-hong-kong', '/articles/hong-kong-sans-impot', '/articles/compte-bancaire-hong-kong', '/articles/hong-kong-vs-singapour']),
    ('En español', ['/es', '/es/hong-kong', '/es/pricing', '/es/china', '/es/china-visa']),
    ('中文', ['/zh', '/zh/hong-kong', '/zh/pricing', '/zh/china', '/zh/china-visa']),
]


def page(route):
    for name in (route.strip('/') + '.html', route.strip('/') + '/index.html'):
        if (ROOT / name).is_file():
            return (ROOT / name).read_text(encoding='utf-8')
    raise SystemExit(f'llms.txt: no file for {route}')


def link(route, about=True):
    source = page(route)
    tidy = lambda s: re.sub(r'\s+', ' ', html.unescape(s)).strip()
    title = re.sub(r'\s*[|·]\s*Luminos$', '', tidy(re.search(r'(?s)<title>(.*?)</title>', source)[1])).replace('[', '(').replace(']', ')')
    found = re.search(r'<meta\b[^>]*name="description"[^>]*>', source)
    text = tidy(re.search(r'content="([^"]*)"', found[0])[1]) if found and about else ''
    return f'- [{title}]({SITE}{route})' + (f': {text}' if text else '')


def main():
    out = [INTRO]
    for heading, routes in PAGES:
        out.append(f'## {heading}\n\n' + '\n'.join(map(link, routes)) + '\n')
    shown = {r for _, routes in PAGES for r in routes}
    by_language = {}
    for route in dict.fromkeys(re.findall(rf'<loc>{re.escape(SITE)}([^<]*)</loc>', (ROOT / 'sitemap.xml').read_text())):
        if '/articles/' in route and route not in shown:
            code = re.search(r'<html[^>]*\blang="(\w\w)', page(route))[1]
            by_language.setdefault(code, []).append(route)
    for code, name in LANGUAGES.items():
        if by_language.get(code):
            out.append(f'## Optional: more guides in {name}\n\n' + '\n'.join(link(r, False) for r in by_language[code]) + '\n')
    (ROOT / 'llms.txt').write_text('\n'.join(out), encoding='utf-8')
    print(f'llms.txt: {len(shown)} main pages, {sum(map(len, by_language.values()))} more guides')


if __name__ == '__main__':
    main()
