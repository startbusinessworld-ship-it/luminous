// "My details" in the client space: contact details and company details, filled in with what we already know and saved by
// the client (lib/client-info.js). `data` is the answer of /api/project-access?companies=1.
const LuminosInfo = (() => {
  const T = {
    en: {title: 'My details', sub: 'Filled in with what we already know. Correct or complete it here, at any time.', you: 'Contact details', first_name: 'First name', last_name: 'Last name', whatsapp: 'WhatsApp number', country: 'Country of residence', choose: 'Choose a country', email: 'Email', emailSub: 'This is your sign-in address. It cannot be changed here.',
      company_name: 'Company name', business_activity: 'Business activity', activityPh: 'What the company sells or does', incorporation_date: 'Incorporation date', dateSub: 'The date on your Certificate of Incorporation.', filed: 'Already registered. Write to us to change it.', later: 'Shown here once the company is registered.', unnamed: 'Unnamed company',
      save: 'Save', saving: 'Saving…', saved: 'Saved.', failed: 'Not saved. Try again in a moment.', fields: 'Fill in every field. The number needs at least 8 digits, with the country code.', date: 'This date does not match your order. Check it on your Certificate of Incorporation.', empty: 'Nothing to save yet.', retry: 'Try again', loadFailed: 'Your details could not be loaded.'},
    fr: {title: 'Mes informations', sub: 'Pré-rempli avec ce que nous savons déjà. Corrigez ou complétez ici, quand vous voulez.', you: 'Vos coordonnées', first_name: 'Prénom', last_name: 'Nom', whatsapp: 'Numéro WhatsApp', country: 'Pays de résidence', choose: 'Choisissez un pays', email: 'E-mail', emailSub: 'C’est votre adresse de connexion. Elle ne se change pas ici.',
      company_name: 'Nom de la société', business_activity: 'Activité', activityPh: 'Ce que vend ou fait la société', incorporation_date: 'Date d’immatriculation', dateSub: 'La date écrite sur votre certificat d’immatriculation.', filed: 'Déjà enregistré. Écrivez-nous pour le modifier.', later: 'S’affiche ici une fois la société immatriculée.', unnamed: 'Société sans nom',
      save: 'Enregistrer', saving: 'Enregistrement…', saved: 'Enregistré.', failed: 'Non enregistré. Réessayez dans un instant.', fields: 'Remplissez tous les champs. Le numéro doit avoir au moins 8 chiffres, avec l’indicatif du pays.', date: 'Cette date ne correspond pas à votre commande. Vérifiez-la sur votre certificat d’immatriculation.', empty: 'Rien à enregistrer pour l’instant.', retry: 'Réessayer', loadFailed: 'Vos informations n’ont pas pu être chargées.'},
    es: {title: 'Mis datos', sub: 'Completado con lo que ya sabemos. Corrígelo o complétalo aquí cuando quieras.', you: 'Datos de contacto', first_name: 'Nombre', last_name: 'Apellidos', whatsapp: 'Número de WhatsApp', country: 'País de residencia', choose: 'Elige un país', email: 'Correo electrónico', emailSub: 'Es tu correo de acceso. No se puede cambiar aquí.',
      company_name: 'Nombre de la empresa', business_activity: 'Actividad', activityPh: 'Lo que vende o hace la empresa', incorporation_date: 'Fecha de constitución', dateSub: 'La fecha que figura en tu certificado de constitución.', filed: 'Ya registrado. Escríbenos para cambiarlo.', later: 'Aparecerá aquí cuando la empresa esté registrada.', unnamed: 'Empresa sin nombre',
      save: 'Guardar', saving: 'Guardando…', saved: 'Guardado.', failed: 'No se ha guardado. Inténtalo en un momento.', fields: 'Rellena todos los campos. El número debe tener al menos 8 cifras, con el prefijo del país.', date: 'Esta fecha no coincide con tu pedido. Compruébala en tu certificado de constitución.', empty: 'Aún no hay nada que guardar.', retry: 'Reintentar', loadFailed: 'No se han podido cargar tus datos.'},
    zh: {title: '我的资料', sub: '已填入我们掌握的信息，您可随时在此更正或补充。', you: '联系方式', first_name: '名', last_name: '姓', whatsapp: 'WhatsApp 号码', country: '居住国家/地区', choose: '请选择国家/地区', email: '电子邮箱', emailSub: '这是您的登录邮箱，无法在此更改。',
      company_name: '公司名称', business_activity: '业务内容', activityPh: '公司销售的产品或提供的服务', incorporation_date: '注册成立日期', dateSub: '公司注册证书上的日期。', filed: '已登记。如需更改，请联系我们。', later: '公司注册完成后将在此显示。', unnamed: '未命名公司',
      save: '保存', saving: '正在保存…', saved: '已保存。', failed: '未能保存，请稍后重试。', fields: '请填写所有字段。号码至少 8 位，并包含国家区号。', date: '该日期与您的订单不符，请核对公司注册证书。', empty: '暂无可保存的内容。', retry: '重试', loadFailed: '无法加载您的资料。'}
  };
  const COUNTRIES = 'AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GF GH GM GN GP GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MQ MR MT MU MV MW MX MY MZ NA NC NE NG NI NL NO NP NR NZ OM PA PE PF PG PH PK PL PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VN VU WS XK YE YT ZA ZM ZW'.split(' ');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

  function mount(root, {lang = 'en', api}) {
    let t = T[lang] || T.en, data = null, failed = false, busy = '', note = null;
    const drafts = {}; // what the client typed and has not saved, kept when the page is drawn again
    root.classList.add('acc', 'cos', 'info');
    const countries = () => {
      const names = new Intl.DisplayNames([lang], {type: 'region'});
      return COUNTRIES.map(c => [c, names.of(c)]).sort((a, b) => a[1].localeCompare(b[1], lang));
    };
    const field = (form, key, saved, {hint = '', input = '', control} = {}) => {
      const id = 'info-' + form + '-' + key, value = drafts[form]?.[key] ?? saved;
      return `<div class="fd"><label for="${esc(id)}">${esc(t[key])}</label>${control ? control(id, value) : `<input id="${esc(id)}" name="${key}" value="${esc(value)}" ${input}>`}${hint ? `<small class="mu">${esc(hint)}</small>` : ''}</div>`;
    };
    const fixed = (label, value, hint) => `<div class="fd"><span class="lb">${esc(label)}</span><p>${esc(value || '—')}</p>${hint ? `<small class="mu">${esc(hint)}</small>` : ''}</div>`;
    const foot = form => `<div class="rw"><button class="r" ${busy ? 'disabled' : ''}>${esc(busy === form ? t.saving : t.save)}</button>${note?.form === form ? `<p class="${note.bad ? 'bad' : 'good'}" role="${note.bad ? 'alert' : 'status'}">${esc(t[note.key])}</p>` : ''}</div>`;

    function company(c) {
      const i = c.info, form = c.id || 'first', can = key => i.can.includes(key), day = i.incorporated && new Date(i.incorporated + 'T00:00:00Z').toLocaleDateString(lang === 'en' ? 'en-GB' : lang, {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
      const early = ['payment_confirmed', 'docs_submitted', 'docs_verified', 'filing'].includes(c.stage);
      return `<form class="card" data-form="${esc(form)}" novalidate><h3>${esc(c.name || t.unnamed)}</h3><div class="gr">
        ${can('company_name') ? field(form, 'company_name', i.name, {input: 'maxlength="200" autocomplete="organization"'}) : fixed(t.company_name, i.name, t.filed)}
        ${can('incorporation_date') ? field(form, 'incorporation_date', '', {hint: t.dateSub, input: `type="date" min="1980-01-01" max="${new Date().toISOString().slice(0, 10)}"`}) : fixed(t.incorporation_date, day, day ? '' : early ? t.later : '')}
        ${can('business_activity') ? field(form, 'business_activity', i.activity, {control: (id, value) => `<textarea id="${esc(id)}" name="business_activity" rows="2" maxlength="2000" placeholder="${esc(t.activityPh)}">${esc(value)}</textarea>`}) : i.activity ? fixed(t.business_activity, i.activity) : ''}
        </div>${i.can.length ? foot(form) : ''}</form>`;
    }

    function draw() {
      const head = `<div class="hd"><div><h2>${esc(t.title)}</h2><p class="mu">${esc(t.sub)}</p></div></div>`;
      if (!data) { root.innerHTML = head + (failed ? `<div class="card"><p role="alert">${esc(t.loadFailed)}</p><button type="button" data-reload>${esc(t.retry)}</button></div>` : '<p class="mu" role="status">…</p>'); return; }
      const p = data.profile;
      // A company still waiting for its form is filled in under "New company".
      const companies = data.companies.filter(c => c.info && (c.info.can.length || c.name) && !(data.creation.state === 'open' && c.id === data.creation.id));
      root.innerHTML = head + `<form class="card" data-form="you" novalidate><h3>${esc(t.you)}</h3><div class="gr">
        ${field('you', 'first_name', p.first_name, {input: 'maxlength="80" autocomplete="given-name"'})}${field('you', 'last_name', p.last_name, {input: 'maxlength="80" autocomplete="family-name"'})}
        ${field('you', 'whatsapp', p.whatsapp, {input: 'type="tel" maxlength="40" autocomplete="tel" placeholder="+33 6 12 34 56 78"'})}
        ${field('you', 'country', p.country, {control: (id, value) => `<select id="${id}" name="country" autocomplete="country"><option value="">${esc(t.choose)}</option>${countries().map(([c, n]) => `<option value="${c}" ${c === value ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`})}
        ${fixed(t.email, p.email, t.emailSub)}</div>${foot('you')}</form>` + companies.map(company).join('');
    }

    root.addEventListener('input', e => { const form = e.target.closest('[data-form]')?.dataset.form; if (form && e.target.name) (drafts[form] ||= {})[e.target.name] = e.target.value; });
    root.addEventListener('click', e => { if (e.target.closest('[data-reload]')) { failed = false; draw(); api.reload(); } });
    root.addEventListener('submit', async e => {
      e.preventDefault();
      if (busy) return;
      const form = e.target.dataset.form, fields = Object.fromEntries(new FormData(e.target));
      busy = form; note = null; draw();
      try {
        const answer = await api.save(form === 'you' ? {do: 'save_info', fields} : {do: 'save_company_info', company: form === 'first' ? null : form, fields});
        delete drafts[form]; data = answer; note = {form, key: 'saved'};
        busy = ''; draw(); api.saved(answer);
      } catch (error) {
        drafts[form] = fields; busy = '';
        note = {form, bad: true, key: error.message === 'date' ? 'date' : error.message === 'fields' ? form === 'you' ? 'fields' : 'empty' : 'failed'};
        draw();
      }
      const again = [...root.querySelectorAll('[data-form]')].find(x => x.dataset.form === form);
      again?.querySelector('button').focus({preventScroll: true});
    });
    draw();
    return {
      set(next) { if (busy) return; if (next) data = next; else failed = !data; if (!root.contains(document.activeElement)) draw(); },
      setLang(l) { lang = T[l] ? l : 'en'; t = T[lang]; draw(); }
    };
  }
  return {mount, T};
})();
if (typeof module !== 'undefined') module.exports = LuminosInfo;
