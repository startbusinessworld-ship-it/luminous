(() => {
  const key = 'luminos-project-v1';
  const params = new URLSearchParams(location.search);
  const selected = params.get('plan');
  const chosen = ['formation-1','formation-2'].includes(selected) ? selected : null;
  let draft = {};
  try { draft = JSON.parse(sessionStorage.getItem(key)) || {}; } catch {}
  const saved = window.luminosProgress.read();
  if (saved) {
    const {route,updated,dismissed,...answers} = saved;
    draft = answers;
  }
  function remember(route) {
    try { sessionStorage.setItem(key,JSON.stringify(draft)); } catch {}
    window.luminosProgress.save(draft,route);
  }
  const forms = ['activity-step', 'email-step', 'choice-step'].map(id => document.getElementById(id));
  if (forms[0]) {
    const activity = document.getElementById('activity'), email = document.getElementById('email');
    activity.value = draft.activity || '';
    // Address typed over the opening film (newsletter.js)
    let typed = '';
    try { typed = sessionStorage.getItem('luminos-start-email') || ''; } catch {}
    email.value = typed || draft.email || '';
    const reminder = document.getElementById('reminder');
    reminder.checked = draft.reminder === true;
    let current = 0;
    function show(index) {
      current = index;
      remember(['start','start#email','start#choice'][index]);
      forms.forEach((form, i) => form.hidden = i !== index);
      document.getElementById('progress').textContent = 'Step ' + (index + 1);
      forms[index].querySelector('textarea,input,a').focus();
    }
    forms.slice(0,2).forEach((form,index) => form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!activity.value.trim()) { activity.value=''; show(0); activity.reportValidity(); return; }
      draft = {activity:activity.value.trim(),email:email.value.trim(),reminder:reminder.checked, ...(chosen ? {plan:chosen} : {})};
      try { sessionStorage.setItem(key,JSON.stringify(draft)); } catch { document.getElementById('progress').textContent='Please allow session storage to continue.'; return; }
      if (index === 1) try { sessionStorage.removeItem('luminos-start-email'); } catch {}
      if (index === 1 && !['localhost','127.0.0.1'].includes(location.hostname)) {
        const submit = form.querySelector('button'), back = form.querySelector('.back');
        if (submit.disabled) return;
        submit.disabled = back.disabled = true;
        email.readOnly = true;
        const progress = document.getElementById('progress');
        progress.textContent = 'Saving your email…';
        try {
          const response = await fetch('/api/project-lead', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email:draft.email,activity:draft.activity,reminder:draft.reminder})});
          if (!response.ok || (await response.json()).saved !== true) throw Error();
        } catch {
          progress.textContent = 'Your email could not be saved. Please try again.';
          return;
        } finally {
          submit.disabled = back.disabled = email.readOnly = false;
        }
      }
      if (index === 1 && params.get('service') === 'formation') {
        remember('formation');
        const path = chosen ? '/formation?plan=' + chosen + '&lang=' + document.documentElement.lang : '/formation';
        location.assign(window.luminosChannel?.path(path) || path);
        return;
      }
      show(index+1);
    }));
    document.querySelectorAll('.back').forEach(button => button.onclick = () => show(current-1));
    const resumeKey = new URLSearchParams(location.hash.slice(1)).get('resume');
    if (resumeKey) {
      history.replaceState(null,'',location.pathname);
      fetch('/api/project-lead?action=resume',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:resumeKey})})
        .then(response=>{if(!response.ok) throw Error();return response.json();})
        .then(saved=>{draft={...saved,reminder:true};sessionStorage.setItem(key,JSON.stringify(draft));activity.value=draft.activity;email.value=draft.email;reminder.checked=true;show(2);})
        .catch(()=>{document.getElementById('progress').textContent='Enter your details to continue.';});
    }
    activity.addEventListener('input',()=>{draft.activity=activity.value.trim();remember('start');});
    if (location.hash === '#email' && draft.activity) show(1);
    if (location.hash === '#choice' && draft.email && draft.activity) show(2);
    return;
  }
  const box = document.querySelector('.offer-box');
  if (!box) return;
  const duration = box.querySelector('fieldset');
  if (duration && draft.email && draft.activity) remember('formation');
  if (duration) {
    const books = document.getElementById('books');
    const initial = chosen || draft.plan;
    const requested = [...duration.querySelectorAll('input[name="duration"]')].find(el => el.value === initial);
    if (requested) requested.checked = true;
    const addressStep = document.getElementById('address-step');
    const setStep = plan => {
      if (draft.email) remember(plan ? 'formation#plans' : 'formation');
      addressStep.hidden = plan;
      box.hidden = !plan;
      const heading = document.getElementById(plan ? 'plan-title' : 'address-title');
      heading.tabIndex = -1;
      heading.focus();
    };
    const offices = [...addressStep.querySelectorAll('[name="office"]')];
    offices.forEach(input => {
      input.addEventListener('change',()=>{draft.office=input.value;remember('formation');});
      if (input.value === draft.office) input.checked = true;
    });
    document.getElementById('choose-plan').onclick = () => {
      draft.office = offices.find(input=>input.checked).value;
      try { sessionStorage.setItem(key,JSON.stringify(draft)); } catch {}
      box.querySelector('.service-grid > div:nth-child(2) p').textContent = draft.office === 'own' ? 'Your own address' : 'Included';
      box.querySelectorAll('.luminos-office-benefit').forEach(note => {
        note.hidden = draft.office === 'own';
      });
      setStep(true);
    };
    document.getElementById('change-address').onclick = () => setStep(false);
    const syncPlan = () => {
      const plan = duration.querySelector(':checked').value;
      document.getElementById('second-year-included').hidden = plan !== 'formation-2';
      box.querySelector('.next-plan').dataset.plan = plan;
      if (!box.hidden) {
        draft.plan = plan; draft.accounting = books.checked;
        if (draft.email) remember('formation#plans');
      }
      const monthly = books.checked ? 99 : 0;
      const total = (plan === 'formation-2' ? 2490 : 1490) + monthly;
      document.querySelector('#guarantee-sum span').textContent = 'No company created? USD ' + (plan === 'formation-2' ? '2,490' : '1,490') + ' refunded.';
      document.getElementById('books-scope').hidden = monthly === 0;
      document.getElementById('plan-total').textContent = 'Due today: USD ' + total.toLocaleString('en-US') + (monthly ? ' (includes month 1). Then USD ' + monthly + '/month until cancelled.' : '');
    };
    books.addEventListener('change', syncPlan);
    duration.addEventListener('change', syncPlan);
    if (location.hash === '#plans' && draft.office) {
      books.checked = draft.accounting === true;
      document.getElementById('choose-plan').click();
    }
    syncPlan();
  }
  const buttons = [...box.querySelectorAll('button[data-plan]')], status = box.querySelector('[role=status]');
  buttons.forEach(button => button.onclick = async () => {
    if (button.dataset.plan === 'renewal') { location.assign('/renewal'); return; }
    if (!draft.activity || !draft.email) {
      const plan = button.dataset.plan;
      location.assign(['formation-1','formation-2'].includes(plan) ? '/start?service=formation&plan=' + plan + '&lang=' + document.documentElement.lang : '/start');
      return;
    }
    if (duration) {
      draft.plan = button.dataset.plan;
      draft.accounting = document.getElementById('books').checked;
      try { sessionStorage.setItem(key, JSON.stringify(draft)); } catch {}
    }
    buttons.forEach(b => b.disabled=true); status.textContent='Opening secure checkout…';
    try {
      const response = await fetch('/api/project-checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({plan:button.dataset.plan,lang:document.documentElement.lang,source:window.luminosChannel?.via,ref:(()=>{try{const code=localStorage.getItem('lum_ref'),at=Number(localStorage.getItem('lum_ref_ts')||0);return code&&Date.now()-at<30*864e5?code:undefined}catch{return undefined}})(),email:draft.email,activity:draft.activity,office:draft.office,bookkeeping:document.getElementById('books')?.checked ? 'monthly' : 'none'})});
      if (!response.ok) throw Error();
      const {url}=await response.json();
      if (new URL(url).origin !== 'https://checkout.stripe.com') throw Error();
      window.luminosStep?.('payment');
      location.assign(url);
    } catch { status.textContent='Checkout could not open. Please try again.'; buttons.forEach(b=>b.disabled=false); }
  });
})();

// Service links outside the Hong Kong flow open the page in the visitor's language.
document.querySelectorAll('[data-local-path]').forEach(link => link.addEventListener('click', () => {
  const lang = (document.documentElement.lang || 'en').slice(0, 2);
  link.href = (['fr', 'es', 'zh'].includes(lang) ? '/' + lang : '') + link.dataset.localPath;
}));
