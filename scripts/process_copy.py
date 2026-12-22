# Small texts inside the three animated scenes of "How it works" on the home page, in EN, FR, ES, ZH.
# The steps themselves (title, sentence) are in build_home.py. The scenes are illustrations, hidden from screen readers.

FLOW = {
'en': dict(
 online='Online', hello='Hello! What is your project?', ask='I am a freelancer with clients in several countries.', answer='A Hong Kong company suits you. Let’s start.',
 chips=('Hong Kong', 'China', 'Visa'),
 file='Your file', docs=('Passport', 'Proof of address', 'Company name', 'Your business activity'), ready='File ready',
 done=('Company created', 'Company kit ready', 'Yearly filings followed')),
'fr': dict(
 online='En ligne', hello='Bonjour\xa0! Quel est votre projet\xa0?', ask='Je suis freelance, avec des clients dans plusieurs pays.', answer='Une société à Hong Kong vous convient. On commence.',
 chips=('Hong Kong', 'Chine', 'Visa'),
 file='Votre dossier', docs=('Passeport', 'Justificatif de domicile', 'Nom de la société', 'Votre activité'), ready='Dossier prêt',
 done=('Société créée', 'Coffret de la société prêt', 'Obligations annuelles suivies')),
'es': dict(
 online='En línea', hello='¡Hola! ¿Cuál es su proyecto?', ask='Soy freelance y tengo clientes en varios países.', answer='Le conviene una empresa en Hong Kong. Empecemos.',
 chips=('Hong Kong', 'China', 'Visado'),
 file='Su expediente', docs=('Pasaporte', 'Justificante de domicilio', 'Nombre de la empresa', 'Su actividad'), ready='Expediente listo',
 done=('Empresa creada', 'Kit de la empresa listo', 'Trámites anuales al día')),
'zh': dict(
 online='在线', hello='您好！请问您的项目是什么？', ask='我是自由职业者，客户在多个国家。', answer='香港公司适合您。我们开始吧。',
 chips=('香港', '内地', '签证'),
 file='您的材料', docs=('护照', '地址证明', '公司名称', '业务范围'), ready='材料已备齐',
 done=('公司已成立', '公司文件套装已备好', '年度申报持续跟进')),
}
