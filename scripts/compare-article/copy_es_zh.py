"""Copy of the "Hong Kong or China?" comparison article, ES and ZH."""
ES = dict(
 lang='es', route='/es/articles/empresa-hong-kong-o-china', cat='China y comercio internacional',
 title='¿Hong Kong o China? Qué empresa crear según sus clientes',
 desc='¿Empresa en Hong Kong o en China continental? Compare clientes, impuestos, IVA, facturas, constitución y obligaciones, con ejemplos y un test de 5 preguntas.',
 lead='Si sus clientes están fuera de China continental, la empresa en Hong Kong suele ser la mejor opción. Si vende, produce o contrata en China continental, necesita una empresa china. Así puede estar seguro.',
 kicker='LUMINOS · COMPARACIÓN COMPLETA', byline='Por Luminos · <time datetime="2026-12-22">22 de diciembre de 2026</time> · 12 minutos de lectura, con vídeo', read='Leer la comparación completa',
 vtitle='¿Hong Kong o China? Qué empresa le conviene', vcap='La respuesta corta en vídeo. La comparación completa está debajo.', toc='En esta guía', bc=('Guías', '/es/blog'),
 inv=('¿Todo listo para crear su empresa en Hong Kong?', 'Díganos el nombre de la empresa y su actividad. Luminos prepara los documentos y usted firma en línea.', 'Crear mi empresa'),
 ai='Ilustración editorial generada con IA.', real='Foto: Luminos.',
 names=('Hong Kong', 'China continental'), crit='Qué comparar',
 faq_h='Preguntas frecuentes', rel_h='Siga leyendo', src_h='Fuentes oficiales y referencias', chk='Datos comprobados el 22 de diciembre de 2026. Esta guía ofrece información general y no sustituye el asesoramiento fiscal para su caso.',
 s=[
 ('respuesta', 'La respuesta corta',
  '''<p>Hong Kong y China continental forman parte del mismo país, pero tienen dos sistemas separados para las empresas: leyes, impuestos, monedas y bancos distintos. Una empresa de Hong Kong <strong>no es</strong> una empresa china, y una no sustituye a la otra.</p>
<div class="cmpa-pick"><div><b>🇭🇰 Elija Hong Kong si</b><ul><li>sus clientes están fuera de China continental</li><li>quiere gestionarlo todo desde casa</li><li>factura en dólares, euros, libras o yuanes</li><li>es freelance, consultor, agencia, vendedor en línea, empresa de software o comerciante</li></ul><a href="{hk}">Ver la empresa en Hong Kong</a></div><div><b>🇨🇳 Elija China si</b><ul><li>sus clientes están en China continental</li><li>abre allí una tienda, un restaurante, una oficina o una fábrica</li><li>sus clientes piden una factura china (fapiao)</li><li>contrata un equipo local</li></ul><a href="{cn}">Ver la empresa en China</a></div></div>
<p>¿Se reconoce en las dos columnas? Quizá necesite las dos empresas. <a href="#las-dos">Más abajo explicamos ese caso</a>.</p>'''),
 ('clientes', 'La primera pregunta: ¿dónde están sus clientes?',
  '''<p>Mucha gente empieza por los impuestos o por el país de su proveedor. El mejor punto de partida es su cliente, porque de él dependen la factura, la moneda y la empresa que necesita.</p>
<p>Un ejemplo habitual: compra lámparas a una fábrica de Shenzhen y las vende en España y México. Su proveedor es chino, pero sus clientes no. Una empresa de Hong Kong puede comprar a la fábrica y vender a sus clientes. Comprar en China no le obliga a crear una empresa china.</p>
<p>Imagine ahora que quiere vender esas lámparas a tiendas de Shanghái. Pagan en yuanes y piden una factura china oficial. Una empresa de Hong Kong no puede emitir esa factura. Necesita una empresa registrada en China continental.</p>'''),
 ('tabla', 'Hong Kong y China comparados punto por punto', None),
 ('para-quien-hong-kong', '¿Para quién es una empresa de Hong Kong?',
  '''<p>Una empresa de Hong Kong no es solo para quien compra a fábricas chinas y vende por internet. Encaja con casi cualquier actividad que tenga clientes internacionales:</p>
<ul><li><strong>Freelances:</strong> programadores, diseñadores, traductores, editores de vídeo, especialistas en marketing. Firma y factura como empresa, no a título personal.</li><li><strong>Consultores y coaches:</strong> trabaja con empresas de varios países y cobra en varias divisas.</li><li><strong>Agencias:</strong> web, publicidad, selección de personal, eventos. Una sola empresa firma con los clientes y paga a los freelances.</li><li><strong>Software y aplicaciones:</strong> suscripciones vendidas en todo el mundo.</li><li><strong>Creadores y formadores:</strong> cursos, patrocinios, productos digitales.</li><li><strong>Tiendas en línea:</strong> Shopify, Amazon, TikTok Shop, con existencias en China, Europa u otro lugar.</li><li><strong>Comercio internacional:</strong> compra en un país y entrega en otro.</li><li><strong>Holdings:</strong> una empresa que posee sus participaciones en otras empresas.</li></ul>{fig:freelance}
<h3>¿Y un negocio físico?</h3><p>También es posible. Puede abrir una tienda o un restaurante en el propio Hong Kong con una empresa local y las licencias de la actividad. También puede tener un gimnasio en Madrid o un restaurante en Bogotá y usar una empresa de Hong Kong para otra parte del negocio: comprar equipos, ser titular de una marca o vender en línea en el extranjero. El gimnasio o el restaurante debe seguir registrado y tributar en el país donde funciona.</p>'''),
 ('para-quien-china', '¿Para quién es una empresa en China continental?',
  '''<p>Una empresa china tiene sentido cuando la actividad ocurre de verdad en China continental:</p>
<ul><li>vende a tiendas, empresas o consumidores chinos y cobra en yuanes;</li><li>abre una tienda, una cafetería, una sala de exposición o un almacén;</li><li>fabrica, ensambla o controla la calidad con su propio equipo;</li><li>contrata empleados con contrato chino y seguridad social;</li><li>necesita una licencia reservada a empresas chinas.</li></ul>{fig:shop}
<p>En la mayoría de los sectores, un extranjero puede poseer el 100 % de una empresa china. Se llama WFOE, por «wholly foreign-owned enterprise». China mantiene una «lista negativa» de sectores cerrados o limitados a los extranjeros, así que el primer paso siempre es comprobar su actividad exacta.</p>{CTA2}'''),
 ('impuestos', 'Impuestos: ¿cuánto se paga de verdad?',
  '''<h3>En Hong Kong</h3><p>Hong Kong grava los beneficios que proceden de Hong Kong. La empresa paga el 8,25 % sobre sus primeros 2 millones de HKD de beneficios y el 16,5 % a partir de ahí. No hay IVA, y no se retiene nada cuando la empresa le paga un dividendo.</p>
<p>Los beneficios que proceden de fuera pueden ser <strong>offshore, es decir, con un 0 % de impuesto sobre beneficios en Hong Kong</strong>. No es automático. Su empresa debe cumplir las condiciones, presentar su declaración y poder demostrar dónde se hacen el trabajo, las compras y las ventas. En los servicios, la administración mira sobre todo dónde se prestan. Guarde contratos, correos, facturas y comprobantes de viaje.</p>
<h3>En China continental</h3><p>El impuesto normal sobre los beneficios es del 25 %. Las pequeñas empresas que cumplen los requisitos pagan un tipo efectivo del 5 % hasta finales de 2027: hasta 3 millones de yuanes de beneficio imponible al año, 300 empleados como máximo y hasta 50 millones de yuanes en activos. El IVA se suma a las ventas: 13 % en la mayoría de los productos, 9 % en algunos sectores como transporte y construcción, 6 % en la mayoría de los servicios. Las empresas muy pequeñas pueden usar un tipo de IVA simplificado, normalmente del 3 %, reducido al 1 % hasta finales de 2027 en la mayoría de las ventas.</p><p>Cuando una empresa china envía sus beneficios a un propietario extranjero, China suele retener otro 10 %.</p>
<h3>El mismo beneficio, cuatro resultados</h3><p>Imagine una empresa con un beneficio equivalente a 1.000.000 HKD, pagado por completo a su propietario extranjero. Es un ejemplo simplificado, sin contar el impuesto de su país:</p>{TAX}
<p>Dos conclusiones. Una empresa china pequeña no siempre paga muchos impuestos. Y el «0 % en Hong Kong» solo existe si se cumplen las condiciones offshore.</p><aside class="reel-note"><h3>No olvide su propio país</h3><p>El país donde vive también puede gravar su salario, sus dividendos y, a veces, la propia empresa si la dirige desde allí. Pregunte a un asesor local antes de empezar. La respuesta depende de su lugar de residencia.</p></aside>'''),
 ('constitucion', 'La constitución: los pasos en cada lado',
  '''<h3>🇭🇰 En Hong Kong</h3><ol><li>Elija un nombre y describa su actividad.</li><li>Envíe su pasaporte y un comprobante de domicilio.</li><li>Firme los documentos en línea.</li><li>Reciba el certificado de constitución y el certificado de registro comercial.</li><li>Solicite una cuenta de empresa. El banco o la entidad de pago toma su propia decisión.</li></ol><p>Hace falta al menos un director y un accionista. Puede ser la misma persona, de cualquier nacionalidad y residente en cualquier país. La empresa también necesita un domicilio y un secretario en Hong Kong: <a href="{hk}">Luminos aporta ambos</a>. No hay capital mínimo y no tiene que viajar.</p>{fig:kit}
<h3>🇨🇳 En China continental</h3><ol><li>Elija la ciudad y compruebe que su actividad está abierta a extranjeros.</li><li>Reserve un nombre chino y busque un domicilio que acepte la administración.</li><li>Prepare los documentos del propietario, certificados y traducidos cuando haga falta.</li><li>Solicite la licencia comercial (business licence).</li><li>Encargue los sellos oficiales de la empresa.</li><li>Abra las cuentas bancarias y haga el registro fiscal para poder emitir fapiao.</li></ol><p>En general no hay capital mínimo, pero la cantidad declarada debe aportarse en un plazo de cinco años. Elija una cifra realista. El plazo de constitución depende de la ciudad, la actividad y los documentos: pida un calendario para su caso.</p>{fig:tax}'''),
 ('dinero', 'Cobrar y mover su dinero',
  '''<p>En Hong Kong el dinero circula con libertad. Una misma cuenta puede tener a menudo dólares, euros, libras, dólares de Hong Kong y yuanes. Puede pagar a un proveedor en China, a un freelance en Portugal y a usted mismo sin pedir una autorización de cambio. El banco revisa igualmente su actividad y puede pedir una factura o un contrato.</p>
<p>China continental controla las entradas y salidas de dinero. Una empresa china cobra y paga sobre todo en yuanes dentro del país. Para enviar dinero al extranjero necesita un motivo y los documentos adecuados: un contrato, una factura, un justificante fiscal. Para pagar beneficios a un propietario extranjero, primero cierra sus cuentas y paga sus impuestos. Es un trámite habitual, pero hay que preverlo.</p>'''),
 ('cada-ano', 'Qué hay que hacer cada año',
  '''<div class="cmpa-pick"><div><b>🇭🇰 Hong Kong</b><ul><li>llevar las cuentas y auditarlas</li><li>presentar la declaración de impuestos, también si solicita el régimen offshore</li><li>presentar la declaración anual en el registro mercantil</li><li>renovar el registro comercial, el domicilio y el secretario</li></ul></div><div><b>🇨🇳 China continental</b><ul><li>declarar el IVA y otros impuestos cada mes o cada trimestre</li><li>pagar la seguridad social si tiene empleados</li><li>liquidar el impuesto anual antes del 31 de mayo</li><li>presentar el informe anual antes del 30 de junio</li></ul></div></div>
<p>Hong Kong es más ligero: unas pocas fechas al año. En China hace falta un contable todos los meses, aunque se venda poco. Inclúyalo en su presupuesto desde el primer día.</p>'''),
 ('las-dos', '¿Necesita las dos empresas?',
  '''<p>Muchos proyectos empiezan por Hong Kong porque es más sencillo. Cuando las ventas en China van en serio, la empresa de Hong Kong crea y posee la empresa china:</p>{ORG}
<ul><li>La empresa de Hong Kong conserva los clientes internacionales, la marca y las divisas.</li><li>La empresa china contrata al equipo local, vende en yuanes y emite las fapiao.</li><li>Los nuevos socios pueden entrar en Hong Kong, sin cambiar el propietario de la empresa china.</li><li>El impuesto chino sobre los dividendos puede bajar del 10 % al 5 % si el propietario es una empresa de Hong Kong, pero con condiciones estrictas: posee al menos el 25 %, es residente fiscal en Hong Kong y es la beneficiaria real de los dividendos. Una simple empresa buzón no cumple.</li></ul>{fig:factory}
<p>No abra las dos el primer día «por si acaso». Dos empresas son dos contabilidades. Añada la segunda cuando tenga un motivo real.</p>'''),
 ('perfiles', 'Cinco perfiles concretos',
  '''<div class="cmpa-cases"><div><b>Sofía, diseñadora freelance en Lisboa</b><p>Sus clientes están en Londres, Dubái y Nueva York. No tiene clientes en China.</p><span>🇭🇰 Hong Kong</span></div><div><b>Karim, tienda en línea</b><p>Compra en Yiwu y vende con Shopify en Europa y el Golfo.</p><span>🇭🇰 Hong Kong</span></div><div><b>Emma y Lucas, agencia de marketing</b><p>Dos socios en dos países, clientes en todas partes y freelances a los que pagar.</p><span>🇭🇰 Hong Kong</span></div><div><b>Marco, marca de café</b><p>Quiere abrir dos cafeterías en Cantón, con ocho empleados.</p><span>🇨🇳 China continental</span></div><div><b>Aïcha, cosmética</b><p>Ya vende en África Occidental y ahora quiere una sala de exposición y distribuidores chinos.</p><span>🇭🇰 + 🇨🇳 Las dos, primero Hong Kong</span></div></div><p class="reel-small">Estos perfiles son ejemplos inventados para esta guía.</p>'''),
 ('errores', 'Siete errores que conviene evitar',
  '''<ol><li><strong>Abrir en China porque el proveedor es chino.</strong> Comprar en China no exige una empresa china.</li><li><strong>Vender dentro de China solo con una empresa de Hong Kong.</strong> Sin fapiao, muchos clientes chinos no pueden comprarle.</li><li><strong>Creer que el 0 % es automático.</strong> La empresa debe cumplir las condiciones offshore y demostrarlo.</li><li><strong>Olvidar las normas fiscales de su país.</strong></li><li><strong>Declarar demasiado capital en China.</strong> Tiene cinco años para aportarlo.</li><li><strong>Descuidar la contabilidad porque se vende poco.</strong> En los dos lugares hay que presentar declaraciones cada año.</li><li><strong>Elegir solo por el precio.</strong> Compruebe quién se ocupa del domicilio, del secretario y de las declaraciones después del primer año.</li></ol>'''),
 ('test', 'Decida con cinco preguntas',
  '''<ol class="cmpa-test"><li>¿La mayoría de sus clientes está fuera de China continental? <b>Sí: Hong Kong.</b></li><li>¿Sus clientes piden una fapiao? <b>Sí: China.</b></li><li>¿Tendrá una tienda, una fábrica o empleados en China? <b>Sí: China.</b></li><li>¿Quiere gestionarlo todo en línea desde su país? <b>Sí: Hong Kong.</b></li><li>¿Ha respondido sí en los dos lados? <b>Empiece por Hong Kong y añada China cuando las ventas allí estén listas.</b></li></ol><p>Ya sabe lo suficiente para elegir. El siguiente paso lleva unos minutos: díganos su actividad y dónde están sus clientes.</p>{CTA2}'''),
 ],
 rows=[('Ideal para','Clientes fuera de China continental','Clientes en China continental'),('Actividades típicas','Freelance, consultoría, agencia, software, venta en línea, comercio, holding','Tienda, restaurante, fábrica, distribución, servicios locales'),('Facturas','En cualquier divisa, a clientes en el extranjero','En yuanes, con facturas oficiales (fapiao)'),('Propietario extranjero','100 % posible','100 % posible en la mayoría de los sectores, según la lista negativa'),('Constitución','En línea, sin viajar','Más pasos: domicilio, licencia, sellos, banco, impuestos'),('Capital','Sin mínimo','En general sin mínimo, pero lo declarado se aporta en 5 años'),('Impuesto sobre beneficios','0 % si se cumplen las condiciones offshore. Si no, 8,25 % hasta 2 millones de HKD y 16,5 % después','25 %. Tipo efectivo del 5 % para pequeñas empresas que cumplan los requisitos, hasta finales de 2027'),('IVA','No hay','13 %, 9 % o 6 %. Tipo simplificado para empresas muy pequeñas'),('Dividendos a un propietario extranjero','Sin retención','Normalmente se retiene el 10 %'),('Transferencias','Libres, en varias divisas','Sobre todo en yuanes, con controles hacia el extranjero'),('Cada año','Cuentas, auditoría, declaración, renovación','Declaraciones mensuales o trimestrales, impuesto anual, informe anual')],
 tax_h=('Empresa','Impuesto sobre beneficios','Impuesto sobre el dividendo','Queda para el propietario'), taxrows=[('🇭🇰 Hong Kong, con condiciones offshore','0','0','1.000.000 HKD'),('🇭🇰 Hong Kong, con impuesto local','82.500','0','917.500 HKD'),('🇨🇳 China, tipo para pequeña empresa','50.000','95.000','855.000 HKD'),('🇨🇳 China, tipo normal','250.000','75.000','675.000 HKD')],
 org=('Usted','🇭🇰 Su empresa en Hong Kong','Clientes en el extranjero, marca, divisas','posee el 100 %','🇨🇳 Su empresa en China','Ventas en China, equipo, fapiao'),
 alts=dict(top='Dos carpetas de empresa sobre un escritorio, con las banderas de Hong Kong y China',freelance='Una diseñadora freelance trabaja en casa para clientes extranjeros',shop='Una pequeña tienda atiende a un cliente en una ciudad china',kit='Un miembro del equipo de Luminos con el kit de empresa en la oficina',tax='Oficina de impuestos del distrito de Yuexiu, en Cantón',factory='Un propietario extranjero y un responsable de producción en un taller en China'),
 cta=('Crear en Hong Kong','Crear en China','Preguntar por WhatsApp'), msg='Hola Luminos, he leído su guía Hong Kong o China. Este es mi proyecto:',
 faq=[('¿Una empresa de Hong Kong es una empresa china?','No. Hong Kong tiene su propia ley de sociedades, sus impuestos y su moneda. Para vender y facturar en China continental normalmente necesita una empresa registrada en China continental.'),
 ('¿Puedo comprar a fábricas chinas con una empresa de Hong Kong?','Sí. Su empresa de Hong Kong puede hacer pedidos a proveedores de China continental, pagarles en dólares o yuanes y enviar la mercancía a otro país.'),
 ('¿Un freelance puede abrir una empresa en Hong Kong?','Sí. Una sola persona puede ser el único director y el único accionista, sea cual sea su nacionalidad y su país de residencia. Se siguen aplicando las normas fiscales del país donde vive.'),
 ('¿Tengo que viajar?','No para crear una empresa en Hong Kong con Luminos: firma en línea. En China continental depende de la ciudad, del banco y de sus documentos. Se lo decimos antes de empezar.'),
 ('¿De verdad pago un 0 % de impuestos en Hong Kong?','Solo si sus beneficios proceden de fuera de Hong Kong y su empresa cumple las condiciones offshore. Si no, el tipo es del 8,25 % sobre los primeros 2 millones de HKD de beneficios y del 16,5 % después.'),
 ('¿Puedo empezar en Hong Kong y abrir en China más tarde?','Sí, es un camino habitual. La empresa de Hong Kong puede ser la propietaria de su empresa china cuando esté listo para vender allí.'),
 ('¿Cuál se abre más rápido?','Hong Kong, en la mayoría de los casos, porque hay menos pasos y todo se firma en línea. En China continental el plazo depende de la ciudad, la actividad y los documentos.'),
 ('¿Una empresa en Hong Kong o en China me da un visado?','No, una empresa no da automáticamente derecho a vivir allí. El visado o el permiso de trabajo es una solicitud aparte.')],
 rel=[('/es/guides/crear-empresa-sin-viajar',None),('/es/guides/impuesto-beneficios-offshore',None),('/es/guides/abrir-cuenta-de-empresa',None)],
)
ZH = dict(
 lang='zh', route='/zh/articles/hong-kong-or-china-company', cat='中国内地与贸易',
 title='香港公司还是内地公司？完整对比与选择指南',
 desc='注册香港公司还是中国内地公司？从客户、税务、增值税、发票、注册流程到每年义务逐项对比，附实例和五个问题，帮您做出选择。',
 lead='如果您的客户在中国内地以外，通常选择香港公司。如果您在内地销售、生产或招聘，就需要内地公司。本文帮您确定答案。',
 kicker='LUMINOS · 完整对比', byline='Luminos · <time datetime="2026-12-22">2026年12月22日</time> · 阅读约12分钟，附视频', read='阅读完整对比',
 vtitle='香港公司还是内地公司：哪一种更适合您？', vcap='视频给出简短答案，完整对比见下文。', toc='本指南目录', bc=('指南', '/zh/blog'),
 inv=('准备好注册香港公司了吗？', '告诉我们公司名称和业务内容。Luminos 准备文件，您在线签署。', '成立我的公司'),
 ai='AI 生成的配图。', real='图片：Luminos。',
 names=('香港', '中国内地'), crit='对比项目',
 faq_h='常见问题', rel_h='延伸阅读', src_h='官方来源与参考资料', chk='资料核对日期：2026年12月22日。本指南仅提供一般信息，不构成针对您个人情况的税务意见。',
 s=[
 ('answer', '简短答案',
  '''<p>香港与中国内地同属一个国家，但公司制度彼此独立：法律、税制、货币和银行都不同。香港公司<strong>不是</strong>内地公司，两者不能互相替代。</p>
<div class="cmpa-pick"><div><b>🇭🇰 适合选择香港</b><ul><li>客户在中国内地以外</li><li>希望在家远程管理一切</li><li>用美元、欧元、英镑或人民币开账单</li><li>您是自由职业者、顾问、代理公司、网店卖家、软件公司或贸易商</li></ul><a href="{hk}">了解香港公司</a></div><div><b>🇨🇳 适合选择内地</b><ul><li>客户在中国内地</li><li>在当地开店、开餐厅、设办公室或工厂</li><li>客户要求开具发票</li><li>在当地招聘团队</li></ul><a href="{cn}">了解内地公司</a></div></div>
<p>两边都符合？您可能需要两家公司，<a href="#both">下文会说明这种情况</a>。</p>'''),
 ('customers', '第一个问题：您的客户在哪里？',
  '''<p>很多人先考虑税率，或者供应商所在的国家。更好的起点是客户，因为客户决定了您需要哪种发票、哪种货币和哪种公司。</p>
<p>举个常见的例子：您向深圳的工厂采购灯具，再销往法国和摩洛哥。供应商在内地，客户不在内地。香港公司可以向工厂采购，再卖给您的客户。在内地采购，并不意味着必须注册内地公司。</p>
<p>如果您想把这些灯具卖给上海的商店，对方用人民币付款，并要求开具发票。香港公司无法开具内地发票，这时您需要一家在内地注册的公司。</p>'''),
 ('table', '香港与内地公司逐项对比', None),
 ('hk-for', '哪些人适合香港公司？',
  '''<p>香港公司并不只适合从内地工厂采购再网上销售的人。只要客户在境外，几乎所有业务都适用：</p>
<ul><li><strong>自由职业者：</strong>程序员、设计师、译者、视频剪辑师、营销人员。以公司名义签约和开账单，而不是以个人名义。</li><li><strong>顾问和教练：</strong>服务多个国家的企业，用多种货币收款。</li><li><strong>代理公司：</strong>网站、广告、招聘、活动。由一家公司与客户签约并支付自由职业者。</li><li><strong>软件和应用：</strong>面向全球销售订阅。</li><li><strong>内容创作者和培训师：</strong>课程、品牌合作、数字产品。</li><li><strong>网店：</strong>Shopify、Amazon、TikTok Shop，库存可以在内地、欧洲或其他地方。</li><li><strong>贸易：</strong>在一个国家采购，交付到另一个国家。</li><li><strong>控股公司：</strong>由一家公司持有您在其他公司的股份。</li></ul>{fig:freelance}
<h3>实体生意可以吗？</h3><p>也可以。您可以用香港公司在香港本地开店或开餐厅，前提是取得相应牌照。您也可以在其他国家经营健身房或餐厅，同时用香港公司处理业务的另一部分：采购设备、持有品牌，或向境外网上销售。健身房或餐厅本身仍须在经营所在国登记和纳税。</p>'''),
 ('cn-for', '哪些人适合内地公司？',
  '''<p>当业务真正发生在中国内地时，内地公司才有意义：</p>
<ul><li>向内地商店、企业或消费者销售，并收取人民币；</li><li>开设门店、咖啡馆、展厅或仓库；</li><li>用自己的团队生产、组装或检验质量；</li><li>按内地劳动合同雇用员工并缴纳社保；</li><li>需要只有内地公司才能持有的许可证。</li></ul>{fig:shop}
<p>在大多数行业，外国人可以持有内地公司100%的股份，这类公司称为外商独资企业（WFOE）。国家设有外商投资准入负面清单，列明禁止或限制外资进入的行业。因此，第一步始终是核实您的具体业务。</p>{CTA2}'''),
 ('tax', '税务：实际要交多少？',
  '''<h3>香港</h3><p>香港对来源于香港的利润征税。公司首200万港元利润的税率为8.25%，其后为16.5%。香港没有增值税，公司向您派发股息时也不预扣税款。</p>
<p>来源于香港以外的利润可以属于<strong>离岸利润，在香港的利得税为0%</strong>。这不是自动适用的。公司必须符合条件、提交报税表，并能证明工作、采购和销售在哪里进行。对于服务业，税务局主要看服务在哪里提供。请保留合同、邮件、账单和出行记录。</p>
<h3>中国内地</h3><p>企业所得税的标准税率为25%。符合条件的小型微利企业实际税负为5%，政策执行至2027年底：年应纳税所得额不超过300万元、从业人数不超过300人、资产总额不超过5000万元。销售另计增值税：多数货物13%，交通运输、建筑等行业9%，多数服务6%。小规模纳税人适用简易征收，征收率通常为3%，多数销售在2027年底前减按1%征收。</p><p>内地公司向境外股东分配利润时，一般还需预扣10%的所得税。</p>
<h3>同样的利润，四种结果</h3><p>假设一家公司的利润相当于100万港元，并全部分配给境外股东。以下为简化示例，未计算您所在国家的税款：</p>{TAX}
<p>可以看出两点：小型内地公司的税负不一定高；而“香港0%”只有在符合离岸条件时才成立。</p><aside class="reel-note"><h3>别忘了您所在的国家</h3><p>您居住的国家也可能对您的工资、股息征税；如果您在当地管理公司，有时还会对公司本身征税。开始之前，请先咨询当地会计师。答案取决于您的居住地。</p></aside>'''),
 ('setup', '注册流程：两地的步骤',
  '''<h3>🇭🇰 香港</h3><ol><li>选定公司名称，说明业务内容。</li><li>提交护照和住址证明。</li><li>在线签署文件。</li><li>领取公司注册证明书和商业登记证。</li><li>申请商业账户，由银行或支付机构自行审批。</li></ol><p>至少需要一名董事和一名股东，可以是同一个人，不限国籍和居住地。公司还需要香港注册地址和公司秘书，<a href="{hk}">Luminos 可同时提供</a>。没有最低资本要求，您也无需前往香港。</p>{fig:kit}
<h3>🇨🇳 中国内地</h3><ol><li>选择城市，确认业务对外资开放。</li><li>核准中文名称，准备符合要求的注册地址。</li><li>准备股东文件，按要求认证和翻译。</li><li>向市场监督管理部门申请营业执照。</li><li>刻制公司印章。</li><li>开立银行账户并办理税务登记，以便开具发票。</li></ol><p>一般没有最低注册资本，但认缴的金额须在五年内缴足，请填写合理的数字。办理时间取决于城市、业务和文件，请按您的情况索取时间表。</p>{fig:tax}'''),
 ('money', '收款与资金流动',
  '''<p>在香港，资金可以自由流动。同一个账户通常可以持有美元、欧元、英镑、港元和人民币。您可以向内地供应商、葡萄牙的自由职业者以及您自己付款，无需申请外汇许可。银行仍会审查您的业务，并可能要求提供账单或合同。</p>
<p>中国内地对资金进出实行管理。内地公司主要在境内以人民币收付款。向境外汇款需要合理理由和相应文件，例如合同、发票和税务凭证。向境外股东分配利润之前，公司须先完成年度结算并缴税。这属于常规手续，但需要提前安排。</p>'''),
 ('yearly', '每年要做什么？',
  '''<div class="cmpa-pick"><div><b>🇭🇰 香港</b><ul><li>记账并完成审计</li><li>提交利得税报税表，申请离岸也要提交</li><li>向公司注册处提交周年申报表</li><li>续期商业登记、注册地址和公司秘书</li></ul></div><div><b>🇨🇳 中国内地</b><ul><li>每月或每季度申报增值税等税项</li><li>有员工时缴纳社保</li><li>5月31日前完成企业所得税汇算清缴</li><li>6月30日前提交年度报告</li></ul></div></div>
<p>香港较为简单，一年只有几个期限。内地即使销售额不高，每月也需要会计处理。请从第一天起就把这笔费用列入预算。</p>'''),
 ('both', '需要同时拥有两家公司吗？',
  '''<p>许多项目从香港开始，因为流程更简单。当内地销售成形后，由香港公司设立并持有内地公司：</p>{ORG}
<ul><li>香港公司保留境外客户、品牌和外币。</li><li>内地公司雇用当地团队，以人民币销售并开具发票。</li><li>新合伙人可以在香港公司层面加入，无需变更内地公司的股东。</li><li>股东为香港公司时，内地股息税率可由10%降至5%，但条件严格：持股至少25%、属于香港税务居民，并且是股息的实际受益所有人。没有实际业务的空壳公司不符合条件。</li></ul>{fig:factory}
<p>不必在第一天就“以防万一”同时开两家公司。两家公司意味着两套账目。有实际需要时，再增加第二家。</p>'''),
 ('cases', '五个具体例子',
  '''<div class="cmpa-cases"><div><b>Sofia，里斯本的自由设计师</b><p>客户在伦敦、迪拜和纽约，在内地没有客户。</p><span>🇭🇰 香港</span></div><div><b>Karim，网店卖家</b><p>在义乌采购，通过 Shopify 销往欧洲和海湾地区。</p><span>🇭🇰 香港</span></div><div><b>Emma 和 Lucas，营销代理公司</b><p>两位合伙人身处两个国家，客户遍布各地，还要支付自由职业者。</p><span>🇭🇰 香港</span></div><div><b>Marco，咖啡品牌</b><p>计划在广州开两家咖啡馆，雇用八名员工。</p><span>🇨🇳 中国内地</span></div><div><b>Aïcha，化妆品</b><p>已在西非销售，现在希望在内地开设展厅并发展零售商。</p><span>🇭🇰 + 🇨🇳 两者都要，先开香港</span></div></div><p class="reel-small">以上人物均为本指南虚构的示例。</p>'''),
 ('mistakes', '七个常见错误',
  '''<ol><li><strong>因为供应商在内地就注册内地公司。</strong>在内地采购并不需要内地公司。</li><li><strong>只用香港公司在内地销售。</strong>没有发票，许多内地客户无法向您采购。</li><li><strong>以为0%税率自动适用。</strong>公司必须符合离岸条件，并能提供证明。</li><li><strong>忽略居住国的税务规定。</strong></li><li><strong>在内地认缴过高的注册资本。</strong>这笔资金须在五年内缴足。</li><li><strong>因为销售额小就不做账。</strong>两地每年都有申报要求。</li><li><strong>只看价格。</strong>请确认第一年之后由谁负责注册地址、公司秘书和各项申报。</li></ol>'''),
 ('test', '五个问题帮您决定',
  '''<ol class="cmpa-test"><li>您的大部分客户在中国内地以外吗？<b>是：选择香港。</b></li><li>您的客户要求开具发票吗？<b>是：选择内地。</b></li><li>您会在内地开店、设厂或雇用员工吗？<b>是：选择内地。</b></li><li>您想在自己的国家在线管理一切吗？<b>是：选择香港。</b></li><li>两边都回答了“是”？<b>先开香港公司，等内地销售准备好后再增加内地公司。</b></li></ol><p>现在您已掌握足够的信息来做决定。下一步只需几分钟：告诉我们您的业务以及客户在哪里。</p>{CTA2}'''),
 ],
 rows=[('最适合','客户在中国内地以外','客户在中国内地'),('常见业务','自由职业、咨询、代理、软件、网上销售、贸易、控股','门店、餐厅、工厂、分销、本地服务'),('账单与发票','任何货币，向境外客户开具','人民币，并开具发票'),('外国股东','可持股100%','多数行业可持股100%，须查负面清单'),('注册','在线办理，无需出行','步骤较多：地址、执照、印章、银行、税务'),('资本','无最低要求','一般无最低要求，但认缴金额须在5年内缴足'),('利润税','符合离岸条件为0%。否则首200万港元8.25%，其后16.5%','25%。符合条件的小型微利企业实际税负5%，至2027年底'),('增值税','无','13%、9%或6%。小规模纳税人适用简易征收率'),('向境外股东派息','不预扣税','一般预扣10%'),('资金转账','自由，多种货币','以人民币为主，向境外汇款须审核'),('每年事项','账目、审计、报税、续期','按月或按季申报、年度汇算清缴、年度报告')],
 tax_h=('公司','利润税','股息税','股东所得'), taxrows=[('🇭🇰 香港，符合离岸条件','0','0','1,000,000 港元'),('🇭🇰 香港，在当地纳税','82,500','0','917,500 港元'),('🇨🇳 内地，小型微利企业','50,000','95,000','855,000 港元'),('🇨🇳 内地，标准税率','250,000','75,000','675,000 港元')],
 org=('您','🇭🇰 您的香港公司','境外客户、品牌、外币','持股 100%','🇨🇳 您的内地公司','内地销售、团队、发票'),
 alts=dict(top='书桌上的两份公司文件夹，以及香港区旗和中国国旗',freelance='自由设计师在家为境外客户工作',shop='内地城市的一家小店为顾客服务',kit='Luminos 团队成员在办公室展示公司套装',tax='广州市越秀区办税服务厅',factory='外国企业主与生产主管在内地车间交流'),
 cta=('注册香港公司','注册内地公司','通过 WhatsApp 咨询'), msg='您好 Luminos，我读了香港还是内地公司的指南。我的项目是：',
 faq=[('香港公司算内地公司吗？','不算。香港有自己的公司法、税制和货币。要在内地销售并开具发票，通常需要在内地注册公司。'),
 ('香港公司可以向内地工厂采购吗？','可以。香港公司可以向内地供应商下单，用美元或人民币付款，并把货物运往其他国家。'),
 ('自由职业者可以开香港公司吗？','可以。一个人可以同时担任唯一董事和唯一股东，不限国籍和居住地。居住国的税务规定仍然适用。'),
 ('我需要亲自前往吗？','通过 Luminos 注册香港公司无需前往，在线签署即可。内地公司则取决于城市、银行和您的文件，我们会在开始前告知您。'),
 ('在香港真的可以0%税吗？','只有当利润来源于香港以外，且公司符合离岸条件时才可以。否则首200万港元利润税率为8.25%，其后为16.5%。'),
 ('可以先开香港公司，以后再开内地公司吗？','可以，这是常见的做法。当您准备好在内地销售时，香港公司可以成为内地公司的股东。'),
 ('哪一种注册更快？','多数情况下是香港，因为步骤较少，而且全部在线签署。内地的办理时间取决于城市、业务和文件。'),
 ('开公司就能拿到签证吗？','不能。拥有公司并不自动获得当地居留权，签证或工作许可需要另行申请。')],
 rel=[('/zh/guides/set-up-a-company-remotely',None),('/zh/guides/hong-kong-tax-on-offshore-profits',None),('/zh/guides/open-a-business-account',None)],
)
