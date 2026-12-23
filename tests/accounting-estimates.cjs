const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const {extractRows}=require('../accounting-scan');
const B=require('../lib/accounting');
const month='2026-02';
const empty=()=>B.empty({id:randomUUID(),user_id:randomUUID()},month);
const csv=(kind,text)=>extractRows([{source:'csv',text}],kind,month,'demo.csv');
const post=(state,action,fields={},admin=false,file)=>B.transition(state,{action,version:state.version,...fields},admin,file);
const add=(state,kind,scan)=>post(state,'attach',{scan},false,
  {id:randomUUID(),kind,name:kind+'.csv',sha256:randomUUID(),size:189});
const file=(kind,rows)=>[kind,{rows}];
const report=s=>B.present(s,false).estimate;
const bank=csv('bank',[
  'Date,Description,Debit,Credit,Currency',
  '2026-02-06,Customer invoice INV101,,500.11,USD',
  '2026-02-09,Stationery Shop,100.10,,USD',
  '2026-02-12,Service fee,0.01,,USD',
  '2026-02-13,Transfer between accounts,,300.00,USD',
  '2026-02-14,Loan proceeds,,5000,USD',
  '2026-02-16,Unidentified deposit,,1234.50,USD'
].join('\n'));
assert.equal(bank.rows.length,3);
assert.equal(bank.excluded,2);
assert.equal(bank.unresolved,1);
const paid={description:'Stationery Shop',amount:'100.10',date:'2026-02-02',currency:'USD',kind:'income'};
const sold={description:'A client',amount:'500.11',date:'2026-02-01',currency:'USD',reference:'INV101',kind:'expense'};
const bill=file('purchase',[paid]), sale=file('sale',[sold]), statement=['bank',bank];
const target=[{income:500.11,purchase:100.1,expense:0.01,currency:'USD'}];
const invoiceOnly=add(empty(),...bill);
assert.deepEqual(report(invoiceOnly).totals,[{income:0,purchase:100.1,expense:0,currency:'USD'}]);
assert.deepEqual(report(add(empty(),...statement)).totals,[{income:500.11,purchase:0,expense:100.11,currency:'USD'}]);
for (const order of [[bill,sale,statement],[statement,bill,sale],[bill,statement,sale]]) {
  let state=empty();
  for (const doc of order) state=add(state,...doc);
  assert.deepEqual(report(state).totals,target);
  assert.deepEqual(B.summary(state).estimateTotals,target);
  assert.equal(report(state).matched,2);
  assert.equal(report(state).entries.length,3);
  assert.equal(report(state).unresolved,1);
  assert.deepEqual(B.summary(state).totals,[]);
  const withoutBank=post(state,'remove',{fileId:state.files.find(f=>f.kind==='bank').id});
  assert.equal(report(withoutBank).matched,0);
  assert.equal(report(withoutBank).totals[0].expense,0);
  const withoutBill=post(state,'remove',{fileId:state.files.find(f=>f.kind==='purchase').id});
  assert.equal(report(withoutBill).matched,1);
  assert.equal(report(withoutBill).totals[0].expense,100.11);
  const ready=post(state,'submit');
  const entries=B.present(ready,true).estimate.entries.map(e=>e.kind==='income'?{...e,amount:'491.25'}:e);
  const draft=post(ready,'save',{entries},true);
  assert.deepEqual(B.present(draft,false).entries,[]);
  assert.deepEqual(report(draft).totals,target);
  assert.throws(()=>post(draft,'publish',{entries:[...entries,entries[0]]},true));
  const published=post(draft,'publish',{entries},true);
  assert.equal(report(published),undefined);
  assert.equal(B.present(published,false).totals[0].income,491.25);
  assert.deepEqual(B.present(published,false).estimateTotals,[]);
}
const repeated=add(add(empty(),...sale),...file('sale',[{...sold,description:'Renamed PDF'}]));
assert.equal(report(repeated).totals[0].income,500.11);
assert.equal(report(repeated).unresolved,1);
const ambiguous=add(invoiceOnly,...file('bank',[{...paid,kind:'expense',date:'2026-02-20',description:'other'}]));
assert.equal(report(ambiguous).matched,0);
assert.equal(report(ambiguous).unresolved,1);
assert.equal(report(ambiguous).totals[0].expense,0);
const recurring=add(invoiceOnly,...file('bank',Array(2).fill({...paid,kind:'expense'})));
assert.equal(report(recurring).matched,1);
assert.equal(report(recurring).totals[0].expense,100.1);
const separate=add(invoiceOnly,...file('sale',[{...sold,currency:'HKD',date:''}]));
assert.equal(report(separate).totals.length,2);
assert.equal(report(separate).totals[1].currency,'HKD');
const invalid=add(empty(),...file('bank',[null,{...sold,date:''},{...sold,amount:'-50'},
  {...sold,currency:'XYZ'},{...sold,date:'2026-02-30'},{...sold,date:'2026-01-31'},
  {...sold,amount:'200.123'},{...sold,kind:'invalid'}]));
assert.equal(report(invalid).unresolved,8);
assert.deepEqual(report(invalid).totals,[]);
assert.equal(report(add(empty(),'purchase',null)).unresolved,1);
console.log('Automated accounting estimates, order, exclusions, removals, currencies and review passed.');

