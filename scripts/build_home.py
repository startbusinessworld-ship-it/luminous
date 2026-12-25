"""Build the new Luminos hub homepage (/, /fr, /es, /zh) from the Hong Kong landing copies.
Reads hong-kong.html and {lang}/hong-kong.html (the former homepages) and reuses their head,
header, team, reviews, contact and footer blocks, with new hub sections in between."""
import sys
import re, json, html as H
import link_arrows
import hero_news
import build_guarantee
from pathlib import Path
R = Path(__file__).resolve().parents[1]; HOST = 'https://www.luminoscorp.com'
SRC = {'en': 'hong-kong.html', 'fr': 'fr/hong-kong.html', 'es': 'es/hong-kong.html', 'zh': 'zh/hong-kong.html'}
OUT = {'en': 'index.html', 'fr': 'fr.html', 'es': 'es.html', 'zh': 'zh.html'}
HOME = {'en': '/', 'fr': '/fr', 'es': '/es', 'zh': '/zh'}
sys.path.insert(0, str(Path(__file__).resolve().parent))
from compare_copy import COMPARE, CUES, ROW_KEYS
from process_copy import FLOW

# the word of the floating button, also under the title on an upright phone (scroll-scenes.css)
SKIP = {'en': 'Skip', 'fr': 'Passer', 'es': 'Saltar', 'zh': '跳过'}
START = {'en': 'Start now', 'fr': 'Commencer', 'es': 'Empezar', 'zh': '立即开始'}

def P(lg, path):  # localized page path
    return path if lg == 'en' else f'/{lg}{path}'

