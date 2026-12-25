// The guarantee: its conditions open over the page, so nobody leaves the prices or the payment to read them.
// Without this file the link simply opens the page /guarantee.
(() => {
  const lang = () => (document.documentElement.lang || 'en').slice(0, 2);
  const page = link => document.body.classList.contains('intake')
    ? (['fr', 'es', 'zh'].includes(lang()) ? '/' + lang() : '') + '/guarantee' : link.getAttribute('href');
  const close = {fr: 'Fermer', es: 'Cerrar', zh: '关闭'};
  let box;
  document.addEventListener('click', async event => {
    const link = event.target.closest('a.gar-open');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.button) return;
    const url = page(link);
    event.preventDefault();
    try {
      const response = await fetch(url);
      if (!response.ok) throw Error();
      const main = new DOMParser().parseFromString(await response.text(), 'text/html').querySelector('main.gar-page');
      box?.remove();
      box = document.createElement('dialog');
      box.className = 'gar-d';
      const title = document.createElement('h2');
      title.id = 'gar-title';
      title.textContent = main.querySelector('h1').textContent;
      main.querySelector('h1').replaceWith(title);
      box.setAttribute('aria-labelledby', title.id);
      const x = document.createElement('button');
      x.type = 'button'; x.className = 'gar-x'; x.textContent = '×';
      x.setAttribute('aria-label', close[lang()] || 'Close');
      x.onclick = () => box.close();
      box.onclick = e => { if (e.target === box) box.close(); };
      box.append(x, ...main.childNodes);
      document.body.append(box);
      box.showModal();
    } catch { location.assign(url); }
  });
  // The certificate slides in and the seal is stamped on it, again each time the block comes back on screen.
  const block = document.querySelector('.gb');
  if (!block || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('gb-js');
  const picture = block.querySelector('.gb-pic');
  new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= .3) block.classList.add('in');
    else if (!entry.isIntersecting) block.classList.remove('in');
  }, {threshold: [0, .3]}).observe(picture);
})();
