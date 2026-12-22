"""Build the new Luminos hub homepage (/, /fr, /es, /zh) from the Hong Kong landing copies.
Reads hong-kong.html and {lang}/hong-kong.html (the former homepages) and reuses their head,
header, team, reviews, contact and footer blocks, with new hub sections in between."""
import sys
import re, json, html as H
import link_arrows
from pathlib import Path
R = Path(__file__).resolve().parents[1]; HOST = 'https://www.luminoscorp.com'
SRC = {'en': 'hong-kong.html', 'fr': 'fr/hong-kong.html', 'es': 'es/hong-kong.html', 'zh': 'zh/hong-kong.html'}
OUT = {'en': 'index.html', 'fr': 'fr.html', 'es': 'es.html', 'zh': 'zh.html'}
HOME = {'en': '/', 'fr': '/fr', 'es': '/es', 'zh': '/zh'}
sys.path.insert(0, str(Path(__file__).resolve().parent))
from compare_copy import COMPARE
from process_copy import FLOW

def P(lg, path):  # localized page path
    return path if lg == 'en' else f'/{lg}{path}'

C = {
'en': dict(
 title='Luminos | Company formation in Hong Kong and China, China visas',
 desc='Luminos helps you set up a company in Hong Kong or mainland China and prepare your China visa, with a dedicated contact at every step.',
 nav=['Hong Kong', 'China', 'China visas', 'Business accounts', 'Our team', 'Guides'], cta='Set up my company',
 eyebrow='HONG KONG · CHINA · VISAS', h1a='Set up your company', h1b='in Hong Kong or mainland China.',
 lead='Luminos sets up and manages your company in Hong Kong or mainland China, and prepares your China visa. One dedicated contact, from your first question to your documents.',
 see='See our services', assure='✓ A dedicated contact at every step',
 card_small='YOUR BASE IN ASIA', card='Hong Kong. Mainland China.<br>China visas.', alt='Ailoun presenting the Luminos company kit and stamps at the office',
 s_eyebrow='OUR SERVICES', s_h2='Three ways to do business<br>in Asia.', s_p='Choose the service that fits your project. Each one has its own page with the steps, the documents and how we support you.',
 services=[
  ('hk', '🇭🇰 HONG KONG', 'Set up a company in Hong Kong', 'Set up your company remotely. Luminos registers it, provides a registered address and company secretary, and helps you apply for a business account.',
   ['Remote incorporation and signing', 'Registered address and company secretary', 'Business account application support'], 'Discover Hong Kong'),
  ('cn', '🇨🇳 MAINLAND CHINA', 'Set up a company in mainland China', 'Sell locally, build a team or manage local payments with a company registered in mainland China.',
   ['City and structure reviewed with you', 'Registration file prepared together', 'Tailored quote for your project'], 'Discover China'),
  ('visa', '🇨🇳 CHINA VISAS', 'Prepare your China visa', 'Visiting suppliers, a trade fair, family, travelling or moving to China? We help you identify the formalities and the documents to prepare.',
   ['Business · M, tourism · L, family · Q or S', 'Moving to China', 'Document list for your situation', 'Follow-up on WhatsApp'], 'Discover China visas'),
 ],
 p_eyebrow='HOW IT WORKS', p_h2='One project, one contact.', p_p='Whatever the service, you start with a conversation and always know what comes next.',
 steps=[('Tell us about your project', 'Choose your service and tell us what you want to do, where and with whom.'),
        ('We prepare your file', 'We list the documents to provide, prepare the paperwork and keep you updated.'),
        ('Follow it to the end', 'Your contact stays with you until your project is complete, then for what comes next.')],
 f_eyebrow='YOUR QUESTIONS, ANSWERED', f_h2='Before you get started.',
 faq=[('What does Luminos do?', 'Luminos sets up companies in Hong Kong and in mainland China, and helps you prepare your China visa application.'),
      ('Do I need to travel to set up my company?', 'For a Hong Kong company, no: you sign remotely. For mainland China, the requirements depend on your project, and we tell you what applies to you.'),
      ('How much does it cost?', 'Hong Kong company formation has fixed plans, shown on the pricing page. Company formation in mainland China and visa support are quoted for each project.'),
      ('How do I contact Luminos?', 'Write to us on WhatsApp at +852 6645 5426 or use the form below. Your enquiry opens in WhatsApp so you can review it before sending.')],
 options=['Set up a company in Hong Kong', 'Set up a company in China', 'Get a China visa', 'Open a business account', 'Ask a question'],
 ch_title='What would you like to do?', ch=['Set up a company in Hong Kong', 'Set up a company in mainland China', 'Prepare a China visa'],
 ch_sub=['Plans, steps and video guide', 'Tailored quote', 'Business, tourism, family or moving to China'], close='Close', pricing='Pricing',
 foot=['Hong Kong', 'China', 'China visas'], bottom='Company formation · China visas',
),
'fr': dict(
 title='Luminos | Créer sa société à Hong Kong ou en Chine, visas Chine',
 desc='Luminos crée votre société à Hong Kong ou en Chine continentale et vous aide à préparer votre visa pour la Chine, avec un interlocuteur dédié à chaque étape.',
 nav=['Hong Kong', 'Chine', 'Visas Chine', 'Comptes bancaires', 'Notre équipe', 'Guides'], cta='Créer ma société',
 eyebrow='HONG KONG · CHINE · VISAS', h1a='Créez votre entreprise', h1b='à Hong Kong ou en Chine continentale.',
 lead='Luminos crée et gère votre société à Hong Kong ou en Chine continentale, et prépare votre visa pour la Chine. Un interlocuteur dédié, de votre première question à vos documents.',
 see='Voir nos services', assure='✓ Un interlocuteur dédié à chaque étape',
 card_small='VOTRE BASE EN ASIE', card='Hong Kong. Chine continentale.<br>Visas Chine.', alt='Ailoun présente le coffret société et les tampons Luminos au bureau',
 s_eyebrow='NOS SERVICES', s_h2='Trois façons de faire des affaires<br>en Asie.', s_p='Choisissez le service qui correspond à votre projet. Chacun a sa page avec les étapes, les documents et notre accompagnement.',
 services=[
  ('hk', '🇭🇰 HONG KONG', 'Créer une société à Hong Kong', 'Créez votre société à distance. Luminos l’immatricule, fournit l’adresse du siège et le secrétaire de société, et vous aide à demander un compte professionnel.',
   ['Création et signature à distance', 'Adresse du siège et secrétaire de société', 'Aide à la demande de compte professionnel'], 'Découvrir Hong Kong'),
  ('cn', '🇨🇳 CHINE CONTINENTALE', 'Créer une société en Chine continentale', 'Vendre sur place, recruter une équipe ou gérer des paiements locaux avec une société immatriculée en Chine continentale.',
   ['Ville et structure étudiées avec vous', 'Dossier d’immatriculation préparé ensemble', 'Devis adapté à votre projet'], 'Découvrir la Chine'),
  ('visa', '🇨🇳 VISAS CHINE', 'Préparer votre visa pour la Chine', 'Visite de fournisseurs, salon, famille, voyage ou installation en Chine ? Nous vous aidons à identifier les formalités et les documents à préparer.',
   ['Affaires · M, tourisme · L, famille · Q ou S', 'S’installer en Chine', 'Liste des documents selon votre situation', 'Suivi sur WhatsApp'], 'Découvrir les visas Chine'),
 ],
 p_eyebrow='COMMENT ÇA MARCHE', p_h2='Un projet, un interlocuteur.', p_p='Quel que soit le service, tout commence par un échange et vous savez toujours quelle est la suite.',
 steps=[('Parlez-nous de votre projet', 'Choisissez votre service et dites-nous ce que vous voulez faire, où et avec qui.'),
        ('Nous préparons votre dossier', 'Nous listons les documents à fournir, préparons les formalités et vous tenons informé.'),
        ('Suivez-le jusqu’au bout', 'Votre interlocuteur vous accompagne jusqu’à la fin de votre projet, puis pour la suite.')],
 f_eyebrow='VOS QUESTIONS, NOS RÉPONSES', f_h2='Avant de commencer.',
 faq=[('Que fait Luminos ?', 'Luminos crée des sociétés à Hong Kong et en Chine continentale, et vous aide à préparer votre demande de visa pour la Chine.'),
      ('Dois-je me déplacer pour créer ma société ?', 'Pour une société à Hong Kong, non : vous signez à distance. Pour la Chine continentale, cela dépend de votre projet et nous vous disons ce qui s’applique à vous.'),
      ('Combien ça coûte ?', 'La création de société à Hong Kong a des formules à prix fixe, présentées sur la page des tarifs. La création de société en Chine continentale et l’aide aux visas font l’objet d’un devis pour chaque projet.'),
      ('Comment contacter Luminos ?', 'Écrivez-nous sur WhatsApp au +852 6645 5426 ou utilisez le formulaire ci-dessous. Votre demande s’ouvre dans WhatsApp pour que vous puissiez la relire avant l’envoi.')],
 options=['Créer une société à Hong Kong', 'Créer une société en Chine', 'Obtenir un visa pour la Chine', 'Ouvrir un compte professionnel', 'Poser une question'],
 ch_title='Que souhaitez-vous faire ?', ch=['Créer une société à Hong Kong', 'Créer une société en Chine continentale', 'Préparer un visa pour la Chine'],
 ch_sub=['Formules, étapes et guide vidéo', 'Devis sur mesure', 'Affaires, tourisme, famille ou installation en Chine'], close='Fermer', pricing='Tarifs',
 foot=['Hong Kong', 'Chine', 'Visas Chine'], bottom='Création de société · Visas Chine',
),
'es': dict(
 title='Luminos | Crear una empresa en Hong Kong o China, visados para China',
 desc='Luminos constituye su empresa en Hong Kong o en China continental y le ayuda a preparar su visado para China, con un contacto dedicado en cada etapa.',
 nav=['Hong Kong', 'China', 'Visados China', 'Cuentas de empresa', 'Nuestro equipo', 'Guías'], cta='Crear mi empresa',
 eyebrow='HONG KONG · CHINA · VISADOS', h1a='Cree su empresa', h1b='en Hong Kong o en China continental.',
 lead='Luminos constituye y gestiona su empresa en Hong Kong o en China continental, y prepara su visado para China. Un contacto dedicado, desde su primera pregunta hasta sus documentos.',
 see='Ver nuestros servicios', assure='✓ Un contacto dedicado en cada etapa',
 card_small='SU BASE EN ASIA', card='Hong Kong. China continental.<br>Visados para China.', alt='Ailoun presenta el kit de empresa y los sellos de Luminos en la oficina',
 s_eyebrow='NUESTROS SERVICIOS', s_h2='Tres formas de hacer negocios<br>en Asia.', s_p='Elija el servicio que corresponde a su proyecto. Cada uno tiene su página con los pasos, los documentos y nuestro acompañamiento.',
 services=[
  ('hk', '🇭🇰 HONG KONG', 'Crear una empresa en Hong Kong', 'Constituya su empresa a distancia. Luminos la registra, le proporciona domicilio social y secretario de empresa, y le ayuda a solicitar una cuenta de empresa.',
   ['Constitución y firma a distancia', 'Domicilio social y secretario de empresa', 'Ayuda con la solicitud de cuenta de empresa'], 'Descubrir Hong Kong'),
  ('cn', '🇨🇳 CHINA CONTINENTAL', 'Crear una empresa en China continental', 'Vender en el mercado local, formar un equipo o gestionar pagos locales con una empresa registrada en China continental.',
   ['Ciudad y estructura estudiadas con usted', 'Expediente de registro preparado juntos', 'Presupuesto adaptado a su proyecto'], 'Descubrir China'),
  ('visa', '🇨🇳 VISADOS CHINA', 'Preparar su visado para China', '¿Visita a proveedores, una feria, familia, un viaje o quiere instalarse en China? Le ayudamos a identificar los trámites y los documentos que debe preparar.',
   ['Negocios · M, turismo · L, familia · Q o S', 'Instalarse en China', 'Lista de documentos según su situación', 'Seguimiento por WhatsApp'], 'Descubrir los visados'),
 ],
 p_eyebrow='CÓMO FUNCIONA', p_h2='Un proyecto, un contacto.', p_p='Sea cual sea el servicio, todo empieza con una conversación y siempre sabe cuál es el siguiente paso.',
 steps=[('Cuéntenos su proyecto', 'Elija su servicio y díganos qué quiere hacer, dónde y con quién.'),
        ('Preparamos su expediente', 'Le indicamos los documentos necesarios, preparamos los trámites y le mantenemos informado.'),
        ('Siga su proyecto hasta el final', 'Su contacto le acompaña hasta completar su proyecto, y después.')],
 f_eyebrow='SUS PREGUNTAS, RESPONDIDAS', f_h2='Antes de empezar.',
 faq=[('¿Qué hace Luminos?', 'Luminos constituye empresas en Hong Kong y en China continental, y le ayuda a preparar su solicitud de visado para China.'),
      ('¿Tengo que viajar para crear mi empresa?', 'Para una empresa en Hong Kong, no: firma a distancia. Para China continental, depende de su proyecto y le indicamos lo que se aplica a su caso.'),
      ('¿Cuánto cuesta?', 'La constitución en Hong Kong tiene planes a precio fijo, que figuran en la página de precios. La constitución en China continental y la ayuda con visados se presupuestan para cada proyecto.'),
      ('¿Cómo contacto con Luminos?', 'Escríbanos por WhatsApp al +852 6645 5426 o use el formulario de abajo. Su solicitud se abre en WhatsApp para que pueda revisarla antes de enviarla.')],
 options=['Crear una empresa en Hong Kong', 'Crear una empresa en China', 'Obtener un visado para China', 'Abrir una cuenta empresarial', 'Hacer una pregunta'],
 ch_title='¿Qué desea hacer?', ch=['Crear una empresa en Hong Kong', 'Crear una empresa en China continental', 'Preparar un visado para China'],
 ch_sub=['Planes, pasos y guía en vídeo', 'Presupuesto a medida', 'Negocios, turismo, familia o instalarse en China'], close='Cerrar', pricing='Precios',
 foot=['Hong Kong', 'China', 'Visados China'], bottom='Constitución de empresas · Visados para China',
),
'zh': dict(
 title='Luminos | 香港及中国内地公司注册，中国签证协助',
 desc='Luminos 协助您在香港或中国内地注册公司，并协助准备中国签证，每一步都有专人跟进。',
 nav=['香港', '中国内地', '中国签证', '商业账户', '我们的团队', '指南'], cta='注册我的公司',
 eyebrow='香港 · 中国内地 · 签证', h1a='在香港或中国内地', h1b='注册您的公司。',
 lead='Luminos 为您在香港或中国内地注册并管理公司，并协助您准备中国签证。从第一个问题到拿到文件，都由专人跟进。',
 see='查看我们的服务', assure='✓ 每一步都有专人跟进',
 card_small='您在亚洲的基地', card='香港。中国内地。<br>中国签证。', alt='Ailoun 在办公室展示 Luminos 公司套装与印章',
 s_eyebrow='我们的服务', s_h2='在亚洲开展业务的三种方式。', s_p='选择适合您项目的服务。每项服务都有专属页面，介绍步骤、所需文件以及我们的协助方式。',
 services=[
  ('hk', '🇭🇰 香港', '在香港注册公司', '远程注册您的公司。Luminos 负责注册，提供注册地址和公司秘书，并协助您申请商业账户。',
   ['远程注册和签署', '注册地址和公司秘书', '协助申请商业账户'], '了解香港公司'),
  ('cn', '🇨🇳 中国内地', '在中国内地注册公司', '通过在中国内地注册的公司开展本地销售、组建团队或处理本地收付款。',
   ['与您一起确定城市和公司架构', '共同准备注册材料', '根据项目提供报价'], '了解中国内地公司'),
  ('visa', '🇨🇳 中国签证', '准备您的中国签证', '拜访供应商、参加展会、探亲、旅游，或计划来华长期居住？我们协助您了解所需手续和要准备的材料。',
   ['商务 · M、旅游 · L、探亲 · Q 或 S', '来华定居', '根据您的情况列出材料清单', '通过 WhatsApp 跟进'], '了解中国签证'),
 ],
 p_eyebrow='服务流程', p_h2='一个项目，一位专属顾问。', p_p='无论选择哪项服务，都从一次沟通开始，您始终清楚下一步。',
 steps=[('告诉我们您的项目', '选择服务，并告诉我们您想做什么、在哪里、与谁合作。'),
        ('我们准备您的材料', '我们列出需要提供的文件，准备相关手续，并随时向您更新进度。'),
        ('全程跟进', '您的专属顾问会一直跟进到项目完成，并在之后继续提供协助。')],
 f_eyebrow='常见问题', f_h2='开始之前。',
 faq=[('Luminos 提供哪些服务？', 'Luminos 协助在香港和中国内地注册公司，并协助您准备中国签证申请。'),
      ('注册公司需要亲自前往吗？', '香港公司无需亲自前往，可以远程签署。中国内地公司视项目而定，我们会告诉您适用的要求。'),
      ('费用是多少？', '香港公司注册有固定价格方案，详见价格页面。中国内地公司注册和签证协助会根据每个项目单独报价。'),
      ('如何联系 Luminos？', '请通过 WhatsApp +852 6645 5426 联系我们，或使用下方表单。您的咨询会在 WhatsApp 中打开，发送前可以先查看。')],
 options=['在香港成立公司', '在中国成立公司', '办理中国签证', '开立商业账户', '咨询问题'],
 ch_title='您想办理什么？', ch=['在香港注册公司', '在中国内地注册公司', '准备中国签证'],
 ch_sub=['方案、步骤和视频指南', '按项目报价', '商务、旅游、探亲或来华长期居住'], close='关闭', pricing='价格',
 foot=['香港', '中国内地', '中国签证'], bottom='公司注册 · 中国签证',
),
}

