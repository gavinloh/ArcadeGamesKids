// Screens, buttons and the quiz.
{
  const $ = (id) => document.getElementById(id);
  const art = (pic, label = '') => `<canvas data-pic="${pic}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}></canvas>`;
  const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;

  let screen = 'home';
  let mission = MISSIONS[0];
  let quizTries = 0;
  let toSay = '';
  let bannerTimer = 0;

  // ---------- showing things ----------
  function paintAll() {
    for (const el of document.querySelectorAll('canvas[data-pic]')) Art.paint(el);
  }
  function show(id) {
    screen = id;
    for (const el of document.querySelectorAll('.screen')) el.hidden = el.id !== id;
    for (const el of document.querySelectorAll('.sheet')) el.hidden = true;
    clearTimeout(bannerTimer);
    document.body.dataset.screen = id;
    $('hud').hidden = id !== 'play';
    if (id !== 'play') Defenders.backdrop();
    const el = $(id);
    if (el) el.scrollTop = 0;
    paintAll();
    el?.querySelector('h1, h2')?.focus({ preventScroll: true });
  }
  function read(text, force) {
    toSay = text;
    Voice.say(text, force);
  }
  const stickers = () => Store.get('stickers');

  // ---------- menus ----------
  function home() {
    Voice.stop();
    Defenders.stop();
    show('home');
  }
  function missions() {
    Voice.stop();
    Defenders.stop();
    const got = stickers();
    const next = MISSIONS.find((m) => !got[m.id]);
    $('planets').innerHTML = MISSIONS.map((m) => `
      <button data-mission="${m.id}" class="${m === next ? 'next' : ''}">
        ${art(`planet:${m.id}`)}
        <span>${m.name}</span>
        ${got[m.id] ? `<i class="done" role="img" aria-label="Sticker earned">${icon('star')}</i>` : ''}
      </button>`).join('');
    const level = Store.get('level');
    for (const b of document.querySelectorAll('[data-level]')) b.setAttribute('aria-pressed', b.dataset.level === level);
    show('missions');
  }
  function brief(id) {
    mission = MISSIONS.find((m) => m.id === id);
    $('brief-art').innerHTML = art(`planet:${mission.id}`, mission.name);
    $('brief-title').textContent = mission.title;
    $('brief-story').textContent = mission.story;
    $('brief-catch').innerHTML = `<span>${art(mission.treasure)}Catch ${mission.treasureName}</span><span>${art('shape:star')}Find 3 fact stars</span>`;
    show('brief');
    read(`${mission.title}. ${mission.story}`);
  }
  function stickerBook() {
    Voice.stop();
    const got = stickers();
    const n = MISSIONS.filter((m) => got[m.id]).length;
    $('book-count').textContent = n === 6
      ? 'You found all 6 stickers. You are a true Earth Defender!'
      : `You have ${n} of 6 stickers. Tap one to hear its facts.`;
    $('book').innerHTML = MISSIONS.map((m) => got[m.id]
      ? `<button data-facts="${m.id}" class="sticker">${art(`planet:${m.id}`)}<span>${m.name}</span></button>`
      : `<div class="sticker empty">${art(`planet:${m.id}`)}<span>${m.name}</span></div>`).join('');
    $('book-facts').hidden = true;
    show('stickers');
  }
  function bookFacts(id) {
    const m = MISSIONS.find((x) => x.id === id);
    const facts = [...m.facts, m.bonus, ...(m.safety ? [m.safety] : [])];
    $('book-facts').innerHTML = `<h3>${m.name}</h3><ul>${facts.map((f) => `<li>${f}</li>`).join('')}</ul>
      <button class="soft" data-do="listen">${icon('voice')}Listen again</button>`;
    $('book-facts').hidden = false;
    $('book-facts').scrollIntoView({ block: 'nearest' });
    read(facts.join(' '), true);
  }

  // ---------- flying ----------
  function play() {
    Voice.stop();
    $('hud-treasure-art').innerHTML = art(mission.treasure);
    $('hud-planet').innerHTML = art(`planet:${mission.id}`);
    $('fact').hidden = true;
    $('hint').hidden = false;
    show('play');
    Defenders.start(mission, Store.get('level'), {
      moved: () => { $('hint').hidden = true; },
      hearts(n, max) {
        $('hearts').innerHTML = Array.from({ length: max }, (_, i) => `<svg class="${i < n ? '' : 'off'}" aria-hidden="true"><use href="#i-heart"/></svg>`).join('');
        $('hearts').setAttribute('aria-label', `${n} of ${max} shields`);
      },
      treasure: (n) => { $('treasure').textContent = n; },
      progress: (p) => { $('bar').style.transform = `scaleX(${p})`; },
      fact(text, n, low) {
        $('fact').classList.toggle('low', low);
        $('hint').hidden = true;
        $('fact-n').textContent = `Fact star ${n} of 3`;
        $('fact-text').textContent = text;
        $('fact').hidden = false;
        clearTimeout(bannerTimer);
        bannerTimer = setTimeout(() => { if (!$('fact').hidden) read(text); }, 450);
      },
      factDone: () => { $('fact').hidden = true; },
      rest() {
        Voice.stop();
        $('fact').hidden = true;
        $('rest').hidden = false;
        $('rest').querySelector('button').focus();
        read('Your ship needs a little rest. Ready to fly again?');
      },
      finish: quiz,
    });
  }
  function pause() {
    if (screen !== 'play' || !Defenders.active()) return;
    Defenders.pause();
    clearTimeout(bannerTimer);
    Voice.stop();
    $('paused').hidden = false;
    $('paused').querySelector('button').focus();
  }
  function resume() {
    $('paused').hidden = true;
    Defenders.resume();
  }

  // ---------- quiz and sticker ----------
  let caught = 0;
  function quiz(treasure) {
    caught = treasure;
    quizTries = 0;
    Defenders.stop();
    const q = mission.quiz[Store.get('level')];
    const order = q.options.map((o, i) => ({ o, right: i === 0 }));
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    $('quiz-q').textContent = q.q;
    $('quiz-say').textContent = 'Tap a picture to answer.';
    $('answers').innerHTML = order.map(({ o, right }) => `<button data-answer="${right ? 1 : 0}">${art(o[0])}<span>${o[1]}</span></button>`).join('');
    show('quiz');
    read(`You made it! ${q.q} ${order.map(({ o }) => o[1]).join('? ')}?`);
  }
  function answer(b) {
    if (b.dataset.answer === '1') return reward();
    quizTries++;
    b.disabled = true;
    Sound.oops();
    $('quiz-say').textContent = 'Good try! Have another look.';
    read('Good try! Have another look.');
  }
  function reward() {
    const level = Store.get('level');
    const q = mission.quiz[level];
    const first = !stickers()[mission.id];
    Store.set('stickers', { ...stickers(), [mission.id]: true });
    const all = MISSIONS.every((m) => stickers()[m.id]);
    Sound.win();
    $('win-title').textContent = first ? 'You won a sticker!' : 'Great flying!';
    $('win-art').innerHTML = art(`planet:${mission.id}`, `${mission.name} sticker`);
    $('win-yes').textContent = q.yes;
    $('win-count').innerHTML = `<span>${art(mission.treasure)}You caught ${caught} ${caught === 1 ? mission.treasureName.replace(/s$/, '') : mission.treasureName}</span>`;
    const extra = [level === 'captain' ? mission.bonus : '', mission.safety || ''].filter(Boolean);
    $('win-extra').innerHTML = extra.map((t) => `<p>${t}</p>`).join('');
    $('win-extra').hidden = !extra.length;
    const nextUp = MISSIONS[(MISSIONS.indexOf(mission) + 1) % MISSIONS.length];
    $('win-next').innerHTML = all && first ? 'See all my stickers' : `Fly to ${nextUp.id === 'sun' ? 'the Sun' : nextUp.name}`;
    $('win-next').dataset.do = all && first ? 'stickers' : 'next';
    $('win-next').dataset.next = nextUp.id;
    show('win');
    confetti();
    read([q.yes, first ? 'You won a sticker!' : 'Great flying!', ...extra].join(' '));
  }
  function confetti() {
    const colors = ['#ffcf3f', '#f2553d', '#57d6b4', '#ff8fc0', '#ffffff'];
    $('confetti').innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${colors[i % 5]};animation-delay:${(Math.random() * 0.9).toFixed(2)}s;rotate:${Math.round(Math.random() * 360)}deg"></i>`).join('');
  }

  // ---------- buttons ----------
  function toggles() {
    for (const k of ['sound', 'voice']) {
      for (const b of document.querySelectorAll(`[data-toggle="${k}"]`)) {
        const on = Store.get(k);
        b.setAttribute('aria-pressed', on);
        b.innerHTML = icon(on ? k : `${k}-off`);
        if (k === 'voice') b.hidden = !Voice.available;
      }
    }
  }
  const ACTIONS = {
    home, missions, play, pause, resume,
    stickers: stickerBook,
    listen: () => read(toSay, true),
    'listen-brief': () => read(`${mission.title}. ${mission.story}`, true),
    again: () => { $('rest').hidden = true; Voice.stop(); Defenders.refill(); },
    next: (b) => brief(b.dataset.next),
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    Sound.wake();
    if (b.dataset.toggle) {
      const k = b.dataset.toggle;
      Store.set(k, !Store.get(k));
      if (k === 'voice' && !Store.get(k)) Voice.stop();
      toggles();
      return Sound.tap();
    }
    if (b.dataset.answer) return answer(b);
    Sound.tap();
    if (b.dataset.level) {
      Store.set('level', b.dataset.level);
      for (const x of document.querySelectorAll('[data-level]')) x.setAttribute('aria-pressed', x === b);
      return read(LEVELS[b.dataset.level].name);
    }
    if (b.dataset.mission) return brief(b.dataset.mission);
    if (b.dataset.facts) return bookFacts(b.dataset.facts);
    ACTIONS[b.dataset.do]?.(b);
  });
  document.addEventListener('pointerdown', () => Sound.wake());
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' && e.key !== 'p') return;
    if (!$('paused').hidden) resume();
    else pause();
  });
  // Stop everything when the tablet is locked or another app is opened.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    pause();
    Voice.stop();
    Sound.sleep();
  });
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- start ----------
  $('coming').innerHTML = COMING_NEXT.map((x) => `<li class="${x.pic}">${art(x.pic)}<div><b>${x.name}</b><span>${x.about}</span></div></li>`).join('');
  $('levels').innerHTML = Object.entries(LEVELS).map(([id, l]) => `<button data-level="${id}"><b>${l.name}</b><span>${l.ages}</span></button>`).join('');
  toggles();
  Defenders.setup();
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (screen !== 'play') Defenders.backdrop();
      paintAll();
    }, 80);
  });
  show('home');
  document.fonts?.ready.then(paintAll);

  // Lets the app open without internet once it has been visited (only where the browser allows it).
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch { /* not allowed here */ }
  }
}