C = {
'en': dict(
 title='Luminos | Company formation in Hong Kong and China, China visas',
 desc='Luminos helps you set up a company in Hong Kong or mainland China and prepare your China visa, with a dedicated contact at every step.',
 nav=['Hong Kong', 'China', 'China visas', 'Business accounts', 'Our team', 'Guides'], cta='Set up my company',
 eyebrow='HONG KONG · CHINA · VISAS', h1a='Set up your company', h1b='in Hong Kong or mainland China.',
 lead='Luminos sets up and manages your company in Hong Kong or mainland China, and prepares your China visa. One dedicated contact, from your first question to your documents.',
 see='Enter the site', assure='✓ A dedicated contact at every step',
 card_small='YOUR BASE IN ASIA', card='Hong Kong. Mainland China.<br>China visas.', alt='Ailoun presenting the Luminos company kit and stamps at the office',
 s_h2='Three ways to do<br>business in Asia.',
 services=[
  ('hk', 'Company in Hong Kong', 'Your customers are outside China.', 'Discover Hong Kong',
   'Set up a company in Hong Kong', 'Set up your company remotely. Luminos registers it, provides a registered address and company secretary, and helps you apply for a business account.'),
  ('cn', 'Company in China', 'Your customers are in China.', 'Discover China',
   'Set up a company in mainland China', 'Sell locally, build a team or manage local payments with a company registered in mainland China.'),
  ('visa', 'China visa', 'You want to visit or move there.', 'Discover visas',
   'Prepare your China visa', 'Visiting suppliers, a trade fair, family, travelling or moving to China? We help you identify the formalities and the documents to prepare.'),
 ],
 p_eyebrow='HOW IT WORKS', p_h2='You pay online. We do the rest.', p_p='For Hong Kong, everything happens online, in 3 to 5 days. For China and visas, we start with a quote.',
 steps=[('Tell us about your project', 'Answer a few questions about your project, choose your plan and pay online by card. No appointment needed.'),
        ('Add your documents', 'It all happens in your client area: three name ideas for your company, your activity, a photo of your passport, a selfie and a proof of address.'),
        ('We handle your file', 'One dedicated person checks your documents, prepares the paperwork and files it with the Hong Kong registry. Allow 3 to 5 days.'),
        ('Follow your file online', 'Its progress is shown in your client area. A question? Write to us on WhatsApp: the person in charge of your file answers and tells you where it stands.'),
        ('Collect everything in your client area', 'Download your certificate of incorporation, your articles and your business registration. Then follow your accounting in the same place.')],
 f_eyebrow='YOUR QUESTIONS, ANSWERED', f_h2='Before you get started.',
 faq=[('What does Luminos do?', 'Luminos sets up companies in Hong Kong and in mainland China, and helps you prepare your China visa application.'),
      ('Do I need to travel to set up my company?', 'For a Hong Kong company, no: you sign remotely. For mainland China, the requirements depend on your project, and we tell you what applies to you.'),
      ('How much does it cost?', 'Hong Kong company formation has fixed plans, shown on the pricing page. Company formation in mainland China and visa support are quoted for each project.'),
      ('How do I contact Luminos?', 'Write to us on WhatsApp at +852 6645 5426 or use the form below. Your enquiry opens in WhatsApp so you can review it before sending.')],
 options=['Set up a company in Hong Kong', 'Set up a company in China', 'Get a China visa', 'Open a business account', 'Ask a question'],
 ch_title='What would you like to do?', ch_note='On profits, if your company meets the offshore conditions.', ch=['Set up a company in Hong Kong <span class="chooser-tax">(0% tax*)</span>', 'Set up a company in mainland China', 'Prepare a China visa'],
 ch_sub=['Plans, steps and video guide', 'Tailored quote', 'Business, tourism, family or moving to China'], close='Close', pricing='Pricing',
 foot=['Hong Kong', 'China', 'China visas'], bottom='Company formation · China visas',
),
'fr': dict(
 title='Luminos | Créer sa société à Hong Kong ou en Chine, visas Chine',
 desc='Luminos crée votre société à Hong Kong ou en Chine continentale et vous aide à préparer votre visa pour la Chine, avec un interlocuteur dédié à chaque étape.',
 nav=['Hong Kong', 'Chine', 'Visas Chine', 'Comptes bancaires', 'Notre équipe', 'Guides'], cta='Créer ma société',
 eyebrow='HONG KONG · CHINE · VISAS', h1a='Créez votre entreprise', h1b='à Hong Kong ou en Chine continentale.',
 lead='Luminos crée et gère votre société à Hong Kong ou en Chine continentale, et prépare votre visa pour la Chine. Un interlocuteur dédié, de votre première question à vos documents.',
 see='Accéder au site', assure='✓ Un interlocuteur dédié à chaque étape',
 card_small='VOTRE BASE EN ASIE', card='Hong Kong. Chine continentale.<br>Visas Chine.', alt='Ailoun présente le coffret société et les tampons Luminos au bureau',
 s_h2='Trois façons de faire<br>des affaires en Asie.',
 services=[
  ('hk', 'Société à Hong Kong', 'Vos clients sont hors de Chine.', 'Découvrir Hong Kong',
   'Créer une société à Hong Kong', 'Créez votre société à distance. Luminos l’immatricule, fournit l’adresse du siège et le secrétaire de société, et vous aide à demander un compte professionnel.'),
  ('cn', 'Société en Chine', 'Vos clients sont en Chine.', 'Découvrir la Chine',
   'Créer une société en Chine continentale', 'Vendre sur place, recruter une équipe ou gérer des paiements locaux avec une société immatriculée en Chine continentale.'),
  ('visa', 'Visa pour la Chine', 'Vous voulez y aller ou vous y installer.', 'Découvrir les visas',
   'Préparer votre visa pour la Chine', 'Visite de fournisseurs, salon, famille, voyage ou installation en Chine ? Nous vous aidons à identifier les formalités et les documents à préparer.'),
 ],
 p_eyebrow='COMMENT ÇA MARCHE', p_h2='Vous payez en ligne. On s’occupe du reste.', p_p='Pour Hong Kong, tout se passe en ligne, en 3 à 5 jours. Pour la Chine et les visas, on commence par un devis.',
 steps=[('Parlez-nous de votre projet', 'Répondez à quelques questions sur votre projet, choisissez votre formule et payez en ligne, par carte. Pas besoin de rendez-vous.'),
        ('Déposez vos documents', 'Tout se passe dans votre espace client : trois idées de nom pour votre société, votre activité, une photo de votre passeport, un selfie et un justificatif de domicile.'),
        ('On traite votre dossier', 'Une personne dédiée vérifie vos documents, prépare les formalités et les dépose au registre de Hong Kong. Comptez 3 à 5 jours.'),
        ('Suivez votre dossier en ligne', 'L’avancée s’affiche dans votre espace client. Une question ? Écrivez-nous sur WhatsApp : la personne qui s’occupe de votre dossier vous répond et vous dit où ça en est.'),
        ('Récupérez tout dans votre espace client', 'Téléchargez votre certificat d’immatriculation, vos statuts et votre enregistrement commercial. Ensuite, suivez votre comptabilité au même endroit.')],
 f_eyebrow='VOS QUESTIONS, NOS RÉPONSES', f_h2='Avant de commencer.',
 faq=[('Que fait Luminos ?', 'Luminos crée des sociétés à Hong Kong et en Chine continentale, et vous aide à préparer votre demande de visa pour la Chine.'),
      ('Dois-je me déplacer pour créer ma société ?', 'Pour une société à Hong Kong, non : vous signez à distance. Pour la Chine continentale, cela dépend de votre projet et nous vous disons ce qui s’applique à vous.'),
      ('Combien ça coûte ?', 'La création de société à Hong Kong a des formules à prix fixe, présentées sur la page des tarifs. La création de société en Chine continentale et l’aide aux visas font l’objet d’un devis pour chaque projet.'),
      ('Comment contacter Luminos ?', 'Écrivez-nous sur WhatsApp au +852 6645 5426 ou utilisez le formulaire ci-dessous. Votre demande s’ouvre dans WhatsApp pour que vous puissiez la relire avant l’envoi.')],
 options=['Créer une société à Hong Kong', 'Créer une société en Chine', 'Obtenir un visa pour la Chine', 'Ouvrir un compte professionnel', 'Poser une question'],
 ch_title='Que souhaitez-vous faire ?', ch_note='Sur les bénéfices, si votre société remplit les conditions offshore.', ch=['Créer une société à Hong Kong <span class="chooser-tax">(0\xa0% de taxe*)</span>', 'Créer une société en Chine continentale', 'Préparer un visa pour la Chine'],
 ch_sub=['Formules, étapes et guide vidéo', 'Devis sur mesure', 'Affaires, tourisme, famille ou installation en Chine'], close='Fermer', pricing='Tarifs',
 foot=['Hong Kong', 'Chine', 'Visas Chine'], bottom='Création de société · Visas Chine',
),
'es': dict(
 title='Luminos | Crear una empresa en Hong Kong o China, visados para China',
 desc='Luminos constituye su empresa en Hong Kong o en China continental y le ayuda a preparar su visado para China, con un contacto dedicado en cada etapa.',
 nav=['Hong Kong', 'China', 'Visados China', 'Cuentas de empresa', 'Nuestro equipo', 'Guías'], cta='Crear mi empresa',
 eyebrow='HONG KONG · CHINA · VISADOS', h1a='Cree su empresa', h1b='en Hong Kong o en China continental.',
 lead='Luminos constituye y gestiona su empresa en Hong Kong o en China continental, y prepara su visado para China. Un contacto dedicado, desde su primera pregunta hasta sus documentos.',
 see='Entrar al sitio', assure='✓ Un contacto dedicado en cada etapa',
 card_small='SU BASE EN ASIA', card='Hong Kong. China continental.<br>Visados para China.', alt='Ailoun presenta el kit de empresa y los sellos de Luminos en la oficina',
 s_h2='Tres formas de hacer<br>negocios en Asia.',
 services=[
  ('hk', 'Empresa en Hong Kong', 'Sus clientes están fuera de China.', 'Descubrir Hong Kong',
   'Crear una empresa en Hong Kong', 'Constituya su empresa a distancia. Luminos la registra, le proporciona domicilio social y secretario de empresa, y le ayuda a solicitar una cuenta de empresa.'),
  ('cn', 'Empresa en China', 'Sus clientes están en China.', 'Descubrir China',
   'Crear una empresa en China continental', 'Vender en el mercado local, formar un equipo o gestionar pagos locales con una empresa registrada en China continental.'),
  ('visa', 'Visado para China', 'Quiere viajar o instalarse allí.', 'Descubrir los visados',
   'Preparar su visado para China', '¿Visita a proveedores, una feria, familia, un viaje o quiere instalarse en China? Le ayudamos a identificar los trámites y los documentos que debe preparar.'),
 ],
 p_eyebrow='CÓMO FUNCIONA', p_h2='Usted paga en línea. Nosotros hacemos el resto.', p_p='Para Hong Kong, todo se hace en línea, en 3 a 5 días. Para China y los visados, empezamos con un presupuesto.',
 steps=[('Cuéntenos su proyecto', 'Responda a unas preguntas sobre su proyecto, elija su plan y pague en línea con tarjeta. Sin necesidad de cita.'),
        ('Suba sus documentos', 'Todo se hace en su área de cliente: tres ideas de nombre para su empresa, su actividad, una foto de su pasaporte, un selfi y un justificante de domicilio.'),
        ('Tramitamos su expediente', 'Una persona dedicada revisa sus documentos, prepara los trámites y los presenta en el registro de Hong Kong. Cuente de 3 a 5 días.'),
        ('Siga su expediente en línea', 'El avance aparece en su área de cliente. ¿Una pregunta? Escríbanos por WhatsApp: la persona que lleva su expediente le responde y le dice cómo va.'),
        ('Recoja todo en su área de cliente', 'Descargue su certificado de constitución, sus estatutos y su registro mercantil. Después, siga su contabilidad en el mismo lugar.')],
 f_eyebrow='SUS PREGUNTAS, RESPONDIDAS', f_h2='Antes de empezar.',
 faq=[('¿Qué hace Luminos?', 'Luminos constituye empresas en Hong Kong y en China continental, y le ayuda a preparar su solicitud de visado para China.'),
      ('¿Tengo que viajar para crear mi empresa?', 'Para una empresa en Hong Kong, no: firma a distancia. Para China continental, depende de su proyecto y le indicamos lo que se aplica a su caso.'),
      ('¿Cuánto cuesta?', 'La constitución en Hong Kong tiene planes a precio fijo, que figuran en la página de precios. La constitución en China continental y la ayuda con visados se presupuestan para cada proyecto.'),
      ('¿Cómo contacto con Luminos?', 'Escríbanos por WhatsApp al +852 6645 5426 o use el formulario de abajo. Su solicitud se abre en WhatsApp para que pueda revisarla antes de enviarla.')],
 options=['Crear una empresa en Hong Kong', 'Crear una empresa en China', 'Obtener un visado para China', 'Abrir una cuenta empresarial', 'Hacer una pregunta'],
 ch_title='¿Qué desea hacer?', ch_note='Sobre los beneficios, si su empresa cumple las condiciones offshore.', ch=['Crear una empresa en Hong Kong <span class="chooser-tax">(0\xa0% de impuestos*)</span>', 'Crear una empresa en China continental', 'Preparar un visado para China'],
 ch_sub=['Planes, pasos y guía en vídeo', 'Presupuesto a medida', 'Negocios, turismo, familia o instalarse en China'], close='Cerrar', pricing='Precios',
 foot=['Hong Kong', 'China', 'Visados China'], bottom='Constitución de empresas · Visados para China',
),
'zh': dict(
 title='Luminos | 香港及中国内地公司注册，中国签证协助',
 desc='Luminos 协助您在香港或中国内地注册公司，并协助准备中国签证，每一步都有专人跟进。',
 nav=['香港', '中国内地', '中国签证', '商业账户', '我们的团队', '指南'], cta='注册我的公司',
 eyebrow='香港 · 中国内地 · 签证', h1a='在香港或中国内地', h1b='注册您的公司。',
 lead='Luminos 为您在香港或中国内地注册并管理公司，并协助您准备中国签证。从第一个问题到拿到文件，都由专人跟进。',
 see='进入网站', assure='✓ 每一步都有专人跟进',
 card_small='您在亚洲的基地', card='香港。中国内地。<br>中国签证。', alt='Ailoun 在办公室展示 Luminos 公司套装与印章',
 s_h2='在亚洲开展业务<br>的三种方式。',
 services=[
  ('hk', '香港公司', '您的客户在中国内地以外。', '了解香港公司',
   '在香港注册公司', '远程注册您的公司。Luminos 负责注册，提供注册地址和公司秘书，并协助您申请商业账户。'),
  ('cn', '中国内地公司', '您的客户在中国内地。', '了解内地公司',
   '在中国内地注册公司', '通过在中国内地注册的公司开展本地销售、组建团队或处理本地收付款。'),
  ('visa', '中国签证', '您想来华旅行或长期居住。', '了解中国签证',
   '准备您的中国签证', '拜访供应商、参加展会、探亲、旅游，或计划来华长期居住？我们协助您了解所需手续和要准备的材料。'),
 ],
 p_eyebrow='服务流程', p_h2='在线付款，其余交给我们。', p_p='香港公司全程在线办理，3 至 5 天完成。中国内地公司和签证，先为您报价。',
 steps=[('介绍您的项目', '回答几个关于项目的问题，选择方案，然后在线刷卡付款，无需预约。'),
        ('上传您的材料', '一切都在客户中心完成：三个备选公司名称、业务范围、护照照片、手持护照自拍和地址证明。'),
        ('我们办理您的材料', '专人审核您的文件，准备手续，并提交至香港公司注册处。预计 3 至 5 天。'),
        ('在线查看办理进度', '进度显示在您的客户中心。有疑问？通过 WhatsApp 联系我们，负责您项目的顾问会回复并告诉您进展。'),
        ('在客户中心领取全部文件', '下载公司注册证明书、章程和商业登记证，之后在同一处查看账务情况。')],
 f_eyebrow='常见问题', f_h2='开始之前。',
 faq=[('Luminos 提供哪些服务？', 'Luminos 协助在香港和中国内地注册公司，并协助您准备中国签证申请。'),
      ('注册公司需要亲自前往吗？', '香港公司无需亲自前往，可以远程签署。中国内地公司视项目而定，我们会告诉您适用的要求。'),
      ('费用是多少？', '香港公司注册有固定价格方案，详见价格页面。中国内地公司注册和签证协助会根据每个项目单独报价。'),
      ('如何联系 Luminos？', '请通过 WhatsApp +852 6645 5426 联系我们，或使用下方表单。您的咨询会在 WhatsApp 中打开，发送前可以先查看。')],
 options=['在香港成立公司', '在中国成立公司', '办理中国签证', '开立商业账户', '咨询问题'],
 ch_title='您想办理什么？', ch_note='针对利润，且公司须符合离岸条件。', ch=['在香港注册公司<span class="chooser-tax">（0% 税率*）</span>', '在中国内地注册公司', '准备中国签证'],
 ch_sub=['方案、步骤和视频指南', '按项目报价', '商务、旅游、探亲或来华长期居住'], close='关闭', pricing='价格',
 foot=['香港', '中国内地', '中国签证'], bottom='公司注册 · 中国签证',
),
}

