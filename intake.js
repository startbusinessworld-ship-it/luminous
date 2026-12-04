(() => {
  const key = 'luminos-project-v1';
  let draft = {};
  try { draft = JSON.parse(sessionStorage.getItem(key)) || {}; } catch {}
  const forms = ['activity-step', 'email-step', 'choice-step'].map(id => document.getElementById(id));
  if (forms[0]) {
    const activity = document.getElementById('activity'), email = document.getElementById('email');
    activity.value = draft.activity || ''; email.value = draft.email || '';
    let current = 0;
    function show(index) {
      current = index;
      forms.forEach((form, i) => form.hidden = i !== index);
      document.getElementById('progress').textContent = 'Step ' + (index + 1) + ' of 3';
      forms[index].querySelector('textarea,input,a').focus();
    }
    forms.slice(0,2).forEach((form,index) => form.addEventListener('submit', event => {
      event.preventDefault();
      if (!activity.value.trim()) { activity.value=''; show(0); activity.reportValidity(); return; }
      draft = {activity:activity.value.trim(),email:email.value.trim()};
      try { sessionStorage.setItem(key,JSON.stringify(draft)); } catch { document.getElementById('progress').textContent='Please allow session storage to continue.'; return; }
      show(index+1);
    }));
    document.querySelectorAll('.back').forEach(button => button.onclick = () => show(current-1));
    return;
  }
  const box = document.querySelector('.offer-box');
  if (!box) return;
  const buttons = [...box.querySelectorAll('button')], status = box.querySelector('[role=status]');
  buttons.forEach(button => button.onclick = async () => {
    if (!draft.activity || !draft.email) { location.assign('/start'); return; }
    buttons.forEach(b => b.disabled=true); status.textContent='Opening secure checkout…';
    try {
      const response = await fetch('/api/project-checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({plan:button.dataset.plan,email:draft.email,activity:draft.activity})});
      if (!response.ok) throw Error();
      const {url}=await response.json();
      if (new URL(url).origin !== 'https://checkout.stripe.com') throw Error();
      location.assign(url);
    } catch { status.textContent='Checkout could not open. Please try again.'; buttons.forEach(b=>b.disabled=false); }
  });
})();
