"""Shorter home and Hong Kong pages (Dec 25 2026): the sections both pages share, in EN, FR, ES, ZH.
  reviews(lg)    all the Trustpilot reviews, small cards that keep scrolling (light-pages.js). No link to Trustpilot: the owner's rule
  who(lg, hk)    who we are, one fixed mosaic of office photos
  photo(lg)      Hong Kong page: "A base in Asia", just before the contact form
build_home.py imports reviews() and who(). Run this file to write them again in the 4 Hong Kong pages, between their
<!-- light:name --> marks, with the extra questions. Styles: light-pages.css."""
import html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
V = 1
ASSETS = f'<link rel="stylesheet" href="/light-pages.css?v={V}"><script defer src="/light-pages.js?v={V}"></script>'
LANGS = ('en', 'fr', 'es', 'zh')
def P(lg, path): return path if lg == 'en' else f'/{lg}{path}'

# Exact Trustpilot texts, read on Dec 25 2026: (name, language, dates, (title, text), translations)
SCORE, READ = {'en': '4.4', 'fr': '4,4', 'es': '4,4', 'zh': '4.4'}, {'en': '25 December 2026', 'fr': '25 décembre 2026', 'es': '25 de diciembre de 2026', 'zh': '2026年12月25日'}
REVIEWS = [
('Anthony Mickael Palaniaye', 'fr', (19, 9), ('Expérience fluide', 'Expérience fluide, sérieux et pro ! Je recommande 🔥'), {
 'en': ('Smooth experience', 'Smooth experience, serious and professional! I recommend them 🔥'),
 'es': ('Experiencia fluida', 'Experiencia fluida, serios y profesionales. ¡Los recomiendo! 🔥'),
 'zh': ('体验顺畅', '体验顺畅，认真又专业！推荐 🔥')}),
('R chal', 'fr', (16, 9), ('Prix compétitif et service rapide', 'Mon expérience a été plus que positive, Allen a été très réactif, compréhensif et très arrangeant. Il su m’expliquer comment on allait procéder pour avancer dans mes intérêts tout en assurant un suivi. Il est très honnête et de confiance, en plus il est toujours disponible et les prix sont plus que compétitifs ! je recommande à 1000 %.!!!'), {
 'en': ('Competitive price and fast service', 'My experience was more than positive. Allen was very responsive, understanding and very accommodating. He explained how we would proceed in my best interests, and followed up throughout. He is very honest and trustworthy, he is always available and the prices are more than competitive! I recommend them 1000%!!!'),
 'es': ('Precio competitivo y servicio rápido', 'Mi experiencia fue más que positiva. Allen fue muy ágil, comprensivo y muy flexible. Supo explicarme cómo íbamos a proceder en mi interés, con un seguimiento constante. Es muy honesto y de confianza, siempre está disponible y los precios son más que competitivos. ¡¡¡Lo recomiendo al 1000 %!!!'),
 'zh': ('价格有竞争力，服务迅速', '我的体验非常好。Allen 反应很快，善解人意，也很愿意配合。他向我说明了如何按照我的利益推进，并一直跟进。他非常诚实可靠，随时都能联系上，价格也很有竞争力！百分之一千推荐！！！')}),
('Clem', 'en', (31, 7), ('Good service', 'Good service, very happy to work with them, fast and honest team. Thank you'), {
 'es': ('Buen servicio', 'Buen servicio, muy contento de trabajar con ellos, un equipo rápido y honesto. Gracias'),
 'zh': ('服务很好', '服务很好，与他们合作很愉快，团队高效诚实。谢谢')}),
('Arif aslan', 'fr', (30, 7), ('Service au top', 'Service au top ! 🔥\n\nUne équipe toujours disponible, et une mention spéciale à Ayoub qui partage une quantité incroyable d’informations qu’il a acquises au fil de plusieurs années d’expérience.\n\nL’appel d’1h30, surtout pour une somme aussi accessible, est juste incroyable. Ça permet d’éviter énormément d’erreurs grâce aux conseils de quelqu’un qui a déjà parcouru le chemin que tu t’apprêtes à prendre.\n\nUn grand merci au frère pour tous les tips et le partage de son expérience. ✔️🤝'), {
 'en': ('Top service', 'Top service! 🔥\n\nA team that is always available, and a special mention to Ayoub, who shares an incredible amount of information gathered over several years of experience.\n\nThe 1h30 call, especially for such an affordable price, is just incredible. It saves you a huge number of mistakes, thanks to advice from someone who has already walked the path you are about to take.\n\nA big thank you to my brother for all the tips and for sharing his experience. ✔️🤝'),
 'es': ('Servicio excelente', '¡Servicio excelente! 🔥\n\nUn equipo siempre disponible, y una mención especial para Ayoub, que comparte una cantidad increíble de información adquirida en varios años de experiencia.\n\nLa llamada de 1 h 30, sobre todo por un precio tan accesible, es simplemente increíble. Permite evitar muchísimos errores gracias a los consejos de alguien que ya ha recorrido el camino que vas a tomar.\n\nMuchas gracias al hermano por todos los consejos y por compartir su experiencia. ✔️🤝'),
 'zh': ('一流的服务', '一流的服务！🔥\n\n团队随时都在，特别要提到 Ayoub，他分享了多年经验积累下来的大量信息。\n\n一个半小时的通话，尤其是价格这么实惠，真的太棒了。有一位已经走过这条路的人给您建议，可以避免很多错误。\n\n非常感谢这位兄弟的所有建议和经验分享。✔️🤝')}),
('Nexaglobal', 'fr', (24, 7), ('', 'J’ai créé ma société Hongkong avec luminos personnel super réactif j’ai reçu mes documents en 3 jours je ne pensez pas que ca allait etre aussi rapide merci beaucoup 🙏'), {
 'en': ('', 'I set up my Hong Kong company with Luminos. Super responsive staff, I received my documents in 3 days. I didn’t think it would be so fast, thank you very much 🙏'),
 'es': ('', 'Creé mi empresa en Hong Kong con Luminos. Personal muy ágil, recibí mis documentos en 3 días. No pensaba que fuera a ser tan rápido, muchas gracias 🙏'),
 'zh': ('', '我通过 Luminos 注册了香港公司，工作人员反应非常快，3 天就收到了文件。没想到会这么快，非常感谢 🙏')}),
('Mohamed El Maataoui', 'fr', (24, 7), ('Bonne expérience', 'Bonne expérience, service rapide et sans problème. Je recommande à tout mes amis.'), {
 'en': ('Good experience', 'Good experience, fast service with no problems. I recommend them to all my friends.'),
 'es': ('Buena experiencia', 'Buena experiencia, servicio rápido y sin problemas. Los recomiendo a todos mis amigos.'),
 'zh': ('体验很好', '体验很好，服务迅速，没有任何问题。我会推荐给所有朋友。')}),
('Zaid Yagoub', 'en', (21, 7), ('Vert good expérience', 'Vert good expérience, i recomande you !'), {
 'es': ('Muy buena experiencia', '¡Muy buena experiencia, los recomiendo!'),
 'zh': ('体验非常好', '体验非常好，推荐你们！')}),
('Berrajah', 'fr', (12, 7), ('Excellent experience', 'Excellent experience. Société ouverte en 5jours. Un suivi parfait.\n\nJe recommande à 100%'), {
 'en': ('Excellent experience', 'Excellent experience. Company opened in 5 days. Perfect follow-up.\n\nI recommend them 100%'),
 'es': ('Excelente experiencia', 'Excelente experiencia. Empresa abierta en 5 días. Un seguimiento perfecto.\n\nLos recomiendo al 100 %'),
 'zh': ('非常好的体验', '非常好的体验。公司 5 天就开好了，跟进非常完善。\n\n百分之百推荐')}),
('Mad Ness', 'fr', (12, 7), ('', 'J’ai créé ma société a distance tous c’est bien passé je recommande !'), {
 'en': ('', 'I set up my company remotely, everything went well, I recommend them!'),
 'es': ('', 'Creé mi empresa a distancia, todo salió bien, ¡los recomiendo!'),
 'zh': ('', '我远程注册了公司，一切顺利，推荐！')}),
('Dark Studio', 'fr', (24, 11), ('', 'J’ai recu ma société Hong kong en 3 jours merci je recommande'), {
 'en': ('', 'I received my Hong Kong company in 3 days, thank you, I recommend them'),
 'es': ('', 'Recibí mi empresa de Hong Kong en 3 días, gracias, los recomiendo'),
 'zh': ('', '3 天就拿到了我的香港公司，谢谢，推荐')}),
]
MONTH = {'en': {7: 'July', 9: 'Sept', 11: 'Nov'}, 'fr': {7: 'juil.', 9: 'sept.', 11: 'nov.'}, 'es': {7: 'jul.', 9: 'sept.', 11: 'nov.'}}
def date(lg, d, m): return f'2026年{m}月{d}日' if lg == 'zh' else f'{d} {MONTH[lg][m]} 2026'

