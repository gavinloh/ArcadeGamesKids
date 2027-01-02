// The parts every travelling game shares: the screen, steering, shields, fact friends,
// progress, sparkles and the game loop. Each game (space.js, sea.js) adds its own
// obstacles and drawings.
//
// Every object has a position (u, v): u goes across the path, v goes along it, both
// from 0 to 1. Held upright, the path runs up the screen. Held sideways, it runs to the
// right. Only place() and unplace() know the difference, so turning the device in the
// middle of a game keeps everything where it was.
//
// A game that does not travel (numbers.js, garden.js, dino.js) brings its own update() and tap(),
// and if needed press() for keys or drag() for sliding. It uses only the screen, loop,
// sparkles, shields and pause from here.
const Engine = (() => {
  const FACT_AT = [0.18, 0.5, 0.82];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  let canvas, c, safe;
  let W = 0, H = 0, S = 1, wide = false, sky = null, dpr = 1;
  let inset = { t: 0, r: 0, b: 0, l: 0 };
  let game = null; // the rules and drawings of the game being played
  let g = null; // the trip being played right now
  let raf = 0, last = 0;
  const keys = new Set();

  // ---------- screen ----------
  const topBar = () => inset.t + (wide ? 50 : 0);
  function place(u, v) {
    return wide
      ? [inset.l + v * (W - inset.l), topBar() + u * (H - topBar())]
      : [u * W, H - inset.b - v * (H - inset.b)];
  }
  function unplace(x, y) {
    return wide
      ? [(y - topBar()) / (H - topBar()), (x - inset.l) / (W - inset.l)]
      : [x / W, (H - inset.b - y) / (H - inset.b)];
  }
  function fit() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return false;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    return true;
  }
  function resize() {
    if (!canvas || !fit()) return;
    const wasWide = wide;
    wide = W > H;
    S = clamp(Math.min(W, H) / 400, 0.85, 1.75);
    const p = getComputedStyle(safe);
    inset = { t: parseFloat(p.paddingTop) || 0, r: parseFloat(p.paddingRight) || 0, b: parseFloat(p.paddingBottom) || 0, l: parseFloat(p.paddingLeft) || 0 };
    if (g) {
      paintSky();
      if (wasWide !== wide) g.ship.safe = Math.max(g.ship.safe, 1.5);
      if (!raf) draw();
    }
  }
  function paintSky() {
    sky = document.createElement('canvas');
    sky.width = canvas.width;
    sky.height = canvas.height;
    const k = sky.getContext('2d');
    k.scale(dpr, dpr);
    game.sky(k, E);
  }

  // ---------- steering ----------
  // The ship stays a little ahead of a finger so the finger never hides it.
  function steer(e) {
    if (!g || g.paused || g.phase !== 'fly' || game.tap) return;
    const gap = e.pointerType === 'mouse' ? 0 : 62 * S;
    const [u, v] = unplace(e.clientX + (wide ? gap : 0), e.clientY - (wide ? 0 : gap));
    aim(u, v);
  }
  function aim(u, v) {
    g.to.u = clamp(u, 0.08, 0.92);
    g.to.v = clamp(v, ...game.range);
    if (!g.moved) { g.moved = true; g.on.moved(); }
  }
  const KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
  const keyName = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
  function keySteer(dt) {
    let x = 0, y = 0;
    for (const k of keys) { x += KEYS[k][0]; y += KEYS[k][1]; }
    if (!x && !y) return;
    const q = dt * 0.95;
    if (wide) aim(g.to.u + y * q, g.to.v + x * q * 0.6);
    else aim(g.to.u + x * q, g.to.v - y * q * 0.6);
  }
  function setup() {
    canvas = document.getElementById('stage');
    c = canvas.getContext('2d');
    safe = document.getElementById('safe');
    canvas.addEventListener('pointerdown', (e) => {
      try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      if (!g || g.paused) return;
      g.finger = e.pointerId;
      if (game.tap) return game.tap(e.clientX, e.clientY, E);
      steer(e);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!g || g.paused || (e.pointerType !== 'mouse' && e.pointerId !== g.finger)) return;
      if (game.drag) game.drag(e.clientX, e.clientY, E);
      else steer(e);
    });
    window.addEventListener('keydown', (e) => {
      const k = keyName(e);
      if (g && !g.paused && game.press) {
        if (e.repeat || game.press(k, E)) e.preventDefault(); // holding a key counts once
        return;
      }
      if (KEYS[k] && g && !g.paused) { keys.add(k); e.preventDefault(); }
    });
    window.addEventListener('keyup', (e) => keys.delete(keyName(e)));
    window.addEventListener('blur', () => keys.clear());
    new ResizeObserver(resize).observe(canvas);
  }

  // ---------- starting and stopping ----------
  function start(rules, mission, level, on) {
    game = rules;
    const T = game.tune[level];
    const v = game.range[0] + 0.1;
    g = {
      m: mission, T, on, level, t: 0, p: 0, phase: 'fly', paused: false, moved: false, finger: null,
      ship: { u: 0.5, v, du: 0, tilt: 0, safe: 2, hurt: 0, boost: 0, fly: 0 },
      to: { u: 0.5, v },
      hearts: T.hearts, treasure: 0, learned: 0, quiet: 0,
      things: [], bits: [],
      drift: Array.from({ length: 46 }, () => ({ u: Math.random(), v: Math.random(), z: rand(0.3, 1) })),
      wait: { treasure: 1, gift: 9, star: 0 },
      beat: 0, beats: 0,
    };
    game.begin(g, E); // before resize(), which draws
    keys.clear();
    resize();
    on.hearts(g.hearts, T.hearts);
    on.treasure(0);
    on.progress(0);
    run();
  }
  function run() {
    cancelAnimationFrame(raf);
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    // the first frame can be stamped slightly before run(), so never let time go backwards
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    raf = requestAnimationFrame(frame);
    update(dt);
    if (g) draw();
  }
  function pause() {
    if (!g || g.paused) return;
    g.paused = true;
    keys.clear();
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function resume() {
    if (!g || !g.paused) return;
    g.paused = false;
    run();
  }
  // Moving again after a rest: full shields, same place in the mission.
  function refill() {
    g.hearts = g.T.hearts;
    g.ship.safe = 3;
    g.on.hearts(g.hearts, g.T.hearts);
    clear();
    resume();
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    g = null;
    keys.clear();
  }

  // Make each mission a step harder than the one before. "last" in a game's settings holds
  // the values for its last mission; the first mission keeps the normal ones.
  function climb(missions) {
    const { last: top, ...T } = g.T;
    if (!top) return;
    const step = missions.indexOf(g.m) / (missions.length - 1);
    const mix = (a, b) => (Array.isArray(a) ? a.map((x, i) => mix(x, b[i])) : a + (b - a) * step);
    for (const k of Object.keys(top)) T[k] = mix(T[k], top[k]);
    g.T = T;
  }

  // ---------- things on the path ----------
  // bad: bumps the ship. away: no longer a problem, leaving along the path at this speed.
  function add(type, u, extra = {}) {
    const o = {
      type, u, v: 1.12, u0: u, r: 24 * S, speed: rand(...g.T.speed), hp: 1, t: Math.random() * 6, rot: Math.random() * 6,
      spin: rand(-1, 1), kind: Math.floor(Math.random() * 12), sway: 0, bad: false, away: 0, ...extra,
    };
    g.things.push(o);
    return o;
  }
  function burst(x, y, colors, n, size = 5) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Art.TAU, q = rand(40, 190) * S;
      g.bits.push({ x, y, dx: Math.cos(a) * q, dy: Math.sin(a) * q, life: rand(0.35, 0.75), age: 0, r: rand(0.5, 1) * size * S, color: colors[i % colors.length], star: i % 3 === 0 });
    }
  }
  function clear() {
    for (const o of g.things) if (o.bad) game.remove(o, E);
  }

  function spawn(dt) {
    const w = g.wait, T = g.T;
    w.treasure -= dt;
    if (w.treasure <= 0) {
      w.treasure = rand(...T.treasure);
      add('treasure', rand(0.12, 0.88), { r: game.treasureSize * S, speed: 0.2 * game.pace });
    }
    if (g.quiet > 0) return; // a calm moment to read or hear the fact

    game.spawn(dt, E);
    w.gift -= dt;
    if (w.gift <= 0) {
      w.gift = rand(12, 16);
      add(g.hearts < T.hearts ? 'shield' : game.power, rand(0.2, 0.8), { r: 19 * S, speed: 0.17 * game.pace });
    }
    w.star -= dt;
    const due = g.learned < 3 && g.p >= FACT_AT[g.learned];
    if (due && w.star <= 0 && !g.things.some((o) => o.type === 'fact')) {
      w.star = 1;
      add('fact', rand(0.28, 0.72), { r: game.factSize * S, speed: 0.17 * game.pace });
    }
  }

  function take(o, x, y) {
    o.gone = true;
    if (o.type === 'treasure') {
      g.treasure++;
      burst(x, y, ['#fff', '#ffe27a'], 5, 4);
      Sound.collect();
      g.on.treasure(g.treasure);
    } else if (o.type === 'shield') {
      g.hearts = Math.min(g.T.hearts, g.hearts + 1);
      burst(x, y, ['#f2553d', '#fff'], 10);
      Sound.collect();
      g.on.hearts(g.hearts, g.T.hearts);
    } else if (o.type === 'fact') {
      const text = g.m.facts[g.learned++];
      burst(x, y, ['#ffc62e', '#fff', '#ff8fc0', '#8fe0c8'], 26, 7);
      clear();
      game.met?.(o, E);
      g.quiet = clamp(text.length * 0.082, 4.5, 7.5);
      Sound.fact();
      g.on.fact(text, g.learned, wide && g.ship.u < 0.45); // keep the words off the ship
    } else {
      g.ship.boost = 8;
      burst(x, y, ['#8fc4ff', '#fff'], 10);
      Sound.collect();
    }
  }
  function bump(o) {
    const s = g.ship;
    game.remove(o, E);
    if (s.safe > 0) return;
    g.hearts--;
    s.safe = 2.2;
    s.hurt = 0.5;
    Sound.bump();
    g.on.hearts(g.hearts, g.T.hearts);
    if (g.hearts <= 0) {
      pause();
      draw();
      g.on.rest();
    }
  }

  // ---------- one step of time ----------
  function music(dt) {
    g.beat -= dt;
    if (g.beat > 0) return;
    g.beat += game.beat;
    Sound.beat(g.beats++, game.key(g.m));
  }
  function sparkle(dt) {
    for (const b of g.bits) {
      b.age += dt;
      b.x += b.dx * dt;
      b.y += b.dy * dt;
      b.dx *= 1 - dt * 2;
      b.dy *= 1 - dt * 2;
    }
    g.bits = g.bits.filter((b) => b.age < b.life);
  }
  function finish() {
    const { on, treasure } = g;
    pause();
    on.finish(treasure);
  }
  function update(dt) {
    const s = g.ship, T = g.T;
    g.t += dt;
    if (game.update) {
      music(dt);
      sparkle(dt);
      return game.update(dt, E);
    }
    if (g.phase === 'fly') {
      keySteer(dt);
      // progress waits whenever the next fact has not been found yet
      if (g.quiet > 0) {
        g.quiet -= dt;
        if (g.quiet <= 0) g.on.factDone();
      } else {
        const limit = g.learned < 3 ? FACT_AT[g.learned] : 1;
        g.p = Math.min(limit, g.p + dt / T.time);
        g.on.progress(g.p);
      }
      if (g.p >= 1) {
        g.phase = 'leave';
        clear();
        Sound.win();
      }
    }

    // ship
    const k = 1 - Math.exp(-dt * game.agile);
    s.du = g.to.u - s.u;
    s.u += s.du * k;
    s.tilt += (clamp(s.du * 2.2, -0.4, 0.4) - s.tilt) * Math.min(1, dt * 10);
    if (g.phase === 'leave') {
      s.fly += dt;
      s.v += dt * (0.1 + s.fly * 1.1);
      if (s.fly > 1.5) return finish();
    } else s.v += (g.to.v - s.v) * k;
    s.safe = Math.max(0, s.safe - dt);
    s.hurt = Math.max(0, s.hurt - dt);
    s.boost = Math.max(0, s.boost - dt);

    if (g.phase === 'fly') {
      spawn(dt);
      music(dt);
    }
    game.step?.(dt, E);

    const [sx, sy] = place(s.u, s.v);
    const magnet = game.power === 'magnet' && s.boost > 0 ? 2.4 : 1;
    for (const o of g.things) {
      o.t += dt;
      o.rot += o.spin * dt;
      if (o.away) { o.v += o.away * dt; if (o.v > 1.2) o.gone = true; continue; }
      o.v -= o.speed * dt;
      if (o.sway) o.u = clamp(o.u0 + Math.sin(o.t * 1.5) * o.sway, 0.06, 0.94);
      const [x, y] = place(o.u, o.v);
      const d = Math.hypot(x - sx, y - sy);
      if (o.bad) {
        game.hit?.(o, x, y, E);
        if (o.bad && !o.gone && g.phase === 'fly' && d < o.r * 0.85 + 21 * S) { bump(o); if (g.paused) return; }
        if (o.bad && !o.gone) game.passed?.(o, x, y, E);
      } else if (!o.gone) {
        const reach = (o.r + 24 * S) * T.grab;
        const pullFrom = reach * 1.9 * magnet;
        if (d < pullFrom && d > 1) {
          const pull = Math.min(1, dt * 3.2 * magnet * (1 - d / (pullFrom * 1.16)));
          o.u += (s.u - o.u) * pull;
          o.v += (s.v - o.v) * pull;
        }
        if (d < reach * 0.8) take(o, x, y);
      }
      if (o.v < -0.12) o.gone = true;
    }
    sparkle(dt);
    g.things = g.things.filter((o) => !o.gone);
    for (const q of g.drift) {
      q.v -= dt * q.z * (calm.matches ? 0.05 : 0.22 * game.pace + s.fly * 1.2);
      if (q.v < 0) { q.v = 1; q.u = Math.random(); }
    }
  }

  // ---------- drawing ----------
  function draw() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.drawImage(sky, 0, 0, W, H);
    game.draw(c, E);
    for (const b of g.bits) {
      c.globalAlpha = 1 - b.age / b.life;
      if (b.star) Art.at(c, b.x, b.y, b.r * 1.5, 0, () => { Art.starPath(c, 1); c.fillStyle = b.color; c.fill(); });
      else Art.circle(c, b.x, b.y, b.r, b.color);
    }
    c.globalAlpha = 1;
  }
  // Treasures and gifts sit in a pale circle so they read as "good to catch".
  function drawGift(o, x, y, name) {
    Art.circle(c, x, y, o.r * 1.4, 'rgba(255,255,255,.2)');
    Art.pic(c, name, x, y + Math.sin(o.t * 4) * 2, o.r);
  }
  function drawShield(x, y) {
    const s = g.ship;
    if (s.safe <= 0 && s.boost <= 0) return;
    Art.circle(c, x, y, 47 * S, s.safe > 0 ? 'rgba(159,220,255,.2)' : 'rgba(255,240,160,.14)');
    c.strokeStyle = s.safe > 0 ? 'rgba(200,238,255,.9)' : 'rgba(255,240,160,.85)';
    c.lineWidth = 3 * S;
    c.stroke();
  }

  // A still scene behind the menus.
  function backdrop(rules) {
    if (g || !canvas || !fit()) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    rules.backdrop(c, W, H);
  }

  // For tests: where things are on screen right now.
  function peek() {
    if (!g) return null;
    return {
      wide, p: g.p, hearts: g.hearts, learned: g.learned, treasure: g.treasure, phase: g.phase, paused: g.paused, quiet: g.quiet,
      ship: place(g.ship.u, g.ship.v), uv: [g.ship.u, g.ship.v],
      things: g.things.map((o) => ({ type: o.type, bad: o.bad, v: o.v, at: place(o.u, o.v) })),
      ...game.peek?.(g, E),
    };
  }

  // What each game can see and use.
  const E = {
    get g() { return g; }, get W() { return W; }, get H() { return H; }, get S() { return S; },
    get wide() { return wide; }, get inset() { return inset; }, get calm() { return calm.matches; },
    // left and right on the keyboard, as -1, 0 or 1
    axis: () => [...keys].reduce((x, k) => x + KEYS[k][0], 0),
    place, add, burst, bump, climb, finish, rand, clamp, drawGift, drawShield,
  };
  return { setup, start, pause, resume, refill, stop, backdrop, peek, active: () => !!g && !g.paused };
})();
