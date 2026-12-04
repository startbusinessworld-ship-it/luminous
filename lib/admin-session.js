const {createHash,createHmac,timingSafeEqual} = require('node:crypto');
const cookie = '__Host-luminos_admin';
const ttl = 3600;
const digest = value => createHash('sha256').update(value).digest();
const signature = (secret, deadline) => createHmac('sha256',secret).update('admin-session:'+deadline).digest('hex');
module.exports = function authorize(req,res){
  const secret = process.env.LUMINOS_ADMIN_PASSWORD;
  if (!secret || secret.length < 20) {res.status(503).end(); return false;}
  const set = (value,age) => res.setHeader('Set-Cookie',cookie+'='+value+'; Max-Age='+age+'; Path=/; Secure; HttpOnly; SameSite=Strict');
  if(req.method==='DELETE'){set('',0);res.status(204).end();return false;}
  if(req.method==='POST'){
    const password=req.body?.password;
    if(typeof password!=='string'||password.length>512||!timingSafeEqual(digest(password),digest(secret))){res.status(401).end();return false;}
    const deadline=String(Math.floor(Date.now()/1000)+ttl);
    set(deadline+'.'+signature(secret,deadline),ttl);
    res.status(204).end();return false;
  }
  if(req.method!=='GET'){res.status(405).end();return false;}
  const match=(req.headers.cookie||'').match(/(?:^|;\s*)__Host-luminos_admin=(\d{10})\.([a-f0-9]{64})(?:;|$)/);
  if(!match||Number(match[1])<=Date.now()/1000||!timingSafeEqual(digest(match[2]),digest(signature(secret,match[1])))){res.status(401).end();return false;}
  if(req.query?.session==='1'){res.status(204).end();return false;}
  return true;
};
