"""Rebuild static language versions of public pages from the English HTML and translation tables.
Run with Python 3 and lxml from the repository root. Existing article addresses are authoritative.
"""
from functools import lru_cache
from html import escape
from pathlib import Path
from urllib.parse import quote, urljoin, urlsplit, urlunsplit
import json
import re
import runpy
from lxml import etree, html

ROOT = Path(__file__).resolve().parents[1]
HOST = 'https://www.luminoscorp.com'
LANGS = ['en', 'fr', 'es', 'zh']
NAMES = {'en':'English','fr':'Français','es':'Español','zh':'中文'}
FLAGS = {'en':'gb','fr':'fr','es':'es','zh':'cn'}
LABELS = {'en':'Language','fr':'Langue','es':'Idioma','zh':'语言'}
PAGES = ['/', '/why-hong-kong', '/solutions', '/how-it-works', '/pricing', '/our-team',
         '/hong-kong','/china','/china-visa','/hong-kong-business-accounts','/blog','/articles/create-company-hong-kong','/articles/hong-kong-company-renewal']
RENEW = '/articles/hong-kong-company-renewal'
RENEW_FR = '/articles/renouvellement-societe-hong-kong'
# Dec 24 2026: the French twin was merged into the FR pillar guide (301 in vercel.json).
CREATE = '/articles/create-company-hong-kong'
CREATE_FR = '/articles/creer-societe-hong-kong'
LANG_MENU = re.compile(r'<details class="public-locales"[\s\S]*?</details>')
OLD_MENU = re.compile(r'<span class="locale-picker">\s*<select[^>]*>\s*</select>\s*</span>')
ALTERNATE = re.compile(r'<link\b(?=[^>]*\bhreflang=)[^>]*>\s*', re.I)
SCRIPTS = '<link rel="stylesheet" href="/public-locales.css"><script src="/public-locales.js" defer></script>'
# 28 Dec 2026, owner's request: the French footer links to the sister site societe-hongkong.com.
SISTER_AFTER = '<a href="/fr/partenaires">Devenir partenaire</a>'
SISTER_FR = '<a href="https://societe-hongkong.com/" target="_blank" rel="noopener">Société Hong Kong, nos guides</a>'
ASSET_SVG = re.compile(r'<svg\b[\s\S]*?</svg>', re.I)

def disk(url):
    return ROOT / (url.strip('/') + '.html' if url != '/' else 'index.html')

def localized(path, lang):
    if lang == 'en': return path
    if path == RENEW and lang == 'fr': return RENEW_FR
    if path == CREATE and lang == 'fr': return CREATE_FR
    if path=='/hong-kong-business-accounts' and lang=='fr': return '/comptes-bancaires-hong-kong'
    return '/' + lang + (path if path != '/' else '')

def family(path):
    return {lang:localized(path,lang) for lang in LANGS}

def alternates(routes):
    full = {**routes, 'x-default':routes['en']}
    return ''.join(f'<link rel="alternate" hreflang="{lg}" href="{HOST}{path}">' for lg,path in full.items())

def flag(lang):
    return f'<img class="locale-flag" src="/flags/{FLAGS[lang]}.png" width="24" height="16" alt="">'

def selector(routes, lang, shared=True):
    links = []
    for lg,url in routes.items():
        current = ' aria-current="page"' if lg == lang else ''
        links.append(f'<a href="{url}" hreflang="{lg}" lang="{lg}"{current}>{flag(lg)}<span>{NAMES[lg]}</span></a>')
    return (f'<details class="public-locales" data-shared-anchors="{str(shared).lower()}">'
            f'<summary aria-label="{LABELS[lang]} · {NAMES[lang]}">{flag(lang)}</summary>'
            '<div class="locale-list">'+''.join(links)+'</div></details>')

