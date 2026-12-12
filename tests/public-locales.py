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
sitemap = etree.parse(str(root / 'sitemap.xml')).xpath('//*[local-name()="loc"]/text()')
assert len(sitemap) == len(set(sitemap)), 'Duplicate sitemap URLs'
assert 'Sitemap: '+host+'/sitemap.xml' in (root / 'robots.txt').read_text()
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
        assert len(flags) == len(alternate) and {a.get('hreflang'):a.get('href') for a in flags} == alternate, route
        menu = doc.xpath('//details[@class="public-locales"]//a')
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
for lang in langs[1:]:
    index = pages[family('/blog')[lang]]
    links = index.xpath('//main[contains(@class,"locale-catalog")]//li/a')
    assert len(links) >= (50 if lang == 'fr' else 7)
    assert index.xpath('//main//li/a/img[@loading="lazy"]')
    for link in links:
        target = html.fromstring(disk(link.get('href')).read_bytes())
        assert link.get('hreflang') == target.get('lang'), link.get('href')
        if link.get('hreflang') != lang:
            assert link.getparent().find('small') is not None, link.get('href')
    assert index.xpath('//a[@data-keep-language and @href="/blog"]')
for folder in ('articles','guides-fr'):
    for article in (root / folder).glob('*.html'):
        doc = html.fromstring(article.read_bytes())
        for alternate in doc.xpath('//head/link[@rel="alternate" and @hreflang!="x-default"]'):
            path = urlsplit(alternate.get('href')).path
            other = pages.get(path)
            if other is None:
                other = html.fromstring(disk(path).read_bytes())
            canonical = doc.xpath('//head/link[@rel="canonical"]/@href')[0]
            assert other.xpath('//head/link[@hreflang=$lg and @href=$url]',lg=doc.get('lang'),url=canonical), article
for route in ('/articles/wise-business-hong-kong-company','/articles/wise-business-societe-hong-kong'):
    doc = html.fromstring(disk(route).read_bytes())
    ctas = doc.xpath('//a[contains(@href,"wise.com/invite/")]')
    assert len(ctas) == 2 and len({a.get('href') for a in ctas}) == 1
    assert all(doc.xpath('//*[@id=$id]',id=a.get('aria-describedby')) for a in ctas)
print(f'PASS: {len(pages)} multilingual URLs, canonical URLs, reciprocal links, visible navigation, article directories and local assets.')
