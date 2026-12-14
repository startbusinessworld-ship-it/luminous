const test = require('node:test');
const assert=require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext}=require('node:vm');
const {channel,referer}=require('../lib/marketing-channels');
const report=require('../lib/marketing-report');
function source(query,from='',privacy=false){
  const doc={referrer:from,addEventListener(type,fn){this[type]=fn}};
  const win={};
  runInNewContext(readFileSync(__dirname+'/../source.js','utf8'),{document:doc,window:win,navigator:{globalPrivacyControl:privacy},location:{search:query,origin:'https://luminoscorp.com'},URL,URLSearchParams});
  return [win.luminosChannel,doc];
}
test('only known labels pass through, no identifiers, no new cookies',()=>{
 for(const [query,origin,label] of [['?utm_source=instagram','','instagram'],['?utm_source=meta&utm_medium=paid_social','','meta_ads'],['?utm_source=google&utm_medium=cpc&gclid=abc','','google_ads'],['?utm_source=unknown','https://www.google.fr/','google'],['?ref=ABC','','partner'],['','https://m.youtube.com/','youtube']]){
   const [s,doc]=source(query,origin);
   assert.equal(s.via,label);
   assert.equal(s.path('/formation'),'https://luminoscorp.com/formation?via='+label);
   const a={getAttribute(){return this.href},href:'https://luminoscorp.com/start?service=formation&lang=fr',closest(){return null}};
   function click(){doc.click({target:{closest:()=>a}});}
   click();click();
   assert.equal(a.href,'https://luminoscorp.com/start?service=formation&lang=fr&via='+label);
   a.href='https://wa.me/85266455426?text=Bonjour';click();click();
   assert.equal(new URL(a.href).searchParams.get('text'),'['+s.label+'] Bonjour');
   a.href='https://other.example/';click();assert.equal(a.href,'https://other.example/');
 }
 assert.equal(source('?utm_source=something.private')[0],undefined);
 assert.equal(source('?via=instagram','',true)[0],undefined);
 assert.equal(channel('__proto__'),'unknown');assert.equal(referer('notinstagram.com'),'unknown');
});
test('report counts unique paid sessions, does not expose emails, excludes old orders',async()=>{
 const db={from(table){assert.equal(table,'intake_leads');return {select(col,o){assert(o.head);return {gte:()=>({count:3})}}}}};
 delete process.env.CLOUDFLARE_ANALYTICS_READ_TOKEN;
 const order={recorded_at:'2026-12-13T12:00:00Z',email:'sample@example.test',stripe_session_id:'abc',acquisition_source:'google_ads'};
 const data=await report(db,[order,order,{...order,stripe_session_id:'old',recorded_at:'2025-10-01'},{...order,stripe_session_id:'second',acquisition_source:null}],Date.parse('2026-12-14T12:00:00Z'));
 assert.equal(data.paid,2);assert.equal(data.contacts,3);assert.equal(data.bySource.google_ads.paid,1);assert.equal(data.bySource.unknown.paid,1);
 assert.equal(data.available,false);assert.equal(data.starts,null);assert(!JSON.stringify(data).includes('sample@'));
});
test('source report separates page loads from confirmed payments',async()=>{
 process.env.CLOUDFLARE_ANALYTICS_READ_TOKEN='test-only';
 global.fetch=async()=>({ok:true,json:async()=>({data:{viewer:{accounts:[{refs:[{dimensions:{refererHost:'l.instagram.com'},sum:{visits:12}}],starts:[{count:4}]}]}}})});
 const result=await report({from(){return {select(){return {gte(){return {count:1}}}}}}},[]);
 assert.equal(result.starts,4);assert.equal(result.bySource.instagram.visits,12);assert.equal(result.bySource.instagram.paid,0);
});