def build_base(path):
    source = disk(path).read_text()
    source = ALTERNATE.sub('',source)
    if path=='/hong-kong-business-accounts':source=re.sub(r'<a class="bh-language"[^>]*>[^<]+</a>','',source)
    source = re.sub(r'\sdata-public-lang="[^"]+"','',source,count=1)
    source = source.replace('<html lang="en"', '<html lang="en" data-public-lang="en"',1)
    menu = selector(family(path),'en',path not in [RENEW,'/blog'])
    if LANG_MENU.search(source): source = LANG_MENU.sub(lambda _:menu,source,count=1)
    elif OLD_MENU.search(source): source = OLD_MENU.sub(lambda _:menu,source,count=1)
    else:
        marker = '<div class="nav-actions">'
        if marker not in source: raise ValueError(f'No header for {path}')
        source = source.replace(marker,marker+menu,1)
    if SCRIPTS not in source: source = source.replace('</head>',SCRIPTS+'</head>',1)
    if path not in ['/blog','/hong-kong-business-accounts']:
        if 'src="/flow-language.js' not in source:
            source=source.replace('</head>','<script defer src="/home-translations.js?v=public1"></script><script defer src="/flow-language.js?v=public1"></script></head>',1)
        source=re.sub(r'src="/flow-language\.js(?:\?[^"]*)?"','src="/flow-language.js?v=public1"',source)
    elif '<script src="lang.js"></script>' in source:
        source=re.sub(r'<script src="lang\.js"></script>\s*<script>[\s\S]*?initLang\(\);\s*</script>','',source,count=1)
    source=source.replace('</head>',alternates(family(path))+'</head>',1)
    return source

def dictionary():
    source=(ROOT/'home-translations.js').read_text().strip()
    home=json.loads(source[source.index('['):source.rindex(']')+1])
    flow=(ROOT/'flow-language.js').read_text().split('new Map(' + chr(96))[1].split(chr(96)+'.split')[0]
    rows=[line.split('|') for line in flow.splitlines()]+home
    return {**{row[0]: row[1:] for row in rows}, **json.loads((ROOT/'scripts/public-translations.json').read_text())}

COPY=dictionary()
def tr(value,lang):
    if not value or lang=='en': return value
    key=value.strip()
    if key=='Ask about renewal on WhatsApp ↗':
        return value.replace(key,tr('Ask about renewal on WhatsApp',lang)+' ↗',1)
    if key not in COPY or not COPY[key][LANGS.index(lang)-1]: return value
    return value.replace(key,COPY[key][LANGS.index(lang)-1],1)

def paired_articles():
    result={}
    for folder in ['articles','guides-fr']:
        for f in (ROOT/folder).glob('*.html'):
            d=html.fromstring(f.read_bytes())
            routes={a.get('hreflang'):urlsplit(a.get('href')).path for a in d.xpath('//head/link[@hreflang="en" or @hreflang="fr"]')}
            if {'en','fr'}<=routes.keys():
                for u in routes.values(): result[u]=routes
    return result
PAIRS=paired_articles()
BANK={'en':'/hong-kong-business-accounts','fr':'/comptes-bancaires-hong-kong'}
for url in BANK.values():PAIRS[url]=BANK
for path in PAGES:
    for url in family(path).values():PAIRS[url]=family(path)

# Match the static renewal links to the message used by the intake flow.
renewals=json.loads((ROOT/'renewal-contact.js').read_text().split('const messages = ',1)[1].split('};',1)[0]+'}')
def renew_link(lang):
    return 'https://wa.me/85266455426?text='+quote(renewals[lang],safe='')

def link(value, path, lang, is_anchor):
    if value==renew_link('en'):return renew_link(lang)
    if not value or value.startswith(('#','?','//')):return value
    parsed=urlsplit(value)
    if parsed.scheme or parsed.netloc:return value
    absolute=urlsplit(urljoin(HOST+path,value))
    route=absolute.path.removesuffix('.html')
    target=PAIRS.get(route,{}).get(lang) if is_anchor else None
    return urlunsplit(('', '',target or absolute.path,absolute.query,absolute.fragment))

@lru_cache(maxsize=None)
def article_language(path):
    return html.fromstring(disk(path).read_bytes()).get('lang','en')

def translate_body(doc, path, lang):
    for node in doc.xpath('//body//text()[not(ancestor::script or ancestor::style or ancestor::noscript)]'):
        parent=node.getparent()
        if parent.xpath('ancestor-or-self::details[contains(@class,"public-locales")]'):continue
        value=tr(str(node), lang)
        if value!=str(node):setattr(parent,'tail' if node.is_tail else 'text',value)
    for e in doc.xpath('//*[@href or @src or @action or @poster or @aria-label or @alt or @placeholder or @title]'):
        if e.xpath('ancestor-or-self::details[contains(@class,"public-locales")]'):continue
        for k in ('aria-label','alt','placeholder','title'):
            if e.get(k):e.set(k,tr(e.get(k),lang))
        for k in ('href','src','action','poster'):
            val=e.get(k)
            if val is not None:
                if k=='href' and e.get('data-keep-language'): continue
                if k=='href' and e.get('data-guide-fr'):
                    val=e.get('data-guide-fr') if lang=='fr' else e.get('data-guide-en')
                e.set(k,link(val,path,lang,e.tag=='a'))
    # Protect English-only source links in an otherwise translated page.
    for a in doc.xpath('//a[@href]'):
        h=urlsplit(a.get('href')).path
        if a.get('data-keep-language') or a.xpath('ancestor::details[contains(@class,"public-locales")]'):
            continue
        equivalent = next((lg for lg, url in PAIRS.get(h, {}).items() if url == h), None)
        if equivalent:
            a.set('hreflang', equivalent)
        elif h.startswith(('/articles/', '/guides-fr/')) and disk(h).is_file():
            a.set('hreflang', article_language(h))

