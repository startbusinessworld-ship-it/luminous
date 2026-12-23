(async () => {
  const params = new URLSearchParams(location.hash.slice(1));
  const emailHint = params.get('email');
  const token = params.get('token');
  const tab = params.get('tab') === 'renewal' ? 'renewal' : 'uploads';
  if (token) history.replaceState(null, '', location.pathname);
  if (emailHint) {
    window.luminosProgress?.clear(emailHint);
    sessionStorage.setItem('luminos-payment-email', emailHint);
    history.replaceState(null, '', location.pathname + location.search);
  }
  const expected = emailHint || sessionStorage.getItem('luminos-payment-email') || '';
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
    message('Your payment is processing. You will receive an email once it is confirmed.');
    return;
  }
  async function openDashboard(session) {
    next.disabled = true;
    try {
      const response = await fetch('/api/project-access', {method:'POST',headers:{Authorization:'Bearer ' + session.access_token}});
      if (!response.ok) throw Error();
      const {paid, needsPassword} = await response.json();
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
            location.replace('/dashboard?tab=' + tab);
          } catch { message('Your password could not be saved. Please try again.'); }
          finally { button.disabled = false; }
        };
        return;
      }
      sessionStorage.removeItem('luminos-payment-email');
      location.replace('/dashboard?tab=' + tab);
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
  if (!token && session && (params.has('access_token') || !expected || expected.toLowerCase() === session.user.email?.toLowerCase())) {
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
