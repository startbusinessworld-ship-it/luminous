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
  for (const path of ['api/project-checkout.js','api/checkout.js','checkout.js']) {
    const key = path.includes('project-')?'plan':'type';
    const {code,body,sessions} = await request(path,{[key]:'renewal',lang:'fr',email:'private@example.org',activity:'Confidential'});
    assert.equal(code,200);
    assert.equal(sessions.length,0);
    assert.equal(body.url,renewLink('fr'));
    const target = new URL(body.url);
    assert.equal(target.origin+target.pathname,'https://wa.me/85266455426');
    assert.match(target.searchParams.get('text'),/Bonjour Luminos.*renouveler/);
    assert.doesNotMatch(target.href,/private|Confidential/);
  }
});

test('public offers, savings calculation, and renewal contacts agree in every locale',()=>{
  assert.equal(1490*2-2490,490);
  for(const lang of ['en','fr','es','zh']){
    const prefix=lang==='en'?'':lang+'/';
    for(const path of [prefix?lang+'.html':'index.html',prefix+'pricing.html']){
      const markup = read(path);
      const plans = markup.match(/<section [^>]*id="pricing"[\s\S]*?<\/section>/)[0];
      for (const n of [1,2]) assert(plans.includes('plan=formation-'+n+'&amp;lang='+lang));
      const text=plans.replace(/<[^>]*>/g,' ').replace(/(\d)[,.\s](?=\d)/g,'$1');
      assert.match(text, /1490/);
      assert.match(text, /2490/);
      assert.match(text, /1245/);
      assert.match(text, /2 × (US\$)?1490/);
      assert.doesNotMatch(text, /renewal|renouvellement|renovación|年审/i);
    }
    const guide=lang==='fr'?'articles/renouvellement-societe-hong-kong.html':prefix+'articles/hong-kong-company-renewal.html';
    for(const path of [prefix+'solutions.html',guide]){
      assert(read(path).includes('href="'+renewLink(lang)+'"'),path);
      assert.doesNotMatch(read(path),/data-plan="renewal"/);
    }
  }
});
