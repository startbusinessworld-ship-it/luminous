// Opens the "Set up my company" chooser (Hong Kong / China / visa). Without the dialog
// API the links fall back to the #choose anchor, which still lists the three options.
(() => {
  const dialog = document.getElementById('choose');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-open-chooser]');
    if (!trigger) return;
    event.preventDefault();
    openChooser();
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  // It also opens by itself, once per visit: after 10 seconds spent below the film, when a scroll comes to
  // rest. Never while a video plays, a form is being filled in, or the contact section is on screen.
  // In the middle of the window on every screen, exactly as after a click on "Start now".
  // The section, not the video: on phones the video is enlarged behind the title and sticks out of it.
  const film = document.getElementById('hero');
  const contact = document.getElementById('contact');
  const key = 'chooser-seen';
  let done = false, seconds = 0, rest;
  try { done = !!sessionStorage.getItem(key); } catch (e) {}
  const seen = () => {
    done = true;
    clearInterval(clock);
    try { sessionStorage.setItem(key, 1); } catch (e) {}
  };
  const onScreen = element => {
    const box = element.getBoundingClientRect();
    return box.bottom > 0 && box.top < innerHeight;
  };
  const clock = setInterval(() => { if (!document.hidden && film && !onScreen(film)) seconds++; }, 1000);
  const busy = () => document.hidden || onScreen(film) || (contact && onScreen(contact))
    || document.querySelector('dialog[open]')
    || document.activeElement.matches('input,textarea,select')
    || [...document.querySelectorAll('video')].some(video => !video.paused && !video.ended);
  addEventListener('scroll', () => {
    clearTimeout(rest);
    if (done || !film || seconds < 10) return;
    rest = setTimeout(() => {
      if (done || busy()) return;
      openChooser();
      // No focus ring on the cross: nobody pressed a key
      document.activeElement.blur();
    }, 350);
  }, { passive: true });
  function openChooser() {
    if (dialog.open) dialog.close();
    seen();
    dialog.showModal();
  }
  if (location.hash === '#choose') openChooser();
  else if (done) clearInterval(clock);
})();

// Hero trailer: starts by itself, with sound when the browser allows it. Most browsers refuse sound
// before the visitor has touched the page: it then starts muted and the first tap, click or key turns
// the sound on, from the beginning. The player controls stay hidden until the visitor clicks the video.
(() => {
  const root = document.documentElement;
  const video = document.getElementById('trailer');
  const button = document.querySelector('[data-trailer-sound]');
  if (!video || !button) return;
  const full = () => root.classList.contains('filming');
  const gestures = ['click', 'touchend', 'keydown'];
  const turnOn = button.textContent;
  // Full screen, the button also turns the sound off again. In the page the player controls do that.
  const label = () => {
    const on = !video.muted;
    button.textContent = on ? button.dataset.mute : turnOn;
    button.classList.toggle('is-on', on);
    button.hidden = on && !full();
  };
  const soundOn = () => {
    label();
    gestures.forEach(type => document.removeEventListener(type, onGesture, true));
  };
  const withSound = () => {
    video.muted = false;
    video.currentTime = 0;
    return video.play().then(soundOn);
  };
  const muted = () => {
    video.muted = true;
    label();
    return video.play();
  };
  function onGesture(event) {
    // A scroll gives no permission to play sound; links, buttons and pop-ups keep their own job.
    if (navigator.userActivation && !navigator.userActivation.isActive) return;
    if (event.target.closest && event.target.closest('a,button,input,select,textarea,summary,dialog,video')) return;
    const box = video.getBoundingClientRect();
    if (video.ended || box.bottom < 0 || box.top > innerHeight) return;
    withSound().catch(() => muted().catch(() => {}));
  }
  gestures.forEach(type => document.addEventListener(type, onGesture, true));
  button.addEventListener('click', () => {
    if (!video.muted) { video.muted = true; label(); return; }
    withSound().then(() => { if (!full()) video.focus(); }).catch(() => {});
  });
  // First click on the picture: show the controls (and turn the sound on, or replay, if needed) without
  // pausing. From there the player works as usual. Full screen, a click is sound on, then pause and play.
  const reveal = event => {
    if (video.controls) return;
    event.preventDefault();
    if (video.muted || video.ended) withSound().catch(() => {});
    else if (full()) { if (video.paused) video.play().catch(() => {}); else video.pause(); }
    if (full()) return;
    // After this click is over, so that the browser does not also take it as "pause".
    setTimeout(() => { video.controls = true; }, 0);
  };
  video.style.cursor = 'pointer';
  video.tabIndex = 0;
  video.addEventListener('click', reveal);
  video.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') reveal(event); });
  // While the site is being updated, a page can meet a script newer than itself: then the film simply stays in its place.
  if (!document.querySelector('[data-film-wide]')) root.classList.remove('arriving', 'filming');
  const opening = root.classList.contains('arriving') ? openFullScreen(video, label, soundOn) : null;
  withSound().catch(muted).catch(() => {
    // Autoplay refused altogether (data saver, low power mode): poster and player controls, sound ready.
    if (opening) opening.skip();
    video.muted = false;
    video.controls = true;
    button.hidden = true;
  });
})();

