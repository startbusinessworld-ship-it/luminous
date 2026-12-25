/* Hong Kong pages: the video guide in "The benefits" (hk-video.css). It plays without sound while it is on screen; its button turns
   the sound on, from the beginning, and gives the player. Without this script, or with reduced motion or data saving, it is a plain player. */
(() => {
const box = document.querySelector('.hk-film'), video = box?.querySelector('video'), button = box?.querySelector('button');
if (!video) return;
if (matchMedia('(prefers-reduced-motion:reduce)').matches || navigator.connection?.saveData) { video.muted = false; return; }
const words = [button.textContent, button.dataset.mute];
let stopped = false, leaving = false;
video.controls = false; video.loop = true; button.hidden = false;
const label = () => { button.textContent = words[video.muted ? 0 : 1]; box.classList.toggle('has-sound', !video.muted); };
const play = () => video.play().catch(() => { video.controls = true; });
function soundOn() { video.muted = false; video.currentTime = 0; video.controls = true; stopped = false; play(); }
button.addEventListener('click', () => { if (video.muted) soundOn(); else video.muted = true; });
video.addEventListener('click', () => { if (!video.controls) soundOn(); });
video.addEventListener('volumechange', label);
/* Paused by the visitor: it stays paused when it comes back on screen */
video.addEventListener('pause', () => { if (!leaving) stopped = true; leaving = false; });
video.addEventListener('play', () => { stopped = false; });
new IntersectionObserver(([e]) => {
  if (e.isIntersecting) { if (!stopped) play(); }
  else if (!video.paused && document.fullscreenElement !== video) { leaving = true; video.pause(); }
}, { threshold: .4 }).observe(video);
})();
