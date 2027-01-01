// Earth Defenders: the flying part of the game.
//
// Every object has a position (u, v): u goes across the flight path, v goes along it,
// both from 0 to 1. Held upright, the ship flies up the screen. Held sideways, it flies
// to the right. Only place() and unplace() know the difference, so turning the device
// in the middle of a game keeps everything where it was.
const Defenders = (() => {
  const TUNE = {
    little: { time: 50, every: [1.7, 1.2], speed: [0.15, 0.21], alien: 0.3, hearts: 5, shot: 15, reload: 0.3, grab: 1.7, big: 0.1 },
    captain: { time: 65, every: [0.95, 0.55], speed: [0.22, 0.36], alien: 0.4, hearts: 3, shot: 8, reload: 0.24, grab: 1.2, big: 0.35 },
  };
  const FACT_AT = [0.18, 0.5, 0.82];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  let canvas, c, safe;
  let W = 0, H = 0, S = 1, wide = false, sky = null, dpr = 1;
  let inset = { t: 0, r: 0, b: 0, l: 0 };
  let g = null; // the current flight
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
  function resize() {
    if (!canvas) return;
    const wasWide = wide;
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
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
    const grad = wide ? k.createLinearGradient(W, 0, 0, 0) : k.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, g.m.sky[0]);
    grad.addColorStop(1, g.m.sky[1]);
    k.fillStyle = grad;
    k.fillRect(0, 0, W, H);
    Art.starfield(k, W, H, Math.round((W * H) / 7000));
  }

  // ---------- steering ----------
  // The ship flies a little ahead of a finger so the finger never hides it.
  function steer(e) {
    if (!g || g.paused || g.phase !== 'fly') return;
    const gap = e.pointerType === 'mouse' ? 0 : 62 * S;
    const [u, v] = unplace(e.clientX + (wide ? gap : 0), e.clientY - (wide ? 0 : gap));
    aim(u, v);
  }
  function aim(u, v) {
    g.to.u = clamp(u, 0.08, 0.92);
    g.to.v = clamp(v, 0.09, 0.62);
    if (!g.moved) { g.moved = true; g.on.moved(); }
  }
  const KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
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
      if (g) g.finger = e.pointerId;
      steer(e);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (g && (e.pointerType === 'mouse' || e.pointerId === g.finger)) steer(e);
    });
    window.addEventListener('keydown', (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (KEYS[k] && g && !g.paused) { keys.add(k); e.preventDefault(); }
    });
    window.addEventListener('keyup', (e) => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
    window.addEventListener('blur', () => keys.clear());
    new ResizeObserver(resize).observe(canvas);
  }

  // ---------- flight ----------
  function start(mission, level, on) {
    const T = TUNE[level];
    g = {
      m: mission, T, on, level, t: 0, p: 0, phase: 'fly', paused: false, moved: false, finger: null,
      ship: { u: 0.5, v: 0.2, tilt: 0, safe: 2, hurt: 0, boost: 0, fly: 0 },
      to: { u: 0.5, v: 0.2 },
      hearts: T.hearts, treasure: 0, learned: 0, quiet: 0,
      things: [], shots: [], bits: [],
      stars: Array.from({ length: 46 }, () => ({ u: Math.random(), v: Math.random(), z: rand(0.3, 1) })),
      wait: { hazard: 1.6, shot: 0, treasure: 1, gift: 9, row: 6, star: 0 },
      beat: 0, beats: 0,
    };
    keys.clear();
    resize();
    paintSky();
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
    const dt = Math.min(0.05, (now - last) / 1000);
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
  // Back in the air after a rest: full shields, same place in the mission.
  function refill() {
    g.hearts = g.T.hearts;
    g.ship.safe = 3;
    g.on.hearts(g.hearts, g.T.hearts);
    clearHazards();
    resume();
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    g = null;
    keys.clear();
  }

  const hazard = (o) => o.type === 'rock' || o.type === 'alien';
  function add(type, u, extra = {}) {
    const o = {
      type, u, v: 1.12, u0: u, r: 24 * S, speed: rand(...g.T.speed), hp: 1, t: Math.random() * 6, rot: Math.random() * 6,
      spin: rand(-1, 1), kind: Math.floor(Math.random() * 3), sway: 0, ...extra,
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
  function popThing(o) {
    const [x, y] = place(o.u, o.v);
    if (o.type === 'alien') {
      o.type = 'caught';
      o.t = 0;
      burst(x, y, ['#ffffff', '#bfe9ff'], 7, 4);
      Sound.bubble();
    } else {
      o.gone = true;
      burst(x, y, [g.m.rock[0], g.m.rock[2], '#ffe27a'], 12);
      Sound.pop();
    }
  }
  function clearHazards() {
    for (const o of g.things) if (hazard(o)) popThing(o);
  }

  function spawn(dt) {
    const w = g.wait, T = g.T;
    const ease = T.every[0] + (T.every[1] - T.every[0]) * g.p;
    w.treasure -= dt;
    if (w.treasure <= 0) {
      w.treasure = rand(1.5, 2.6);
      add('treasure', rand(0.12, 0.88), { r: 17 * S, speed: 0.2 });
    }
    if (g.quiet > 0) return; // a calm moment to read or hear the fact

    w.hazard -= dt;
    if (w.hazard <= 0) {
      w.hazard = ease * rand(0.75, 1.25);
      const sway = g.m.id === 'jupiter' ? 0.13 : 0;
      if (Math.random() < T.alien) add('alien', rand(0.16, 0.84), { r: 25 * S, speed: rand(...T.speed) * 0.85, sway: 0.09 });
      else {
        const big = Math.random() < T.big;
        add('rock', rand(0.1, 0.9), { r: (big ? 38 : rand(20, 28)) * S, hp: big ? 2 : 1, sway });
      }
    }
    if (g.m.id === 'saturn' && (w.row -= dt) <= 0) {
      w.row = g.level === 'little' ? 11 : 8;
      const n = 6, hole = Math.floor(Math.random() * (n - 1));
      for (let i = 0; i < n; i++) {
        if (i === hole || i === hole + 1) continue;
        add('rock', (i + 0.5) / n, { r: 17 * S, speed: T.speed[0], v: 1.12 + (i % 2) * 0.03 });
      }
    }
    w.gift -= dt;
    if (w.gift <= 0) {
      w.gift = rand(12, 16);
      add(g.hearts < T.hearts ? 'shield' : 'power', rand(0.2, 0.8), { r: 19 * S, speed: 0.17 });
    }
    w.star -= dt;
    const due = g.learned < 3 && g.p >= FACT_AT[g.learned];
    if (due && w.star <= 0 && !g.things.some((o) => o.type === 'fact')) {
      w.star = 1;
      add('fact', rand(0.28, 0.72), { r: 27 * S, speed: 0.17 });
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
    } else if (o.type === 'power') {
      g.ship.boost = 8;
      burst(x, y, ['#8fc4ff', '#fff'], 10);
      Sound.collect();
    } else if (o.type === 'fact') {
      const text = g.m.facts[g.learned++];
      burst(x, y, ['#ffc62e', '#fff', '#ff8fc0', '#8fe0c8'], 26, 7);
      clearHazards();
      g.quiet = clamp(text.length * 0.082, 4.5, 7.5);
      Sound.fact();
      g.on.fact(text, g.learned, wide && g.ship.u < 0.45); // keep the words off the ship
    }
  }
  function bump(o) {
    const s = g.ship;
    popThing(o);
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

  function update(dt) {
    const s = g.ship, T = g.T;
    g.t += dt;
    if (g.phase === 'fly') keySteer(dt);

    // progress waits whenever the next fact star has not been caught yet
    if (g.phase === 'fly') {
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
        clearHazards();
        Sound.win();
      }
    }

    // ship
    const k = 1 - Math.exp(-dt * 11);
    const du = g.to.u - s.u;
    s.u += du * k;
    s.tilt += (clamp(du * 2.2, -0.4, 0.4) - s.tilt) * Math.min(1, dt * 10);
    if (g.phase === 'leave') {
      s.fly += dt;
      s.v += dt * (0.1 + s.fly * 1.1);
      if (s.fly > 1.5) {
        const { on, treasure } = g;
        pause();
        on.finish(treasure);
        return;
      }
    } else s.v += (g.to.v - s.v) * k;
    s.safe = Math.max(0, s.safe - dt);
    s.hurt = Math.max(0, s.hurt - dt);
    s.boost = Math.max(0, s.boost - dt);

    if (g.phase === 'fly') {
      spawn(dt);
      g.wait.shot -= dt;
      if (g.wait.shot <= 0) {
        g.wait.shot = T.reload;
        for (const d of s.boost > 0 ? [-0.16, 0, 0.16] : [0]) g.shots.push({ u: s.u, v: s.v + 0.05, du: d });
      }
      // music
      g.beat -= dt;
      if (g.beat <= 0) {
        g.beat += 0.3;
        Sound.beat(g.beats++, MISSIONS.indexOf(g.m) - 2);
      }
    }

    const [sx, sy] = place(s.u, s.v);
    for (const b of g.shots) {
      b.v += dt * 1.15;
      b.u += b.du * dt;
      if (b.v > 1.05) b.gone = true;
    }
    for (const o of g.things) {
      o.t += dt;
      o.rot += o.spin * dt;
      if (o.type === 'caught') { o.v += dt * 0.28; if (o.v > 1.2) o.gone = true; continue; }
      o.v -= o.speed * dt;
      if (o.sway) o.u = clamp(o.u0 + Math.sin(o.t * 1.5) * o.sway, 0.06, 0.94);
      const [x, y] = place(o.u, o.v);
      const d = Math.hypot(x - sx, y - sy);
      if (hazard(o)) {
        for (const b of g.shots) {
          if (b.gone || o.gone || o.v > 1.02) continue;
          const [bx, by] = place(b.u, b.v);
          if (Math.hypot(x - bx, y - by) < o.r + T.shot * S) {
            b.gone = true;
            if (--o.hp <= 0) { popThing(o); break; }
            burst(bx, by, [g.m.rock[2]], 4, 3);
          }
        }
        if (hazard(o) && !o.gone && g.phase === 'fly' && d < o.r * 0.85 + 21 * S) { bump(o); if (g.paused) return; }
        // Anything that slips past is stopped by Earth's shield, so nobody loses for missing one.
        if (hazard(o) && !o.gone && o.v < (g.m.id === 'earth' ? 0.05 : -0.12)) {
          if (g.m.id === 'earth') burst(x, y, ['#bfe9ff', '#ffffff'], 8, 4);
          o.gone = true;
        }
      } else {
        const reach = (o.r + 24 * S) * T.grab;
        if (d < reach * 1.9 && d > 1) {
          const pull = (dt * 3.2 * (1 - d / (reach * 2.2)));
          o.u += (s.u - o.u) * pull;
          o.v += (s.v - o.v) * pull;
        }
        if (d < reach * 0.8 && !o.gone) take(o, x, y);
        if (o.v < -0.12) o.gone = true;
      }
    }
    for (const b of g.bits) {
      b.age += dt;
      b.x += b.dx * dt;
      b.y += b.dy * dt;
      b.dx *= 1 - dt * 2;
      b.dy *= 1 - dt * 2;
    }
    g.things = g.things.filter((o) => !o.gone);
    g.shots = g.shots.filter((b) => !b.gone);
    g.bits = g.bits.filter((b) => b.age < b.life);
    for (const q of g.stars) {
      q.v -= dt * q.z * (calm.matches ? 0.05 : 0.22 + s.fly * 1.2);
      if (q.v < 0) { q.v = 1; q.u = Math.random(); }
    }
  }

  // ---------- drawing ----------
  function drawPlanets() {
    const m = Math.min(W, H);
    if (g.m.id === 'earth') {
      const r = wide ? H * 0.95 : W * 0.95;
      const [x, y] = wide ? [inset.l + 0.06 * W - r, H * 0.55] : [W / 2, H - inset.b - 0.06 * H + r];
      Art.circle(c, x, y, r * 1.06, 'rgba(160,220,255,.18)');
      Art.circle(c, x, y, r * 1.03, 'rgba(160,220,255,.22)');
      Art.planetFast(c, 'earth', x, y, r, wide ? 0.6 - g.t * 0.008 : 0.8 + g.t * 0.008); // our home slowly turns
      return;
    }
    // The planet we are visiting grows as we get closer.
    const e = g.p * g.p * 0.7 + g.p * 0.3;
    const r = m * (0.08 + e * (g.m.id === 'saturn' ? 0.2 : 0.3)) + g.ship.fly * m * 0.04;
    const [x, y] = place(0.5, 0.83);
    Art.planetFast(c, g.m.id, x, y, r);
  }
  function drawWeather() {
    const snow = g.m.id === 'pluto', dust = g.m.id === 'mars', spark = g.m.id === 'sun';
    for (const q of g.stars) {
      const [x, y] = place(q.u + (snow ? Math.sin(g.t + q.z * 20) * 0.02 : 0), q.v);
      if (snow) Art.circle(c, x, y, (1 + q.z * 2.6) * S, 'rgba(255,255,255,.75)');
      else if (dust) Art.circle(c, x, y, (1 + q.z * 3) * S, 'rgba(255,170,120,.35)');
      else if (spark) Art.circle(c, x, y, (1 + q.z * 2.2) * S, 'rgba(255,225,120,.6)');
      else {
        const len = (4 + q.z * (calm.matches ? 2 : 12 + g.ship.fly * 50)) * S;
        c.fillStyle = `rgba(255,255,255,${0.15 + q.z * 0.35})`;
        if (wide) c.fillRect(x, y, len, 1.6);
        else c.fillRect(x, y - len, 1.6, len);
      }
    }
  }
  function draw() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.drawImage(sky, 0, 0, W, H);
    drawPlanets();
    drawWeather();

    if (g.m.id === 'sun') {
      const r = 34 * S;
      const x = W - inset.r - r - 8, y = H - inset.b - r - 8;
      Art.circle(c, x, y, r * 1.1, 'rgba(255,255,255,.22)');
      Art.pic(c, 'garden', x, y, r * 0.85, clamp(g.treasure / 12, 0, 1));
    }
    for (const o of g.things) {
      const [x, y] = place(o.u, o.v);
      if (o.type === 'rock') Art.rock(c, x, y, o.r, o.rot, o.kind, g.m.rock);
      else if (o.type === 'alien') Art.alien(c, x, y, o.r, o.kind, o.t, false);
      else if (o.type === 'caught') Art.alien(c, x, y, o.r * Math.max(0.5, 1 - o.t * 0.15), o.kind, o.t, true);
      else if (o.type === 'fact') Art.factStar(c, x, y, o.r, o.t);
      else {
        Art.circle(c, x, y, o.r * 1.4, 'rgba(255,255,255,.2)');
        Art.pic(c, o.type === 'treasure' ? g.m.treasure : o.type, x, y + Math.sin(o.t * 4) * 2, o.r);
      }
    }
    for (const b of g.shots) {
      const [x, y] = place(b.u, b.v);
      const w = 7 * S, h = 20 * S;
      if (wide) Art.box(c, x - h / 2, y - w / 2, h, w, w / 2, '#fff0a0');
      else Art.box(c, x - w / 2, y - h / 2, w, h, w / 2, '#fff0a0');
    }
    const s = g.ship;
    const [x, y] = place(s.u, s.v);
    const shake = s.hurt > 0 && !calm.matches ? Math.sin(s.hurt * 60) * 5 * S : 0;
    Art.ship(c, x + (wide ? 0 : shake), y + (wide ? shake : 0), 27 * S, (wide ? Math.PI / 2 : 0) + s.tilt, g.t, s.hurt <= 0);
    if (s.safe > 0 || s.boost > 0) {
      c.beginPath();
      c.arc(x, y, 47 * S, 0, Art.TAU);
      c.fillStyle = s.safe > 0 ? 'rgba(159,220,255,.2)' : 'rgba(255,240,160,.14)';
      c.fill();
      c.strokeStyle = s.safe > 0 ? 'rgba(200,238,255,.9)' : 'rgba(255,240,160,.85)';
      c.lineWidth = 3 * S;
      c.stroke();
    }
    for (const b of g.bits) {
      c.globalAlpha = 1 - b.age / b.life;
      if (b.star) {
        c.save();
        c.translate(b.x, b.y);
        c.scale(b.r * 1.5, b.r * 1.5);
        Art.starPath(c, 1);
        c.fillStyle = b.color;
        c.fill();
        c.restore();
      } else Art.circle(c, b.x, b.y, b.r, b.color);
    }
    c.globalAlpha = 1;
  }

  // A still sky behind the menus.
  function backdrop() {
    if (g || !canvas) return;
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const grad = c.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#131a6b');
    grad.addColorStop(1, '#3350d2');
    c.fillStyle = grad;
    c.fillRect(0, 0, W, H);
    Art.starfield(c, W, H, Math.round((W * H) / 6000));
  }

  // For tests: where things are on screen right now.
  function peek() {
    if (!g) return null;
    return {
      wide, p: g.p, hearts: g.hearts, learned: g.learned, treasure: g.treasure, phase: g.phase, paused: g.paused, quiet: g.quiet,
      ship: place(g.ship.u, g.ship.v), uv: [g.ship.u, g.ship.v],
      things: g.things.map((o) => ({ type: o.type, v: o.v, at: place(o.u, o.v) })),
    };
  }

  return { setup, start, pause, resume, refill, stop, backdrop, peek, active: () => !!g && !g.paused };
})();