// Full-screen opening (html.arriving, decided in the page head): the film stays in its place in the hero
// but is stretched over the whole window, and scrolling shrinks it back. The hero is pinned meanwhile.
function openFullScreen(video, onChange, soundOn) {
  const root = document.documentElement;
  const hero = document.getElementById('hero');
  const film = document.querySelector('[data-film]');
  const slot = film.parentElement;
  const header = document.querySelector('.site-header');
  const enter = document.querySelector('[data-film-enter]');
  const track = hero.parentElement;
  const mark = document.createElement('div');
  const line = document.createElement('i');
  mark.className = 'film-mark logo';
  mark.setAttribute('aria-hidden', 'true');
  mark.innerHTML = header.querySelector('.logo').innerHTML;
  line.className = 'film-line';
  film.append(mark, line);
  // On phones the film is not cut: the light around it is the film itself, 32 pixels wide and out of focus (home-hub.css).
  const phone = matchMedia('(max-width:680px),(max-height:480px)');
  const wide = film.querySelector('[data-film-wide]');
  const glow = document.createElement('canvas');
  const pen = glow.getContext('2d');
  let painted = 0;
  glow.className = 'film-glow';
  glow.width = 32;
  glow.height = 18;
  film.prepend(glow);
  const paint = now => {
    glow.hidden = !phone.matches;
    if (glow.hidden || now - painted < 60 || video.readyState < 2) return;
    painted = now;
    pen.globalAlpha = .35;
    pen.drawImage(video, 0, 0, 32, 18);
  };

  let run = 0, width = 0, last = scrollY, down = true, touching = false, timer, moving = null, wasFull = null, acted = false, seen = '';
  const ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
  // A bar added by the browser or an extension (Google Translate) pushes the page down or nudges its scroll:
  // the film then starts under that bar, and a few pixels of scroll that nobody asked for do not count.
  const pushed = () => Math.min(120, Math.max(0, document.body.getBoundingClientRect().top + scrollY));
  const nudged = () => !acted && scrollY < 120;
  const draw = () => {
    const p = nudged() ? 0 : Math.min(1, Math.max(0, scrollY / run));
    const bar = pushed();
    const k = ease(p);
    const place = slot.getBoundingClientRect();
    const mix = (from, to) => from + (to - from) * k + 'px';
    film.style.left = mix(-place.left - slot.clientLeft, 0);
    film.style.top = mix(bar - place.top - slot.clientTop, 0);
    film.style.right = film.style.bottom = 'auto';
    film.style.width = mix(root.clientWidth, slot.clientWidth);
    film.style.height = mix(innerHeight - bar, slot.clientHeight);
    film.style.borderRadius = 14 * k + 'px';
    film.classList.toggle('is-docked', p > .5);
    mark.style.opacity = enter.style.opacity = wide.style.opacity = Math.max(0, 1 - p * 4);
    glow.style.opacity = 1 - k;
    if (wasFull !== p < 1) {
      wasFull = p < 1;
      root.classList.toggle('filming', wasFull);
      if (wasFull) { video.controls = false; follow(); }
      onChange();
    }
  };
  // As long as the film is not in its place, it is checked before each picture and never drifts.
  const follow = now => {
    if (!wasFull) return;
    const place = [slot.getBoundingClientRect().top, pushed(), innerHeight, root.clientWidth].join();
    if (place !== seen) { seen = place; draw(); }
    paint(now || 0);
    requestAnimationFrame(follow);
  };
  // On phones the height changes each time the address bar hides: only a new width moves the page.
  const layout = () => {
    if (root.clientWidth !== width) {
      const placed = width && !wasFull;
      width = root.clientWidth;
      run = Math.round(innerHeight * .75);
      // A phone that is turned keeps the film where it was: full screen, or in its place.
      if (placed && scrollY < run) scrollTo({ top: run, behavior: 'instant' });
    }
    hero.style.top = header.offsetHeight + 'px';
    track.style.height = hero.offsetHeight + run + 'px';
    draw();
  };
  const go = (to, ms) => {
    if (to) acted = true;
    const from = scrollY, start = performance.now(), id = moving = {};
    requestAnimationFrame(function step(now) {
      if (moving !== id) return;
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      scrollTo({ top: from + (to - from) * (1 - (1 - t) ** 2), behavior: 'instant' });
      if (t < 1) requestAnimationFrame(step); else moving = null;
    });
  };
  // Never left half way: a small scroll finishes the movement in the same direction.
  const settle = () => {
    clearTimeout(timer);
    timer = setTimeout(() => { if (!touching && !moving && scrollY > 2 && scrollY < run - 2) go(down && !nudged() ? run : 0, nudged() ? 1 : 650); }, 130);
  };
  addEventListener('scroll', () => {
    if (scrollY !== last) down = scrollY > last;
    last = scrollY;
    draw();
    settle();
  }, { passive: true });
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(type => addEventListener(type, () => { acted = true; }, { passive: true, capture: true }));
  addEventListener('wheel', () => { moving = null; }, { passive: true });
  addEventListener('touchstart', () => { touching = true; moving = null; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(type => addEventListener(type, () => { touching = false; settle(); }, { passive: true }));
  enter.addEventListener('click', () => go(run, 1000));
  // "Full screen" on phones: one tap, with the sound, and nothing but the film on the screen. The iPhone only
  // offers that through its own player, which grows when the phone is turned. Elsewhere the screen turns by itself.
  // Without either (some browsers inside apps), the picture lies on its side in the page (home-hub.css).
  const iphone = /iPhone|iPod/.test(navigator.userAgent);
  const isWide = () => root.classList.contains('is-wide');
  const openWide = async () => {
    acted = true;
    moving = null;
    scrollTo({ top: 0, behavior: 'instant' });
    video.muted = false;
    soundOn();
    if (video.paused) video.play().catch(() => {});
    if (iphone) try { return void video.webkitEnterFullscreen(); } catch (e) {}
    root.classList.add('is-wide');
    try {
      await film.requestFullscreen({ navigationUI: 'hide' });
      // Closed again before the browser was ready.
      if (!isWide()) return void document.exitFullscreen();
      await screen.orientation.lock('landscape');
    } catch (e) {}
  };
  // The iPhone pauses the film when its player closes: it goes on in the page.
  video.addEventListener('webkitendfullscreen', () => {
    layout();
    setTimeout(() => { if (!video.ended && wasFull) video.play().catch(() => {}); }, 300);
  });
  const closeWide = () => {
    if (video.webkitDisplayingFullscreen && iphone) video.webkitExitFullscreen();
    if (!isWide()) return;
    root.classList.remove('is-wide');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };
  wide.addEventListener('click', openWide);
  film.querySelector('[data-film-close]').addEventListener('click', closeWide);
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) closeWide(); });
  film.addEventListener('touchmove', event => { if (isWide()) event.preventDefault(); }, { passive: false });
  // Keyboard: moving on to the menu or the page puts the film away.
  document.addEventListener('focusin', event => {
    if (scrollY < run && !film.contains(event.target) && event.target.matches(':focus-visible')) { acted = true; scrollTo({ top: run, behavior: 'instant' }); }
  });
  // The film ends on black: go to the page and put the first picture back.
  video.addEventListener('ended', () => {
    closeWide();
    if (scrollY < run) go(run, 1400);
    video.autoplay = false;
    setTimeout(() => { if (video.ended) { video.load(); video.muted = false; onChange(); } }, 1500);
  });
  video.addEventListener('timeupdate', () => { line.style.transform = `scaleX(${video.currentTime / video.duration || 0})`; });
  // Out of sight, the film waits.
  let waiting = false;
  new IntersectionObserver(entries => {
    if (entries[entries.length - 1].isIntersecting) { if (waiting) video.play().catch(() => {}); waiting = false; }
    else if (!video.paused) { waiting = true; video.pause(); }
  }).observe(film);
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(hero);
  addEventListener('resize', layout);
  addEventListener('load', layout);
  if (document.fonts) document.fonts.ready.then(layout);
  hero.classList.add('is-placed');
  layout();
  return { skip: () => { acted = true; scrollTo({ top: run, behavior: 'instant' }); } };
}

