(() => {
  const names={instagram:'Instagram',facebook:'Facebook',youtube:'YouTube',tiktok:'TikTok',google:'Google',google_ads:'Google Ads',meta_ads:'Meta Ads',partner:'Partenaires',linkedin:'LinkedIn',email:'E-mail',bing:'Bing',unknown:'Direct, autres ou non attribués'};
  const block=document.querySelector('#acquisition');
  const note=block.querySelector('p');
  window.loadAcquisition=async()=>{
    const table=block.querySelector('tbody');
    try{
      const response=await fetch('/api/admin-payments?acquisition=1',{cache:'no-store'});
      if(!response.ok)throw Error();
      const data=await response.json();
      const count=n=>Number.isFinite(n)?n.toLocaleString('fr-FR'):'—';
      const rows=Object.entries(data.bySource).sort((a,b)=>b[1].paid-a[1].paid||b[1].visits-a[1].visits);
      block.querySelector('h4').textContent=count(data.starts)+' vues du formulaire · '+count(data.contacts)+' nouveaux contacts · '+count(data.paid)+' paiements';
      table.replaceChildren();
      for(const [source,v] of rows){
        const row=table.insertRow();
        for(const text of [names[source]||names.unknown, data.available && !['google_ads','meta_ads','partner','email'].includes(source)?count(v.visits):'—',count(v.paid)]) {
          row.insertCell().textContent=text;
        }
      }
      note.textContent=(data.available?'Visites selon le site référent. Les clics publicitaires peuvent apparaître sous le nom du réseau. ':'Détail des visites Cloudflare indisponible. ')+
        'Les paiements sont comptés une fois par commande confirmée. Les anciennes commandes et les parcours sans source restent non attribués. Les contacts sont les nouvelles adresses du formulaire, hors WhatsApp.';
    }catch{note.textContent='Rapport indisponible. Les autres sections restent accessibles.';}
  };
})();
