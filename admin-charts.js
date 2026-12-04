(() => {
  const day=86400000, ns='http://www.w3.org/2000/svg';
  const iso=t=>new Date(t).toISOString().slice(0,10);
  const format=t=>new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(t);
  let customers=null,traffic=null,unit='day';
  function begin(date){
    const d=new Date(date+'T00:00:00Z');
    if(unit==='week')d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
    if(unit==='month')d.setUTCDate(1);
    return d.getTime();
  }
  function jump(t,n){const d=new Date(t);if(unit==='month')d.setUTCMonth(d.getUTCMonth()+n);else d.setUTCDate(d.getUTCDate()+n*(unit==='week'?7:1));return d.getTime()}
  function draw(id, series, since){
    const el=document.getElementById(id);el.replaceChildren();
    if(!series){el.textContent=id==='visit-series'?'Connexion aux statistiques Cloudflare en attente.':'Chargement des paiements…';return}
    const last=begin(iso(Date.now())),count=unit==='day'?14:12;
    const values=Array.from({length:count},(_,i)=>({time:jump(last,i-count+1),n:0}));
    for(const [date,n] of Object.entries(series)){const p=values.find(p=>p.time===begin(date));if(p)p.n+=n}
    const visible=values.filter(p=>!since||iso(jump(p.time,1))>since);
    if(!visible.length){el.textContent='Aucune période disponible.';return}
    const total=visible.reduce((s,p)=>s+p.n,0),max=Math.max(...visible.map(p=>p.n),1);
    const num=document.createElement('strong');num.textContent=total.toLocaleString('fr-FR');el.append(num);
    const chart=document.createElementNS(ns,'svg');chart.setAttribute('viewBox','0 0 520 112');chart.setAttribute('role','img');chart.setAttribute('aria-label','Évolution sur la période affichée');
    const points=visible.map((p,i)=>[visible.length===1?260:10+i*500/(visible.length-1),103-93*p.n/max]);
    const path=document.createElementNS(ns,'polyline');path.setAttribute('points',points.map(p=>p.join(',')).join(' '));path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','3');chart.append(path);
    for(const [i,[x,y]] of points.entries()){const dot=document.createElementNS(ns,'circle');dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('r','4');dot.setAttribute('fill','currentColor');const title=document.createElementNS(ns,'title');title.textContent=format(visible[i].time)+' · '+visible[i].n;dot.append(title);chart.append(dot)}
    el.append(chart);
    const range=document.createElement('small');range.textContent=format(Math.max(visible[0].time,since?Date.parse(since):0))+' – '+format(Date.now())+' · UTC';el.append(range);
    const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Valeurs par période';details.append(summary);
    const list=document.createElement('ul');for(const p of visible){const row=document.createElement('li');row.textContent=format(p.time)+' · '+p.n;list.append(row)}details.append(list);el.append(details);
  }
  function render(){draw('customer-series',customers);draw('visit-series',traffic?.available?traffic.days:null,traffic?.from)}
  window.adminCustomerHistory=dates=>{customers={};for(const value of dates){const date=iso(value);customers[date]=(customers[date]||0)+1}render()};
  window.adminTraffic=async()=>{try{const result=await fetch('/api/admin-payments?visits=1');traffic=result.ok?await result.json():null}catch{traffic=null}render()};
  document.querySelector('#stats-period').addEventListener('click',e=>{const b=e.target.closest('button[data-unit]');if(!b)return;unit=b.dataset.unit;for(const item of b.parentNode.querySelectorAll('button'))item.setAttribute('aria-pressed',String(item===b));render()});
  render();
})();
