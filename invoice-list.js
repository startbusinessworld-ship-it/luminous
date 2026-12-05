async function loadPaymentInvoices(container, url, token, lang) {
  const copy = {
    en:['Download invoice','No invoices available yet.','Invoices are temporarily unavailable.'],
    fr:['Télécharger la facture','Aucune facture disponible pour le moment.','Factures temporairement indisponibles.'],
    es:['Descargar factura','Todavía no hay facturas disponibles.','Facturas temporalmente no disponibles.'],
    zh:['下载发票','暂无可下载的发票。','暂时无法加载发票。']
  };
  const [download, empty, failed] = copy[lang] || copy.en;
  container.setAttribute('aria-live','polite');
  try {
    const result = await fetch(url,{headers:token?{Authorization:'Bearer '+token}:{},cache:'no-store'});
    if (!result.ok) throw Error();
    const {invoices} = await result.json();
    container.replaceChildren();
    if (!invoices.length) container.textContent = empty;
    for (const invoice of invoices) {
      const link = document.createElement('a');
      link.href = invoice.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.style.cssText = 'display:block;color:inherit;text-decoration:underline;padding:8px 0';
      link.textContent = download+' '+invoice.number+' · '+new Date(invoice.date*1000).toLocaleDateString(lang);
      container.append(link);
    }
  } catch { container.textContent = failed; }
}
