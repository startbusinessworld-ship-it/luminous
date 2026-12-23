// Single endpoint for private accounting data. Auth is checked on EVERY request,
// including before issuing any limited-lifetime Storage token.
const {createClient}=require('@supabase/supabase-js');
const {session}=require('../lib/admin-session');
const B=require('../lib/accounting');
const {check}=B;
const BUCKET='luminos-accounts-v1';
const HOUR=3600000;
const MONTHS='accounting_months', UPLOADS='accounting_uploads';
const pathFor=(row,file)=>row.owner_id+'/'+row.dossier_id+'/'+row.month+'/'+file.id;
function data(result) {
  if(result.error) {
    check(result.error.code!=='23505','conflict',409);
    throw result.error;
  }
  return result.data;
}
async function all(build) {
  const items=[];
  for (;;) {
    const page=data(await build().range(items.length,items.length+499));
    items.push(...page);
    if(page.length<500) return items;
  }
}
async function index(db,user) {
  const [dossiers,months]=await Promise.all([
    all(()=>{
      let q=db.from('dossiers').select('id,user_id,company_name,order_date').not('user_id','is',null);
      if(user) q=q.eq('user_id',user);
      return q.order('order_date',{ascending:false}).order('id');
    }),
    all(()=>{
      let q=db.from(MONTHS).select('dossier_id,owner_id,month,status,counts,totals,estimate_totals,updated_at');
      if(user) q=q.eq('owner_id',user);
      return q.order('month',{ascending:false}).order('dossier_id');
    })
  ]);
  const owners=new Map(dossiers.map(d=>[d.id,d.user_id]));
  return {dossiers,months:months.filter(m=>owners.get(m.dossier_id)===m.owner_id).map(B.summary)};
}
async function bucket(db,create) {
  let info=await db.storage.getBucket(BUCKET);
  if(create && info.error && (String(info.error.statusCode)==='404' || /bucket not found/i.test(info.error.message))) {
    // Another client may create the bucket concurrently. Check the actual settings afterwards.
    await db.storage.createBucket(BUCKET,{public:false,fileSizeLimit:B.MAX,allowedMimeTypes:[...new Set(Object.values(B.TYPES))]});
    info=await db.storage.getBucket(BUCKET);
  }
  const settings=data(info);
  check(settings?.public===false && Number(settings.file_size_limit)===B.MAX,'unavailable',503);
  return db.storage.from(BUCKET);
}
async function cleanup(db,store) {
  // Aborted uploads and removed items may have an outstanding signed token.
  // Only reclaim them once all upload URLs have expired. Never delete linked files.
  const old=data(await db.from(UPLOADS).select('id,owner_id,dossier_id,month')
    .neq('state','linked').lt('created_at',new Date(Date.now()-3*HOUR).toISOString()).limit(30));
  if(!old.length) return;
  data(await store.remove(old.map(f=>pathFor(f,f))));
  data(await db.from(UPLOADS).delete().neq('state','linked').in('id',old.map(f=>f.id)));
}
async function reserve(db,row,body) {
  const file=B.ticket(body);
  const store=await bucket(db,true);
  const quota=await db.from(UPLOADS).select('id',{count:'exact',head:true}).eq('owner_id',row.owner_id)
    .eq('state','pending').gte('created_at',new Date(Date.now()-2*HOUR).toISOString());
  data(quota);
  check(quota.count<12,'limit',429);
  await cleanup(db,store).catch(()=>console.warn('Accounting storage cleanup deferred'));
  const record=data(await db.from(UPLOADS).insert({...file,month:row.month,version:row.version,
    dossier_id:row.dossier_id,owner_id:row.owner_id}).select('id').single());
  const path=pathFor(row,record);
  const {token}=data(await store.createSignedUploadUrl(path,{upsert:false}));
  return {bucket:BUCKET,id:record.id,path,token,type:B.media(file.name)};
}
async function verify(db,row,body) {
  const ticket=data(await db.from(UPLOADS).select('id,name,size,kind,created_at')
    .eq('id',B.id(body.fileId)).eq('owner_id',row.owner_id).eq('dossier_id',row.dossier_id)
    .eq('month',row.month).eq('version',row.version).eq('state','pending').maybeSingle());
  check(ticket && Date.parse(ticket.created_at)>Date.now()-2*HOUR,'conflict',409);
  const store=await bucket(db,false);
  const content=data(await store.download(pathFor(row,ticket)));
  check(content.size===ticket.size && content.size<=B.MAX,'invalid_file');
  const sha256=B.validateBytes(Buffer.from(await content.arrayBuffer()),ticket);
  return {...B.ticket(ticket),id:ticket.id,createdAt:ticket.created_at,sha256};
}
async function execute(db, user, body) {
  const admin=user===null;
  if(body.action==='ready') {
    const checks=await Promise.all([[MONTHS,'estimate_totals'],[UPLOADS,'state'],['accounting_history','version']].map(
      ([name,field])=>db.from(name).select(field,{head:true}).limit(1)));
    return {ready:checks.every(r=>!r.error)};
  }
  if(body.action==='index') return index(db,user);
  const id=B.id(body.dossierId), month=B.period(body.month);
  let query=db.from('dossiers').select('id,user_id').eq('id',id);
  if(!admin) query=query.eq('user_id',user);
  const dossier=data(await query.maybeSingle());
  check(dossier?.user_id && (admin || dossier.user_id===user),'not_found',404);
  const scoped=q=>q.eq('dossier_id',id).eq('owner_id',dossier.user_id).eq('month',month);
  const row=data(await scoped(db.from(MONTHS).select('*')).maybeSingle()) || B.empty(dossier,month);
  if(body.action==='get') return B.present(row,admin);
  if(body.action==='file') {
    const fileId=B.id(body.fileId);
    const file=row.files.find(f=>f.id===fileId);
    check(file,'not_found',404);
    const store=await bucket(db,false);
    const {signedUrl}=data(await store.createSignedUrl(pathFor(row,file),60,{download:true}));
    return {url:signedUrl,type:B.media(file.name)};
  }
  B.authorize(row,body,admin);
  if(body.action==='reserve') return reserve(db,row,body);
  const file=body.action==='attach' ? await verify(db,row,body) : null;
  const next=B.transition(row,body,admin,file);
  const change=row.version===0
    ? db.from(MONTHS).insert(next)
    : scoped(db.from(MONTHS).update(next)).eq('version',row.version);
  const result=data(await change.select('*').maybeSingle());
  check(result,'conflict',409);
  if(body.action==='remove') {
    // Database committed first. A failed deletion can be retried by cleanup().
    try { data(await (await bucket(db,false)).remove([pathFor(row,{id:body.fileId})])); }
    catch {console.warn('Accounting object removal deferred');}
  }
  return B.present(result,admin);
}
async function accounting(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  try {
    check(req.method==='POST','invalid',405);
    check(/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''),'invalid',415);
    check(!req.headers['sec-fetch-site'] || req.headers['sec-fetch-site']==='same-origin','unauthorized',403);
    check(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,'unavailable',503);
    const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,
      {auth:{persistSession:false,autoRefreshToken:false}});
    const body=req.body;
    check(body && typeof body==='object' && !Array.isArray(body));
    let owner;
    if(body.scope==='admin') {
      check(!req.headers.authorization && (await session(req))?.role==='admin','unauthorized',403);
      owner=null;
    } else {
      const token=req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
      check(body.scope==='client' && token,'unauthorized',401);
      const result=await db.auth.getUser(token);
      check(!result.error && result.data?.user?.email_confirmed_at && result.data.user.id,'unauthorized',401);
      owner=result.data.user.id;
    }
    return res.status(200).json(await execute(db,owner,body));
  } catch(e) {
    if(e.accountingError) return res.status(e.status).json({error:e.accountingError});
    // Do not log the financial data, Storage paths, URLs or tokens.
    console.error('Accounting request failed',String(e.code||e.statusCode||'service').slice(0,32));
    return res.status(503).json({error:'unavailable'});
  }
}
module.exports=accounting;
