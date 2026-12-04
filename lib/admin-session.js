const {createHash,createHmac,timingSafeEqual,scryptSync} = require('node:crypto');
const cookie = '__Host-luminos_admin';
const ttl = 3600;
const digest = value => createHash('sha256').update(value).digest();
const signature = (secret, deadline) => createHmac('sha256',secret).update('admin-session:'+deadline).digest('hex');
module.exports = function authorize(req,res){
  const verifier = '5ac34b5adc0f4726dcdfaace29c2681eafbb308b4a466aa472a4a5b00fa6fecc4a9e5ea783154bca796f7903ce477dcfe2c1ef7042c196ddded1c56ed4b0b1e6';
  const serverKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serverKey) {res.status(503).end(); return false;}
  const secret = createHmac('sha256',serverKey).update('luminos-admin-cookie/v1:'+verifier).digest();
  const set = (value,age) => res.setHeader('Set-Cookie',cookie+'='+value+'; Max-Age='+age+'; Path=/; Secure; HttpOnly; SameSite=Strict');
  if(req.method==='DELETE'){set('',0);res.status(204).end();return false;}
  if(req.method==='POST'){
    const password=req.body?.password;
    if(typeof password!=='string'||password.length>512||!timingSafeEqual(scryptSync(password,'cc3b6aee4d673dbca2fb717c69b22cfc',64),Buffer.from(verifier,'hex'))){res.status(401).end();return false;}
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
