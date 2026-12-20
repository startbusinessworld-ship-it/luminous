const {createHash,createHmac,timingSafeEqual,scryptSync} = require('node:crypto');
const cookie = '__Host-luminos_admin';
const ttl = 8*3600; // one working day
const digest = value => createHash('sha256').update(value).digest();
const signature = (secret, deadline) => createHmac('sha256',secret).update('admin-session:'+deadline).digest('hex');
const verifier = '95b22c6c8def347c459a95cac6b919a670f9c2966f49f7429c71ebeb3a71cbe504fc0e06e6ddc84c57800f2ef4855c3e9a5a10ec01123725c35fb05a1f88f1e5';
const secretKey = serverKey => createHmac('sha256',serverKey).update('luminos-admin-cookie/v1:'+verifier).digest();
// True when the request carries a valid, unexpired admin session cookie.
function hasSession(req){
  const serverKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serverKey) return false;
  const match=(req.headers.cookie||'').match(/(?:^|;\s*)__Host-luminos_admin=(\d{10})\.([a-f0-9]{64})(?:;|$)/);
  return !!match && Number(match[1])>Date.now()/1000 && timingSafeEqual(digest(match[2]),digest(signature(secretKey(serverKey),match[1])));
}
module.exports = function authorize(req,res){
  const serverKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serverKey) {res.status(503).end(); return false;}
  const secret = secretKey(serverKey);
  const set = (value,age) => res.setHeader('Set-Cookie',cookie+'='+value+'; Max-Age='+age+'; Path=/; Secure; HttpOnly; SameSite=Strict');
  if(req.method==='DELETE'){set('',0);res.status(204).end();return false;}
  if(req.method==='POST'){
    const password=req.body?.password;
    if(typeof password!=='string'||password.length>512||!timingSafeEqual(scryptSync(password,'e0f5e37f61e9fd42315808124b440c86',64),Buffer.from(verifier,'hex'))){res.status(401).end();return false;}
    const deadline=String(Math.floor(Date.now()/1000)+ttl);
    set(deadline+'.'+signature(secret,deadline),ttl);
    res.status(204).end();return false;
  }
  if(req.method!=='GET'){res.status(405).end();return false;}
  if(!hasSession(req)){res.status(401).end();return false;}
  if(req.query?.session==='1'){res.status(204).end();return false;}
  return true;
};
module.exports.hasSession = hasSession;
