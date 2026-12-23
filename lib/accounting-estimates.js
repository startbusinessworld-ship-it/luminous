// Untrusted, provisional OCR suggestions only. The client's browser never supplies
// authoritative totals. Admin drafts, publication and CSV use a separate ledger.
const currencies = new Set(Intl.supportedValuesOf('currency'));
const text = (s, n) => typeof s === 'string'
  ? s.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,n) : '';
const norm = s => s.normalize('NFKD').toLowerCase().replace(/[^\p{Letter}\p{Number}]/gu,'');
const count = n => Number.isSafeInteger(n) && n>0 ? Math.min(100000,n) : 0;
const cents = value => {
  if (typeof value!=='string' || !/^\d{1,12}(?:\.\d{1,2})?$/.test(value)) return 0;
  const [whole,part='']=value.split('.');
  return Number(whole)*100+Number(part.padEnd(2,'0'));
};
const format = n => Math.floor(n/100)+'.'+String(n%100).padStart(2,'0');
const validDate = (v,month) => typeof v==='string' && /^\d{4}-\d\d-\d\d$/.test(v) &&
  v.slice(0,7)===month && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v;

function sanitize(scan,file,month,budget) {
  const fromBank=file.kind==='bank', input=Array.isArray(scan?.rows)?scan.rows:[];
  let unresolved=count(scan?.unresolved), excluded=count(scan?.excluded);
  if (scan?.incomplete && !unresolved) unresolved++;
  const rows=[];
  for (const r of input) {
    if (rows.length>=budget) { unresolved++; continue; }
    const amount=cents(r?.amount);
    if (!amount || !currencies.has(r.currency) ||
      (!(r.date==='' && !fromBank) && !validDate(r.date,month))) {unresolved++;continue;}
    const kind=fromBank?r.kind:(file.kind==='sale'?'income':'purchase');
    if (!['income','expense','purchase'].includes(kind)) { unresolved++; continue; }
    const description=text(r.description,150) || file.name.slice(0,150);
    if (fromBank && /\b(?:opening balance|closing balance|balance brought forward|internal transfer|own accounts?|virement interne|solde initial|solde final)\b/i.test(description)) {
      excluded++; continue;
    }
    rows.push({date:r.date,kind,description,category:text(r.category,60),currency:r.currency,
      amount:format(amount),reference:text(r.reference,80)});
  }
  if(!rows.length && !unresolved && !excluded) unresolved=1;
  return {rows,unresolved,excluded};
}
function describe(file) {
  const {rows=[],unresolved=1,excluded=0}=file.scan || {};
  const one=rows.length===1?{amount:rows[0].amount,currency:rows[0].currency}:{};
  return {count:rows.length,unresolved,excluded,...one};
}
function key(row) {
  return (row.kind==='income'?'credit':'debit')+'|'+row.currency+'|'+row.amount;
}
function estimate(files,admin=false) {
  const invoices=new Map(), seen=new Map(), bank=[], entries=[];
  let unresolved=0, excluded=0, matched=0;
  const issues=new Map();
  const issue=fileId=>{unresolved++;issues.set(fileId,(issues.get(fileId)||0)+1);};
  for (const file of files) {
    const {rows=[],unresolved:pending=1,excluded:omit=0}=file.scan || {};
    unresolved+=pending; excluded+=omit;
    const isBank=file.kind==='bank';
    rows.forEach((row,i)=>{
      const item={...row,fileId:file.id,suggestionId:file.id+':'+i};
      const k=key(item);
      const ref=norm(row.reference);
      const signature=[isBank?'statement':'invoice',k,row.date,ref,
        !isBank && ref.length>=4 ? '' : norm(row.description)].join('|');
      // Keep recurring lines in one statement. Hold repeated copies across
      // statements or invoices with identical date, amount and description.
      if (seen.has(signature) && seen.get(signature)!==file.id) {issue(file.id);return;}
      seen.set(signature,file.id);
      if(isBank) {bank.push(item);return;}
      if(!invoices.has(k)) invoices.set(k,[]);
      invoices.get(k).push({item,ref,party:norm(item.description)});
      entries.push(item);
    });
  }
  // Pair one bank movement to at most one invoice irrespective of upload order.
  // Equal amounts alone are insufficient. Ambiguous overlaps await human review.
  for(const movement of bank) {
    const candidates=invoices.get(key(movement));
    if(!candidates) {entries.push(movement); continue;}
    const free=candidates.filter(i=>!i.item.matchedFileId);
    if(!free.length) {entries.push(movement);continue;}
    const memo=norm(movement.description);
    const ref=norm(movement.reference);
    const byReference=free.filter(i=>{
      const n=i.ref;
      return n.length>=4 && (n===ref || memo.includes(n));
    });
    const sameParty=free.filter(i=>{
      const n=i.party;
      return n.length>=4 && memo.length>=4 && (memo.includes(n)||n.includes(memo));
    });
    const sameDay=free.filter(i=>i.item.date===movement.date);
    const choices=byReference.length?byReference:sameParty.length?sameParty:sameDay;
    if(choices.length===1) {
      choices[0].item.matchedFileId=movement.fileId;
      matched++;
    } else {
      issue(movement.fileId);
    }
  }
  const sums=new Map(), accepted=[];
  for(const row of entries) {
    const total=sums.get(row.currency)||{currency:row.currency,income:0,purchase:0,expense:0};
    const amount=cents(row.amount);
    if (!Number.isSafeInteger(total.income+total.expense+total.purchase+amount)) {issue(row.fileId);continue;}
    total[row.kind]+=amount;
    sums.set(row.currency,total);
    const {reference,...out}=row;
    if(admin && !out.category) out.category={purchase:'Purchases',income:'Sales',expense:'Expenses'}[row.kind];
    accepted.push(out);
  }
  const totals=Array.from(sums.values(),v=>({currency:v.currency,income:v.income/100,purchase:v.purchase/100,expense:v.expense/100}));
  return {entries:accepted,totals,unresolved,excluded,matched,issues};
}
module.exports={sanitize,describe,estimate};