def protect_svgs(markup):
    saved=[]
    def take(m):
        saved.append(m.group())
        return f'<span data-vector-token="{len(saved)-1}"></span>'
    return ASSET_SVG.sub(take,markup),saved

def serialize(doc,saved):
    s=html.tostring(doc,encoding='unicode',method='html',doctype='<!doctype html>')
    for i,svg in enumerate(saved):
        s=s.replace(f'<span data-vector-token="{i}"></span>',svg)
    return s+'\n'

def local_head(doc,path,lang):
    doc.set('lang',lang);doc.set('data-public-lang',lang)
    title=doc.find('.//head/title');title.text=tr(title.text,lang)
    url=HOST+localized(path,lang)
    for el in doc.xpath('//head/link[@rel="canonical"]'):el.set('href',url)
    for el in doc.xpath('//head/meta[@content]'):
        what=el.get('property') or el.get('name')
        if what in ('description','og:title','og:description','twitter:title','twitter:description'):
            el.set('content',tr(el.get('content'),lang))
        elif what=='og:url':el.set('content',url)
    desc=doc.xpath('//head/meta[@name="description"]/@content')
    for node in doc.xpath('//head/script[@type="application/ld+json"]'):
        graph=json.loads(node.text)
        if path == '/' and '@graph' in graph:
            identities = [item for item in graph['@graph'] if item.get('@type') in ('Organization', 'WebSite')]
            website = next(item for item in identities if item['@type'] == 'WebSite')
            website['inLanguage'] = LANGS
            graph['@graph'] = identities + [{'@type':'WebPage', '@id':url+'#webpage',
                                              'isPartOf':{'@id':website['@id']}}]
        for item in graph.get('@graph',[graph]):
            typ=item.get('@type')
            if typ in ['WebPage','BlogPosting','Article']:
                if item.get('@id','').split('#')[0] == HOST+path:
                    item['@id'] = item['@id'].replace(HOST+path,url,1)
                item.update(name=title.text,url=url,inLanguage=lang)
                if desc:item['description']=desc[0]
                if 'headline' in item:item['headline']=title.text
                if 'mainEntityOfPage' in item:item['mainEntityOfPage']=url
            elif typ=='BreadcrumbList':
                for li in item.get('itemListElement',[]):
                    addr=li.get('item')
                    if isinstance(addr,str) and addr.startswith(HOST):
                        li['item']=HOST+link(addr[len(HOST):],path,lang,True)
                    li['name']=tr(li['name'],lang) if li.get('position',1)==1 else title.text.split(' · ')[0]
            elif typ=='FAQPage':
                for question in item.get('mainEntity',[]):
                    question['name']=tr(question['name'],lang)
                    answer=question['acceptedAnswer'];answer['text']=tr(answer['text'],lang)
        node.text=json.dumps(graph,ensure_ascii=False,separators=(',',':'))

def write_page(path,lang,source):
    source=LANG_MENU.sub(lambda _:selector(family(path),lang,path not in [RENEW,'/blog']),source,count=1)
    markup,vectors=protect_svgs(source)
    doc=html.fromstring(markup)
    local_head(doc,path,lang)
    if path=='/blog': catalog(doc,lang)
    translate_body(doc,path,lang)
    target=disk(localized(path,lang));target.parent.mkdir(parents=True,exist_ok=True)
    out=serialize(doc,vectors)
    if lang=='fr' and SISTER_FR not in out: out=out.replace(SISTER_AFTER,SISTER_AFTER+SISTER_FR,1)
    target.write_text(out)

def existing_french(path):
    p=disk(localized(path,'fr'));s=ALTERNATE.sub('',p.read_text())
    s=re.sub(r'<a class="bh-language"[^>]*>[^<]+</a>','',s)
    s=s.replace('<html lang="fr">','<html lang="fr" data-public-lang="fr">',1)
    menu=selector(family(path),'fr',False)
    if LANG_MENU.search(s):s=LANG_MENU.sub(lambda _:menu,s,count=1)
    else:s=s.replace('<div class="nav-actions">','<div class="nav-actions">'+menu,1)
    if SCRIPTS not in s:s=s.replace('</head>',SCRIPTS+'</head>',1)
    return s.replace('</head>',alternates(family(path))+'</head>',1)

