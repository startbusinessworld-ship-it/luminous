"""The three yearly Hong Kong offers (owner's decision, 30 December 2026).

1 = the company and help with the bank account. 2 = the same, plus accounting, audit and tax return.
3 = the same for more transactions, plus the questions of the tax office. The names say what is bought, each offer repeats
everything it includes, and no price is given by the month (owner, 30 December 2026). One payment a year, renewed automatically
at the same price. The client must understand everything Luminos does, without the prices of the government.

All the words are here, in the 4 languages, and the prices come from lib/plans.js. Run `python3 scripts/build_offers.py`:
it writes the offers, the comparison table, the related questions and the structured data of the Hong Kong and pricing
pages, and /formation with its translations in flow-language.js. Safe to run again.
"""
import json, re
from offer_prices import PRICES
import build_guarantee as G
R = G.R
PLANS = list(PRICES)          # formation-1, formation-complete, formation-growth
BEST = 2                      # the recommended offer, as plan-2
LIMIT = {2: 30, 3: 100}       # transactions a month
OR = dict(en='or', fr='ou', es='o', zh='或')

T = {
'en': dict(
    names=['Company', 'Company + accounting and audit', 'Company + accounting and audit, high volume'], short=['Company', 'With accounting and audit', 'High volume'], choose='Choose this offer', legend='Choose your offer', best='Recommended', usd='USD', year='a year',
    tags=['The company and the bank account application', 'Up to 30 transactions a month', 'Up to 100 transactions a month'],
    acct='Accounting, up to {} transactions a month', zero='0% offshore tax claim (the tax office must accept it)',
    pitch='Accounting from the first year, audit and tax return from the second.',
    first='First year', then='Every following year', y1=['Company formation and government fees', 'Certificate of Incorporation, Articles and Business Registration', '@Registered address in Hong Kong', 'Company secretary', 'Help with your online bank account application', 'Client dashboard and WhatsApp support'],
    y2=['Company renewal and government fees', 'Annual return', '@Registered address in Hong Kong', 'Company secretary', 'Client dashboard and WhatsApp support'], audit1='Annual accounts and independent audit (the first one about 18 months after creation)', included='See everything included', no='Not included: accounting, audit and tax return.', how='See how we do it, step by step', scope=['In all three offers', 'With accounting and audit', 'High volume only'],
    title='Choose your offer', intro='One payment a year, everything handled by our team.',
    yearly='One payment a year. Your offer renews automatically every year at the same price, and you can stop the renewal at any time.',
    compare='Compare the offers', free='Not included',
    work=dict(
        create=('We create your company', ['We check that your company name is available.', 'We prepare the articles of association and all the forms.', 'We file your application and pay the official creation fees.', 'You receive your Certificate of Incorporation, your Business Registration and your company documents.', 'We provide the company secretary required by law.', '@We provide your registered address in Hong Kong.']),
        bank=('We help you open your bank account', ['We choose with you the online account that fits your business.', 'We prepare your application and the documents requested.', 'We stay with you on WhatsApp until you have an answer. The institution makes the decision.']),
        renew=('We renew your company every year', ['We prepare and file the annual return.', 'We renew your Business Registration, official renewal fees included.', 'We keep your company secretary.', '@We keep your registered address in Hong Kong.', 'We watch the deadlines for you.']),
        books=('We do your accounting', ['You drop your bank statements and invoices in your dashboard. That is all you have to do.', 'We record and sort every transaction, up to {} a month.', 'We match your invoices with your bank statements and ask you for anything missing.', 'You see what comes in, what goes out and what you keep in your dashboard.']),
        audit=('We take care of your annual audit', ['We prepare your annual accounts.', 'An independent Hong Kong auditor checks them, and we answer the auditor’s questions.', 'You receive the signed audit report.']),
        tax=('We file your tax return', ['We prepare and file the company’s profits tax return.', 'If your business is done outside Hong Kong, we claim the 0% offshore tax. It is not automatic: the Hong Kong tax office must accept it.']),
        office=('We answer the tax office', ['We answer the letters and questions of the Hong Kong tax office about your return.', 'We put together the evidence for your 0% offshore claim.'])),
    extra='Fixed prices. Not included: the company’s taxes, any additional government fees or penalties, licences and bank fees.',
    count='One transaction is one line of your bank statement.', ask='Ask the Luminos team',
    m=dict(groups=['Your company', 'Bank account and support', 'Accounting, audit and tax'], inc='Included', na='Not included',
        rows=[('Company creation and official fees', ''), ('Certificate of Incorporation and Articles of Association', ''), ('Business Registration, every year', ''), ('Registered address in Hong Kong', 'Use the Luminos address or provide your own eligible Hong Kong address during the application.'), ('Company secretary', ''), ('Annual return and official renewal fees', 'This filing updates the company record every year.')],
        rows2=[('Online bank account application', 'We help prepare your application. Each provider makes its own decision and may charge its own fees.'), ('Dashboard and documents', ''), ('Dedicated WhatsApp support', '')],
        rows3=[('Transactions a month', 'One transaction is one line of your bank statement.'), ('Accounting from your statements and invoices', ''), ('Annual accounts and independent audit', ''), ('Profits tax return', ''), ('0% offshore tax claim', 'For business done outside Hong Kong. It is not automatic: it is claimed, and the Hong Kong tax office must accept it.'), ('Answers to the tax office’s questions', '')]),
    page=dict(h='Create your company in Hong Kong', p='Three offers, one payment a year. The official creation fees are included.', step='Choose an offer', stepp='Choose your offer, describe your activity and enter your email.',
        desc='Set up your Hong Kong company remotely. Compare three yearly offers: company and bank account, or everything with accounting, audit and tax return, from USD {}.', ld='{} offer · 1 year'),
    faq=[(('How much does it cost to set up a company?',), None, 'The “Company” offer costs USD {0} a year: we create your company, help you open your bank account and renew the company every year. The offer with accounting and audit costs USD {1} a year: it adds the accounting, the annual audit and the tax return, up to 30 transactions a month. The high volume offer costs USD {2} a year, for up to 100 transactions a month. Taxes and any additional government fees are extra.'),
         (('What does the second year cover?',), 'What happens the following years?', 'Your offer renews automatically every year at the same price. We file the annual return, renew the Business Registration and keep your address and company secretary. With the two offers that include accounting, it continues, and we also do the audit and the tax return: the first ones come about 18 months after the company is created. You can stop the renewal at any time in your client space.'),
         (('Is accounting included?',), None, 'Yes, in the offer “Company + accounting and audit” (up to 30 transactions a month) and in the high volume offer (up to 100). You drop your bank statements and invoices in your dashboard, and we do the accounting, the annual audit and the tax return. The first audit usually comes about 18 months after the company is created: it is included if your offer is active at that time. The “Company” offer has no accounting. If you add it later, we catch up on the accounting since the company was created, for USD {3} for each year.')]),
'fr': dict(
    names=['Société', 'Société + comptabilité et audit', 'Société + comptabilité et audit, forte activité'], short=['Société', 'Avec comptabilité et audit', 'Forte activité'], choose='Choisir cette offre', legend='Choisissez votre offre', best='Recommandée', usd='USD', year='par an',
    tags=['La société et la demande de compte bancaire', 'Jusqu’à 30 opérations par mois', 'Jusqu’à 100 opérations par mois'],
    acct='Comptabilité, jusqu’à {} opérations par mois', zero='Demande du 0 % d’impôt offshore (l’administration fiscale doit l’accepter)',
    pitch='Comptabilité dès la première année, audit et déclaration d’impôt dès la deuxième.',
    first='Première année', then='Chaque année ensuite', y1=['Création de la société et frais officiels', 'Certificat d’immatriculation, statuts et Business Registration', '@Adresse de la société à Hong Kong', 'Secrétaire de société', 'Aide à la demande de compte bancaire en ligne', 'Espace client et assistance WhatsApp'],
    y2=['Renouvellement de la société et frais officiels', 'Déclaration annuelle de la société', '@Adresse de la société à Hong Kong', 'Secrétaire de société', 'Espace client et assistance WhatsApp'], audit1='Comptes annuels et audit indépendant (le premier environ 18 mois après la création)', included='Voir tout ce qui est inclus', no='Non inclus : comptabilité, audit et déclaration d’impôt.', how='Voir comment nous faisons, étape par étape', scope=['Dans les trois offres', 'Avec comptabilité et audit', 'Forte activité seulement'],
    title='Choisissez votre offre', intro='Un seul paiement par an, notre équipe s’occupe de tout.',
    yearly='Un seul paiement par an. Votre offre se renouvelle automatiquement chaque année, au même prix, et vous pouvez arrêter le renouvellement à tout moment.',
    compare='Comparer les offres', free='Non inclus',
    work=dict(
        create=('Nous créons votre société', ['Nous vérifions que le nom de votre société est disponible.', 'Nous préparons les statuts et tous les formulaires.', 'Nous déposons votre dossier et nous payons les frais officiels de création.', 'Vous recevez votre certificat d’immatriculation, votre Business Registration et les documents de la société.', 'Nous fournissons le secrétaire de société exigé par la loi.', '@Nous fournissons l’adresse de votre société à Hong Kong.']),
        bank=('Nous vous aidons à ouvrir votre compte bancaire', ['Nous choisissons avec vous le compte en ligne adapté à votre activité.', 'Nous préparons votre demande et les documents demandés.', 'Nous vous accompagnons sur WhatsApp jusqu’à la réponse. C’est l’établissement qui décide.']),
        renew=('Nous renouvelons votre société chaque année', ['Nous préparons et déposons la déclaration annuelle.', 'Nous renouvelons votre Business Registration, frais officiels de renouvellement compris.', 'Nous gardons votre secrétaire de société.', '@Nous gardons votre adresse à Hong Kong.', 'Nous surveillons les dates limites pour vous.']),
        books=('Nous tenons votre comptabilité', ['Vous déposez vos relevés bancaires et vos factures dans votre espace client. C’est tout ce que vous avez à faire.', 'Nous enregistrons et classons chaque opération, jusqu’à {} par mois.', 'Nous rapprochons vos factures de vos relevés et nous vous demandons ce qui manque.', 'Vous voyez ce qui rentre, ce qui sort et ce qui vous reste dans votre espace client.']),
        audit=('Nous nous occupons de votre audit annuel', ['Nous préparons vos comptes annuels.', 'Un auditeur indépendant de Hong Kong les contrôle, et nous répondons à ses questions.', 'Vous recevez le rapport d’audit signé.']),
        tax=('Nous faisons votre déclaration d’impôt', ['Nous préparons et déposons la déclaration d’impôt de la société.', 'Si votre activité se fait hors de Hong Kong, nous demandons le 0 % d’impôt offshore. Il n’est pas automatique : l’administration fiscale de Hong Kong doit l’accepter.']),
        office=('Nous répondons à l’administration fiscale', ['Nous répondons aux courriers et aux questions de l’administration fiscale de Hong Kong sur votre déclaration.', 'Nous réunissons les preuves pour votre demande de 0 % offshore.'])),
    extra='Prix fixes. Non inclus : les impôts de la société, les frais ou pénalités supplémentaires du gouvernement, les licences et les frais bancaires.',
    count='Une opération est une ligne de votre relevé bancaire.', ask='Parler à l’équipe Luminos',
    m=dict(groups=['Votre société', 'Compte bancaire et accompagnement', 'Comptabilité, audit et impôts'], inc='Inclus', na='Non inclus',
        rows=[('Création de la société et frais officiels', ''), ('Certificat d’immatriculation et statuts', ''), ('Business Registration, chaque année', ''), ('Adresse de la société à Hong Kong', 'Pendant votre demande, choisissez l’adresse de Luminos ou indiquez votre propre siège à Hong Kong.'), ('Secrétaire de société', ''), ('Déclaration annuelle et frais officiels de renouvellement', 'Cette déclaration met à jour les données de la société chaque année.')],
        rows2=[('Demande de compte bancaire en ligne', 'Nous vous aidons à préparer la demande. Chaque établissement décide de l’ouverture du compte et applique ses propres tarifs.'), ('Espace client et documents', ''), ('Assistance WhatsApp dédiée', '')],
        rows3=[('Opérations par mois', 'Une opération est une ligne de votre relevé bancaire.'), ('Comptabilité à partir de vos relevés et factures', ''), ('Comptes annuels et audit indépendant', ''), ('Déclaration d’impôt de la société', ''), ('Demande du 0 % d’impôt offshore', 'Pour une activité faite hors de Hong Kong. Ce n’est pas automatique : il se demande, et l’administration fiscale de Hong Kong doit l’accepter.'), ('Réponses aux questions de l’administration fiscale', '')]),
    page=dict(h='Création de société à Hong Kong', p='Trois offres, un seul paiement par an. Les frais officiels de création sont inclus.', step='Choisissez votre offre', stepp='Choisissez votre offre, décrivez votre activité et renseignez votre e-mail.',
        desc='Créez votre société à Hong Kong à distance. Comparez trois offres annuelles : société et compte bancaire, ou tout compris avec comptabilité, audit et impôts, dès {} USD.', ld='Offre {} · 1 an'),
    faq=[(('Combien coûte la création d’une société ?',), None, 'L’offre « Société » coûte {0} USD par an : nous créons votre société, nous vous aidons à ouvrir votre compte bancaire et nous renouvelons la société chaque année. L’offre avec comptabilité et audit coûte {1} USD par an : elle ajoute la comptabilité, l’audit annuel et la déclaration d’impôt, jusqu’à 30 opérations par mois. L’offre forte activité coûte {2} USD par an, jusqu’à 100 opérations par mois. Les impôts et les frais supplémentaires du gouvernement sont en plus.'),
         (('Que comprend la deuxième année ?',), 'Que se passe-t-il les années suivantes ?', 'Votre offre se renouvelle automatiquement chaque année, au même prix. Nous déposons la déclaration annuelle, nous renouvelons le Business Registration et nous gardons votre adresse et votre secrétaire de société. Avec les deux offres qui comprennent la comptabilité, elle continue, et nous faisons aussi l’audit et la déclaration d’impôt : les premiers arrivent environ 18 mois après la création. Vous pouvez arrêter le renouvellement à tout moment dans votre espace client.'),
         (('La comptabilité est-elle incluse ?',), None, 'Oui, dans l’offre « Société + comptabilité et audit » (jusqu’à 30 opérations par mois) et dans l’offre forte activité (jusqu’à 100). Vous déposez vos relevés bancaires et vos factures dans votre espace client, et nous faisons la comptabilité, l’audit annuel et la déclaration d’impôt. Le premier audit arrive en général environ 18 mois après la création : il est inclus si votre offre est active à ce moment-là. L’offre « Société » ne comprend pas la comptabilité. Si vous l’ajoutez plus tard, nous rattrapons la comptabilité depuis la création, pour {3} USD par année à rattraper.')]),
'es': dict(
    names=['Empresa', 'Empresa + contabilidad y auditoría', 'Empresa + contabilidad y auditoría, mucha actividad'], short=['Empresa', 'Con contabilidad y auditoría', 'Mucha actividad'], choose='Elegir esta oferta', legend='Elija su oferta', best='Recomendada', usd='USD', year='al año',
    tags=['La empresa y la solicitud de cuenta bancaria', 'Hasta 30 movimientos al mes', 'Hasta 100 movimientos al mes'],
    acct='Contabilidad, hasta {} movimientos al mes', zero='Solicitud del 0 % de impuesto offshore (la administración fiscal debe aceptarlo)',
    pitch='Contabilidad desde el primer año; auditoría y declaración de impuestos desde el segundo.',
    first='Primer año', then='Cada año siguiente', y1=['Constitución de la empresa y tasas oficiales', 'Certificado de constitución, estatutos y Business Registration', '@Domicilio de la empresa en Hong Kong', 'Secretario societario', 'Ayuda con la solicitud de cuenta bancaria en línea', 'Espacio de cliente y asistencia por WhatsApp'],
    y2=['Renovación de la empresa y tasas oficiales', 'Declaración anual de la empresa', '@Domicilio de la empresa en Hong Kong', 'Secretario societario', 'Espacio de cliente y asistencia por WhatsApp'], audit1='Cuentas anuales y auditoría independiente (la primera unos 18 meses después de la constitución)', included='Ver todo lo que está incluido', no='No incluido: contabilidad, auditoría y declaración de impuestos.', how='Ver cómo lo hacemos, paso a paso', scope=['En las tres ofertas', 'Con contabilidad y auditoría', 'Solo mucha actividad'],
    title='Elija su oferta', intro='Un solo pago al año, nuestro equipo se ocupa de todo.',
    yearly='Un solo pago al año. Su oferta se renueva automáticamente cada año, al mismo precio, y puede detener la renovación cuando quiera.',
    compare='Comparar las ofertas', free='No incluido',
    work=dict(
        create=('Creamos su empresa', ['Comprobamos que el nombre de su empresa está disponible.', 'Preparamos los estatutos y todos los formularios.', 'Presentamos su expediente y pagamos las tasas oficiales de constitución.', 'Usted recibe su certificado de constitución, su Business Registration y los documentos de la empresa.', 'Le damos el secretario societario que exige la ley.', '@Le damos el domicilio de su empresa en Hong Kong.']),
        bank=('Le ayudamos a abrir su cuenta bancaria', ['Elegimos con usted la cuenta en línea adecuada para su actividad.', 'Preparamos su solicitud y los documentos que se piden.', 'Le acompañamos por WhatsApp hasta la respuesta. La entidad es quien decide.']),
        renew=('Renovamos su empresa cada año', ['Preparamos y presentamos la declaración anual.', 'Renovamos su Business Registration, con las tasas oficiales de renovación incluidas.', 'Mantenemos su secretario societario.', '@Mantenemos su domicilio en Hong Kong.', 'Vigilamos las fechas límite por usted.']),
        books=('Llevamos su contabilidad', ['Usted sube sus extractos bancarios y sus facturas a su espacio de cliente. Es todo lo que tiene que hacer.', 'Registramos y clasificamos cada movimiento, hasta {} al mes.', 'Cotejamos sus facturas con sus extractos y le pedimos lo que falte.', 'Usted ve lo que entra, lo que sale y lo que le queda en su espacio de cliente.']),
        audit=('Nos ocupamos de su auditoría anual', ['Preparamos sus cuentas anuales.', 'Un auditor independiente de Hong Kong las revisa, y respondemos a sus preguntas.', 'Usted recibe el informe de auditoría firmado.']),
        tax=('Presentamos su declaración de impuestos', ['Preparamos y presentamos la declaración de impuestos de la empresa.', 'Si su actividad se realiza fuera de Hong Kong, solicitamos el 0 % de impuesto offshore. No es automático: la administración fiscal de Hong Kong debe aceptarlo.']),
        office=('Respondemos a la administración fiscal', ['Respondemos a las cartas y preguntas de la administración fiscal de Hong Kong sobre su declaración.', 'Reunimos las pruebas para su solicitud del 0 % offshore.'])),
    extra='Precios fijos. No incluido: los impuestos de la empresa, las tasas o sanciones adicionales del gobierno, las licencias y las comisiones bancarias.',
    count='Un movimiento es una línea de su extracto bancario.', ask='Hablar con Luminos',
    m=dict(groups=['Su empresa', 'Cuenta bancaria y asistencia', 'Contabilidad, auditoría e impuestos'], inc='Incluido', na='No incluido',
        rows=[('Constitución de la empresa y tasas oficiales', ''), ('Certificado de constitución y estatutos', ''), ('Business Registration, cada año', ''), ('Domicilio de la empresa en Hong Kong', 'Durante la solicitud puede elegir la dirección de Luminos o indicar su propio domicilio en Hong Kong.'), ('Secretaría societaria', ''), ('Declaración anual y tasas oficiales de renovación', 'Este trámite actualiza los datos de la empresa cada año.')],
        rows2=[('Solicitud de cuenta bancaria en línea', 'Le ayudamos a preparar la solicitud. Cada entidad decide si abre la cuenta y aplica sus propias tarifas.'), ('Espacio de cliente y documentos', ''), ('Asistencia dedicada por WhatsApp', '')],
        rows3=[('Movimientos al mes', 'Un movimiento es una línea de su extracto bancario.'), ('Contabilidad a partir de sus extractos y facturas', ''), ('Cuentas anuales y auditoría independiente', ''), ('Declaración de impuestos de la empresa', ''), ('Solicitud del 0 % de impuesto offshore', 'Para una actividad realizada fuera de Hong Kong. No es automático: se solicita, y la administración fiscal de Hong Kong debe aceptarlo.'), ('Respuestas a las preguntas de la administración fiscal', '')]),
    page=dict(h='Constitución de empresas en Hong Kong', p='Tres ofertas, un solo pago al año. Las tasas oficiales de constitución están incluidas.', step='Elija su oferta', stepp='Elija su oferta, describa su actividad e indique su correo electrónico.',
        desc='Constituya su empresa en Hong Kong a distancia. Compare tres ofertas anuales: empresa y cuenta bancaria, o todo incluido con contabilidad, auditoría e impuestos, desde {} USD.', ld='Oferta {} · 1 año'),
    faq=[(('¿Cuánto cuesta constituir una empresa?',), None, 'La oferta «Empresa» cuesta {0} USD al año: creamos su empresa, le ayudamos a abrir su cuenta bancaria y renovamos la empresa cada año. La oferta con contabilidad y auditoría cuesta {1} USD al año: añade la contabilidad, la auditoría anual y la declaración de impuestos, hasta 30 movimientos al mes. La oferta para mucha actividad cuesta {2} USD al año, hasta 100 movimientos al mes. Los impuestos y las tasas adicionales del gobierno van aparte.'),
         (('¿Qué incluye el segundo año?',), '¿Qué pasa los años siguientes?', 'Su oferta se renueva automáticamente cada año, al mismo precio. Presentamos la declaración anual, renovamos el Business Registration y mantenemos su domicilio y su secretario societario. Con las dos ofertas que incluyen la contabilidad, esta continúa, y hacemos también la auditoría y la declaración de impuestos: las primeras llegan unos 18 meses después de la constitución. Puede detener la renovación cuando quiera en su espacio de cliente.'),
         (('¿Está incluida la contabilidad?',), None, 'Sí, en la oferta «Empresa + contabilidad y auditoría» (hasta 30 movimientos al mes) y en la oferta para mucha actividad (hasta 100). Usted sube sus extractos bancarios y sus facturas a su espacio de cliente, y nosotros hacemos la contabilidad, la auditoría anual y la declaración de impuestos. La primera auditoría suele llegar unos 18 meses después de la constitución: está incluida si su oferta está activa en ese momento. La oferta «Empresa» no incluye contabilidad. Si la añade más tarde, ponemos al día la contabilidad desde la constitución, por {3} USD por cada año atrasado.')]),
'zh': dict(
    names=['公司', '公司 + 记账和审计', '公司 + 记账和审计（业务量大）'], short=['公司', '含记账和审计', '业务量大'], choose='选择此方案', legend='选择您的方案', best='推荐', usd='美元', year='每年',
    tags=['公司与银行账户申请', '每月最多 30 笔交易', '每月最多 100 笔交易'],
    acct='记账，每月最多 {} 笔交易', zero='0% 离岸税务豁免申请（须经税务局批准）',
    pitch='第一年起记账，第二年起审计和报税。',
    first='第一年', then='之后每年', y1=['公司注册及政府费用', '公司注册证明书、章程及商业登记证', '@香港注册地址', '公司秘书', '协助申请线上银行账户', '客户空间与 WhatsApp 协助'],
    y2=['公司续期及政府费用', '周年申报表', '@香港注册地址', '公司秘书', '客户空间与 WhatsApp 协助'], audit1='年度账目及独立审计（首次约在公司成立 18 个月后）', included='查看全部包含内容', no='不包含：记账、审计和报税。', how='查看我们的具体工作步骤', scope=['三种方案均包含', '含记账和审计的方案', '仅限业务量大的方案'],
    title='选择您的方案', intro='每年只付款一次，其余由我们的团队办理。',
    yearly='每年只付款一次。方案每年按相同价格自动续期，您可随时停止续期。',
    compare='比较方案', free='不包含',
    work=dict(
        create=('我们为您注册公司', ['我们核查公司名称是否可用。', '我们准备公司章程和全部表格。', '我们递交申请并支付政府注册费用。', '您将收到公司注册证明书、商业登记证和公司文件。', '我们提供法律要求的公司秘书。', '@我们提供香港注册地址。']),
        bank=('我们协助您开立银行账户', ['我们与您一起选择适合业务的线上账户。', '我们准备申请和所需文件。', '我们通过 WhatsApp 全程跟进，直到有结果。是否批准由相关机构决定。']),
        renew=('我们每年为公司续期', ['我们准备并提交周年申报表。', '我们续办商业登记，已含政府续期费用。', '我们持续提供公司秘书。', '@我们持续提供香港注册地址。', '我们为您留意所有截止日期。']),
        books=('我们为您记账', ['您只需在客户空间上传银行对账单和发票，无需做其他事情。', '我们记录并分类每一笔交易，每月最多 {} 笔。', '我们将发票与对账单逐一核对，如有缺漏会向您索取。', '您可在客户空间查看收入、支出和结余。']),
        audit=('我们负责年度审计', ['我们编制年度账目。', '由香港独立审计师审核，我们负责答复审计师的问题。', '您将收到已签署的审计报告。']),
        tax=('我们为您报税', ['我们准备并提交公司的利得税报税表。', '如果您的业务在香港以外进行，我们为您申请 0% 离岸税务豁免。豁免并非自动获得，须经香港税务局批准。']),
        office=('我们答复税务局', ['我们答复香港税务局就报税表发出的信件和问题。', '我们整理 0% 离岸豁免申请所需的证明材料。'])),
    extra='价格固定。不包含：公司税款、政府额外收费或罚款、牌照费用和银行费用。',
    count='一笔交易即银行对账单上的一行记录。', ask='咨询 Luminos 团队',
    m=dict(groups=['您的公司', '银行账户及客户支持', '记账、审计和报税'], inc='已包含', na='不包含',
        rows=[('公司注册及政府费用', ''), ('公司注册证明书及章程', ''), ('商业登记，每年办理', ''), ('香港注册地址', '申请时可选择 Luminos 提供的地址，或填写您在香港的合规注册地址。'), ('公司秘书', ''), ('周年申报及政府续期费用', '该申报每年更新公司资料。')],
        rows2=[('线上银行账户申请', '我们协助准备申请材料。各机构独立审批并按其标准收费。'), ('客户空间与文件', ''), ('WhatsApp 专人协助', '')],
        rows3=[('每月交易笔数', '一笔交易即银行对账单上的一行记录。'), ('根据对账单和发票记账', ''), ('年度账目及独立审计', ''), ('利得税报税表', ''), ('0% 离岸税务豁免申请', '适用于在香港以外进行的业务。豁免并非自动获得，须提出申请并经香港税务局批准。'), ('答复税务局的问题', '')]),
    page=dict(h='香港有限公司注册', p='三种方案，每年只付款一次，已含政府注册费用。', step='选择方案', stepp='选择方案，填写业务说明和电子邮箱。',
        desc='远程注册香港公司。比较三种年度方案：公司与银行账户，或包含记账、审计和报税的方案，每年 {} 美元起。', ld='{} · 一年'),
    faq=[(('注册公司需要多少钱？',), None, '“公司”方案每年 {0} 美元：我们为您注册公司、协助开立银行账户，并每年办理续期。含记账和审计的方案每年 {1} 美元，另含记账、年度审计和报税，每月最多 30 笔交易。业务量大的方案每年 {2} 美元，每月最多 100 笔交易。税款和政府额外收费另计。'),
         (('第二年包含哪些服务？',), '之后每年如何办理？', '方案每年按相同价格自动续期。我们提交周年申报表、续办商业登记，并持续提供注册地址和公司秘书。选择含记账和审计的方案，记账会继续，我们还负责审计和报税：首次约在公司成立 18 个月后。您可随时在客户空间停止续期。'),
         (('包含会计服务吗？',), None, '“公司 + 记账和审计”方案（每月最多 30 笔交易）和业务量大的方案（最多 100 笔）已包含。您只需在客户空间上传银行对账单和发票，我们负责记账、年度审计和报税。首次审计通常在公司成立约 18 个月后进行，届时方案仍有效即已包含。“公司”方案不含记账。如以后再加，我们会补做公司成立以来的账目，每补一年 {3} 美元。')]),
}
amount = G.amount
CATCH_UP = 1000  # USD for each year of accounting to catch up, when a client of the first offer adds the accounting later (owner, 30 December). Also written in client-companies.js.
LATE = {'en': ('Start at USD {0} and add the accounting later?', 'You can. But the first audit covers the whole period since the company was created, so we then have to catch up on the accounting: USD {2} for each year. With the USD {1} offer from the start, it is already up to date.'),
    'fr': ('Commencer à {0} USD et ajouter la comptabilité plus tard ?', 'C’est possible. Mais le premier audit porte sur toute la période depuis la création : nous devons alors rattraper la comptabilité, pour {2} USD par année à rattraper. Avec l’offre à {1} USD dès le début, elle est déjà à jour.'),
    'es': ('¿Empezar con {0} USD y añadir la contabilidad más tarde?', 'Es posible. Pero la primera auditoría abarca todo el período desde la constitución: entonces hay que poner al día la contabilidad, por {2} USD por cada año atrasado. Con la oferta de {1} USD desde el principio, ya está al día.'),
    'zh': ('先选 {0} 美元方案，以后再加记账？', '可以。但首次审计涵盖公司成立以来的整个期间，届时需要补做之前的账目，每补一年 {2} 美元。如果一开始就选择 {1} 美元方案，账目始终是最新的。')}
