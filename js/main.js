// Screens, buttons and the quiz.
{
  const $ = (id) => document.getElementById(id);
  const art = (pic, label = '') => `<canvas data-pic="${pic}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}></canvas>`;
  const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;

  let screen = 'home';
  let game = GAMES.space;
  let mission = game.missions[0];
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
    document.body.dataset.playing = Object.keys(GAMES).find((k) => GAMES[k] === game);
    $('hud').hidden = id !== 'play';
    if (id !== 'play') Engine.backdrop(game.rules);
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
    Engine.stop();
    show('home');
  }
  function missions() {
    Voice.stop();
    Engine.stop();
    const got = stickers();
    const next = game.missions.find((m) => !got[m.id]);
    $('missions-title').textContent = game.pick;
    $('planets').innerHTML = game.missions.map((m) => `
      <button data-mission="${m.id}" class="${m === next ? 'next' : ''}">
        ${art(m.art)}
        <span>${m.name}</span>${m.skill ? `<small>${m.skill}</small>` : ''}
        ${got[m.id] ? `<i class="done" role="img" aria-label="Sticker earned">${icon('star')}</i>` : ''}
      </button>`).join('');
    const level = Store.get('level');
    $('levels').innerHTML = Object.entries(LEVELS).map(([id, l]) => `<button data-level="${id}" aria-pressed="${id === level}"><b>${id === 'captain' ? game.captain : l.name}</b><span>${l.ages}</span></button>`).join('');
    show('missions');
  }
  function brief(id) {
    mission = game.missions.find((m) => m.id === id);
    $('brief-art').innerHTML = art(mission.art, mission.name);
    $('brief-title').textContent = mission.title;
    $('brief-story').textContent = mission.story;
    $('brief-catch').innerHTML = game.goals(mission).map(([p, words]) => `<span>${art(p)}${words}</span>`).join('');
    show('brief');
    read(`${mission.title}. ${mission.story}`);
  }
  function stickerBook() {
    Voice.stop();
    const got = stickers();
    const every = Object.values(GAMES).flatMap((x) => x.missions);
    const n = every.filter((m) => got[m.id]).length;
    $('book-count').textContent = n === every.length
      ? `You found all ${n} stickers. You are a true explorer!`
      : `You have ${n} of ${every.length} stickers. Tap one to hear its facts.`;
    // the game you came from is first
    const order = Object.values(GAMES).sort((a, b) => (b === game) - (a === game));
    $('book').innerHTML = order.map((x) => `<h3>${x.name}</h3><div>${x.missions.map((m) => got[m.id]
      ? `<button data-facts="${m.id}" class="sticker">${art(m.art)}<span>${m.name}</span></button>`
      : `<div class="sticker empty">${art(m.art)}<span>${m.name}</span></div>`).join('')}</div>`).join('');
    $('book-facts').hidden = true;
    show('stickers');
  }
  function bookFacts(id) {
    const m = Object.values(GAMES).flatMap((x) => x.missions).find((x) => x.id === id);
    const facts = [...m.facts, m.bonus, ...(m.tip ? [m.tip] : [])];
    $('book-facts').innerHTML = `<h3>${m.name}</h3><ul>${facts.map((f) => `<li>${f}</li>`).join('')}</ul>
      <button class="soft" data-do="listen">${icon('voice')}Listen again</button>`;
    $('book-facts').hidden = false;
    $('book-facts').scrollIntoView({ block: 'nearest' });
    read(facts.join(' '), true);
  }

  // ---------- flying ----------
  function play() {
    Voice.stop();
    $('hud-treasure-art').innerHTML = art(game.icon(mission));
    $('hud-planet').innerHTML = art(mission.art);
    $('hint').textContent = game.hint;
    $('resume-words').textContent = game.resume;
    $('rest-title').textContent = game.rest || '';
    $('again-words').textContent = game.again || '';
    $('rest-other').textContent = game.other;
    $('fact').hidden = true;
    $('hint').hidden = false;
    show('play');
    Engine.start(game.rules, mission, Store.get('level'), {
      moved: () => { $('hint').hidden = true; },
      say: (text) => read(text),
      hearts(n, max) {
        $('hearts').hidden = !max; // some games have no shields
        $('hearts').innerHTML = Array.from({ length: max }, (_, i) => `<svg class="${i < n ? '' : 'off'}" aria-hidden="true"><use href="#i-heart"/></svg>`).join('');
        $('hearts').setAttribute('aria-label', `${n} of ${max} shields`);
      },
      treasure: (n) => { $('treasure').textContent = n; },
      progress: (p) => { $('bar').style.transform = `scaleX(${p})`; },
      fact(text, n, low) {
        $('fact').classList.toggle('low', low);
        $('hint').hidden = true;
        $('fact-n').textContent = game.fact(n);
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
        read(`${game.rest}. Ready to go again?`);
      },
      finish: quiz,
    });
  }
  function pause() {
    if (screen !== 'play' || !Engine.active()) return;
    Engine.pause();
    clearTimeout(bannerTimer);
    Voice.stop();
    $('paused').hidden = false;
    $('paused').querySelector('button').focus();
  }
  function resume() {
    $('paused').hidden = true;
    Engine.resume();
  }

  // ---------- quiz and sticker ----------
  let caught = 0;
  function quiz(treasure) {
    caught = treasure;
    quizTries = 0;
    Engine.stop();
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
    const all = game.missions.every((m) => stickers()[m.id]);
    Sound.win();
    $('win-title').textContent = first ? 'You won a sticker!' : game.great;
    $('win-art').innerHTML = art(mission.art, `${mission.name} sticker`);
    $('win-yes').textContent = q.yes;
    $('win-count').innerHTML = `<span>${art(game.icon(mission))}${game.score(caught, mission)}</span>`;
    const extra = [level === 'captain' ? mission.bonus : '', mission.tip || ''].filter(Boolean);
    $('win-extra').innerHTML = extra.map((t) => `<p>${t}</p>`).join('');
    $('win-extra').hidden = !extra.length;
    const nextUp = game.missions[(game.missions.indexOf(mission) + 1) % game.missions.length];
    $('win-next').innerHTML = all && first ? 'See all my stickers' : game.next(nextUp);
    $('win-next').dataset.do = all && first ? 'stickers' : 'next';
    $('win-next').dataset.next = nextUp.id;
    $('win-all').textContent = game.all;
    show('win');
    confetti();
    read([q.yes, first ? 'You won a sticker!' : game.great, ...extra].join(' '));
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
    again: () => { $('rest').hidden = true; Voice.stop(); Engine.refill(); },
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
      return read(b.querySelector('b').textContent);
    }
    if (b.dataset.game) { game = GAMES[b.dataset.game]; return missions(); }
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
  $('posters').innerHTML = Object.entries(GAMES).map(([id, x]) => `
    <button class="poster" data-game="${id}" aria-label="Play ${x.name}. ${x.about}">
      ${art(`poster:${id}`)}
      <div><b>${x.name}</b><em>${icon('play')}Play</em></div>
    </button>`).join('');
  toggles();
  Engine.setup();
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (screen !== 'play') Engine.backdrop(game.rules);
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
