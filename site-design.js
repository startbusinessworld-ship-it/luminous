// Presentation only: business flows remain in their existing page scripts.
document.querySelectorAll('.unified-header .menu-toggle').forEach(button => {
 const menu = document.getElementById(button.getAttribute('aria-controls'));
 if (!menu.querySelector('.bank-nav')) {
   const french = document.documentElement.lang.startsWith('fr');
   const banking = document.createElement('a');
   banking.className = 'bank-nav';
   banking.href = french ? '/comptes-bancaires-hong-kong' : '/hong-kong-business-accounts';
   banking.textContent = french ? 'Comptes bancaires' : 'Business accounts';
   const solutions = menu.querySelector('a[href="/solutions"], a[href="/#services"]');
   if (solutions) solutions.after(banking);
   else menu.append(banking);
 }
 const loginLink=document.createElement('a');
 loginLink.href='/login?mode=login';
 loginLink.textContent=document.documentElement.lang.startsWith('fr')?'Se connecter':'Sign in';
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
