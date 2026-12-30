(() => {
  const picker = document.querySelector('.locale-picker select');
  const publicLang = document.documentElement.dataset.publicLang;
  if (!picker && !publicLang) return;
  const languages = ['en','fr','es','zh'];
  const flags = ['🇬🇧','🇫🇷','🇪🇸','🇨🇳'];
  const names = ['English','Français','Español','中文'];
  if (picker) flags.forEach((flag, i) => {
    const option = new Option(flag, languages[i]);
    option.setAttribute('aria-label', names[i]);
    option.lang = languages[i];
    picker.add(option);
  });
  const dictionary = new Map(`Continue your application|Continuer votre dossier|Continúe su expediente|继续您的申请
A question? WhatsApp|Une question ? WhatsApp|¿Una pregunta? WhatsApp|有疑问？WhatsApp
Payment received|Paiement reçu|Pago recibido|已收到付款
Payment email|Adresse e-mail du paiement|Correo utilizado para el pago|付款时使用的邮箱
Code from your email|Code reçu par e-mail|Código recibido por correo|邮件中的验证码
Continue with code|Continuer avec le code|Continuar con el código|使用验证码继续
Email me a secure link|Recevoir un lien sécurisé par e-mail|Recibir un enlace seguro por correo|通过邮件接收安全链接
Sign in with my password|Me connecter avec mon mot de passe|Iniciar sesión con mi contraseña|使用密码登录
Continue with Google or another email|Continuer avec Google ou une autre adresse e-mail|Continuar con Google u otro correo|使用 Google 或其他邮箱继续
Continue to my dashboard|Ouvrir mon espace client|Abrir mi espacio de cliente|进入我的客户中心
Create your password|Créez votre mot de passe|Cree su contraseña|设置您的密码
Create a password to access your company file.|Créez un mot de passe pour accéder à votre dossier.|Cree una contraseña para acceder a su expediente.|请设置密码以访问您的公司档案。
Enter the code from your payment email to create your password and open your company file. If you already have a password, sign in below.|Entrez le code reçu par e-mail après votre paiement pour ouvrir votre dossier et envoyer vos documents. Si vous avez déjà un mot de passe, connectez-vous plus bas.|Introduzca el código que recibió por correo tras el pago para abrir su expediente y enviar sus documentos. Si ya tiene contraseña, inicie sesión más abajo.|请输入付款后邮件中的验证码，以打开您的档案并上传文件。如已有密码，请在下方登录。
Your payment is being confirmed|Votre paiement est en cours de confirmation|Estamos confirmando su pago|正在确认您的付款
This page continues by itself, usually within a few seconds. Do not pay again.|Cette page continue toute seule, en général en quelques secondes. Ne payez pas une deuxième fois.|Esta página continúa sola, normalmente en unos segundos. No pague otra vez.|本页会自动继续，通常只需几秒。请勿重复付款。
Your bank is taking longer. Do not pay again: you will receive an email as soon as the payment is confirmed.|Votre banque prend plus de temps. Ne payez pas une deuxième fois : vous recevrez un e-mail dès que le paiement sera confirmé.|Su banco tarda más. No pague otra vez: recibirá un correo en cuanto se confirme el pago.|银行处理时间较长。请勿重复付款：付款确认后您会收到邮件。
No confirmed payment was found for this email. Use the email from checkout.|Aucun paiement confirmé pour cette adresse. Utilisez l’adresse saisie au moment du paiement.|No hay ningún pago confirmado con este correo. Use el correo del pago.|未找到该邮箱的付款。请使用付款时填写的邮箱。
This payment is already used by another account. Sign in with that account.|Ce paiement est déjà utilisé par un autre compte. Connectez-vous avec ce compte.|Este pago ya lo usa otra cuenta. Inicie sesión con esa cuenta.|该付款已用于另一个账户。请使用该账户登录。
Your dashboard could not open. Please try again.|Votre espace client n’a pas pu s’ouvrir. Réessayez.|No se pudo abrir su espacio de cliente. Inténtelo de nuevo.|无法打开客户中心，请重试。
Your secure link is ready.|Votre lien sécurisé est prêt.|Su enlace seguro está listo.|您的安全链接已就绪。
This link has expired. Request a new link below.|Ce lien a expiré. Demandez un nouveau lien ci-dessous.|Este enlace ha caducado. Solicite uno nuevo abajo.|该链接已过期，请在下方重新获取。
Check the code or request a new link.|Vérifiez le code ou demandez un nouveau lien.|Compruebe el código o solicite un nuevo enlace.|请检查验证码或重新获取链接。
Check your inbox for your secure sign-in link.|Consultez votre boîte mail : le lien de connexion y est.|Revise su correo: le hemos enviado el enlace de acceso.|请查收邮件中的安全登录链接。
Email me one reminder if I don’t finish.|Envoyez-moi un rappel si je ne termine pas.|Envíenme un recordatorio si no termino.|如果我未完成，请发送一次邮件提醒。
Renew for one year|Renouveler pour un an|Renovar por un año|续期一年
Includes your annual return filing, business registration renewal, registered address and company secretary for one year.|Comprend le dépôt de la déclaration annuelle, le renouvellement de l’enregistrement commercial, le siège social et le secrétaire de société pour un an.|Incluye la declaración anual, la renovación del registro comercial, el domicilio social y la secretaría societaria durante un año.|包括提交周年申报表、续办商业登记，以及一年的注册地址及公司秘书服务。
Guides|Guides|Guías|指南
Sign in|Se connecter|Iniciar sesión|登录
← Back to site|← Retour au site|← Volver al sitio|← 返回网站
Start your project|Démarrez votre projet|Inicie su proyecto|开始您的项目
What does your business do?|Quelle est votre activité ?|¿A qué se dedica su empresa?|您的公司从事什么业务？
Tell us which products you sell or services you offer.|Quels produits vendez-vous ou quels services proposez-vous ?|¿Qué productos vende o qué servicios ofrece?|请介绍您销售的产品或提供的服务。
For example, I sell home accessories online.|Par exemple, je vends des accessoires de maison en ligne.|Por ejemplo, vendo accesorios para el hogar por internet.|例如，我在网上销售家居用品。
Continue →|Continuer →|Continuar →|继续 →
What’s your email address?|Quelle est votre adresse e-mail ?|¿Cuál es su correo electrónico?|您的电子邮箱是什么？
👉 We need your email address to save your answers and complete your application. You can edit your answers later.|👉 Nous avons besoin de votre adresse mail pour sauvegarder vos réponses et finaliser votre dossier. Vous pourrez modifier vos réponses plus tard.|👉 Necesitamos su dirección de correo electrónico para guardar sus respuestas y completar su solicitud. Podrá modificar sus respuestas más adelante.|👉 我们需要您的电子邮箱来保存您的回答并完成您的申请。您可以稍后修改答案。
Back|Retour|Volver|返回
← Back|← Retour|← Volver|← 返回
First, choose a country.|Choisissez d’abord un pays.|Primero, elija un país.|请先选择国家或地区。
Hong Kong|Hong Kong|Hong Kong|香港
China|Chine|China|中国内地
Company formation and renewal|Création et renouvellement de société|Constitución y renovación de sociedad|公司注册与年审
Company, renewal and visas|Société, renouvellement et visas|Sociedad, renovación y visados|公司注册、年审与签证
Create my company in Hong Kong|Créer mon entreprise à Hong Kong|Crear mi empresa en Hong Kong|在香港注册我的公司
Renew my Hong Kong company|Renouveler mon entreprise à Hong Kong|Renovar mi empresa en Hong Kong|为我的香港公司办理年审
Create my company in China|Créer mon entreprise en Chine|Crear mi empresa en China|在中国内地注册我的公司
Renew my company in China|Renouveler mon entreprise en Chine|Renovar mi empresa en China|为我的中国内地公司办理年审
Get a China visa|Obtenir un visa pour la Chine|Obtener un visado para China|办理中国签证
How can we help?|Quel est votre projet ?|¿Cómo podemos ayudarle?|您需要哪项服务？
Choose your project to see what’s included.|Choisissez votre projet pour découvrir les prestations.|Elija su proyecto para ver qué incluye.|请选择项目以查看所含服务。
Create a company|Créer une société|Crear una sociedad|成立公司
Create a company in Hong Kong|Créer une société à Hong Kong|Crear una sociedad en Hong Kong|在香港成立公司
Start online, from anywhere|En ligne, depuis n’importe où|En línea, desde cualquier lugar|在线办理，不受地点限制
Create a company in mainland China|Créer une société en Chine continentale|Crear una sociedad en China continental|在中国内地成立公司
Tailored quote|Devis sur mesure|Presupuesto a medida|按项目报价
Business, tourism or family|Affaires, tourisme ou famille|Negocios, turismo o familia|商务、旅游或探亲
Message us on WhatsApp|Écrivez-nous sur WhatsApp|Escríbanos por WhatsApp|通过 WhatsApp 联系我们
Ask about renewal on WhatsApp|Parler du renouvellement sur WhatsApp|Consultar la renovación por WhatsApp|通过 WhatsApp 咨询年审
Renew via WhatsApp|Renouveler sur WhatsApp|Renovar por WhatsApp|通过 WhatsApp 办理年审
Renew my company|Renouveler ma société|Renovar mi sociedad|公司年审
Hong Kong company formation|Création de société à Hong Kong|Constitución de sociedad en Hong Kong|成立香港公司
Choose your registered address|Choisissez votre siège social|Elija su domicilio social|选择公司注册地址
Registered office|Siège social|Domicilio social|注册地址
Use the Luminos address|Utiliser l’adresse de Luminos|Usar la dirección de Luminos|使用 Luminos 地址
Offered|Offert|Gratis|免费
Use my own Hong Kong address|Utiliser ma propre adresse à Hong Kong|Usar mi dirección en Hong Kong|使用我自己的香港地址
Your registered office must be in Hong Kong and able to receive official mail.|Votre siège doit être situé à Hong Kong et pouvoir recevoir le courrier officiel.|El domicilio debe estar en Hong Kong y poder recibir correo oficial.|注册地址必须位于香港，并可接收官方信件。
Continue to plans →|Choisir ma formule →|Elegir mi plan →|选择方案 →
Company set up, or 100% refunded|Société créée ou 100 % remboursé|Empresa creada o 100 % reembolsado|公司未能成立，100% 退款
If your company is not created, we give you back everything, official fees included.|Si votre société n’est pas créée, nous vous rendons tout, frais officiels compris.|Si su empresa no se crea, le devolvemos todo, tasas oficiales incluidas.|如果公司未能成立，我们将全额退款，包括政府费用。
See the conditions|Voir les conditions|Ver las condiciones|查看条件
Choose your plan|Choisissez votre formule|Elija su plan|选择您的方案
USD|USD|USD|美元
Registered address|Domiciliation|Domicilio social|注册地址
Included|Inclus|Incluido|已包含
Your own address|Votre propre adresse|Su propia dirección|您自己的地址
Continue to checkout →|Continuer vers le paiement →|Continuar al pago →|继续付款 →
Contact the team ↗|Contacter l’équipe ↗|Contactar al equipo ↗|联系团队 ↗
Opening secure checkout…|Ouverture du paiement sécurisé…|Abriendo el pago seguro…|正在打开安全付款页面…
Checkout could not open. Please try again.|Le paiement n’a pas pu s’ouvrir. Réessayez.|No se pudo abrir el pago. Inténtelo de nuevo.|无法打开付款页面，请重试。
Saving your email…|Enregistrement de votre e-mail…|Guardando su correo…|正在保存您的邮箱…
Your email could not be saved. Please try again.|Impossible d’enregistrer votre e-mail. Réessayez.|No se pudo guardar su correo. Inténtelo de nuevo.|无法保存您的邮箱，请重试。
Please allow session storage to continue.|Autorisez le stockage de session pour continuer.|Permita el almacenamiento de sesión para continuar.|请启用会话存储以继续。
Renew your Hong Kong company|Renouvelez votre société à Hong Kong|Renueve su sociedad en Hong Kong|办理香港公司年审
Keep your existing company’s registration and records up to date. Luminos handles the annual filing and renews your registered address and company secretary for the year.|Gardez votre société à jour. Luminos dépose la déclaration annuelle et renouvelle votre domiciliation et votre secrétariat de société pour un an.|Mantenga sus registros al día. Luminos presenta la declaración anual y renueva el domicilio y el secretario de su sociedad por un año.|保持公司登记及记录有效。Luminos 负责递交周年申报表，并续办一年的注册地址和公司秘书服务。
Ask about renewal on WhatsApp|Parler du renouvellement sur WhatsApp|Consultar la renovación por WhatsApp|通过 WhatsApp 咨询年审
What annual renewal includes|Ce que comprend le renouvellement annuel|Qué incluye la renovación anual|年度续期包含的服务
Filing the annual return and covering government renewal fees.|Dépôt de la déclaration annuelle et frais officiels de renouvellement.|Presentación de la declaración anual y tasas oficiales de renovación.|递交周年申报表及政府续期费用。
Renewing the Business Registration, registered address and company secretary.|Renouvellement du registre commercial, du siège et du secrétaire de société.|Renovación del registro comercial, el domicilio y el secretario societario.|续办商业登记、注册地址及公司秘书服务。
Updating your company documents, with progress updates in your client portal.|Mise à jour des documents et suivi dans votre espace client.|Actualización de documentos y seguimiento en su portal de cliente.|更新公司文件，并在客户门户查看进度。
What we need from you|Ce que vous devez préparer|Qué debe preparar|您需要准备的资料
Have your company name, incorporation date and latest records ready. Tell us about any changes to directors, shareholders or addresses so we can prepare the filing. Accounting, audit and tax work are quoted separately.|Préparez le nom de votre société, sa date de création et ses derniers documents. Signalez les changements de dirigeants, d’actionnaires ou d’adresse. Comptabilité, audit et fiscalité sur devis.|Prepare el nombre, la fecha de constitución y los últimos documentos. Indique cambios de administradores, accionistas o dirección. Los servicios contables, fiscales y de auditoría se cotizan aparte.|请准备公司名称、成立日期及最新文件，并告知董事、股东或地址变更情况。会计、审计和税务服务另行报价。
Create your Hong Kong company|Créez votre société à Hong Kong|Cree su sociedad en Hong Kong|成立您的香港公司
Start my application →|Démarrer ma demande →|Iniciar mi solicitud →|开始申请 →
Set up a Hong Kong limited company to sign contracts and invoice customers in its own name. Luminos prepares the paperwork and files your application.|Créez une société à Hong Kong pour signer vos contrats et facturer au nom de l’entreprise. Luminos prépare et dépose votre dossier.|Constituya una sociedad en Hong Kong para firmar contratos y facturar a su nombre. Luminos prepara y presenta la solicitud.|成立香港有限公司，以公司名义签约及开具发票。Luminos 为您准备文件并提交申请。
What the formation package covers|Ce que comprend la création|Qué incluye la constitución|成立方案包含的服务
Company registration, government incorporation fees and first-year Business Registration.|Immatriculation, frais officiels de constitution et enregistrement commercial de la première année.|Constitución, tasas oficiales y registro comercial del primer año.|公司注册、政府注册费用及首年商业登记。
A registered office address and a company secretary for the first year.|Un siège social et un secrétaire de société pendant un an.|Domicilio social y secretario societario durante el primer año.|首年注册地址与公司秘书服务。
Help preparing your business account application. The bank reviews and approves it.|Aide à la préparation de votre demande de compte professionnel. La banque décide de son acceptation.|Ayuda para preparar la solicitud de cuenta empresarial. El banco decide su aprobación.|协助准备商业账户申请，由银行审核决定。
From application to registration|De la demande à l’immatriculation|De la solicitud al registro|从申请到注册
Prepare your ID, proof of address and a short description of your business. We review your file, prepare the forms and submit them. Once your company is registered, you receive its Certificate of Incorporation and Articles of Association.|Préparez votre pièce d’identité, un justificatif de domicile et une description de votre activité. Nous vérifions votre dossier, préparons et déposons les formulaires. Une fois la société immatriculée, vous recevez son certificat de constitution et ses statuts.|Prepare su identificación, justificante de domicilio y una descripción de su actividad. Revisamos su expediente, preparamos y presentamos los formularios. Tras el registro recibe el certificado de constitución y los estatutos.|请准备身份证明、地址证明及业务简介。我们审核资料、准备并递交表格。注册完成后，您将收到公司注册证书及组织章程。`.split('\n').map(row=>{const cells=row.split('|');return [cells[0],cells]}));
  // offers: written by scripts/build_offers.py
  for (const line of `Choose your offer|Choisissez votre offre|Elija su oferta|选择您的方案
Recommended|Recommandée|Recomendada|推荐
See all the work we do|Voir tout le travail que nous faisons|Ver todo el trabajo que hacemos|查看我们的全部工作
One payment a year. Your offer renews automatically every year at the same price, and you can stop the renewal at any time.|Un seul paiement par an. Votre offre se renouvelle automatiquement chaque année, au même prix, et vous pouvez arrêter le renouvellement à tout moment.|Un solo pago al año. Su oferta se renueva automáticamente cada año, al mismo precio, y puede detener la renovación cuando quiera.|每年只付款一次。方案每年按相同价格自动续期，您可随时停止续期。
Fixed prices. Not included: the company’s taxes, any additional government fees or penalties, licences and bank fees.|Prix fixes. Non inclus : les impôts de la société, les frais ou pénalités supplémentaires du gouvernement, les licences et les frais bancaires.|Precios fijos. No incluido: los impuestos de la empresa, las tasas o sanciones adicionales del gobierno, las licencias y las comisiones bancarias.|价格固定。不包含：公司税款、政府额外收费或罚款、牌照费用和银行费用。
USD|USD|USD|美元
a year|par an|al año|每年
Essential|Essentielle|Esencial|基础方案
Complete|Complète|Completa|全包方案
Growth|Croissance|Crecimiento|成长方案
Company and bank account|Société et compte bancaire|Empresa y cuenta bancaria|公司与银行账户
With accounting, audit and tax|Avec comptabilité, audit et impôts|Con contabilidad, auditoría e impuestos|含记账、审计和报税
Up to 100 transactions a month|Jusqu’à 100 opérations par mois|Hasta 100 movimientos al mes|每月最多 100 笔交易
1,490|1 490|1 490|1,490
that is USD 124 a month|soit 124 USD par mois|124 USD al mes|合每月 124 美元
2,490|2 490|2 490|2,490
that is USD 208 a month|soit 208 USD par mois|208 USD al mes|合每月 208 美元
4,990|4 990|4 990|4,990
that is USD 416 a month|soit 416 USD par mois|416 USD al mes|合每月 416 美元
We create your company|Nous créons votre société|Creamos su empresa|我们为您注册公司
We check that your company name is available.|Nous vérifions que le nom de votre société est disponible.|Comprobamos que el nombre de su empresa está disponible.|我们核查公司名称是否可用。
We prepare the articles of association and all the forms.|Nous préparons les statuts et tous les formulaires.|Preparamos los estatutos y todos los formularios.|我们准备公司章程和全部表格。
We file your application and pay the official creation fees.|Nous déposons votre dossier et nous payons les frais officiels de création.|Presentamos su expediente y pagamos las tasas oficiales de constitución.|我们递交申请并支付政府注册费用。
You receive your Certificate of Incorporation, your Business Registration and your company documents.|Vous recevez votre certificat d’immatriculation, votre Business Registration et les documents de la société.|Usted recibe su certificado de constitución, su Business Registration y los documentos de la empresa.|您将收到公司注册证明书、商业登记证和公司文件。
We provide the company secretary required by law.|Nous fournissons le secrétaire de société exigé par la loi.|Le damos el secretario societario que exige la ley.|我们提供法律要求的公司秘书。
We provide your registered address in Hong Kong.|Nous fournissons l’adresse de votre société à Hong Kong.|Le damos el domicilio de su empresa en Hong Kong.|我们提供香港注册地址。
We help you open your bank account|Nous vous aidons à ouvrir votre compte bancaire|Le ayudamos a abrir su cuenta bancaria|我们协助您开立银行账户
We choose with you the online account that fits your business.|Nous choisissons avec vous le compte en ligne adapté à votre activité.|Elegimos con usted la cuenta en línea adecuada para su actividad.|我们与您一起选择适合业务的线上账户。
We prepare your application and the documents requested.|Nous préparons votre demande et les documents demandés.|Preparamos su solicitud y los documentos que se piden.|我们准备申请和所需文件。
We stay with you on WhatsApp until you have an answer. The institution makes the decision.|Nous vous accompagnons sur WhatsApp jusqu’à la réponse. C’est l’établissement qui décide.|Le acompañamos por WhatsApp hasta la respuesta. La entidad es quien decide.|我们通过 WhatsApp 全程跟进，直到有结果。是否批准由相关机构决定。
We renew your company every year|Nous renouvelons votre société chaque année|Renovamos su empresa cada año|我们每年为公司续期
We prepare and file the annual return.|Nous préparons et déposons la déclaration annuelle.|Preparamos y presentamos la declaración anual.|我们准备并提交周年申报表。
We renew your Business Registration, official renewal fees included.|Nous renouvelons votre Business Registration, frais officiels de renouvellement compris.|Renovamos su Business Registration, con las tasas oficiales de renovación incluidas.|我们续办商业登记，已含政府续期费用。
We keep your company secretary.|Nous gardons votre secrétaire de société.|Mantenemos su secretario societario.|我们持续提供公司秘书。
We keep your registered address in Hong Kong.|Nous gardons votre adresse à Hong Kong.|Mantenemos su domicilio en Hong Kong.|我们持续提供香港注册地址。
We watch the deadlines for you.|Nous surveillons les dates limites pour vous.|Vigilamos las fechas límite por usted.|我们为您留意所有截止日期。
We do your accounting|Nous tenons votre comptabilité|Llevamos su contabilidad|我们为您记账
You drop your bank statements and invoices in your dashboard. That is all you have to do.|Vous déposez vos relevés bancaires et vos factures dans votre espace client. C’est tout ce que vous avez à faire.|Usted sube sus extractos bancarios y sus facturas a su espacio de cliente. Es todo lo que tiene que hacer.|您只需在客户空间上传银行对账单和发票，无需做其他事情。
We record and sort every transaction, up to 30 a month.|Nous enregistrons et classons chaque opération, jusqu’à 30 par mois.|Registramos y clasificamos cada movimiento, hasta 30 al mes.|我们记录并分类每一笔交易，每月最多 30 笔。
We record and sort every transaction, up to 100 a month.|Nous enregistrons et classons chaque opération, jusqu’à 100 par mois.|Registramos y clasificamos cada movimiento, hasta 100 al mes.|我们记录并分类每一笔交易，每月最多 100 笔。
We match your invoices with your bank statements and ask you for anything missing.|Nous rapprochons vos factures de vos relevés et nous vous demandons ce qui manque.|Cotejamos sus facturas con sus extractos y le pedimos lo que falte.|我们将发票与对账单逐一核对，如有缺漏会向您索取。
You see what comes in, what goes out and what you keep in your dashboard.|Vous voyez ce qui rentre, ce qui sort et ce qui vous reste dans votre espace client.|Usted ve lo que entra, lo que sale y lo que le queda en su espacio de cliente.|您可在客户空间查看收入、支出和结余。
We take care of your annual audit|Nous nous occupons de votre audit annuel|Nos ocupamos de su auditoría anual|我们负责年度审计
We prepare your annual accounts.|Nous préparons vos comptes annuels.|Preparamos sus cuentas anuales.|我们编制年度账目。
An independent Hong Kong auditor checks them, and we answer the auditor’s questions.|Un auditeur indépendant de Hong Kong les contrôle, et nous répondons à ses questions.|Un auditor independiente de Hong Kong las revisa, y respondemos a sus preguntas.|由香港独立审计师审核，我们负责答复审计师的问题。
You receive the signed audit report.|Vous recevez le rapport d’audit signé.|Usted recibe el informe de auditoría firmado.|您将收到已签署的审计报告。
We file your tax return|Nous faisons votre déclaration d’impôt|Presentamos su declaración de impuestos|我们为您报税
We prepare and file the company’s profits tax return.|Nous préparons et déposons la déclaration d’impôt de la société.|Preparamos y presentamos la declaración de impuestos de la empresa.|我们准备并提交公司的利得税报税表。
If your business is done outside Hong Kong, we claim the 0% offshore tax. It is not automatic: the Hong Kong tax office must accept it.|Si votre activité se fait hors de Hong Kong, nous demandons le 0 % d’impôt offshore. Il n’est pas automatique : l’administration fiscale de Hong Kong doit l’accepter.|Si su actividad se realiza fuera de Hong Kong, solicitamos el 0 % de impuesto offshore. No es automático: la administración fiscal de Hong Kong debe aceptarlo.|如果您的业务在香港以外进行，我们为您申请 0% 离岸税务豁免。豁免并非自动获得，须经香港税务局批准。
We answer the tax office|Nous répondons à l’administration fiscale|Respondemos a la administración fiscal|我们答复税务局
We answer the letters and questions of the Hong Kong tax office about your return.|Nous répondons aux courriers et aux questions de l’administration fiscale de Hong Kong sur votre déclaration.|Respondemos a las cartas y preguntas de la administración fiscal de Hong Kong sobre su declaración.|我们答复香港税务局就报税表发出的信件和问题。
We put together the evidence for your 0% offshore claim.|Nous réunissons les preuves pour votre demande de 0 % offshore.|Reunimos las pruebas para su solicitud del 0 % offshore.|我们整理 0% 离岸豁免申请所需的证明材料。`.split('\n')) dictionary.set(line.split('|')[0], line.split('|'));
  // /offers
  for (const row of window.luminosHomeTranslations || []) dictionary.set(row[0], row);
  // Links no longer show arrows (↗ → ↓ ←): also match the text without its arrow.
  const noArrow = text => text.replace(/^[←↗→↓]\s*/, '').replace(/\s*[←↗→↓]$/, '');
  for (const [key, row] of [...dictionary]) {
    const bare = noArrow(key);
    if (bare !== key && !dictionary.has(bare)) dictionary.set(bare, row.map(noArrow));
  }
  let lang;
  try {lang=localStorage.getItem('lum_lang')} catch {}
  if(!languages.includes(lang)) lang=languages.includes(navigator.language.slice(0,2))?navigator.language.slice(0,2):'en';
  const requestedLanguage = new URLSearchParams(location.search).get('lang');
  if (!publicLang && languages.includes(requestedLanguage)) {
    lang = requestedLanguage;
    try { localStorage.setItem('lum_lang', lang); } catch {}
  }
  if (publicLang && languages.includes(publicLang)) lang = publicLang;
  if (picker) picker.value=lang;
  const originals=new WeakMap();
  function translate(source) {
    const index=languages.indexOf(lang);
    if(dictionary.has(source))return dictionary.get(source)[index];
    const step=source.match(/^Step (\d+)$/);
    if(step)return [source,'Étape '+step[1],'Paso '+step[1],'第 '+step[1]+' 步'][index];
    const due=source.match(/^Due today: USD ([\d,]+)$/);
    if(due){const amount=Number(due[1].replaceAll(',','')).toLocaleString(lang);
      return [source,'À payer aujourd’hui : '+amount+' USD','Total hoy: '+amount+' USD','今日应付：'+amount+' 美元'][index];}
    const refund=source.match(/^No company created\? USD ([\d,]+) refunded\.$/);
    if(refund){const amount=Number(refund[1].replaceAll(',','')).toLocaleString(lang);
      return [source,'Société non créée\u00a0? '+amount+' USD remboursés.','¿Empresa no creada? Le devolvemos '+amount+' USD.','公司未能成立？退还 '+amount+' 美元。'][index];}
    return source;
  }
  function render(){
    observer.disconnect();document.documentElement.lang=lang;
    if (picker) picker.setAttribute('aria-label', ['Choose language','Choisir la langue','Elegir idioma','选择语言'][languages.indexOf(lang)] + ' · ' + names[languages.indexOf(lang)]);
    for (const link of document.querySelectorAll('a[data-guide-en][data-guide-fr]')) {
      if (publicLang) continue;
      link.href = lang === 'fr' ? link.dataset.guideFr : link.dataset.guideEn;
      link.hreflang = lang === 'fr' ? 'fr' : 'en';
    }
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    for(let node;node=walker.nextNode();){
      if(node.parentElement.closest('script,style,.locale-picker,.public-locales,noscript'))continue;
      const source=originals.get(node)??node.nodeValue;originals.set(node,source);
      const next=source.replace(source.trim(),()=>translate(source.trim()));if(node.nodeValue!==next)node.nodeValue=next;
    }
    const field=document.querySelector('#activity');if(field)field.placeholder=translate('For example, I sell home accessories online.');
    observer.observe(document.body,{subtree:true,childList:true});
  }
  const observer=new MutationObserver(render);
  if (picker) picker.onchange=()=>{lang=picker.value;try{localStorage.setItem('lum_lang',lang)}catch{}render()};
  render();
})();