// The header slides away while the visitor goes down the page and comes back on the way up, or with the keyboard.
// It stays during the opening film, and as long as the menu or the languages are open.
(() => {
  const header = document.querySelector('.site-header');
  const hero = document.getElementById('hero');
  if (!header || !hero) return;
  let from = scrollY;
  const show = () => header.classList.remove('is-away');
  addEventListener('scroll', () => {
    const y = scrollY, moved = y - from;
    if (hero.getBoundingClientRect().top > 0) { from = y; show(); return; }
    const away = header.classList.contains('is-away');
    // The turning point follows the finger, so that a trembling hand changes nothing.
    if (away ? moved > 0 : moved < 0) { from = y; return; }
    if (Math.abs(moved) < (away ? 24 : 10)) return;
    from = y;
    if (away) show();
    else if (!header.querySelector('nav.open,details[open],:focus-visible')) header.classList.add('is-away');
  }, { passive: true });
  header.addEventListener('focusin', event => { if (event.target.matches(':focus-visible')) show(); });
})();

// Service cards side by side on phones: the dots follow the finger, and a tap on one goes to its card.
(() => {
  const row = document.querySelector('.hub-grid');
  const dots = [...document.querySelectorAll('.hub-dots button')];
  if (!row || !dots.length) return;
  const cards = [...row.children];
  const place = card => Math.min(card.offsetLeft - cards[0].offsetLeft, row.scrollWidth - row.clientWidth);
  const follow = () => {
    const x = row.scrollLeft;
    const near = cards.reduce((best, card, i) => Math.abs(place(card) - x) < Math.abs(place(cards[best]) - x) ? i : best, 0);
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-on', i === near);
      dot.setAttribute('aria-current', i === near);
    });
  };
  row.addEventListener('scroll', follow, { passive: true });
  addEventListener('resize', follow);
  dots.forEach((dot, i) => dot.addEventListener('click', () => {
    row.scrollTo({ left: place(cards[i]), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }));
})();