T = {
'en': dict(
 r=('CLIENT FEEDBACK', 'Their business.<br>Their experience with Luminos.', 'out of 5', '{n} Trustpilot reviews, as of {d}', 'Client reviews', '5 stars out of 5', 'Read more', 'Close',
    'Reviews describe individual experiences; incorporation and banking timelines vary.'),
 translated={'fr': 'Translated from French'}, clem='Clem’s review on Trustpilot',
 apostille='<a class="benefit-guide" href="/articles/apostille-hong-kong-company-document-overseas" data-guide-en="/articles/apostille-hong-kong-company-document-overseas" data-guide-fr="/articles/apostille-document-societe-hong-kong-etranger">Using company documents overseas</a>',
 zoom='Open the Luminos office photo and Clem review in full size', zoom_alt='Three people at the Luminos office with Clem’s Trustpilot review: Good service, very happy to work with them, fast and honest team. Thank you.',
 eyebrow='WHO WE ARE',
 home=('One firm for<br>Hong Kong and China.', 'Luminos helps entrepreneurs set up their company in Hong Kong or in mainland China, wherever they live.',
       ['One team follows your project from the first message to the finished company', 'We prepare the paperwork, the business account application and the China visa', 'Your company kit, then the filings every year']),
 hk=('A team on the ground,<br>by your side.', 'In Hong Kong, Luminos prepares and files your application, then remains your contact once the company is set up.',
     ['The same person follows your file', 'You write to us directly on WhatsApp', 'We also prepare the business account application']),
 meet='Meet the team', talk='Talk to our team',
 more='<a class="benefit-guide" href="/articles/can-a-foreigner-set-up-a-company-in-hong-kong" data-guide-en="/articles/can-a-foreigner-set-up-a-company-in-hong-kong" data-guide-fr="/articles/etranger-creer-societe-hong-kong">Starting a company as a non-resident</a><a class="benefit-guide" href="/articles/where-hong-kong-registered-office-must-be" data-guide-en="/articles/where-hong-kong-registered-office-must-be" data-guide-fr="/articles/domiciliation-entreprise-hong-kong">How a Hong Kong registered address works</a>',
 alts=['A Luminos adviser in front of the wall of client photos, at the office', 'A Luminos adviser at his desk', 'A Luminos adviser opens a company kit', 'The Luminos team at the office', 'A Luminos adviser shows the company kit and stamps'],
 faces=['Ailoun from the Luminos team, wearing a white shirt', 'Lina from the Luminos team, wearing a green dress', 'A member of the Luminos team, wearing a white Luminos polo'],
 photo='A base in Asia.<br>Your business everywhere.'),
'fr': dict(
 r=('AVIS CLIENTS', 'Leur entreprise.<br>Leur expérience avec Luminos.', 'sur 5', '{n} avis Trustpilot, au {d}', 'Avis clients', '5 étoiles sur 5', 'Lire la suite', 'Fermer',
    'Ces avis décrivent des expériences individuelles. Les délais de création et d’ouverture de compte varient.'),
 translated={}, clem='Avis de Clem sur Trustpilot',
 apostille='<a class="benefit-guide" href="/articles/apostille-document-societe-hong-kong-etranger" data-guide-en="/articles/apostille-hong-kong-company-document-overseas" data-guide-fr="/articles/apostille-document-societe-hong-kong-etranger" hreflang="fr">Utiliser ses documents de société à l’étranger</a>',
 zoom='Agrandir la photo du bureau et l’avis de Clem', zoom_alt='Trois personnes au bureau Luminos et l’avis de Clem sur Trustpilot concernant la rapidité et la qualité du service',
 eyebrow='QUI SOMMES-NOUS',
 home=('Un seul cabinet pour<br>Hong Kong et la Chine.', 'Luminos aide les entrepreneurs à créer leur société à Hong Kong ou en Chine continentale, où qu’ils vivent.',
       ['Une même équipe suit votre projet, du premier message à la société créée', 'Nous préparons les documents, la demande de compte professionnel et le visa Chine', 'Votre coffret société, puis les déclarations chaque année']),
 hk=('Une équipe sur place,<br>à vos côtés.', 'À Hong Kong, Luminos prépare et dépose votre dossier, puis reste votre interlocuteur après la création.',
     ['Une même personne suit votre dossier', 'Vous nous écrivez directement sur WhatsApp', 'Nous préparons aussi la demande de compte professionnel']),
 meet='Rencontrer l’équipe', talk='Parler à notre équipe',
 more='<a class="benefit-guide" href="/fr/guides/creer-societe-a-distance" data-guide-en="/articles/can-a-foreigner-set-up-a-company-in-hong-kong" data-guide-fr="/fr/guides/creer-societe-a-distance" hreflang="fr">Créer sa société quand on vit à l’étranger</a><a class="benefit-guide" href="/articles/domiciliation-entreprise-hong-kong" data-guide-en="/articles/where-hong-kong-registered-office-must-be" data-guide-fr="/articles/domiciliation-entreprise-hong-kong" hreflang="fr">Comprendre le rôle du siège social à Hong Kong</a>',
 alts=['Une conseillère Luminos devant le mur de photos des clients, au bureau', 'Un conseiller Luminos à son bureau', 'Une conseillère Luminos ouvre le coffret d’une société', 'L’équipe Luminos au bureau', 'Un conseiller Luminos présente le coffret et les tampons'],
 faces=['Ailoun, de l’équipe Luminos, en chemise blanche', 'Lina, de l’équipe Luminos, en robe verte', 'Un membre de l’équipe en polo blanc Luminos'],
 photo='Une base en Asie.<br>Votre entreprise partout.'),
'es': dict(
 r=('OPINIONES DE CLIENTES', 'Su empresa.<br>Su experiencia con Luminos.', 'de 5', '{n} opiniones en Trustpilot, al {d}', 'Opiniones de clientes', '5 estrellas de 5', 'Leer más', 'Cerrar',
    'Las opiniones reflejan experiencias individuales. Los plazos de constitución y apertura de cuenta varían.'),
 translated={'fr': 'Traducido del francés', 'en': 'Traducido del inglés'}, clem='Opinión de Clem en Trustpilot',
 apostille='<a class="benefit-guide" href="/es/how-it-works#dossier" data-guide-en="/articles/apostille-hong-kong-company-document-overseas" data-guide-fr="/articles/apostille-document-societe-hong-kong-etranger" hreflang="es">Ver los documentos de registro</a>',
 zoom='Ampliar la foto de la oficina y la reseña de Clem', zoom_alt='Tres personas en la oficina de Luminos junto a la reseña de Clem en Trustpilot sobre la rapidez y la calidad del servicio',
 eyebrow='QUIÉNES SOMOS',
 home=('Una sola firma para<br>Hong Kong y China.', 'Luminos ayuda a los emprendedores a crear su empresa en Hong Kong o en China continental, vivan donde vivan.',
       ['Un mismo equipo sigue su proyecto, desde el primer mensaje hasta la empresa creada', 'Preparamos los documentos, la solicitud de cuenta empresarial y el visado para China', 'Su kit de empresa y, después, las declaraciones de cada año']),
 hk=('Un equipo sobre el terreno,<br>a su lado.', 'En Hong Kong, Luminos prepara y presenta su solicitud, y sigue siendo su contacto una vez creada la empresa.',
     ['La misma persona sigue su expediente', 'Nos escribe directamente por WhatsApp', 'También preparamos la solicitud de cuenta de empresa']),
 meet='Conocer al equipo', talk='Hablar con nuestro equipo',
 more='<a class="benefit-guide" href="/es/guides/crear-empresa-sin-viajar" data-guide-en="/articles/can-a-foreigner-set-up-a-company-in-hong-kong" data-guide-fr="/articles/etranger-creer-societe-hong-kong" hreflang="es">Cómo constituir la empresa a distancia</a><a class="benefit-guide" href="/es/pricing" data-guide-en="/articles/where-hong-kong-registered-office-must-be" data-guide-fr="/articles/domiciliation-entreprise-hong-kong" hreflang="es">Ver el domicilio social y lo que incluye el plan</a>',
 alts=['Una asesora de Luminos ante la pared con fotos de clientes, en la oficina', 'Un asesor de Luminos en su mesa', 'Una asesora de Luminos abre la carpeta de una empresa', 'El equipo de Luminos en la oficina', 'Un asesor de Luminos muestra la carpeta y los sellos'],
 faces=['Ailoun, del equipo de Luminos, con camisa blanca', 'Lina, del equipo de Luminos, con vestido verde', 'Un miembro del equipo con un polo blanco de Luminos'],
 photo='Una base en Asia.<br>Su empresa en todas partes.'),
'zh': dict(
 r=('客户评价', '他们的企业。<br>他们与 Luminos 的经历。', '/ 5', '{n} 条 Trustpilot 评价，截至{d}', '客户评价', '5 星，满分 5 星', '阅读全文', '关闭',
    '评价仅反映个人经历，注册和开户所需时间各异。'),
 translated={'fr': '译自法语', 'en': '译自英语'}, clem='Clem 在 Trustpilot 的评价',
 apostille='<a class="benefit-guide" href="/zh/how-it-works#dossier" data-guide-en="/articles/apostille-hong-kong-company-document-overseas" data-guide-fr="/articles/apostille-document-societe-hong-kong-etranger" hreflang="zh">查看公司注册文件</a>',
 zoom='放大办公室照片及 Clem 的评价', zoom_alt='三人在 Luminos 办公室，以及 Clem 在 Trustpilot 对服务速度与质量的评价',
 eyebrow='关于我们',
 home=('一家事务所，<br>兼顾香港与内地。', '无论您身在何处，Luminos 都能协助您在香港或中国内地注册公司。',
       ['从第一次沟通到公司成立，由同一团队跟进', '我们准备文件、商业账户申请资料和中国签证', '交付公司套装，并办理每年的申报']),
 hk=('当地团队，<br>与您同行。', 'Luminos 在香港为您准备并递交申请，公司成立后仍是您的联系人。',
     ['由同一位专人跟进您的申请', '您可以直接通过 WhatsApp 联系我们', '我们也协助准备商业账户申请']),
 meet='认识我们的团队', talk='联系我们的团队',
 more='<a class="benefit-guide" href="/zh/guides/set-up-a-company-remotely" data-guide-en="/articles/can-a-foreigner-set-up-a-company-in-hong-kong" data-guide-fr="/articles/etranger-creer-societe-hong-kong" hreflang="zh">了解如何远程注册香港公司</a><a class="benefit-guide" href="/zh/pricing" data-guide-en="/articles/where-hong-kong-registered-office-must-be" data-guide-fr="/articles/domiciliation-entreprise-hong-kong" hreflang="zh">查看注册地址及方案内容</a>',
 alts=['Luminos 顾问在办公室的客户照片墙前', 'Luminos 顾问在办公桌前', 'Luminos 顾问打开公司套装', 'Luminos 团队在办公室', 'Luminos 顾问展示公司套装和印章'],
 faces=['身穿白衬衫的 Luminos 团队成员 Ailoun', '身穿绿裙的 Luminos 团队成员 Lina', '身穿 Luminos 白色 Polo 衫的团队成员'],
 photo='立足亚洲，<br>业务遍及全球。'),
}