late = lambda lg: [x.format(amount(lg, price(1)), amount(lg, price(2)), amount(lg, CATCH_UP)) for x in LATE[lg]]
late_note = lambda lg: '<p class="offers-late"><b>{}</b> <span>{}</span></p>'.format(*late(lg))
price = lambda n: PRICES[PLANS[n - 1]]
link = lambda lg, n: f'/start?service=formation&amp;plan={PLANS[n - 1]}&amp;lang={lg}'

# "@": only for a client who takes the Luminos address (intake.js hides it otherwise)
li = lambda x: f'<li class="luminos-office-benefit">{x[1:]}</li>' if x[0] == '@' else f'<li>{x}</li>'

def includes(lg, n):
    """The complete list of an offer, written again each time: what the client gets the first year, then every year they pay again (owner)."""
    t = T[lg]; books = [t['acct'].format(LIMIT[n])] if n > 1 else []; tax = [t['audit1'], t['m']['rows3'][3][0], t['zero']] if n > 1 else []
    return [(t['first'], t['y1'], books), (t['then'], t['y2'], books + tax + ([t['m']['rows3'][5][0]] if n > 2 else []))]

def listing(lg, n):
    """Closed: the client clicks to unfold everything the offer includes (owner, 30 December)."""
    t = T[lg]
    return f'<details class="offer-all"><summary>{t["included"]}</summary>' + ''.join(
        f'<p class="offer-year"><span>{name}</span> <b><span>{amount(lg, price(n))}</span> <span>{t["usd"]}</span></b></p><ul class="offer-list">' + ''.join(li(x) for x in base) + ''.join(f'<li><b>{x}</b></li>' for x in more) + '</ul>'
        for name, base, more in includes(lg, n)) + (f'<span class="offer-no">{t["no"]}</span>' if n == 1 else '') + '</details>'

