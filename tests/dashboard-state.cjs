const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require('node:path').join(__dirname, '../dashboard.html'), 'utf8');
for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) new vm.Script(match[1]);
const stateCode = html.slice(html.indexOf('const STATUS_ORDER'), html.indexOf('// One paid creation = one company'));
const context = vm.createContext({});
vm.runInContext(stateCode + '\nthis.progress = getProgressState;', context);
const paid = context.progress('payment_confirmed');
assert.equal(paid.hasPaid, true);
assert.equal(paid.hasSubmittedDocs, false);
const submitted = context.progress('docs_submitted');
assert.equal(submitted.stepClass('pending'), 'done');
assert.equal(submitted.stepClass('payment_confirmed'), 'done');
assert.equal(submitted.stepClass('docs_verified'), 'prog');
assert.equal(submitted.stepClass('filing'), 'wait');
for (const status of ['docs_submitted','docs_verified','filing','certificate_issued','bank_opened','completed']) {
 assert.equal(context.progress(status).hasSubmittedDocs, true, status);
}
for (const status of ['pending', 'unknown']) assert.equal(context.progress(status).hasPaid, false);
for (const key of ['pending','payment_confirmed','docs_verified','filing','certificate_issued','bank_opened','completed']) {
 assert.equal(context.progress('completed').stepClass(key), 'done');
}
assert.equal(context.progress('bank_opened').stepClass('bank_opened'), 'prog');
assert.equal(context.progress('bank_opened').stepClass('completed'), 'wait');
// A bad URL tab must leave the current panel visible, and valid navigation syncs mobile state.
const classes = new Set(['panel', 'act']);
const panel = {classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:k=>classes.delete(k)}};
let mobile;
context.document = {getElementById:id=>id==='panel-uploads'?panel:id==='renew-note'?{classList:{toggle(){}}}:null,querySelectorAll:q=>q==='.panel'?[panel]:[]};
context.window = {scrollTo(){}};
context.setMobileNav = name=>{mobile=name;};
vm.runInContext(html.slice(html.indexOf('function show(name)'), html.indexOf('//  STRIPE CONNECT PAYOUT')), context);
context.show('invalid');assert.ok(classes.has('act'));
context.show('process');assert.equal(mobile,'uploads');assert.ok(classes.has('act'));
console.log('PASS: dashboard script syntax, status progression, bank/completion states, invalid navigation.');
