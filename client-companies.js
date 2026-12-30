// "My companies" and "Renewal" in the client space. Data comes from /api/project-access?companies=1 (lib/companies.js).
const LuminosCompanies = (() => {
  const LOCALE = {en: 'en-GB', fr: 'fr-FR', es: 'es-ES', zh: 'zh-CN'};
  const WHATSAPP = '85266455426';
  const OFFICIAL = ['certificate', 'articles', 'br_certificate', 'directors_register'];
  const DOCS = ['passport', 'selfie', 'address_proof'];
  const T = {
    en: {N: {wait: 'Your payment is being confirmed', waitSub: 'The form for your documents opens here by itself, usually within a few seconds. Do not pay again.', slow: 'Your payment is not confirmed yet', slowSub: 'Some banks take longer. You do not need to pay again: check later, or write to us.', check: 'Check again', elsewhere: 'This payment is already used by another account', elsewhereSub: 'Sign in with the account you used first, or write to us and we will help you.', got: 'Your payment is received and your file is already with us.',
        title: 'Create a Hong Kong company', sub: 'Choose your offer and pay. The form to send your company names and documents opens right after.', again: 'Each company is paid separately. Choose the offer for this new one.', names: ['Company', 'Company + accounting and audit', 'Company + accounting and audit, high volume'], tags: ['The company and the bank account application', 'Up to 30 transactions a month', 'Up to 100 transactions a month'], plan: 'Offer', year: 'a year', years: n => [['First year', ['Company formation and government fees', 'Certificate of Incorporation, Articles and Business Registration', 'Registered address in Hong Kong', 'Company secretary', 'Help with your online bank account application', 'Client dashboard and WhatsApp support', ...(n ? [`Accounting, up to ${n} transactions a month`] : [])]], ['Every following year', ['Company renewal and government fees', 'Annual return', 'Registered address in Hong Kong', 'Company secretary', 'Client dashboard and WhatsApp support', ...(n ? [`Accounting, up to ${n} transactions a month`, 'Annual accounts and independent audit (the first one about 18 months after creation)', 'Profits tax return', '0% offshore tax claim (the tax office must accept it)'] : []), ...(n > 30 ? ['Answers to the tax office’s questions'] : [])]]], see: 'See everything included', late: ['Start at USD 1,490 and add the accounting later?', 'You can. But the first audit covers the whole period since the company was created, so we then have to catch up on the accounting: USD 1,000 for each year. With the USD 2,490 offer from the start, it is already up to date.'], best: 'Recommended', pitch: 'Accounting from the first year, audit and tax return from the second.', note: 'One payment a year, renewed automatically at the same price. You can stop the renewal at any time in the “Renewal” tab. Taxes and additional government fees are extra.',
        then: 'Then', steps: ['You pay online.', 'You send 3 company names, your activity and your documents.', 'We register your company in Hong Kong.'],
        kept: 'What you already sent is kept. You will find it here after the payment.', waiting: n => `Your file for ${n} is already received. It is only waiting for its payment.`, waitingPay: 'Pay for this file', paid: 'Already paid?', paidSub: 'If you paid with another email address or by bank transfer, write to us. We will open your access.', paidMsg: e => `Hello, I already paid for my Hong Kong company. My account: ${e}`,
        china: 'A company in mainland China or a visa?', chinaSub: 'These are quoted case by case. Write to us and we will send you the price.', chinaMsg: 'Hello, I would like a quote for mainland China (company or visa).', closed: 'The payment for this company was not found. Your answers are not lost: pay below, or write to us if you already paid.'},
      companies: 'My companies', companiesSub: 'Click a company to open its documents.', back: 'All my companies', unnamed: 'Unnamed company', create: 'Create a company', none: 'You have no company here yet.',
      open: 'Open', docsReady: n => n === 1 ? '1 official document' : n + ' official documents', official: 'Official documents', sent: 'Documents you sent', nothingSent: 'No document sent for this company.',
      download: 'Download', soon: 'Not available yet', processing: 'Your file is being processed. Documents appear here as they are issued.', invoices: 'Invoices', loose: 'Documents to sort', looseSub: 'Our team is matching these documents to the right company. You can still open them.',
      service: {china: 'Mainland China', hong_kong: 'Hong Kong', renewal: 'Hong Kong', china_visa: 'China visa'}, stage: {payment_confirmed: 'Documents to send', docs_submitted: 'Documents received', docs_verified: 'Documents approved', filing: 'Filing in progress', certificate_issued: 'Company registered', bank_opened: 'Bank account', completed: 'Completed', lost: 'Closed'},
      O: {certificate: 'Certificate of Incorporation', articles: 'Articles of Association', br_certificate: 'Business Registration Certificate', directors_register: 'Register of Directors', payment_confirmation: 'Payment confirmation'},
      D: {passport: ['Passport photo', 'Full page visible, all text readable'], selfie: ['Selfie holding your passport', 'Your face clearly visible, passport open on the photo page'], address_proof: ['Proof of address', 'Utility bill, bank statement or any document showing your address']},
      why: {blurry: 'Blurry or hard to read', cropped: 'The whole document must be visible', expired: 'The document has expired', mismatch: 'The name or address does not match your file', wrong: 'Not the document we need'}, received: 'Received', verified: 'Approved', rejected: 'To send again', send: 'Send', sending: 'Sending…', replace: 'Replace', unpaid: 'Payment pending', unpaidSub: 'Your file is received. We start the registration once the payment is made.', payCreate: 'Pay for this company',
      renewal: 'Renewal', renewalSub: 'A Hong Kong company is renewed every year.', pick: 'Choose the company to renew.', on: d => 'due by ' + d, around: d => 'due around ' + d, P: {later: 'Nothing to do', open: 'To renew', late: 'Overdue', expired: 'Overdue', paid: 'Renewed', unknown: 'Date to confirm'},
      later: (d, o) => `Nothing to do for now. You can renew from ${o}, and we will let you know.`, unknown: 'We do not have the renewal date of this company yet. Write to us and we will confirm it.', expired: 'The date is well past. Write to us before paying, so we can check the situation of your company.', china: 'The renewal of a company in mainland China is quoted case by case. Write to us and we will send you the price.', late: 'The date has passed. Renew as soon as possible: the authorities may charge late penalties, which are not included in the price.', ask: 'Write to us on WhatsApp',
      auto: 'Automatic renewal', autoOn: d => `Your offer renews automatically on ${d}, at the same price. You have nothing to pay yourself.`, autoLater: 'Nothing to do for now. We will ask you for your documents before the date.', autoOff: d => `The automatic renewal is stopped. Your offer ends on ${d}, and the company will not be renewed by Luminos after that date.`, autoStop: 'Stop the automatic renewal', autoSure: d => `Stop the automatic renewal? Your offer continues until ${d}. After that, Luminos no longer renews your company.`, autoYes: 'Yes, stop it', autoKeep: 'Keep it', autoResume: 'Turn the automatic renewal back on', autoFail: 'Your bank refused the yearly payment. Pay it here so that your company stays up to date.', autoPay: 'Pay now',
      step1: 'Your documents', step1Sub: 'The same three as when the company was created.', changes: 'Has anything changed since last year?', changesPh: 'New address, new director, new activity… Leave empty if nothing changed.', submit: 'Send my file', submitted: 'Your renewal file is received. Our team is checking it.', needAll: 'Send the three documents first.',
      step2: 'Payment', year: 'for one year', includes: ['Annual return and government renewal fees', 'Business Registration renewal', 'Registered address in Hong Kong', 'Company secretary', 'Updated company documents'], excluded: 'Accounting, audit and tax filing are separate.', pay: a => 'Pay ' + a, opening: 'Opening the payment page…', secure: 'Secure payment by Stripe',
      paidOn: d => 'Payment received on ' + d + '. We take care of the filing.', next: d => 'Next renewal: ' + d, stillDocs: 'We only need your documents now.', processingPay: 'Your payment is being confirmed. This page will show it in a moment.',
      banner: (c, d) => `${c}: renewal ${d}`, bannerMany: n => n + ' companies to renew', see: 'Renew', failed: 'Something went wrong. Try again in a moment.', big: 'This file is too large (20 MB maximum).', type: 'Send a photo or a PDF.', retry: 'Try again'},
    fr: {N: {wait: 'Votre paiement est en cours de confirmation', waitSub: 'Le formulaire pour déposer vos documents s’ouvre ici tout seul, en général en quelques secondes. Ne payez pas une deuxième fois.', slow: 'Votre paiement n’est pas encore confirmé', slowSub: 'Certaines banques sont plus lentes. Ne payez pas une deuxième fois : revenez plus tard ou écrivez-nous.', check: 'Vérifier à nouveau', elsewhere: 'Ce paiement est déjà utilisé par un autre compte', elsewhereSub: 'Connectez-vous avec le premier compte utilisé, ou écrivez-nous et nous vous aiderons.', got: 'Votre paiement est reçu et votre dossier est déjà chez nous.',
        title: 'Créer une société à Hong Kong', sub: 'Choisissez votre offre et payez. Le formulaire pour envoyer vos noms de société et vos documents s’ouvre juste après.', again: 'Chaque société se paie séparément. Choisissez l’offre pour cette nouvelle société.', names: ['Société', 'Société + comptabilité et audit', 'Société + comptabilité et audit, forte activité'], tags: ['La société et la demande de compte bancaire', 'Jusqu’à 30 opérations par mois', 'Jusqu’à 100 opérations par mois'], plan: 'Offre', year: 'par an', years: n => [['Première année', ['Création de la société et frais officiels', 'Certificat d’immatriculation, statuts et Business Registration', 'Adresse de la société à Hong Kong', 'Secrétaire de société', 'Aide à la demande de compte bancaire en ligne', 'Espace client et assistance WhatsApp', ...(n ? [`Comptabilité, jusqu’à ${n} opérations par mois`] : [])]], ['Chaque année ensuite', ['Renouvellement de la société et frais officiels', 'Déclaration annuelle de la société', 'Adresse de la société à Hong Kong', 'Secrétaire de société', 'Espace client et assistance WhatsApp', ...(n ? [`Comptabilité, jusqu’à ${n} opérations par mois`, 'Comptes annuels et audit indépendant (le premier environ 18 mois après la création)', 'Déclaration d’impôt de la société', 'Demande du 0 % d’impôt offshore (l’administration fiscale doit l’accepter)'] : []), ...(n > 30 ? ['Réponses aux questions de l’administration fiscale'] : [])]]], see: 'Voir tout ce qui est inclus', late: ['Commencer à 1 490 USD et ajouter la comptabilité plus tard ?', 'C’est possible. Mais le premier audit porte sur toute la période depuis la création : nous devons alors rattraper la comptabilité, pour 1 000 USD par année à rattraper. Avec l’offre à 2 490 USD dès le début, elle est déjà à jour.'], best: 'Recommandée', pitch: 'Comptabilité dès la première année, audit et déclaration d’impôt dès la deuxième.', note: 'Un seul paiement par an, renouvelé automatiquement au même prix. Vous pouvez arrêter le renouvellement à tout moment dans l’onglet « Renouvellement ». Les impôts et les frais supplémentaires du gouvernement sont en plus.',
        then: 'Ensuite', steps: ['Vous payez en ligne.', 'Vous envoyez 3 noms de société, votre activité et vos documents.', 'Nous immatriculons votre société à Hong Kong.'],
        kept: 'Ce que vous avez déjà envoyé est gardé. Vous le retrouverez ici après le paiement.', waiting: n => `Votre dossier pour ${n} est déjà reçu. Il n’attend que son paiement.`, waitingPay: 'Payer ce dossier', paid: 'Vous avez déjà payé ?', paidSub: 'Si vous avez payé avec une autre adresse e-mail ou par virement, écrivez-nous. Nous ouvrons votre accès.', paidMsg: e => `Bonjour, j’ai déjà payé la création de ma société à Hong Kong. Mon compte : ${e}`,
        china: 'Une société en Chine continentale ou un visa ?', chinaSub: 'C’est sur devis. Écrivez-nous et nous vous envoyons le prix.', chinaMsg: 'Bonjour, je voudrais un devis pour la Chine continentale (société ou visa).', closed: 'Le paiement de cette société n’a pas été trouvé. Vos réponses ne sont pas perdues : payez ci-dessous, ou écrivez-nous si vous avez déjà payé.'},
      companies: 'Mes sociétés', companiesSub: 'Cliquez sur une société pour ouvrir ses documents.', back: 'Toutes mes sociétés', unnamed: 'Société sans nom', create: 'Créer une société', none: 'Vous n’avez pas encore de société ici.',
      open: 'Ouvrir', docsReady: n => n === 1 ? '1 document officiel' : n + ' documents officiels', official: 'Documents officiels', sent: 'Documents que vous avez envoyés', nothingSent: 'Aucun document envoyé pour cette société.',
      download: 'Télécharger', soon: 'Pas encore disponible', processing: 'Votre dossier est en cours de traitement. Les documents apparaissent ici dès qu’ils sont délivrés.', invoices: 'Factures', loose: 'Documents à classer', looseSub: 'Notre équipe rattache ces documents à la bonne société. Vous pouvez déjà les ouvrir.',
      service: {china: 'Chine continentale', hong_kong: 'Hong Kong', renewal: 'Hong Kong', china_visa: 'Visa Chine'}, stage: {payment_confirmed: 'Documents à envoyer', docs_submitted: 'Documents reçus', docs_verified: 'Documents validés', filing: 'Dépôt en cours', certificate_issued: 'Société immatriculée', bank_opened: 'Compte bancaire', completed: 'Terminé', lost: 'Clôturé'},
      O: {certificate: 'Certificat d’immatriculation', articles: 'Statuts de la société', br_certificate: 'Business Registration', directors_register: 'Registre des directeurs', payment_confirmation: 'Confirmation de paiement'},
      D: {passport: ['Photo du passeport', 'Page entière visible, tous les textes lisibles'], selfie: ['Selfie avec votre passeport', 'Visage bien visible, passeport ouvert sur la page photo'], address_proof: ['Justificatif de domicile', 'Facture, relevé bancaire ou tout document avec votre adresse']},
      why: {blurry: 'Photo floue ou difficile à lire', cropped: 'Le document doit être visible en entier', expired: 'Le document est expiré', mismatch: 'Le nom ou l’adresse ne correspond pas à votre dossier', wrong: 'Ce n’est pas le document demandé'}, received: 'Reçu', verified: 'Validé', rejected: 'À renvoyer', send: 'Envoyer', sending: 'Envoi…', replace: 'Remplacer', unpaid: 'Paiement en attente', unpaidSub: 'Votre dossier est reçu. Nous lançons la création dès que le paiement est fait.', payCreate: 'Payer cette création',
      renewal: 'Renouvellement', renewalSub: 'Une société à Hong Kong se renouvelle chaque année.', pick: 'Choisissez la société à renouveler.', on: d => 'avant le ' + d, around: d => 'vers le ' + d, P: {later: 'Rien à faire', open: 'À renouveler', late: 'En retard', expired: 'En retard', paid: 'Renouvelée', unknown: 'Date à confirmer'},
      later: (d, o) => `Rien à faire pour l’instant. Vous pourrez renouveler à partir du ${o}, et nous vous préviendrons.`, unknown: 'Nous n’avons pas encore la date de renouvellement de cette société. Écrivez-nous et nous vous la confirmons.', expired: 'La date est dépassée depuis longtemps. Écrivez-nous avant de payer, pour vérifier la situation de votre société.', china: 'Le renouvellement d’une société en Chine continentale se fait sur devis. Écrivez-nous et nous vous envoyons le prix.', late: 'La date est dépassée. Renouvelez au plus vite : l’administration peut appliquer des pénalités de retard, qui ne sont pas comprises dans le prix.', ask: 'Nous écrire sur WhatsApp',
      auto: 'Renouvellement automatique', autoOn: d => `Votre offre se renouvelle automatiquement le ${d}, au même prix. Vous n’avez rien à payer vous-même.`, autoLater: 'Rien à faire pour l’instant. Nous vous demanderons vos documents avant la date.', autoOff: d => `Le renouvellement automatique est arrêté. Votre offre se termine le ${d}, et Luminos ne renouvellera plus la société après cette date.`, autoStop: 'Arrêter le renouvellement automatique', autoSure: d => `Arrêter le renouvellement automatique ? Votre offre continue jusqu’au ${d}. Ensuite, Luminos ne renouvelle plus votre société.`, autoYes: 'Oui, arrêter', autoKeep: 'Le garder', autoResume: 'Remettre le renouvellement automatique', autoFail: 'Votre banque a refusé le paiement annuel. Réglez-le ici pour que votre société reste en règle.', autoPay: 'Payer maintenant',
      step1: 'Vos documents', step1Sub: 'Les trois mêmes que pour la création de la société.', changes: 'Quelque chose a changé depuis l’an dernier ?', changesPh: 'Nouvelle adresse, nouveau directeur, nouvelle activité… Laissez vide si rien n’a changé.', submit: 'Envoyer mon dossier', submitted: 'Votre dossier de renouvellement est reçu. Notre équipe le vérifie.', needAll: 'Envoyez d’abord les trois documents.',
      step2: 'Paiement', year: 'pour un an', includes: ['Déclaration annuelle et frais officiels de renouvellement', 'Renouvellement du Business Registration', 'Adresse de la société à Hong Kong', 'Secrétaire de société', 'Mise à jour des documents de la société'], excluded: 'La comptabilité, l’audit et la déclaration fiscale sont à part.', pay: a => 'Payer ' + a, opening: 'Ouverture du paiement…', secure: 'Paiement sécurisé par Stripe',
      paidOn: d => 'Paiement reçu le ' + d + '. Nous nous occupons du dépôt.', next: d => 'Prochain renouvellement : ' + d, stillDocs: 'Il ne nous manque plus que vos documents.', processingPay: 'Votre paiement est en cours de confirmation. Il s’affichera ici dans un instant.',
      banner: (c, d) => `${c} : à renouveler ${d}`, bannerMany: n => n + ' sociétés à renouveler', see: 'Renouveler', failed: 'Un problème est survenu. Réessayez dans un instant.', big: 'Ce fichier est trop lourd (20 Mo maximum).', type: 'Envoyez une photo ou un PDF.', retry: 'Réessayer'},
    es: {N: {wait: 'Estamos confirmando tu pago', waitSub: 'El formulario para enviar tus documentos se abre aquí solo, normalmente en unos segundos. No pagues otra vez.', slow: 'Tu pago aún no está confirmado', slowSub: 'Algunos bancos tardan más. No pagues otra vez: vuelve más tarde o escríbenos.', check: 'Comprobar de nuevo', elsewhere: 'Este pago ya lo usa otra cuenta', elsewhereSub: 'Inicia sesión con la primera cuenta que usaste, o escríbenos y te ayudaremos.', got: 'Hemos recibido tu pago y ya tenemos tu expediente.',
        title: 'Crear una empresa en Hong Kong', sub: 'Elige tu oferta y paga. El formulario para enviar los nombres de la empresa y tus documentos se abre justo después.', again: 'Cada empresa se paga por separado. Elige la oferta para esta nueva empresa.', names: ['Empresa', 'Empresa + contabilidad y auditoría', 'Empresa + contabilidad y auditoría, mucha actividad'], tags: ['La empresa y la solicitud de cuenta bancaria', 'Hasta 30 movimientos al mes', 'Hasta 100 movimientos al mes'], plan: 'Oferta', year: 'al año', years: n => [['Primer año', ['Constitución de la empresa y tasas oficiales', 'Certificado de constitución, estatutos y Business Registration', 'Domicilio de la empresa en Hong Kong', 'Secretario societario', 'Ayuda con la solicitud de cuenta bancaria en línea', 'Espacio de cliente y asistencia por WhatsApp', ...(n ? [`Contabilidad, hasta ${n} movimientos al mes`] : [])]], ['Cada año siguiente', ['Renovación de la empresa y tasas oficiales', 'Declaración anual de la empresa', 'Domicilio de la empresa en Hong Kong', 'Secretario societario', 'Espacio de cliente y asistencia por WhatsApp', ...(n ? [`Contabilidad, hasta ${n} movimientos al mes`, 'Cuentas anuales y auditoría independiente (la primera unos 18 meses después de la constitución)', 'Declaración de impuestos de la empresa', 'Solicitud del 0 % de impuesto offshore (la administración fiscal debe aceptarlo)'] : []), ...(n > 30 ? ['Respuestas a las preguntas de la administración fiscal'] : [])]]], see: 'Ver todo lo que está incluido', late: ['¿Empezar con 1 490 USD y añadir la contabilidad más tarde?', 'Es posible. Pero la primera auditoría abarca todo el período desde la constitución: entonces hay que poner al día la contabilidad, por 1 000 USD por cada año atrasado. Con la oferta de 2 490 USD desde el principio, ya está al día.'], best: 'Recomendada', pitch: 'Contabilidad desde el primer año; auditoría y declaración de impuestos desde el segundo.', note: 'Un solo pago al año, renovado automáticamente al mismo precio. Puedes detener la renovación cuando quieras en la pestaña «Renovación». Los impuestos y las tasas adicionales del gobierno van aparte.',
        then: 'Después', steps: ['Pagas en línea.', 'Envías 3 nombres de empresa, tu actividad y tus documentos.', 'Registramos tu empresa en Hong Kong.'],
        kept: 'Lo que ya enviaste está guardado. Lo encontrarás aquí después del pago.', waiting: n => `Ya hemos recibido tu expediente de ${n}. Solo falta el pago.`, waitingPay: 'Pagar este expediente', paid: '¿Ya has pagado?', paidSub: 'Si pagaste con otro correo o por transferencia, escríbenos. Te abrimos el acceso.', paidMsg: e => `Hola, ya he pagado la creación de mi empresa en Hong Kong. Mi cuenta: ${e}`,
        china: '¿Una empresa en China continental o un visado?', chinaSub: 'Se presupuesta caso por caso. Escríbenos y te enviamos el precio.', chinaMsg: 'Hola, quisiera un presupuesto para China continental (empresa o visado).', closed: 'No hemos encontrado el pago de esta empresa. Tus respuestas no se han perdido: paga abajo, o escríbenos si ya pagaste.'},
      companies: 'Mis empresas', companiesSub: 'Haz clic en una empresa para abrir sus documentos.', back: 'Todas mis empresas', unnamed: 'Empresa sin nombre', create: 'Crear una empresa', none: 'Todavía no tienes ninguna empresa aquí.',
      open: 'Abrir', docsReady: n => n === 1 ? '1 documento oficial' : n + ' documentos oficiales', official: 'Documentos oficiales', sent: 'Documentos que enviaste', nothingSent: 'Ningún documento enviado para esta empresa.',
      download: 'Descargar', soon: 'Aún no disponible', processing: 'Tu expediente está en trámite. Los documentos aparecen aquí a medida que se emiten.', invoices: 'Facturas', loose: 'Documentos por clasificar', looseSub: 'Nuestro equipo está asignando estos documentos a la empresa correcta. Ya puedes abrirlos.',
      service: {china: 'China continental', hong_kong: 'Hong Kong', renewal: 'Hong Kong', china_visa: 'Visado China'}, stage: {payment_confirmed: 'Documentos por enviar', docs_submitted: 'Documentos recibidos', docs_verified: 'Documentos validados', filing: 'Registro en curso', certificate_issued: 'Empresa registrada', bank_opened: 'Cuenta bancaria', completed: 'Terminado', lost: 'Cerrado'},
      O: {certificate: 'Certificado de constitución', articles: 'Estatutos de la empresa', br_certificate: 'Business Registration', directors_register: 'Registro de directores', payment_confirmation: 'Confirmación de pago'},
      D: {passport: ['Foto del pasaporte', 'Página completa visible, todo el texto legible'], selfie: ['Selfie con tu pasaporte', 'Rostro bien visible, pasaporte abierto en la página de la foto'], address_proof: ['Comprobante de domicilio', 'Factura, extracto bancario o cualquier documento con tu dirección']},
      why: {blurry: 'Foto borrosa o difícil de leer', cropped: 'El documento debe verse entero', expired: 'El documento está caducado', mismatch: 'El nombre o la dirección no coincide con tu expediente', wrong: 'No es el documento que necesitamos'}, received: 'Recibido', verified: 'Validado', rejected: 'Enviar de nuevo', send: 'Enviar', sending: 'Enviando…', replace: 'Reemplazar', unpaid: 'Pago pendiente', unpaidSub: 'Hemos recibido tu expediente. Empezamos el registro en cuanto se haga el pago.', payCreate: 'Pagar esta empresa',
      renewal: 'Renovación', renewalSub: 'Una empresa de Hong Kong se renueva cada año.', pick: 'Elige la empresa que quieres renovar.', on: d => 'antes del ' + d, around: d => 'hacia el ' + d, P: {later: 'Nada que hacer', open: 'Por renovar', late: 'Con retraso', expired: 'Con retraso', paid: 'Renovada', unknown: 'Fecha por confirmar'},
      later: (d, o) => `Nada que hacer por ahora. Podrás renovar a partir del ${o}, y te avisaremos.`, unknown: 'Aún no tenemos la fecha de renovación de esta empresa. Escríbenos y te la confirmamos.', expired: 'La fecha pasó hace tiempo. Escríbenos antes de pagar para revisar la situación de tu empresa.', china: 'La renovación de una empresa en China continental se presupuesta caso por caso. Escríbenos y te enviamos el precio.', late: 'La fecha ya pasó. Renueva cuanto antes: la administración puede aplicar recargos por retraso, que no están incluidos en el precio.', ask: 'Escríbenos por WhatsApp',
      auto: 'Renovación automática', autoOn: d => `Tu oferta se renueva automáticamente el ${d}, al mismo precio. No tienes que pagar nada tú mismo.`, autoLater: 'Nada que hacer por ahora. Te pediremos tus documentos antes de la fecha.', autoOff: d => `La renovación automática está detenida. Tu oferta termina el ${d}, y Luminos ya no renovará la empresa después de esa fecha.`, autoStop: 'Detener la renovación automática', autoSure: d => `¿Detener la renovación automática? Tu oferta continúa hasta el ${d}. Después, Luminos ya no renueva tu empresa.`, autoYes: 'Sí, detener', autoKeep: 'Mantenerla', autoResume: 'Volver a activar la renovación automática', autoFail: 'Tu banco rechazó el pago anual. Págalo aquí para que tu empresa siga al día.', autoPay: 'Pagar ahora',
      step1: 'Tus documentos', step1Sub: 'Los mismos tres que al crear la empresa.', changes: '¿Ha cambiado algo desde el año pasado?', changesPh: 'Nueva dirección, nuevo director, nueva actividad… Déjalo vacío si nada ha cambiado.', submit: 'Enviar mi expediente', submitted: 'Hemos recibido tu expediente de renovación. Nuestro equipo lo está revisando.', needAll: 'Envía primero los tres documentos.',
      step2: 'Pago', year: 'por un año', includes: ['Declaración anual y tasas oficiales de renovación', 'Renovación del Business Registration', 'Dirección de la empresa en Hong Kong', 'Secretario de la empresa', 'Actualización de los documentos de la empresa'], excluded: 'La contabilidad, la auditoría y los impuestos van aparte.', pay: a => 'Pagar ' + a, opening: 'Abriendo el pago…', secure: 'Pago seguro con Stripe',
      paidOn: d => 'Pago recibido el ' + d + '. Nos ocupamos del trámite.', next: d => 'Próxima renovación: ' + d, stillDocs: 'Solo nos faltan tus documentos.', processingPay: 'Tu pago se está confirmando. Aparecerá aquí en un momento.',
      banner: (c, d) => `${c}: renovar ${d}`, bannerMany: n => n + ' empresas por renovar', see: 'Renovar', failed: 'Ha ocurrido un problema. Inténtalo en un momento.', big: 'El archivo es demasiado grande (20 MB como máximo).', type: 'Envía una foto o un PDF.', retry: 'Reintentar'},
    zh: {N: {wait: '正在确认您的付款', waitSub: '确认后，文件上传表格会自动在此打开，通常只需几秒。请勿重复付款。', slow: '您的付款尚未确认', slowSub: '部分银行处理较慢。无需再次付款：请稍后查看或联系我们。', check: '重新查看', elsewhere: '该付款已用于另一个账户', elsewhereSub: '请使用最初的账户登录，或联系我们协助处理。', got: '我们已收到您的付款和档案。',
        title: '注册香港公司', sub: '请选择方案并付款。付款后即可填写公司名称并上传文件。', again: '每家公司需单独付款。请为这家新公司选择方案。', names: ['公司', '公司 + 记账和审计', '公司 + 记账和审计（业务量大）'], tags: ['公司与银行账户申请', '每月最多 30 笔交易', '每月最多 100 笔交易'], plan: '方案', year: '每年', years: n => [['第一年', ['公司注册及政府费用', '公司注册证明书、章程及商业登记证', '香港注册地址', '公司秘书', '协助申请线上银行账户', '客户空间与 WhatsApp 协助', ...(n ? [`记账，每月最多 ${n} 笔交易`] : [])]], ['之后每年', ['公司续期及政府费用', '周年申报表', '香港注册地址', '公司秘书', '客户空间与 WhatsApp 协助', ...(n ? [`记账，每月最多 ${n} 笔交易`, '年度账目及独立审计（首次约在公司成立 18 个月后）', '利得税报税表', '0% 离岸税务豁免申请（须经税务局批准）'] : []), ...(n > 30 ? ['答复税务局的问题'] : [])]]], see: '查看全部包含内容', late: ['先选 1,490 美元方案，以后再加记账？', '可以。但首次审计涵盖公司成立以来的整个期间，届时需要补做之前的账目，每补一年 1,000 美元。如果一开始就选择 2,490 美元方案，账目始终是最新的。'], best: '推荐', pitch: '第一年起记账，第二年起审计和报税。', note: '每年只付款一次，按相同价格自动续期。您可随时在“续期”页面停止。税款和政府额外收费另计。',
        then: '接下来', steps: ['在线付款。', '提交 3 个公司名称、业务范围和文件。', '我们在香港为您注册公司。'],
        kept: '您已提交的内容已保留，付款后可在此查看。', waiting: n => `已收到${n}的档案，仅待付款。`, waitingPay: '为该档案付款', paid: '已经付款？', paidSub: '如果您使用其他邮箱付款或通过银行转账付款，请联系我们，我们会为您开通。', paidMsg: e => `您好，我已支付香港公司注册费用。我的账户：${e}`,
        china: '需要中国内地公司或签证？', chinaSub: '需单独报价。请联系我们获取价格。', chinaMsg: '您好，我想咨询中国内地公司或签证的报价。', closed: '未找到该公司的付款。您填写的内容不会丢失：请在下方付款，如已付款请联系我们。'},
      companies: '我的公司', companiesSub: '点击公司即可查看其文件。', back: '所有公司', unnamed: '未命名公司', create: '新建公司', none: '您在这里还没有公司。',
      open: '打开', docsReady: n => n + ' 份官方文件', official: '官方文件', sent: '您上传的文件', nothingSent: '尚未为该公司上传文件。',
      download: '下载', soon: '暂未提供', processing: '您的档案正在办理中，文件签发后会显示在这里。', invoices: '发票', loose: '待归类文件', looseSub: '我们的团队正在将这些文件归入对应的公司。您现在就可以打开它们。',
      service: {china: '中国内地', hong_kong: '香港', renewal: '香港', china_visa: '中国签证'}, stage: {payment_confirmed: '待上传文件', docs_submitted: '已收到文件', docs_verified: '文件已审核', filing: '注册办理中', certificate_issued: '公司已注册', bank_opened: '银行账户', completed: '已完成', lost: '已关闭'},
      O: {certificate: '公司注册证明书', articles: '公司章程', br_certificate: '商业登记证', directors_register: '董事名册', payment_confirmation: '付款确认'},
      D: {passport: ['护照照片', '整页可见，文字清晰'], selfie: ['手持护照自拍', '面部清晰，护照翻开至照片页'], address_proof: ['地址证明', '水电账单、银行对账单或任何显示您地址的文件']},
      why: {blurry: '照片模糊或难以辨认', cropped: '文件须完整可见', expired: '文件已过期', mismatch: '姓名或地址与档案不符', wrong: '不是所需的文件'}, received: '已收到', verified: '已审核', rejected: '请重新上传', send: '上传', sending: '上传中…', replace: '替换', unpaid: '待付款', unpaidSub: '已收到您的档案。付款后我们即开始注册。', payCreate: '为该公司付款',
      renewal: '续期', renewalSub: '香港公司每年都需要续期。', pick: '请选择要续期的公司。', on: d => d + '前', around: d => d + '左右', P: {later: '无需操作', open: '需要续期', late: '已逾期', expired: '已逾期', paid: '已续期', unknown: '日期待确认'},
      later: (d, o) => `目前无需操作。${o}起可办理续期，我们会提醒您。`, unknown: '我们尚无该公司的续期日期。请联系我们确认。', expired: '续期日期已过去较久。付款前请先联系我们，以便核实公司状况。', china: '中国内地公司的续期需单独报价。请联系我们获取价格。', late: '续期日期已过。请尽快办理：政府可能收取逾期罚款，该费用不包含在价格内。', ask: '通过 WhatsApp 联系我们',
      auto: '自动续期', autoOn: d => `您的方案将于${d}按相同价格自动续期，无需手动付款。`, autoLater: '目前无需操作。我们会在到期前向您索取文件。', autoOff: d => `自动续期已停止。您的方案于${d}结束，此后 Luminos 不再为公司办理续期。`, autoStop: '停止自动续期', autoSure: d => `确定停止自动续期？方案有效至${d}，此后 Luminos 不再为您的公司续期。`, autoYes: '确定停止', autoKeep: '保留', autoResume: '重新开启自动续期', autoFail: '您的银行拒绝了年度付款。请在此支付，以保持公司合规。', autoPay: '立即支付',
      step1: '您的文件', step1Sub: '与注册公司时相同的三份文件。', changes: '与去年相比有变化吗？', changesPh: '新地址、新董事、新业务……如无变化请留空。', submit: '提交档案', submitted: '已收到您的续期档案，我们的团队正在审核。', needAll: '请先上传三份文件。',
      step2: '付款', year: '一年', includes: ['周年申报及政府续期费用', '商业登记证续期', '香港注册地址', '公司秘书', '公司文件更新'], excluded: '会计、审计和报税另行收费。', pay: a => '支付 ' + a, opening: '正在打开付款页面…', secure: '由 Stripe 提供安全付款',
      paidOn: d => `已于${d}收到付款，我们负责办理递交。`, next: d => '下次续期：' + d, stillDocs: '现在只差您的文件。', processingPay: '您的付款正在确认中，稍后会显示在这里。',
      banner: (c, d) => `${c}：请于${d}续期`, bannerMany: n => n + ' 家公司需要续期', see: '续期', failed: '出现问题，请稍后重试。', big: '文件过大（最大 20 MB）。', type: '请上传照片或 PDF。', retry: '重试'}
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const PRESSING = ['open', 'late'];
  const PLANS = ['formation-1', 'formation-complete', 'formation-growth'], LIMIT = {'formation-complete': 30, 'formation-growth': 100}; // lib/plans.js

  // api: load(), act(body), upload({type, name, file, company}), download(doc), invoices(box), pay(url), create()
  function mount({list, renewal, creation, paying = false, email = '', banners, api, lang = 'en', onState = () => {}, openTab}) {
    let t, loc, plan = PLANS[0], stopping = null, data = null, error = false, opened, picked, busy = '', note = null, pending = false, changes = {}, hold = paying ? 'wait' : null;
    const setTexts = l => { t = T[l] || T.en; loc = LOCALE[l] || LOCALE.en; lang = l; };
    setTexts(lang);
    for (const el of [list, renewal, creation]) el?.classList.add('acc', 'cos');
    const date = d => new Date(d).toLocaleDateString(loc, {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
    const usd = n => new Intl.NumberFormat(loc, {style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0}).format(n);
    const keyOf = c => c.id || 'first';
    const name = c => c.name || t.unnamed;
    const when = r => (r.estimated ? t.around : t.on)(date(r.due));
    const renewable = () => data.companies.filter(c => c.renewal.phase !== 'none');
    const pressing = () => renewable().filter(c => PRESSING.includes(c.renewal.phase) && c.service !== 'china' && !(c.renewal.auto?.on && c.renewal.submitted_at));
    const wa = text => `<a class="go" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${esc(t.ask)}</a>`;
    const pill = (kind, text) => `<span class="pill ${kind}">${esc(text)}</span>`;
    const phasePill = r => pill({open: 'wt', late: 'no', expired: 'no', paid: 'ok'}[r.phase] || '', t.P[r.phase]);
    const loading = () => error ? `<div class="card"><p role="alert">${esc(t.failed)}</p><button type="button" data-do="reload">${esc(t.retry)}</button></div>` : '<p class="mu" role="status">…</p>';
    const said = where => note && note.where === where ? `<p class="${note.bad ? 'bad' : 'good'}" role="${note.bad ? 'alert' : 'status'}">${esc(note.text)}</p>` : '';

    const docState = d => d.status === 'rejected' ? pill('no', t.rejected) : d.status === 'verified' ? pill('ok', t.verified) : pill('ok', t.received);
    const docName = d => d.official ? t.O[d.type] || d.name : (t.D[String(d.type).replace('renewal_', '')] || [d.name])[0];
    const docLine = (d, again) => `<li><span class="nm">${esc(docName(d))}<small class="mu">${esc(d.at ? date(d.at) : '')}</small>${d.status === 'rejected' && !d.official && (t.why[d.reason] || d.note) ? `<small class="bad">${esc([t.why[d.reason], d.note].filter(Boolean).join('. '))}</small>` : ''}</span>${d.official ? '' : docState(d)}<span class="rw">
      <button type="button" data-get="${esc(d.id)}">${esc(t.download)}</button>${again || ''}</span></li>`;
    const sendButton = (type, c, label, main) => { const id = type + '|' + keyOf(c); return `<button type="button" class="${main ? 'r' : ''}" data-send="${esc(id)}" ${busy === id ? 'disabled' : ''}>${esc(busy === id ? t.sending : label)}</button>`; };

    function drawList() {
      if (!data) { list.innerHTML = loading(); return; }
      const c = opened && data.companies.find(x => keyOf(x) === opened);
      if (c) return drawCompany(c);
      list.innerHTML = `<div class="hd"><div><h2>${esc(t.companies)}</h2>${data.companies.length ? `<p class="mu">${esc(t.companiesSub)}</p>` : ''}</div></div>${said('list')}
        ${data.companies.length ? `<div class="colist">${data.companies.map(x => `<button type="button" class="co" data-open="${esc(keyOf(x))}"><span class="nm"><strong>${esc(name(x))}</strong><small class="mu">${esc([t.service[x.service], x.official.length ? t.docsReady(x.official.length) : ''].filter(Boolean).join(' · '))}</small></span>
          <span class="tags">${unpaid(x) ? pill('wt', t.unpaid) : pill(x.stage === 'completed' ? 'ok' : 'go', t.stage[x.stage] || t.stage.payment_confirmed)}${PRESSING.concat('expired').includes(x.renewal.phase) ? phasePill(x.renewal) : ''}</span><span class="ar" aria-hidden="true">›</span></button>`).join('')}</div>`
          : `<div class="card"><p>${esc(t.none)}</p></div>`}
        <div><button type="button" class="${data.companies.length ? '' : 'r'}" data-do="create">+ ${esc(t.create)}</button></div>
        ${data.unassigned.length ? `<section class="card"><h3>${esc(t.loose)}</h3><p class="mu">${esc(t.looseSub)}</p><ul class="docs">${data.unassigned.map(d => docLine(d)).join('')}</ul></section>` : ''}
        <section class="card"><h3>${esc(t.invoices)}</h3><div data-invoices class="mu"></div></section>`;
      api.invoices(list.querySelector('[data-invoices]'), lang);
    }

    // A file sent without payment.
    const unpaid = c => !!c.id && c.id === data.creation.waiting?.id;

    function drawCompany(c) {
      const extra = c.official.filter(d => !OFFICIAL.includes(d.type));
      const row = type => { const d = c.official.filter(x => x.type === type).sort((a, b) => a.at < b.at ? 1 : -1)[0]; return d ? docLine({...d, official: true}) : `<li class="off"><span class="nm">${esc(t.O[type])}</span><span class="mu">${esc(t.soon)}</span></li>`; };
      const r = c.renewal;
      list.innerHTML = `<div><button type="button" class="x" data-do="back">‹ ${esc(t.back)}</button></div>
        <div class="hd"><div><h2 tabindex="-1">${esc(name(c))}</h2><p class="mu">${esc(t.service[c.service] || '')}</p></div>${pill(c.stage === 'completed' ? 'ok' : 'go', t.stage[c.stage] || t.stage.payment_confirmed)}</div>
        ${unpaid(c) ? `<section class="card call"><div><h3>${esc(t.unpaid)}</h3><p>${esc(t.unpaidSub)}</p></div><button type="button" class="r" data-do="create">${esc(t.payCreate)}</button></section>` : ''}
        ${['open', 'late', 'expired'].includes(r.phase) ? `<section class="card call"><div><h3>${esc(t.renewal)}</h3><p>${esc(t.P[r.phase] + ', ' + when(r))}</p></div><button type="button" class="r" data-renew="${esc(keyOf(c))}">${esc(t.see)}</button></section>` : ''}
        ${said('company')}
        <section class="card"><h3>${esc(t.official)}</h3>${c.official.length || !['docs_submitted', 'docs_verified', 'filing'].includes(c.stage) ? '' : `<p class="mu">${esc(t.processing)}</p>`}<ul class="docs">${OFFICIAL.map(row).join('')}${extra.map(d => docLine({...d, official: true})).join('')}</ul></section>
        <section class="card"><h3>${esc(t.sent)}</h3>${c.documents.length ? `<ul class="docs">${c.documents.map(d => docLine(d, d.status === 'rejected' && c.id ? sendButton(d.type, c, t.replace, true) : '')).join('')}</ul>` : `<p class="mu">${esc(t.nothingSent)}</p>`}</section>
        ${r.due && ['later', 'paid'].includes(r.phase) ? `<p class="mu">${esc(t.next((r.phase === 'paid' ? r.next : r.due) ? date(r.phase === 'paid' ? r.next : r.due) : ''))}</p>` : ''}`;
    }

    // New company: the payment comes first. Once it is paid the dashboard shows its form instead (api.creation).
    // The offers whose list is unfolded stay so when the page is drawn again
    const unfolded = new Set();
    creation?.addEventListener('toggle', e => { const p = e.target.dataset.all; if (p && e.target.isConnected) unfolded[e.target.open ? 'add' : 'delete'](p); }, true);

    function drawCreation() {
      if (!creation) return;
      if (!data) { creation.innerHTML = loading(); return; }
      const c = data.creation, n = t.N, w = c.waiting;
      if (c.state === 'open') { creation.innerHTML = said('creation'); return; }
      // Someone who just paid never sees the payment again: `wait`, then `slow` if the bank takes long, or `elsewhere`.
      if (hold) {
        creation.innerHTML = `<div class="hd"><div><h2>${esc(n[hold])}</h2></div></div><section class="card" role="status"><p>${esc(n[hold + 'Sub'])}</p>${hold === 'wait' ? '<p class="mu">…</p>' : `<div class="rw">${hold === 'slow' ? `<button type="button" class="r" data-do="check">${esc(n.check)}</button>` : ''}<a class="go alt" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(n.paidMsg(email))}" target="_blank" rel="noopener">${esc(t.ask)}</a></div>`}</section>`;
        return;
      }
      const link = text => `<a class="go alt" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${esc(t.ask)}</a>`;
      creation.innerHTML = `<div class="hd"><div><h2>${esc(n.title)}</h2>${w ? '' : `<p class="mu">${esc(data.companies.length ? n.again : n.sub)}</p>`}</div></div>${pending ? `<p class="good" role="status">${esc(t.processingPay)}</p>` : ''}${said('creation')}
        ${w ? `<section class="card call"><p>${esc(n.waiting(w.name || t.unnamed))}</p></section>` : c.received.length ? `<p class="good">${esc(n.kept)}</p>` : ''}
        <div class="two"><section class="card"><fieldset class="plans"><legend>${esc(n.plan)}</legend>${PLANS.map((p, i) => `<label ${i === 1 ? 'class="best"' : ''}>${i === 1 ? `<em>${esc(n.best)}</em>` : ''}<input type="radio" name="plan" value="${p}" ${p === plan ? 'checked' : ''}><span><b>${esc(n.names[i])}</b>${i === 1 ? `<small>${esc(n.pitch)}</small>` : ''}<small class="mu">${esc(n.tags[i])}</small></span><strong>${esc(usd(c.prices[p]))}</strong></label><details class="all" data-all="${p}" ${unfolded.has(p) ? 'open' : ''}><summary>${esc(n.see)}</summary>${n.years(LIMIT[p]).map(([year, list]) => `<h4>${esc(year)} <span>${esc(usd(c.prices[p]))}</span></h4><ul class="inc">${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</details>`).join('')}</fieldset><p class="late"><b>${esc(n.late[0])}</b> ${esc(n.late[1])}</p>
          <p class="price">${esc(usd(c.prices[plan]))} <small class="mu">USD ${esc(n.year)}</small></p>
          <button type="button" class="r" data-do="pay_creation" ${w ? `data-company="${esc(w.id)}"` : ''} ${busy === 'pay_creation' ? 'disabled' : ''}>${esc(busy === 'pay_creation' ? t.opening : w ? n.waitingPay : t.pay(usd(c.prices[plan])))}</button><p class="mu">${esc(n.note)}</p><p class="mu">${esc(t.secure)}</p></section>
        <section class="card"><h3>${esc(n.then)}</h3><ol class="next">${n.steps.filter((_, i) => !w || i !== 1).map(x => `<li>${esc(x)}</li>`).join('')}</ol></section></div>
        <div class="two"><section class="card"><h3>${esc(n.paid)}</h3><p class="mu">${esc(n.paidSub)}</p>${link(n.paidMsg(email))}</section>
        <section class="card"><h3>${esc(n.china)}</h3><p class="mu">${esc(n.chinaSub)}</p>${link(n.chinaMsg)}</section></div>`;
    }

    function drawRenewal() {
      if (!data) { renewal.innerHTML = loading(); return; }
      const all = renewable();
      const order = ['late', 'open', 'expired', 'unknown', 'later', 'paid'];
      const c = all.find(x => keyOf(x) === picked) || all.slice().sort((a, b) => order.indexOf(a.renewal.phase) - order.indexOf(b.renewal.phase) || (a.renewal.due < b.renewal.due ? -1 : 1))[0];
      const head = `<div class="hd"><div><h2>${esc(t.renewal)}</h2><p class="mu">${esc(all.length > 1 ? t.pick : t.renewalSub)}</p></div></div>`;
      if (!c) { renewal.innerHTML = head + `<div class="card"><p>${esc(t.none)}</p></div>`; return; }
      const r = c.renewal;
      renewal.innerHTML = head + (all.length > 1 ? `<div class="colist" role="group" aria-label="${esc(t.pick)}">${all.map(x => `<button type="button" class="co" data-renew="${esc(keyOf(x))}" aria-pressed="${x === c}"><span class="nm"><strong>${esc(name(x))}</strong><small class="mu">${esc(x.renewal.phase === 'paid' && x.renewal.next ? t.next(date(x.renewal.next)) : x.renewal.due ? when(x.renewal) : '')}</small></span><span class="tags">${phasePill(x.renewal)}</span></button>`).join('')}</div>` : '')
        + `<section class="card top"><div class="hd"><h3>${esc(name(c))}</h3>${phasePill(r)}</div>${r.due ? `<p class="due">${esc(r.phase === 'paid' && r.next ? t.next(date(r.next)) : when(r))}</p>` : ''}${intro(c)}</section>`
        + (pending ? `<p class="good" role="status">${esc(t.processingPay)}</p>` : '') + said('renewal') + autoCard(c)
        + (c.service !== 'china' && (PRESSING.includes(r.phase) || r.phase === 'paid' && !r.submitted_at) ? `<div class="two">${stepDocs(c)}${r.auto ? '' : stepPay(c)}</div>` : '');
    }
    // The offers are paid every year without the client: the next date, and a way to stop it.
    function autoCard(c) {
      const a = c.renewal.auto, k = `data-company="${esc(keyOf(c))}" ${busy.endsWith('_renewal') ? 'disabled' : ''}`;
      if (!a) return '';
      const text = !a.on ? t.autoOff(date(a.ends)) : a.charge ? t.autoOn(date(a.charge)) : '';
      const body = a.url ? `<p class="bad" role="alert">${esc(t.autoFail)}</p><a class="go" href="${esc(a.url)}" rel="noopener">${esc(t.autoPay)}</a>`
        : !a.on ? `<p>${esc(text)}</p><button type="button" class="r" data-do="resume_renewal" ${k}>${esc(t.autoResume)}</button>`
        : stopping === keyOf(c) ? `<p role="alert">${esc(t.autoSure(a.charge ? date(a.charge) : ''))}</p><div class="rw"><button type="button" data-do="stop_renewal" ${k}>${esc(t.autoYes)}</button><button type="button" data-do="keep_renewal">${esc(t.autoKeep)}</button></div>`
        : `<p>${esc(text)}</p><button type="button" class="x" data-do="ask_renewal" ${k}>${esc(t.autoStop)}</button>`;
      return `<section class="card"><h3>${esc(t.auto)}</h3>${body}</section>`;
    }
    function intro(c) {
      const r = c.renewal, asked = `${t.renewal} · ${name(c)}`;
      if (c.service === 'china' && r.phase !== 'later' && r.phase !== 'paid') return `<p>${esc(t.china)}</p>${wa(asked)}`;
      if (r.phase === 'later' && r.auto) return r.auto.on ? `<p>${esc(t.autoLater)}</p>` : '';
      if (r.phase === 'later') return `<p>${esc(t.later(date(r.due), date(r.opens)))}</p>`;
      if (r.phase === 'unknown' || r.phase === 'expired') return `<p>${esc(t[r.phase])}</p>${wa(asked)}`;
      if (r.phase === 'late') return `<p>${esc(t.late)}</p>`;
      if (r.phase === 'paid') return `<p>${esc(t.paidOn(date(r.paid_at)))}${r.submitted_at ? '' : ' ' + esc(t.stillDocs)}</p>`;
      return '';
    }
    function stepDocs(c) {
      const r = c.renewal, ready = DOCS.every(d => r.docs[d] && r.docs[d].status !== 'rejected');
      return `<section class="card"><h3><i>1</i>${esc(t.step1)}</h3><p class="mu">${esc(t.step1Sub)}</p><ul class="docs need">${DOCS.map(k => { const d = r.docs[k]; return `<li><span class="nm">${esc(t.D[k][0])}<small class="mu">${esc(t.D[k][1])}</small></span>${d ? docState(d) : ''}${sendButton('renewal_' + k, c, d ? t.replace : t.send, !d || d.status === 'rejected')}</li>`; }).join('')}</ul>
        ${r.submitted_at && ready ? `<p class="good" role="status">${esc(t.submitted)}</p>` : `<label class="ch">${esc(t.changes)}<textarea rows="2" maxlength="2000" data-changes placeholder="${esc(t.changesPh)}">${esc(changes[keyOf(c)] ?? r.changes)}</textarea></label>
        <button type="button" class="${ready ? 'r' : ''}" data-do="submit" data-company="${esc(keyOf(c))}" ${busy === 'submit' ? 'disabled' : ''}>${esc(t.submit)}</button>`}</section>`;
    }
    function stepPay(c) {
      const r = c.renewal;
      if (r.phase === 'paid') return `<section class="card"><h3><i>✓</i>${esc(t.step2)}</h3><p>${esc(t.paidOn(date(r.paid_at)))}</p></section>`;
      return `<section class="card"><h3><i>2</i>${esc(t.step2)}</h3><p class="price">${esc(usd(r.price))} <small class="mu">USD ${esc(t.year)}</small></p><ul class="inc">${[...t.includes, ...t.N.years(+/\d+$/.exec(r.bookkeeping))[1][1].slice(5)].map(x => `<li>${esc(x)}</li>`).join('')}</ul>${/\d$/.test(r.bookkeeping) ? '' : `<p class="mu">${esc(t.excluded)}</p>`}
        <button type="button" class="r" data-do="pay" data-company="${esc(keyOf(c))}" ${busy === 'pay' ? 'disabled' : ''}>${esc(busy === 'pay' ? t.opening : t.pay(usd(r.price)))}</button><p class="mu">${esc(t.secure)}</p></section>`;
    }

    function drawBanner() {
      const due = data ? pressing() : [];
      const text = due.length > 1 ? t.bannerMany(due.length) : due[0] ? t.banner(name(due[0]), when(due[0].renewal)) : '';
      for (const box of banners || []) {
        box.hidden = !text;
        box.classList.add('renew-note');
        box.classList.toggle('late', due.some(c => c.renewal.phase === 'late'));
        box.innerHTML = text ? `<span>${esc(text)}</span><button type="button">${esc(t.see)}</button>` : '';
        if (text) box.querySelector('button').onclick = () => { picked = due.length === 1 ? keyOf(due[0]) : null; drawRenewal(); openTab('renewal'); };
      }
      onState({data, due: due.length, failed: error});
    }
    function draw() { drawList(); drawCreation(); drawRenewal(); drawBanner(); }

    async function load() {
      error = false;
      try { data = await api.load(); } catch (e) { error = !data; }
      draw();
    }
    async function act(body, key, where) {
      busy = key; note = null; draw();
      try {
        const answer = await api.act(body);
        if (answer.url) { api.pay(answer.url); return; } // the button stays off while Stripe opens
        pending = !!answer.pending; data = answer; busy = '';
      } catch (e) { busy = ''; note = {where, bad: true, text: e.message === 'documents' ? t.needAll : t.failed}; }
      draw();
    }
    // Back from paying a new company: waits for Stripe, then the dashboard shows the form.
    async function paid(id) {
      hold = 'wait'; draw();
      for (const seconds of [0, 2, 3, 5, 8, 12, 15, 15]) {
        await new Promise(done => setTimeout(done, seconds * 1000));
        try {
          const answer = await api.act({do: 'confirm', session_id: id});
          if (answer.pending) continue;
          data = answer; note = null;
          // The file of this company is already sent: nothing left to fill in or to pay.
          if (answer.creation.state !== 'open') { note = {where: 'list', text: t.N.got}; openTab('documents'); }
          hold = null; draw();
          return 'paid';
        } catch (e) {
          if (e.message === 'claimed') { hold = 'elsewhere'; draw(); return hold; }
          if (e.message === 'session') { hold = null; draw(); return 'none'; }
        }
      }
      hold = 'slow'; draw();
      return hold;
    }
    // The server refused the file: no payment. Says so above the payment.
    async function refused() { data = await api.load(); note = {where: 'creation', bad: true, text: t.N.closed}; draw(); }
    function send(id) {
      const [type, key] = id.split('|'), company = data.companies.find(c => keyOf(c) === key), where = type.startsWith('renewal_') ? 'renewal' : 'company';
      const input = document.createElement('input');
      input.type = 'file'; input.accept = 'image/*,.pdf';
      input.onchange = async () => {
        const file = input.files[0];
        if (!file) return;
        const bad = !/^image\/|^application\/pdf$/.test(file.type) ? t.type : file.size > 20 * 1024 * 1024 ? t.big : '';
        if (bad) { note = {where, bad: true, text: bad}; return draw(); }
        busy = id; note = null; draw();
        try { await api.upload({type, name: T.en.D[type.replace('renewal_', '')][0] + (where === 'renewal' ? ' (renewal)' : ''), file, company: company.id}); data = await api.load(); }
        catch (e) { note = {where, bad: true, text: t.failed}; }
        busy = ''; draw();
      };
      input.click();
    }
    const find = id => [...data.companies.flatMap(c => [...c.documents, ...c.official.map(d => ({...d, official: true}))]), ...data.unassigned].find(d => d.id === id);
    async function onClick(e) {
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset;
      if (d.open) { opened = d.open; note = null; drawList(); list.querySelector('h2').focus({preventScroll: true}); scrollTo(0, 0); }
      else if (d.renew) { picked = d.renew; note = null; drawRenewal(); if (list.contains(b)) openTab('renewal'); }
      else if (d.send) send(d.send);
      else if (d.get) { b.disabled = true; try { await api.download(find(d.get)); } catch (x) { note = {where: 'company', bad: true, text: t.failed}; drawList(); } b.disabled = false; }
      else if (d.do === 'back') { opened = null; drawList(); }
      else if (d.do === 'create') api.create();
      else if (d.do === 'reload') load();
      else if (d.do === 'check') location.reload();
      else if (d.do === 'pay_creation') act({do: 'pay_creation', plan, lang, ref: api.ref?.(), ...(d.company && {company: d.company})}, 'pay_creation', 'creation');
      else if (d.do === 'ask_renewal' || d.do === 'keep_renewal') { stopping = d.do === 'ask_renewal' ? d.company : null; drawRenewal(); }
      else if (d.do === 'stop_renewal' || d.do === 'resume_renewal') { stopping = null; act({do: d.do, company: data.companies.find(x => keyOf(x) === d.company).id}, d.do, 'renewal'); }
      else if (d.do === 'submit' || d.do === 'pay') {
        const c = data.companies.find(x => keyOf(x) === d.company);
        act(d.do === 'pay' ? {do: 'pay', company: c.id, lang} : {do: 'submit', company: c.id, changes: changes[d.company] ?? c.renewal.changes}, d.do, 'renewal');
      }
    }
    list.addEventListener('click', onClick);
    renewal.addEventListener('click', onClick);
    creation?.addEventListener('click', onClick);
    creation?.addEventListener('change', e => { if (e.target.name === 'plan') { plan = e.target.value; drawCreation(); creation.querySelector('[name=plan]:checked').focus(); } });
    renewal.addEventListener('input', e => { if (e.target.matches('[data-changes]')) changes[renewal.querySelector('[data-do=submit]').dataset.company] = e.target.value; });
    // Back from the browser's "previous" button on the Stripe page: the pay button works again.
    addEventListener('pageshow', e => { if (e.persisted) { busy = ''; draw(); } });
    draw();
    return {load, refused, set(next) { data = next; draw(); }, confirm: (id, where = 'renewal') => where === 'creation' ? paid(id) : act({do: 'confirm', session_id: id}, 'confirm', where), setLang(l) { setTexts(l); draw(); }, open(id) { opened = id; drawList(); }};
  }
  return {mount, T};
})();
if (typeof module !== 'undefined') module.exports = LuminosCompanies;
