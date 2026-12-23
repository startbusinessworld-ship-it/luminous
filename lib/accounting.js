// Period workflow and validation. No client-supplied totals, paths or owner IDs.
const {createHash} = require('node:crypto');
const Estimates=require('./accounting-estimates');
const MAX = 15 * 1024 * 1024;
const TYPES = {pdf:'application/pdf', png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg', csv:'text/csv'};
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const CURRENCIES = new Set(Intl.supportedValuesOf('currency'));
function check(ok, code='invalid', status=400) {
  if (!ok) throw Object.assign(new Error(code), {accountingError:code, status});
}
function id(value) {
  check(typeof value === 'string' && UUID.test(value));
  return value;
}
function period(value, now=Date.now()) {
  const current = new Date(now+8*3600000).toISOString().slice(0,7); // Hong Kong calendar
  check(typeof value === 'string' && /^20\d\d-(0[1-9]|1[0-2])$/.test(value) && value<=current);
  return value;
}
function field(value, max) {
  check(typeof value === 'string' && value.trim().length && value.length<=max && !/[\0-\x08\x0b\x0c\x0e-\x1f]/.test(value));
  return value.trim();
}
function media(name) {
  const ext = name.match(/\.([a-zA-Z]+)$/)?.[1].toLowerCase();
  check(Object.hasOwn(TYPES, ext), 'invalid_file');
  return TYPES[ext];
}
function ticket({name,size,kind}) {
  name=field(name,220);
  check(!/[\\/\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(name) && Number.isSafeInteger(size) && size>0 && size<=MAX, 'invalid_file');
  check(['bank','purchase','sale'].includes(kind));
  media(name);
  return {name,size,kind};
}
function validateBytes(data, file) {
  check(data.length===file.size && data.length>0 && data.length<=MAX,'invalid_file');
  const kind=media(file.name);
  const head=data.subarray(0,12);
  let valid=false;
  if(kind==='application/pdf') valid=head.subarray(0,5).equals(Buffer.from('%PDF-')) && data.subarray(-2048).includes('%%EOF');
  if(kind==='image/png') valid=head.subarray(0,8).toString('hex')==='89504e470d0a1a0a';
  if(kind==='image/jpeg') valid=head.subarray(0,3).toString('hex')==='ffd8ff';
  if(kind==='text/csv') {
    const sample=data.subarray(0,8192).toString('utf8').trimStart();
    valid=!data.includes(0) && !sample.startsWith('<') && /[;,\t]/.test(sample);
  }
  check(valid,'invalid_file');
  return createHash('sha256').update(data).digest('hex');
}
function empty(dossier,month) {
  return {dossier_id:dossier.id,owner_id:dossier.user_id,month,version:0,status:'collecting',
    note:'',no_invoices:false,files:[],entries:[],counts:{bank:0,purchase:0,sale:0},totals:[],estimate_totals:[]};
}
// Keep room for both a draft and its suggested rows in the same API response.
const byteSize=value=>new TextEncoder().encode(JSON.stringify(value)).length;
function summary(row) {
  return {dossierId:row.dossier_id,month:row.month,status:row.status,updatedAt:row.updated_at,
    counts:row.counts,estimateTotals:row.status==='published'?[]:(row.estimate_totals||[]),totals:row.status==='published'?row.totals:[]};
}
function present(row,admin) {
  const {issues,...estimate}=Estimates.estimate(row.files,admin);
  return {...summary(row),...(row.status==='published'?{}:{estimate}),version:row.version,note:row.note,noInvoices:row.no_invoices,
    files:row.files.map(f=>{
      const {id,name,size,kind,createdAt}=f;
      const analysis=Estimates.describe(f);
      analysis.unresolved+=issues.get(id)||0;
      return {id,name,size,kind,createdAt,analysis};
    }),
    entries:admin || row.status==='published'?row.entries:[]};
}
function ledger(items, row) {
  check(Array.isArray(items) && items.length<=5000);
  const sources = new Set(row.files.map(f=>f.id));
  const sums=new Map(), linked=new Set();
  const suggestions=new Map(Estimates.estimate(row.files).entries.map(e=>[e.suggestionId,e.fileId]));
  for(const existing of row.entries) {
    if(existing.suggestionId) suggestions.set(existing.suggestionId,existing.fileId);
  }
  const entries=items.map(item=>{
    check(item && typeof item==='object');
    const {date,kind,currency,fileId}=item;
    check(typeof date==='string' && /^\d{4}-\d\d-\d\d$/.test(date) && date.slice(0,7)===row.month
      && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10)===date);
    check(['income','expense','purchase'].includes(kind) && CURRENCIES.has(currency) && sources.has(fileId));
    const raw=field(item.amount,16);
    check(/^\d{1,12}(\.\d{1,2})?$/.test(raw));
    const [units,decimals='']=raw.split('.');
    const cents=Number(units)*100+Number(decimals.padEnd(2,'0'));
    check(cents>0);
    if (!sums.has(currency)) sums.set(currency,{currency,income:0,purchase:0,expense:0});
    const totals=sums.get(currency);
    totals[kind]+=cents;
    check(Number.isSafeInteger(totals.income+totals.purchase+totals.expense));
    const suggestionId=item.suggestionId;
    if(suggestionId) {
      check(suggestions.get(suggestionId)===fileId && !linked.has(suggestionId));
      linked.add(suggestionId);
    }
    return {date,kind,...(suggestionId?{suggestionId}:{}),description:field(item.description,200),category:field(item.category,60),currency,
      amount:Math.floor(cents/100)+'.'+String(cents%100).padStart(2,'0'),fileId};
  });
  check(byteSize(entries)<=2100000,'limit',413);
  const totals=Array.from(sums.values(),v=>({currency:v.currency,income:v.income/100,purchase:v.purchase/100,expense:v.expense/100}));
  return {entries,totals};
}
const FLOW = {
  client:{reserve:['collecting','requested'],attach:['collecting','requested'],remove:['collecting','requested'],submit:['collecting','requested']},
  admin:{save:['submitted','requested'],request:['submitted','collecting'],publish:['submitted'],reopen:['published']}
};
function authorize(row,body,admin) {
  const actions=admin?FLOW.admin:FLOW.client;
  check(typeof body.action==='string' && Object.hasOwn(actions,body.action),'unauthorized',403);
  check(row.version===body.version && actions[body.action].includes(row.status),'conflict',409);
  if (body.action==='reserve'||body.action==='attach') check(row.files.length<100,'limit');
}
function transition(row,body,admin,verifiedFile) {
  authorize(row,body,admin);
  const next={...row, version:row.version+1, last_action:body.action, totals:[]};
  switch (body.action) {
    case 'attach':
      check(!!verifiedFile);
      check(!row.files.some(f=>f.sha256===verifiedFile.sha256),'duplicate',409);
      const budget=5000-row.files.reduce((n,f)=>n+(f.scan?.rows?.length||0),0);
      const scan=Estimates.sanitize(body.scan,verifiedFile,row.month,budget);
      // Preserve the source even for an extremely verbose statement.
      if(byteSize(row.files)+byteSize(scan)>1450000) {
        scan.unresolved+=scan.rows.length;
        scan.rows=[];
      }
      next.files=[...row.files,{...verifiedFile,scan}];
      break;
    case 'remove':
      check(row.files.some(f=>f.id===id(body.fileId)),'not_found',404);
      check(!row.entries.some(e=>e.fileId===body.fileId),'in_use',409);
      next.files=row.files.filter(f=>f.id!==body.fileId);
      break;
    case 'submit': {
      const hasInvoice=row.files.some(f=>f.kind!=='bank');
      check(row.files.some(f=>f.kind==='bank') && (hasInvoice || body.noInvoices===true));
      next.status='submitted';
      next.no_invoices=!hasInvoice;
      next.note='';
      break;
    }
    case 'request':
      next.note=field(body.note,500);
      next.status='requested';
      break;
    case 'reopen':
      next.status='submitted';
      break;
    case 'save':
    case 'publish': {
      const {entries,totals}=ledger(body.entries,row);
      next.entries=entries;
      if (body.action==='publish') {
        next.status='published';
        next.totals=totals;
      }
      break;
    }
    default:check(false);
  }
  next.counts={bank:0,purchase:0,sale:0};
  for (const f of next.files) next.counts[f.kind]++;
  if (next.counts.purchase+next.counts.sale) next.no_invoices=false;
  next.estimate_totals=next.status==='published'?[]:Estimates.estimate(next.files).totals;
  return next;
}
module.exports={check,id,period,ticket,media,validateBytes,empty,summary,present,authorize,transition,MAX,TYPES};
