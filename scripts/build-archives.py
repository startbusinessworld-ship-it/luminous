"""Refresh the static, language-specific archive links after adding an article."""
from pathlib import Path
from html import escape
from lxml import html
from urllib.parse import quote
import re, unicodedata
root = Path(__file__).resolve().parents[1]
groups = [
    ('Paiements et devises','Payments and currencies',r'stripe|paypal|paiement|payment|chargeback|remboursement|refund|currenc|devises|encaisser|payout|transaction|exchange rate'),
    ('Comptes professionnels','Business accounts',r'bank|bancaire|airwallex|wise|kyc|fintech|compte pro|swift|iban|account opening'),
    ('Boutiques en ligne','E-commerce',r'shopify|dropship|e ?commerce|amazon|online (store|seller|shop)|boutique|marketplace'),
    ('Fiscalité et comptabilité','Tax and accounting',r'tax|offshore|impot|fiscal|accounting|bookkeep|comptab|audit|revenu|profits|receipt|invoice|facture'),
    ('Chine et commerce international','China and trade',r'chin[ae]|import|export|asia|supplier|fournisseur|sourcing|trade|trading|freight|customs|stock|douane|shipping'),
    ('Gestion et renouvellement','Management and renewal',r'renew|renouvel|annual|annuel|change|modifi|closing|close|ferme|after |apres |administrati|maintain|running|secretar|secreta|dissolution|compliance|keep |team|employees|support|suivi|dossier'),
    ('Création de société','Company formation',r'.*')
]
def fold(s):
    return ''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if not unicodedata.combining(c)).replace('-',' ')
def category(title,slug):
    for value in [title,slug]:
        for i,(_,_,pattern) in enumerate(groups[:-1]):
            if re.search(pattern,fold(value)):return i
    return len(groups)-1
def build(lang):
    fr=lang=='fr'
    def t(a,b):return a if fr else b
    file=root/t('fr/blog.html','blog.html')
    doc=file.read_text()
    items=[]
    for p in sorted((root/'articles').glob('*.html')):
        article=html.fromstring(p.read_text())
        if article.get('lang')!=lang:continue
        title=article.xpath('normalize-space(//h1)')
        assert title, p
        group=category(title,p.stem)
        items.append((group,title,p.stem))
    items.sort(key=lambda row: (not row[2].startswith(('creer-compte-stripe','open-stripe-account','airwallex-ou-wise','airwallex-vs-wise','paypal-business','shopify','prix-creation','hong-kong-company-cost')),fold(row[1])))
    cats={i:t(f,e) for i,(f,e,_) in enumerate(groups) if any(row[0]==i for row in items)}
    links='\n'.join(f'    <a class="archive-item" data-topic="{i}" href="/articles/{slug}" hreflang="{lang}"><small>{escape(cats[i])}</small><span>{escape(title)}</span></a>' for i,title,slug in items)
    options=''.join(f'<option value="{i}">{escape(label)}</option>' for i,label in cats.items())
    wa=t('Bonjour Luminos, je viens des guides. Voici mon activité et ma question sur Hong Kong.','Hi Luminos, I found you through your guides. I have a question about setting up my Hong Kong company.')
    older='<a href="/guides-fr/sommaire">Voir aussi les 10 fiches pratiques sur la création et la gestion à Hong Kong →</a>' if fr else ''
    sections=f'''<!-- archive:start -->
  <section id="archives" aria-labelledby="archive-heading">
    <h2 id="archive-heading">{t('Tous les articles','All articles')}</h2>
    <div class="archive-controls" hidden>
      <label>{t('Rechercher','Search')}<input type="search" placeholder="{t('Stripe, compte bancaire, Shopify…','Stripe, business account, Shopify…')}" autocomplete="off" aria-controls="archive-items"></label>
      <label>{t('Thème','Topic')}<select aria-controls="archive-items"><option value="">{t('Tous les thèmes','All topics')}</option>{options}</select></label>
      <button type="button" class="archive-clear">{t('Effacer','Reset')}</button>
    </div>
    <p role="status" aria-live="polite" class="archive-status">{len(items)} articles</p>
    <div id="archive-items">
{links}
    </div>
    <button class="archive-more" hidden type="button" aria-controls="archive-items">{t('Voir plus d’articles','Show more articles')}</button>
    <div class="archive-older">{older}</div>
  </section>
  <aside class="archive-contact"><div><h2>{t('Une question sur ton projet ?','Have a question about your project?')}</h2>
    <p>{t('Dis-nous ce que tu vends, où sont tes clients et comment tu souhaites être payé.','Tell us what you sell, where your customers are and how you want to get paid.')}</p></div>
    <a href="https://wa.me/85266455426?text={quote(wa,safe='')}" class="unified-cta">{t('Parler à Luminos sur WhatsApp','Ask Luminos on WhatsApp')}</a></aside>
<!-- archive:end -->'''
    doc=re.sub(r'\s*<!-- archive:start -->.*?<!-- archive:end -->','',doc,flags=re.S)
    doc=re.sub(r'\s*<a class="archive-jump"[^>]*>[^<]*</a>','',doc)
    if '/archives.css' not in doc:
        doc=doc.replace('</head>','<link rel="stylesheet" href="/archives.css">\n<script defer src="/archives.js"></script>\n</head>')
    jump=f'<a class="archive-jump" href="#archives">{t("Rechercher parmi les "+str(len(items))+" articles","Search all "+str(len(items))+" articles")} ↓</a>'
    doc=doc.replace('<ul class="plain-guide-grid">',jump+'\n  <ul class="plain-guide-grid">')
    doc=doc.replace('</main>','  '+sections+'\n</main>')
    assert doc.count('id="archive-items"')==1
    file.write_text(doc)
    print(lang,len(items),'articles', {label:sum(r[0]==i for r in items) for i,label in cats.items()})
if __name__=='__main__':
    for lg in ['fr','en']:build(lg)
