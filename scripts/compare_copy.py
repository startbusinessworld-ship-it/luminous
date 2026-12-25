# Copy for the "Hong Kong or mainland China?" comparison on the home page, in EN, FR, ES, ZH.
# Tax facts checked Dec 2026: HK two-tier profits tax (ird.gov.hk), China CIT and VAT (china-briefing.com).
# The first three rows show at first (two on phones); the more/less button opens the others.
# Each row: criterion, (Hong Kong headline, detail), (mainland China headline, detail). A | in a detail starts a new line.
# Tax: the offshore case (clients living abroad) always comes first, and the 0% is never presented as automatic.

ROW_KEYS = ('activity', 'tax', 'setup', 'invoices', 'daily', 'vat', 'currencies', 'yearly')

# What the 2-minute video talks about, in each language: second it starts, country, row of the table.
# The table follows the video with these times: read them again if a video is replaced.
CUES = {
'en': [(18.7, 'hk', ''), (24.5, 'hk', 'setup'), (27, 'hk', 'invoices'), (28.8, 'hk', 'currencies'), (34, 'hk', 'tax'), (40.5, 'cn', ''), (43, 'cn', 'activity'), (44.6, 'cn', 'daily'), (45.8, 'cn', 'activity'), (49.6, 'cn', 'setup'), (55.8, 'cn', 'yearly'), (59.4, '', '')],
'fr': [(20, 'hk', ''), (25, 'hk', 'setup'), (28.4, 'hk', 'invoices'), (31, 'hk', 'currencies'), (37, 'hk', 'tax'), (43.6, 'cn', ''), (46, 'cn', 'activity'), (48, 'cn', 'daily'), (49.3, 'cn', 'activity'), (53, 'cn', 'setup'), (60.6, 'cn', 'yearly'), (64.6, '', '')],
'es': [(19.3, 'hk', ''), (25.6, 'hk', 'setup'), (28.4, 'hk', 'invoices'), (31, 'hk', 'currencies'), (37, 'hk', 'tax'), (43.8, 'cn', ''), (46, 'cn', 'activity'), (47.6, 'cn', 'daily'), (49, 'cn', 'activity'), (53.8, 'cn', 'setup'), (60.7, 'cn', 'yearly'), (64.6, '', '')],
'zh': [(21, 'hk', ''), (27.5, 'hk', 'setup'), (30.5, 'hk', 'invoices'), (33, 'hk', 'currencies'), (38.8, 'hk', 'tax'), (44.6, 'cn', ''), (47, 'cn', 'activity'), (49, 'cn', 'daily'), (50, 'cn', 'activity'), (54.5, 'cn', 'setup'), (60.5, 'cn', 'yearly'), (64.5, '', '')],
}

