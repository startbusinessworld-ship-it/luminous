(async () => {
  const params = new URLSearchParams(location.hash.slice(1));
  // The order paid in this browser, kept until an account is tied to it (also read by the dashboard after /login).
  if (params.get('session')) try { localStorage.setItem('lum_paid', JSON.stringify({id:params.get('session'), tab:'uploads', at:Date.now()})); } catch {}
  let order = params.get('session');
  try { const kept = JSON.parse(localStorage.getItem('lum_paid') || 'null'); if (kept && Date.now() - kept.at < 7 * 864e5) order = kept.id; } catch {}
  const forget = () => { order = null; try { localStorage.removeItem('lum_paid'); } catch {} };
  let emailHint = params.get('email');
  const token = params.get('token');
  const tab = params.get('tab') === 'renewal' ? 'renewal' : 'uploads';
  if (token) history.replaceState(null, '', location.pathname);
  if (emailHint) {
    window.luminosProgress?.clear(emailHint);
    sessionStorage.setItem('luminos-payment-email', emailHint);
    history.replaceState(null, '', location.pathname + location.search);
  }
  let expected = emailHint || sessionStorage.getItem('luminos-payment-email') || '';
  const db = supabase.createClient(
  'https://nyqmhhtxqszlffqwjumw.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im55cW1oaHR4cXN6bGZmcXdqdW13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNjExMjMsImV4cCI6MjA4OTgzNzEyM30.ukSPu2axVpGkJ_op42qdROwjmvo0ml83QStPwixU7ls'
);
  const form = document.querySelector('#access');
  const note = document.querySelector('#note');
  const email = document.querySelector('#email');
  const send = document.querySelector('#send');
  const next = document.querySelector('#continue');
  email.value = expected;
  const message = text => { note.textContent = text; };
  if (new URLSearchParams(location.search).has('pending')) {
    document.querySelector('#heading').textContent = 'Your payment is being confirmed';
    message('This page continues by itself, usually within a few seconds. Do not pay again.');
    const id = params.get('session');
    for (const seconds of id ? [0, 2, 3, 5, 8, 12, 15, 15] : []) {
      await new Promise(done => setTimeout(done, seconds * 1000));
      const answer = await fetch('/api/project-confirm?check=1&session_id=' + encodeURIComponent(id)).then(r => r.ok ? r.json() : null).catch(() => null);
      if (answer?.paid) { emailHint = expected = answer.email; break; }
    }
    if (!emailHint) { message('Your bank is taking longer. Do not pay again: you will receive an email as soon as the payment is confirmed.'); return; }
    window.luminosProgress?.clear(emailHint);
    sessionStorage.setItem('luminos-payment-email', emailHint);
    history.replaceState(null, '', location.pathname);
    email.value = emailHint;
    message('');
  }
  // Last step of the purchase counted by visit.js, only when it was started in this tab.
  if (params.get('session') && emailHint) try {
    const run = JSON.parse(sessionStorage.getItem('lum_run'));
    if (run?.seen.includes('payment') && !run.seen.includes('paid')) {
      run.seen.push('paid');
      sessionStorage.setItem('lum_run', JSON.stringify(run));
      navigator.sendBeacon('/api/track', new Blob([JSON.stringify({step:'paid', run:run.id, lang:document.documentElement.lang.slice(0,2), device:matchMedia('(max-width: 760px)').matches ? 'mobile' : 'desktop'})], {type:'application/json'}));
    }
  } catch {}
  async function openDashboard(session) {
    next.disabled = true;
    try {
      const response = await fetch('/api/project-access', {method:'POST',headers:{Authorization:'Bearer ' + session.access_token,'Content-Type':'application/json'},body:JSON.stringify(order ? {session_id:order} : {})});
      if (!response.ok) throw Error();
      const {paid, needsPassword, pending, elsewhere} = await response.json();
      if (pending) { location.replace('/dashboard?tab=uploads'); return; } // the dashboard waits for the confirmation
      if (!paid) forget(); // paid: the dashboard finishes with it
      if (elsewhere) {
        message('This payment is already used by another account. Sign in with that account.');
        form.hidden = false;
        return;
      }
      if (!paid) {
        message('No confirmed payment was found for this email. Use the email from checkout.');
        form.hidden = false;
        return;
      }
      window.luminosProgress?.clear(session.user.email);
      if (needsPassword) {
        next.hidden = true;
        form.hidden = true;
        document.querySelector('#heading').textContent = 'Payment received';
        document.querySelector('#new-email').value = session.user.email;
        const setup = document.querySelector('#create-password');
        setup.hidden = false;
        message('Create a password to access your company file.');
        setup.onsubmit = async event => {
          event.preventDefault();
          const button = setup.querySelector('button');
          button.disabled = true;
          try {
            const field = document.querySelector('#new-password');
            const result = await db.auth.updateUser({password:field.value});
            if (result.error) throw result.error;
            field.value = '';
            sessionStorage.removeItem('luminos-payment-email');
            location.replace('/dashboard?paid=1&tab=' + tab);
          } catch { message('Your password could not be saved. Please try again.'); }
          finally { button.disabled = false; }
        };
        return;
      }
      sessionStorage.removeItem('luminos-payment-email');
      location.replace('/dashboard?paid=1&tab=' + tab);
    } catch {
      message('Your dashboard could not open. Please try again.');
    } finally { next.disabled = false; }
  }
  if (emailHint || token) document.querySelector('#heading').textContent = 'Payment received';
  if (token) {
    next.hidden = false;
    message('Your secure link is ready.');
    next.onclick = async () => {
      next.disabled = true;
      const result = await db.auth.verifyOtp({token_hash:token,type:'email'});
      if (result.error || !result.data.session) {
        message('This link has expired. Request a new link below.');
        next.hidden = true;
        form.hidden = false;
      } else await openDashboard(result.data.session);
      next.disabled = false;
    };
  }
  document.querySelector('#verify-code').onclick = async event => {
    const input = document.querySelector('#otp');
    if (!email.reportValidity() || !input.value.trim()) { input.focus(); return; }
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const result = await db.auth.verifyOtp({email:email.value.trim(),token:input.value.trim(),type:'email'});
      if (result.error || !result.data.session) throw Error();
      await openDashboard(result.data.session);
    } catch { message('Check the code or request a new link.'); }
    finally { button.disabled = false; }
  };
  const {data:{session}} = await db.auth.getSession();
  // An emailed sign-in link can be opened on a device used for another order.
  if (!token && session && (params.has('access_token') || order || !expected || expected.toLowerCase() === session.user.email?.toLowerCase())) {
    next.hidden = false;
    next.onclick = () => openDashboard(session);
    await openDashboard(session);
  } else if (!token) {
    form.hidden = false;
    message('Enter the code from your payment email to create your password and open your company file. If you already have a password, sign in below.');
  }
  send.onclick = async () => {
    if (!email.reportValidity()) return;
    send.disabled = true;
    try {
      const {error} = await db.auth.signInWithOtp({email:email.value.trim(),options:{emailRedirectTo:location.origin+'/resume'}});
      if (error) throw error;
      message('Check your inbox for your secure sign-in link.');
    } catch { message('The email could not be sent. Please try again later.'); }
    finally { send.disabled = false; }
  };
  form.onsubmit = async event => {
    event.preventDefault();
    const password = document.querySelector('#password');
    if (!password.value) { password.focus(); return; }
    const button = form.querySelector('button[type=submit], details button');
    button.disabled = true;
    try {
      const {data,error} = await db.auth.signInWithPassword({email:email.value.trim(),password:password.value});
      if (error) throw error;
      await openDashboard(data.session);
    } catch { message('Check your email and password, or request a secure link.'); }
    finally { button.disabled = false; }
  };
})().catch(() => { document.querySelector('#note').textContent = 'Unable to connect. Please refresh this page.'; });
