// Admin session cookie with two roles:
//  - "admin": the owner's password (verifier below). Can do everything.
//  - "staff": the employee password, set by the admin from the dashboard (Équipe page) and stored as a
//    scrypt hash in admin_settings. Staff can work on clients but cannot export contacts, pay affiliates
//    or change the team password. Changing the employee password signs every employee out.
const {createHash,createHmac,timingSafeEqual,scryptSync,randomBytes} = require('node:crypto');
const {createClient} = require('@supabase/supabase-js');
const cookie = '__Host-luminos_admin';
const ttl = 8*3600; // one working day
const digest = value => createHash('sha256').update(value).digest();
const verifier = '95b22c6c8def347c459a95cac6b919a670f9c2966f49f7429c71ebeb3a71cbe504fc0e06e6ddc84c57800f2ef4855c3e9a5a10ec01123725c35fb05a1f88f1e5';
const secretKey = serverKey => createHmac('sha256',serverKey).update('luminos-admin-cookie/v1:'+verifier).digest();
const legacySignature = (secret, deadline) => createHmac('sha256',secret).update('admin-session:'+deadline).digest('hex');
const signature = (secret, deadline, role, fp) => createHmac('sha256',secret).update('admin-session/v2:'+deadline+':'+role+':'+fp).digest('hex');
const same = (a, b) => timingSafeEqual(digest(a), digest(b));

let db;
const client = () => db || (db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {auth:{persistSession:false,autoRefreshToken:false}}));
let cache = {at: 0, value: null};
// "salt:hash" (hex) of the employee password, or null when no employee access is set.
async function staffVerifier(fresh) {
  if (!fresh && Date.now() - cache.at < 60000) return cache.value;
  const {data, error} = await client().from('admin_settings').select('value').eq('key','staff_password').maybeSingle();
  cache = {at: Date.now(), value: error ? null : (data?.value || null)};
  return cache.value;
}
const fingerprint = value => createHash('sha256').update(String(value)).digest('hex').slice(0,16);
function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return salt+':'+scryptSync(password,salt,64).toString('hex');
}
function checkStaff(password, stored) {
  const [salt, hash] = String(stored||'').split(':');
  if (!salt || !hash) return false;
  return timingSafeEqual(scryptSync(password,salt,64), Buffer.from(hash,'hex'));
}

// Returns {role:'admin'|'staff'} for a valid, unexpired session cookie, else null.
async function session(req){
  const serverKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serverKey) return null;
  const secret = secretKey(serverKey);
  const raw = (req.headers.cookie||'').match(/(?:^|;\s*)__Host-luminos_admin=([^;]+)/)?.[1] || '';
  const legacy = raw.match(/^(\d{10})\.([a-f0-9]{64})$/);
  if (legacy) return Number(legacy[1])>Date.now()/1000 && same(legacy[2],legacySignature(secret,legacy[1])) ? {role:'admin'} : null;
  const m = raw.match(/^(\d{10})\.(admin|staff)\.([a-f0-9]{16}|0)\.([a-f0-9]{64})$/);
  if (!m || Number(m[1])<=Date.now()/1000 || !same(m[4],signature(secret,m[1],m[2],m[3]))) return null;
  if (m[2]==='staff') {
    const stored = await staffVerifier();
    if (!stored || fingerprint(stored)!==m[3]) return null;
  }
  return {role:m[2]};
}

// Used by /api/admin-payments: handles login (POST), logout (DELETE) and the session check for GET.
module.exports = async function authorize(req,res){
  const serverKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serverKey) {res.status(503).end(); return false;}
  const secret = secretKey(serverKey);
  const set = (value,age) => res.setHeader('Set-Cookie',cookie+'='+value+'; Max-Age='+age+'; Path=/; Secure; HttpOnly; SameSite=Strict');
  if(req.method==='DELETE'){set('',0);res.status(204).end();return false;}
  if(req.method==='POST'){
    const password=req.body?.password;
    if(typeof password!=='string'||!password||password.length>512){res.status(401).end();return false;}
    let role=null, fp='0';
    if(timingSafeEqual(scryptSync(password,'e0f5e37f61e9fd42315808124b440c86',64),Buffer.from(verifier,'hex'))) role='admin';
    else {
      const stored=await staffVerifier(true);
      if(stored&&checkStaff(password,stored)){role='staff';fp=fingerprint(stored);}
    }
    if(!role){res.status(401).end();return false;}
    const deadline=String(Math.floor(Date.now()/1000)+ttl);
    set(deadline+'.'+role+'.'+fp+'.'+signature(secret,deadline,role,fp),ttl);
    res.status(200).json({role});return false;
  }
  if(req.method!=='GET'){res.status(405).end();return false;}
  const s=await session(req);
  if(!s){res.status(401).end();return false;}
  if(req.query?.session==='1'){res.status(200).json(s);return false;}
  req.adminRole=s.role;
  return true;
};
module.exports.session = session;
module.exports.hashPassword = hashPassword;
module.exports.forgetStaff = () => { cache = {at: 0, value: null}; };
