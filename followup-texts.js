// Prospect follow-ups: when each step is due and what it says (email + WhatsApp), in EN / FR / ES / ZH.
// Loaded in the admin (window.LuminosFollowups) and by lib/lead-followups.js (require).
(function (root) {
  const DAY = 86400000;
  // Follow-up steps after the first contact. A step is no longer sent once the next one is due,
  // and nothing is sent more than 2 days after the last step.
  const STEPS = [{key: 'd1', after: 1 * DAY}, {key: 'd3', after: 3 * DAY}, {key: 'd7', after: 7 * DAY}];
  const EXPIRES = 9 * DAY;
  const WHATSAPP = '85266455426';
  const SITE = 'https://www.luminoscorp.com';
  const REVIEWS = {en: 'https://www.trustpilot.com/review/luminoscorp.com', fr: 'https://fr.trustpilot.com/review/luminoscorp.com', es: 'https://www.trustpilot.com/review/luminoscorp.com', zh: 'https://www.trustpilot.com/review/luminoscorp.com'};

  // The step to send now (or null): the latest step already due, if it was not sent yet
  // and no later step was sent. `sent` holds the keys already done on this channel.
  function dueStep(firstAt, now, sent) {
    const age = now - firstAt;
    if (!Number.isFinite(age) || age < STEPS[0].after || age > EXPIRES) return null;
    let due = null;
    for (const s of STEPS) if (age >= s.after) due = s.key;
    const order = STEPS.map(s => s.key);
    const done = order.filter(k => sent && sent[k]);
    if (done.some(k => order.indexOf(k) >= order.indexOf(due))) return null;
    return due;
  }

  const LANGS = ['en', 'fr', 'es', 'zh'];
  const pickLang = lang => LANGS.includes(String(lang || '').slice(0, 2).toLowerCase()) ? String(lang).slice(0, 2).toLowerCase() : 'en';
  const firstName = name => String(name || '').trim().split(/\s+/)[0].slice(0, 40);

  // Where to continue, in each language: [page, button].
  const SERVICE = {
    en: {
      hong_kong: ['/start', 'Start my company'],
      china: ['/china#contact', 'Get my quote'],
      china_visa: ['/china-visa#contact', 'Get my quote'],
      renewal: ['/renewal', 'Renew my company']
    },
    fr: {
      hong_kong: ['/start', 'Créer ma société'],
      china: ['/fr/china#contact', 'Recevoir mon devis'],
      china_visa: ['/fr/china-visa#contact', 'Recevoir mon devis'],
      renewal: ['/renewal', 'Renouveler ma société']
    },
    es: {
      hong_kong: ['/start', 'Crear mi empresa'],
      china: ['/es/china#contact', 'Recibir mi presupuesto'],
      china_visa: ['/es/china-visa#contact', 'Recibir mi presupuesto'],
      renewal: ['/renewal', 'Renovar mi empresa']
    },
    zh: {
      hong_kong: ['/start', '开始注册公司'],
      china: ['/zh/china#contact', '获取报价'],
      china_visa: ['/zh/china-visa#contact', '获取报价'],
      renewal: ['/renewal', '为公司续期']
    }
  };

  const T = {
    en: {
      hi: n => n ? `Hi ${n},` : 'Hi,',
      review: {subject: () => 'Would you leave us a review?', title: 'Thank you for trusting Luminos', body: () => 'Your file is complete. Would you take one minute to share your experience? Your review helps other entrepreneurs choose with confidence.', button: 'Leave a review'},
      footer: 'You are receiving this email because you contacted Luminos.', unsubscribe: 'Unsubscribe',
      wa: {
        review: (n, url) => `Hi ${n || ''}, thank you for trusting Luminos 🙏 Would you take one minute to leave us a review? ${url}`.replace(' ,', ',')
      }
    },
    fr: {
      hi: n => n ? `Bonjour ${n},` : 'Bonjour,',
      review: {subject: () => 'Vous nous laissez un avis ?', title: 'Merci pour votre confiance', body: () => 'Votre dossier est terminé. Auriez-vous une minute pour partager votre expérience ? Votre avis aide d’autres entrepreneurs à choisir en confiance.', button: 'Laisser un avis'},
      footer: 'Vous recevez cet email parce que vous avez contacté Luminos.', unsubscribe: 'Se désabonner',
      wa: {
        review: (n, url) => `Bonjour ${n || ''}, merci pour votre confiance 🙏 Auriez-vous une minute pour nous laisser un avis ? ${url}`.replace(' ,', ',')
      }
    },
    es: {
      hi: n => n ? `Hola ${n}:` : 'Hola:',
      review: {subject: () => '¿Nos dejas una reseña?', title: 'Gracias por confiar en Luminos', body: () => 'Tu expediente está completo. ¿Tienes un minuto para compartir tu experiencia? Tu reseña ayuda a otros emprendedores a elegir con confianza.', button: 'Dejar una reseña'},
      footer: 'Recibes este email porque contactaste con Luminos.', unsubscribe: 'Darse de baja',
      wa: {
        review: (n, url) => `Hola ${n || ''}, gracias por confiar en Luminos 🙏 ¿Tienes un minuto para dejarnos una reseña? ${url}`.replace(' ,', ',')
      }
    },
    zh: {
      hi: n => n ? `${n}，您好：` : '您好：',
      review: {subject: () => '能为我们留下评价吗？', title: '感谢您信任 Luminos', body: () => '您的业务已办理完成。能否花一分钟分享您的体验？您的评价能帮助其他创业者放心选择。', button: '留下评价'},
      footer: '您收到此邮件是因为您曾联系过 Luminos。', unsubscribe: '退订',
      wa: {
        review: (n, url) => `${n ? n + '，' : ''}您好，感谢您信任 Luminos 🙏 能否花一分钟为我们留下评价？${url}`
      }
    }
  };

  // Follow-up texts per service: each step answers one hesitation. `after` comes under the numbered list, `ask` is the message already
  // written when the prospect opens WhatsApp, `wa` is the text the team sends by hand.
  const LAST = {
    en: 'This is our last message. If your project is still on, reply to this email or write to us on WhatsApp.',
    fr: 'C’est notre dernier message. Si votre projet est toujours d’actualité, répondez à cet email ou écrivez-nous sur WhatsApp.',
    es: 'Este es nuestro último mensaje. Si tu proyecto sigue en pie, responde a este email o escríbenos por WhatsApp.',
    zh: '这是我们的最后一封邮件。如果您的项目仍在计划中，请回复此邮件或通过 WhatsApp 联系我们。'
  };
  const COPY = {
    fr: {
      hong_kong: {
        d1: {subject: 'Votre société à Hong Kong, sans prendre l’avion', title: 'Créez votre société sans vous déplacer',
          body: ['Pour créer votre société, il nous faut trois idées de nom, votre activité, votre passeport, un selfie et un justificatif de domicile. Vous envoyez tout en ligne.',
            'Nous déposons ensuite votre dossier au registre de Hong Kong. Comptez 3 à 5 jours.',
            'Dites-nous en une phrase ce que vous vendez, et nous vous répondons avec la première étape.'],
          button: 'Décrire mon projet sur WhatsApp', ask: 'Bonjour, je souhaite créer une société à Hong Kong. Voici ce que je vends : ',
          wa: 'ici l’équipe Luminos 👋 Vous nous avez écrit pour créer une société à Hong Kong. Tout se fait en ligne, sans vous déplacer. Que vendez-vous ? Je vous réponds avec la première étape.'},
        d3: {eyebrow: 'Compte professionnel', subject: 'Comment recevoir l’argent de vos clients ?', title: 'Et le compte professionnel ?',
          body: ['Une fois votre société créée, vous pouvez demander un compte à son nom, pour recevoir des virements et payer vos fournisseurs. Nous préparons cette demande avec vous :'],
          list: ['Vous nous dites où sont vos clients et dans quelles devises ils vous paient.', 'Nous vous aidons à choisir une solution, par exemple Airwallex ou Wise.', 'Nous réunissons avec vous les documents demandés.'],
          after: ['L’établissement étudie votre dossier et décide de l’ouverture. Il peut demander un appel vidéo ou un rendez-vous.'],
          wa: 'on nous demande souvent comment recevoir l’argent des clients avec une société à Hong Kong. Nous vous aidons à préparer la demande de compte professionnel. Dans quelles devises vos clients vous paient-ils ?'},
        d7: {subject: 'L’avis de deux clients de Luminos', title: 'Ce que nos clients disent de nous',
          body: ['Confier la création de sa société à une équipe que l’on n’a jamais rencontrée demande de la confiance. Voici deux avis publiés sur Trustpilot :'],
          quotes: [['Société ouverte en 5 jours. Excellent suivi.', 'Berrajah'], ['Bon service, très content de travailler avec eux, équipe rapide et honnête.', 'Clem']], reviews: 'Lire tous les avis sur Trustpilot',
          after: ['Les délais varient selon le dossier.', LAST.fr], button: 'Reprendre mon projet sur WhatsApp', ask: 'Bonjour, je souhaite reprendre mon projet de société à Hong Kong.',
          wa: 'c’est mon dernier message au sujet de votre société à Hong Kong. Si vous hésitez encore, les avis de nos clients sont ici : https://fr.trustpilot.com/review/luminoscorp.com Voulez-vous que nous reprenions votre projet ?'}
      },
      china: {
        d1: {subject: 'Votre société en Chine : trois questions pour votre devis', title: 'Trois réponses, et nous préparons votre devis',
          body: ['Le prix et les étapes dépendent de votre projet. Pour préparer votre devis, dites-nous :'],
          list: ['Dans quelle ville voulez-vous travailler ?', 'Qui détiendra la société ?', 'Que vendrez-vous ?'],
          after: ['Vous hésitez sur la ville ? Dites-nous où sont vos clients, et nous étudions ce point avec vous.'],
          button: 'Répondre sur WhatsApp', ask: 'Bonjour, je souhaite un devis pour une société en Chine. Ville : … Associés : … Activité : …',
          wa: 'ici l’équipe Luminos 👋 Vous nous avez écrit pour créer une société en Chine. Pour préparer votre devis : dans quelle ville voulez-vous travailler, qui détiendra la société et que vendrez-vous ?'},
        d3: {eyebrow: 'Bien choisir', subject: 'Hong Kong ou Chine continentale ?', title: 'Hong Kong ou Chine continentale ?',
          body: ['Une société en Chine continentale convient si vous vendez sur place, recrutez une équipe ou encaissez des paiements en Chine.',
            'Une société à Hong Kong convient au commerce international et aux clients à l’étranger.',
            'Dites-nous où sont vos clients. Nous vous aidons à choisir avant de vous envoyer le devis.'],
          wa: 'vous hésitez peut-être entre Hong Kong et la Chine continentale. Où seront vos clients : en Chine ou à l’étranger ? Je vous dis quelle société convient.'},
        d7: {subject: 'Votre société en Chine, après la création', title: 'Et une fois la société créée ?',
          body: ['En Chine, une société s’enregistre auprès du bureau des impôts pour facturer. Elle dépose ensuite ses comptes et ses rapports chaque année.',
            'Notre équipe à Guangzhou prépare l’enregistrement fiscal, puis coordonne l’audit et les déclarations annuelles avec vous.'],
          after: [LAST.fr], button: 'Reprendre mon projet sur WhatsApp', ask: 'Bonjour, je souhaite reprendre mon projet de société en Chine.',
          wa: 'c’est mon dernier message au sujet de votre société en Chine. Après la création, notre équipe à Guangzhou suit aussi les impôts et les déclarations annuelles. Voulez-vous toujours recevoir un devis ?'}
      },
      china_visa: {
        d1: {subject: 'Quel visa pour la Chine ?', title: 'Trouvons le visa qui vous correspond',
          body: ['Le visa dépend de votre situation. Pour vous répondre, il nous faut trois informations :'],
          list: ['Le motif : affaires, tourisme, famille ou installation en Chine.', 'Vos dates et les villes prévues.', 'La nationalité de chaque voyageur.'],
          after: ['Nous vous indiquons ensuite le visa à étudier et les documents à préparer.'],
          button: 'Répondre sur WhatsApp', ask: 'Bonjour, je prépare un visa pour la Chine. Motif : … Dates et villes : … Nationalité : …',
          wa: 'ici l’équipe Luminos 👋 Vous nous avez écrit pour un visa pour la Chine. Quel est le motif de votre séjour, à quelles dates, et quelle est votre nationalité ? Je vous indique les documents à préparer.'},
        d3: {eyebrow: 'Vos documents', subject: 'Nous vérifions vos documents avant le dépôt', title: 'Un dossier vérifié avant le dépôt',
          body: ['Vous n’avez pas à deviner quels documents fournir :'],
          list: ['Vous recevez la liste des documents adaptée à votre situation.', 'Nous les vérifions avec vous avant le dépôt.', 'Votre interlocuteur répond à vos questions sur WhatsApp jusqu’à votre départ.'],
          after: ['Les délais dépendent du visa et de l’autorité qui le délivre. Donnez-nous vos dates dès que possible pour garder une marge.'],
          wa: 'pour votre visa pour la Chine, nous vérifions vos documents avec vous avant le dépôt. Avez-vous déjà vos dates ? Plus tôt nous les avons, plus vous gardez de marge.'},
        d7: {subject: 'Votre séjour en Chine est-il toujours prévu ?', title: 'Votre séjour en Chine est-il toujours prévu ?',
          body: ['Si vos dates ont changé, envoyez-nous simplement les nouvelles. Nous vérifions les règles d’entrée pour votre nationalité à la date de votre voyage.'],
          after: [LAST.fr], button: 'Envoyer mes dates sur WhatsApp', ask: 'Bonjour, voici mes dates pour la Chine : ',
          wa: 'c’est mon dernier message au sujet de votre visa pour la Chine. Votre séjour est-il toujours prévu ? Si oui, envoyez-moi vos dates et nous reprenons.'}
      },
      renewal: {
        d1: {eyebrow: 'Votre société', subject: 'Le renouvellement de votre société à Hong Kong', title: 'Renouvelez votre société pour un an',
          body: ['Le renouvellement avec Luminos comprend, pour un an :'],
          list: ['Le dépôt de votre déclaration annuelle.', 'Le renouvellement de votre enregistrement commercial.', 'Le siège social et le secrétaire de société.'],
          after: ['Envoyez-nous le nom de votre société et sa date de création, et nous vous disons quoi faire ensuite.'],
          button: 'Renouveler sur WhatsApp', ask: 'Bonjour, je souhaite renouveler ma société à Hong Kong. Nom : … Date de création : …',
          wa: 'ici l’équipe Luminos 👋 Vous nous avez écrit pour renouveler votre société à Hong Kong. Quel est son nom, et quelle est sa date de création ? Je vous dis quoi faire ensuite.'},
        d3: {eyebrow: 'La date à retenir', subject: 'Avant quelle date renouveler votre société ?', title: 'Avant quelle date renouveler ?',
          body: ['La déclaration annuelle se dépose dans les 42 jours qui suivent l’anniversaire de la création de votre société.',
            'Dans les délais, les frais officiels sont de 105 HKD. En retard, ils passent à 870 HKD, puis jusqu’à 3 480 HKD.',
            'Vous ne connaissez pas la date ? Envoyez-nous le nom de votre société et nous la vérifions.'],
          wa: 'la déclaration annuelle de votre société se dépose dans les 42 jours après son anniversaire, et les frais augmentent en cas de retard. Voulez-vous que je vérifie votre date ? Il me faut juste le nom de la société.'},
        d7: {eyebrow: 'Dernier message', subject: 'Votre société est-elle déjà renouvelée ?', title: 'Votre société est-elle déjà renouvelée ?',
          body: ['Si c’est fait, vous pouvez ignorer cet email.', 'Sinon, envoyez-nous le nom de votre société. Nous vérifions la date et préparons les documents.'],
          after: ['C’est notre dernier message à ce sujet.'], button: 'Renouveler avec Luminos sur WhatsApp', ask: 'Bonjour, je souhaite renouveler ma société à Hong Kong. Nom : ',
          wa: 'c’est mon dernier message au sujet du renouvellement. Votre société est-elle déjà renouvelée ? Sinon, envoyez-moi son nom et je vérifie la date.'}
      }
    },
    en: {
      hong_kong: {
        d1: {subject: 'Your Hong Kong company, without the flight', title: 'Set up your company without travelling',
          body: ['To set up your company, we need three name ideas, your activity, your passport, a selfie and a proof of address. You send everything online.',
            'We then file your application with the Hong Kong registry. Allow 3 to 5 days.',
            'Tell us in one sentence what you sell, and we’ll reply with the first step.'],
          button: 'Describe my project on WhatsApp', ask: 'Hello, I would like to set up a company in Hong Kong. Here is what I sell: ',
          wa: 'this is the Luminos team 👋 You wrote to us about setting up a company in Hong Kong. Everything is done online, with no need to travel. What do you sell? I’ll reply with the first step.'},
        d3: {eyebrow: 'Business account', subject: 'How will you receive your clients’ money?', title: 'What about the business account?',
          body: ['Once your company is set up, you can apply for an account in its name, to receive transfers and pay your suppliers. We prepare the application with you:'],
          list: ['You tell us where your clients are and which currencies they pay you in.', 'We help you choose a solution, such as Airwallex or Wise.', 'We gather the requested documents with you.'],
          after: ['The provider reviews your application and decides whether to open the account. It may ask for a video call or an appointment.'],
          wa: 'people often ask us how to receive client payments with a Hong Kong company. We help you prepare the business account application. Which currencies do your clients pay you in?'},
        d7: {subject: 'What two Luminos clients say', title: 'What our clients say about us',
          body: ['It takes trust to let a team you have never met set up your company. Here are two reviews published on Trustpilot:'],
          quotes: [['Company opened in 5 days. Excellent follow-up.', 'Berrajah'], ['Good service, very happy to work with them, fast and honest team.', 'Clem']], reviews: 'Read all the reviews on Trustpilot',
          after: ['Timing varies from one case to another.', LAST.en], button: 'Resume my project on WhatsApp', ask: 'Hello, I would like to resume my Hong Kong company project.',
          wa: 'this is my last message about your Hong Kong company. If you’re still unsure, you can read our clients’ reviews here: https://www.trustpilot.com/review/luminoscorp.com Would you like to pick your project back up?'}
      },
      china: {
        d1: {subject: 'Your company in China: three questions for your quote', title: 'Three answers, and we prepare your quote',
          body: ['The price and the steps depend on your project. To prepare your quote, tell us:'],
          list: ['Which city do you want to work in?', 'Who will own the company?', 'What will you sell?'],
          after: ['Not sure about the city? Tell us where your clients are, and we’ll look at it with you.'],
          button: 'Reply on WhatsApp', ask: 'Hello, I would like a quote for a company in China. City: … Owners: … Activity: …',
          wa: 'this is the Luminos team 👋 You wrote to us about setting up a company in China. To prepare your quote: which city do you want to work in, who will own the company and what will you sell?'},
        d3: {eyebrow: 'Making the right choice', subject: 'Hong Kong or mainland China?', title: 'Hong Kong or mainland China?',
          body: ['A company in mainland China suits you if you sell locally, hire a team or receive payments in China.',
            'A Hong Kong company suits international trade and overseas clients.',
            'Tell us where your clients are. We’ll help you choose before we send your quote.'],
          wa: 'you may be hesitating between Hong Kong and mainland China. Where will your clients be: in China or overseas? I’ll tell you which company fits.'},
        d7: {subject: 'Your company in China, after the setup', title: 'What happens once the company is set up?',
          body: ['In China, a company registers with the tax bureau so it can issue invoices. It then files its accounts and reports every year.',
            'Our team in Guangzhou prepares the tax registration, then coordinates the audit and annual filings with you.'],
          after: [LAST.en], button: 'Resume my project on WhatsApp', ask: 'Hello, I would like to resume my China company project.',
          wa: 'this is my last message about your company in China. After the setup, our team in Guangzhou also handles taxes and annual filings. Would you still like a quote?'}
      },
      china_visa: {
        d1: {subject: 'Which visa for China?', title: 'Let’s find the right visa for you',
          body: ['The visa depends on your situation. To answer you, we need three things:'],
          list: ['The reason: business, tourism, family or moving to China.', 'Your dates and the cities you plan to visit.', 'The nationality of each traveller.'],
          after: ['We then tell you which visa to look at and which documents to prepare.'],
          button: 'Reply on WhatsApp', ask: 'Hello, I am preparing a visa for China. Reason: … Dates and cities: … Nationality: …',
          wa: 'this is the Luminos team 👋 You wrote to us about a visa for China. What is the reason for your stay, what are your dates, and what is your nationality? I’ll tell you which documents to prepare.'},
        d3: {eyebrow: 'Your documents', subject: 'We check your documents before you apply', title: 'Your file, checked before you apply',
          body: ['You don’t have to guess which documents to provide:'],
          list: ['You receive a list of documents that fits your situation.', 'We check them with you before they are submitted.', 'Your contact person answers your questions on WhatsApp until you leave.'],
          after: ['Processing times depend on the visa and the authority that issues it. Send us your dates as early as you can to keep some margin.'],
          wa: 'for your China visa, we check your documents with you before they are submitted. Do you have your dates yet? The earlier we have them, the more margin you keep.'},
        d7: {subject: 'Are you still planning your stay in China?', title: 'Are you still planning your stay in China?',
          body: ['If your dates have changed, just send us the new ones. We’ll check the entry rules for your nationality on your travel dates.'],
          after: [LAST.en], button: 'Send my dates on WhatsApp', ask: 'Hello, here are my dates for China: ',
          wa: 'this is my last message about your China visa. Are you still planning your stay? If so, send me your dates and we’ll pick it back up.'}
      },
      renewal: {
        d1: {eyebrow: 'Your company', subject: 'Renewing your Hong Kong company', title: 'Renew your company for one year',
          body: ['Renewal with Luminos includes, for one year:'],
          list: ['Filing your annual return.', 'Renewing your business registration.', 'Your registered address and company secretary.'],
          after: ['Send us your company name and its incorporation date, and we’ll tell you the next step.'],
          button: 'Renew my company on WhatsApp', ask: 'Hello, I would like to renew my Hong Kong company. Name: … Incorporation date: …',
          wa: 'this is the Luminos team 👋 You wrote to us about renewing your Hong Kong company. What is its name, and when was it incorporated? I’ll tell you the next step.'},
        d3: {eyebrow: 'The date to remember', subject: 'When is your company’s renewal due?', title: 'When is your renewal due?',
          body: ['The annual return must be filed within 42 days after the anniversary of your company’s incorporation.',
            'On time, the official fee is HK$105. If it is late, it rises to HK$870, then up to HK$3,480.',
            'Not sure of the date? Send us your company name and we’ll check it.'],
          wa: 'your company’s annual return must be filed within 42 days after its anniversary, and the fee goes up if it is late. Would you like me to check your date? I just need the company name.'},
        d7: {eyebrow: 'Last message', subject: 'Has your company been renewed yet?', title: 'Has your company been renewed yet?',
          body: ['If it has, you can ignore this email.', 'If not, send us your company name. We’ll check the date and prepare the documents.'],
          after: ['This is our last message about it.'], button: 'Renew with Luminos on WhatsApp', ask: 'Hello, I would like to renew my Hong Kong company. Name: ',
          wa: 'this is my last message about the renewal. Has your company been renewed yet? If not, send me its name and I’ll check the date.'}
      }
    },
    es: {
      hong_kong: {
        d1: {subject: 'Tu empresa en Hong Kong, sin coger un avión', title: 'Crea tu empresa sin desplazarte',
          body: ['Para crear tu empresa necesitamos tres ideas de nombre, tu actividad, tu pasaporte, un selfie y un comprobante de domicilio. Lo envías todo en línea.',
            'Después presentamos tu solicitud en el registro de Hong Kong. Calcula de 3 a 5 días.',
            'Cuéntanos en una frase qué vendes y te respondemos con el primer paso.'],
          button: 'Contar mi proyecto por WhatsApp', ask: 'Hola, quiero crear una empresa en Hong Kong. Esto es lo que vendo: ',
          wa: 'somos el equipo de Luminos 👋 Nos escribiste para crear una empresa en Hong Kong. Todo se hace en línea, sin desplazarte. ¿Qué vendes? Te respondo con el primer paso.'},
        d3: {eyebrow: 'Cuenta de empresa', subject: '¿Cómo recibir el dinero de tus clientes?', title: '¿Y la cuenta de empresa?',
          body: ['Una vez creada tu empresa, puedes solicitar una cuenta a su nombre para recibir transferencias y pagar a tus proveedores. Preparamos la solicitud contigo:'],
          list: ['Nos dices dónde están tus clientes y en qué monedas te pagan.', 'Te ayudamos a elegir una solución, por ejemplo Airwallex o Wise.', 'Reunimos contigo los documentos que te piden.'],
          after: ['La entidad estudia tu solicitud y decide si abre la cuenta. Puede pedirte una videollamada o una cita.'],
          wa: 'nos preguntan a menudo cómo recibir el dinero de los clientes con una empresa en Hong Kong. Te ayudamos a preparar la solicitud de cuenta de empresa. ¿En qué monedas te pagan tus clientes?'},
        d7: {subject: 'La opinión de dos clientes de Luminos', title: 'Lo que dicen nuestros clientes',
          body: ['Dejar la creación de tu empresa en manos de un equipo que no conoces en persona requiere confianza. Aquí tienes dos reseñas publicadas en Trustpilot:'],
          quotes: [['Empresa abierta en 5 días. Excelente seguimiento.', 'Berrajah'], ['Buen servicio, muy contento de trabajar con ellos, un equipo rápido y honesto.', 'Clem']], reviews: 'Leer todas las reseñas en Trustpilot',
          after: ['Los plazos varían según el expediente.', LAST.es], button: 'Retomar mi proyecto por WhatsApp', ask: 'Hola, quiero retomar mi proyecto de empresa en Hong Kong.',
          wa: 'este es mi último mensaje sobre tu empresa en Hong Kong. Si todavía tienes dudas, aquí están las reseñas de nuestros clientes: https://www.trustpilot.com/review/luminoscorp.com ¿Quieres que retomemos tu proyecto?'}
      },
      china: {
        d1: {subject: 'Tu empresa en China: tres preguntas para tu presupuesto', title: 'Tres respuestas y preparamos tu presupuesto',
          body: ['El precio y los pasos dependen de tu proyecto. Para preparar tu presupuesto, dinos:'],
          list: ['¿En qué ciudad quieres trabajar?', '¿Quién será el propietario de la empresa?', '¿Qué vas a vender?'],
          after: ['¿Dudas sobre la ciudad? Dinos dónde están tus clientes y lo estudiamos contigo.'],
          button: 'Responder por WhatsApp', ask: 'Hola, quiero un presupuesto para una empresa en China. Ciudad: … Propietarios: … Actividad: …',
          wa: 'somos el equipo de Luminos 👋 Nos escribiste para crear una empresa en China. Para preparar tu presupuesto: ¿en qué ciudad quieres trabajar, quién será el propietario y qué vas a vender?'},
        d3: {eyebrow: 'Elegir bien', subject: '¿Hong Kong o China continental?', title: '¿Hong Kong o China continental?',
          body: ['Una empresa en China continental te conviene si vendes allí, contratas un equipo o recibes pagos en China.',
            'Una empresa en Hong Kong conviene para el comercio internacional y los clientes de otros países.',
            'Dinos dónde están tus clientes. Te ayudamos a elegir antes de enviarte el presupuesto.'],
          wa: 'quizá dudas entre Hong Kong y China continental. ¿Dónde estarán tus clientes: en China o en otros países? Te digo qué empresa te conviene.'},
        d7: {subject: 'Tu empresa en China, después de crearla', title: '¿Y una vez creada la empresa?',
          body: ['En China, una empresa se registra en la oficina de impuestos para poder facturar. Después presenta sus cuentas y sus informes cada año.',
            'Nuestro equipo en Guangzhou prepara el registro fiscal y luego coordina contigo la auditoría y las declaraciones anuales.'],
          after: [LAST.es], button: 'Retomar mi proyecto por WhatsApp', ask: 'Hola, quiero retomar mi proyecto de empresa en China.',
          wa: 'este es mi último mensaje sobre tu empresa en China. Después de crearla, nuestro equipo en Guangzhou también se ocupa de los impuestos y las declaraciones anuales. ¿Todavía quieres recibir un presupuesto?'}
      },
      china_visa: {
        d1: {subject: '¿Qué visado necesitas para China?', title: 'Encontremos el visado que te corresponde',
          body: ['El visado depende de tu situación. Para responderte necesitamos tres datos:'],
          list: ['El motivo: negocios, turismo, familia o mudarte a China.', 'Tus fechas y las ciudades previstas.', 'La nacionalidad de cada viajero.'],
          after: ['Después te indicamos qué visado estudiar y qué documentos preparar.'],
          button: 'Responder por WhatsApp', ask: 'Hola, estoy preparando un visado para China. Motivo: … Fechas y ciudades: … Nacionalidad: …',
          wa: 'somos el equipo de Luminos 👋 Nos escribiste por un visado para China. ¿Cuál es el motivo de tu estancia, en qué fechas y cuál es tu nacionalidad? Te indico los documentos que debes preparar.'},
        d3: {eyebrow: 'Tus documentos', subject: 'Revisamos tus documentos antes de presentarlos', title: 'Un expediente revisado antes de presentarlo',
          body: ['No tienes que adivinar qué documentos aportar:'],
          list: ['Recibes la lista de documentos adaptada a tu situación.', 'Los revisamos contigo antes de presentarlos.', 'Tu persona de contacto responde a tus preguntas por WhatsApp hasta tu salida.'],
          after: ['Los plazos dependen del visado y de la autoridad que lo expide. Envíanos tus fechas cuanto antes para tener margen.'],
          wa: 'para tu visado para China, revisamos tus documentos contigo antes de presentarlos. ¿Ya tienes tus fechas? Cuanto antes las tengamos, más margen tendrás.'},
        d7: {subject: '¿Sigue en pie tu estancia en China?', title: '¿Sigue en pie tu estancia en China?',
          body: ['Si tus fechas han cambiado, envíanos las nuevas. Comprobamos las normas de entrada para tu nacionalidad en la fecha de tu viaje.'],
          after: [LAST.es], button: 'Enviar mis fechas por WhatsApp', ask: 'Hola, estas son mis fechas para China: ',
          wa: 'este es mi último mensaje sobre tu visado para China. ¿Sigue en pie tu estancia? Si es así, envíame tus fechas y lo retomamos.'}
      },
      renewal: {
        d1: {eyebrow: 'Tu empresa', subject: 'La renovación de tu empresa en Hong Kong', title: 'Renueva tu empresa por un año',
          body: ['La renovación con Luminos incluye, durante un año:'],
          list: ['La presentación de tu declaración anual.', 'La renovación de tu registro mercantil.', 'El domicilio social y el secretario societario.'],
          after: ['Envíanos el nombre de tu empresa y su fecha de constitución, y te decimos cuál es el siguiente paso.'],
          button: 'Renovar por WhatsApp', ask: 'Hola, quiero renovar mi empresa en Hong Kong. Nombre: … Fecha de constitución: …',
          wa: 'somos el equipo de Luminos 👋 Nos escribiste para renovar tu empresa en Hong Kong. ¿Cómo se llama y cuál es su fecha de constitución? Te digo cuál es el siguiente paso.'},
        d3: {eyebrow: 'La fecha clave', subject: '¿Antes de qué fecha debes renovar tu empresa?', title: '¿Antes de qué fecha debes renovar?',
          body: ['La declaración anual se presenta en los 42 días siguientes al aniversario de la constitución de tu empresa.',
            'Dentro del plazo, la tasa oficial es de 105 HKD. Con retraso, sube a 870 HKD y puede llegar a 3.480 HKD.',
            '¿No conoces la fecha? Envíanos el nombre de tu empresa y la comprobamos.'],
          wa: 'la declaración anual de tu empresa se presenta en los 42 días siguientes a su aniversario, y la tasa sube si hay retraso. ¿Quieres que compruebe tu fecha? Solo necesito el nombre de la empresa.'},
        d7: {eyebrow: 'Último mensaje', subject: '¿Ya has renovado tu empresa?', title: '¿Ya has renovado tu empresa?',
          body: ['Si ya lo has hecho, puedes ignorar este email.', 'Si no, envíanos el nombre de tu empresa. Comprobamos la fecha y preparamos los documentos.'],
          after: ['Este es nuestro último mensaje sobre este tema.'], button: 'Renovar con Luminos por WhatsApp', ask: 'Hola, quiero renovar mi empresa en Hong Kong. Nombre: ',
          wa: 'este es mi último mensaje sobre la renovación. ¿Ya has renovado tu empresa? Si no, envíame su nombre y compruebo la fecha.'}
      }
    },
    zh: {
      hong_kong: {
        d1: {subject: '无需飞往香港，也能注册香港公司', title: '足不出户，注册您的公司',
          body: ['注册公司需要：三个备选公司名称、您的业务范围、护照、一张自拍和地址证明。所有材料均可在线提交。',
            '随后，我们向香港公司注册处递交申请，一般需要 3 至 5 天。',
            '用一句话告诉我们您销售什么，我们会回复您第一步怎么做。'],
          button: '在 WhatsApp 上介绍我的项目', ask: '您好，我想在香港注册公司。我销售的是：',
          wa: '这里是 Luminos 团队 👋 您曾联系我们咨询注册香港公司。全程在线办理，无需亲自前往。请问您销售什么？我会回复您第一步怎么做。'},
        d3: {eyebrow: '商业账户', subject: '如何收取客户的款项？', title: '商业账户怎么办？',
          body: ['公司注册完成后，您可以以公司名义申请账户，用于收取转账和支付供应商。我们与您一起准备申请：'],
          list: ['告诉我们您的客户在哪里，以及他们用哪些货币付款。', '我们协助您选择合适的方案，例如 Airwallex 或 Wise。', '我们与您一起准备所需文件。'],
          after: ['开户机构会审核您的申请并决定是否开户，也可能要求视频通话或预约面谈。'],
          wa: '常有客户问我们，有了香港公司后如何收取客户的款项。我们可以协助您准备商业账户申请。请问您的客户用哪些货币付款？'},
        d7: {subject: '两位 Luminos 客户的评价', title: '客户如何评价我们',
          body: ['把注册公司的事交给一个从未见过面的团队，需要信任。以下是 Trustpilot 上的两条评价：'],
          quotes: [['公司五天就开好了，跟进非常好。', 'Berrajah'], ['服务很好，与他们合作很愉快，团队高效诚实。', 'Clem']], reviews: '在 Trustpilot 上查看全部评价',
          after: ['办理时间因个案而异。', LAST.zh], button: '在 WhatsApp 上继续我的项目', ask: '您好，我想继续办理香港公司注册。',
          wa: '这是关于您香港公司的最后一条消息。如果您还在犹豫，可以看看客户的评价：https://www.trustpilot.com/review/luminoscorp.com 您想继续这个项目吗？'}
      },
      china: {
        d1: {subject: '您的中国公司：三个问题，为您准备报价', title: '回答三个问题，我们为您准备报价',
          body: ['价格和步骤取决于您的项目。为了准备报价，请告诉我们：'],
          list: ['您想在哪个城市经营？', '公司股东是谁？', '您将销售什么？'],
          after: ['还没想好城市？告诉我们您的客户在哪里，我们与您一起分析。'],
          button: '在 WhatsApp 上回复', ask: '您好，我想获取在中国注册公司的报价。城市：… 股东：… 业务：…',
          wa: '这里是 Luminos 团队 👋 您曾联系我们咨询在中国注册公司。为了准备报价，请问您想在哪个城市经营、公司股东是谁、将销售什么？'},
        d3: {eyebrow: '如何选择', subject: '香港还是中国内地？', title: '香港还是中国内地？',
          body: ['如果您在内地销售、招聘团队或收取款项，适合注册中国内地公司。',
            '如果您从事国际贸易或服务海外客户，适合注册香港公司。',
            '告诉我们您的客户在哪里，我们先协助您选择，再为您报价。'],
          wa: '您可能还在香港和中国内地之间犹豫。请问您的客户在中国还是在海外？我来告诉您哪种公司更合适。'},
        d7: {subject: '在中国注册公司之后', title: '公司注册完成之后呢？',
          body: ['在中国，公司需要到税务局登记才能开票，之后每年还要提交账目和报告。',
            '我们的广州团队准备税务登记，并与您一起协调审计和年度申报。'],
          after: [LAST.zh], button: '在 WhatsApp 上继续我的项目', ask: '您好，我想继续办理在中国注册公司。',
          wa: '这是关于您中国公司的最后一条消息。公司注册后，我们的广州团队还会跟进税务和年度申报。您还需要报价吗？'}
      },
      china_visa: {
        d1: {subject: '去中国需要哪种签证？', title: '找到适合您的签证',
          body: ['签证类型取决于您的情况。请告诉我们三项信息：'],
          list: ['事由：商务、旅游、探亲或到中国定居。', '您的日期和计划前往的城市。', '每位旅客的国籍。'],
          after: ['之后，我们会告诉您可以考虑哪种签证，以及需要准备哪些文件。'],
          button: '在 WhatsApp 上回复', ask: '您好，我正在准备中国签证。事由：… 日期和城市：… 国籍：…',
          wa: '这里是 Luminos 团队 👋 您曾联系我们咨询中国签证。请问您的来华事由、日期和国籍是什么？我来告诉您需要准备哪些文件。'},
        d3: {eyebrow: '您的文件', subject: '递交前，我们先核对您的文件', title: '递交前先核对文件',
          body: ['您不必猜测需要提供哪些文件：'],
          list: ['您会收到符合您情况的文件清单。', '递交前，我们与您一起核对。', '出发前，您的专属联系人会在 WhatsApp 上解答您的问题。'],
          after: ['办理时间取决于签证类型和签发机关。请尽早告诉我们您的日期，以便留出余地。'],
          wa: '关于您的中国签证，我们会在递交前与您一起核对文件。请问您的日期确定了吗？越早告诉我们，时间越充裕。'},
        d7: {subject: '您还计划来中国吗？', title: '您还计划来中国吗？',
          body: ['如果日期有变，把新的日期发给我们即可。我们会按您的国籍和出行日期核对入境规定。'],
          after: [LAST.zh], button: '在 WhatsApp 上发送我的日期', ask: '您好，我来中国的日期是：',
          wa: '这是关于您中国签证的最后一条消息。您还计划来中国吗？如果是，请把日期发给我，我们继续办理。'}
      },
      renewal: {
        d1: {eyebrow: '您的公司', subject: '您香港公司的续期', title: '为您的公司续期一年',
          body: ['Luminos 的一年续期服务包括：'],
          list: ['递交周年申报表。', '商业登记证续期。', '注册地址和公司秘书服务。'],
          after: ['把公司名称和成立日期发给我们，我们会告诉您下一步。'],
          button: '在 WhatsApp 上办理续期', ask: '您好，我想为我的香港公司续期。公司名称：… 成立日期：…',
          wa: '这里是 Luminos 团队 👋 您曾联系我们咨询香港公司续期。请问公司名称和成立日期是什么？我会告诉您下一步。'},
        d3: {eyebrow: '重要日期', subject: '您的公司最晚何时续期？', title: '最晚何时续期？',
          body: ['周年申报表须在公司成立周年日后 42 天内递交。',
            '按时递交，官方费用为 105 港元；逾期则升至 870 港元，最高 3,480 港元。',
            '不确定日期？把公司名称发给我们，我们为您查询。'],
          wa: '您公司的周年申报表须在成立周年日后 42 天内递交，逾期费用会增加。需要我为您查询日期吗？只需告诉我公司名称。'},
        d7: {eyebrow: '最后一封邮件', subject: '您的公司已经续期了吗？', title: '您的公司已经续期了吗？',
          body: ['如果已经续期，请忽略此邮件。', '如果还没有，请把公司名称发给我们。我们会查询日期并准备文件。'],
          after: ['这是我们关于此事的最后一封邮件。'], button: '在 WhatsApp 上办理续期', ask: '您好，我想为我的香港公司续期。公司名称：',
          wa: '这是关于续期的最后一条消息。您的公司已经续期了吗？如果还没有，请把公司名称发给我，我来查询日期。'}
      }
    }
  };
  // One message to the prospects who left their details before the follow-ups existed. Same text for every service.
  const OLD = {
    fr: {eyebrow: 'Votre projet', subject: 'Votre projet de société est-il toujours d’actualité ?', title: 'Où en est votre projet de société ?',
      body: ['Vous nous avez laissé vos coordonnées sur luminoscorp.com pour un projet à Hong Kong ou en Chine. Dites-nous simplement où vous en êtes :'],
      list: ['Vous voulez commencer : nous vous donnons la première étape.', 'Vous avez une question : nous y répondons, sans engagement.', 'Vous hésitez entre Hong Kong et la Chine : dites-nous où sont vos clients, et nous vous aidons à choisir.'],
      after: ['Si votre projet n’est plus d’actualité, vous n’avez rien à faire : c’est le seul email que nous vous envoyons à ce sujet. Si vous êtes déjà client, ne tenez pas compte de ce message.'],
      button: 'Répondre sur WhatsApp', ask: 'Bonjour, voici où en est mon projet de société : ',
      wa: 'ici l’équipe Luminos 👋 Vous nous aviez laissé vos coordonnées pour un projet de société à Hong Kong ou en Chine. Est-il toujours d’actualité ? Si oui, dites-moi où sont vos clients, et je vous réponds avec la première étape.'},
    en: {eyebrow: 'Your project', subject: 'Is your company project still on?', title: 'Where is your company project today?',
      body: ['You left us your details on luminoscorp.com for a project in Hong Kong or China. Just tell us where you are:'],
      list: ['You want to start: we’ll give you the first step.', 'You have a question: we’ll answer it, with no commitment.', 'You can’t decide between Hong Kong and China: tell us where your clients are, and we’ll help you choose.'],
      after: ['If your project is no longer on, there is nothing to do: this is the only email we are sending you about it. If you are already a client, please ignore this message.'],
      button: 'Reply on WhatsApp', ask: 'Hello, here is where my company project stands: ',
      wa: 'this is the Luminos team 👋 You left us your details for a company project in Hong Kong or China. Is it still on? If so, tell me where your clients are, and I’ll reply with the first step.'},
    es: {eyebrow: 'Tu proyecto', subject: '¿Sigue en pie tu proyecto de empresa?', title: '¿En qué punto está tu proyecto de empresa?',
      body: ['Nos dejaste tus datos en luminoscorp.com para un proyecto en Hong Kong o en China. Dinos simplemente en qué punto estás:'],
      list: ['Quieres empezar: te damos el primer paso.', 'Tienes una pregunta: te respondemos, sin compromiso.', 'Dudas entre Hong Kong y China: dinos dónde están tus clientes y te ayudamos a elegir.'],
      after: ['Si tu proyecto ya no sigue en pie, no tienes que hacer nada: este es el único email que te enviamos sobre este tema. Si ya eres cliente, ignora este mensaje.'],
      button: 'Responder por WhatsApp', ask: 'Hola, este es el estado de mi proyecto de empresa: ',
      wa: 'somos el equipo de Luminos 👋 Nos dejaste tus datos para un proyecto de empresa en Hong Kong o en China. ¿Sigue en pie? Si es así, dime dónde están tus clientes y te respondo con el primer paso.'},
    zh: {eyebrow: '您的项目', subject: '您的公司注册计划还在进行吗？', title: '您的公司注册计划进展如何？',
      body: ['您曾在 luminoscorp.com 留下联系方式，咨询在香港或中国内地的项目。请告诉我们目前的情况：'],
      list: ['想开始办理：我们告诉您第一步怎么做。', '有疑问：我们为您解答，无需承诺。', '在香港和内地之间犹豫：告诉我们您的客户在哪里，我们帮您选择。'],
      after: ['如果计划已取消，您无需任何操作：关于此事，我们只发送这一封邮件。如果您已是我们的客户，请忽略此邮件。'],
      button: '通过 WhatsApp 回复', ask: '您好，我的公司注册计划目前情况是：',
      wa: '我们是 Luminos 团队 👋 您曾留下联系方式，咨询在香港或中国内地注册公司。这个计划还在进行吗？如果是，请告诉我您的客户在哪里，我会回复您第一步怎么做。'}
  };
  // Language of a prospect who only left a phone number, from its country code (06/07 = French mobile typed without the code).
  function phoneLang(phone) {
    const raw = String(phone || '').replace(/[^\d+]/g, ''), n = raw.replace(/^(00|\+)/, '');
    if (/^0[67]\d{8}$/.test(raw) || /^(33|32|352|377|21[236]|22[1-9]|237|24[123]|261|262|269|59[046])/.test(n) && !/^22[047]/.test(n)) return 'fr';
    if (/^(34|5[12346-8]|50[2-7]|59[1358])/.test(n)) return 'es';
    return /^(86|886)/.test(n) ? 'zh' : null;
  }

  // Photo at the top of each email, the same in every language.
  const PHOTO = {
    hong_kong: {d1: 'kit.jpg', d3: 'team-office.jpg', d7: 'hong-kong.jpg'},
    china: {d1: 'team-office.jpg', d3: 'guangzhou.jpg', d7: 'china-tax-bureau.jpg'},
    china_visa: {d1: 'guangzhou.jpg', d3: 'team-office.jpg', d7: 'guangzhou.jpg'},
    renewal: {d1: 'hong-kong.jpg', d3: 'team-office.jpg', d7: 'hong-kong.jpg'}
  };
  const HELLO = {
    en: n => n ? `Hi ${n}, ` : 'Hi, ', fr: n => n ? `Bonjour ${n}, ` : 'Bonjour, ',
    es: n => n ? `Hola ${n}, ` : 'Hola, ', zh: n => n ? `${n}，您好！` : '您好！'
  };
  const QUOTE = {en: q => `“${q}”`, fr: q => `« ${q} »`, es: q => `«${q}»`, zh: q => `“${q}”`};
  // null for the review request, which uses the general texts.
  function copyFor(lang, service, step) {
    if (step === 'old') return {...OLD[lang], image: 'team-office.jpg'};
    const key = COPY[lang][service] ? service : 'hong_kong', c = COPY[lang][key][step];
    return c ? {...c, image: PHOTO[key][step]} : null;
  }

  const svc = (lang, service) => SERVICE[lang][service] || SERVICE[lang].hong_kong;

  // WhatsApp text the team sends by hand for a step (d1, d3, d7 or review).
  function whatsappText(step, {lang, name, service, reviewUrl} = {}) {
    const l = pickLang(lang), t = T[l].wa, n = firstName(name), c = copyFor(l, service, step);
    return c ? HELLO[l](n) + c.wa : t.review(n, reviewUrl || '');
  }

  const esc = v => String(v).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);

  // Extra words of the designed emails (labels, team card, trust points), per language.
  const X = {
    en: {eyebrow: {d1: 'Your project', d3: 'How it works', d7: 'Last message', review: 'Thank you'}, orReply: 'Or simply reply to this email.',
      team: 'Ailoun and Lina from the Luminos team answer you personally on WhatsApp.',
      proof: 'Your certificate, your company kit, and a team you can reach every day.', stars: 'Your review takes one minute', site: 'Visit luminoscorp.com', tagline: 'Hong Kong & mainland China company formation'},
    fr: {eyebrow: {d1: 'Votre projet', d3: 'Comment ça se passe', d7: 'Dernier message', review: 'Merci'}, orReply: 'Ou répondez simplement à cet email.',
      team: 'Ailoun et Lina, de l’équipe Luminos, vous répondent personnellement sur WhatsApp.',
      proof: 'Votre certificat, votre kit de société, et une équipe joignable chaque jour.', stars: 'Votre avis prend une minute', site: 'Visiter luminoscorp.com', tagline: 'Création de société à Hong Kong et en Chine continentale'},
    es: {eyebrow: {d1: 'Tu proyecto', d3: 'Cómo funciona', d7: 'Último mensaje', review: 'Gracias'}, orReply: 'O responde directamente a este email.',
      team: 'Ailoun y Lina, del equipo de Luminos, te responden personalmente por WhatsApp.',
      proof: 'Tu certificado, tu kit de empresa y un equipo disponible cada día.', stars: 'Tu reseña lleva un minuto', site: 'Visitar luminoscorp.com', tagline: 'Creación de empresas en Hong Kong y China continental'},
    zh: {eyebrow: {d1: '您的项目', d3: '办理流程', d7: '最后一封邮件', review: '感谢'}, orReply: '也可以直接回复此邮件。',
      team: 'Luminos 团队的 Ailoun 和 Lina 会在 WhatsApp 上亲自为您解答。',
      proof: '您的注册证书、公司套装，以及每天都能联系到的团队。', stars: '评价只需一分钟', site: '访问 luminoscorp.com', tagline: '香港及中国内地公司注册'}
  };
  const IMG = SITE + '/media/email/';
  const NAVY = '#0C1425', RED = '#D91E43', INK = '#15233b', MUTED = '#59667B', GREEN = '#25D366';
  const FONT = "'DM Sans','Helvetica Neue',Helvetica,Arial,sans-serif";

  const button = (label, href, color, icon) => `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:26px 0 10px"><tr><td align="center" bgcolor="${color}" style="border-radius:10px;background:${color}">
<a href="${esc(href)}" style="display:block;padding:17px 18px;font-family:${FONT};font-size:17px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:10px">${icon ? `<img src="${IMG}${icon}" width="20" height="20" alt="" style="vertical-align:-4px;margin-right:8px;border:0">` : ''}${esc(label)}&nbsp;&rarr;</a></td></tr></table>`;

  // Shared frame of every designed email: header, photo, title, footer.
  function layout({lang, subject, preview, image, width, eyebrow, title, content, footer, unsubscribeUrl, unsubscribe}) {
    return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#EEF1F6">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preview.slice(0, 110))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF1F6"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td align="center" bgcolor="${NAVY}" style="background:${NAVY};padding:22px 20px 18px;border-bottom:3px solid ${RED}"><a href="${SITE}"><img src="${IMG}logo-white.png" width="200" height="62" alt="Luminos 徕米诺" style="display:block;border:0"></a></td></tr>
<tr><td style="padding:0;line-height:0"><img src="${IMG}${image}" width="${width}" alt="" style="display:block;width:100%;max-width:${width}px;height:auto;border:0"></td></tr>
<tr><td style="padding:30px 32px 32px">
<p style="margin:0 0 10px;font-family:${FONT};font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${RED};font-weight:bold"><span style="display:inline-block;width:7px;height:7px;border-radius:4px;background:${RED};vertical-align:1px;margin-right:7px"></span>${esc(eyebrow)}</p>
<h1 style="margin:0 0 18px;font-family:${FONT};font-size:28px;line-height:34px;font-weight:600;letter-spacing:-0.4px;color:${INK}">${esc(title)}</h1>
${content}
</td></tr>
<tr><td bgcolor="${NAVY}" style="background:${NAVY};padding:24px 32px;text-align:center">
<p style="margin:0 0 6px;font-family:${FONT};font-size:14px;color:#ffffff;font-weight:bold">Luminos <span style="font-weight:normal;color:#9AA6BA">徕米诺</span></p>
<p style="margin:0 0 12px;font-family:${FONT};font-size:13px;line-height:19px;color:#9AA6BA">${esc(X[lang].tagline)}</p>
<p style="margin:0 0 14px;font-family:${FONT};font-size:13px"><a href="https://wa.me/${WHATSAPP}" style="color:#ffffff;text-decoration:none">WhatsApp +852 6645 5426</a> <span style="color:#59667B">&nbsp;·&nbsp;</span> <a href="${SITE}" style="color:#ffffff;text-decoration:none">luminoscorp.com</a></p>
<p style="margin:0;font-family:${FONT};font-size:11px;line-height:17px;color:#7D899C">${esc(footer)}${unsubscribeUrl ? ` <a href="${esc(unsubscribeUrl)}" style="color:#7D899C">${esc(unsubscribe)}</a>` : ''}</p>
</td></tr></table></td></tr></table></body></html>`;
  }
  const para = txt => `<p style="margin:0 0 14px;font-family:${FONT};font-size:16px;line-height:26px;color:${INK}">${esc(txt)}</p>`;

  const numbered = list => list.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 4px">${list.map((item, i) => `<tr><td width="44" valign="top" style="padding:0 0 14px"><div style="width:32px;height:32px;line-height:32px;border-radius:16px;background:${RED};color:#fff;text-align:center;font-family:${FONT};font-weight:bold;font-size:15px">${i + 1}</div></td><td valign="top" style="padding:5px 0 14px;font-family:${FONT};font-size:16px;line-height:24px;color:${INK}">${esc(item)}</td></tr>`).join('')}</table>` : '';

  // Renewal reminder, sent 3 months and 1 month before a company's date.
  const RENEWAL = {
    en: {autoTitle: 'Your company renews automatically', autoBody: (c, d) => `The renewal of ${c} is planned ${d}. Your offer renews by itself with the card you used, so you have nothing to pay by hand. We only need your documents:`, autoSteps: ['Open the “Renewal” tab in your client space.', 'Send your documents, as you did when you set up the company.', 'We handle the filing in Hong Kong.'], autoButton: 'Send my documents',
      eyebrow: 'Annual renewal', loc: 'en-GB', co: 'Your company', subject: (c, d) => `${c}: renewal due ${d}`, title: 'Time to renew your company', on: 'by', around: 'around',
      body: (c, d) => `${c} must be renewed ${d}. You can do it now, online, in a few minutes:`, steps: ['Open the “Renewal” tab in your client space.', 'Send your documents, as you did when you set up the company.', 'Pay online. We handle the filing in Hong Kong.'],
      china: (c, d) => `${c} must be renewed ${d}. Write to us on WhatsApp and we will guide you.`, button: 'Renew my company', ask: 'Write to us on WhatsApp', login: e => `Sign in, or create your account, with this email address: ${e}`, footer: 'You are receiving this email because Luminos looks after your company.'},
    fr: {autoTitle: 'Votre société se renouvelle automatiquement', autoBody: (c, d) => `Le renouvellement de ${c} est prévu ${d}. Votre offre se renouvelle toute seule avec la carte utilisée à l’achat : vous n’avez rien à payer vous-même. Il nous faut seulement vos documents :`, autoSteps: ['Ouvrez l’onglet « Renouvellement » de votre espace client.', 'Envoyez vos documents, comme pour la création de votre société.', 'Nous nous occupons du dépôt à Hong Kong.'], autoButton: 'Envoyer mes documents',
      eyebrow: 'Renouvellement annuel', loc: 'fr-FR', co: 'Votre société', subject: (c, d) => `${c} : à renouveler ${d}`, title: 'C’est le moment de renouveler votre société', on: 'avant le', around: 'vers le',
      body: (c, d) => `${c} est à renouveler ${d}. Vous pouvez le faire dès maintenant, en ligne, en quelques minutes :`, steps: ['Ouvrez l’onglet « Renouvellement » de votre espace client.', 'Envoyez vos documents, comme pour la création de votre société.', 'Payez en ligne. Nous nous occupons du dépôt à Hong Kong.'],
      china: (c, d) => `${c} est à renouveler ${d}. Écrivez-nous sur WhatsApp et nous vous guidons.`, button: 'Renouveler ma société', ask: 'Écrire sur WhatsApp', login: e => `Connectez-vous, ou créez votre compte, avec cette adresse : ${e}`, footer: 'Vous recevez cet email parce que Luminos s’occupe de votre société.'},
    es: {autoTitle: 'Tu empresa se renueva automáticamente', autoBody: (c, d) => `La renovación de ${c} está prevista ${d}. Tu oferta se renueva sola con la tarjeta que usaste, así que no tienes que pagar nada a mano. Solo necesitamos tus documentos:`, autoSteps: ['Abre la pestaña «Renovación» de tu espacio de cliente.', 'Envía tus documentos, como al crear la empresa.', 'Nosotros nos ocupamos del trámite en Hong Kong.'], autoButton: 'Enviar mis documentos',
      eyebrow: 'Renovación anual', loc: 'es-ES', co: 'Tu empresa', subject: (c, d) => `${c}: renovación ${d}`, title: 'Es momento de renovar tu empresa', on: 'antes del', around: 'hacia el',
      body: (c, d) => `${c} debe renovarse ${d}. Puedes hacerlo ya, en línea, en unos minutos:`, steps: ['Abre la pestaña «Renovación» de tu espacio de cliente.', 'Envía tus documentos, como al crear la empresa.', 'Paga en línea. Nosotros nos ocupamos del trámite en Hong Kong.'],
      china: (c, d) => `${c} debe renovarse ${d}. Escríbenos por WhatsApp y te guiamos.`, button: 'Renovar mi empresa', ask: 'Escribir por WhatsApp', login: e => `Inicia sesión, o crea tu cuenta, con esta dirección: ${e}`, footer: 'Recibes este email porque Luminos se ocupa de tu empresa.'},
    zh: {autoTitle: '您的公司将自动续期', autoBody: (c, d) => `${c}将于${d}续期。您的方案会使用购买时的银行卡自动续期，无需手动付款。我们只需要您的文件：`, autoSteps: ['打开客户空间中的“续期”页面。', '像注册公司时一样上传文件。', '我们负责在香港递交。'], autoButton: '上传我的文件',
      eyebrow: '年度续期', loc: 'zh-CN', co: '您的公司', subject: (c, d) => `${c}：请于${d}续期`, title: '您的公司需要续期了', on: '', around: '',
      body: (c, d) => `${c}需于${d}续期。现在即可在线办理，只需几分钟：`, steps: ['打开客户空间中的“续期”页面。', '像注册公司时一样上传文件。', '在线付款，我们负责在香港递交。'],
      china: (c, d) => `${c}需于${d}续期。请通过 WhatsApp 联系我们办理。`, button: '为公司续期', ask: '通过 WhatsApp 联系我们', login: e => `请使用此邮箱登录或注册账户：${e}`, footer: '您收到此邮件是因为 Luminos 正在为您的公司提供服务。'}
  };
  function renewalEmail({lang, name, company, due, estimated, china, address, auto}) {
    const l = pickLang(lang), r = RENEWAL[l], c = company || r.co;
    const date = new Date(due).toLocaleDateString(r.loc, {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
    const when = l === 'zh' ? date + (estimated ? '左右' : '前') : (estimated ? r.around : r.on) + ' ' + date;
    const subject = r.subject(c, when), body = (china ? r.china : auto ? r.autoBody : r.body)(c, when), steps = china ? [] : auto ? r.autoSteps : r.steps;
    const url = china ? `https://wa.me/${WHATSAPP}` : SITE + '/dashboard?tab=renewal', label = china ? r.ask : auto ? r.autoButton : r.button, login = address && !china ? r.login(address) : '';
    const content = para(T[l].hi(firstName(name))) + para(body) + numbered(steps) + button(label, url, china ? GREEN : RED, china ? 'whatsapp.png' : '')
      + (login ? `<p style="margin:0;text-align:center;font-family:${FONT};font-size:14px;color:${MUTED}">${esc(login)}</p>` : '');
    const html = layout({lang: l, subject, preview: body, image: china ? 'guangzhou.jpg' : 'hong-kong.jpg', width: 600, eyebrow: r.eyebrow, title: auto && !china ? r.autoTitle : r.title, content, footer: r.footer});
    const text = [T[l].hi(firstName(name)), '', body, ...steps.map((s, i) => `${i + 1}. ${s}`), '', `${label}: ${url}`, login, '', 'Luminos · WhatsApp +852 6645 5426 · luminoscorp.com', '', r.footer].join('\n');
    return {subject, html, text};
  }

  // Email for a step: {subject, html, text}. `unsubscribeUrl` goes in the footer.
  function email(step, {lang, name, service, reviewUrl, unsubscribeUrl} = {}) {
    const l = pickLang(lang), t = T[l], x = X[l], m = t[step], n = firstName(name), [page, start] = svc(l, service);
    const c = copyFor(l, service, step);
    const wa = `https://wa.me/${WHATSAPP}` + (c && c.ask ? '?text=' + encodeURIComponent(c.ask) : '');
    const body = c ? c.body : [m.body()];
    const list = c && c.list || [];
    const quotes = c && c.quotes || [], after = c && c.after || [];
    const subject = c ? c.subject : m.subject(), waLabel = c && c.button;
    // /start and /renewal are shared by every language: open them in the prospect's.
    const link = SITE + page + (page === '/start' || page === '/renewal' ? '?lang=' + l : '');
    const hero = c ? c.image : 'kit-delivery.jpg';
    const p = para;
    let main = '';
    if (step === 'd1' || step === 'd7' || step === 'old') main = button(waLabel, wa, GREEN, 'whatsapp.png') + `<p style="margin:0;text-align:center;font-family:${FONT};font-size:14px;color:${MUTED}">${esc(x.orReply)}</p>`;
    else if (step === 'd3') main = button(start, link, RED) + `<p style="margin:0;text-align:center;font-family:${FONT};font-size:14px"><a href="${wa}" style="color:#128C4B;font-weight:bold;text-decoration:none"><img src="${IMG}whatsapp-green.png" width="16" height="16" alt="" style="vertical-align:-3px;margin-right:6px;border:0">WhatsApp +852 6645 5426</a></p>`;
    else main = (reviewUrl ? button(m.button, reviewUrl, RED) : '');
    const steps = numbered(list);
    const said = quotes.map(([q, who]) => `<p style="margin:0 0 14px;padding:14px 18px;background:#F6F8FC;border-radius:10px;font-family:${FONT};font-size:16px;line-height:25px;color:${INK}">${esc(QUOTE[l](q))}<br><span style="font-size:14px;color:${MUTED}">${esc(who)}</span></p>`).join('')
      + (c && c.reviews ? `<p style="margin:0 0 18px;font-family:${FONT};font-size:14px"><a href="${REVIEWS[l]}" style="color:${RED};font-weight:bold;text-decoration:none">${esc(c.reviews)} &rarr;</a></p>` : '');
    const team = step === 'd1' || step === 'd7' || step === 'old' ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:26px 0 0;border-top:1px solid #E4E8EF"><tr><td style="padding:20px 0 0" width="112" valign="middle"><img src="${IMG}ailoun.jpg" width="48" height="48" alt="Ailoun" style="border-radius:24px;border:2px solid #fff;display:inline-block;vertical-align:middle"><img src="${IMG}lina.jpg" width="48" height="48" alt="Lina" style="border-radius:24px;border:2px solid #fff;display:inline-block;vertical-align:middle;margin-left:-10px"></td><td style="padding:20px 0 0;font-family:${FONT};font-size:14px;line-height:21px;color:${MUTED}" valign="middle">${esc(x.team)}</td></tr></table>` : '';
    const photos = step === 'd3' && (service || 'hong_kong') === 'hong_kong' ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0 0"><tr><td width="50%" style="padding-right:6px"><img src="${IMG}certificate.jpg" width="262" alt="" style="width:100%;height:auto;border-radius:10px;display:block;border:0"></td><td width="50%" style="padding-left:6px"><img src="${IMG}office.jpg" width="262" alt="" style="width:100%;height:auto;border-radius:10px;display:block;border:0"></td></tr><tr><td colspan="2" style="padding-top:10px;font-family:${FONT};font-size:13px;line-height:19px;color:${MUTED};text-align:center">${esc(x.proof)}</td></tr></table>` : '';
    const stars = step === 'review' ? `<p style="margin:4px 0 0;text-align:center;font-size:30px;letter-spacing:6px;color:#F5B301">&#9733;&#9733;&#9733;&#9733;&#9733;</p><p style="margin:2px 0 0;text-align:center;font-family:${FONT};font-size:13px;color:${MUTED}">${esc(x.stars)}</p>` : '';
    const html = layout({lang: l, subject, preview: body.join(' '), image: hero, width: 600, eyebrow: c && c.eyebrow || x.eyebrow[step], title: c ? c.title : m.title,
      content: `${p(t.hi(n))}${body.map(p).join('')}${steps}${said}${after.map(p).join('')}${stars}${main}${photos}${team}`, footer: t.footer, unsubscribeUrl, unsubscribe: t.unsubscribe});
    const cta = step === 'd3' ? `${start}: ${link}` : step === 'review' ? (reviewUrl ? `${m.button}: ${reviewUrl}` : '') : `${waLabel}: ${wa}`;
    const text = [t.hi(n), '', ...body, ...list.map((item, i) => `${i + 1}. ${item}`), ...quotes.map(([q, who]) => `${QUOTE[l](q)} ${who}`), ...(c && c.reviews ? [`${c.reviews}: ${REVIEWS[l]}`] : []), ...after, '', cta, '', 'Luminos · WhatsApp +852 6645 5426 · luminoscorp.com', '', t.footer + (unsubscribeUrl ? ' ' + t.unsubscribe + ': ' + unsubscribeUrl : '')].join('\n');
    return {subject, html, text};
  }

  // Parts reused by client-email-texts.js.
  const kit = {layout, para, numbered, button, esc, FONT, INK, MUTED, RED, GREEN, hello: (lang, name) => T[lang].hi(firstName(name))};
  const api = {kit, DAY, STEPS, EXPIRES, WHATSAPP, dueStep, whatsappText, email, renewalEmail, phoneLang, pickLang, firstName};
  root.LuminosFollowups = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
