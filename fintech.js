'use strict';
const menuButton=document.querySelector('.menu-toggle');
const navigation=document.querySelector('#navigation');
const loginLink=document.createElement('a');
loginLink.href='/login?mode=login&lang=' + document.documentElement.lang.slice(0,2);
const publicLanguage=document.documentElement.lang;
loginLink.textContent=({fr:'Se connecter',es:'Iniciar sesión',zh:'登录'})[publicLanguage]||'Sign in';
navigation.append(loginLink);
const menuLabels=({fr:['Ouvrir le menu','Fermer le menu'], es:['Abrir el menú','Cerrar el menú'], zh:['打开菜单','关闭菜单']})[publicLanguage] || ['Open menu','Close menu'];
function closeMenu(){navigation.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label',menuLabels[0]);}
menuButton.addEventListener('click',()=>{const open=navigation.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',menuLabels[open?1:0]);});
navigation.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu();});
const profiles={commerce:{image:{"src":"photos/luminos-ecommerce-meta-google-ads.webp","alt":{"en":"Laptop storefront surrounded by Shopify, Google Ads, Higgsfield, Stripe, PayPal and Meta bubbles","fr":"Boutique en ligne entourée des logos Shopify, Google Ads, Higgsfield, Stripe, PayPal et Meta","es":"Tienda en línea rodeada de los logotipos de Shopify, Google Ads, Higgsfield, Stripe, PayPal y Meta","zh":"网店及 Shopify、Google Ads、Higgsfield、Stripe、PayPal 和 Meta 标识"},"width":1599,"height":900,"position":"50% 50%"},tag:'E-COMMERCE',title:'You build the brand.<br>We help build the structure.',description:'Your store is growing and your customers span several countries. Build a company that fits your business model, suppliers and payment needs.',items:['Incorporation of your Hong Kong limited company','Preparation of your banking application','Documents and progress in one client portal'],cta:'Let’s talk about your store'},trade:{image:{"src":"photos/luminos-hong-kong-port-skyline.webp","alt":{"en":"Illustration of Hong Kong container port, cargo ship and skyline at blue hour","fr":"Le port à conteneurs de Hong Kong et un cargo au crépuscule","es":"Puerto de contenedores y un buque de carga en Hong Kong al anochecer","zh":"黄昏时分的香港集装箱码头、货轮与城市天际线"},"width":1672,"height":941,"position":"50% 50%"},tag:'IMPORT & EXPORT',title:'You find the opportunities.<br>We help you get started.',description:'You work with suppliers in Asia and buyers around the world. Set up your company and prepare for your international payment needs.',items:['A company structure for your contracts','A banking application that reflects your transactions','Support throughout the incorporation process'],cta:'Let’s talk about your trade'},services:{image:{"src":"photos/ailoun-office-portrait-polished.webp","alt":{"en":"Ailoun smiling at his desk in the Luminos office","fr":"Ailoun à son bureau chez Luminos","es":"Ailoun en su escritorio en la oficina de Luminos","zh":"Ailoun 在 Luminos 办公室的办公桌前微笑"},"width":943,"height":1667,"position":"50% 46%"},tag:'SERVICES & CONSULTING',title:'Your expertise goes global.<br>Your business follows.',description:'Consultant, agency or service provider: your clients cross borders. Explore a company structure that fits your international activity and the way you work.',items:['Company formation tailored to your activity','Documents for your business relationships','Administrative support after incorporation'],cta:'Let’s talk about your business'}};
const editorialProfiles = document.getElementById('localized-profile-copy');
const localizedProfileCopy = editorialProfiles ? JSON.parse(editorialProfiles.textContent) : {};
const tabs=[...document.querySelectorAll('[data-profile]')];
function selectProfile(tab){const profile={...profiles[tab.dataset.profile],...localizedProfileCopy[tab.dataset.profile]};tabs.forEach(item=>{const selected=item===tab;item.setAttribute('aria-selected',String(selected));item.tabIndex=selected?0:-1;});document.querySelector('#profile-panel').setAttribute('aria-labelledby',tab.id);const photo=document.querySelector('#profile-panel .profile-photo img');photo.src='/'+profile.image.src;photo.alt=profile.image.alt[publicLanguage]||profile.image.alt.en;photo.width=profile.image.width;photo.height=profile.image.height;photo.style.objectPosition=profile.image.position;document.querySelector('#profile-tag').textContent=profile.tag;document.querySelector('#profile-title').innerHTML=profile.title;document.querySelector('#profile-description').textContent=profile.description;document.querySelector('#profile-list').replaceChildren(...profile.items.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));document.querySelector('#profile-cta').replaceChildren(document.createTextNode((localizedProfileCopy[tab.dataset.profile]?.cta || (document.querySelector('#profile-cta').getAttribute('href')==='/start?service=formation'?'Set up my company':profile.cta))+' '));}
tabs.forEach((tab,index)=>{tab.addEventListener('click',()=>selectProfile(tab));tab.addEventListener('keydown',event=>{let next;if(event.key==='ArrowRight')next=(index+1)%tabs.length;if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;if(event.key==='Home')next=0;if(event.key==='End')next=tabs.length-1;if(next!==undefined){event.preventDefault();selectProfile(tabs[next]);tabs[next].focus();}});});
document.querySelectorAll('.china-enquiry').forEach(link=>link.addEventListener('click',()=>{document.querySelector('#project-service').value='china';}));
const projectForm=document.querySelector('#project-form');
// Words of the WhatsApp message and of the note under the form, in the page's language.
const formWords={en:['Hello Luminos,','Name: ','Email: ','Project: ','If WhatsApp does not open, ','open your message here'],fr:['Bonjour Luminos,','Nom : ','E-mail : ','Projet : ','Si WhatsApp ne s’ouvre pas, ','ouvrez votre message ici'],es:['Hola Luminos,','Nombre: ','E-mail: ','Proyecto: ','Si WhatsApp no se abre, ','abra su mensaje aquí'],zh:['您好 Luminos，','姓名：','邮箱：','项目：','如果 WhatsApp 没有打开，','请点击这里打开留言']}[['fr','es','zh'].find(code=>publicLanguage.startsWith(code))||'en'];
// On phones the floating buttons would cover the send button: hide them while the form is on screen.
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>document.body.classList.toggle('form-in-view',entry.isIntersecting)).observe(projectForm);
projectForm.addEventListener('submit',event=>{event.preventDefault();if(!projectForm.reportValidity())return;const service=projectForm.elements.service;const partner=window.luminosRef?window.luminosRef():'';const message=[(partner?'[Partenaire '+partner+'] ':window.luminosChannel?'['+window.luminosChannel.label+'] ':'')+formWords[0],`${formWords[1]}${projectForm.elements.name.value.trim()}`,`${formWords[2]}${projectForm.elements.email.value.trim()}`,`${formWords[3]}${service.options[service.selectedIndex].text}`, '',projectForm.elements.message.value.trim()].join('\n');const url='https://wa.me/85266455426?text='+encodeURIComponent(message);try{const path=location.pathname.replace(/^\/(fr|es|zh)(?=\/|$)/,'');fetch('/api/project-lead',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'enquiry',service:/china-visa/.test(path)?'china_visa':/china/.test(path)?'china':'hong_kong',name:projectForm.elements.name.value,email:projectForm.elements.email.value,topic:service.options[service.selectedIndex].text,message:projectForm.elements.message.value,page:location.pathname+(partner?' · Partenaire '+partner:''),lang:publicLanguage})}).catch(()=>{});}catch{}window.open(url,'_blank','noopener,noreferrer');const status=document.querySelector('#form-status');status.replaceChildren(document.createTextNode(formWords[4]));const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=formWords[5];status.append(link);});
// Preserve referral attribution and the existing production tracking endpoint.
(function(){try{const ref=new URLSearchParams(window.location.search).get('ref');if(ref&&/^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$/.test(ref)){const again=localStorage.getItem('lum_ref')===ref&&Date.now()-Number(localStorage.getItem('lum_ref_ts')||0)<864e5;localStorage.setItem('lum_ref',ref);localStorage.setItem('lum_ref_ts',Date.now().toString());fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:ref,again}),keepalive:true}).catch(()=>{});}}catch(e){}})();

