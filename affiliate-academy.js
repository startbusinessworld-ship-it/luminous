// Affiliate training page: only for signed-in accounts. Shows the visitor's own referral link
// in the sidebar and in the prompts, and remembers which modules are ticked (this browser only).
(function () {
  const SB = supabase.createClient(
    'https://nyqmhhtxqszlffqwjumw.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im55cW1oaHR4cXN6bGZmcXdqdW13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNjExMjMsImV4cCI6MjA4OTgzNzEyM30.ukSPu2axVpGkJ_op42qdROwjmvo0ml83QStPwixU7ls'
  );
  const $ = id => document.getElementById(id);
  const KEY = 'lum_academy_done';

  function showGate(message) {
    $('ac-gate-msg').textContent = message;
    $('ac-gate-actions').hidden = false;
  }

  function useCode(code) {
    const base = 'https://luminoscorp.com';
    $('ac-link').textContent = base + '/fr/hong-kong?ref=' + code;
    $('ac-link-note').textContent = 'Ajoute ?ref=' + code + ' à n\u2019importe quelle page de luminoscorp.com.';
    document.querySelectorAll('.ref-url').forEach(el => { el.textContent = 'luminoscorp.com' + el.dataset.path + '?ref=' + code; });
    document.querySelectorAll('.ac-mod code, .ac-mod pre').forEach(el => {
      if (el.children.length) return;
      el.textContent = el.textContent.replace(/\[MON LIEN\]/g, base + '/fr/hong-kong?ref=' + code).replace(/TONCODE/g, code);
    });
  }

  function progress() {
    let done = [];
    try { done = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
    const mods = [...document.querySelectorAll('.ac-mod[data-mod]')];
    mods.forEach(mod => {
      const box = mod.querySelector('.ac-done input');
      const on = done.includes(mod.dataset.mod);
      box.checked = on;
      mod.classList.toggle('is-done', on);
      const link = document.querySelector('.ac-toc a[href="#' + mod.id + '"]');
      if (link) link.classList.toggle('done', on);
    });
    const n = mods.filter(m => done.includes(m.dataset.mod)).length;
    $('ac-progress-txt').textContent = n + ' / ' + mods.length + ' modules terminés';
    $('ac-progress-bar').style.width = (100 * n / mods.length) + '%';
  }

  document.addEventListener('change', e => {
    const box = e.target.closest('.ac-done input');
    if (!box) return;
    const id = box.closest('.ac-mod').dataset.mod;
    let done = [];
    try { done = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (x) {}
    done = done.filter(d => d !== id);
    if (box.checked) done.push(id);
    try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (x) {}
    progress();
  });

  document.addEventListener('click', e => {
    const btn = e.target.closest('.ac-copy');
    if (!btn) return;
    const src = btn.dataset.copyTarget ? $(btn.dataset.copyTarget) : btn.parentElement.querySelector('pre');
    navigator.clipboard.writeText(src.textContent).then(() => {
      const old = btn.textContent;
      btn.textContent = 'Copié ✓'; btn.classList.add('ok');
      setTimeout(() => { btn.textContent = old; btn.classList.remove('ok'); }, 1600);
    }).catch(() => {});
  });

  (async function init() {
    let session = null;
    try { session = (await SB.auth.getSession()).data.session; } catch (e) {}
    if (!session) return showGate('Cette formation est réservée aux affiliés Luminos. Connecte-toi ou crée ton compte, puis active ton lien dans la rubrique Affiliate de ton tableau de bord.');
    $('ac-gate').hidden = true;
    $('ac-course').hidden = false;
    progress();
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
    try {
      const r = await fetch('/api/affiliate', {headers: {Authorization: 'Bearer ' + session.access_token}});
      const data = r.ok ? await r.json() : null;
      if (data && data.affiliate && data.affiliate.referral_code) useCode(data.affiliate.referral_code);
      else $('ac-link-note').innerHTML = 'Tu n\u2019as pas encore de lien. <a href="/dashboard" style="color:#FFB8CE">Crée-le dans ton tableau de bord</a>, rubrique Affiliate.';
    } catch (e) {}
  })();
})();