COMPARE = {
'en': dict(
 eyebrow='Hong Kong or China?',
 h2='Which company<br>is right for you?',
 p='Start with one question: where are your customers? Then compare the two, point by point.',
 names=('Hong Kong', 'Mainland China'), tags=('Your customers are outside China', 'Your customers are in China'),
 rows=[
  ('Your business', ('Almost any business', 'Freelance, consulting, online sales, software, trading. Some physical businesses too'), ('Production, shop, distribution', 'You manufacture or sell directly in China')),
  ('Profits tax', ('Offshore (0%)', 'If your business is done outside Hong Kong, once accepted by the tax office (not automatic).|For business done in Hong Kong: 8.25% on the first HKD 2 million of profit, then 16.5%'), ('25%', 'Reduced rate for small companies that qualify')),
  ('Set-up', ('100% remote', 'You sign online'), ('More steps', 'City, address, licence, tax registration and bank')),
  ('Your invoices', ('In several currencies', 'To clients abroad'), ('In yuan', 'With official Chinese invoices (fapiao)')),
  ('Day to day', ('All from home', 'You run the company from your own country'), ('A team on site', 'You hire or open an office in China')),
  ('VAT', ('None', ''), ('13%, 9% or 6%', 'Depending on what you sell')),
  ('Currencies', ('Free to move', 'Dollars, euros, yuan and more'), ('Mainly yuan', 'Checks on transfers abroad')),
  ('Every year', ('Accounts, audit, tax', 'And the company renewal'), ('Regular tax filings', 'Then annual accounts and report')),
 ],
 cta=('Choose Hong Kong', 'Choose China'),
 both='Not sure which one to choose?',
 both_p='Read our full comparison: customers, taxes, set-up, yearly duties and real examples. In a few minutes, you will know which company fits you, or if you need both.',
 guide='Read the full comparison', guide_href='/articles/hong-kong-or-china-company',
 watch='Watch', length='2 min', video='Video',
 more='See more', less='See less',
),
'fr': dict(
 eyebrow='Hong Kong ou Chine\xa0?',
 h2='Quelle société<br>est faite pour vous\xa0?',
 p='Commencez par une question\xa0: où sont vos clients\xa0? Comparez ensuite les deux, point par point.',
 names=('Hong Kong', 'Chine continentale'), tags=('Vos clients sont hors de Chine', 'Vos clients sont en Chine'),
 rows=[
  ('Votre activité', ('Presque toutes les activités', 'Freelance, conseil, vente en ligne, logiciel, négoce. Et même certains commerces physiques'), ('Production, boutique, distribution', 'Vous fabriquez ou vendez directement en Chine')),
  ('Impôt sur les bénéfices', ('Offshore (0\xa0%)', 'Si vos affaires se font hors de Hong Kong, après accord du fisc (pas automatique).|Pour les affaires à Hong Kong\xa0: 8,25\xa0% sur les 2 premiers millions de HKD de bénéfices, puis 16,5\xa0%'), ('25\xa0%', 'Taux réduit pour les petites sociétés éligibles')),
  ('Création', ('100\xa0% en ligne', 'Vous signez à distance'), ('Plus d’étapes', 'Ville, adresse, licence, impôts et banque')),
  ('Vos factures', ('En plusieurs devises', 'À des clients à l’étranger'), ('En yuans', 'Avec des factures chinoises officielles (fapiao)')),
  ('Au quotidien', ('Tout à distance', 'Vous gérez la société depuis votre pays'), ('Une équipe sur place', 'Vous recrutez ou ouvrez un bureau en Chine')),
  ('TVA', ('Aucune', ''), ('13\xa0%, 9\xa0% ou 6\xa0%', 'Selon ce que vous vendez')),
  ('Devises', ('Libre circulation', 'Dollars, euros, yuans et autres'), ('Surtout le yuan', 'Contrôles sur les virements vers l’étranger')),
  ('Chaque année', ('Comptes, audit, impôts', 'Et le renouvellement de la société'), ('Déclarations régulières', 'Puis comptes et rapport annuels')),
 ],
 cta=('Choisir Hong Kong', 'Choisir la Chine'),
 both='Vous ne savez pas laquelle choisir\xa0?',
 both_p='Lisez notre comparatif complet\xa0: clients, impôts, création, obligations et exemples concrets. En quelques minutes, vous saurez quelle société est faite pour vous, ou s’il vous faut les deux.',
 guide='Lire le comparatif complet', guide_href='/articles/societe-hong-kong-ou-chine',
 watch='Regarder', length='2 min', video='Vidéo',
 more='Voir plus', less='Voir moins',
),
'es': dict(
 eyebrow='¿Hong Kong o China?',
 h2='¿Qué empresa<br>le conviene?',
 p='Empiece por una pregunta: ¿dónde están sus clientes? Después compare las dos, punto por punto.',
 names=('Hong Kong', 'China continental'), tags=('Sus clientes están fuera de China', 'Sus clientes están en China'),
 rows=[
  ('Su actividad', ('Casi cualquier actividad', 'Freelance, consultoría, venta en línea, software, comercio internacional. También algunos negocios físicos'), ('Producción, tienda, distribución', 'Fabrica o vende directamente en China')),
  ('Impuesto sobre beneficios', ('Offshore (0\xa0%)', 'Si su negocio se hace fuera de Hong Kong, tras la aceptación de Hacienda (no es automático).|Para los negocios en Hong Kong: 8,25\xa0% sobre los primeros 2 millones de HKD de beneficios y 16,5\xa0% después'), ('25\xa0%', 'Tipo reducido para las pequeñas empresas que cumplan los requisitos')),
  ('Constitución', ('100\xa0% en línea', 'Firma a distancia'), ('Más pasos', 'Ciudad, domicilio, licencia, registro fiscal y banco')),
  ('Sus facturas', ('En varias divisas', 'A clientes en el extranjero'), ('En yuanes', 'Con facturas chinas oficiales (fapiao)')),
  ('El día a día', ('Todo a distancia', 'Gestiona la empresa desde su país'), ('Un equipo allí', 'Contrata o abre una oficina en China')),
  ('IVA', ('No hay', ''), ('13\xa0%, 9\xa0% o 6\xa0%', 'Según lo que venda')),
  ('Divisas', ('Libre circulación', 'Dólares, euros, yuanes y otras'), ('Sobre todo yuanes', 'Controles en las transferencias al extranjero')),
  ('Cada año', ('Cuentas, auditoría, impuestos', 'Y la renovación de la empresa'), ('Declaraciones periódicas', 'Después, cuentas e informe anuales')),
 ],
 cta=('Elegir Hong Kong', 'Elegir China'),
 both='¿No sabe cuál elegir?',
 both_p='Lea nuestra comparación completa: clientes, impuestos, constitución, obligaciones y ejemplos concretos. En unos minutos sabrá qué empresa le conviene, o si necesita las dos.',
 guide='Leer la comparación completa', guide_href='/es/articles/empresa-hong-kong-o-china',
 watch='Ver', length='2 min', video='Vídeo',
 more='Ver más', less='Ver menos',
),
'zh': dict(
 eyebrow='香港还是内地？',
 h2='哪种公司<br>更适合您？',
 p='先想一个问题：您的客户在哪里？然后逐项比较两地公司。',
 names=('香港', '中国内地'), tags=('您的客户在中国内地以外', '您的客户在中国内地'),
 rows=[
  ('您的业务', ('几乎适合所有业务', '自由职业、咨询、在线销售、软件、贸易，部分实体业务也适用'), ('生产、开店、分销', '在内地直接生产或销售')),
  ('利得税／企业所得税', ('离岸（0%）', '适用于在香港以外开展的业务，须申请并获税务局接受，并非自动享有。|在香港开展的业务：首200万港元利润税率8.25%，其后16.5%'), ('25%', '符合条件的小型企业可享优惠税率')),
  ('注册', ('100% 线上办理', '在线签署'), ('步骤较多', '城市、地址、营业执照、税务登记和银行开户')),
  ('您的账单', ('多种货币', '向境外客户开具'), ('人民币', '并开具发票')),
  ('日常运营', ('全程远程', '在您所在的国家管理公司'), ('当地团队', '在内地招聘或开设办公室')),
  ('增值税', ('无', ''), ('13%、9%或6%', '视所售商品或服务而定')),
  ('货币', ('自由流通', '美元、欧元、人民币等'), ('以人民币为主', '向境外汇款须经审核')),
  ('每年事项', ('账目、审计、报税', '以及公司续期'), ('定期报税', '另需年度账目和年度报告')),
 ],
 cta=('选择香港', '选择内地'),
 both='不确定该选哪一种？',
 both_p='请阅读完整对比：客户、税务、注册流程、每年义务和具体例子。几分钟后，您就会知道哪种公司更适合您，或者是否两家都需要。',
 guide='阅读完整对比', guide_href='/zh/articles/hong-kong-or-china-company',
 watch='观看', length='2分钟', video='视频',
 more='查看更多', less='收起',
),
}
