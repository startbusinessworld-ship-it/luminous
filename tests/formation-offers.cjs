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

test('the two-year plan compares the total with twice the one-year price',()=>{
  const oneYear = 1490, twoYears = 2490;
  assert.equal(require('../lib/companies').PRICE, oneYear * 100); // "2 ×" is true only while a renewal costs the same
  const reference = oneYear * 2, savings = reference - twoYears;
  const amounts = html => html.replace(/<[^>]*>/g,' ').replace(/(\d)[,.\s](?=\d{3})/g,'$1').match(/\d{3,}/g).map(Number);
  for (const path of ['hong-kong.html','fr/hong-kong.html','es/hong-kong.html','zh/hong-kong.html','pricing.html','fr/pricing.html','es/pricing.html','zh/pricing.html','formation.html']) {
    const html = read(path);
    const plans = html.match(/<fieldset class="plan-bundle">[\s\S]*?<\/fieldset>/)[0];
    for (const n of [1,2]) assert(plans.includes('formation-'+n),path);
    const comparison=plans.match(/<span class="plan-discount"><s>([^<]+)<\/s><b>([^<]+)<\/b><\/span>/);
    assert(comparison,path);
    assert.deepEqual(amounts(comparison[1]),[reference],path);
    assert.deepEqual(amounts(comparison[2]),[savings],path);
    const base=plans.replace(comparison[0],'');
    assert.deepEqual([...new Set(amounts(base))],[oneYear,twoYears],path);
    assert.doesNotMatch(base,/<(?:s|del)\b|separate-price/i,path);
    assert.doesNotMatch(plans,/renewal|renouvellement|renovación|年审|续期/i,path);
    const note = plans.match(/<span class="comparison-note">([^<]+)<\/span>/)[1];
    assert.match(note,/2 ×/);
    assert.deepEqual(amounts(note),[oneYear],path);
    const next=plans.slice(comparison.index+comparison[0].length);
    assert.equal(amounts(next)[0],twoYears,path);
    const lang=html.match(/<html lang="([^"]+)"/)[1];
    const label=({en:'Best choice', fr:'Meilleur choix', es:'Mejor opción', zh:'最佳选择'})[lang];
    const options=plans.match(/<label\b[\s\S]*?<\/label>/g);
    assert.equal(options.length,2,path);
    const radios=plans.match(/<input [^>]+type="radio"[^>]+>/g);
    assert.equal(radios.length,2,path);
    for (const [i,n] of [1,2].entries()) {
      assert(radios[i].includes('name="duration" id="plan-'+n+'" value="formation-'+n+'"'),path);
      assert.equal(radios[i].includes(' checked'),n===(path==='formation.html'?1:2),path);
      assert(options[i].includes('for="plan-'+n+'"'),path);
      assert.deepEqual(amounts(options[i].match(/<strong class="bundle-price">.*?<\/strong>/)[0]),[i?twoYears:oneYear],path);
      if(path!=='formation.html') {
        const panel=plans.split('data-years="'+n+'"')[1].split('</div>')[0];
        assert(panel.includes('href="/start?service=formation&amp;plan=formation-'+n+'&amp;lang='+lang+'"'),path);
        assert.equal((panel.match(/class="bundle-cta"/g)||[]).length,1,path);
      }
    }
    assert.doesNotMatch(options[0],/best-choice|plan-discount/,path);
    assert.equal(options[1].match(/<span class="best-choice">([^<]+)<\/span>/)[1],label,path);
    assert.doesNotMatch(plans.replace(/<[^>]+>/g,' '),/\d\s*%/,path);
    assert(html.includes('href="/plan-rates.css?v=bundle-rows"'),path);
  }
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