# Questions of the home, between "What does Luminos do?" and "How do I contact Luminos?" (build_home.py). The Hong Kong page takes HK_ONLY.
ALL = {'en': 'See all the questions', 'fr': 'Voir toutes les questions', 'es': 'Ver todas las preguntas', 'zh': '查看全部问题'}  # on a phone, the list starts short (light-pages.js)
GUARANTEE, FOLLOW, YEARLY = 'guarantee', 'follow', 'yearly'
HK_ONLY = (GUARANTEE, FOLLOW, YEARLY)
FAQ = {
'en': [
 ('where', 'Should I choose Hong Kong or China?', 'Start with your customers. A Hong Kong company suits freelancers and almost any business that works internationally. A mainland China company makes sense if you sell to customers in China or hire a team there. Some projects need both, and we tell you which one fits yours.'),
 ('time', 'How long does it take?', 'In Hong Kong, your company is set up in 3 to 5 days once we have all your documents. Opening a business account is a separate step, and its timing depends on the institution. For mainland China, we give you a timeline with your quote.'),
 ('docs', 'Which documents do I need?', 'For a Hong Kong company: your passport, a selfie, a recent proof of address, three ideas for the company name and a description of your business. We check everything before filing. For China and visas, the list depends on your project.'),
 (GUARANTEE, 'What if my company is not set up?', 'We refund 100% of what you paid, official fees included, for a company in Hong Kong or in mainland China. The guarantee does not cover visas, the opening of a bank account or the time it takes.'),
 ('bank', 'Can I open a business account and accept card payments?', 'You can apply in your company’s name with a bank or a solution such as Airwallex, Wise, PayPal or Stripe. We help you prepare the application. Each institution makes its own decision, based on your business and your documents.'),
 ('tax', 'How much tax does a Hong Kong company pay?', 'If your customers and your business are outside Hong Kong, your profits can be taxed at 0% there, under the offshore regime. You claim it, and the Hong Kong tax office must accept it: it is not automatic. For business done in Hong Kong, the rate is 8.25% on the first 2 million Hong Kong dollars of profit, then 16.5%. The country where you live keeps its own rules.'),
 ('books', 'Do you handle the accounting?', 'Yes, as an option for your Hong Kong company: USD 99 per month for up to 30 entries a month, and you can cancel at any time. The audit and the tax return are quoted separately.'),
 (YEARLY, 'What do I have to do each year?', 'A Hong Kong company files its annual return, keeps its business registration up to date, has its accounts audited and sends its tax return. We remind you of the dates and can take care of these filings.'),
 (FOLLOW, 'How do I follow my file?', 'In your client area: you see each step and find your documents there. For any question, you write to your contact on WhatsApp.')],
'fr': [
 ('where', 'Hong Kong ou la Chine : que choisir ?', 'Partez de vos clients. Une société à Hong Kong convient aux indépendants et à presque toutes les activités tournées vers l’international. Une société en Chine continentale a du sens si vous vendez à des clients en Chine ou si vous y embauchez une équipe. Certains projets ont besoin des deux, et nous vous disons ce qui correspond au vôtre.'),
 ('time', 'Combien de temps faut-il ?', 'À Hong Kong, votre société est créée en 3 à 5 jours une fois tous vos documents reçus. L’ouverture du compte professionnel est une étape à part, et son délai dépend de l’établissement. Pour la Chine continentale, nous vous donnons un délai avec votre devis.'),
 ('docs', 'Quels documents faut-il ?', 'Pour une société à Hong Kong : votre passeport, un selfie, un justificatif de domicile récent, trois idées de nom et une description de votre activité. Nous vérifions tout avant le dépôt. Pour la Chine et les visas, la liste dépend de votre projet.'),
 (GUARANTEE, 'Et si ma société n’est pas créée ?', 'Nous vous remboursons 100 % de ce que vous avez payé, frais officiels compris, pour une société à Hong Kong ou en Chine continentale. La garantie ne couvre pas les visas, l’ouverture d’un compte bancaire ni les délais.'),
 ('bank', 'Puis-je avoir un compte professionnel et encaisser par carte ?', 'Vous pouvez faire une demande au nom de votre société auprès d’une banque ou d’une solution comme Airwallex, Wise, PayPal ou Stripe. Nous vous aidons à préparer le dossier. Chaque établissement décide lui-même, selon votre activité et vos documents.'),
 ('tax', 'Combien d’impôts paie une société à Hong Kong ?', 'Si vos clients et votre activité sont hors de Hong Kong, vos bénéfices peuvent y être imposés à 0 %, avec le régime offshore. Vous en faites la demande et l’administration fiscale de Hong Kong doit l’accepter : ce n’est pas automatique. Pour une activité faite à Hong Kong, le taux est de 8,25 % sur les 2 premiers millions de dollars de Hong Kong de bénéfices, puis de 16,5 %. Le pays où vous vivez garde ses propres règles.'),
 ('books', 'Vous occupez-vous de la comptabilité ?', 'Oui, en option pour votre société à Hong Kong : 99 USD par mois jusqu’à 30 écritures par mois, et vous arrêtez quand vous voulez. L’audit et la déclaration fiscale font l’objet d’un devis.'),
 (YEARLY, 'Que faut-il faire chaque année ?', 'Une société à Hong Kong dépose sa déclaration annuelle, garde son enregistrement commercial à jour, fait auditer ses comptes et envoie sa déclaration fiscale. Nous vous rappelons les dates et pouvons nous charger de ces démarches.'),
 (FOLLOW, 'Comment suivre mon dossier ?', 'Dans votre espace client : vous y voyez chaque étape et vous y retrouvez vos documents. Pour une question, vous écrivez à votre interlocuteur sur WhatsApp.')],
'es': [
 ('where', '¿Hong Kong o China: qué elegir?', 'Empiece por sus clientes. Una empresa en Hong Kong conviene a los autónomos y a casi cualquier actividad internacional. Una empresa en China continental tiene sentido si vende a clientes en China o contrata un equipo allí. Algunos proyectos necesitan las dos, y le decimos cuál se adapta al suyo.'),
 ('time', '¿Cuánto tiempo se tarda?', 'En Hong Kong, su empresa se crea en 3 a 5 días una vez recibidos todos sus documentos. La apertura de la cuenta de empresa es un paso aparte y su plazo depende de la entidad. Para China continental, le damos un plazo con el presupuesto.'),
 ('docs', '¿Qué documentos necesito?', 'Para una empresa en Hong Kong: su pasaporte, un selfi, un justificante de domicilio reciente, tres ideas de nombre y una descripción de su actividad. Lo revisamos todo antes de presentarlo. Para China y los visados, la lista depende de su proyecto.'),
 (GUARANTEE, '¿Y si mi empresa no se crea?', 'Le devolvemos el 100 % de lo que ha pagado, tasas oficiales incluidas, para una empresa en Hong Kong o en China continental. La garantía no cubre los visados, la apertura de una cuenta bancaria ni los plazos.'),
 ('bank', '¿Puedo tener una cuenta de empresa y cobrar con tarjeta?', 'Puede solicitarla a nombre de su empresa en un banco o en una solución como Airwallex, Wise, PayPal o Stripe. Le ayudamos a preparar la solicitud. Cada entidad decide por su cuenta, según su actividad y sus documentos.'),
 ('tax', '¿Cuántos impuestos paga una empresa en Hong Kong?', 'Si sus clientes y su actividad están fuera de Hong Kong, sus beneficios pueden tributar allí al 0 %, con el régimen offshore. Usted lo solicita y la administración fiscal de Hong Kong debe aceptarlo: no es automático. Para la actividad realizada en Hong Kong, el tipo es del 8,25 % sobre los primeros 2 millones de dólares de Hong Kong de beneficios y del 16,5 % después. El país donde vive mantiene sus propias reglas.'),
 ('books', '¿Se ocupan de la contabilidad?', 'Sí, como opción para su empresa en Hong Kong: 99 USD al mes hasta 30 movimientos mensuales, y puede cancelar cuando quiera. La auditoría y la declaración fiscal se presupuestan aparte.'),
 (YEARLY, '¿Qué hay que hacer cada año?', 'Una empresa de Hong Kong presenta su declaración anual, mantiene al día su registro comercial, hace auditar sus cuentas y envía su declaración fiscal. Le recordamos las fechas y podemos encargarnos de estos trámites.'),
 (FOLLOW, '¿Cómo sigo mi expediente?', 'En su área de cliente: allí ve cada paso y encuentra sus documentos. Si tiene una pregunta, escribe a su contacto por WhatsApp.')],
'zh': [
 ('where', '该选香港还是内地？', '先看您的客户在哪里。香港公司适合自由职业者和几乎所有面向国际的业务。如果您在内地销售或招聘团队，内地公司更合适。有些项目两家都需要，我们会告诉您哪种适合您。'),
 ('time', '需要多长时间？', '在香港，收齐全部文件后 3 至 5 天即可成立公司。开立商业账户是另一个步骤，时间由相关机构决定。内地公司的时间会随报价一并告知。'),
 ('docs', '需要哪些文件？', '香港公司需要：护照、一张自拍照、近期住址证明、三个备选公司名称以及业务说明。递交前我们会全部核对。内地公司和签证所需文件视项目而定。'),
 (GUARANTEE, '如果公司没有成立怎么办？', '我们会退还您支付的 100% 款项，包括政府费用，香港公司和内地公司均适用。该保障不包括签证、银行开户和办理时间。'),
 ('bank', '可以开立商业账户并接受银行卡付款吗？', '您可以用公司名义向银行或 Airwallex、Wise、PayPal、Stripe 等机构申请。我们协助您准备申请材料。每家机构会根据您的业务和文件自行决定。'),
 ('tax', '香港公司要交多少税？', '如果您的客户和业务都在香港以外，利润可按离岸制度在香港享受 0% 税率。这需要提出申请并获得香港税务局接纳，并非自动适用。在香港开展的业务，首 200 万港元利润税率为 8.25%，其后为 16.5%。您居住的国家仍适用其自身规定。'),
 ('books', '你们提供会计服务吗？', '提供，这是香港公司的可选服务：每月 99 美元，每月最多 30 笔，可随时取消。审计和报税另行报价。'),
 (YEARLY, '每年需要做什么？', '香港公司每年需提交周年申报表、保持商业登记有效、完成账目审计并提交报税表。我们会提醒您相关日期，也可以代为办理。'),
 (FOLLOW, '如何跟进我的申请？', '在客户中心，您可以查看每个步骤并找到您的文件。如有疑问，可通过 WhatsApp 联系您的专属联系人。')],
}
# French: no line starts with ? : ! or %
def tied(lg, text): return re.sub(r' (?=[?:!%])', '\u00a0', text) if lg == 'fr' else text

