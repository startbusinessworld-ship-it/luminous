(() => {
  const root = document.querySelector('#archives');
  if (!root) return;
  const controls = root.querySelector('.archive-controls');
  const query = controls.querySelector('input');
  const topic = controls.querySelector('select');
  const status = root.querySelector('[role=status]');
  const more = root.querySelector('.archive-more');
  const fr = document.documentElement.lang === 'fr';
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const items = [...root.querySelectorAll('.archive-item')].map(el => ({
    el, keywords: fold(el.querySelector('small').textContent+' '+el.querySelector('span').textContent+' '+el.pathname.split('/').pop())
  }));
  let limit = 12;
  function render(expand=false) {
    const terms = fold(query.value).split(' ');
    let n=0, first;
    for(const {el,keywords} of items) {
      const matches=(!topic.value || topic.value===el.dataset.topic) && terms.every(t=>keywords.includes(t));
      const visible=matches && ++n<=limit;
      if (visible && el.hidden && !first) first=el;
      el.hidden=!visible;
    }
    status.textContent=n ? (fr ? Math.min(n,limit)+' sur '+n : Math.min(n,limit)+' of '+n)+' article'+(n>1?'s':'')
      : fr ? 'Aucun résultat. Essaie un autre mot ou efface le filtre.' : 'No results. Try another term or clear the filters.';
    more.hidden=n<=limit;
    if(expand && first) first.focus({preventScroll:true});
  }
  function reset(){limit=12;render();}
  controls.hidden=false;
  query.addEventListener('input',reset);
  topic.addEventListener('change',reset);
  controls.querySelector('button').onclick=()=>{query.value='';topic.value='';reset();query.focus();};
  more.onclick=()=>{limit+=12;render(true);};
  render();
})();
