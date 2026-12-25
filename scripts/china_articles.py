"""Articles at the bottom of /china (EN, FR, ES, ZH), same cards as on the home and Hong Kong pages.

build_service.py calls section(lg). To change only the articles, edit CARDS and run this file:
it replaces the section in the four pages and touches nothing else.
"""
import html as H, re
from pathlib import Path
R = Path(__file__).resolve().parents[1]

LICENCE = ('china/business-licence-v2.webp', 1200, 1600)
VISA = ('china/foreigner-application-v2.webp', 1200, 1600)
COMPARE = ('editorial/hong-kong-ou-chine-dossiers.webp', 1200, 800)
RECORDS = ('editorial/incorporation-records.webp', 1080, 720)
FACTORY = ('editorial/atelier-production-chine.webp', 1200, 800)
STOCK = ('editorial/warehouse-stock.webp', 1080, 720)
SEALS = ('china/company-seals.webp', 1200, 1600)
TRIP_EN = ('editorial/china-visa-free-trip-before-company-photo-1.webp', 1600, 900)
TRIP_FR = ('editorial/voyage-chine-sans-visa-creer-societe-photo-1.webp', 1600, 900)
TAX = ('china/tax-service-center.webp', 1200, 1600)

HEAD = {
    'en': ('EXPLORE FURTHER', 'Your company in China<br>starts with the right questions.', 'All guides'),
    'fr': ('POUR ALLER PLUS LOIN', 'Votre société en Chine<br>commence par les bonnes questions.', 'Tous les guides'),
    'es': ('PARA SABER MÁS', 'Su empresa en China<br>empieza con las preguntas adecuadas.', 'Todas las guías'),
    'zh': ('延伸阅读', '在中国内地开公司，<br>从提出合适的问题开始。', '所有指南'),
}
# (link, photo, alt, label, title, text, button)
CARDS = {
    'en': [
        ('/articles/company-formation-china', LICENCE, 'A Chinese business licence, details blurred', 'FORMATION', 'How do you set up a company in China?', 'The complete guide for foreigners: structure, capital, licence, seals, tax and yearly duties.', 'Read the guide'),
        ('/articles/hong-kong-or-china-company', COMPARE, 'Two company files on a desk, with the Hong Kong and China flags', 'CHOICE', 'Hong Kong or China: which company do you need?', 'Compare customers, tax, invoices and set-up, with a five-question test.', 'Read the comparison'),
        ('/articles/china-company-registration-documents-licence-application', RECORDS, 'Two people reviewing company records together', 'DOCUMENTS', 'Which documents do you need to register?', 'Start with the city and the activity, then prepare the application behind the licence.', 'Read the article'),
        ('/articles/mainland-china-business-licence-fields-guide', SEALS, 'Company seals from a Chinese company', 'LICENCE', 'How do you read a Chinese business licence?', 'Registered name, credit code, business scope: what each field tells you.', 'Read the article'),
        ('/articles/china-visa-free-trip-before-company', TRIP_EN, 'Travellers in Guangzhou airport', 'TRIP', 'What can you do in China before you set up?', 'Visa-free entry until the end of 2028: what the trip allows, and when you need a visa.', 'Read the article'),
        ('/articles/china-visa-guide', VISA, 'Our team with a client at the visa application area in Guangzhou', 'VISA', 'Which visa do you need to work or live in China?', 'Business visa, work visa, residence permit and moving to China.', 'Read the guide'),
    ],
    'fr': [
        ('/articles/creer-societe-chine', LICENCE, 'Une licence commerciale chinoise, détails floutés', 'CRÉATION', 'Comment créer une société en Chine ?', 'Le guide complet pour les étrangers : structure, capital, licence, cachets, impôts et obligations de chaque année.', 'Lire le guide'),
        ('/articles/societe-hong-kong-ou-chine', COMPARE, 'Deux dossiers de société sur un bureau, avec les drapeaux de Hong Kong et de la Chine', 'CHOIX', 'Hong Kong ou Chine : quelle société vous faut-il ?', 'Comparez clients, impôts, factures et démarches, avec un test en cinq questions.', 'Lire le comparatif'),
        ('/articles/voyage-chine-sans-visa-creer-societe', TRIP_FR, 'Des voyageurs dans un aéroport de Guangzhou', 'VOYAGE', 'Que faire en Chine avant de créer votre société ?', 'Entrée sans visa jusqu’à fin 2028 : ce que le voyage permet, et quand il faut un visa.', 'Lire l’article'),
        ('/articles/visa-chine', VISA, 'Notre équipe avec un client à l’espace des demandes de visa, à Guangzhou', 'VISA', 'Quel visa pour travailler ou s’installer en Chine ?', 'Visa d’affaires, visa de travail et permis de séjour.', 'Lire le guide'),
        ('/fr/achat-chine-vente-europe', FACTORY, 'Un entrepreneur étranger et une responsable de production dans un atelier en Chine', 'ACHAT', 'Vous achetez en Chine pour vendre en Europe ?', 'Voyez comment travailler avec vos usines avec une société à Hong Kong.', 'Lire la page'),
        ('/articles/hong-kong-livraison-directe-chine-europe-source-benefices', STOCK, 'Des cartons rangés dans un entrepôt', 'LIVRAISON', 'Vos produits partent de Chine directement en Europe ?', 'Quand votre société à Hong Kong peut demander le 0 % d’impôt sur ce bénéfice.', 'Lire l’article'),
    ],
    'es': [
        ('/es/articles/empresa-hong-kong-o-china', COMPARE, 'Dos expedientes de empresa sobre un escritorio, con las banderas de Hong Kong y China', 'ELECCIÓN', '¿Hong Kong o China: qué empresa necesita?', 'Compare clientes, impuestos, facturas y trámites, con un test de cinco preguntas.', 'Leer la comparación'),
        ('/es/videos/luminos-your-base-in-asia', TAX, 'Centro de servicios fiscales en Guangzhou', 'VÍDEO', '¿Cómo le ayuda Luminos en Hong Kong y en China?', 'Nuestros servicios, explicados en un vídeo corto.', 'Ver el vídeo'),
        ('/es/china-visa', VISA, 'Nuestro equipo con un cliente en la zona de solicitudes de visado, en Guangzhou', 'VISADO', '¿Qué visado necesita para viajar o instalarse en China?', 'Negocios, turismo, familia o mudarse a China: le ayudamos a preparar la solicitud.', 'Ver los visados'),
    ],
    'zh': [
        ('/zh/articles/hong-kong-or-china-company', COMPARE, '办公桌上的两份公司文件，旁边是香港和中国的旗帜', '选择', '香港公司还是内地公司，您需要哪一种？', '从客户、税务、发票和注册流程逐项对比，附五个问题帮您判断。', '阅读对比'),
        ('/zh/videos/luminos-your-base-in-asia', TAX, '广州的办税服务厅', '视频', 'Luminos 如何在香港和内地协助您？', '一段短视频，了解我们的服务。', '观看视频'),
        ('/zh/china-visa', VISA, '我们的团队在广州陪同客户办理签证申请', '签证', '前往或定居中国需要哪种签证？', '商务、旅游、探亲或定居中国，我们协助您准备申请。', '查看签证服务'),
    ],
}

