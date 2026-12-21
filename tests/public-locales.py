"""Check crawlable language routes in the static site, without running its JavaScript."""
import json
import runpy
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from lxml import etree, html

root = Path(__file__).resolve().parents[1]
config = runpy.run_path(str(root / 'scripts/build-public-locales.py'))
host, langs = config['HOST'], config['LANGS']
disk, family = config['disk'], config['family']
sitemap = etree.parse(str(root / 'sitemap.xml')).xpath('/*/*[local-name()="url"]/*[local-name()="loc"]/text()')
assert len(sitemap) == len(set(sitemap)), 'Duplicate sitemap URLs'
assert 'Sitemap: '+host+'/sitemap.xml' in (root / 'robots.txt').read_text()
BLOG_HOMES = {'en': '/blog', 'fr': '/fr/blog', 'es': '/es/blog', 'zh': '/zh/blog'}
pages = {}
for original in config['PAGES']:
    routes = family(original)
    alternate = {lg:host+route for lg, route in routes.items()}
    alternate['x-default'] = host+routes['en']
    for lang, route in routes.items():
        doc = html.fromstring(disk(route).read_bytes())
        pages[route] = doc
        assert doc.get('lang') == lang == doc.get('data-public-lang'), route
        assert doc.xpath('count(//h1)') == 1, route
        assert doc.xpath('normalize-space(//head/title)') and doc.xpath('//meta[@name="description"]/@content'), route
        assert doc.xpath('//head/link[@rel="canonical"]/@href') == [host+route], route
        assert 'noindex' not in ' '.join(doc.xpath('//meta[@name="robots"]/@content')).lower(), route
        assert host+route in sitemap, route
        flags = doc.xpath('//head/link[@rel="alternate" and @hreflang]')
        menu = doc.xpath('//details[@class="public-locales"]//a')
        if original.startswith('/articles/'):
            # Articles stand alone in each language: no hreflang, the picker leads to each blog.
            assert not flags, route
            assert {a.get('hreflang'):a.get('href') for a in menu} == {lg:(route if lg == lang else BLOG_HOMES[lg]) for lg in routes}, route
        else:
            assert len(flags) == len(alternate) and {a.get('hreflang'):a.get('href') for a in flags} == alternate, route
            assert {a.get('hreflang'):a.get('href') for a in menu} == routes, route
        assert [a.get('href') for a in menu if a.get('aria-current') == 'page'] == [route], route
        picker = doc.xpath('//details[@class="public-locales"]')[0]
        assert picker.xpath('summary/img/@src') == ['/flags/'+config['FLAGS'][lang]+'.png'], route
        assert picker.xpath('summary/@aria-label') and not picker.find('summary').text_content().strip(), route
        for option in menu:
            lg = option.get('hreflang')
            assert option.xpath('img/@src') == ['/flags/'+config['FLAGS'][lg]+'.png'], route
            assert option.text_content().strip() == config['NAMES'][lg], route
        for ref in doc.xpath('//@href | //@src | //@poster'):
            url = urlsplit(urljoin(host+route,ref))
            if url.netloc != urlsplit(host).netloc or not url.path or url.scheme not in ('https','http'):
                continue
            target = root / url.path.lstrip('/')
            assert target.is_file() or disk(url.path).is_file(), (route, ref)
        if lang != 'en':
            for raw in doc.xpath('//head/script[@type="application/ld+json"]/text()'):
                graph = json.loads(raw)
                for item in graph.get('@graph',[graph]):
                    if item.get('@type') == 'WebPage':
                        assert item['url'] == host+route, route
                        assert item.get('inLanguage') == lang, route
                        assert item.get('@id',host+route).split('#')[0] == host+route, route
# The public catalog now has seven core guides per language. Older
# articles keep their own URLs. Check their discoverability in the sitemap.
stripe_guides = {'fr': '/articles/creer-compte-stripe-hong-kong', 'en': '/articles/open-stripe-account-hong-kong'}
for lang in langs:
    index = pages[family('/blog')[lang]]
    links = index.xpath('//main[contains(@class,"locale-catalog")]//li/a')
    assert len({a.get('href') for a in links if '/guides/' in a.get('href')}) >= 7, lang
    assert index.xpath('//main//li/a/img[@loading="lazy"]')
    for link in links:
        target = html.fromstring(disk(link.get('href')).read_bytes())
        assert link.get('hreflang', lang) == target.get('lang') == lang, link.get('href')
        assert host+link.get('href') in sitemap, link.get('href')
    home = pages[family('/hong-kong')[lang]]
    assert home.xpath('//a[@href="#stripe"]') and home.xpath('//*[@id="faq-stripe"]/summary')
    panel, = home.xpath('//article[@id="stripe"]')
    assert panel.xpath('.//img[@alt="Stripe"]')
    assert panel.xpath('.//a[@href=$url]', url='/start?service=formation&lang='+lang)
    guide, = panel.xpath('.//a[@class="pay-guide-link"]/@href')
    assert guide in [a.get('href') for a in links], guide
    if lang in stripe_guides:
        assert guide == stripe_guides[lang]
        article = html.fromstring(disk(guide).read_bytes())
        assert len(article.xpath('//button[@class="shot"]/img')) == 8, lang
        assert article.xpath('//video[@src]') and article.xpath('//a[@class="cta"]'), lang
        for ref in article.xpath('//@src | //link[@rel="stylesheet"]/@href'):
            if ref.startswith('/'):
                assert (root / ref[1:]).is_file(), ref
    else:
        assert guide.startswith('/'+lang+'/guides/'), guide
fr_articles = set()
for folder in ('articles','guides','fr/articles','es/articles','zh/articles','fr/guides','es/guides','zh/guides'):
    for article in (root / folder).glob('*.html'):
        doc = html.fromstring(article.read_bytes())
        if doc.get('lang') == 'fr' and folder == 'articles':
            fr_articles.add(host + '/articles/' + article.stem)
        # Owner's rule: every article stands alone, never linked to a translation.
        assert not doc.xpath('//head/link[@rel="alternate" and @hreflang]'), article
assert len(fr_articles) >= 50 and fr_articles.issubset(set(sitemap)), fr_articles.difference(sitemap)
for route in ('/articles/wise-business-hong-kong-company','/articles/wise-business-societe-hong-kong'):
    doc = html.fromstring(disk(route).read_bytes())
    ctas = doc.xpath('//a[contains(@href,"wise.com/invite/")]')
    assert len(ctas) == 2 and len({a.get('href') for a in ctas}) == 1
    assert all(doc.xpath('//*[@id=$id]',id=a.get('aria-describedby')) for a in ctas)
print(f'PASS: {len(pages)} multilingual URLs, canonical URLs, reciprocal links, visible navigation, article directories and local assets.')
