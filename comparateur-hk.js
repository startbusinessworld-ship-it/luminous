(() => {
  const form = document.getElementById('simulateur');
  if (!form) return;
  const fr = document.documentElement.lang === 'fr';
  const money = new Intl.NumberFormat(fr ? 'fr-HK' : 'en-HK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const ticket = form.querySelector('#ticket');
  const orders = form.querySelector('#orders');
  const card = form.querySelector('#card');
  const detail = form.querySelector('#fee-detail');
  const outputs = form.querySelectorAll('[data-net]');
  function calculate() {
    const amount = ticket.valueAsNumber;
    const count = orders.valueAsNumber;
    if (!ticket.validity.valid || !orders.validity.valid || !Number.isFinite(amount) || !Number.isInteger(count)) {
      outputs.forEach(output => { output.textContent = '—'; });
      detail.textContent = fr ? 'Indique un montant valide et un nombre entier de ventes.' : 'Enter a valid amount and a whole number of sales.';
      return;
    }
    const rate = card.value === 'local' ? [330, 278] : [360, 358];
    const cents = Math.round(amount * 100);
    const fees = rate.map((bp, i) => (Math.round(cents * bp / 10000) + [235, 198][i]) * count);
    outputs.forEach((out, i) => { out.textContent = money.format((cents * count - fees[i]) / 100) + ' HKD'; });
    detail.textContent = (fr ? 'Frais totaux sur ces ventes' : 'Total fees across these sales') + ' · Airwallex ' + money.format(fees[0] / 100) + ' HKD · Wise ' + money.format(fees[1] / 100) + ' HKD';
  }
  form.addEventListener('input', calculate);
  calculate();
  const select = document.getElementById('profile');
  function choose() {
    document.querySelectorAll('[data-profile]').forEach(el => { el.hidden = el.dataset.profile !== select.value; });
  }
  select.addEventListener('change', choose);
  choose();
})();