def work(lg):
    """How Luminos does it, by theme, once for the three offers."""
    t = T[lg]['work']; scope = dict(create=0, bank=0, renew=0, books=1, audit=1, tax=1, office=2)
    return ''.join(f'<div><h4>{t[k][0]} <small>{T[lg]["scope"][scope[k]]}</small></h4><ul>' + ''.join(li(x.format(f'{LIMIT[2]} {OR[lg]} {LIMIT[3]}')) for x in t[k][1]) + '</ul></div>' for k in t)

def rows(lg, checked):
    """The purchase: the three offers to choose from. A click unfolds the list of each one."""
    t = T[lg]; out = f'<legend>{t["legend"]}</legend>\n'
    for n in (1, 2, 3):
        out += f'''  <input class="bundle-radio" type="radio" name="duration" id="plan-{n}" value="{PLANS[n - 1]}" data-price="{price(n)}"{' checked' if n == checked else ''}>
  <label class="bundle-option{' is-best' if n == BEST else ''}" for="plan-{n}">
    {f'<span class="best-choice">{t["best"]}</span>' if n == BEST else ''}<span class="bundle-name">{t["names"][n - 1]}</span>
    <strong class="bundle-price"><span>{amount(lg, price(n))}</span> <small><span>{t["usd"]}</span> <span>{t["year"]}</span></small></strong>
    <span class="bundle-tag">{f'<b class="offer-pitch">{t["pitch"]}</b>' if n == BEST else ''}<span>{t["tags"][n - 1]}</span></span>
  </label>
  <div class="bundle-list" data-for="{n}">{listing(lg, n)}</div>
'''
    return out + f'  {late_note(lg)}\n  <span class="comparison-note">{t["yearly"]}</span>\n'

