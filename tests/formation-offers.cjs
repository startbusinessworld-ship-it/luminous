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

const {PLANS} = require('../lib/plans');
const OFFERS = Object.entries(PLANS), PRICES = OFFERS.map(([,p]) => p.amount / 100);

test('each offer is one yearly payment that renews by itself at the same price',async()=>{
  for (const [plan,{amount,bookkeeping}] of OFFERS) {
    const result = await request('api/project-checkout.js',{plan,bookkeeping:'none',email:'example@example.org',activity:'Online store'});
    assert.equal(result.code,200);
    const [session] = result.sessions;
    assert.equal(session.mode,'subscription');
    assert.equal(session.line_items.length,1);
    assert.equal(session.line_items[0].price_data.unit_amount,amount);
    assert.equal(session.line_items[0].price_data.currency,'usd');
    assert.equal(session.line_items[0].price_data.recurring.interval,'year');
    assert.match(session.custom_text.submit.message,/automatically every year at the same price/);
    assert.equal(session.metadata.plan,plan);
    assert.equal(session.metadata.product_type,'creation');
    assert.equal(session.metadata.bookkeeping,bookkeeping);
    assert.equal(session.subscription_data.metadata.kind,'yearly');
  }
  // The activity is asked after the payment: the site no longer sends it.
  const short = await request('api/project-checkout.js',{plan:'formation-1',email:'example@example.org'});
  assert.equal(short.code, 200);
  assert.equal(short.sessions[0].metadata.activity, 'Website');
  // A page left open since before: the monthly accounting is refused, not dropped in silence.
  const monthly = await request('api/project-checkout.js',{plan:'formation-1',bookkeeping:'monthly',email:'example@example.org',activity:'Online store'});
  assert.deepEqual([monthly.code,monthly.sessions.length],[400,0]);
  const old = await request('api/project-checkout.js',{plan:'formation-2',email:'example@example.org',activity:'Online store'});
  assert.equal(old.sessions.length,0); // two years: no longer sold
});

