// Local API contract with the real Supabase client, in-memory Storage and REST fixtures.
const assert = require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const owner=randomUUID(), outsider=randomUUID(), dossierId=randomUUID();
const otherId=randomUUID();
const docs=new Map(), db={
  dossiers:[{id:dossierId,user_id:owner},{id:otherId,user_id:outsider}],
  accounting_months:[],accounting_uploads:[]
};
let settings;
const json=data=>Response.json(data);
const root='https://books.invalid';
process.env.NEXT_PUBLIC_SUPABASE_URL=root;
process.env.SUPABASE_SERVICE_ROLE_KEY='local-test-only';
global.fetch=async (input,init={})=>{
  const {origin,pathname,searchParams:q}=new URL(input);
  assert.equal(origin,root);
  const method=init.method||'GET';
  const body=init.body && JSON.parse(init.body);
  if(pathname==='/auth/v1/user') {
    const token=new Headers(init.headers).get('authorization').split(' ')[1];
    return json({id:token==='other'?outsider:owner,email_confirmed_at:token==='unverified'?null:new Date().toISOString()});
  }
  if(pathname.startsWith('/storage/v1/')) {
    if(pathname.endsWith('/bucket')) {
      settings=body;
      return json(body);
    }
    if(pathname.includes('/bucket/')) return settings?json(settings):Response.json({message:'Bucket not found',statusCode:'404'},{status:404});
    if(pathname.includes('/object/upload/sign/')) return json({url:'/upload?token=temporary'});
    if(pathname.includes('/object/sign/')) {
      assert.equal(body.expiresIn,60);
      return json({signedURL:'/download?token=temporary'});
    }
    const f=docs.get(pathname.split('/').at(-1));
    if(f) return new Response(f);
    if(method==='DELETE') return json([]);
    throw Error('Unexpected storage call');
  }
  const table=pathname.split('/').at(-1);
  const matches=db[table].filter(row=>[...q].every(([key,v])=> {
    if(v.startsWith('eq.')) return String(row[key])===v.slice(3);
    if(v.startsWith('neq.')) return String(row[key])!==v.slice(4);
    if(v.startsWith('lt.')) return row[key]<v.slice(3);
    return true;
  }));
  if(method==='POST') {
    const row={id:randomUUID(),state:'pending',created_at:new Date().toISOString(),...body};
    db[table].push(row);
    return json(row);
  }
  if(method==='PATCH') for(const row of matches) Object.assign(row,body);
  if(method==='HEAD') return new Response(null,{headers:{'content-range':'*/'+matches.length}});
  return json(matches);
};
require('../lib/admin-session').session=async req=>({role:req.testRole});
const handler=require('../api/accounting');
async function request(who,body,status=200){
  const admin=['admin','staff'].includes(who);
  const headers={'content-type':'application/json','sec-fetch-site':'same-origin'};
  if(who && !admin) headers.authorization='Bearer '+who;
  const res={setHeader(){},status(n){this.code=n;return this;},json(obj){this.obj=obj;}};
  await handler({method:'POST',headers,body:{scope:admin?'admin':'client',dossierId,month:'2024-12',...body},testRole:who},res);
  assert.equal(res.code,status,JSON.stringify({name:body.action,code:res.code,error:res.obj.error}));
  return res.obj;
}
async function test(){
  await request(null,{action:'index'},401);
  db.accounting_history=[];
  assert.equal((await request('client',{action:'ready'})).ready,true);
  await request('unverified',{action:'index'},401);
  await request('staff',{action:'index'},403);
  await request('client',{action:'index',scope:'admin'},403);
  assert.equal((await request('client',{action:'index'})).dossiers.length,1);
  await request('other',{action:'get'},404);
  await request('client',{action:'get',dossierId:otherId},404);
  await request('client',{action:'publish',version:0,entries:[]},403);
  const content='Date,Amount\n2024-12-04,12.50';
  const meta={version:0,kind:'bank',size:content.length,name:'bank.csv'};
  const target=await request('client',{action:'reserve',...meta});
  assert.equal(settings.public,false);
  assert.ok(target.path.startsWith(owner+'/'+dossierId+'/2024-12/'));
  docs.set(target.id,content);
  const attach={action:'attach',version:0,fileId:target.id,scan:{rows:[{date:'2024-12-04',amount:'12.50',currency:'HKD',kind:'expense',description:'Transfer fee'}]}};
  await request('other',attach,404);
  await request('client',{...attach,month:'2024-11'},409);
  const attached=await request('client',attach);
  assert.equal(attached.counts.bank,1);
  assert.equal(attached.estimate.totals[0].expense,12.5);
  assert.equal((await request('client',{action:'index'})).months[0].estimateTotals[0].expense,12.5);
  assert.equal(attached.files[0].analysis.amount,'12.50');
  await request('client',attach,409);
  await request('other',{action:'file',fileId:target.id},404);
  await request('other',{action:'file',dossierId:otherId,fileId:target.id},404);
  const file=await request('client',{action:'file',fileId:target.id});
  assert.equal(file.type,'text/csv');
  assert.ok(file.url.includes('token=temporary'));
  await request('client',{action:'submit',version:1},400);
  await request('client',{action:'submit',version:1,noInvoices:true});
  const entries=[{date:'2024-12-04',kind:'expense',description:'Transfer fee',amount:'12.50',currency:'HKD',category:'Fees',fileId:target.id}];
  await request('admin',{action:'save',entries,version:2});
  assert.equal((await request('client',{action:'get'})).entries.length,0);
  await request('admin',{action:'publish',entries,version:3});
  const month=(await request('client',{action:'index'})).months[0];
  assert.equal(month.totals[0].expense,12.50);
  assert.equal((await request('other',{action:'index'})).months.length,0);
  assert.deepEqual((await request('client',{action:'get'})).entries,entries);
  console.log('PASS: authenticated API, isolated files, signed transfers and separate client/admin results.');
}
test().catch(e=>{console.error(e);process.exitCode=1;});