def cards(lg, more=''):
    """Hong Kong and pricing pages: one card for each offer, with its button and everything it includes."""
    t = T[lg]
    out = ''.join(f'''  <article class="offer{' is-best' if n == BEST else ''}" id="plan-{n}">{f'<span class="best-choice">{t["best"]}</span>' if n == BEST else ''}
    <h3>{t["names"][n - 1]}</h3>{f'<p class="offer-pitch">{t["pitch"]}</p>' if n == BEST else ''}<p class="offer-tag">{t["tags"][n - 1]}</p>
    <p class="offer-price">{amount(lg, price(n))} <small>{t["usd"]} {t["year"]}</small></p>
    <a class="bundle-cta" href="{link(lg, n)}" aria-label="{t["choose"]}{": " if lg != "fr" else " : "}{t["names"][n - 1]}">{t["choose"]}</a>{G.mark(G.under(lg, price(n)))}
    {listing(lg, n)}
  </article>
''' for n in (1, 2, 3))
    return f'''<!-- cards --><div class="offers">
{out}</div>
{late_note(lg)}<p class="offers-note">{t["yearly"]}</p>
<details class="offers-how"><summary>{t["how"]}</summary><div class="bundle-work">{work(lg)}</div></details>
{more}<!-- /cards -->'''

