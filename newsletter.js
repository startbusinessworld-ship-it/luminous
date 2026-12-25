// E-mail field over the opening film: the address goes to /api/project-lead (lib/newsletter.js) and the visitor to the form (/start),
// where it is already filled in (intake.js). The form opens even when the address could not be saved. The words are in the page.
for (const form of document.querySelectorAll('[data-newsletter]')) {
  const input = form.elements.email, note = form.querySelector('[role=status]'), {wrong, next} = form.dataset;
  const rest = note.innerHTML;
  const error = on => { note.classList.toggle('is-error', on); input.toggleAttribute('aria-invalid', on); if (on) note.textContent = wrong; else note.innerHTML = rest; };
  input.addEventListener('input', () => { if (note.classList.contains('is-error')) error(false); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { error(true); input.focus(); return; }
    // Not in the link: an address there would end up in the statistics
    try { sessionStorage.setItem('luminos-start-email', email); } catch {}
    // keepalive: the request goes on while the page changes
    fetch('/api/project-lead', {method: 'POST', keepalive: true, headers: {'Content-Type': 'application/json'}, body: JSON.stringify({
      kind: 'newsletter', email, website: form.elements.website.value, lang: document.documentElement.lang, page: location.pathname})}).catch(() => {});
    location.assign(window.luminosChannel?.path(next) || next);
  });
}