test('renewal never starts a Stripe session or forwards application details',async()=>{
  for (const path of ['api/project-checkout.js','api/checkout.js','checkout.js','luminous/api/checkout.js']) {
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

test('the homepage introduces formation without a price in the hero or page description',()=>{
  for (const path of ['hong-kong.html','fr/hong-kong.html','es/hong-kong.html','zh/hong-kong.html']) {
    const html = read(path);
    const lead = html.match(/<section class="hero"[^>]*>[\s\S]*?<p class="lead">([^<]+)<\/p>/)[1];
    const descriptions = [...html.matchAll(/<meta (?:name="description"|property="og:description") content="([^"]+)"/g)];
    assert.equal(descriptions.length,2,path);
    for (const copy of [lead,...descriptions.map(match=>match[1])]) {
      assert.doesNotMatch(copy,/USD|\$|美元|\d[,.\s]?\d{3}/,path);
    }
  }
});

test('the pages show the three offers at the price charged, with the work of each one',()=>{
  const amounts = html => html.replace(/<[^>]*>/g,' ').replace(/(\d)[,.\s\u00a0\u202f](?=\d{3})/g,'$1').match(/\d{3,}/g).map(Number);
  const lists = html => html.match(/<ul class="offer-list">[\s\S]*?<\/ul>/g).map(list => list.match(/<li[^>]*>.*?<\/li>/g));
  const repeated = (found, path) => { // each offer writes again everything it includes
    // two lists for each offer: the first year, then every following year, with the audit only in the second one
    assert.deepEqual(found.map(l => l.length), [6,5,7,9,7,9], path);
    for (const i of [0,1]) for (const item of found[i]) for (const n of [2,4]) assert(found[i+n].includes(item), path+item);
    assert.match(found[3].join(), /18/, path); assert.doesNotMatch(found[2].join(), /18/, path);
  };
  for (const path of ['hong-kong.html','fr/hong-kong.html','es/hong-kong.html','zh/hong-kong.html','pricing.html','fr/pricing.html','es/pricing.html','zh/pricing.html']) {
    const html = read(path), lang = html.match(/<html lang="([^"]+)"/)[1];
    const block = html.match(/<!-- cards -->[\s\S]*?<!-- \/cards -->/)[0], cards = block.match(/<article class="offer[\s\S]*?<\/article>/g);
    assert.equal(cards.length,3,path);
    for (const [i,[plan]] of OFFERS.entries()) {
      assert.deepEqual(amounts(cards[i].match(/<p class="offer-price">.*?<\/p>/)[0]),[PRICES[i]],path);
      assert(cards[i].includes('href="/start?service=formation&amp;plan='+plan+'&amp;lang='+lang+'"'),path);
      assert.deepEqual(amounts(cards[i].match(/<p class="gar-sum">.*?<\/p>/)[0]),[PRICES[i]],path); // the guarantee refunds what was paid
      assert.equal(cards[i].includes('best-choice'),i===1,path);
    }
    repeated(lists(block),path);
    assert.match(block.match(/<p class="offers-note">([^<]+)</)[1],/automatically|automatiquement|automáticamente|自动/,path);
    // No price by the month, no monthly subscription, no two-year plan, no official fees.
    assert.doesNotMatch(html,/bundle-month|value="formation-2"|\b99\s*(?:USD|美元)|USD\s*99\b|soit \d+ USD par mois/,path);
    assert.doesNotMatch(block,/HKD|HK\$/,path);
  }
  const purchase = read('formation.html').match(/<fieldset class="plan-bundle">[\s\S]*?<\/fieldset>/)[0];
  const radios = purchase.match(/<input [^>]+type="radio"[^>]+>/g);
  OFFERS.forEach(([plan],i) => assert(radios[i].includes('value="'+plan+'" data-price="'+PRICES[i]+'"')));
  repeated(lists(purchase),'formation.html');
});

test('renewal requests use localized WhatsApp messages without an advertised price',()=>{
  const costGuides = ['guides/company-setup-cost.html','fr/guides/prix-creation-societe.html','es/guides/coste-crear-empresa.html','zh/guides/company-setup-cost.html'];
  const noPrice = text => assert.doesNotMatch(text,/(?:\d[\s,.]*){3,}\s*(?:USD|美元|\$)|(?:USD|\$)\s*\d/i);
  const visible = html => html.replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<[^>]*>/gi,' ');
  for (const [i,lang] of ['en','fr','es','zh'].entries()) {
    const prefix=lang==='en'?'':lang+'/';
    const guide=lang==='fr'?'articles/renouvellement-societe-hong-kong.html':prefix+'articles/hong-kong-company-renewal.html';
    const url = renewLink(lang);
    const text = new URL(url).searchParams.get('text');
    assert.match(text,[/renew/i,/renouveler/,/renovar/,/年审/][i]);
    assert.doesNotMatch(text,/how much|cost|price|quote|tarif|prix|devis|cuesta|precio|presupuesto|费用|价格|报价/i);
    assert.doesNotMatch(text,/\d/);
    for(const path of [prefix+'solutions.html',guide,costGuides[i]]){
      assert(read(path).includes('href="'+url+'"'),path);
      assert.doesNotMatch(read(path),/data-plan="renewal"/);
    }
    noPrice(visible(read(prefix+'solutions.html').match(/<article class="solution-card renewal">[\s\S]*?<\/article>/)[0]));
    // The French guide also links to the separate formation offer for new companies.
    noPrice(visible(read(guide)).replace(/notre offre création est de\s+1 490 USD/,''));
  }
  noPrice(visible(read('renewal.html')));
  noPrice(visible(read('start.html').match(/<a [^>]*data-renew-contact[\s\S]*?<\/a>/)[0]));
});

// Owner's rule: renewal can be explained, its price is never mentioned.
test('no page, translation or message invites people to ask for a renewal price',()=>{
  const {readdirSync}=require('node:fs');
  const forbidden=[/renewal (?:price|quote)/i,/price for renewal/i,/how much (?:is|does) [^.?<]{0,20}renew/i,/(?:tarif|prix) (?:du|de|pour le) renouvellement/i,/combien coûte le renouvellement annuel/i,/precio de la renovaci/i,/cuesta la renovaci/i,/年审(?:的)?费用|年度续期报价/];
  const files=['','articles','guides','fr','fr/guides','es','es/articles','es/guides','zh','zh/articles','zh/guides'].flatMap(dir=>
    readdirSync('./'+dir).filter(name=>/\.(?:html|js)$/.test(name)).map(name=>dir?dir+'/'+name:name));
  for(const path of files) for(const rule of forbidden) assert.doesNotMatch(read(path).replace(/%[0-9A-F]{2}/g,' '),rule,path);
});
