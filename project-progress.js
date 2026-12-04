(() => {
  const key = 'luminos-project-v1';
  const routes = ['start', 'start#email', 'start#choice', 'formation', 'formation#plans', 'renewal'];
  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && routes.includes(saved.route) && saved.activity && Date.now() - saved.updated < 30 * 86400000) return saved;
    } catch {}
    return null;
  }
  function save(draft, route) {
    if (!draft.activity || !routes.includes(route)) return;
    try { localStorage.setItem(key, JSON.stringify({...draft,route,updated:Date.now()})); } catch {}
  }
  window.luminosProgress = {read, save, clear(email) {
    try {
      for (const storage of [localStorage,sessionStorage]) {
        const saved = JSON.parse(storage.getItem(key));
        if (email && saved?.email?.toLowerCase() === email.toLowerCase()) storage.removeItem(key);
      }
    } catch {}
  }};
  const bar = document.getElementById('resume-project');
  if (!bar) return;
  function render() {
    let saved = read();
    if (!saved) {
      try {
        const previous = JSON.parse(sessionStorage.getItem(key));
        if (previous?.activity) {
          save(previous, previous.plan ? 'formation#plans' : previous.email ? 'start#choice' : 'start#email');
          saved = read();
        }
      } catch {}
    }
    bar.hidden = !saved || saved.dismissed === true;
    if (!bar.hidden) bar.querySelector('a').href = '/' + saved.route;
  }
  bar.querySelector('button').onclick = () => {
    const saved = read();
    if (saved) try { localStorage.setItem(key, JSON.stringify({...saved,dismissed:true})); } catch {}
    bar.hidden = true;
  };
  window.addEventListener('pageshow',render);
  window.addEventListener('storage',render);
  render();
})();
