// Affiliate amounts shown to partners: the page holds the usual ones, this puts the ones set in /admin.
fetch('/api/affiliate?rates=1').then(r => r.ok ? r.json() : null).then(rates => {
  if (!rates) return;
  for (const el of document.querySelectorAll('[data-rate]')) {
    const value = rates[el.dataset.rate], box = el.closest('p,.ac-card');
    if (value === undefined) continue;
    el.textContent = value + ' USD';
    // The high-volume offer has its own box only when its amount differs.
    box.hidden = !value || el.dataset.rate === 'formation-growth' && value === rates['formation-complete'];
  }
}).catch(() => {});