def section(lg):
    eyebrow, h2, more = HEAD[lg]
    cards = ''
    for i, (href, (src, w, h), alt, label, title, text, button) in enumerate(CARDS[lg], 1):
        size = f' width="{w}" height="{h}"'
        cards += (f'<a href="{href}" hreflang="{lg}"><img class="resource-image" src="/photos/{src}" alt="{H.escape(alt)}"{size} loading="lazy" decoding="async">'
                  f'<div class="resource-body"><span>0{i} / {label}</span><h3>{title}</h3><p>{text}</p><b>{button}</b></div></a>')
    blog = '/blog' if lg == 'en' else f'/{lg}/blog'
    return (f'<section class="section resources" id="resources"><div class="wrap"><div class="section-heading"><div><p class="eyebrow">{eyebrow}</p><h2>{h2}</h2></div>'
            f'<a href="{blog}" class="text-link" hreflang="{lg}">{more}</a></div><div class="resource-grid">{cards}</div></div></section>')

if __name__ == '__main__':
    for lg in CARDS:
        p = R / ('china.html' if lg == 'en' else f'{lg}/china.html')
        s = re.sub(r'<section class="section resources" id="resources">[\s\S]*?</section>\n', '', p.read_text())
        assert s.count('<section class="contact section"') == 1, p
        p.write_text(s.replace('<section class="contact section"', section(lg) + '\n<section class="contact section"'))
        print(p)