def french_navigation(file):
    source = file.read_text()
    if not re.search(r'<html\b[^>]*\blang=["\']fr["\']', source, re.I):
        return
    def anchor(match):
        attrs, label = match.groups()
        if re.search(r'\bhreflang\s*=|\bdata-keep-language\b', attrs):
            return match.group()
        target = re.search(r'\bhref="([^"]*)"', attrs)
        if not target:
            return match.group()
        parsed = urlsplit(target[1])
        if parsed.scheme or parsed.netloc or parsed.path not in PAGES:
            return match.group()
        if parsed.path == '/blog' and parsed.fragment:
            return match.group()
        localized_href = urlunsplit(('', '', localized(parsed.path, 'fr'), parsed.query, parsed.fragment))
        attrs = attrs[:target.start(1)] + localized_href + attrs[target.end(1):]
        return '<a'+attrs+'>'+tr(label,'fr')+'</a>'
    def nav(match):
        return re.sub(r'<a\b([^>]*)>([\s\S]*?)</a>', anchor, match.group(), flags=re.I)
    result = re.sub(r'<(header|footer|nav)\b[^>]*>[\s\S]*?</\1\s*>', nav, source, flags=re.I)
    if source != result:
        file.write_text(result)

def update_map(urls):
    f=ROOT/'sitemap.xml'
    s=f.read_text(); existing=set(re.findall(r'<loc>([^<]+)</loc>',s))
    adds=[f'  <url><loc>{HOST}{u}</loc></url>\n' for u in urls if HOST+u not in existing]
    f.write_text(s.replace('</urlset>',''.join(adds)+'</urlset>'))


CATALOG = {
 'fr':('Guides pour créer et gérer une société à Hong Kong','Constitution, comptes professionnels, fiscalité et premières ventes. Retrouvez les guides Luminos en français selon la question que vous vous posez.','Voir aussi le catalogue en anglais'),
 'es':('Guías para crear y gestionar una empresa en Hong Kong','Consulte los pasos de constitución y renovación en español. También encontrará guías en inglés sobre los cobros con Wise y PayPal y la fiscalidad de Hong Kong.','Ver el catálogo completo en inglés'),
 'zh':('香港公司注册与经营指南','阅读中文指南，了解香港公司注册、续期及商业账户选择。也可查看英文专题，进一步了解 Wise、PayPal 收款和香港税务。','查看完整英文指南目录'),
}
TOPICS = [
 ('/articles/create-company-hong-kong','Constituir su empresa en Hong Kong','在香港注册公司','Prepare el nombre de la empresa, la información de los fundadores y los documentos para el registro.','了解名称选择、创办人资料及注册所需文件。'),
 (RENEW,'Organizar la renovación anual','安排香港公司年度续期','Organice las fechas, documentos y cambios societarios de cada año.','整理每年的申报日期、公司文件与登记变更。'),
 ('/hong-kong-business-accounts','Elegir una cuenta para la empresa','选择适合公司的账户','Compare bancos, cuentas multidivisa y soluciones de cobro según su actividad.','按业务需要比较银行、跨币种账户及收款方案。'),
 ('/articles/wise-business-hong-kong-company','Recibir una transferencia con Wise Business','通过 Wise Business 接收转账','Siga una factura en libras hasta el pago de un anticipo al fabricante.','以英镑发票为例了解如何收取客户付款并向制造商支付订金。'),
 ('/articles/paypal-business-hong-kong-receive-payments','Cobrar una venta con PayPal Business','通过 PayPal Business 收取货款','Revise el pedido, los gastos de cobro y el importe liquidado.','查看订单、收款费用及到账净额。'),
 ('/articles/airwallex-business-account-hong-kong-guide','Solicitar una cuenta Airwallex','申请 Airwallex 商业账户','Prepare una solicitud en línea y planifique sus primeros pagos internacionales.','准备在线申请并规划首批国际收付款。'),
 ('/articles/hong-kong-offshore-tax','Entender la fuente de los beneficios','了解香港公司利润来源','Vea cómo documentar las operaciones que generan los beneficios de una venta.','了解如何记录一笔交易中产生利润的经营活动。'),
]
def catalog_cover(route):
    file = disk(route)
    if not file.is_file():
        return None
    page = html.fromstring(file.read_bytes())
    candidates = page.xpath('//main//img/@src | //article//img/@src | //main//video/@poster | //article//video/@poster')
    for src in candidates:
        src = link(src,route,'en',False)
        if src.startswith('/') and src.endswith(('.webp','.jpg','.jpeg','.png')) and '/brands/' not in src and (ROOT / src.lstrip('/')).is_file():
            return src
    return None

