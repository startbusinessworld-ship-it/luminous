// Luminos admin translations (FR source → EN, ZH). The app is written in French; this layer
// translates what is drawn on screen (text and placeholder/title/aria-label), including dialogs
// and toasts, and gives the locale used for dates, numbers and countries.
(() => {
  'use strict';
  const LANGS = {fr: 'fr-FR', en: 'en-GB', zh: 'zh-CN'};
  let lang = localStorage.getItem('lum_admin_lang');
  if (!LANGS[lang]) lang = 'fr';
  const I = lang === 'en' ? 0 : 1;

  // 'Texte français': ['English', '中文']
  const D = {
    // Companies and renewals
    "+ Société": ["+ Company", "+ 公司"],
    "Créer la fiche société": ["Create the company record", "创建公司档案"],
    "Crée d'abord la fiche société": ["Create the company record first", "请先创建公司档案"],
    "Modifier la société": ["Edit company", "编辑公司"],
    "Ajouter une société": ["Add a company", "添加公司"],
    "Nom de la société": ["Company name", "公司名称"],
    "Le paiement et les documents de cette commande suivent la fiche.": ["The payment and documents of this order move with the record.", "该订单的付款和文件会一并归入此档案。"],
    "Société enregistrée": ["Company saved", "公司已保存"],
    "Société ajoutée": ["Company added", "公司已添加"],
    "Document rattaché": ["Document attached", "文件已归类"],
    "Documents à rattacher": ["Documents to attach", "待归类文件"],
    "À rattacher": ["To attach", "待归类"],
    "Ces documents peuvent appartenir à plusieurs sociétés. Ouvre-les, puis choisis la bonne. Le client les voit dans « Documents à classer » en attendant.": ["These documents could belong to several companies. Open them, then pick the right one. Until then the client sees them under “Documents to sort”.", "这些文件可能属于多家公司。请打开查看后选择正确的公司。在此之前，客户会在“待归类文件”中看到它们。"],
    "Choisir la société…": ["Choose the company…", "选择公司…"],
    "Société de ce document": ["Company of this document", "此文件所属公司"],
    "Immatriculation": ["Incorporation", "注册日期"],
    "À renouveler": ["To renew", "需要续期"],
    "Date inconnue": ["Unknown date", "日期未知"],
    "Date à renseigner": ["Date to fill in", "待填写日期"],
    "Commande passée avant l'espace client. Crée la fiche pour lui donner un nom et y ranger ses documents.": ["Order made before the client space. Create the record to name it and file its documents.", "此订单早于客户空间。请创建档案以命名并归类文件。"],
    "Un renouvellement payé n'est rattaché à aucune société : renseigne la date de renouvellement de chaque société.": ["A paid renewal is not attached to any company: fill in the renewal date of each company.", "有一笔续期付款未归入任何公司：请填写每家公司的续期日期。"],
    "Emails de renouvellement": ["Renewal emails", "续期邮件"],
    "Pas encore installés": ["Not installed yet", "尚未安装"],
    "Lance le script SUPABASE-COMPANIES.sql dans Supabase (SQL Editor) pour les activer.": ["Run SUPABASE-COMPANIES.sql in Supabase (SQL Editor) to enable them.", "请在 Supabase（SQL Editor）中运行 SUPABASE-COMPANIES.sql 以启用。"],
    "Actifs": ["On", "已开启"],
    "Désactivés": ["Off", "已关闭"],
    "Le client reçoit un email 3 mois avant la date, puis 1 mois avant s'il n'a pas payé, dans sa langue. L'avis dans son espace s'affiche toujours.": ["The client gets an email 3 months before the date, then 1 month before if unpaid, in their language. The notice in their space always shows.", "客户会在到期前 3 个月收到邮件，若未付款，则在前 1 个月再次收到，使用其语言。客户空间内的提醒始终显示。"],
    "Aucun email à envoyer aujourd'hui.": ["No email to send today.", "今天没有要发送的邮件。"],
    "Activer les emails": ["Turn emails on", "开启邮件"],
    "Désactiver": ["Turn off", "关闭"],
    "Activer les emails de renouvellement ?": ["Turn renewal emails on?", "开启续期邮件？"],
    "Arrêter les emails de renouvellement ?": ["Stop renewal emails?", "停止续期邮件？"],
    "L'avis reste visible dans l'espace client.": ["The notice stays visible in the client space.", "提醒仍会显示在客户空间中。"],
    "Arrêter": ["Stop", "停止"],
    "Au prochain envoi (chaque jour vers 8 h UTC), ces clients recevront un email :": ["At the next run (every day around 8:00 UTC), these clients will get an email:", "下次发送时（每天约 UTC 8 点），以下客户将收到邮件："],
    "Personne n'est concerné aujourd'hui.": ["Nobody is concerned today.", "今天没有相关客户。"],
    "Emails activés": ["Emails on", "邮件已开启"],
    "Emails arrêtés": ["Emails off", "邮件已停止"],
    "Passeport (renouvellement)": ["Passport (renewal)", "护照（续期）"],
    "Selfie avec passeport (renouvellement)": ["Selfie with passport (renewal)", "手持护照自拍（续期）"],
    "Justificatif de domicile (renouvellement)": ["Proof of address (renewal)", "地址证明（续期）"],
    // Accounting
    "Comptabilité": ["Accounting", "账目"],
    "Le client dépose ses relevés et ses factures, ses chiffres s'affichent aussitôt dans son espace.": ["The client drops statements and invoices, and the figures show in their space at once.", "客户上传对账单和发票后，数据会立即显示在其空间中。"],
    "Activer un client": ["Turn on for a client", "为客户开通"],
    "Activer la comptabilité": ["Turn accounting on", "开通账目服务"],
    "Activer": ["Turn on", "开通"],
    "Accès": ["Access", "权限"],
    "Offshore": ["Offshore", "离岸"],
    "Dépôt des comptes": ["Accounts filing", "账目报送"],
    "Catégories à vérifier": ["Categories to check", "待核对类别"],
    "Abonné": ["Subscribed", "已订阅"],
    "Activé": ["On", "已开通"],
    "Inactif": ["Off", "未开通"],
    "Compte supprimé": ["Deleted account", "账户已删除"],
    "Aucun client n'a encore la comptabilité.": ["No client has accounting yet.", "尚无客户开通账目服务。"],
    "Les abonnés à 99 USD par mois ont déjà l'accès.": ["Clients on the USD 99 monthly plan already have access.", "每月 99 美元的订阅客户已有权限。"],
    "Choisir…": ["Choose…", "请选择…"],
    "Ventes": ["Sales", "销售"],
    "Autres revenus": ["Other income", "其他收入"],
    "Marchandises": ["Goods", "货物"],
    "Publicité": ["Advertising", "广告"],
    "Logiciels": ["Software", "软件"],
    "Frais bancaires": ["Bank fees", "银行费用"],
    "Services": ["Services", "服务"],
    "Autres dépenses": ["Other expenses", "其他支出"],
    "Virement interne (non compté)": ["Own transfer (not counted)", "内部转账（不计入）"],
    "Dirigeant (non compté)": ["Owner (not counted)", "股东往来（不计入）"],
    "Offshore à l'étude": ["Offshore being studied", "离岸评估中"],
    "Imposable à Hong Kong": ["Taxable in Hong Kong", "在香港纳税"],
    "Demande offshore en cours": ["Offshore claim in progress", "离岸申请中"],
    "Offshore confirmé": ["Offshore confirmed", "离岸已确认"],
    "Pas commencé": ["Not started", "未开始"],
    "Comptes en préparation": ["Accounts in preparation", "账目准备中"],
    "Audit": ["Audit", "审计"],
    "Comptes déposés": ["Accounts filed", "账目已报送"],
    "Photo pas assez lisible": ["Photo not sharp enough", "照片不够清晰"],
    "PDF scanné illisible": ["Scanned PDF not readable", "扫描 PDF 无法读取"],
    "Les montants ne correspondent pas au solde": ["Amounts do not match the balance", "金额与余额不符"],
    "Présentation non reconnue": ["Layout not recognised", "无法识别版式"],
    "Aucune opération trouvée": ["No transaction found", "未找到交易"],
    "Devise à préciser": ["Currency to be given", "需指定货币"],
    "PDF protégé par mot de passe": ["Password-protected PDF", "PDF 有密码保护"],
    "Document trop long": ["Document too long", "文件过长"],
    "Facture incomplète": ["Incomplete invoice", "发票不完整"],
    "Période déjà déposée": ["Period already filed", "该期间已报送"],
    "Erreur de lecture": ["Reading error", "读取错误"],
    "Comptabilité indisponible. Le script": ["Accounting unavailable. The script", "账目不可用。脚本"],
    "doit être lancé une fois dans Supabase (SQL Editor).": ["must be run once in Supabase (SQL Editor).", "需要在 Supabase（SQL Editor）中运行一次。"],
    "← Comptabilité": ["← Accounting", "← 账目"],
    "Année": ["Year", "年份"],
    "Fiche client": ["Client record", "客户资料"],
    "Ce qui rentre": ["Money in", "收入"],
    "Ce qui sort": ["Money out", "支出"],
    "Impôt estimé": ["Estimated tax", "预计税款"],
    "Ce qui reste": ["What is left", "结余"],
    "Taux de change manquant :": ["Missing exchange rate:", "缺少汇率："],
    "Ce que le client voit": ["What the client sees", "客户可见内容"],
    "Accès ouvert": ["Access open", "权限已开启"],
    "Ouvrir l'accès": ["Open access", "开启权限"],
    "Fermer l'accès offert": ["Close the free access", "关闭赠送权限"],
    "À partir de l'audit, le client ne peut plus modifier cette année.": ["From the audit stage, the client can no longer change this year.", "进入审计后，客户无法再修改该年度。"],
    "Facture": ["Invoice", "发票"],
    "Relevé": ["Statement", "对账单"],
    "Relire": ["Read again", "重新读取"],
    "Aucun document.": ["No document.", "暂无文件。"],
    "Opérations": ["Transactions", "交易"],
    "Ajouter une opération": ["Add a transaction", "添加交易"],
    "Libellé": ["Label", "摘要"],
    "Catégorie": ["Category", "类别"],
    "à vérifier": ["to check", "待核对"],
    "déjà compté": ["already counted", "已计入"],
    "Corriger": ["Correct", "更正"],
    "Aucune opération.": ["No transaction.", "暂无交易。"],
    "Modification impossible": ["Could not save the change", "无法修改"],
    "Catégorie enregistrée": ["Category saved", "类别已保存"],
    "Le document et ses opérations disparaissent aussi de l'espace du client.": ["The document and its transactions also disappear from the client's space.", "该文件及其交易也会从客户空间中消失。"],
    "Montant (négatif pour une dépense)": ["Amount (negative for an expense)", "金额（支出为负数）"],
    "Devise": ["Currency", "货币"],
    "Opération ajoutée": ["Transaction added", "交易已添加"],
    "Corriger l'opération": ["Correct the transaction", "更正交易"],
    "Ne pas compter cette opération": ["Do not count this transaction", "不计入此交易"],
    "Supprimer cette opération": ["Delete this transaction", "删除此交易"],
    "Opération corrigée": ["Transaction corrected", "交易已更正"],
    "Opération supprimée": ["Transaction deleted", "交易已删除"],
    "Enregistré": ["Saved", "已保存"],
    // Login, shell
    'Luminos Admin': ['Luminos Admin', 'Luminos 管理后台'],
    "Espace réservé à l'équipe Luminos.": ['For the Luminos team only.', '仅限 Luminos 团队使用。'],
    'Mot de passe': ['Password', '密码'], 'Mot de passe admin': ['Admin password', '管理员密码'],
    'Se connecter': ['Sign in', '登录'], 'Mot de passe incorrect': ['Wrong password', '密码错误'], 'Connexion indisponible': ['Sign-in unavailable', '暂时无法登录'],
    'Tableau de bord': ['Dashboard', '仪表盘'], 'À faire': ['To do', '待办'], 'Dossiers': ['Cases', '案件'], 'Clients': ['Clients', '客户'],
    'Documents': ['Documents', '文件'], 'Renouvellements': ['Renewals', '续期'], 'Partenaires': ['Partners', '合作伙伴'],
    'Affiliés': ['Affiliates', '推广伙伴'], 'Activité': ['Activity', '动态'], 'Changer de nom': ['Change name', '更改名字'],
    'Sortir': ['Sign out', '退出'], 'Se déconnecter': ['Sign out', '退出登录'], 'Menu': ['Menu', '菜单'], 'Navigation admin': ['Admin navigation', '后台导航'],
    'Rechercher un client, une société, un email…': ['Search a client, company, email…', '搜索客户、公司、邮箱…'],
    'Nouveau client': ['New client', '新客户'], 'Recherche': ['Search', '搜索'],
    'Rechercher un client, une société, un email, un téléphone…': ['Search a client, company, email, phone…', '搜索客户、公司、邮箱、电话…'],
    'Aucun résultat': ['No results', '没有结果'], 'Langue': ['Language', '语言'],
    'Chargement…': ['Loading…', '加载中…'], 'Chargement des données…': ['Loading data…', '正在加载数据…'],
    'Impossible de charger les données. Réessaie dans un instant.': ['Could not load the data. Try again in a moment.', '无法加载数据，请稍后再试。'],
    'Une étape reste à faire :': ['One step left:', '还差一步：'], 'lancer le script': ['run the script', '运行脚本'],
    'dans Supabase (SQL Editor). Sans lui, les notes, tâches, fiches CRM et le programme d\'affiliation volontaire ne sont pas enregistrés.': ['in Supabase (SQL Editor). Without it, notes, tasks, CRM records and opt-in affiliates are not saved.', '（在 Supabase 的 SQL Editor 中）。不运行它，备注、任务、CRM 资料和自愿加入的推广计划都无法保存。'],
    'Actualisation impossible': ['Could not refresh', '无法刷新'], 'Session expirée': ['Session expired', '登录已过期'],
    'Qui utilise le dashboard ?': ['Who is using the dashboard?', '谁在使用后台？'],
    "Ton prénom signe les notes, les tâches et les changements d'étape, pour que l'équipe sache qui a fait quoi.": ['Your first name signs notes, tasks and stage changes, so the team knows who did what.', '你的名字会标注在备注、任务和阶段变更上，方便团队知道是谁做的。'],
    // Prospect follow-ups
    "Chaque nouveau prospect reçoit un email à J+1, J+3 et J+7 (dans sa langue), sauf s'il paie, change d'étape, se désabonne ou si tu arrêtes ses relances. Les relances WhatsApp apparaissent dans « À faire » avec le message déjà écrit. Quand un dossier passe à « Terminé », le client reçoit une demande d'avis.": ['Each new prospect gets an email on D+1, D+3 and D+7 (in their language), unless they pay, move to another stage, unsubscribe or you stop their follow-ups. WhatsApp follow-ups appear in “To do” with the message already written. When a file moves to “Completed”, the client gets a review request.', '每位新潜在客户会在第1、3、7天收到一封邮件（使用其语言），除非对方已付款、进入其他阶段、退订，或你停止了跟进。WhatsApp 跟进会出现在“待办”中，消息已写好。案件变为“已完成”时，客户会收到评价邀请。'],
    'Relances automatiques': ['Automatic follow-ups', '自动跟进'], 'Actives': ['On', '已开启'], 'Désactivées': ['Off', '已关闭'], 'Arrêtées': ['Stopped', '已停止'],
    'Désabonné des emails': ['Unsubscribed from emails', '已退订邮件'], 'Arrêter les relances': ['Stop follow-ups', '停止跟进'], 'Réactiver': ['Restart', '重新开启'],
    'Stop relances': ['Stop follow-ups', '停止跟进'], 'Envoyer sur WhatsApp': ['Send on WhatsApp', '通过 WhatsApp 发送'],
    'Aucune relance envoyée pour l\'instant.': ['No follow-up sent yet.', '尚未发送跟进。'], 'Relances activées': ['Follow-ups on', '开启跟进'],
    'Lien pour laisser un avis (Google, Trustpilot…)': ['Review link (Google, Trustpilot…)', '评价链接（Google、Trustpilot…）'],
    'Sans lien, aucune demande d\'avis n\'est envoyée.': ['Without a link, no review request is sent.', '没有链接时不会发送评价邀请。'],
    'Relances enregistrées': ['Follow-ups saved', '跟进设置已保存'], 'Relance notée dans l\'historique': ['Follow-up logged in the history', '跟进已记录到历史'],
    'Relances arrêtées pour ce client': ['Follow-ups stopped for this client', '已停止该客户的跟进'], 'Relances réactivées': ['Follow-ups restarted', '跟进已重新开启'],
    'Demander un avis client sur WhatsApp': ['Ask the client for a review on WhatsApp', '通过 WhatsApp 邀请客户评价'], 'Pas encore installées': ['Not installed yet', '尚未安装'],
    'Lance le script SUPABASE-LEAD-FOLLOWUPS.sql dans Supabase (SQL Editor) pour activer les relances.': ['Run SUPABASE-LEAD-FOLLOWUPS.sql in Supabase (SQL Editor) to turn follow-ups on.', '在 Supabase（SQL Editor）中运行 SUPABASE-LEAD-FOLLOWUPS.sql 以开启跟进。'],
    'Relances automatiques arrêtées': ['Automatic follow-ups stopped', '自动跟进已停止'], 'Relances automatiques réactivées': ['Automatic follow-ups restarted', '自动跟进已重新开启'],
    'Email automatique : demande d\'avis': ['Automatic email: review request', '自动邮件：评价邀请'], 'WhatsApp : demande d\'avis envoyée': ['WhatsApp: review request sent', 'WhatsApp：已发送评价邀请'],
    'Équipe et accès': ['Team and access', '团队与权限'], 'Créations de société HK': ['HK company formations', '香港公司注册'], 'Renouvellements HK': ['HK renewals', '香港续期'],
    'Demandes société Chine': ['China company requests', '中国公司咨询'], 'Demandes de visa Chine': ['China visa requests', '中国签证咨询'], 'Via WhatsApp': ['Via WhatsApp', '通过 WhatsApp'], 'Contacts via WhatsApp': ['WhatsApp contacts', 'WhatsApp 联系人'], 'reçus': ['received', '已收到'], 'au total, e-mail et numéro enregistrés': ['in total, email and number saved', '总计，已保存邮箱和号码'],
    'payées': ['paid', '已付款'], 'payés': ['paid', '已付款'], 'reçues': ['received', '已收到'], 'Statistiques': ['Statistics', '统计数据'],
    'Tout valider': ['Approve all', '全部通过'], 'Employé': ['Employee', '员工'], "Réservé à l'admin": ['Admin only', '仅限管理员'],
    'Demandes reçues': ['Requests received', '收到的咨询'], 'Remplacé': ['Replaced', '已替换'], 'Documents validés': ['Documents approved', '文件已通过'],
    'demande via le site': ['website request', '网站咨询'],
    "Passeports, selfies et justificatifs envoyés par les clients, regroupés par client. Quand un client renvoie le même document, seule la dernière version compte.": ['Passports, selfies and proofs of address uploaded by clients, grouped by client. When a client sends the same document again, only the latest version counts.', '客户上传的护照、手持护照自拍和地址证明，按客户分组。客户重复上传同一文件时，只以最新版本为准。'],
    "Deux accès au dashboard : le tien (admin) et un accès employé.": ['Two ways into the dashboard: yours (admin) and an employee access.', '后台有两种权限：你的（管理员）和员工权限。'],
    'Ce que chaque accès peut faire': ['What each access can do', '各权限可执行的操作'], 'Admin': ['Admin', '管理员'],
    'Voir les clients, dossiers, documents et statistiques': ['See clients, cases, documents and statistics', '查看客户、案件、文件和统计'],
    'Ajouter des notes et des tâches, changer les étapes': ['Add notes and tasks, change stages', '添加备注和任务、更改阶段'],
    'Valider ou refuser les documents': ['Approve or reject documents', '审核或拒绝文件'], 'Exporter les contacts (CSV)': ['Export contacts (CSV)', '导出联系人（CSV）'],
    'Valider les commissions et payer les affiliés': ['Approve commissions and pay affiliates', '审核佣金并向推广伙伴付款'], "Gérer l'accès employé": ['Manage employee access', '管理员工权限'],
    'Mot de passe employé': ['Employee password', '员工密码'], 'Actif': ['Active', '已启用'], 'Pas encore créé': ['Not created yet', '尚未创建'],
    'Choisis un mot de passe et donne-le à tes employés. Ils se connectent sur la même page que toi.': ['Choose a password and give it to your employees. They sign in on the same page as you.', '设置一个密码并告诉员工，他们在同一页面登录。'],
    'Nouveau mot de passe (10 caractères minimum)': ['New password (at least 10 characters)', '新密码（至少 10 个字符）'], 'Confirmer': ['Confirm', '确认'],
    "Couper l'accès employé": ['Turn off employee access', '关闭员工权限'], "Couper l'accès employé ?": ['Turn off employee access?', '关闭员工权限？'], "Couper l'accès": ['Turn off access', '关闭权限'],
    'Les employés connectés seront déconnectés et ne pourront plus se connecter.': ['Signed-in employees will be signed out and will not be able to sign in again.', '已登录的员工将被登出，且无法再登录。'],
    'Les deux mots de passe ne sont pas identiques': ['The two passwords do not match', '两次输入的密码不一致'], 'Accès employé enregistré': ['Employee access saved', '员工权限已保存'], 'Accès employé coupé': ['Employee access turned off', '员工权限已关闭'],
    'Au moins 10 caractères': ['At least 10 characters', '至少 10 个字符'],
    'Mon mot de passe admin': ['My admin password', '我的管理员密码'], 'Mot de passe actuel': ['Current password', '当前密码'], 'Changer mon mot de passe': ['Change my password', '修改我的密码'],
    'Changer le mot de passe admin': ['Change the admin password', '修改管理员密码'], 'Mot de passe admin modifié': ['Admin password changed', '管理员密码已修改'],
    'Mot de passe actuel incorrect': ['Current password is wrong', '当前密码不正确'], "Choisis un mot de passe différent de celui des employés": ['Choose a password different from the employee one', '请设置与员工密码不同的密码'],
    "Toujours le mot de passe d'origine.": ['Still the original password.', '仍是初始密码。'],
    'Prénom': ['First name', '名字'], 'Enregistrer': ['Save', '保存'], 'Annuler': ['Cancel', '取消'],

    // Dashboard
    '7 jours': ['7 days', '7 天'], '30 jours': ['30 days', '30 天'], '90 jours': ['90 days', '90 天'], '12 mois': ['12 months', '12 个月'], 'Période': ['Period', '时间段'],
    "Chiffre d'affaires": ['Revenue', '营业额'], 'Commandes': ['Orders', '订单'], 'Visites du site': ['Site visits', '网站访问'], 'Taux de conversion': ['Conversion rate', '转化率'],
    'Nouveaux contacts': ['New contacts', '新联系人'], 'Panier moyen': ['Average order', '平均订单额'],
    '7 derniers jours': ['Last 7 days', '最近 7 天'], '30 derniers jours': ['Last 30 days', '最近 30 天'], '90 derniers jours': ['Last 90 days', '最近 90 天'], '12 derniers mois': ['Last 12 months', '最近 12 个月'], '28 derniers jours': ['Last 28 days', '最近 28 天'],
    'Période précédente': ['Previous period', '上一时段'], 'À traiter en priorité': ['Priority', '优先处理'], 'Tout voir': ['See all', '查看全部'],
    "Rien d'urgent. Bravo 🎉": ['Nothing urgent. Well done 🎉', '没有紧急事项，做得好 🎉'],
    'Visiteurs par pays': ['Visitors by country', '各国访客'], 'Pays': ['Country', '国家'], 'Visites': ['Visits', '访问'], 'Paiements': ['Payments', '付款'],
    'Entonnoir': ['Funnel', '转化漏斗'], 'Contacts': ['Contacts', '联系人'], 'Comptes créés': ['Accounts created', '注册账户'],
    'Dossiers en cours': ['Active cases', '进行中的案件'], 'Pipeline': ['Pipeline', '流程看板'], 'Sources des clients': ['Client sources', '客户来源'],
    'Derniers paiements': ['Latest payments', '最新付款'], 'Aucun paiement.': ['No payments.', '暂无付款。'], 'Graphique': ['Chart', '图表'],
    "Visites par site d'origine · 💳 = paiements attribués.": ['Visits by referring site · 💳 = attributed payments.', '按来源网站统计访问 · 💳 = 归因付款。'],
    'Pas encore de données.': ['No data yet.', '暂无数据。'], 'Rapport indisponible.': ['Report unavailable.', '报告暂不可用。'],
    'Statistiques Cloudflare indisponibles.': ['Cloudflare statistics unavailable.', 'Cloudflare 统计暂不可用。'],
    'Aucune visite sur la période.': ['No visits in this period.', '该时段没有访问。'],
    'Le détail par pays arrive avec la prochaine mise à jour des statistiques Cloudflare.': ['Country details will appear with the next Cloudflare statistics update.', '各国数据将在下次 Cloudflare 统计更新后显示。'],
    'Carte indisponible.': ['Map unavailable.', '地图暂不可用。'],
    "Les paiements Stripe sont momentanément indisponibles : le chiffre d'affaires affiché ne compte que les commandes enregistrées sur le site.": ['Stripe payments are temporarily unavailable: revenue only counts orders recorded on the site.', 'Stripe 付款数据暂不可用：营业额仅统计网站记录的订单。'],
    'Instagram': ['Instagram', 'Instagram'], 'Direct / autres': ['Direct / other', '直接访问 / 其他'], 'Google (naturel)': ['Google (organic)', 'Google（自然搜索）'],
    'Partenaires ': ['Partners', '合作伙伴'], 'E-mail': ['Email', '邮件'],

    // Stages, services, documents
    'Prospect': ['Lead', '潜在客户'], 'Payé, à démarrer': ['Paid, to start', '已付款，待启动'], 'Payé': ['Paid', '已付款'],
    'Documents reçus': ['Documents received', '已收到文件'], 'Docs reçus': ['Docs received', '已收文件'], 'Documents validés': ['Documents approved', '文件已审核'], 'Docs validés': ['Docs approved', '文件已审'],
    'Dépôt en cours': ['Filing in progress', '注册申请中'], 'Dépôt': ['Filing', '申请中'], 'Société immatriculée': ['Company registered', '公司已注册'], 'Immatriculée': ['Registered', '已注册'],
    'Banque / finalisation': ['Bank / final steps', '银行 / 收尾'], 'Banque': ['Bank', '银行'], 'Terminé': ['Done', '已完成'], 'Perdu / sans suite': ['Lost / no follow-up', '已流失 / 无后续'], 'Perdu': ['Lost', '流失'],
    'Société Hong Kong': ['Hong Kong company', '香港公司'], 'Société Chine': ['China company', '中国公司'], 'Visa Chine': ['China visa', '中国签证'], 'Renouvellement HK': ['HK renewal', '香港续期'], 'Autre': ['Other', '其他'],
    'Passeport': ['Passport', '护照'], 'Selfie avec passeport': ['Selfie with passport', '手持护照自拍'], 'Justificatif de domicile': ['Proof of address', '地址证明'],
    'Création HK 1 an': ['HK formation, 1 year', '香港公司注册 1 年'], 'Création HK 2 ans': ['HK formation, 2 years', '香港公司注册 2 年'], 'Renouvellement': ['Renewal', '续期'], 'Commande': ['Order', '订单'],

    // To-do
    "Tout ce qui attend l'équipe : documents à vérifier, clients à relancer, renouvellements, commissions et tâches.": ['Everything waiting for the team: documents to check, clients to follow up, renewals, commissions and tasks.', '团队的所有待办：待审文件、待跟进客户、续期、佣金和任务。'],
    '+ Nouvelle tâche': ['+ New task', '+ 新任务'], 'Urgent': ['Urgent', '紧急'], 'Tâches planifiées': ['Scheduled tasks', '计划任务'], 'Tout est à jour 🎉': ['All caught up 🎉', '全部处理完毕 🎉'],
    "A payé mais n'a pas encore activé son espace client : le relancer": ['Paid but has not activated the client space yet: follow up', '已付款但尚未激活客户空间：请跟进'],
    'Dossier soumis : vérifier les noms de société et lancer la suite': ['Case submitted: check the company names and start the next step', '资料已提交：核对公司名称并推进下一步'],
    'Nouveau contact à rappeler': ['New contact to call back', '新联系人待回电'], 'Voir': ['View', '查看'], 'Valider': ['Approve', '通过'], 'Refuser': ['Reject', '拒绝'],
    'Ouvrir': ['Open', '打开'], 'Fait ✓': ['Done ✓', '完成 ✓'], 'Payer via Stripe': ['Pay with Stripe', '通过 Stripe 付款'], 'WhatsApp': ['WhatsApp', 'WhatsApp'], 'Relancer': ['Follow up', '跟进'],

    // Pipeline
    "Glisse une carte d'une colonne à l'autre pour changer l'étape. Le client voit l'avancement dans son espace.": ['Drag a card to another column to change its stage. The client sees the progress in their space.', '把卡片拖到另一列即可更改阶段，客户会在自己的空间看到进度。'],
    'Filtrer…': ['Filter…', '筛选…'], 'Tous les services': ['All services', '全部服务'], "Toute l'équipe": ['Whole team', '全体成员'],

    // Clients list
    'Exporter (CSV)': ['Export (CSV)', '导出（CSV）'], 'En cours': ['In progress', '进行中'], 'Prospects': ['Leads', '潜在客户'], 'Clients payants': ['Paying clients', '付费客户'],
    'Terminés': ['Done', '已完成'], 'Perdus': ['Lost', '已流失'], 'Tous': ['All', '全部'], 'Archivés': ['Archived', '已归档'],
    'Renouvellements payés': ['Paid renewals', '已付续期'],
    '🌍 Tous les pays': ['🌍 All countries', '🌍 所有国家'], 'Tous les pays': ['All countries', '所有国家'], 'Pays inconnu': ['Unknown country', '国家未知'],
    'Activité récente': ['Recent activity', '最近动态'], 'Plus récents': ['Newest', '最新'], 'Nom': ['Name', '姓名'],
    'Nom, email, société, téléphone…': ['Name, email, company, phone…', '姓名、邮箱、公司、电话…'],
    'Client': ['Client', '客户'], 'Société': ['Company', '公司'], 'Étape': ['Stage', '阶段'], 'Service': ['Service', '服务'], 'CA': ['Revenue', '营业额'], 'Dernière activité': ['Last activity', '最近动态'],
    'docs': ['docs', '文件'], 'Aucun client dans cette vue.': ['No clients in this view.', '此视图中没有客户。'],
    '500 premiers résultats affichés. Affine la recherche.': ['First 500 results shown. Refine your search.', '仅显示前 500 条结果，请缩小搜索范围。'],

    // Client file
    '← Clients': ['← Clients', '← 客户'], 'Email': ['Email', '邮箱'], '+ Tâche': ['+ Task', '+ 任务'], 'Modifier': ['Edit', '编辑'],
    'Étape actuelle :': ['Current stage:', '当前阶段：'], 'Historique et notes': ['History and notes', '记录与备注'],
    '📝 Note': ['📝 Note', '📝 备注'], '📞 Appel': ['📞 Call', '📞 电话'], '💬 WhatsApp': ['💬 WhatsApp', '💬 WhatsApp'], '✉️ Email': ['✉️ Email', '✉️ 邮件'], '🤝 Rendez-vous': ['🤝 Meeting', '🤝 会面'],
    'Ajouter une note : appel, échange WhatsApp, décision…': ['Add a note: call, WhatsApp chat, decision…', '添加备注：电话、WhatsApp 沟通、决定…'],
    'Ajouter': ['Add', '添加'], 'supprimer': ['delete', '删除'], 'Aucun historique.': ['No history.', '暂无记录。'],
    'Le client a soumis son dossier (noms de société et activité)': ['The client submitted their file (company names and activity)', '客户已提交资料（公司名称和业务）'],
    'Compte client créé sur le site': ['Client account created on the site', '客户在网站上注册了账户'], 'Formulaire de contact rempli': ['Contact form filled in', '填写了联系表单'],
    'Client ajouté au CRM': ['Client added to the CRM', '客户已加入 CRM'],
    'Informations': ['Details', '信息'], 'Téléphone': ['Phone', '电话'], 'Activité ': ['Activity', '业务'], 'Responsable': ['Owner', '负责人'], 'estimé': ['estimated', '预估'],
    'Client depuis': ['Client since', '成为客户于'], 'Origine': ['Source', '来源'], 'Tâches': ['Tasks', '任务'], 'Aucune tâche.': ['No tasks.', '暂无任务。'],
    'Documents du client': ["Client's documents", '客户文件'], 'À vérifier': ['To check', '待审核'], 'Validé': ['Approved', '已通过'], 'Refusé': ['Rejected', '已拒绝'],
    'Aucun document envoyé.': ['No documents uploaded.', '尚未上传文件。'], "Le client n'a pas encore d'espace sur le site.": ['The client has no space on the site yet.', '客户在网站上还没有账户。'],
    'Documents officiels envoyés': ['Official documents sent', '已发送的正式文件'], 'Pas encore envoyé': ['Not sent yet', '尚未发送'], 'Envoyer': ['Send', '发送'], 'Retirer': ['Remove', '移除'],
    'Paiements et factures': ['Payments and invoices', '付款与发票'], 'Aucune facture disponible pour le moment.': ['No invoices available yet.', '暂无可用发票。'],
    'Factures temporairement indisponibles.': ['Invoices are temporarily unavailable.', '发票暂时无法加载。'], 'Télécharger la facture': ['Download invoice', '下载发票'],
    'Terminer': ['Complete', '完成'], 'Sans échéance': ['No due date', '无截止日期'], 'Client introuvable.': ['Client not found.', '找不到该客户。'], 'Retour à la liste': ['Back to the list', '返回列表'],
    'compte site': ['site account', '网站账户'], 'paiement Stripe': ['Stripe payment', 'Stripe 付款'], 'formulaire': ['form', '表单'], 'ajout manuel': ['added by hand', '手动添加'],

    // Documents, renewals
    'Passeports, selfies et justificatifs envoyés par les clients depuis leur espace.': ['Passports, selfies and proofs uploaded by clients from their space.', '客户在其空间上传的护照、自拍和证明文件。'],
    'Validés': ['Approved', '已通过'], 'Refusés': ['Rejected', '已拒绝'], 'Aucun document dans cette vue.': ['No documents in this view.', '此视图中没有文件。'], 'Document': ['Document', '文件'],
    "Date de renouvellement annuel de chaque société. « Estimé » = calculé depuis la date de paiement : renseigne la vraie date d'immatriculation dans la fiche pour l'affiner.": ['Annual renewal date of each company. "Estimated" = calculated from the payment date: enter the real incorporation date in the client file to make it exact.', '每家公司的年度续期日期。“预估”= 按付款日期推算：在客户资料中填写实际注册日期即可更准确。'],
    'En retard': ['Overdue', '已逾期'], 'Dans les 30 jours': ['Within 30 days', '30 天内'], 'Dans 30 à 90 jours': ['In 30 to 90 days', '30 至 90 天内'], 'Plus tard': ['Later', '更晚'],
    'Aucune date de renouvellement connue.': ['No known renewal dates.', '暂无已知续期日期。'],

    // Affiliates
    'Affiliés actifs': ['Active affiliates', '活跃推广伙伴'], 'Commissions gagnées': ['Commissions earned', '已赚佣金'], 'À payer': ['To pay', '待支付'], 'Déjà payé': ['Already paid', '已支付'],
    'Demandes de paiement': ['Payout requests', '付款申请'], 'Commissions': ['Commissions', '佣金'], 'Affilié': ['Affiliate', '推广伙伴'], 'Demandé le': ['Requested on', '申请日期'],
    'Montant': ['Amount', '金额'], 'Stripe': ['Stripe', 'Stripe'], 'Statut': ['Status', '状态'], 'Connecté': ['Connected', '已连接'], 'Incomplet': ['Incomplete', '未完成'], 'Non connecté': ['Not connected', '未连接'],
    'En attente': ['Pending', '待处理'], 'Aucune demande de paiement.': ['No payout requests.', '暂无付款申请。'],
    'Client parrainé': ['Referred client', '被推荐客户'], 'Date': ['Date', '日期'], 'Commission': ['Commission', '佣金'], 'Inscrit': ['Signed up', '已注册'],
    'Commande payée, à valider': ['Order paid, to approve', '订单已付款，待审核'], 'Validée': ['Approved', '已通过'], 'Payée': ['Paid', '已支付'], 'Refusée': ['Rejected', '已拒绝'], 'Aucun parrainage.': ['No referrals.', '暂无推荐。'],
    'Code': ['Code', '推广码'], 'Clics': ['Clicks', '点击'], 'Parrainages': ['Referrals', '推荐'], 'Gagné': ['Earned', '已赚'], 'Payé ': ['Paid', '已支付'], 'OK': ['OK', '正常'],
    'Aucun affilié actif pour le moment.': ['No active affiliates yet.', '暂无活跃推广伙伴。'],
    'Fonctionnement : le lien': ['How it works: the link', '运作方式：链接'],
    "est retenu 30 jours. Quand la personne paie, une commission « à valider » apparaît ici. Une fois validée, elle s'ajoute au solde de l'affilié, qui demande son paiement depuis son espace. Le virement part via Stripe Connect quand tu cliques sur « Payer via Stripe ».": ['is remembered for 30 days. When the person pays, a commission "to approve" appears here. Once approved, it is added to the affiliate\'s balance, and they request payment from their space. The transfer is sent through Stripe Connect when you click "Pay with Stripe".', '会保留 30 天。对方付款后，这里会出现一笔“待审核”佣金。审核通过后计入推广伙伴的余额，由其在自己的空间申请付款。你点击“通过 Stripe 付款”后，款项经 Stripe Connect 转出。'],

    // Activity
    'Inscriptions, documents envoyés, dossiers soumis, parrainages et demandes de paiement.': ['Sign-ups, uploaded documents, submitted files, referrals and payout requests.', '注册、上传文件、提交资料、推荐和付款申请。'],
    'Tout marquer comme lu': ['Mark all as read', '全部标为已读'], 'Ouvrir la fiche': ['Open client file', '打开客户资料'], 'Aucune activité.': ['No activity.', '暂无动态。'],
    'Tout est marqué comme lu': ['Everything is marked as read', '已全部标为已读'],

    // Dialogs and forms
    'Modifier la fiche': ['Edit client', '编辑客户资料'], 'Créer la fiche': ['Create client', '创建客户资料'], 'Email *': ['Email *', '邮箱 *'], 'Nom complet': ['Full name', '全名'],
    'Téléphone / WhatsApp': ['Phone / WhatsApp', '电话 / WhatsApp'], 'Pays (code ISO, ex. FR)': ['Country (ISO code, e.g. FR)', '国家（ISO 代码，如 CN）'],
    'Origine (Instagram, bouche-à-oreille…)': ['Source (Instagram, word of mouth…)', '来源（Instagram、口碑推荐…）'], "Date d'immatriculation": ['Incorporation date', '注册日期'],
    'Date de renouvellement': ['Renewal date', '续期日期'], 'Archiver ce contact': ['Archive this contact', '归档此联系人'], 'Nouvelle tâche': ['New task', '新任务'], 'Tâche *': ['Task *', '任务 *'],
    'Échéance': ['Due date', '截止日期'], 'échéance': ['due', '截止'], 'pour': ['for', '负责人'], 'Pour': ['For', '负责人'], 'Client (email, facultatif)': ['Client (email, optional)', '客户（邮箱，可选）'], 'Ex. Envoyer les statuts signés': ['E.g. Send the signed articles', '例如：发送已签署的章程'],
    'Ajouter ': ['Add', '添加'], 'Payer cette commission ?': ['Pay this commission?', '支付这笔佣金？'], 'Un virement Stripe de': ['A Stripe transfer of', '一笔金额为'],
    "va partir vers le compte Stripe de l'affilié. Cette action est définitive.": ["will be sent to the affiliate's Stripe account. This cannot be undone.", '的 Stripe 转账将发往推广伙伴的 Stripe 账户，操作无法撤销。'],
    'Payer maintenant': ['Pay now', '立即付款'], 'Refuser la demande ?': ['Reject the request?', '拒绝该申请？'],
    "Le solde reste sur le compte de l'affilié, qui pourra refaire une demande.": ["The balance stays on the affiliate's account; they can request again.", '余额保留在推广伙伴账户中，对方可以重新申请。'],
    'Supprimer la tâche ?': ['Delete the task?', '删除该任务？'], 'Elle sera définitivement retirée.': ['It will be permanently removed.', '将被永久删除。'], 'Supprimer': ['Delete', '删除'],
    'Supprimer la note ?': ['Delete the note?', '删除该备注？'], "Elle sera définitivement retirée de l'historique.": ['It will be permanently removed from the history.', '将从记录中永久删除。'],
    'Retirer ce document ?': ['Remove this document?', '移除该文件？'], 'Le client ne pourra plus le télécharger depuis son espace.': ['The client will no longer be able to download it from their space.', '客户将无法再从其空间下载该文件。'],
    "Impossible d'ouvrir ce document.": ['Could not open this document.', '无法打开该文件。'], 'Aperçu indisponible pour ce format.': ['No preview for this format.', '此格式无法预览。'],
    'Note ajoutée': ['Note added', '已添加备注'], 'Tâche ajoutée': ['Task added', '已添加任务'], 'Tâche terminée': ['Task done', '任务已完成'], 'Fiche enregistrée': ['Client saved', '客户资料已保存'],
    'Client créé': ['Client created', '客户已创建'], 'Document validé': ['Document approved', '文件已通过'], 'Document refusé': ['Document rejected', '文件已拒绝'],
    'Commission validée et ajoutée au solde': ['Commission approved and added to the balance', '佣金已通过并计入余额'], 'Commission refusée': ['Commission rejected', '佣金已拒绝'],
    'Virement envoyé': ['Transfer sent', '转账已发出'], 'Demande refusée': ['Request rejected', '申请已拒绝'], 'Document retiré': ['Document removed', '文件已移除'],
    'Fichier trop lourd (3 Mo maximum)': ['File too large (3 MB maximum)', '文件过大（最大 3 MB）'], 'Aucun enregistrement.': ['No records.', '暂无记录。'],
    'CA (USD)': ['Revenue (USD)', '营业额（美元）'], 'Premier paiement': ['First payment', '首次付款']
  };

  const tr = (fr, en, zh) => (I === 0 ? en : zh);
  const P = [
    [/^Documents à rattacher à une société \((\d+)\)$/, m => tr(0, `Documents to attach to a company (${m[1]})`, `待归入公司的文件（${m[1]}）`)],
    [/^Recevraient un email aujourd'hui \((\d+)\)$/, m => tr(0, `Would get an email today (${m[1]})`, `今天会收到邮件（${m[1]}）`)],
    [/^Prochain envoi \((\d+)\)$/, m => tr(0, `Next run (${m[1]})`, `下次发送（${m[1]}）`)],
    [/^Société (\d+)$/, m => tr(0, `Company ${m[1]}`, `公司 ${m[1]}`)],
    [/^Bonjour (.*)👋$/, m => tr(0, `Hello ${m[1]}👋`, `你好 ${m[1]}👋`)],
    [/^Vue d'ensemble de Luminos, (.+) comparés à la période précédente\.$/, m => tr(0, `Luminos overview, ${word(m[1]).toLowerCase()} compared with the previous period.`, `Luminos 总览：${word(m[1])}，与上一时段对比。`)],
    [/^Vérifier le document « (.+) »$/, m => tr(0, `Check the document “${word(m[1])}”`, `审核文件“${word(m[1])}”`)],
    [/^Dossier sans avancée depuis (\d+) jours \((.+)\)$/, m => tr(0, `No progress for ${m[1]} days (${word(m[2])})`, `已 ${m[1]} 天无进展（${word(m[2])}）`)],
    [/^Renouvellement le (.+?)( \(estimé\))?$/, m => tr(0, `Renewal on ${m[1]}${m[2] ? ' (estimated)' : ''}`, `续期日期 ${m[1]}${m[2] ? '（预估）' : ''}`)],
    [/^Renouvellement dépassé depuis le (.+?)( \(estimé\))?$/, m => tr(0, `Renewal overdue since ${m[1]}${m[2] ? ' (estimated)' : ''}`, `续期已于 ${m[1]} 逾期${m[2] ? '（预估）' : ''}`)],
    [/^Payer la commission de (.+) \((.+)\)$/, m => tr(0, `Pay ${m[1]}'s commission (${m[2]})`, `支付 ${m[1]} 的佣金（${m[2]}）`)],
    [/^Valider la commission pour la commande de (.+)$/, m => tr(0, `Approve the commission for ${m[1]}'s order`, `审核 ${m[1]} 订单的佣金`)],
    [/^(.+) en cours$/, m => tr(0, `${m[1]} in progress`, `${m[1]} 进行中`)],
    [/^(Dossier envoyé : )?(\d+) documents? à vérifier \((.+)\)( \+ noms de société)?$/, m => { const names = m[3].split(', ').map(word).join(I === 0 ? ', ' : '、'); return tr(0, `${m[1] ? 'File submitted: ' : ''}${m[2]} document${m[2] === '1' ? '' : 's'} to check (${names})${m[4] ? ' + company names' : ''}`, `${m[1] ? '资料已提交：' : ''}${m[2]} 份文件待审核（${names}）${m[4] ? ' + 公司名称' : ''}`); }],
    [/^Nouvelle demande « (.+) » : répondre$/, m => tr(0, `New request “${word(m[1])}”: reply`, `新咨询“${word(m[1])}”：请回复`)],
    [/^Anciennes versions remplacées \((\d+)\)$/, m => tr(0, `Older versions replaced (${m[1]})`, `已被替换的旧版本（${m[1]}）`)],
    [/^Tout valider \((\d+)\)$/, m => tr(0, `Approve all (${m[1]})`, `全部通过（${m[1]}）`)],
    [/^Comptées depuis le (.+)$/, m => tr(0, `Counted since ${m[1]}`, `自 ${m[1]} 起统计`)],
    [/^Modifié le (.+)\. Le changer déconnecte tous les employés\.$/, m => tr(0, `Changed on ${m[1]}. Changing it signs every employee out.`, `修改于 ${m[1]}。更改后所有员工都会被登出。`)],
    [/^Demande (Société Hong Kong|Société Chine|Visa Chine)(.*)$/, m => tr(0, `Request: ${word(m[1])}${m[2]}`, `咨询：${word(m[1])}${m[2]}`)],
    [/^Document envoyé par le client : (.+) \(remplacé depuis\)$/, m => tr(0, `Document uploaded by the client: ${word(m[1])} (replaced since)`, `客户上传了文件：${word(m[1])}（已被替换）`)],
    [/^(Modifié le (.+)\.|Toujours le mot de passe d'origine\.) Seul l'admin peut le changer\. Les autres sessions admin ouvertes seront déconnectées\.$/, m => tr(0, `${m[2] ? 'Changed on ' + m[2] + '.' : 'Still the original password.'} Only the admin can change it. Other open admin sessions will be signed out.`, `${m[2] ? '修改于 ' + m[2] + '。' : '仍是初始密码。'}只有管理员可以修改。其他已登录的管理员会话将被登出。`)],
    [/^Document envoyé par le client : (.+)$/, m => tr(0, `Document uploaded by the client: ${word(m[1])}`, `客户上传了文件：${word(m[1])}`)],
    [/^Document officiel mis à disposition : (.+)$/, m => tr(0, `Official document made available: ${m[1]}`, `已提供正式文件：${m[1]}`)],
    [/^Document officiel envoyé au client : (.+)$/, m => tr(0, `Official document sent to the client: ${m[1]}`, `已向客户发送正式文件：${m[1]}`)],
    [/^Document validé : (.+)$/, m => tr(0, `Document approved: ${word(m[1])}`, `文件已通过：${word(m[1])}`)],
    [/^Document refusé : (.+)$/, m => tr(0, `Document rejected: ${word(m[1])}`, `文件已拒绝：${word(m[1])}`)],
    [/^Document remis à vérifier : (.+)$/, m => tr(0, `Document back to review: ${word(m[1])}`, `文件重新待审：${word(m[1])}`)],
    [/^Actives depuis le (.+) : seuls les prospects arrivés depuis sont relancés\.$/, m => tr(0, `On since ${m[1]}: only prospects who arrived since then are followed up.`, `自 ${m[1]} 起开启：只跟进此后到来的潜在客户。`)],
    [/^Relance WhatsApp J\+(\d) \(prospect\)$/, m => tr(0, `WhatsApp follow-up D+${m[1]} (prospect)`, `WhatsApp 跟进 第${m[1]}天（潜在客户）`)],
    [/^Email automatique : relance J\+(\d)$/, m => tr(0, `Automatic email: follow-up D+${m[1]}`, `自动邮件：第${m[1]}天跟进`)],
    [/^WhatsApp : relance J\+(\d) envoyée$/, m => tr(0, `WhatsApp: follow-up D+${m[1]} sent`, `WhatsApp：第${m[1]}天跟进已发送`)],
    [/^(Email|WhatsApp) (J\+(\d)|demande d'avis) \((.+)\)$/, m => `${m[1]} ${m[3] ? tr(0, 'D+' + m[3], '第' + m[3] + '天') : tr(0, 'review request', '评价邀请')} (${m[4]})`],
    [/^30 derniers jours : (\d+) emails envoyés · (\d+) WhatsApp envoyés$/, m => tr(0, `Last 30 days: ${m[1]} emails sent · ${m[2]} WhatsApp sent`, `最近 30 天：已发送 ${m[1]} 封邮件 · ${m[2]} 条 WhatsApp`)],
    [/^Étape : (.+)$/, m => tr(0, `Stage: ${word(m[1])}`, `阶段：${word(m[1])}`)],
    [/^Paiement (.+?)(?: · (.+))?$/, m => tr(0, `Payment ${m[1]}${m[2] ? ' · ' + word(m[2]) : ''}`, `付款 ${m[1]}${m[2] ? ' · ' + word(m[2]) : ''}`)],
    [/^(.+) · (Création HK [12] ans?|Renouvellement)$/, m => `${m[1]} · ${word(m[2])}`],
    [/^· (Création HK [12] ans?|Renouvellement|Commande)$/, m => '· ' + word(m[1])],
    [/^(\d+) contacts : comptes du site, paiements Stripe, formulaires et clients ajoutés à la main\.$/, m => tr(0, `${m[1]} contacts: site accounts, Stripe payments, forms and clients added by hand.`, `共 ${m[1]} 位联系人：网站账户、Stripe 付款、表单和手动添加的客户。`)],
    [/^(\d+) dossiers actifs au total\.$/, m => tr(0, `${m[1]} active cases in total.`, `共 ${m[1]} 个进行中的案件。`)],
    [/^Nouveaux clients payants sur la période : (.+)$/, m => tr(0, 'New paying clients in this period: ', '本时段新增付费客户：') + m[1].split(' · ').map(x => x.replace(/^(.+) (\d+)$/, (_, a, n) => word(a) + ' ' + n)).join(' · ')],
    [/^· échéance (.+?)(?: · pour (.+))?$/, m => tr(0, `· due ${m[1]}${m[2] ? ' · for ' + m[2] : ''}`, `· 截止 ${m[1]}${m[2] ? ' · 负责人 ' + m[2] : ''}`)],
    [/^· pour (.+)$/, m => tr(0, `· for ${m[1]}`, `· 负责人 ${m[1]}`)],
    [/^Échéance (.+?)(?: · (.+))?$/, m => tr(0, `Due ${m[1]}${m[2] ? ' · ' + m[2] : ''}`, `截止 ${m[1]}${m[2] ? ' · ' + m[2] : ''}`)],
    [/^depuis (\d+) (j|min|h)\. Le client voit cette étape dans son espace\.$/, m => tr(0, `for ${dur(m)}. The client sees this stage in their space.`, `已持续 ${dur(m)}。客户可在其空间看到此阶段。`)],
    [/^depuis (\d+) (j|min|h)\. Pas d'espace client sur le site : étape suivie dans le CRM\.$/, m => tr(0, `for ${dur(m)}. No client space on the site: stage tracked in the CRM.`, `已持续 ${dur(m)}。客户无网站账户：阶段在 CRM 中跟踪。`)],
    [/^\. (Le client voit cette étape dans son espace\.|Pas d'espace client sur le site : étape suivie dans le CRM\.)$/, m => '. ' + (D[m[1]]?.[I] || m[1])],
    [/^Seules les personnes qui ont créé leur lien d'affiliation apparaissent ici(?: \((\d+) anciens comptes créés automatiquement restent inactifs\))?\.$/, m => tr(0, `Only people who created their affiliate link appear here${m[1] ? ` (${m[1]} old accounts created automatically stay inactive)` : ''}.`, `这里只显示已创建推广链接的人${m[1] ? `（${m[1]} 个自动创建的旧账户保持未激活）` : ''}。`)],
    [/^Commande (.+)$/, m => tr(0, `Order ${m[1]}`, `订单 ${m[1]}`)],
    [/^(\d+) doc à vérifier$/, m => tr(0, `${m[1]} doc to check`, `${m[1]} 份待审`)],
    [/^(\d+) non lus?$/, m => tr(0, `${m[1]} not read`, `${m[1]} 份未读取`)],
    [/^Dépôt des comptes (\d{4})$/, m => tr(0, `Accounts filing ${m[1]}`, `${m[1]} 年账目报送`)],
    [/^(\d+) tâche$/, m => tr(0, `${m[1]} task`, `${m[1]} 个任务`)],
    [/^Payé (.+)$/, m => tr(0, `Paid ${m[1]}`, `已支付 ${m[1]}`)],
    [/^(.+) · depuis (.+)$/, m => tr(0, `${m[1]} · since ${m[2]}`, `${m[1]} · 加入于 ${m[2]}`)],
    [/^(.+) des visites$/, m => tr(0, `${m[1]} of visits`, `占访问 ${m[1]}`)],
    [/^Passer à : (.+)$/, m => tr(0, `Move to: ${word(m[1])}`, `移至：${word(m[1])}`)],
    [/^Semaine du (.+)$/, m => tr(0, `Week of ${m[1]}`, `${m[1]} 当周`)],
    [/^Avant : (.+)$/, m => tr(0, `Before: ${m[1]}`, `上一时段：${m[1]}`)],
    [/^(.+) · (\d[\d\s\u202f]*) visites$/, m => tr(0, `${m[1]} · ${m[2]} visits`, `${m[1]} · ${m[2]} 次访问`)],
    [/^(\d[\d\s\u202f,.]*) visites(?: · (\d+) paiements?)?$/, m => tr(0, `${m[1]} visits${m[2] ? ` · ${m[2]} payment${m[2] > 1 ? 's' : ''}` : ''}`, `${m[1]} 次访问${m[2] ? ` · ${m[2]} 笔付款` : ''}`)],
    [/^Nouvelle tâche · (.+)$/, m => tr(0, `New task · ${m[1]}`, `新任务 · ${m[1]}`)],
    [/^(.+) envoyé au client$/, m => tr(0, `${m[1]} sent to the client`, `${m[1]} 已发送给客户`)],
    [/^(.+) → (.+)$/, m => `${m[1]} → ${word(m[2])}`],
    [/^Télécharger (.*)$/, m => tr(0, `Download ${m[1]}`, `下载 ${m[1]}`)],
    [/^Parrainé \(code (.+)\)$/, m => tr(0, `Referred (code ${m[1]})`, `被推荐（推广码 ${m[1]}）`)],
    [/^2e choix : (.+)$/, m => tr(0, `2nd choice: ${m[1]}`, `第二选择：${m[1]}`)],
    [/^3e choix : (.+)$/, m => tr(0, `3rd choice: ${m[1]}`, `第三选择：${m[1]}`)],
    [/^(.+ · )?(compte site|paiement Stripe|formulaire|ajout manuel)(, (compte site|paiement Stripe|formulaire|ajout manuel))*$/, m => m[0].split(/(, | · )/).map(x => D[x]?.[I] || x).join('')],
    [/^Erreur (\d+)$/, m => tr(0, `Error ${m[1]}`, `错误 ${m[1]}`)]
  ];
  function dur(m) { const n = m[1], u = m[2]; return I === 0 ? `${n} ${u === 'j' ? (n === '1' ? 'day' : 'days') : u === 'h' ? 'h' : 'min'}` : `${n} ${u === 'j' ? '天' : u === 'h' ? '小时' : '分钟'}`; }
  function word(s) { return D[s]?.[I] || s; }

  function translate(text) {
    const t = text.trim();
    if (!t) return null;
    if (D[t]) return D[t][I];
    for (const [re, f] of P) { const m = t.match(re); if (m) { const out = f(m); if (out !== t) return out; } }
    return null;
  }
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  function apply(root) {
    if (lang === 'fr' || !root) return;
    if (root.nodeType === 3) return node(root);
    if (root.nodeType !== 1 || root.closest?.('script,style,[data-no-i18n]')) return;
    for (const a of ATTRS) if (root.hasAttribute(a)) { const v = translate(root.getAttribute(a)); if (v !== null) root.setAttribute(a, v); }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {acceptNode: n => n.nodeType === 1 && n.matches('script,style,[data-no-i18n]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) node(n);
      else for (const a of ATTRS) if (n.hasAttribute(a)) { const v = translate(n.getAttribute(a)); if (v !== null) n.setAttribute(a, v); }
    }
  }
  function node(n) {
    const v = translate(n.data);
    if (v === null) return;
    const lead = n.data.match(/^\s*/)[0], tail = n.data.match(/\s*$/)[0];
    n.data = lead + v + tail;
  }

  window.LuminosI18n = {
    lang, locale: LANGS[lang], apply, translate: s => translate(s) ?? s,
    set(l) { localStorage.setItem('lum_admin_lang', l); location.reload(); }
  };
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
  if (lang !== 'fr') {
    const start = () => {
      apply(document.body);
      new MutationObserver(list => { for (const m of list) for (const n of m.addedNodes) apply(n); })
        .observe(document.body, {childList: true, subtree: true});
    };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  }
})();