def home_faq(lg, base):
    """base = the four questions of build_home.py: what we do, travel, price, contact."""
    q = {k: (a, b) for k, a, b in FAQ[lg]}
    items = [base[0], q['where'], base[1], q['docs'], q['time'], base[2], q[GUARANTEE], q['bank'], q['tax'], q['books'], q[YEARLY], q[FOLLOW], base[3]]
    return [(tied(lg, a), tied(lg, b)) for a, b in items]

def reviews(lg):
    t = T[lg]; eyebrow, h2, out, count, group, stars, more, close, note = t['r']; e = html.escape; cards = ''
    for name, source, day, original, translations in REVIEWS:
        title, text = translations.get(lg, original)
        shown = lg if lg in translations else source
        long = len(text) > (75 if lg == 'zh' else 170)
        body = ''.join(f'<p>{re.sub(" ([!?])", chr(160) + r"\1", e(x)) if shown == "fr" else e(x)}</p>' for x in text.split('\n\n'))
        origin = f' · {t["translated"][source]}' if lg in translations else ''
        initials = ''.join(w[0] for w in name.split()[:2]).upper()
        cards += (f'<li class="avis-card{" long" if long else ""}"><div class="avis-top"><i aria-hidden="true">{initials}</i><div><strong>{e(name)}</strong><span>{date(lg, *day)}{origin}</span></div></div>'
                  f'<span class="avis-stars" role="img" aria-label="{stars}"></span><blockquote lang="{"zh-Hans" if shown == "zh" else shown}">{f"<h3>{e(title)}</h3>" if title else ""}{body}</blockquote>'
                  + (f'<button type="button" class="avis-more" aria-haspopup="dialog">{more}</button>' if long else '') + '</li>')
    score = f'<p class="avis-score"><b>{SCORE[lg]}</b> {out} <span>{count.format(n=len(REVIEWS), d=READ[lg])}</span></p>'
    photo = (f'<figure class="office-feedback-photo"><a href="/photos/luminos-office-clem-review.webp" target="_blank" rel="noopener" aria-label="{t["zoom"]}"><img src="/photos/luminos-office-clem-review.webp" alt="{t["zoom_alt"]}" width="1122" height="1402" loading="lazy" decoding="async"></a>'
             f'<figcaption>{t["clem"]}</figcaption></figure>')
    return (f'<section class="section reviews lite-avis" id="testimonials"><div class="wrap"><div class="avis-layout"><div class="avis-main"><p class="eyebrow">{eyebrow}</p><h2>{h2}</h2>{score}'
            f'<div class="avis" data-avis role="group" aria-label="{group}"><ul class="avis-row">{cards}</ul><dialog class="avis-full"><form method="dialog"><button aria-label="{close}">×</button></form><div></div></dialog></div></div>{photo}</div>'
            f'<p class="pricing-note">{note} {t["apostille"]}</p></div></section>')