/* Progressive decorative effects; forms and navigation remain independent. */
(function(){
 if(!window.matchMedia || window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const hero=document.querySelector('.hero');
 if(hero&&!hero.querySelector('.luminos-beams')){
  const beams=document.createElement('div');beams.className='luminos-beams';beams.setAttribute('aria-hidden','true');
  for(let i=0;i<3;i++)beams.append(document.createElement('span'));
  hero.append(beams);
 }
 const logos=document.querySelector('.bank-logos');
 if(logos&&!logos.classList.contains('luminos-marquee')){
  const track=document.createElement('div');track.className='luminos-logo-track';
  while(logos.firstChild)track.append(logos.firstChild);
  const copy=track.cloneNode(true);copy.setAttribute('aria-hidden','true');copy.querySelectorAll('img').forEach(img=>img.alt='');
  logos.append(track,copy);logos.classList.add('luminos-marquee');
 }
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
  }),{threshold:.08,rootMargin:'0px 0px -25px 0px'});
  document.querySelectorAll('.section-heading,.benefits article,.solution-card,.banking-step,.steps li,.kit-grid figure,.team-copy,.price-card,.review-card,.resource-grid>a').forEach((node,i)=>{
   node.style.setProperty('--luminos-delay',String((i%3)*90)+'ms');node.classList.add('luminos-reveal');observer.observe(node);
  });
 }
})();

// Reserve bandwidth for the hero. With scripts disabled, the original images
// in noscript render normally. Observe the whole logo row, including its copy.
(() => {
  const sections = document.querySelectorAll('.bank-logos, .hk-picture');
  function loadImages(section) {
    for (const fallback of section.querySelectorAll('noscript.below-fold')) {
      const template = document.createElement('template');
      template.innerHTML = fallback.textContent;
      const image = template.content.querySelector('img');
      if (!image) continue;
      if (fallback.closest('[aria-hidden="true"]')) image.alt = '';
      fallback.replaceWith(image);
    }
  }
  if (!('IntersectionObserver' in window)) {
    sections.forEach(loadImages);
    return;
  }
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      loadImages(target);
    }
  }, {rootMargin:'320px 0px'});
  sections.forEach(section => observer.observe(section));
})();

// Give the plan buttons space when the pricing cards come into view.
(() => {
  const plans = document.querySelector('#pricing .pricing-grid');
  if (!plans || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('viewing-plans', entry.isIntersecting);
  });
  observer.observe(plans);
})();