VSUF = {'en': '', 'fr': '-fr', 'es': '-es', 'zh': '-zh'}
VIDEO_LABEL = {'en': 'Watch the video: Hong Kong company, China company or China visa', 'fr': 'Regarder la vidéo : société à Hong Kong, société en Chine ou visa Chine', 'es': 'Ver el vídeo: empresa en Hong Kong, empresa en China o visado para China', 'zh': '观看视频：香港公司、中国内地公司与中国签证'}
TRAILER = '/media/trailer/luminos-trailer'  # self-hosted, starts by itself (muted: browsers block autoplay with sound); one film per language (VSUF): .mp4 / -720.mp4
TRAILER_LABEL = {'en': 'Luminos trailer', 'fr': 'Bande-annonce Luminos', 'es': 'Tráiler de Luminos', 'zh': 'Luminos 预告片'}
# Full-screen opening: the film fills the window on arrival, then shrinks into its place in the hero (home-hub.js).
# On phones the whole 16:9 film goes across the screen, its own light fills the rest, and the button under it shows it full size.
TRAILER_ENTER = {'en': 'Enter the site', 'fr': 'Entrer sur le site', 'es': 'Entrar al sitio', 'zh': '进入网站'}
TRAILER_MUTE = {'en': 'Mute', 'fr': 'Couper le son', 'es': 'Silenciar', 'zh': '静音'}
TRAILER_WIDE = {'en': 'Full screen', 'fr': 'Plein écran', 'es': 'Pantalla completa', 'zh': '全屏观看'}
# Not for: visitors from a Google ad (title and button first), a link to a section, the back button, a second visit to the
# home in the same session (a reload plays it again), reduced motion, or the very tall windows search engines render in.
ARRIVE = '''<script>(function(d,w){try{var n=(performance.getEntriesByType('navigation')[0]||{}).type,s=sessionStorage;if(innerHeight<innerWidth*2.6&&!/[?&](gclid|gbraid|wbraid|gad_source)=/.test(location.search)&&!location.hash&&n!='back_forward'&&(n=='reload'||!s.getItem('lum_film'))&&!matchMedia('(prefers-reduced-motion:reduce)').matches)d.classList.add('arriving');s.setItem('lum_film','1')}catch(e){}})(document.documentElement,window)</script>'''
TRAILER_SOUND = {'en': 'Turn on sound', 'fr': 'Activer le son', 'es': 'Activar el sonido', 'zh': '打开声音'}
ABOUT = {'en': ('OUR SERVICES, EXPLAINED', 'Hong Kong or China?<br>Clear in 2&nbsp;minutes.', 'When a Hong Kong company makes sense, when to choose a company in mainland China, which China visa you need, and how Luminos handles it with you.'),
         'fr': ('NOS SERVICES EN VIDÉO', 'Hong Kong ou Chine&nbsp;?<br>Tout est clair en 2&nbsp;minutes.', 'Quand choisir une société à Hong Kong, quand choisir une société en Chine continentale, quel visa demander, et comment Luminos s’en occupe avec vous.'),
         'es': ('NUESTROS SERVICIOS EN VÍDEO', '¿Hong Kong o China?<br>Todo claro en 2&nbsp;minutos.', 'Cuándo elegir una empresa en Hong Kong, cuándo elegir una empresa en China continental, qué visado necesita y cómo Luminos se encarga con usted.'),
         'zh': ('服务视频介绍', '香港还是内地？<br>两分钟看懂。', '什么情况适合注册香港公司，什么情况适合注册中国内地公司，您需要哪种中国签证，以及 Luminos 如何协助您办理。')}
