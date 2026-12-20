// Admin session cookie with two roles:
//  - "admin": the owner's password. Until the admin changes it from the dashboard (Équipe page), it is the
//    original password checked against the verifier below; afterwards a scrypt hash in admin_settings
//    ("admin_password") replaces it. Can do everything.
//  - "staff": the employee password, set by the admin and stored as a scrypt hash ("staff_password").
//    Staff can work on clients but cannot export contacts, pay affiliates or change passwords.
// Each cookie carries a fingerprint of the password hash it was issued for, so changing a password signs
// out every other session of that role.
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
// {admin, staff}: "salt:hash" strings or null. A missing table (before the SQL migration) means no stored
// passwords; any other database error is thrown so a failure never falls back to the original password.
async function stored(fresh) {
  if (!fresh && cache.value && Date.now() - cache.at < 60000) return cache.value;
  const {data, error} = await client().from('admin_settings').select('key,value').in('key',['admin_password','staff_password']);
  if (error && error.code !== '42P01' && error.code !== 'PGRST205') throw error;
  const map = Object.fromEntries((data||[]).map(r => [r.key, r.value]));
  cache = {at: Date.now(), value: {admin: map.admin_password || null, staff: map.staff_password || null}};
  return cache.value;
}
const fingerprint = value => createHash('sha256').update(String(value)).digest('hex').slice(0,16);
const fp = value => value ? fingerprint(value) : '0';
function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return salt+':'+scryptSync(password,salt,64).toString('hex');
}
function checkHash(password, hashed) {
  const [salt, hash] = String(hashed||'').split(':');
  if (!salt || !hash) return false;
  return timingSafeEqual(scryptSync(password,salt,64), Buffer.from(hash,'hex'));
}
const checkOriginal = password => timingSafeEqual(scryptSync(password,'e0f5e37f61e9fd42315808124b440c86',64),Buffer.from(verifier,'hex'));

// True when this is the admin's current password.
async function checkAdmin(password) {
  if (typeof password !== 'string' || !password || password.length > 512) return false;
  const s = await stored(true);
  return s.admin ? checkHash(password, s.admin) : checkOriginal(password);
}

// Returns {role:'admin'|'staff'} for a valid, unexpired session cookie, else null.
async function session(req){
  const serverKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serverKey) return null;
  const secret = secretKey(serverKey);
  const raw = (req.headers.cookie||'').match(/(?:^|;\s*)__Host-luminos_admin=([^;]+)/)?.[1] || '';
  const legacy = raw.match(/^(\d{10})\.([a-f0-9]{64})$/);
  if (legacy) {
    if (!(Number(legacy[1])>Date.now()/1000 && same(legacy[2],legacySignature(secret,legacy[1])))) return null;
    return (await stored()).admin ? null : {role:'admin'};
  }
  const m = raw.match(/^(\d{10})\.(admin|staff)\.([a-f0-9]{16}|0)\.([a-f0-9]{64})$/);
  if (!m || Number(m[1])<=Date.now()/1000 || !same(m[4],signature(secret,m[1],m[2],m[3]))) return null;
  const s = await stored();
  if (m[2]==='staff' ? (!s.staff || fingerprint(s.staff)!==m[3]) : fp(s.admin)!==m[3]) return null;
  return {role:m[2]};
}

// Sets a fresh session cookie for a role, bound to that role's current password.
async function signIn(res, role) {
  const s = await stored(true);
  const print = role === 'staff' ? fingerprint(s.staff) : fp(s.admin);
  const deadline = String(Math.floor(Date.now()/1000)+ttl);
  res.setHeader('Set-Cookie',cookie+'='+deadline+'.'+role+'.'+print+'.'+signature(secretKey(process.env.SUPABASE_SERVICE_ROLE_KEY),deadline,role,print)+'; Max-Age='+ttl+'; Path=/; Secure; HttpOnly; SameSite=Strict');
}

// Used by /api/admin-payments: handles login (POST), logout (DELETE) and the session check for GET.
module.exports = async function authorize(req,res){
  const serverKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serverKey) {res.status(503).end(); return false;}
  if(req.method==='DELETE'){res.setHeader('Set-Cookie',cookie+'=; Max-Age=0; Path=/; Secure; HttpOnly; SameSite=Strict');res.status(204).end();return false;}
  try {
    if(req.method==='POST'){
      const password=req.body?.password;
      if(typeof password!=='string'||!password||password.length>512){res.status(401).end();return false;}
      let role=null;
      if(await checkAdmin(password)) role='admin';
      else { const s=await stored(); if(s.staff&&checkHash(password,s.staff)) role='staff'; }
      if(!role){res.status(401).end();return false;}
      await signIn(res,role);
      res.status(200).json({role});return false;
    }
    if(req.method!=='GET'){res.status(405).end();return false;}
    const s=await session(req);
    if(!s){res.status(401).end();return false;}
    if(req.query?.session==='1'){res.status(200).json(s);return false;}
    req.adminRole=s.role;
    return true;
  } catch {
    res.status(503).end(); return false;
  }
};
module.exports.session = session;
module.exports.signIn = signIn;
module.exports.checkAdmin = checkAdmin;
module.exports.hashPassword = hashPassword;
module.exports.forget = () => { cache = {at: 0, value: null}; };