def matrix(lg):
    t, m = T[lg], T[lg]['m']
    yes, no = f'<span class="inc"><span class="sr">{m["inc"]}</span></span>', f'<span class="na"><span class="sr">{m["na"]}</span></span>'
    def row(label, help, cells):
        head = f'<details><summary>{label} <span aria-hidden="true">i</span></summary><p>{help}</p></details>' if help else label
        return f'<tr><th scope="row">{head}</th>' + ''.join(f'<td>{c}</td>' for c in cells) + '</tr>'
    group = lambda title, body: f'<tbody><tr><th colspan="4" scope="rowgroup"><span>{title}</span></th></tr>{body}</tbody>'
    cells3 = [[no, str(LIMIT[2]), str(LIMIT[3])]] + [[no, yes, yes]] * 4 + [[no, no, yes]]
    body = group(m['groups'][0], ''.join(row(*r, [yes] * 3) for r in m['rows'])) + group(m['groups'][1], ''.join(row(*r, [yes] * 3) for r in m['rows2'])) \
        + group(m['groups'][2], ''.join(row(*r, c) for r, c in zip(m['rows3'], cells3)))
    heads = ''.join(f'<th scope="col">{x}<small>{amount(lg, price(n))} {t["usd"]}</small></th>' for n, x in enumerate(t['short'], 1))
    buttons = ''.join(f'<a class="btn{"" if n == BEST else " dark"}" href="{link(lg, n)}">{t["short"][n - 1]}</a>' for n in (1, 2, 3))
    return f'''<section class="matrix" id="comparison" aria-label="{t["compare"]}">
<table><thead><tr><th scope="col">{t["compare"]}</th>{heads}</tr></thead>
{body}</table><p class="note">{t["extra"]}</p><div class="choice">{buttons}</div></section>'''

