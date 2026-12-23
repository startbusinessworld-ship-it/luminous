// Both interfaces use one server contract. Admin uses the existing HttpOnly cookie.
// File bytes go straight to a single private Storage object, never into the CRM feed.
(() => {
  'use strict';
  const fail=code=>{throw Object.assign(new Error(code),{code});};
  const period=({dossierId,month,version})=>({dossierId,month,version});
  function api(sb) {
    async function send(action,args={}) {
      const headers={'Content-Type':'application/json'};
      if(sb) {
        const {data:{session}}=await sb.auth.getSession();
        if(!session?.access_token) fail('unauthorized');
        headers.Authorization='Bearer '+session.access_token;
      }
      const response=await fetch('/api/accounting',{method:'POST',headers,cache:'no-store',
        credentials:sb?'omit':'same-origin',body:JSON.stringify({...args,scope:sb?'client':'admin',action})});
      const result=await response.json().catch(()=>fail('unavailable'));
      if(!response.ok) fail(result.error||'unavailable');
      return result;
    }
    const common={
      index:()=>send('index'),
      get:(dossierId,month)=>send('get',{dossierId,month}),
      async file(state,fileId) {
        const {url,type}=await send('file',{...period(state),fileId});
        const response=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
        if(!response.ok) fail('unavailable');
        return new Blob([await response.arrayBuffer()],{type});
      }
    };
    if(sb) return {...common,
      async upload(state,kind,file) {
        const info=await send('reserve',{...period(state),kind,name:file.name,size:file.size});
        const {error}=await sb.storage.from(info.bucket).uploadToSignedUrl(
          info.path,info.token,file.slice(0,file.size,info.type),{cacheControl:'0',contentType:info.type,upsert:false});
        if(error) fail('unavailable');
        return send('attach',{...period(state),fileId:info.id});
      },
      remove:(s,fileId)=>send('remove',{...period(s),fileId}),
      submit:(s,noInvoices=false)=>send('submit',{...period(s),noInvoices})
    };
    return {...common,
      save:(s,entries)=>send('save',{...period(s),entries}),
      publish:(s,entries)=>send('publish',{...period(s),entries}),
      request:(s,note)=>send('request',{...period(s),note}),
      reopen:s=>send('reopen',period(s))
    };
  }
  window.LuminosBooks={client:sb=>api(sb),admin:()=>api(null)};
})();
