// "News by email" in the client space, under the companies. Nobody is signed up without pressing the button (lib/newsletter.js).
const LuminosNews = (() => {
  const T = {
    en: ['Want Hong Kong and China news by email?', 'Yes, sign me up', 'You can unsubscribe at any time.', 'You’re on the list. We’ll send you our next updates.', 'It did not go through. Please try again.'],
    fr: ['Recevoir les actualités de Hong Kong et de Chine par e-mail ?', 'Oui, m’inscrire', 'Désinscription à tout moment.', 'C’est noté. Vous recevrez nos prochaines actualités.', 'L’envoi n’a pas marché. Réessayez.'],
    es: ['¿Quieres recibir por correo las noticias de Hong Kong y China?', 'Sí, suscribirme', 'Baja en cualquier momento.', 'Listo. Las próximas noticias llegarán a este correo.', 'No se pudo enviar. Inténtalo de nuevo.'],
    zh: ['想通过邮件接收香港和中国内地的资讯吗？', '是的，我要订阅', '可随时退订。', '订阅成功。您将收到我们的最新资讯。', '发送失败，请重试。']
  };
  const KEY = 'luminos-news';
  function mount({box, email, lang}) {
    const known = () => { try { return localStorage.getItem(KEY) === email; } catch { return false; } };
    let state = known() ? 'hidden' : 'ask';
    const draw = () => {
      const [ask, yes, leave, done, failed] = T[lang] || T.en;
      box.hidden = state === 'hidden';
      box.innerHTML = `<div class="acc"><div class="card news-card"><div><h3>${state === 'done' ? done : ask}</h3>${state === 'done' ? '' : `<p class="mu" role="status">${state === 'failed' ? failed : email.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`) + ' · ' + leave}</p>`}</div>${state === 'done' ? '' : `<button type="button"${state === 'busy' ? ' disabled' : ''}>${yes}</button>`}</div></div>`;
    };
    box.addEventListener('click', async event => {
      if (!event.target.closest('button') || state === 'busy') return;
      state = 'busy'; draw();
      try {
        const response = await fetch('/api/project-lead', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({kind: 'newsletter', email, lang, page: '/dashboard'})});
        if (!response.ok) throw new Error(response.status);
        state = 'done';
        try { localStorage.setItem(KEY, email); } catch {}
      } catch { state = 'failed'; }
      draw();
    });
    draw();
    return {setLang(l) { lang = l; draw(); }};
  }
  return {mount};
})();
