const locale = document.documentElement.lang;
const isFrench = locale === 'fr';
const checks = document.querySelector('.checklist');
const counter = checks.querySelector('output');
const progress = checks.querySelector('progress');
function updateChecklist() {
  const count = checks.querySelectorAll('input:checked').length;
  progress.value = count;
  counter.textContent = count + (isFrench ? ' sur ' : ' of ') + progress.max;
}
checks.addEventListener('change', updateChecklist);
window.addEventListener('pageshow', updateChecklist);

const player = document.querySelector('.stage');
const playCover = player.querySelector('.cover');
const preview = player.querySelector('video');
playCover.hidden = false;
preview.tabIndex = -1;
playCover.addEventListener('click', () => {
  const onlinePlayer = document.querySelector('#lecteur-youtube');
  if (onlinePlayer && /^https?:$/.test(location.protocol)) {
    player.replaceChildren(onlinePlayer.content.cloneNode(true));
    player.querySelector('iframe').focus();
    return;
  }
  playCover.hidden = true;
  preview.tabIndex = 0;
  preview.focus({preventScroll: true});
  preview.play().catch(() => {
    playCover.hidden = false;
    preview.tabIndex = -1;
    playCover.focus({preventScroll: true});
  });
});

const photoDialog = document.querySelector('dialog');
document.querySelectorAll('.shot').forEach(button => {
  button.addEventListener('click', () => {
    const enlarged = button.querySelector('img').cloneNode();
    enlarged.removeAttribute('loading');
    enlarged.removeAttribute('width');
    enlarged.removeAttribute('height');
    photoDialog.querySelector('.enlargement').replaceChildren(enlarged);
    photoDialog.showModal();
  });
});
photoDialog.addEventListener('click', event => {
  if (event.target === photoDialog) photoDialog.close();
});

const sections = [...document.querySelectorAll('.copy > section:not(.closing)')];
const tableOfContents = document.querySelector('.toc');
const mobileMenu = tableOfContents.querySelector('details');
mobileMenu.addEventListener('click', event => {
  if (event.target.closest('a')) mobileMenu.open = false;
});
function highlightSection() {
  let active;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= window.innerHeight * .34) active = section;
    else break;
  }
  tableOfContents.querySelectorAll('a').forEach(link => {
    if (active && link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
highlightSection();
window.addEventListener('scroll', highlightSection, {passive: true});
window.addEventListener('resize', highlightSection);