VSUF = {'en': '', 'fr': '-fr', 'es': '-es', 'zh': '-zh'}
VIDEO_LABEL = {'en': 'Watch the video: Hong Kong company, China company or China visa', 'fr': 'Regarder la vidéo : société à Hong Kong, société en Chine ou visa Chine', 'es': 'Ver el vídeo: empresa en Hong Kong, empresa en China o visado para China', 'zh': '观看视频：香港公司、中国内地公司与中国签证'}
TRAILER = '/media/trailer/luminos-trailer'  # self-hosted, starts by itself (muted: browsers block autoplay with sound); one film per language (VSUF): .mp4 / -720.mp4
TRAILER_LABEL = {'en': 'Luminos trailer', 'fr': 'Bande-annonce Luminos', 'es': 'Tráiler de Luminos', 'zh': 'Luminos 预告片'}
# Opening: the film fills the window and goes on while the title and the buttons come up over it (scroll-scenes.js).
TRAILER_ENTER = {'en': 'More information', 'fr': 'Plus d’informations', 'es': 'Más información', 'zh': '了解更多'}
TRAILER_MUTE = {'en': 'Mute', 'fr': 'Couper le son', 'es': 'Silenciar', 'zh': '静音'}
TRAILER_WIDE = {'en': 'Full screen', 'fr': 'Plein écran', 'es': 'Pantalla completa', 'zh': '全屏观看'}
# Scroll scenes: every section is played by the scroll (scroll-scenes.js/.css). The class is set in the head, before the first
# picture, and never with reduced motion or in the very tall windows search engines render in: the page is then the plain one.
SCENES = '''<script>if(innerHeight<=2600&&'ResizeObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.documentElement.classList.add('scenes')</script>'''
TRAILER_SOUND = {'en': 'Turn on sound', 'fr': 'Activer le son', 'es': 'Activar el sonido', 'zh': '打开声音'}
# "About us": who Luminos is, with the office photo that used to sit under the hero.
WHO = {'en': ('ABOUT US', 'One firm for<br>Hong Kong and China.', 'Luminos helps entrepreneurs set up their company in Hong Kong or in mainland China, wherever they live.',
              ['One team follows your project from the first message to the finished company', 'We prepare the paperwork, the business account application and the China visa', 'Your company kit, then the filings every year'], 'Meet the team', 'A Luminos adviser presenting the company kit and stamps at the office'),
       'fr': ('À PROPOS DE NOUS', 'Un seul cabinet pour<br>Hong Kong et la Chine.', 'Luminos aide les entrepreneurs à créer leur société à Hong Kong ou en Chine continentale, où qu’ils vivent.',
              ['Une même équipe suit votre projet, du premier message à la société créée', 'Nous préparons les documents, la demande de compte professionnel et le visa Chine', 'Votre coffret société, puis les déclarations chaque année'], 'Rencontrer l’équipe', 'Un conseiller Luminos présente le coffret société et les tampons au bureau'),
       'es': ('SOBRE NOSOTROS', 'Una sola firma para<br>Hong Kong y China.', 'Luminos ayuda a los emprendedores a crear su empresa en Hong Kong o en China continental, vivan donde vivan.',
              ['Un mismo equipo sigue su proyecto, desde el primer mensaje hasta la empresa creada', 'Preparamos los documentos, la solicitud de cuenta empresarial y el visado para China', 'Su kit de empresa y, después, las declaraciones de cada año'], 'Conocer al equipo', 'Un asesor de Luminos presenta el kit de empresa y los sellos en la oficina'),
       'zh': ('关于我们', '一家事务所，<br>兼顾香港与内地。', '无论您身在何处，Luminos 都能协助您在香港或中国内地注册公司。',
              ['从第一次沟通到公司成立，由同一团队跟进', '我们准备文件、商业账户申请资料和中国签证', '交付公司套装，并办理每年的申报'], '认识我们的团队', 'Luminos 顾问在办公室展示公司套装与印章')}