# "About us": who Luminos is, with the office photo that used to sit under the hero.
WHO = {'en': ('ABOUT US', 'One firm for<br>Hong Kong and China.', 'Luminos helps entrepreneurs set up their company in Hong Kong or in mainland China, wherever they live.',
              ['One team follows your project from the first message to the finished company', 'We prepare the paperwork, the business account application and the China visa', 'Your company kit, then the filings every year'], 'Meet the team', 'A Luminos adviser presenting the company kit and stamps at the office'),
       'fr': ('À PROPOS DE NOUS', 'Un seul cabinet pour<br>Hong Kong et la Chine.', 'Luminos aide les entrepreneurs à créer leur société à Hong Kong ou en Chine continentale, où qu’ils vivent.',
              ['Une même équipe suit votre projet, du premier message à la société créée', 'Nous préparons les documents, la demande de compte professionnel et le visa Chine', 'Votre coffret société, puis les déclarations chaque année'], 'Rencontrer l’équipe', 'Un conseiller Luminos présente le coffret société et les tampons au bureau'),
       'es': ('SOBRE NOSOTROS', 'Una sola firma para<br>Hong Kong y China.', 'Luminos ayuda a los emprendedores a crear su empresa en Hong Kong o en China continental, vivan donde vivan.',
              ['Un mismo equipo sigue su proyecto, desde el primer mensaje hasta la empresa creada', 'Preparamos los documentos, la solicitud de cuenta empresarial y el visado para China', 'Su kit de empresa y, después, las declaraciones de cada año'], 'Conocer al equipo', 'Un asesor de Luminos presenta el kit de empresa y los sellos en la oficina'),
       'zh': ('关于我们', '一家事务所，<br>兼顾香港与内地。', '无论您身在何处，Luminos 都能协助您在香港或中国内地注册公司。',
              ['从第一次沟通到公司成立，由同一团队跟进', '我们准备文件、商业账户申请资料和中国签证', '交付公司套装，并办理每年的申报'], '认识我们的团队', 'Luminos 顾问在办公室展示公司套装与印章')}
