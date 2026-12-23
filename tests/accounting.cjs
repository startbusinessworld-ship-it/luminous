// Run with node tests/accounting.cjs. No hosted database, bucket or credentials.
const assert = require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const B=require('../lib/accounting');
const {PGlite}=require('@electric-sql/pglite');
const account={id:randomUUID(),user_id:randomUUID()};
const month='2024-02';
const file=(kind,sha256)=>({id:randomUUID(),name:kind+'.pdf',kind,size:105,sha256,createdAt:new Date().toISOString()});
const bank=file('bank','a'), bill=file('purchase','b');
const line={kind:'purchase',category:'Inventory',description:'Components',currency:'USD',amount:'9.90',date:'2024-02-29',fileId:bill.id};
const rows=[line,{...line,amount:'0.10'},{...line,kind:'expense',amount:'1.3',fileId:bank.id},
  {...line,kind:'income',currency:'HKD',amount:'332.10',fileId:bank.id}];
const change=(row,action,props={},admin=false,verified)=>B.transition(row,{action,version:row.version,...props},admin,verified);
const reject=(fn,code='invalid')=>assert.throws(fn,e=>e.accountingError===code);
function workflow(){
  const start=B.empty(account,month);
  reject(()=>B.period('2025-13'));
  reject(()=>B.period('2025-05', Date.parse('2025-04-30T15:59:59Z')));
  assert.equal(B.period('2025-05', Date.parse('2025-04-30T16:00:00Z')),'2025-05');
  reject(()=>B.ticket({...bank,size:15728641}),'invalid_file');
  reject(()=>B.ticket({...bank,name:'test.html'}),'invalid_file');
  reject(()=>B.ticket({...bank,name:'../name.pdf'}),'invalid_file');
  const csv=Buffer.from('Date,Amount\n2024-02-18,50.75');
  assert.equal(B.validateBytes(csv,{...bank,size:csv.length,name:'Bank.csv'}).length,64);
  reject(()=>B.validateBytes(csv,{...bank,size:csv.length}),'invalid_file');
  reject(()=>change(start,'submit',{noInvoices:true}));
  const first=change(start,'attach',{},false,bank);
  assert.equal(change(first,'submit',{noInvoices:true}).no_invoices,true);
  reject(()=>change(first,'submit'));
  reject(()=>change(first,'attach',{},false,bank),'duplicate');
  reject(()=>change(first,'publish',{entries:[]}),'unauthorized');
  reject(()=>change(first,'request',{note:'unchecked'}),'unauthorized');
  reject(()=>change(first,'submit',{version:0}),'conflict');
  const ready=change(first,'attach',{},false,bill);
  const submitted=change(ready,'submit');
  assert.equal(submitted.status,'submitted');
  reject(()=>change(submitted,'remove',{fileId:bank.id}),'conflict');
  reject(()=>change(submitted,'attach',{},false,bill),'conflict');
  for(const edit of [{date:'2024-02-30'},{date:'2024-03-01'},{currency:'ABC'},{amount:'0.0001'},{amount:'-2'},{amount:'0'},{amount:'2e3'},{fileId:randomUUID()},{description:' '}]){
    reject(()=>change(submitted,'publish',{entries:[{...line,...edit}]},true));
  }
  const draft=change(submitted,'save',{entries:rows},true);
  assert.deepEqual(B.present(draft,false).entries,[]);
  assert.deepEqual(B.summary(draft).totals,[]);
  assert.equal(B.present(draft,true).entries.length,4);
  const requested=change(draft,'request',{note:'Missing second bank statement'},true);
  assert.equal(B.present(requested,false).note,'Missing second bank statement');
  reject(()=>change(requested,'publish',{entries:rows},true),'conflict');
  reject(()=>change(requested,'remove',{fileId:bill.id}),'in_use');
  const again=change(requested,'submit');
  const published=change(again,'publish',{entries:rows},true);
  assert.equal(B.present(published,false).entries.length,4);
  assert.deepEqual(B.summary(published).totals,[
    {currency:'USD',income:0,purchase:10,expense:1.3},
    {currency:'HKD',income:332.1,purchase:0,expense:0}]);
  assert.ok(!('sha256' in B.present(published,false).files[0]));
  const reopened=change(published,'reopen',{},true);
  assert.deepEqual(B.present(reopened,false).entries,[]);
  assert.deepEqual(B.present(reopened,false).totals,[]);
  return [first,ready,submitted,draft,requested,again,published,reopened];
}
async function database(changes){
  const db=new PGlite();
  const sql=fs.readFileSync(path.resolve(__dirname,'../SUPABASE-ACCOUNTING.sql'),'utf8');
  try {
    await db.exec('create role anon;create role authenticated;create role service_role bypassrls;'+
      'create schema storage; create table storage.objects(bucket_id text);'+
      'create table public.dossiers(id uuid primary key,user_id uuid not null);'+
      'grant select,update on public.dossiers to service_role;');
    await db.exec(sql);
    await db.exec(sql); // idempotent installation
    await db.query('insert into public.dossiers values ($1,$2)',[account.id,account.user_id]);
    for (const role of ['anon','authenticated']) {
      await db.exec('set role '+role);
      for(const table of ['accounting_months','accounting_history','accounting_uploads']){
        await assert.rejects(db.query('select * from public.'+table),/permission denied/);
      }
      await db.exec('reset role');
    }
    await db.exec('set role service_role');
    const insert=r=>db.query('insert into public.accounting_months select * from jsonb_populate_record(null::public.accounting_months,$1::jsonb)',[JSON.stringify(r)]);
    const update=r=>db.query("update public.accounting_months set (status,version,last_action,note,files,counts,entries,totals) = "+
      "(select status,version,last_action,note,files,counts,entries,totals from jsonb_populate_record(null::public.accounting_months,$1::jsonb)) "+
      "where dossier_id=$2 and owner_id=$3 and month=$4 and version=$5 returning version",
      [JSON.stringify(r),r.dossier_id,r.owner_id,r.month,r.version-1]);
    await assert.rejects(insert({...changes[0],owner_id:randomUUID()}),/owner mismatch/);
    await assert.rejects(insert(changes[0]),/Invalid upload/);
    for(const r of changes){
      if (r.last_action==='attach') {
        const f=r.files.at(-1);
        await db.query('insert into public.accounting_uploads (id,owner_id,dossier_id,month,version,name,kind,size) values ($1,$2,$3,$4,$5,$6,$7,$8)',
          [f.id,r.owner_id,r.dossier_id,month,r.version-1,f.name,f.kind,f.size]);
      }
      if(r.version===1) await insert(r);
      else {
        assert.equal((await update(r)).rows.length,1);
        assert.equal((await update(r)).rows.length,0); // stale concurrent write
      }
    }
    const history=(await db.query('select * from public.accounting_history order by version')).rows;
    assert.equal(history.length,changes.length);
    assert.deepEqual(history.at(-2).publication.totals,changes.at(-2).totals);
    assert.equal(history.at(-1).publication,null);
    assert.equal((await db.query("select count(*) as n from public.accounting_uploads where state='linked'")).rows[0].n,2);
  } finally {await db.close();}
}
database(workflow()).then(()=>console.log('PASS: periods, uploads, review, corrections, totals, Postgres grants, revisions & concurrency.'))
  .catch(err=>{console.error(err);process.exitCode=1;});