# The three choices: a flag for each company, a passport for the visa
WAY_PIC = {'hk': '/flags/hk-4x3.svg', 'cn': '/flags/cn-4x3.svg', 'visa': '/flags/visa-passport.svg'}
WAY_ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
LINK = {'hk': '/hong-kong', 'cn': '/china', 'visa': '/china-visa'}
FLAG = {'hk': '🇭🇰', 'cn': '🇨🇳', 'visa': '🛂'}

def block(s, start, end):
    i = s.index(start); j = s.index(end, i) + len(end); return s[i:j]

def section(s, cls):
    i = s.index(f'<section class="{cls}"'); j = s.index('</section>', i)
    # sections may nest; walk to matching close
    depth, k = 0, i
    for m in re.finditer(r'<section\b|</section>', s[i:]):
        depth += 1 if m.group() != '</section>' else -1
        if depth == 0: return s[i:i + m.end()]
    raise ValueError(cls)

def start_url(lg): return f'/start?service=formation&amp;lang={lg}'

def build(lg):
    c = C[lg]; s = build_guarantee.clean((R / SRC[lg]).read_text()); e = H.escape
    head_end = s.index('</head>')
    head = s[:head_end]
    # the Hong Kong pages have scroll scenes and the company box of their own
    head = re.sub(r'<!-- scenes -->.*?<!-- /scenes -->', '', head, flags=re.S)
    head = re.sub(r'<link rel="stylesheet" href="/kit-box\.css[^>]*>|<script defer src="/(?:kit-box|hk-film)\.js[^>]*></script>|<script>if\(/\[\?&\]\(gclid[^<]*</script>', '', head)
    # metadata
    canon = HOST + HOME[lg]
    head = head.replace(f'<link rel="canonical" href="{HOST}{P(lg,"/hong-kong")}">', f'<link rel="canonical" href="{canon}">')
    head = re.sub(r'<title>[^<]*</title>', f'<title>{e(c["title"])}</title>', head, count=1)
    for k in ('name="description"', 'property="og:description"', 'name="twitter:description"'):
        head = re.sub(rf'(<meta {k} content=")[^"]*"', lambda m: m.group(1) + e(c['desc']) + '"', head)
    for k in ('property="og:title"', 'name="twitter:title"'):
        head = re.sub(rf'(<meta {k} content=")[^"]*"', lambda m: m.group(1) + e(c['title']) + '"', head)
    head = re.sub(r'(property="og:url" content=")[^"]*"', rf'\g<1>{canon}"', head)
    head = re.sub(r'(<link rel="alternate" hreflang="(en|fr|es|zh|x-default)" href=")[^"]*"',
                  lambda m: m.group(1) + HOST + HOME['en' if m.group(2) == 'x-default' else m.group(2)] + '"', head)
    head = re.sub(r'<link rel="preload" as="image" href="[^"]*" fetchpriority="high">', '<link rel="preload" as="image" href="' + TRAILER + VSUF[lg] + '-poster.webp?v=17" fetchpriority="high">', head)
    # JSON-LD
    def ld(m):
        g = json.loads(m.group(1)); items = g.get('@graph', [g])
        keep = [i for i in items if i.get('@type') in ('Organization', 'WebSite')]
        if not keep: return m.group(0)
        svc = [{'@type': 'Service', '@id': f'{HOST}/#service-{k}', 'name': t, 'description': d,
                'provider': {'@id': f'{HOST}/#organization'}, 'url': HOST + P(lg, LINK[k])} for k, *_, t, d in c['services']]
        faq = {'@type': 'FAQPage', '@id': canon + '#faq', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in c['faq']]}
        return '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@graph': keep + svc + [faq]}, ensure_ascii=False) + '</script>'
    head = re.sub(r'<script type="application/ld\+json">([\s\S]*?)</script>', ld, head)
    # drop HK-only data blob used by the activity tabs
    head = re.sub(r'<script type="application/json" id="localized-profile-copy">[\s\S]*?</script>', '', head)
    head = re.sub(r'hk-video\.css\?v=\d+', 'hk-video.css?v=4', head)
    head = head.replace('</head>', '').replace(hero_news.ASSETS, '') + '<link rel="stylesheet" href="/home-hub.css?v=33"><link rel="stylesheet" href="/home-compare.css?v=1"><link rel="stylesheet" href="/home-steps.css?v=1"><link rel="stylesheet" href="/scroll-scenes.css?v=11"><script src="/home-hub.js?v=20" defer></script><script src="/home-compare.js?v=1" defer></script><script src="/home-steps.js?v=1" defer></script><script src="/scroll-scenes.js?v=16" defer onerror="document.documentElement.classList.remove(\'scenes\')"></script>' + hero_news.ASSETS + SCENES + '<noscript><style>.cmp-extra,.cmp-fold{display:grid!important}.cmp-more,.cmp-poster,.cmp-jump{display:none!important}.cmp-stage video{visibility:visible!important}</style></noscript></head>'
    # language selector back to home URLs
    body_start = s[head_end + len('</head>'):s.index('<header')]
    header = block(s, '<header', '</header>')
    header = re.sub(r'<details class="public-locales"[\s\S]*?</details>',
                    lambda m: re.sub(r'href="(/hong-kong|/(?:fr|es|zh)/hong-kong)" hreflang="(en|fr|es|zh)"', lambda k: f'href="{HOME[k.group(2)]}" hreflang="{k.group(2)}"', m.group(0)), header, count=1)
    header = re.sub(r'<a class="logo" href="[^"]*"', '<a class="logo" href="#"', header, count=1)
    n = c['nav']
    navlinks = (f'<a href="{P(lg,"/hong-kong")}">{FLAG["hk"]} {n[0]}</a><a href="{P(lg,"/china")}">🇨🇳 {n[1]}</a><a href="{P(lg,"/china-visa")}">{n[2]}</a>'
                + re.search(r'<a class="bank-nav"[^>]*>[^<]*</a>', header).group(0).replace('>' + re.search(r'<a class="bank-nav"[^>]*>([^<]*)</a>', header).group(1) + '<', '>' + n[3] + '<')
                + f'<a href="{P(lg,"/our-team")}">{n[4]}</a><a href="{P(lg,"/blog")}">{n[5]}</a>')
    header = re.sub(r'(<nav id="navigation"[^>]*>)[\s\S]*?(</nav>)', lambda m: m.group(1) + navlinks + m.group(2), header, count=1)
    # hero
    hero = (f'<div class="film-track"><section class="hero hub-hero" id="hero"><div class="hero-copy"><p class="eyebrow"><span class="status-dot"></span> {c["eyebrow"]}</p>'
            f'<h1>{c["h1a"]}<br><span>{c["h1b"]}</span></h1>'
            f'<div class="hero-video-wrap"><div class="hero-art hero-video"><div class="film" data-film><video id="trailer" autoplay muted playsinline preload="auto" poster="{TRAILER}{VSUF[lg]}-poster.webp?v=17" width="1920" height="1080" aria-label="{e(TRAILER_LABEL[lg])}"><source src="{TRAILER}{VSUF[lg]}-720.mp4?v=20" type="video/mp4" media="(max-width:680px)"><source src="{TRAILER}{VSUF[lg]}.mp4?v=20" type="video/mp4"></video>'
            # full screen on a phone deserves the sharp film, unless the visitor saves data
            + f'<script>if(innerWidth<=680&&document.documentElement.classList.contains("scenes")&&!(navigator.connection||{{}}).saveData)document.getElementById("trailer").src="{TRAILER}{VSUF[lg]}.mp4?v=20"</script>'
            + f'<div class="film-bar"><button class="trailer-sound" type="button" data-trailer-sound data-mute="{TRAILER_MUTE[lg]}" hidden>{TRAILER_SOUND[lg]}</button><button class="film-skip" type="button" data-film-skip>{SKIP[lg]}</button><button class="film-enter" type="button" data-film-enter>{TRAILER_ENTER[lg]}</button></div><button class="film-wide" type="button" data-film-wide>{TRAILER_WIDE[lg]}</button><button class="film-close" type="button" data-film-close aria-label="{c["close"]}">×</button></div></div></div>'
            f'<p class="lead">{c["lead"]}</p>'
            f'{hero_news.form(lg)}'
            f'<div class="actions"><a class="button home-start" href="{P(lg,"/hong-kong")}" data-open-chooser>{START[lg]}</a><a class="text-link" href="#services">{c["see"]} <span>↓</span></a></div>'
            f'<div class="hero-assurance"><span>{c["assure"]}</span></div></div></section></div>')
    cards = ''.join(f'<a class="way way-{k}" style="--i:{i}" href="{P(lg, LINK[k])}"><span class="way-pic"><img src="{WAY_PIC[k]}" alt="" loading="lazy" decoding="async" width="640" height="480"></span>'
                    f'<div class="way-info"><h3>{name}</h3><p class="way-line">{line}</p>{build_guarantee.card(lg) if k != "visa" else ""}<span class="way-go">{more}{WAY_ARROW}</span></div></a>'
                    for i, (k, name, line, more, *_) in enumerate(c['services']))
    title = ' '.join(f'<span><i>{x}</i></span>' for x in c['s_h2'].split('<br>'))
    services = f'<section class="hub-services" id="services"><div class="ways"><h2>{title}</h2><div class="ways-grid">{cards}</div></div></section>'
    k = COMPARE[lg]
    cues = CUES[lg]
    tri = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17a1 1 0 0 0 1.5.86l14-8.5a1 1 0 0 0 0-1.72l-14-8.5A1 1 0 0 0 6 3.5z"/></svg>'
    def cmp_head(i):
        c_, fl, n = ('hk', 'cn')[i], ('🇭🇰', '🇨🇳')[i], k['names'][i]
        at = next(t for t, side, _ in cues if side == c_)
        clock = f'{int(at) // 60}:{int(at) % 60:02d}'
        return (f'<div role="columnheader" class="cmp-{c_}"><span class="cmp-flag" aria-hidden="true">{fl}</span><div><a class="cmp-name" href="{P(lg, LINK[c_])}"><i aria-hidden="true">{fl} </i>{n}</a>'
                f'<p>{k["tags"][i]}</p><button type="button" class="cmp-jump" data-at="{at}" aria-label="{k["video"]} {clock}, {n}">{tri}{k["video"]} {clock}</button></div></div>')
    def cmp_cell(c_, v, key):
        return (f'<div role="cell" class="cmp-{c_}"><a href="{P(lg, LINK[c_])}" tabindex="-1"><strong{" class=cmp-star" if key == "tax" and c_ == "hk" else ""}>{v[0]}</strong>'
                + ''.join(f'<small>{x}</small>' for x in v[1].split('|') if x) + '</a></div>')
    rows = ''.join(f'<div role="row" data-row="{key}"{" class=cmp-fold" if i == 2 else " class=cmp-extra" if i > 2 else ""}><div role="rowheader" class="cmp-crit">{r[0]}</div>{cmp_cell("hk", r[1], key)}{cmp_cell("cn", r[2], key)}</div>'
                   for i, (key, r) in enumerate(zip(ROW_KEYS, k['rows'])))
    # one block: the 2-minute video beside the table (on top of it on phones), and the table follows the video
    compare = (f'<section class="section hub-compare" id="compare" data-cues="{e(json.dumps(cues))}"><div class="wrap cmp"><div class="cmp-left"><div class="cmp-title"><p class="cmp-eyebrow">{k["eyebrow"]}</p><h2>{k["h2"]}</h2><p>{k["p"]}</p></div>'
               f'<div class="cmp-stage"><video controls preload="none" playsinline aria-label="{e(VIDEO_LABEL[lg])}"><source src="/media/youtube/luminos-your-base-in-asia{VSUF[lg]}.mp4" type="video/mp4"></video>'
               f'<button type="button" class="cmp-poster" aria-label="{e(VIDEO_LABEL[lg])}"><span><img src="/media/compare/hong-kong.webp" alt="" width="1200" height="600" loading="lazy" decoding="async"></span><span><img src="/media/compare/china.webp" alt="" width="1200" height="600" loading="lazy" decoding="async"></span><b><i>{tri}</i>{k["watch"]} <small>{k["length"]}</small></b></button></div>'
               f'<div class="cmp-both"><h3>{k["both"]}</h3><p>{k["both_p"]}</p><a href="{k["guide_href"]}">{k["guide"]}</a></div></div>'
               f'<div class="cmp-panel"><div class="cmp-table" id="compare-table" role="table" aria-label="{e(k["eyebrow"])}"><div role="row" class="cmp-head"><span role="cell"></span>{cmp_head(0)}{cmp_head(1)}</div>{rows}</div>'
               f'<button type="button" class="cmp-more" aria-expanded="false" aria-controls="compare-table" data-more="{k["more"]}" data-less="{k["less"]}">{k["more"]}</button>'
               f'<div class="cmp-go"><a href="{P(lg, LINK["hk"])}">{k["cta"][0]}</a><a href="{P(lg, LINK["cn"])}">{k["cta"][1]}</a></div></div></div></section>')
    w = WHO[lg]
    who = (f'<section class="section hub-who" id="about-us"><div class="wrap hub-who-grid"><div class="hero-art"><img src="/photos/coffret-retouche.jpeg" alt="{e(w[5])}" width="946" height="1663" loading="lazy" decoding="async"></div>'
           f'<div><p class="eyebrow">{w[0]}</p><h2>{w[1]}</h2><p>{w[2]}</p><ul>{"".join(f"<li>{x}</li>" for x in w[3])}</ul>'
           f'<a class="button" href="{P(lg, "/our-team")}">{w[4]} <span>↗</span></a></div></div></section>')
    w = FLOW[lg]
    tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>'
    def paper(title, rows, ready):
        return (f'<div class="flow-scene flow-file" aria-hidden="true"><div class="flow-paper"><b>{title}</b><div class="flow-bar"><i></i></div><ul>'
                + ''.join(f'<li style="--i:{i}"><span>{tick}</span>{x}</li>' for i, x in enumerate(rows)) + f'</ul><em>{tick}{ready}</em></div></div>')
    def picture(kind, src, size, rows):
        return (f'<div class="flow-scene flow-done{kind}" aria-hidden="true"><img src="{src}" alt="" {size} loading="lazy" decoding="async"><ul>'
                + ''.join(f'<li style="--i:{i}"><span>{tick}</span>{x}</li>' for i, x in enumerate(rows)) + '</ul></div>')
    chat = (f'<div class="flow-scene flow-chat" data-flow-chat><div class="flow-top"><img src="/favicon.svg" alt="" width="40" height="40"><div><b>{w["person"]}</b><small>{w["online"]}</small></div></div>'
            f'<div class="flow-thread"><p class="flow-in">{w["hello"]}</p></div>'
            f'<div class="flow-chips" role="group" aria-label="{w["ask"]}">{"".join(f'<button type="button" data-answer="{e(a)}">{q}</button>' for q, a in w["chat"])}'
            f'<a href="https://wa.me/85266455426" target="_blank" rel="noopener" hidden>{w["wa"]} <span aria-hidden="true">↗</span></a></div></div>')
    # one scene per step, in the same order
    scenes = [paper(w['order'], w['pay'], w['paid']), paper(w['file'], w['docs'], w['ready']),
              picture(' flow-desk', '/photos/ailoun-office-portrait-polished.webp', 'width="943" height="1667"', w['desk']), chat,
              picture('', '/media/process/company-kit.webp', 'width="1600" height="900"', w['done'])]
    # a carousel: one open card per step, with its small screen (home-steps.js)
    cards = ''.join(f'<li class="flow-step"><div class="flow-text"><h3><span class="flow-num" aria-hidden="true">{i+1}</span><span>{t}</span></h3><p>{d}</p></div>{scene}</li>'
                    for i, ((t, d), scene) in enumerate(zip(c['steps'], scenes)))
    def arrow(way, label, d):
        return f'<button type="button" class="flow-arrow" data-flow-{way} aria-label="{label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg></button>'
    flow = (f'<div class="flow" data-flow-root><ol class="flow-track" tabindex="0" aria-label="{w["all"]}">{cards}</ol>'
            f'<div class="flow-nav" role="group" aria-label="{w["all"]}">{arrow("prev", w["prev"], "m14.500 6-6 6 6 6")}'
            f'{"".join(f'<button type="button" data-flow="{i}" aria-label="{i+1}. {e(t)}">{i+1}</button>' for i, (t, _) in enumerate(c["steps"]))}'
            f'{arrow("next", w["next"], "m9.500 6 6 6-6 6")}</div></div>')
    process = (f'<section class="section hub-flow" id="process"><div class="wrap"><div class="section-heading"><div><p class="eyebrow">{c["p_eyebrow"]}</p><h2>{c["p_h2"]}</h2></div><p>{c["p_p"]}</p></div>'
               f'{flow}</div></section>')
    # Hong Kong page: the same steps under its own title
    path = R / SRC[lg]
    page = path.read_text(encoding='utf-8')
    page = page.replace('<section class="section process" id="process">', '<section class="section process hub-flow" id="process">')
    page, found = re.subn(r'(id="process">[\s\S]*?)(?:<ol class="steps">[\s\S]*?</ol>|<div class="flow" data-flow-root>[\s\S]*?)(?=<div class="process-note">)', lambda m: m.group(1) + flow, page, count=1)
    assert found
    page = re.sub(r'(<link rel="stylesheet" href="/)home-hub\.css\?v=\d+">(?:<link rel="stylesheet" href="/home-steps\.css\?v=\d+">)?', r'\1home-hub.css?v=33"><link rel="stylesheet" href="/home-steps.css?v=1">', page)
    page = re.sub(r'<script defer src="/home-hub\.js\?v=\d+"></script>(?:<script defer src="/home-steps\.js\?v=\d+"></script>)?', '<script defer src="/home-hub.js?v=20"></script><script defer src="/home-steps.js?v=1"></script>', page)
    assert page.count('/home-steps.') == 2
    path.write_text(page, encoding='utf-8')
    faqs = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in c['faq'])
    faq = (f'<section class="section faq" id="faq"><div class="wrap faq-grid"><div><p class="eyebrow">{c["f_eyebrow"]}</p><h2>{c["f_h2"]}</h2></div>'
           f'<div class="faq-list">{faqs}</div></div></section>')
    office = section(s, 'section office-feedback'); people = section(s, 'section team our-team'); reviews = section(s, 'section reviews')
    resources = section(s, 'section resources')
    contact = section(s, 'contact section')
    vals = ['hong-kong', 'china', 'china-visa', 'bank', 'question']
    opts = ''.join(f'<option value="{v}">{o}</option>' for v, o in zip(vals, c['options']))
    contact = re.sub(r'(<select id="project-service" name="service">)[\s\S]*?(</select>)', lambda m: m.group(1) + opts + m.group(2), contact)
    contact = re.sub(r'<a class="benefit-guide"[^>]*>[\s\S]*?</a>', '', contact, count=1)
    contact = contact.replace('href="#hong-kong"', f'href="{P(lg,"/hong-kong")}"')
    # footer + floating actions
    tail = s[s.index('<footer>'):]
    f = c['foot']
    tail = re.sub(r'<a href="#hong-kong">[^<]*</a><a href="/(?:[a-z]{2}/)?china-mainland">[^<]*</a>',
                  f'<a href="{P(lg,"/hong-kong")}">{f[0]}</a><a href="{P(lg,"/china")}">{f[1]}</a><a href="{P(lg,"/china-visa")}">{f[2]}</a>', tail, count=1)
    tail = re.sub(r'(<div class="wrap footer-bottom"><span>.*?</span><span>)[^<]*(</span>)', lambda m: m.group(1) + c['bottom'] + m.group(2), tail, count=1)
    tail = re.sub(r'<a class="floating-start" href="[^"]*"', '<a class="floating-start" href="' + P(lg, '/hong-kong') + '" data-open-chooser', tail, count=1)
    chooser_links = [P(lg, '/hong-kong'), P(lg, '/china'), P(lg, '/china-visa')]
    flags = ['🇭🇰', '🇨🇳', '🇨🇳']
    opts_html = ''.join(f'<a class="chooser-option" href="{u}"><span class="chooser-flag" aria-hidden="true">{fl}</span><span><strong>{t}</strong><small>{sub}</small></span><span aria-hidden="true">↗</span></a>'
                        for u, fl, t, sub in zip(chooser_links, flags, c['ch'], c['ch_sub']))
    chooser = (f'<dialog class="service-chooser" id="choose" aria-labelledby="chooser-title"><form method="dialog"><button class="chooser-close" aria-label="{c["close"]}">×</button></form>'
               f'<p class="eyebrow"><span class="status-dot"></span> LUMINOS</p><h2 id="chooser-title">{c["ch_title"]}</h2><div class="chooser-list">{opts_html}</div><p class="chooser-note">* {c["ch_note"]}</p></dialog>')
    tail = tail.replace('</body>', chooser + '</body>', 1)
    page = head + body_start + header + '\n<main id="main">\n' + '\n'.join([hero, services, build_guarantee.big(lg, 'both'), process, reviews, compare, who, people, office, faq, contact, resources]) + '\n</main>' + tail
    page = build_guarantee.footer(page.replace('</head>', build_guarantee.ASSETS + '</head>', 1), lg)
    (R / OUT[lg]).write_text(link_arrows.clean(page))
    print(OUT[lg], len(page))

for lg in C: build(lg)

# Google Images: alt text from each card's title, then the image sitemap.
import runpy as _runpy
for _s in ('fill_image_alts.py', 'build_image_sitemap.py'):
    _runpy.run_path(str(Path(__file__).resolve().parent / _s), run_name='__main__')
