// Loads the YouTube player only when the visitor presses play (privacy-enhanced embed).
document.querySelectorAll('.reel-yt').forEach(box => {
  const cover = box.querySelector('.reel-yt-cover');
  const tpl = box.parentElement.querySelector('template.reel-yt-player');
  if (!cover || !tpl) return;
  cover.addEventListener('click', () => {
    box.replaceChildren(tpl.content.cloneNode(true));
    const frame = box.querySelector('iframe');
    if (frame) frame.focus();
  });
});