OFFSHORE = {'en': 'Offshore company', 'fr': 'Société offshore', 'es': 'Sociedad offshore', 'zh': '离岸公司'}
IMG = {'hk': ('/kit.jpg', 'Hong Kong company kit'), 'cn': ('/photos/china/business-licence-v2.webp', 'Chinese business licence'), 'visa': ('/photos/china-arrivals.jpg', 'China')}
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
    c = C[lg]; s = (R / SRC[lg]).read_text(); e = H.escape
    head_end = s.index('</head>')
    head = s[:head_end]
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
                'provider': {'@id': f'{HOST}/#organization'}, 'url': HOST + P(lg, LINK[k])} for k, _, t, d, _, _ in c['services']]
        faq = {'@type': 'FAQPage', '@id': canon + '#faq', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in c['faq']]}
        return '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@graph': keep + svc + [faq]}, ensure_ascii=False) + '</script>'
    head = re.sub(r'<script type="application/ld\+json">([\s\S]*?)</script>', ld, head)
    # drop HK-only data blob used by the activity tabs
    head = re.sub(r'<script type="application/json" id="localized-profile-copy">[\s\S]*?</script>', '', head)
    head = re.sub(r'hk-video\.css\?v=\d+', 'hk-video.css?v=4', head)
    head = head.replace('</head>', '') + '<link rel="stylesheet" href="/home-hub.css?v=23"><link rel="stylesheet" href="/home-motion.css?v=1"><script src="/home-hub.js?v=14" defer></script><script src="/home-motion.js?v=2" defer></script>' + ARRIVE + '<noscript><style>.cmp-rest{display:table-row-group!important}.cmp-more{display:none!important}</style></noscript></head>'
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
            + f'<script>if(innerWidth<=680&&document.documentElement.classList.contains("arriving")&&!(navigator.connection||{{}}).saveData)document.getElementById("trailer").src="{TRAILER}{VSUF[lg]}.mp4?v=20"</script>'
            + f'<div class="film-bar"><button class="trailer-sound" type="button" data-trailer-sound data-mute="{TRAILER_MUTE[lg]}" hidden>{TRAILER_SOUND[lg]}</button><button class="film-enter" type="button" data-film-enter>{TRAILER_ENTER[lg]}</button></div><button class="film-wide" type="button" data-film-wide>{TRAILER_WIDE[lg]}</button><button class="film-close" type="button" data-film-close aria-label="{c["close"]}">×</button></div></div></div>'
            f'<p class="lead">{c["lead"]}</p>'
            f'<div class="actions"><a class="button" href="{P(lg,"/hong-kong")}" data-open-chooser>{c["cta"]} <span>↗</span></a><a class="text-link" href="#services">{c["see"]} <span>↓</span></a></div>'
            f'<div class="hero-assurance"><span>{c["assure"]}</span></div></div></section></div>')
    cards = ''
    for i, (k, tag, t, d, items, more) in enumerate(c['services']):
        src, _ = IMG[k]
        lis = ''.join(f'<li>{x}</li>' for x in items)
        cards += (f'<article class="hub-card hub-{k}"><a class="hub-photo" href="{P(lg, LINK[k])}" tabindex="-1" aria-hidden="true"><img src="{src}" alt="" loading="lazy" decoding="async" width="960" height="640"><span>{tag}</span>' + ('<b class="hub-badge">' + OFFSHORE[lg] + '</b>' if k == 'hk' else '') + ('<i class="hub-bubble"><img src="/photos/china/visa-stamp-bubble-v2.webp" alt="" loading="lazy" decoding="async" width="640" height="640"></i>' if k == 'visa' else '') + '</a>'
                  f'<div class="hub-body"><span class="number">0{i+1}</span><h3><a href="{P(lg, LINK[k])}">{t}</a></h3><p>{d}</p><ul>{lis}</ul>'
                  f'<a class="button hub-more" href="{P(lg, LINK[k])}">{more} <span>↗</span></a></div></article>')
    services = (f'<section class="section hub-services" id="services"><div class="wrap"><div class="section-heading"><div><p class="eyebrow">{c["s_eyebrow"]}</p><h2>{c["s_h2"]}</h2></div><p>{c["s_p"]}</p></div>'
                f'<div class="hub-grid">{cards}</div><div class="hub-dots">'
                + ''.join(f'<button type="button" aria-label="{e(x[2])}"{" class=is-on" if i == 0 else ""}></button>' for i, x in enumerate(c['services'])) + '</div></div></section>')
    k = COMPARE[lg]
    sides = list(zip(('hk', 'cn'), ('🇭🇰', '🇨🇳'), ('hong-kong', 'china'), k['names'], k['tags'], k['cta'], k['go']))
    def cmp_head(sd):
        s_, fl, img, n, tag, _, _ = sd
        return (f'<th scope="col" class="cmp-top"><a href="{P(lg, LINK[s_])}"><img src="/media/compare/{img}.webp" alt="" width="1200" height="600" loading="lazy" decoding="async">'
                f'<span class="cmp-flag" aria-hidden="true">{fl}</span><strong>{n}</strong><small>{tag}</small></a></th>')
    def cmp_cell(sd, v):
        return f'<td><a href="{P(lg, LINK[sd[0]])}" tabindex="-1"><strong{" class=cmp-star" if v[0] == k["rows"][4][1][0] else ""}>{v[0]}</strong>' + (f'<small>{v[1]}</small>' if v[1] else '') + '</a></td>'
    def cmp_go(sd):
        s_, fl, _, _, _, cta, go = sd
        return f'<td><a class="cmp-go" href="{P(lg, LINK[s_])}"><span class="cmp-flag" aria-hidden="true">{fl}</span><span><strong>{cta}</strong><small>{go}</small></span></a></td>'
    hk, cn = sides
    # the criterion sits between the two countries, so each one reads as its own card
    rows = [f'<tr>{cmp_cell(hk, x)}<th scope="row">{a}</th>{cmp_cell(cn, y)}</tr>' for a, x, y in k['rows']]
    rows = (f'<tbody>{rows[0]}</tbody><tbody class="cmp-rest" id="compare-rest">{"".join(rows[1:])}</tbody>'
            f'<tbody class="cmp-more"><tr><td></td><th><button type="button" aria-expanded="false" aria-controls="compare-rest" data-compare-more="{k["more"]}" data-compare-less="{k["less"]}">{k["more"]}</button></th><td></td></tr></tbody>')
    compare = (f'<section class="section hub-compare" id="compare"><div class="wrap"><div class="section-heading"><div><p class="eyebrow">{k["eyebrow"]}</p><h2>{k["h2"]}</h2></div><p>{k["p"]}</p></div>'
               f'<table class="cmp-table"><thead><tr>{cmp_head(hk)}<td class="cmp-vs" aria-hidden="true"><span>VS</span></td>{cmp_head(cn)}</tr></thead>{rows}<tfoot><tr>{cmp_go(hk)}<td></td>{cmp_go(cn)}</tr></tfoot></table>'
               f'<div class="cmp-both"><span class="cmp-duo" aria-hidden="true"><i class="cmp-flag">🇭🇰</i><i class="cmp-flag">🇨🇳</i></span><div><h3>{k["both"]}</h3><p>{k["both_p"]}</p></div><a class="button" href="{k["guide_href"]}">{k["guide"]} <span>↗</span></a></div></div></section>')
    w = WHO[lg]
    who = (f'<section class="section hub-who" id="about-us"><div class="wrap hub-who-grid"><div class="hero-art"><img src="/photos/coffret-retouche.jpeg" alt="{e(w[5])}" width="946" height="1663" loading="lazy" decoding="async"></div>'
           f'<div><p class="eyebrow">{w[0]}</p><h2>{w[1]}</h2><p>{w[2]}</p><ul>{"".join(f"<li>{x}</li>" for x in w[3])}</ul>'
           f'<a class="button" href="{P(lg, "/our-team")}">{w[4]} <span>↗</span></a></div></div></section>')
    ab = ABOUT[lg]
    about = (f'<section class="section hub-about" id="about-luminos"><div class="wrap hub-about-grid"><div><p class="eyebrow">{ab[0]}</p><h2>{ab[1]}</h2><p>{ab[2]}</p></div>'
             f'<div class="hero-art hero-video"><video controls preload="none" playsinline poster="/media/youtube/luminos-services-{lg}.webp" aria-label="{e(VIDEO_LABEL[lg])}"><source src="/media/youtube/luminos-your-base-in-asia{VSUF[lg]}.mp4" type="video/mp4"></video></div></div></section>')
    w = FLOW[lg]
    steps = ''.join(f'<li{" class=is-on" if i == 0 else ""}><span class="flow-num" aria-hidden="true">{i+1}</span><h3><button type="button" data-flow="{i}">{t}</button></h3><p>{d}</p></li>' for i, (t, d) in enumerate(c['steps']))
    tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>'
    chat = (f'<div class="flow-scene flow-chat is-on"><div class="flow-top"><img src="/favicon.svg" alt="" width="40" height="40"><div><b>Luminos</b><small>{w["online"]}</small></div></div>'
            f'<p class="flow-in" style="--i:0">{w["hello"]}</p><p class="flow-out" style="--i:2">{w["ask"]}</p><p class="flow-in" style="--i:5">{w["answer"]}</p><span class="flow-typing"><i></i><i></i><i></i></span>'
            f'<div class="flow-chips">{"".join(f"<span>{fl} {n}</span>" for fl, n in zip(("🇭🇰", "🇨🇳", "🛂"), w["chips"]))}</div></div>')
    file = (f'<div class="flow-scene flow-file"><div class="flow-paper"><b>{w["file"]}</b><div class="flow-bar"><i></i></div><ul>'
            + ''.join(f'<li style="--i:{i}"><span>{tick}</span>{x}</li>' for i, x in enumerate(w['docs'])) + f'</ul><em>{tick}{w["ready"]}</em></div></div>')
    done = (f'<div class="flow-scene flow-done"><img src="/media/process/company-kit.webp" alt="" width="1600" height="900" loading="lazy" decoding="async"><ul>'
            + ''.join(f'<li style="--i:{i}"><span>{tick}</span>{x}</li>' for i, x in enumerate(w['done'])) + '</ul></div>')
    process = (f'<section class="section hub-flow" id="process"><div class="wrap"><div class="section-heading"><div><p class="eyebrow">{c["p_eyebrow"]}</p><h2>{c["p_h2"]}</h2></div><p>{c["p_p"]}</p></div>'
               f'<div class="flow" data-flow-root><ol class="flow-list">{steps}</ol><div class="flow-stage" aria-hidden="true">{chat}{file}{done}</div></div></div></section>')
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
               f'<p class="eyebrow"><span class="status-dot"></span> LUMINOS</p><h2 id="chooser-title">{c["ch_title"]}</h2><div class="chooser-list">{opts_html}</div></dialog>')
    tail = tail.replace('</body>', chooser + '</body>', 1)
    page = head + body_start + header + '\n<main id="main">\n' + '\n'.join([hero, services, about, process, who, people, office, reviews, compare, faq, contact, resources]) + '\n</main>' + tail
    (R / OUT[lg]).write_text(link_arrows.clean(page))
    print(OUT[lg], len(page))

for lg in C: build(lg)

# Google Images: alt text from each card's title, then the image sitemap.
import runpy as _runpy
for _s in ('fill_image_alts.py', 'build_image_sitemap.py'):
    _runpy.run_path(str(Path(__file__).resolve().parent / _s), run_name='__main__')
