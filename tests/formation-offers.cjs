const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const {createRequire} = require('node:module');
const {resolve} = require('node:path');
const renewLink = require('../renewal-contact');

const read = path => readFileSync(resolve(__dirname,'..',path),'utf8');

async function request(path, body) {
  const sessions = [];
  const response = {
    status(code) { this.code = code; return this; },
    json(value) { this.body = value; }
  };
  const load = createRequire(resolve(__dirname,'..',path));
  const context = {
    process: {env:{}}, module:{},
    require(name) {
      if (name !== 'stripe') return load(name);
      return () => ({checkout:{sessions:{create: async data => {
        sessions.push(data);
        return {url:'https://checkout.stripe.com/test',livemode:false};
      }}}});
    }
  };
  runInNewContext(read(path).replace('export default async function','module.exports = async function'),context);
  await context.module.exports({method:'POST',body},response);
  return {sessions,...response};
}

test('formation keeps the chosen duration, amount and optional monthly accounting',async()=>{
  for (const [years,amount] of [[1,149000],[2,249000]]) {
    for (const bookkeeping of ['none','monthly']) {
      const plan = 'formation-'+years;
      const result = await request('api/project-checkout.js',{plan,bookkeeping,email:'example@example.org',activity:'Online store'});
      assert.equal(result.code,200);
      const [session] = result.sessions;
      assert.equal(session.line_items[0].price_data.unit_amount,amount);
      assert.equal(session.line_items[0].price_data.currency,'usd');
      assert.equal(session.metadata.years,String(years));
      assert.equal(session.metadata.plan,plan);
      assert.equal(session.metadata.product_type,'creation');
      assert.equal(session.mode,bookkeeping==='monthly'?'subscription':'payment');
      if (bookkeeping==='monthly') assert.equal(session.line_items[1].price_data.unit_amount,9900);
      else assert.equal(session.line_items.length,1);
    }
  }
});

test('renewal never starts a Stripe session or forwards application details',async()=>{
  for (const path of ['api/project-checkout.js','api/checkout.js','checkout.js','luminous/api/checkout.js']) {
    const key = path.includes('project-')?'plan':'type';
    const {code,body,sessions} = await request(path,{[key]:'renewal',lang:'fr',email:'private@example.org',activity:'Confidential'});
    assert.equal(code,200);
    assert.equal(sessions.length,0);
    if (path!=='luminous/api/checkout.js') assert.equal(body.url,renewLink('fr'));
    const target = new URL(body.url);
    assert.equal(target.origin+target.pathname,'https://wa.me/85266455426');
    assert.match(target.searchParams.get('text'),/Bonjour Luminos.*renouveler/);
    assert.doesNotMatch(target.href,/private|Confidential/);
  }
});

test('public offers, savings calculation, and renewal contacts agree in every locale',()=>{
  const separate = 1490 + 1199;
  const savings = separate - 2490;
  const numbers = html => html.replace(/<[^>]*>/g,' ').replace(/(\d)[,.\s](?=\d)/g,'$1');
  const costs = ['guides/company-setup-cost.html','fr/guides/prix-creation-societe.html','es/guides/coste-crear-empresa.html','zh/guides/company-setup-cost.html'];
  for (const path of costs) {
    const text = numbers(read(path));
    assert(text.includes('1199') && text.includes(String(separate)),path);
    assert.doesNotMatch(text,/\b(990|2480)\b/);
  }
  const checkStrike = markup => {
    const crossed = [...markup.matchAll(/<s class="separate-price"[^>]*>([^<]+)<\/s>/g)];
    assert.equal(crossed.length,1);
    assert.equal(Number(crossed[0][1].replace(/\D/g,'')),separate);
  };
  checkStrike(read('formation.html'));
  for (const path of ['formation.html','flow-language.js']){
    assert(numbers(read(path)).includes(String(separate)));
    assert(read(path).includes('Save US$'+savings+'*'));
  }
  for(const lang of ['en','fr','es','zh']){
    const prefix=lang==='en'?'':lang+'/';
    for(const path of [prefix?lang+'.html':'index.html',prefix+'pricing.html']){
      const markup = read(path);
      const plans = markup.match(/<section [^>]*id="pricing"[\s\S]*?<\/section>/)[0];
      for (const n of [1,2]) assert(plans.includes('plan=formation-'+n+'&amp;lang='+lang));
      const text=numbers(plans);
      const cards=plans.match(/<article\b[\s\S]*?<\/article>/g);
      assert.doesNotMatch(cards[0],/class="separate-price"/);
      checkStrike(cards[1]);
      assert.match(text, /1490/);
      assert.match(text, /2490/);
      assert.match(text, /1245/);
      assert(text.includes(String(separate)) && text.includes('1199'));
      const badge=plans.match(/class="(?:pill saving|badge)">([^<]+)</)[1];
      assert.equal(Number(badge.replace(/\D/g,'')),savings);
      assert.doesNotMatch(text,/2 ×|\b990\b/);
      assert.doesNotMatch(text, /renewal|renouvellement|renovación|年审/i);
    }
    const guide=lang==='fr'?'articles/renouvellement-societe-hong-kong.html':prefix+'articles/hong-kong-company-renewal.html';
    for(const path of [prefix+'solutions.html',guide]){
      assert(numbers(read(path)).includes('1199'),path);
      assert(read(path).includes('href="'+renewLink(lang)+'"'),path);
      assert.doesNotMatch(read(path),/data-plan="renewal"/);
    }
  }
});