OFFICE = [('luminos-bureaux-retouche.jpeg', 946, 1663), ('ailoun-office-portrait-polished.webp', 943, 1667), ('accompagnement.jpeg', 869, 1536), ('equipe-au-bureau.webp', 1122, 752), ('coffret-retouche.jpeg', 946, 1663)]
def who(lg, hk=False):
    t = T[lg]; h2, lead, points = t['hk' if hk else 'home']
    # the last photo is already on the Hong Kong page, above the contact form
    shots = ''.join(f'<img class="mo{i}" src="/photos/{f}" alt="{a}" width="{w}" height="{h}" loading="lazy" decoding="async">' for i, ((f, w, h), a) in enumerate(zip(OFFICE, t['alts'])) if not (hk and i == 4))
    faces = ''.join(f'<img src="/photos/team-{f}.webp" alt="{a}" width="334" height="750" loading="lazy" decoding="async">' for f, a in zip(('ailoun', 'lina', 'support'), t['faces']))
    return (f'<section class="section team our-team lite-who" id="people" aria-labelledby="our-team-heading"><span id="about-us"></span><div class="wrap who-grid"><div class="who-head"><p class="eyebrow">{t["eyebrow"]}</p><h2 id="our-team-heading">{h2}</h2><p class="body-large">{lead}</p></div>'
            f'<div class="who-mosaic{" who-four" if hk else ""}">{shots}</div><div class="who-foot"><div class="who-act"><div class="who-faces">{faces}</div><a class="button" href="{P(lg, "/our-team")}">{t["meet"]}</a><a href="https://wa.me/85266455426" class="text-link">{t["talk"]}</a></div>'
            f'<div class="team-points">{"".join(f"<span>{x}</span>" for x in points)}</div><div class="lite-more">{t["more"]}</div></div></div></section>')

