// E-mail field over the opening film: the address goes to /api/project-lead (lib/newsletter.js). The words are in the page.
for (const form of document.querySelectorAll('[data-newsletter]')) {
  const input = form.elements.email, button = form.querySelector('button'), note = form.querySelector('[role=status]'), {done, wrong, failed, soon} = form.dataset;
  const rest = note.innerHTML;
  const say = (text, error) => { note.textContent = text; note.classList.toggle('is-error', !!error); input.toggleAttribute('aria-invalid', !!error); };
  input.addEventListener('input', () => { if (note.classList.contains('is-error')) { note.innerHTML = rest; note.classList.remove('is-error'); input.removeAttribute('aria-invalid'); } });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say(wrong, true); input.focus(); return; }
    button.disabled = true;
    let problem = failed;
    try {
      const response = await fetch('/api/project-lead', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({
        kind: 'newsletter', email, website: form.elements.website.value, lang: document.documentElement.lang, page: location.pathname})});
      if (!response.ok) { if ((await response.json().catch(() => ({}))).soon) problem = soon; throw new Error(response.status); }
      say(done);
      form.classList.add('is-done');
    } catch { say(problem, true); }
    button.disabled = false;
  });
}
