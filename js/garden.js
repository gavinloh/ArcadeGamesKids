// Garden Catch: slide the flowerpot to catch what the plant needs, and dodge the litter.
// The card at the top shows what is still needed. When it is full, the plant grows a
// stage and teaches a fact. Three stages make a fully grown plant.
//
// Things fall down the screen whichever way the device is held. In g.things, u is
// across (0 to 1) and v is down (0 is the top, 1 is the ground).
const GardenGame = (() => {
  const PICS = { water: 'drop', sun: 'sunny', air: 'air', worm: 'worm' };
  const LITTER = ['can', 'bag', 'bottle', 'cup'];
  const COLORS = { water: '#2f8fe0', sun: '#f0a51c', air: '#6a9fc4', worm: '#d9708a' };

  const size = (E) => E.clamp(Math.min(E.W, E.H) * 0.185, 62, 130); // width of the pot
  const ground = (E) => E.H - E.inset.b - size(E) * 0.5;
  const soil = (E) => ground(E) - size(E) * 0.78;
  const left = (E) => E.inset.l + 8;
  const across = (E, u) => left(E) + u * (E.W - left(E) - E.inset.r - 8);
  const down = (E, v) => E.inset.t + 30 + v * (ground(E) - E.inset.t - 30);

  function fill(g) {
    g.need = {};
    for (const k of Object.keys(g.m.needs)) g.need[k] = { got: 0, of: Math.ceil(g.m.needs[k] * g.T.more) };
  }
  const total = (g) => Object.values(g.need).reduce((a, n) => [a[0] + n.got, a[1] + n.of], [0, 0]);
  const missing = (g) => Object.keys(g.need).filter((k) => g.need[k].got < g.need[k].of);

  function progress(g) {
    const [got, of] = total(g);
    g.p = Math.min(1, (g.stage + (g.stage < 3 ? got / of : 0)) / 3);
    g.on.progress(g.p);
  }

  function spawn(E) {
    const { g, S, rand } = E, T = g.T;
    const u = rand(0.07, 0.93), speed = rand(...T.speed), base = { u, v: -0.08, u0: u, speed };
    const list = missing(g);
    // what the plant still needs, more often when more is needed
    const bag = list.flatMap((k) => Array(g.need[k].of - g.need[k].got).fill(k));
    if (Math.random() < T.junk && g.last !== 'litter') {
      g.last = 'litter';
      E.add('litter', u, { ...base, bad: true, r: 20 * S, sway: T.wind });
    } else {
      // never more of one thing in the air than the plant can use
      const open = bag.filter((k) => g.things.filter((o) => o.type === k).length < g.need[k].of - g.need[k].got + 1);
      if (!open.length) return;
      g.last = open[Math.floor(Math.random() * open.length)];
      E.add(g.last, u, { ...base, r: 18 * S, speed: speed * 0.9, sway: g.last === 'air' ? 0.07 : T.wind * 0.5 });
    }
  }

  function grown(E) {
    const { g } = E;
    g.stage++;
    if (g.stage < 3) fill(g); // the next stage starts with an empty card
    progress(g);
    for (const o of g.things) if (o.bad) GardenGame.remove(o, E);
    g.things = [];
    const text = g.m.facts[g.learned++];
    g.quiet = E.clamp(text.length * 0.082, 4.5, 7.5);
    E.burst(across(E, g.x), soil(E) - size(E) * 0.6, ['#ffc62e', '#fff', '#8fe08a', '#ff8fc0'], 34, 7);
    Sound.fact();
    g.on.fact(text, g.learned, false);
  }

  function caught(o, x, y, E) {
    const { g, S } = E;
    o.gone = true;
    if (o.type === 'shield') {
      g.hearts = Math.min(g.T.hearts, g.hearts + 1);
      g.on.hearts(g.hearts, g.T.hearts);
    } else if (o.type === 'magnet') g.ship.boost = 8;
    else {
      const n = g.need[o.type];
      if (n.got < n.of) n.got++;
      g.on.treasure(++g.treasure);
      g.cheer = 0.3;
      g.glow[o.type] = 0.4;
      progress(g);
    }
    E.burst(x, y, [COLORS[o.type] || '#f2553d', '#fff'], 8, 5 * Math.max(1, S * 0.8));
    Sound.collect();
  }

  function drawCard(c, E) {
    const { g, W, S, inset } = E;
    const names = Object.keys(g.need);
    const w = Math.min(W - 24, names.length * 150 * Math.max(1, S * 0.85)), h = 60 * Math.max(1, S * 0.85);
    const x = (W - w) / 2, y = inset.t + 64, col = w / names.length, icon = h * 0.27;
    Art.box(c, x, y, w, h, 20, 'rgba(255,255,255,.93)');
    names.forEach((k, i) => {
      const n = g.need[k], full = n.got >= n.of, mx = x + col * (i + 0.5);
      const pop = 1 + (g.glow[k] || 0) * 0.7;
      Art.pic(c, PICS[k], mx, y + h * 0.36, icon * pop, g.t);
      if (full) {
        Art.circle(c, mx + icon * 1.3, y + h * 0.28, icon * 0.55, '#1f8a45');
        Art.line(c, [[mx + icon * 1.05, y + h * 0.28], [mx + icon * 1.25, y + h * 0.35], [mx + icon * 1.6, y + h * 0.2]], '#fff', icon * 0.18);
      }
      const gap = Math.min((col - 14) / n.of, h * 0.2);
      for (let q = 0; q < n.of; q++) Art.circle(c, mx + (q - (n.of - 1) / 2) * gap, y + h * 0.82, gap * 0.38, q < n.got ? COLORS[k] : '#cdd6de');
    });
  }

  return {
    // every: seconds between falling things. junk: how much of it is litter. wind: sway.
    // last: the settings for the apple tree. Each plant from the sunflower on is a step closer.
    tune: {
      little: { every: 1, speed: [0.2, 0.27], junk: 0.24, hearts: 5, more: 1, help: 1, wind: 0 },
      captain: { every: 0.75, speed: [0.26, 0.37], junk: 0.27, hearts: 3, more: 1.5, help: 0, wind: 0.03, last: { every: 0.54, speed: [0.36, 0.52], junk: 0.48, wind: 0.1 } },
    },
    range: [0, 1],
    beat: 0.36,
    key: (m) => 2 - GARDEN_MISSIONS.indexOf(m),

    begin(g, E) {
      E.climb(GARDEN_MISSIONS);
      Object.assign(g, { stage: 0, grow: 0, x: 0.5, tx: 0.5, lean: 0, cheer: 0, glow: {}, last: '' });
      Object.assign(g.wait, { drop: 1.2, gift: 14 });
      fill(g);
    },
    tap(x, y, E) { this.drag(x, y, E); },
    drag(x, y, E) {
      const { g } = E;
      if (g.phase !== 'fly') return;
      g.tx = E.clamp((x - left(E)) / (E.W - left(E) - E.inset.r - 8), 0.08, 0.92);
      if (!g.moved) { g.moved = true; g.on.moved(); }
    },

    update(dt, E) {
      const { g, S } = E, s = g.ship, T = g.T;
      for (const k of ['safe', 'hurt', 'boost']) s[k] = Math.max(0, s[k] - dt);
      for (const k of Object.keys(g.glow)) g.glow[k] = Math.max(0, g.glow[k] - dt);
      g.cheer = Math.max(0, g.cheer - dt);
      const push = E.axis();
      if (push) {
        g.tx = E.clamp(g.tx + push * dt * 0.95, 0.08, 0.92);
        if (!g.moved) { g.moved = true; g.on.moved(); }
      }
      const step = (g.tx - g.x) * (1 - Math.exp(-dt * 12));
      g.x += step;
      g.lean += (E.clamp(-step * 9, -0.16, 0.16) - g.lean) * Math.min(1, dt * 8);
      const [got, of] = total(g);
      const target = g.stage + (g.stage < 3 && g.quiet <= 0 ? (got / of) * 0.85 : 0);
      g.grow += (target - g.grow) * Math.min(1, dt * 2.2);

      if (g.phase === 'leave') {
        if ((s.fly += dt) > 2.2) E.finish();
        return;
      }
      if (g.quiet > 0) {
        g.quiet -= dt;
        if (g.quiet <= 0) {
          g.on.factDone();
          if (g.stage === 3) {
            g.phase = 'leave';
            Sound.win();
            E.burst(across(E, g.x), soil(E) - size(E), ['#ffc62e', '#fff', '#ff8fc0', '#8fe08a', '#6fd0ff'], 70, 9);
            return;
          }
        }
      } else {
        if ((g.wait.drop -= dt) <= 0) {
          g.wait.drop = T.every * E.rand(0.8, 1.2);
          spawn(E);
        }
        if ((g.wait.gift -= dt) <= 0) {
          g.wait.gift = E.rand(14, 18);
          const u = E.rand(0.15, 0.85);
          E.add(g.hearts < T.hearts ? 'shield' : 'magnet', u, { v: -0.08, u0: u, r: 19 * S, speed: 0.2 });
        }
      }

      const P = size(E), px = across(E, g.x), mouth = soil(E);
      for (const o of g.things) {
        if (o.gone) continue;
        o.t += dt;
        o.v += o.speed * dt;
        if (o.sway) o.u = E.clamp(o.u0 + Math.sin(o.t * 1.6) * o.sway, 0.04, 0.96);
        let x = across(E, o.u);
        const y = down(E, o.v);
        // good things lean towards the pot for younger children, or with the magnet
        const reach = s.boost > 0 ? 9 : T.help * 1.1;
        if (!o.bad && o.v > 0.35 && Math.abs(x - px) < P * reach) {
          const to = (g.x - o.u) * Math.min(1, dt * (s.boost > 0 ? 3.4 : 1.6));
          o.u += to;
          o.u0 += to;
          x = across(E, o.u);
        }
        const near = Math.abs(x - px) < P * (o.bad ? 0.42 : 0.56) + o.r * (o.bad ? 0.5 : 0.8);
        if (near && y > mouth - o.r * 0.6 && y < mouth + P * 0.6) {
          if (!o.bad) caught(o, x, y, E);
          else {
            E.bump(o);
            if (g.paused) return;
          }
        } else if (o.v > 1) {
          o.gone = true;
          E.burst(x, ground(E), o.bad ? ['#b9a58c', '#fff'] : [COLORS[o.type] || '#fff', '#fff'], 5, 3);
        }
      }
      g.things = g.things.filter((o) => !o.gone);
      if (g.quiet <= 0 && g.stage < 3 && !missing(g).length) grown(E);
    },

    remove(o, E) {
      o.bad = false;
      o.gone = true;
      E.burst(across(E, o.u), down(E, o.v), ['#c9d3de', '#fff', '#8fa0bd'], 10, 4);
    },

    sky: (k, E) => Art.garden(k, E.W, E.H, E.g.m.view, ground(E)),
    backdrop: (c, W, H) => Art.gardenDusk(c, W, H),

    draw(c, E) {
      const { g, S } = E, s = g.ship, P = size(E);
      const x = across(E, g.x), y = soil(E);
      Art.oval(c, x, ground(E) + P * 0.16, P * 0.56, P * 0.09, 'rgba(30,40,20,.28)');
      const shake = s.hurt > 0 && !E.calm ? Math.sin(s.hurt * 60) * P * 0.06 : 0;
      const hop = E.calm ? 0 : Math.sin(Math.min(1, g.cheer / 0.3) * Math.PI) * P * 0.06 + (g.phase === 'leave' ? Math.abs(Math.sin(g.t * 7)) * P * 0.12 : 0);
      if (s.safe > 0 && s.safe < 2.5 && !E.calm) c.globalAlpha = 0.7 + Math.sin(g.t * 18) * 0.3; // just bumped
      Art.at(c, x + shake, y - hop, 1, E.calm ? 0 : g.lean, () => Art.pot(c, g.m.id, 0, 0, P, g.grow, E.calm ? 0 : g.t, s.hurt <= 0));
      c.globalAlpha = 1;
      if (s.boost > 0) {
        Art.circle(c, x, y + P * 0.35, P * 0.95);
        c.strokeStyle = 'rgba(217,58,38,.55)';
        c.lineWidth = 4 * S;
        c.stroke();
      }
      for (const o of g.things) {
        if (o.gone) continue; // just caught or bumped
        const ox = across(E, o.u), oy = down(E, o.v);
        if (o.bad) Art.at(c, ox, oy, o.r, Math.sin(o.t * 2) * 0.5, () => Art.PIC[LITTER[o.kind % 4]](c));
        else {
          // a white circle always means "good to catch"
          Art.circle(c, ox, oy, o.r * 1.35, 'rgba(255,255,255,.82)');
          Art.pic(c, PICS[o.type] || o.type, ox, oy, o.r, o.t);
        }
      }
      if (g.quiet <= 0 && g.phase === 'fly') drawCard(c, E);
    },

    // for tests
    peek: (g, E) => ({
      kind: g.m.id, stage: g.stage, grow: g.grow, need: g.need, pot: [across(E, g.x), soil(E)], potSize: size(E),
      things: g.things.map((o) => ({ type: o.type, bad: o.bad, v: o.v, at: [across(E, o.u), down(E, o.v)] })),
    }),
  };
})();
