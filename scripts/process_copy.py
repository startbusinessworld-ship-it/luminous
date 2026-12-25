# Small texts inside the five animated scenes of "How it works" on the home page, in EN, FR, ES, ZH.
# The steps themselves (title, sentence) are in build_home.py. The scenes are illustrations, hidden from screen readers,
# except the chat: it starts by itself, then the visitor picks a question and the answer is typed (home-steps.js).

FLOW = {
'en': dict(
 all='The five steps', prev='Previous step', next='Next step', order='Your project', pay=('Hong Kong company', 'Plan chosen', 'Your contact details', 'Payment by card'), paid='Payment received',
 file='Your client area', docs=('Company name and activity', 'Photo of your passport', 'Selfie with your passport', 'Proof of address'), ready='File sent',
 desk=('Documents checked', 'Filed with the registry', '3 to 5 days'),
 online='Online · Example', person='Your dedicated contact', hello='Hello! I am looking after your file.',
 ask='Ask a question', wa='Write to us on WhatsApp', chat=(
  ('Where does my file stand?', 'It is filed with the registry. Each step also shows in your client area.'),
  ('How long does it take?', 'Allow 3 to 5 days once we have all your documents.'),
  ('Is anything missing?', 'No, everything is complete. There is nothing left for you to do.'),
  ('Where do I get my documents?', 'In your client area, as soon as they are ready. I will let you know here.'),
 ),
 done=('Certificate and articles', 'Business registration', 'Accounting online')),
'fr': dict(
 all='Les cinq étapes', prev='Étape précédente', next='Étape suivante', order='Votre projet', pay=('Société à Hong Kong', 'Formule choisie', 'Vos coordonnées', 'Paiement par carte'), paid='Paiement reçu',
 file='Votre espace client', docs=('Nom et activité de la société', 'Photo de votre passeport', 'Selfie avec le passeport', 'Justificatif de domicile'), ready='Dossier envoyé',
 desk=('Documents vérifiés', 'Dossier déposé au registre', '3 à 5 jours'),
 online='En ligne · Exemple', person='Votre interlocuteur dédié', hello='Bonjour\xa0! Je m’occupe de votre dossier.',
 ask='Posez une question', wa='Nous écrire sur WhatsApp', chat=(
  ('Où en est mon dossier\xa0?', 'Il est déposé au registre. Chaque étape s’affiche aussi dans votre espace client.'),
  ('Combien de temps ça prend\xa0?', 'Comptez 3 à 5 jours une fois tous vos documents reçus.'),
  ('Il manque quelque chose\xa0?', 'Non, tout est complet. Vous n’avez plus rien à faire.'),
  ('Où récupérer mes documents\xa0?', 'Dans votre espace client, dès qu’ils sont prêts. Je vous préviens ici.'),
 ),
 done=('Certificat et statuts', 'Enregistrement commercial', 'Comptabilité en ligne')),
'es': dict(
 all='Los cinco pasos', prev='Paso anterior', next='Paso siguiente', order='Su proyecto', pay=('Empresa en Hong Kong', 'Plan elegido', 'Sus datos', 'Pago con tarjeta'), paid='Pago recibido',
 file='Su área de cliente', docs=('Nombre y actividad', 'Foto de su pasaporte', 'Selfi con el pasaporte', 'Justificante de domicilio'), ready='Expediente enviado',
 desk=('Documentos revisados', 'Presentado en el registro', 'De 3 a 5 días'),
 online='En línea · Ejemplo', person='Su contacto dedicado', hello='¡Hola! Me ocupo de su expediente.',
 ask='Haga una pregunta', wa='Escribirnos por WhatsApp', chat=(
  ('¿Cómo va mi expediente?', 'Está presentado en el registro. Cada etapa aparece también en su área de cliente.'),
  ('¿Cuánto tarda?', 'Cuente de 3 a 5 días desde que tenemos todos sus documentos.'),
  ('¿Falta algo?', 'No, todo está completo. Ya no tiene que hacer nada.'),
  ('¿Dónde recojo mis documentos?', 'En su área de cliente, en cuanto estén listos. Le aviso por aquí.'),
 ),
 done=('Certificado y estatutos', 'Registro mercantil', 'Contabilidad en línea')),
'zh': dict(
 all='五个步骤', prev='上一步', next='下一步', order='您的项目', pay=('香港公司', '已选择方案', '您的联系方式', '银行卡付款'), paid='已收到付款',
 file='您的客户中心', docs=('公司名称和业务范围', '护照照片', '手持护照自拍', '地址证明'), ready='材料已提交',
 desk=('文件已审核', '已提交注册处', '3 至 5 天'),
 online='在线 · 示例', person='您的专属顾问', hello='您好！您的项目由我负责。',
 ask='请选择一个问题', wa='通过 WhatsApp 联系我们', chat=(
  ('我的材料进展如何？', '已提交注册处。每一步也会显示在您的客户中心。'),
  ('需要多长时间？', '收齐全部文件后，预计 3 至 5 天。'),
  ('还缺什么吗？', '不缺，材料已齐全，您无需再做什么。'),
  ('在哪里领取文件？', '准备好后会放在您的客户中心，我会在这里通知您。'),
 ),
 done=('注册证明书和章程', '商业登记证', '账务在线查看')),
}
