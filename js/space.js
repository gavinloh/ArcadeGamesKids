// Earth Defenders: fly a rocket, clear space rocks, and send aliens home in bubbles.
const SpaceGame = {
  // every: seconds between rocks or aliens, at the start and at the end of a mission.
  // rush: how much faster things fly by the end of a mission (0.25 is 25% faster).
  // split: how often a big rock breaks into two small ones (0 is never, 1 is always).
  // sun: the settings for the last mission. Each mission from Earth on is a step closer.
  tune: {
    little: { time: 50, every: [1.7, 1.2], speed: [0.15, 0.21], treasure: [1.5, 2.6], alien: 0.3, hearts: 5, shot: 15, reload: 0.3, grab: 1.7, big: 0.1, rush: 0, split: 0 },
    captain: { time: 65, every: [1.15, 0.75], speed: [0.22, 0.36], treasure: [1.5, 2.6], alien: 0.4, hearts: 3, shot: 8, reload: 0.24, grab: 1.2, big: 0.35, rush: 0, split: 0, sun: { every: [0.7, 0.36], rush: 0.35, split: 1 } },
  },
  range: [0.09, 0.62], // how far back and forward the ship may go
  agile: 11,
  pace: 1,
  power: 'power',
  treasureSize: 17,
  factSize: 27,
  beat: 0.3,
  key: (m) => MISSIONS.indexOf(m) - 2,

  begin(g) {
    g.shots = [];
    const { sun, ...T } = g.T;
    if (sun) {
      const step = MISSIONS.indexOf(g.m) / (MISSIONS.length - 1); // Earth 0, the Sun 1
      const mix = (a, b) => a + (b - a) * step;
      g.T = { ...T, every: T.every.map((a, i) => mix(a, sun.every[i])), rush: mix(T.rush, sun.rush), split: mix(T.split, sun.split) };
    }
    Object.assign(g.wait, { hazard: 1.6, shot: 0, row: 6 });
  },

  spawn(dt, E) {
    const { g, S, rand, add } = E;
    const w = g.wait, T = g.T;
    const pace = 1 + T.rush * g.p;
    w.hazard -= dt;
    if (w.hazard <= 0) {
      w.hazard = (T.every[0] + (T.every[1] - T.every[0]) * g.p) * rand(0.75, 1.25);
      if (Math.random() < T.alien) add('alien', rand(0.16, 0.84), { bad: true, r: 25 * S, speed: rand(...T.speed) * 0.85 * pace, sway: 0.09 });
      else {
        const big = Math.random() < T.big;
        add('rock', rand(0.1, 0.9), { bad: true, big, speed: rand(...T.speed) * pace, r: (big ? 38 : rand(20, 28)) * S, hp: big ? 2 : 1, sway: g.m.id === 'jupiter' ? 0.13 : 0 });
      }
    }
    if (g.m.id === 'saturn' && (w.row -= dt) <= 0) {
      w.row = g.level === 'little' ? 11 : 8;
      if (g.level === 'captain') w.hazard += 1.4; // the row takes the place of some rocks
      const n = 6, hole = Math.floor(Math.random() * (n - 1));
      for (let i = 0; i < n; i++) {
        if (i === hole || i === hole + 1) continue;
        add('rock', (i + 0.5) / n, { bad: true, r: 17 * S, speed: T.speed[0] * pace, v: 1.12 + (i % 2) * 0.03 });
      }
    }
  },

  step(dt, { g }) {
    const s = g.ship;
    if (g.phase === 'fly' && (g.wait.shot -= dt) <= 0) {
      g.wait.shot = g.T.reload;
      for (const du of s.boost > 0 ? [-0.16, 0, 0.16] : [0]) g.shots.push({ u: s.u, v: s.v + 0.05, du });
    }
    for (const b of g.shots) {
      b.v += dt * 1.15;
      b.u += b.du * dt;
    }
    // the two halves of a broken rock drift apart
    for (const o of g.things) if (o.du) o.u = Math.min(0.94, Math.max(0.06, o.u + o.du * dt));
    g.shots = g.shots.filter((b) => !b.gone && b.v < 1.05);
  },

  hit(o, x, y, E) {
    const { g, S, place, burst } = E;
    if (o.v > 1.02) return;
    for (const b of g.shots) {
      if (b.gone) continue;
      const [bx, by] = place(b.u, b.v);
      if (Math.hypot(x - bx, y - by) >= o.r + g.T.shot * S) continue;
      b.gone = true;
      if (--o.hp <= 0) {
        // never split right in front of the ship, where there is no time to dodge
        if (o.big && Math.random() < g.T.split && o.v - g.ship.v > 0.25) {
          for (const du of [-0.09, 0.09]) E.add('rock', o.u + du * 0.4, { bad: true, v: o.v, r: 19 * S, speed: o.speed, du });
        }
        return this.remove(o, E);
      }
      burst(bx, by, [g.m.rock[2]], 4, 3);
    }
  },

  remove(o, { g, place, burst }) {
    const [x, y] = place(o.u, o.v);
    o.bad = false;
    if (o.type === 'alien') {
      o.away = 0.28;
      o.t = 0;
      burst(x, y, ['#ffffff', '#bfe9ff'], 7, 4);
      Sound.bubble();
    } else {
      o.gone = true;
      burst(x, y, [g.m.rock[0], g.m.rock[2], '#ffe27a'], 12);
      Sound.pop();
    }
  },

  // Anything that slips past is stopped by Earth's shield, so nobody loses for missing one.
  passed(o, x, y, { g, burst }) {
    if (g.m.id !== 'earth' || o.v > 0.05) return;
    burst(x, y, ['#bfe9ff', '#ffffff'], 8, 4);
    o.gone = true;
  },

  sky(k, { g, W, H, wide }) {
    const grad = wide ? k.createLinearGradient(W, 0, 0, 0) : k.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, g.m.sky[0]);
    grad.addColorStop(1, g.m.sky[1]);
    k.fillStyle = grad;
    k.fillRect(0, 0, W, H);
    Art.starfield(k, W, H, Math.round((W * H) / 7000));
  },
  backdrop(c, W, H) {
    const grad = c.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#131a6b');
    grad.addColorStop(1, '#3350d2');
    c.fillStyle = grad;
    c.fillRect(0, 0, W, H);
    Art.starfield(c, W, H, Math.round((W * H) / 6000));
  },

  drawPlanet(c, { g, W, H, wide, inset, place }) {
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
  },
  drawWeather(c, { g, S, wide, place, calm }) {
    const snow = g.m.id === 'pluto', dust = g.m.id === 'mars', spark = g.m.id === 'sun';
    for (const q of g.drift) {
      const [x, y] = place(q.u + (snow ? Math.sin(g.t + q.z * 20) * 0.02 : 0), q.v);
      if (snow) Art.circle(c, x, y, (1 + q.z * 2.6) * S, 'rgba(255,255,255,.75)');
      else if (dust) Art.circle(c, x, y, (1 + q.z * 3) * S, 'rgba(255,170,120,.35)');
      else if (spark) Art.circle(c, x, y, (1 + q.z * 2.2) * S, 'rgba(255,225,120,.6)');
      else {
        const len = (4 + q.z * (calm ? 2 : 12 + g.ship.fly * 50)) * S;
        c.fillStyle = `rgba(255,255,255,${0.15 + q.z * 0.35})`;
        if (wide) c.fillRect(x, y, len, 1.6);
        else c.fillRect(x, y - len, 1.6, len);
      }
    }
  },
  draw(c, E) {
    const { g, S, W, H, wide, inset, place, clamp } = E;
    this.drawPlanet(c, E);
    this.drawWeather(c, E);
    if (g.m.id === 'sun') {
      const r = 34 * S;
      const x = W - inset.r - r - 8, y = H - inset.b - r - 8;
      Art.circle(c, x, y, r * 1.1, 'rgba(255,255,255,.22)');
      Art.pic(c, 'garden', x, y, r * 0.85, clamp(g.treasure / 12, 0, 1));
    }
    for (const o of g.things) {
      const [x, y] = place(o.u, o.v);
      if (o.type === 'rock') Art.rock(c, x, y, o.r, o.rot, o.kind, g.m.rock);
      else if (o.type === 'alien') Art.alien(c, x, y, o.r * (o.away ? Math.max(0.5, 1 - o.t * 0.15) : 1), o.kind, o.t, !!o.away);
      else if (o.type === 'fact') Art.factStar(c, x, y, o.r, o.t);
      else E.drawGift(o, x, y, o.type === 'treasure' ? g.m.treasure : o.type);
    }
    for (const b of g.shots) {
      const [x, y] = place(b.u, b.v);
      const w = 7 * S, h = 20 * S;
      if (wide) Art.box(c, x - h / 2, y - w / 2, h, w, w / 2, '#fff0a0');
      else Art.box(c, x - w / 2, y - h / 2, w, h, w / 2, '#fff0a0');
    }
    const s = g.ship;
    const [x, y] = place(s.u, s.v);
    const shake = s.hurt > 0 && !E.calm ? Math.sin(s.hurt * 60) * 5 * S : 0;
    Art.ship(c, x + (wide ? 0 : shake), y + (wide ? shake : 0), 27 * S, (wide ? Math.PI / 2 : 0) + s.tilt, g.t, s.hurt <= 0);
    E.drawShield(x, y);
  },
};