def swap(s, start, end, new, count=1):
    """Replaces from `start` to `end`, both included."""
    assert s.count(start) == count, (s.count(start), start)
    a = s.index(start); b = s.index(end, a) + len(end)
    return s[:a] + new + s[b:]

def offers(s, new):
    old = '<!-- cards -->' in s
    return swap(s, '<!-- cards -->' if old else '<fieldset class="plan-bundle">', '<!-- /cards -->' if old else '</fieldset>', new)

# In French the space before the question mark is sometimes a non-breaking one
plain = lambda x: re.sub(r'[\u00a0\u202f]', ' ', x)
spaces = lambda q: re.sub(r'(\\)?[ \u00a0\u202f]', '[ \u00a0\u202f]', re.escape(q))

def questions(s, lg):
    """The three questions about prices, on the page and in its structured data."""
    prices = [amount(lg, price(n)) for n in (1, 2, 3)] + [amount(lg, CATCH_UP)]; new = {}
    for olds, name, answer in T[lg]['faq']:
        for q in olds + ((name,) if name else ()): new[plain(q)] = (name or q, answer.format(*prices))
    for q, (name, answer) in new.items():
        # The link to the pricing page, at the end of an answer, stays
        s = re.sub(rf'<summary>{spaces(q)}</summary>(<(p|div)>)[^<]*(<a |</\2>)', lambda m: f'<summary>{name}</summary>{m[1]}{answer}{" " if m[3] == "<a " else ""}{m[3]}', s)
    def data(m):
        o = json.loads(m[1]); tight = '"@context":"' in m[1]
        def walk(x):
            if isinstance(x, list): [walk(v) for v in x]
            elif isinstance(x, dict):
                if x.get('@type') == 'Question' and plain(x['name']) in new:
                    x['name'], text = new[plain(x['name'])]; x['acceptedAnswer']['text'] = text
                if x.get('@type') == 'Service' and 'offers' in x and x.get('@id', '').rpartition('#')[2] in ('', 'formation-service'):
                    page = G.HOST + G.P(lg, '/pricing')
                    x['offers'] = [{'@type': 'Offer', 'price': str(price(n)), 'priceCurrency': 'USD', 'name': T[lg]['page']['ld'].format(T[lg]['names'][n - 1]), 'url': f'{page}#plan-{n}'} for n in (1, 2, 3)]
                [walk(v) for v in x.values()]
        walk(o)
        if '@graph' in o: o['@graph'] = [n for n in o['@graph'] if not n.get('@id', '').endswith('#formation-two-years')]
        else: o['description'] = T[lg]['page']['desc'].format(prices[0])
        return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False, separators=(',', ':') if tight else (', ', ': ')) + '</script>'
    return re.sub(r'<script type="application/ld\+json">(.*?)</script>', data, s, flags=re.S)

