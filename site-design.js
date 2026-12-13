// Presentation only: business flows remain in their existing page scripts.
document.querySelectorAll('.unified-header .menu-toggle').forEach(button => {
 const menu = document.getElementById(button.getAttribute('aria-controls'));
 if (!menu.querySelector('.bank-nav')) {
   const lang = document.documentElement.lang.slice(0,2);
   const banking = document.createElement('a');
   banking.className = 'bank-nav';
   const bankPage = {fr:'/comptes-bancaires-hong-kong',es:'/es/hong-kong-business-accounts',zh:'/zh/hong-kong-business-accounts'};
   banking.href = bankPage[lang] || '/hong-kong-business-accounts';
   banking.textContent = ({fr:'Comptes bancaires',es:'Cuentas de empresa',zh:'商业账户'})[lang] || 'Business accounts';
   const solutions = menu.querySelector('a[href$="/solutions"], a[href$="#services"]');
   if (solutions) solutions.after(banking);
   else menu.append(banking);
 }
 const loginLink=document.createElement('a');
 loginLink.href='/login?mode=login&lang=' + document.documentElement.lang.slice(0,2);
 loginLink.textContent=({fr:'Se connecter',es:'Iniciar sesión',zh:'登录'})[document.documentElement.lang] || 'Sign in';
 menu.append(loginLink);
 button.addEventListener('click', () => {
  const open = button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('is-open', open);
 });
 menu.addEventListener('click', event => {
  if (event.target.closest('a')) { menu.classList.remove('is-open'); button.setAttribute('aria-expanded', 'false'); }
 });
 document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {menu.classList.remove('is-open');button.setAttribute('aria-expanded','false');button.focus();}
 });
});
