# Small texts inside the five animated scenes of "How it works" on the home page, in EN, FR, ES, ZH.
# The steps themselves (title, sentence) are in build_home.py. The scenes are illustrations, hidden from screen readers.

FLOW = {
'en': dict(
 order='Your project', pay=('Hong Kong company', 'Plan chosen', 'Your contact details', 'Payment by card'), paid='Payment received',
 file='Your client area', docs=('Company name and activity', 'Photo of your passport', 'Selfie with your passport', 'Proof of address'), ready='File sent',
 desk=('Documents checked', 'Filed with the registry', '3 to 5 days'),
 online='Online', person='Your dedicated contact', hello='Hello! I am looking after your file.', ask='Hello, where does it stand?',
 answer='It is filed with the registry. I will message you as soon as it is approved.', chips=('⏱ 3 to 5 days', '💬 WhatsApp'),
 done=('Certificate and articles', 'Business registration', 'Accounting online')),
'fr': dict(
 order='Votre projet', pay=('Société à Hong Kong', 'Formule choisie', 'Vos coordonnées', 'Paiement par carte'), paid='Paiement reçu',
 file='Votre espace client', docs=('Nom et activité de la société', 'Photo de votre passeport', 'Selfie avec le passeport', 'Justificatif de domicile'), ready='Dossier envoyé',
 desk=('Documents vérifiés', 'Dossier déposé au registre', '3 à 5 jours'),
 online='En ligne', person='Votre interlocuteur dédié', hello='Bonjour\xa0! Je m’occupe de votre dossier.', ask='Bonjour, où en est-il\xa0?',
 answer='Il est déposé au registre. Je vous écris dès qu’il est validé.', chips=('⏱ 3 à 5 jours', '💬 WhatsApp'),
 done=('Certificat et statuts', 'Enregistrement commercial', 'Comptabilité en ligne')),
'es': dict(
 order='Su proyecto', pay=('Empresa en Hong Kong', 'Plan elegido', 'Sus datos', 'Pago con tarjeta'), paid='Pago recibido',
 file='Su área de cliente', docs=('Nombre y actividad', 'Foto de su pasaporte', 'Selfi con el pasaporte', 'Justificante de domicilio'), ready='Expediente enviado',
 desk=('Documentos revisados', 'Presentado en el registro', 'De 3 a 5 días'),
 online='En línea', person='Su contacto dedicado', hello='¡Hola! Me ocupo de su expediente.', ask='Hola, ¿cómo va?',
 answer='Está presentado en el registro. Le escribo en cuanto lo aprueben.', chips=('⏱ 3 a 5 días', '💬 WhatsApp'),
 done=('Certificado y estatutos', 'Registro mercantil', 'Contabilidad en línea')),
'zh': dict(
 order='您的项目', pay=('香港公司', '已选择方案', '您的联系方式', '银行卡付款'), paid='已收到付款',
 file='您的客户中心', docs=('公司名称和业务范围', '护照照片', '手持护照自拍', '地址证明'), ready='材料已提交',
 desk=('文件已审核', '已提交注册处', '3 至 5 天'),
 online='在线', person='您的专属顾问', hello='您好！您的项目由我负责。', ask='您好，现在进展如何？',
 answer='已提交注册处，获批后我会马上通知您。', chips=('⏱ 3 至 5 天', '💬 WhatsApp'),
 done=('注册证明书和章程', '商业登记证', '账务在线查看')),
}