def hong_kong(lg):
    t = T[lg]; f = G.file(lg, 'hong-kong'); s = f.read_text()
    a = s.index('<section class="section pricing" id="pricing">'); b = s.index('</section>', a); p = s[a:b]
    p = re.sub(r'(<p class="eyebrow">[^<]*</p>)<h2>[^<]*</h2><p class="section-intro">[^<]*</p>', lambda m: f'{m[1]}<h2>{t["title"]}</h2><p class="section-intro">{t["intro"]}</p>', p)
    p = offers(p, cards(lg))
    p = re.sub(r'(<p class="pricing-note">)[^<]*(<a [^>]*>)[^<]*', lambda m: f'{m[1]}{t["extra"]} {m[2]}{t["ask"]}', p)
    p = re.sub(r'(<a class="text-link" href="[^"]*pricing"[^>]*>)[^<]*', lambda m: m[1] + t['compare'], p)
    f.write_text(questions(s[:a] + p + s[b:], lg).replace('plan-rates.css?v=offers-3', 'plan-rates.css?v=offers-4'))

def pricing(lg):
    t, g = T[lg], T[lg]['page']; f = G.file(lg, 'pricing'); s = f.read_text(); desc = g['desc'].format(amount(lg, price(1)))
    s = re.sub(r'(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]*', lambda m: m[1] + desc, s)
    s = re.sub(r'(<section class="intro"><h1>)[^<]*(</h1><p>)[^<]*', lambda m: m[1] + g['h'] + m[2] + g['p'], s)
    s = offers(s, cards(lg, f'<a class="compare" href="#comparison">{t["compare"]}</a>\n'))
    s = swap(s, '<section class="matrix"', '</section>', matrix(lg))
    a = s.index('class="steps"'); s = s[:a] + re.sub(r'<h3>[^<]*</h3><p>[^<]*</p>', lambda m: f'<h3>{g["step"]}</h3><p>{g["stepp"]}</p>', s[a:], count=1)
    s = s.replace('plan-rates.css?v=offers-3', 'plan-rates.css?v=offers-4').replace('formation-pricing.js?v=offers-2', 'formation-pricing.js?v=offers-3')
    f.write_text(questions(s, lg))

