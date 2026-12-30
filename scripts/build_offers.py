"""The three yearly Hong Kong offers (owner's decision, 30 December 2026).

Essential = the company and help with the bank account. Complete = the same, plus accounting, audit and tax return.
Growth = the same for more transactions, plus the questions of the tax office. One payment a year, renewed automatically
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

T = {
'en': dict(
    names=['Essential', 'Complete', 'Growth'], choose='Choose {}', legend='Choose your offer', best='Recommended', usd='USD', year='a year', month='that is USD {} a month',
    tags=['Company and bank account', 'With accounting, audit and tax', 'Up to 100 transactions a month'],
    title='Choose your offer', intro='One payment a year, everything handled by our team.',
    yearly='One payment a year. Your offer renews automatically every year at the same price, and you can stop the renewal at any time.',
    sums=['We create your company, help you open your online bank account and renew your company every year.',
          'You drop your bank statements and invoices in your dashboard. We do everything else: company, accounting, audit and taxes.',
          'Everything in Complete, for a busier company, and we answer the questions of the Hong Kong tax office for you.'],
    more='See all the work we do', compare='Compare the offers', free='Not included',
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
    faq=[(('How much does it cost to set up a company?',), None, 'The Essential offer costs USD {0} a year: we create your company, help you open your bank account and renew the company every year. The Complete offer costs USD {1} a year and adds accounting, the annual audit and the tax return. The Growth offer costs USD {2} a year, for up to 100 transactions a month. Taxes and any additional government fees are extra.'),
         (('What does the second year cover?',), 'What happens the following years?', 'Your offer renews automatically every year at the same price. We file the annual return, renew the Business Registration and keep your address and company secretary. With Complete and Growth, the accounting, the audit and the tax return continue too. You can stop the renewal at any time in your client space.'),
         (('Is accounting included?',), None, 'Yes, in the Complete offer (up to 30 transactions a month) and the Growth offer (up to 100). You drop your bank statements and invoices in your dashboard, and we do the accounting, the annual audit and the tax return. The first audit usually comes about 18 months after the company is created: it is included if your offer is active at that time. The Essential offer has no accounting.')]),
'fr': dict(
    names=['Essentielle', 'Complète', 'Croissance'], choose='Choisir l’offre {}', legend='Choisissez votre offre', best='Recommandée', usd='USD', year='par an', month='soit {} USD par mois',
    tags=['Société et compte bancaire', 'Avec comptabilité, audit et impôts', 'Jusqu’à 100 opérations par mois'],
    title='Choisissez votre offre', intro='Un seul paiement par an, notre équipe s’occupe de tout.',
    yearly='Un seul paiement par an. Votre offre se renouvelle automatiquement chaque année, au même prix, et vous pouvez arrêter le renouvellement à tout moment.',
    sums=['Nous créons votre société, nous vous aidons à ouvrir votre compte bancaire en ligne et nous renouvelons la société chaque année.',
          'Vous déposez vos relevés bancaires et vos factures dans votre espace client. Nous faisons tout le reste : société, comptabilité, audit et impôts.',
          'Tout ce que contient l’offre Complète, pour une société plus active, et nous répondons aux questions de l’administration fiscale à votre place.'],
    more='Voir tout le travail que nous faisons', compare='Comparer les offres', free='Non inclus',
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
    faq=[(('Combien coûte la création d’une société ?',), None, 'L’offre Essentielle coûte {0} USD par an : nous créons votre société, nous vous aidons à ouvrir votre compte bancaire et nous renouvelons la société chaque année. L’offre Complète coûte {1} USD par an et ajoute la comptabilité, l’audit annuel et la déclaration d’impôt. L’offre Croissance coûte {2} USD par an, jusqu’à 100 opérations par mois. Les impôts et les frais supplémentaires du gouvernement sont en plus.'),
         (('Que comprend la deuxième année ?',), 'Que se passe-t-il les années suivantes ?', 'Votre offre se renouvelle automatiquement chaque année, au même prix. Nous déposons la déclaration annuelle, nous renouvelons le Business Registration et nous gardons votre adresse et votre secrétaire de société. Avec les offres Complète et Croissance, la comptabilité, l’audit et la déclaration d’impôt continuent aussi. Vous pouvez arrêter le renouvellement à tout moment dans votre espace client.'),
         (('La comptabilité est-elle incluse ?',), None, 'Oui, dans l’offre Complète (jusqu’à 30 opérations par mois) et dans l’offre Croissance (jusqu’à 100). Vous déposez vos relevés bancaires et vos factures dans votre espace client, et nous faisons la comptabilité, l’audit annuel et la déclaration d’impôt. Le premier audit arrive en général environ 18 mois après la création : il est inclus si votre offre est active à ce moment-là. L’offre Essentielle ne comprend pas la comptabilité.')]),
'es': dict(
    names=['Esencial', 'Completa', 'Crecimiento'], choose='Elegir la oferta {}', legend='Elija su oferta', best='Recomendada', usd='USD', year='al año', month='{} USD al mes',
    tags=['Empresa y cuenta bancaria', 'Con contabilidad, auditoría e impuestos', 'Hasta 100 movimientos al mes'],
    title='Elija su oferta', intro='Un solo pago al año, nuestro equipo se ocupa de todo.',
    yearly='Un solo pago al año. Su oferta se renueva automáticamente cada año, al mismo precio, y puede detener la renovación cuando quiera.',
    sums=['Creamos su empresa, le ayudamos a abrir su cuenta bancaria en línea y renovamos la empresa cada año.',
          'Usted sube sus extractos bancarios y sus facturas a su espacio de cliente. Nosotros hacemos todo lo demás: empresa, contabilidad, auditoría e impuestos.',
          'Todo lo de la oferta Completa, para una empresa con más actividad, y respondemos por usted a las preguntas de la administración fiscal.'],
    more='Ver todo el trabajo que hacemos', compare='Comparar las ofertas', free='No incluido',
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
    faq=[(('¿Cuánto cuesta constituir una empresa?',), None, 'La oferta Esencial cuesta {0} USD al año: creamos su empresa, le ayudamos a abrir su cuenta bancaria y renovamos la empresa cada año. La oferta Completa cuesta {1} USD al año y añade la contabilidad, la auditoría anual y la declaración de impuestos. La oferta Crecimiento cuesta {2} USD al año, hasta 100 movimientos al mes. Los impuestos y las tasas adicionales del gobierno van aparte.'),
         (('¿Qué incluye el segundo año?',), '¿Qué pasa los años siguientes?', 'Su oferta se renueva automáticamente cada año, al mismo precio. Presentamos la declaración anual, renovamos el Business Registration y mantenemos su domicilio y su secretario societario. Con las ofertas Completa y Crecimiento, la contabilidad, la auditoría y la declaración de impuestos también continúan. Puede detener la renovación cuando quiera en su espacio de cliente.'),
         (('¿Está incluida la contabilidad?',), None, 'Sí, en la oferta Completa (hasta 30 movimientos al mes) y en la oferta Crecimiento (hasta 100). Usted sube sus extractos bancarios y sus facturas a su espacio de cliente, y nosotros hacemos la contabilidad, la auditoría anual y la declaración de impuestos. La primera auditoría suele llegar unos 18 meses después de la constitución: está incluida si su oferta está activa en ese momento. La oferta Esencial no incluye contabilidad.')]),
'zh': dict(
    names=['基础方案', '全包方案', '成长方案'], choose='选择{}', legend='选择您的方案', best='推荐', usd='美元', year='每年', month='合每月 {} 美元',
    tags=['公司与银行账户', '含记账、审计和报税', '每月最多 100 笔交易'],
    title='选择您的方案', intro='每年只付款一次，其余由我们的团队办理。',
    yearly='每年只付款一次。方案每年按相同价格自动续期，您可随时停止续期。',
    sums=['我们为您注册公司、协助开立线上银行账户，并每年为公司办理续期。',
          '您只需在客户空间上传银行对账单和发票，其余全部由我们办理：公司、记账、审计和报税。',
          '包含全包方案的全部服务，适合业务更多的公司，并由我们代您答复香港税务局的问题。'],
    more='查看我们的全部工作', compare='比较方案', free='不包含',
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
        desc='远程注册香港公司。比较三种年度方案：公司与银行账户，或包含记账、审计和报税的全包方案，每年 {} 美元起。', ld='{} · 一年'),
    faq=[(('注册公司需要多少钱？',), None, '基础方案每年 {0} 美元：我们为您注册公司、协助开立银行账户，并每年办理续期。全包方案每年 {1} 美元，另含记账、年度审计和报税。成长方案每年 {2} 美元，每月最多 100 笔交易。税款和政府额外收费另计。'),
         (('第二年包含哪些服务？',), '之后每年如何办理？', '方案每年按相同价格自动续期。我们提交周年申报表、续办商业登记，并持续提供注册地址和公司秘书。选择全包方案或成长方案，记账、审计和报税也会继续。您可随时在客户空间停止续期。'),
         (('包含会计服务吗？',), None, '全包方案（每月最多 30 笔交易）和成长方案（最多 100 笔）已包含。您只需在客户空间上传银行对账单和发票，我们负责记账、年度审计和报税。首次审计通常在公司成立约 18 个月后进行，届时方案仍有效即已包含。基础方案不含记账。')]),
}
HOLDS = {1: ['create', 'bank', 'renew'], 2: ['create', 'bank', 'renew', 'books', 'audit', 'tax'], 3: ['create', 'bank', 'renew', 'books', 'audit', 'tax', 'office']}
amount = G.amount
price = lambda n: PRICES[PLANS[n - 1]]
monthly = lambda n: (price(n) + 6) // 12
link = lambda lg, n: f'/start?service=formation&amp;plan={PLANS[n - 1]}&amp;lang={lg}'

# "@": only for a client who takes the Luminos address (intake.js hides it otherwise)
li = lambda x: f'<li class="luminos-office-benefit">{x[1:]}</li>' if x[0] == '@' else f'<li>{x}</li>'

def work(lg, n):
    """Everything Luminos does in this offer, by theme."""
    t = T[lg]['work']
    return ''.join(f'<div><h4>{t[k][0]}</h4><ul>' + ''.join(li(x.format(LIMIT.get(n, ''))) for x in t[k][1]) + '</ul></div>' for k in HOLDS[n])

def rows(lg, checked):
    """The three offers to choose from."""
    t = T[lg]; out = f'<legend>{t["legend"]}</legend>\n'
    for n in (1, 2, 3):
        out += f'''  <input class="bundle-radio" type="radio" name="duration" id="plan-{n}" value="{PLANS[n - 1]}" data-price="{price(n)}"{' checked' if n == checked else ''}>
  <label class="bundle-option" for="plan-{n}">
    {f'<span class="best-choice">{t["best"]}</span>' if n == BEST else ''}<span class="bundle-name">{t["names"][n - 1]}</span>
    <span class="bundle-tag">{t["tags"][n - 1]}</span>
    <strong class="bundle-price"><span>{amount(lg, price(n))}</span> <small><span>{t["usd"]}</span> <span>{t["year"]}</span></small></strong>
    <span class="bundle-month">{t["month"].format(amount(lg, monthly(n)))}</span>
  </label>
'''
    return out + f'  <span class="comparison-note">{t["yearly"]}</span>\n'

def fieldset(lg, more=''):
    t = T[lg]
    panels = ''.join(f'''    <div class="bundle-panel" data-years="{n}">
      <a class="bundle-cta" href="{link(lg, n)}">{t["choose"].format(t["names"][n - 1])}</a>{G.mark(G.under(lg, price(n)))}
      <p>{t["sums"][n - 1]}</p>
      <div class="bundle-work" data-short="0" data-more="{t["more"]}">{work(lg, n)}</div>
    </div>
''' for n in (1, 2, 3))
    return f'<fieldset class="plan-bundle">{rows(lg, BEST)}  <div class="bundle-details" aria-live="polite">\n{panels}  </div>\n{more}</fieldset>'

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
    heads = ''.join(f'<th scope="col">{x}<small>{amount(lg, price(n))} {t["usd"]}</small></th>' for n, x in enumerate(t['names'], 1))
    buttons = ''.join(f'<a class="btn{"" if n == BEST else " dark"}" href="{link(lg, n)}">{t["choose"].format(t["names"][n - 1])}</a>' for n in (1, 2, 3))
    return f'''<section class="matrix" id="comparison" aria-label="{t["compare"]}">
<table><thead><tr><th scope="col">{t["compare"]}</th>{heads}</tr></thead>
{body}</table><p class="note">{t["extra"]}</p><div class="choice">{buttons}</div></section>'''

def swap(s, start, end, new, count=1):
    """Replaces from `start` to `end`, both included."""
    assert s.count(start) == count, (s.count(start), start)
    a = s.index(start); b = s.index(end, a) + len(end)
    return s[:a] + new + s[b:]

def questions(s, lg):
    """The three questions about prices, on the page and in its structured data."""
    prices = [amount(lg, price(n)) for n in (1, 2, 3)]; new = {}
    for olds, name, answer in T[lg]['faq']:
        for q in olds + ((name,) if name else ()): new[q] = (name or q, answer.format(*prices))
    for q, (name, answer) in new.items():
        # The link to the pricing page, at the end of an answer, stays
        s = re.sub(rf'<summary>{re.escape(q)}</summary>(<(p|div)>)[^<]*(<a |</\2>)', lambda m: f'<summary>{name}</summary>{m[1]}{answer}{" " if m[3] == "<a " else ""}{m[3]}', s)
    def data(m):
        o = json.loads(m[1]); tight = '"@context":"' in m[1]
        def walk(x):
            if isinstance(x, list): [walk(v) for v in x]
            elif isinstance(x, dict):
                if x.get('@type') == 'Question' and x['name'] in new:
                    x['name'], text = new[x['name']]; x['acceptedAnswer']['text'] = text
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
    p = swap(p, '<fieldset class="plan-bundle">', '</fieldset>', fieldset(lg))
    p = re.sub(r'(<p class="pricing-note">)[^<]*(<a [^>]*>)[^<]*', lambda m: f'{m[1]}{t["extra"]} {m[2]}{t["ask"]}', p)
    p = re.sub(r'(<a class="text-link" href="[^"]*pricing"[^>]*>)[^<]*', lambda m: m[1] + t['compare'], p)
    f.write_text(questions(s[:a] + p + s[b:], lg).replace('plan-rates.css?v=bundle-rows', 'plan-rates.css?v=offers-1'))

def pricing(lg):
    t, g = T[lg], T[lg]['page']; f = G.file(lg, 'pricing'); s = f.read_text(); desc = g['desc'].format(amount(lg, price(1)))
    s = re.sub(r'(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]*', lambda m: m[1] + desc, s)
    s = re.sub(r'(<section class="intro"><h1>)[^<]*(</h1><p>)[^<]*', lambda m: m[1] + g['h'] + m[2] + g['p'], s)
    s = swap(s, '<fieldset class="plan-bundle">', '</fieldset>', fieldset(lg, f'  <a class="compare" href="#comparison">{t["compare"]}</a>\n'))
    s = swap(s, '<section class="matrix"', '</section>', matrix(lg))
    a = s.index('class="steps"'); s = s[:a] + re.sub(r'<h3>[^<]*</h3><p>[^<]*</p>', lambda m: f'<h3>{g["step"]}</h3><p>{g["stepp"]}</p>', s[a:], count=1)
    s = s.replace('plan-rates.css?v=bundle-rows', 'plan-rates.css?v=offers-1').replace('formation-pricing.css?v=formation-plans', 'formation-pricing.css?v=offers-1').replace('formation-pricing.js?v=bundle-1', 'formation-pricing.js?v=offers-1')
    f.write_text(questions(s, lg))

def purchase():
    """/formation: one page in English. The other languages are lines of the dictionary in flow-language.js."""
    f = R / 'formation.html'; s = f.read_text()
    s = swap(s, '<fieldset class="plan-bundle">', '</fieldset>', f'<fieldset class="plan-bundle">{rows("en", 1)}</fieldset>')
    if '<!-- offers -->' not in s: s = swap(s, '<details class="included-details">', '<p id="plan-total"', '<!-- offers --><!-- /offers -->\n<p id="plan-total"')
    s = swap(s, '<!-- offers -->', '<!-- /offers -->', '<!-- offers -->' + ''.join(f'<details class="included-details" data-offer="{PLANS[n - 1]}"{"" if n == 1 else " hidden"}><summary>{T["en"]["more"]}</summary><div class="bundle-work">{work("en", n)}</div></details>' for n in (1, 2, 3))
        + f'<p class="offer-extra">{T["en"]["extra"]}</p><!-- /offers -->')
    f.write_text(s)
    # The words of the page, in the order of the languages
    def words(lg):
        t = T[lg]; out = [t['legend'], t['best'], t['more'], t['yearly'], t['extra'], t['title'], t['usd'], t['year'], *t['names'], *t['tags']]
        for n in (1, 2, 3): out += [amount(lg, price(n)), t['month'].format(amount(lg, monthly(n)))]
        for k, (head, items) in t['work'].items(): out += [head] + [x.lstrip('@').format(LIMIT[n]) for x in items for n in ((2, 3) if '{}' in x else (2,))]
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
