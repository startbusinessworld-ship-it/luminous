# Small texts inside the three animated scenes of "How it works" on the home page, in EN, FR, ES, ZH.
# The steps themselves (title, sentence) are in build_home.py. The scenes are illustrations, hidden from screen readers.

FLOW = {
'en': dict(
 online='Online', person='Your dedicated contact', hello='Hello! I am looking after your file.', ask='Hello, where does it stand?',
 answer='It is filed with the registry. I will message you as soon as it is approved.', chips=('⏱ 3 to 5 days', '💬 WhatsApp'),
 file='Your client area', docs=('Plan chosen', 'Payment received', 'Passport added', 'Proof of address added'), ready='File sent',
 done=('Company created', 'Documents to download', 'Accounting online')),
'fr': dict(
 online='En ligne', person='Votre interlocuteur dédié', hello='Bonjour\xa0! Je m’occupe de votre dossier.', ask='Bonjour, où en est-il\xa0?',
 answer='Il est déposé au registre. Je vous écris dès qu’il est validé.', chips=('⏱ 3 à 5 jours', '💬 WhatsApp'),
 file='Votre espace client', docs=('Formule choisie', 'Paiement reçu', 'Passeport déposé', 'Justificatif de domicile déposé'), ready='Dossier envoyé',
 done=('Société créée', 'Documents à télécharger', 'Comptabilité en ligne')),
'es': dict(
 online='En línea', person='Su contacto dedicado', hello='¡Hola! Me ocupo de su expediente.', ask='Hola, ¿cómo va?',
 answer='Está presentado en el registro. Le escribo en cuanto lo aprueben.', chips=('⏱ 3 a 5 días', '💬 WhatsApp'),
 file='Su área de cliente', docs=('Plan elegido', 'Pago recibido', 'Pasaporte subido', 'Justificante de domicilio subido'), ready='Expediente enviado',
 done=('Empresa creada', 'Documentos para descargar', 'Contabilidad en línea')),
'zh': dict(
 online='在线', person='您的专属顾问', hello='您好！您的项目由我负责。', ask='您好，现在进展如何？',
 answer='已提交注册处，获批后我会马上通知您。', chips=('⏱ 3 至 5 天', '💬 WhatsApp'),
 file='您的客户中心', docs=('已选择方案', '已收到付款', '护照已上传', '地址证明已上传'), ready='材料已提交',
 done=('公司已成立', '文件可下载', '账务在线查看')),
}