// Comparison: "See more" opens the rows under the first one.
(() => {
  const button = document.querySelector('[data-compare-more]');
  if (!button) return;
  const table = button.closest('table');
  button.addEventListener('click', () => {
    const open = table.classList.toggle('is-open');
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? button.dataset.compareLess : button.dataset.compareMore;
    if (!open) table.scrollIntoView({ block: 'nearest' });
  });
})();

// How it works: the steps play one after the other while the section is on screen. Pointing at it
// pauses, choosing a step stops the automatic play. Nothing moves by itself with reduced motion.
// In the WhatsApp step the visitor picks a question and gets the answer; the first one is asked by itself.
(() => {
  const root = document.querySelector('[data-flow-root]');
  if (!root || !('IntersectionObserver' in window)) return;
  const items = [...root.querySelectorAll('.flow-list li')];
  const scenes = [...root.querySelectorAll('.flow-scene')];
  const tabs = [...root.querySelectorAll('.flow-tabs button')];
  const chat = root.querySelector('[data-flow-chat]');
  const duration = 7000;
  let auto = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  let index = 0, visible = false, held = false, left = duration, started = 0, timer;
  const stop = () => {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    left -= performance.now() - started;
  };
  const run = () => {
    stop();
    root.classList.toggle('is-playing', auto);
    root.classList.toggle('is-held', held || !visible);
    if (!auto || held || !visible) return;
    started = performance.now();
    timer = setTimeout(() => { timer = null; show((index + 1) % items.length); }, Math.max(0, left));
  };
  const show = next => {
    stop();
    index = next;
    left = duration;
    items.forEach((item, i) => {
      item.classList.toggle('is-on', i === index);
      item.classList.toggle('is-past', i < index);
      item.querySelector('button').setAttribute('aria-current', i === index ? 'step' : 'false');
    });
    scenes.forEach((scene, i) => scene.classList.toggle('is-on', i === index));
    tabs.forEach((tab, i) => { tab.classList.toggle('is-on', i === index); tab.setAttribute('aria-current', i === index ? 'step' : 'false'); });
    clearTimeout(greeting);
    if (scenes[index] === chat && !asked) greeting = setTimeout(() => ask(questions[0]), 1300);
    run();
  };
  const hold = value => { held = value; run(); };
  root.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') hold(true); });
  root.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') hold(false); });
  root.addEventListener('focusin', event => { if (event.target.matches(':focus-visible')) hold(true); });
  root.addEventListener('focusout', () => hold(false));
  const pick = i => {
    auto = false;
    show(i);
    // On a phone the screen is above the list: bring it back under the eyes
    const stage = root.querySelector('.flow-stage'), box = stage.getBoundingClientRect();
    if (box.top < 0 || box.bottom > innerHeight) stage.scrollIntoView({ block: 'center' });
  };
  items.forEach((item, i) => item.querySelector('button').addEventListener('click', () => pick(i)));
  tabs.forEach((tab, i) => tab.addEventListener('click', () => pick(i)));

  const thread = chat.querySelector('.flow-thread');
  const questions = [...chat.querySelectorAll('.flow-chips button')];
  let asked = 0, busy = false, greeting;
  const say = (kind, text) => {
    const bubble = document.createElement('p');
    bubble.className = kind;
    if (text) bubble.textContent = text; else bubble.innerHTML = '<i></i><i></i><i></i>';
    thread.append(bubble);
    thread.scrollTo({ top: thread.scrollHeight, behavior: 'smooth' });
    return bubble;
  };
  function ask(question) {
    if (busy || question.hidden) return;
    clearTimeout(greeting);
    busy = true;
    asked++;
    question.hidden = true;
    chat.classList.add('is-busy');
    say('flow-out', question.textContent);
    setTimeout(() => {
      const dots = say('flow-in flow-typing', '');
      dots.setAttribute('aria-hidden', 'true');
      setTimeout(() => {
        dots.remove();
        say('flow-in', question.dataset.answer);
        busy = false;
        chat.classList.remove('is-busy');
        if (asked === questions.length) chat.querySelector('.flow-chips a').hidden = false;
      }, 1100);
    }, 450);
  }
  questions.forEach(question => question.addEventListener('click', () => { auto = false; run(); ask(question); }));
  new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible && !root.classList.contains('is-live')) { root.classList.add('is-live'); show(0); } else run();
  }, { threshold: 0.35 }).observe(root);
})();