def catalog(doc,lang):
    body=doc.find('body')
    for child in list(body):
        if child.tag not in ['header','footer','script']:body.remove(child)
    heading,desc,more=CATALOG[lang]
    main=html.Element('main',{'class':'locale-catalog'});body.find('header').addnext(main)
    etree.SubElement(main,'h1').text=heading
    etree.SubElement(main,'p').text=desc
    listing=etree.SubElement(main,'ul')
    def add(href,title,excerpt,source_lang=None,cover_source=None):
        li=etree.SubElement(listing,'li');a=etree.SubElement(li,'a',href=href)
        a.set('hreflang',source_lang or lang)
        cover = catalog_cover(cover_source or href)
        if cover:
            image = etree.SubElement(a,'img',src=cover,alt='',width='480',height='270',loading='lazy',decoding='async')
            image.tail=title
        else:
            a.text=title
        if excerpt:etree.SubElement(li,'p').text=excerpt
        if source_lang=='en':etree.SubElement(li,'small').text='Guía en inglés' if lang=='es' else '英文指南'
    if lang=='fr':
        seen=set();items=[]
        for folder in ['articles','guides-fr']:
            for path in sorted((ROOT/folder).glob('*.html')):
                if path.stem=='sommaire':continue
                d=html.fromstring(path.read_bytes())
                if d.get('lang')!='fr' or not d.xpath('//h1'):continue
                url='/'+path.relative_to(ROOT).with_suffix('').as_posix()
                title=' '.join(d.xpath('//h1')[0].text_content().split())
                if url in seen:continue
                seen.add(url)
                excerpt=d.xpath('//meta[@name="description"]/@content')
                items.append((url,title,excerpt[0] if excerpt else ''))
        for u,t,e in sorted(items,key=lambda a:a[1].casefold()):add(u,t,e)
        add(localized('/articles/create-company-hong-kong','fr'),'Préparer les documents de sa première société à Hong Kong','Suivez la création de la société à partir du premier contrat client.',cover_source='/articles/create-company-hong-kong')
    else:
        for url,es,zh,es_copy,zh_copy in TOPICS:
            local=PAIRS.get(url,{}).get(lang)
            add(local or url,es if lang=='es' else zh,es_copy if lang=='es' else zh_copy,lang if local else 'en',cover_source=url)
    browse=etree.SubElement(main,'p');a=etree.SubElement(browse,'a',href='/blog',hreflang='en')
    a.set('data-keep-language','true');a.text=more
    doc.find('.//head/title').text=heading+' · Luminos'
    for el in doc.xpath('//meta[@name="description" or @property="og:description"]'):el.set('content',desc)
    for el in doc.xpath('//meta[@property="og:title"]'):el.set('content',heading)

def main():
    updated=[]
    for path in PAGES:
        # The homepage, pricing and the three service pages are independently authored in all
        # four languages. Their local copy, metadata and plan links must not be replaced from English.
        if path in ('/', '/pricing', '/hong-kong', '/china', '/china-visa'):
            updated.extend(localized(path, lang) for lang in LANGS[1:])
            continue
        base=build_base(path)
        disk(path).write_text(base)
        for lang in LANGS[1:]:
            if path in [RENEW,CREATE,'/hong-kong-business-accounts'] and lang=='fr':
                disk(localized(path,lang)).write_text(existing_french(path))
            else:
                write_page(path,lang,base)
            updated.append(localized(path,lang))
    for folder in ('articles','guides-fr'):
        for file in (ROOT / folder).glob('*.html'):
            french_navigation(file)
    french_navigation(disk(BANK['fr']))
    update_map(updated)
    # Owner's rule: articles are never linked to their translations (no hreflang, no switch).
    runpy.run_path(str(ROOT/'scripts/unlink_article_translations.py'),run_name='__main__')
    for s in ('fill_image_alts.py','build_image_sitemap.py'):runpy.run_path(str(ROOT/'scripts'/s),run_name='__main__')
    print(f'{len(PAGES)} public page families; {len(set(updated))} non-English URLs.')

if __name__=='__main__':main()
