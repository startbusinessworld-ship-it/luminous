// "How it works": five open cards that slide from right to left. They move on by themselves while the section is on
// screen, until the visitor takes over or the last step is reached. Nothing moves by itself with reduced motion.
// In the WhatsApp card two questions are asked and answered by themselves each time the card arrives; the visitor
// picks the others. Texts: scripts/build_home.py and scripts/process_copy.py.
(() => {
  const root = document.querySelector('[data-flow-root]');
  const track = root && root.querySelector('.flow-track');
  if (!track || !('IntersectionObserver' in window)) return;
  const cards = [...track.children];
  const tabs = [...root.querySelectorAll('[data-flow]')];
  const prev = root.querySelector('[data-flow-prev]'), next = root.querySelector('[data-flow-next]');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const last = cards.length - 1;
  let index = -1, auto = !calm, visible = false, held = false, timer;

  const chat = root.querySelector('[data-flow-chat]');
  const chatCard = cards.findIndex(card => card.contains(chat));
  const thread = chat.querySelector('.flow-thread');
  const questions = [...chat.querySelectorAll('.flow-chips button')];
  const link = chat.querySelector('.flow-chips a');
  const hello = thread.innerHTML;
  let asked = 0, busy = false, mine = false, playing = false, clocks = [];

  const left = i => cards[i].offsetLeft - cards[0].offsetLeft;
  const go = i => track.scrollTo({ left: left(Math.min(last, Math.max(0, i))), behavior: calm ? 'instant' : 'smooth' });
  const plan = wait => {
    clearTimeout(timer);
    if (auto && visible && !held && !playing && index < last) timer = setTimeout(() => go(index + 1), wait || (index === chatCard ? 4000 : 6000));
  };
  const takeOver = () => { auto = false; clearTimeout(timer); };
  const set = i => {
    if (i === index) return;
    index = i;
    cards.forEach((card, n) => card.classList.toggle('is-on', n === i));
    tabs.forEach((tab, n) => tab.setAttribute('aria-current', n === i ? 'step' : 'false'));
    prev.disabled = i === 0;
    next.disabled = i === last;
    talk();
    plan();
  };
  track.addEventListener('scroll', () => {
    const x = track.scrollLeft;
    set(cards.reduce((best, _, i) => Math.abs(left(i) - x) < Math.abs(left(best) - x) ? i : best, 0));
  }, { passive: true });
  tabs.forEach((tab, i) => tab.addEventListener('click', () => { takeOver(); go(i); }));
  prev.addEventListener('click', () => { takeOver(); go(index - 1); });
  next.addEventListener('click', () => { takeOver(); go(index + 1); });
  track.addEventListener('keydown', event => {
    const way = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!way) return;
    event.preventDefault();
    takeOver();
    go(index + way);
  });
  track.addEventListener('pointerdown', takeOver);
  track.addEventListener('focusin', takeOver);
  track.addEventListener('wheel', event => { if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) takeOver(); }, { passive: true });
  track.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { held = true; plan(); } });
  track.addEventListener('pointerleave', () => { held = false; plan(); });
  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === width) return;
    width = innerWidth;
    if (index > 0) track.scrollTo({ left: left(index), behavior: 'instant' });
  });

  // The conversation
  const later = (run, ms) => clocks.push(setTimeout(run, ms));
  const say = (kind, text) => {
    const bubble = document.createElement('p');
    bubble.className = kind;
    if (text) bubble.textContent = text; else bubble.innerHTML = '<i></i><i></i><i></i>';
    thread.append(bubble);
    thread.scrollTo({ top: thread.scrollHeight, behavior: calm ? 'instant' : 'smooth' });
    return bubble;
  };
  const ask = (question, then) => {
    if (busy || question.hidden) return;
    busy = true;
    asked++;
    question.hidden = true;
    chat.classList.add('is-busy');
    say('flow-out', question.textContent);
    later(() => {
      const dots = say('flow-in flow-typing');
      dots.setAttribute('aria-hidden', 'true');
      later(() => {
        dots.remove();
        busy = false;
        chat.classList.remove('is-busy');
        if (asked === questions.length) link.hidden = false;
        say('flow-in', question.dataset.answer);
        if (then) then();
      }, 1100);
    }, 450);
  };
  // Starts again from the beginning each time the card arrives, unless the visitor has asked something
  function talk() {
    if (mine || calm) return;
    clocks.forEach(clearTimeout);
    clocks = [];
    playing = visible && index === chatCard;
    if (!playing) return;
    busy = false;
    asked = 0;
    chat.classList.remove('is-busy');
    thread.innerHTML = hello;
    questions.forEach(question => { question.hidden = false; });
    link.hidden = true;
    later(() => ask(questions[0], () => later(() => ask(questions[1], () => { playing = false; plan(); }), 1900)), 900);
  }
  questions.forEach(question => question.addEventListener('click', () => {
    if (busy) return;
    mine = true;
    playing = false;
    clocks.forEach(clearTimeout);
    clocks = [];
    thread.setAttribute('aria-live', 'polite');
    ask(question);
  }));

  new IntersectionObserver(entries => {
    const now = entries[entries.length - 1].isIntersecting;
    if (now === visible) return;
    visible = now;
    if (index < 0) { if (visible) set(0); return; }
    talk();
    plan();
  }, { threshold: .4 }).observe(track);
  new IntersectionObserver(([entry]) => document.documentElement.classList.toggle('on-steps', entry.isIntersecting), { rootMargin: '-80% 0px 0px' }).observe(root);
})();