def purchase():
    """/formation: one page in English. The other languages are lines of the dictionary in flow-language.js."""
    f = R / 'formation.html'; s = f.read_text()
    s = swap(s, '<fieldset class="plan-bundle">', '</fieldset>', f'<fieldset class="plan-bundle">{rows("en", 1)}</fieldset>')
    if '<!-- offers -->' not in s: s = swap(s, '<details class="included-details">', '<p id="plan-total"', '<!-- offers --><!-- /offers -->\n<p id="plan-total"')
    s = swap(s, '<!-- offers -->', '<!-- /offers -->', f'<!-- offers --><p class="offer-extra">{T["en"]["extra"]}</p><!-- /offers -->')
    s = re.sub(r'(plan-rates\.css|flow-language\.js)\?v=offers-3', r'\1?v=offers-4', s)
    f.write_text(s)
    # The words of the page, in the order of the languages
    def words(lg):
        t = T[lg]; out = [t['legend'], t['best'], t['pitch'], *late(lg), t['yearly'], t['extra'], t['title'], t['usd'], t['year'], t['included'], t['no'], *t['names'], *t['tags']]
        for n in (1, 2, 3): out += [amount(lg, price(n))] + [x.lstrip('@') for name, base, more in includes(lg, n) for x in [name] + base + more]
        return out
    lines = '\n'.join(dict.fromkeys('|'.join(x) for x in zip(*(words(lg) for lg in G.LANGS))))
    assert all(line.count('|') == 3 for line in lines.split('\n')) and '`' not in lines
    f = R / 'flow-language.js'; s = f.read_text(); start, end = '  // offers: written by scripts/build_offers.py\n', '  // /offers\n'
    block = f'{start}  for (const line of `{lines}`.split(\'\\n\')) dictionary.set(line.split(\'|\')[0], line.split(\'|\'));\n{end}'
    if start in s: s = swap(s, start, end, block)
    else:
        anchor = '  for (const row of window.luminosHomeTranslations'; assert s.count(anchor) == 1; s = s.replace(anchor, block + anchor)
    f.write_text(s)

if __name__ == '__main__':
    for lg in G.LANGS: hong_kong(lg); pricing(lg)
    purchase()