def photo(lg):
    t = T[lg]
    return (f'<section class="section lite-photo"><div class="wrap"><figure><img src="/photos/coffret-retouche.jpeg" alt="{t["alts"][4]}" width="946" height="1663" loading="lazy" decoding="async"><figcaption>{t["photo"]}</figcaption></figure></div></section>')

def questions(lg): return ''.join(f'<details><summary>{tied(lg, q)}</summary><p>{tied(lg, a)}</p></details>' for k, q, a in FAQ[lg] if k in HK_ONLY)

def put(page, name, block):
    page, n = re.subn(rf'(<!-- light:{name} -->).*?(<!-- /light:{name} -->)', lambda m: m[1] + block + m[2], page, flags=re.S)
    assert n == 1, (name, n); return page

def structured(page, lg):
    """The English page describes its questions to search engines: the same three join them."""
    def add(m):
        data = json.loads(m[1]); items = [i for i in data.get('@graph', [data]) if i.get('@type') == 'FAQPage']
        if not items: return m[0]
        known = {q['name'] for q in items[0]['mainEntity']}
        items[0]['mainEntity'] += [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for k, q, a in FAQ[lg] if k in HK_ONLY and q not in known]
        return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '</script>'
    return re.sub(r'<script type="application/ld\+json">(.*?)</script>', add, page, flags=re.S)

def main():
    for lg in LANGS:
        path = ROOT / (P(lg, '/hong-kong').lstrip('/') + '.html'); page = path.read_text(encoding='utf-8')
        for name, block in (('reviews', reviews(lg)), ('who', who(lg, True)), ('questions', questions(lg)), ('photo', photo(lg))): page = put(page, name, block)
        page = re.sub(r'<link rel="stylesheet" href="/light-pages\.css[^>]*><script defer src="/light-pages\.js[^>]*></script>', '', page).replace('</head>', ASSETS + '</head>', 1)
        path.write_text(structured(page, lg), encoding='utf-8')

if __name__ == '__main__': main()
