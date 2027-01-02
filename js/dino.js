// Dino Dash: the dinosaur runs by itself. Tap to jump, tap again in the air to jump higher.
// Eat the right food, find three fossils for facts, and hop over rocks, logs and nests.
//
// Distances are measured in P, a size that suits the screen. In g.things, d is how far
// ahead of the dinosaur something is and h is its height above the ground, so turning
// the device only changes how much of the path can be seen.
const DinoGame = (() => {
  const FACT_AT = [0.18, 0.5, 0.82];
  const BLOCKS = { // width, height, size of the drawing
    boulder: [0.72, 0.5, 0.36],
    log: [0.84, 0.4, 0.42],
    nest: [0.72, 0.36, 0.36],
    stump: [0.5, 0.66, 0.42],
  };
  // in the air, only for Pteranodon at Captain level, and high enough to walk underneath
  const CLOUD = { bad: true, bw: 0.8, bh: 0.42 };
  const SIZE = { diplodocus: 0.72, trex: 0.72, velociraptor: 0.66, pteranodon: 0.72 };
  const FOODS = ['leafy', 'meat', 'fish'];

  const unit = (E) => E.clamp(Math.min(E.W, E.H) * 0.175, 58, 120);
  const ground = (E) => (E.wide ? E.H - E.inset.b - E.H * 0.15 : E.H * 0.7);
  const runX = (E) => E.inset.l + E.W * (E.wide ? 0.17 : 0.2) + unit(E) * 0.3;
  const ahead = (E) => (E.W - runX(E)) / unit(E) + 0.9; // just off the far edge
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  function put(E, type, h, extra) {
    E.g.things.push({ type, d: ahead(E), h, r: unit(E) * 0.27, t: Math.random() * 6, bad: false, ...extra });
  }

  function spawn(dt, E) {
    const { g, rand } = E, T = g.T, w = g.wait;
    w.block -= dt;
    w.food -= dt;
    w.gift -= dt;

    const due = g.learned < 3 && g.p >= FACT_AT[g.learned];
    if (due && !g.things.some((o) => o.type === 'fossil')) {
      put(E, 'fossil', 1, { r: unit(E) * 0.36 });
      w.block = Math.max(w.block, 1.3); // leave room around it
      w.food = Math.max(w.food, 1);
      return;
    }
    if (w.block <= 0) {
      w.block = rand(...T.gap);
      const type = pick(g.level === 'captain' ? ['boulder', 'log', 'nest', 'stump'] : ['boulder', 'log', 'nest']);
      const [bw, bh] = BLOCKS[type];
      if (g.m.flies && Math.random() < T.clouds) {
        put(E, 'raincloud', rand(1.55, 2.6), { ...CLOUD, r: unit(E) * 0.5 });
        return;
      }
      put(E, type, 0, { bad: true, bw, bh });
      if (g.m.flies) {
        // a cloud above makes a gap to fly through
        if (Math.random() < T.clouds / 2) put(E, 'raincloud', rand(2.35, 2.65), { ...CLOUD, r: unit(E) * 0.5 });
      } else if (Math.random() < T.pairs) {
        // a second, low one right behind it makes a wider jump
        const next = pick(['log', 'nest']), [nw, nh] = BLOCKS[next];
        put(E, next, 0, { bad: true, bw: nw, bh: nh, d: ahead(E) + (bw + nw) / 2 });
      }
      // a snack above it makes the jump feel good
      if (!g.m.flies && Math.random() < 0.55) put(E, g.m.food, 1.75);
      w.food = Math.max(w.food, 0.7);
    } else if (w.food <= 0 && w.block > 0.6) {
      w.food = rand(1.2, 2.2);
      if (Math.random() < T.mix) put(E, pick(FOODS.filter((f) => f !== g.m.food && !(f === 'fish' && g.m.food === 'meat'))), rand(0.5, 1.5), { wrong: true });
      else {
        const h = pick(g.m.flies ? [0.7, 1.4, 2.1] : [0.55, 0.55, 1.5]);
        put(E, g.m.food, h);
        if (Math.random() < 0.5) put(E, g.m.food, h, { d: ahead(E) + 0.7 });
      }
    }
    if (w.gift <= 0) {
      w.gift = rand(13, 17);
      if (g.hearts < T.hearts) put(E, 'shield', 1.3);
      else put(E, 'magnet', 1.3);
    }
  }

  function jump(E) {
    const { g } = E, T = g.T;
    if (g.phase !== 'fly') return;
    if (!g.moved) { g.moved = true; g.on.moved(); }
    if (g.m.flies) {
      g.vy = T.up * 0.62;
      Sound.flap();
    } else if (g.y <= 0.02) {
      g.vy = T.up;
      g.jumps = 1;
      Sound.jump();
    } else if (g.jumps === 1) {
      g.vy = T.up * 0.82;
      g.jumps = 2;
      Sound.jump();
    } else g.early = 0.16; // tapped just before landing: jump as soon as it lands
  }

  function catchIt(o, x, y, E) {
    const { g } = E;
    o.gone = true;
    if (o.wrong) {
      // nothing is lost, it just is not this animal's food
      Sound.oops();
      g.yuck = 1;
      E.burst(x, y, ['#c9d3de', '#fff'], 5, 3);
      return;
    }
    if (o.type === 'fossil') {
      const text = g.m.facts[g.learned++];
      for (const b of g.things) if (b.bad) DinoGame.remove(b, E); else b.gone = true;
      g.quiet = E.clamp(text.length * 0.082, 4.5, 7.5);
      E.burst(x, y, ['#ffc62e', '#fff', '#d3a670', '#ff8fc0'], 28, 7);
      Sound.fact();
      g.on.fact(text, g.learned, false);
      return;
    }
    if (o.type === 'shield') {
      g.hearts = Math.min(g.T.hearts, g.hearts + 1);
      g.on.hearts(g.hearts, g.T.hearts);
    } else if (o.type === 'magnet') g.ship.boost = 8;
    else g.on.treasure(++g.treasure);
    E.burst(x, y, ['#fff', '#ffe27a', '#8fe08a'], 7, 4);
    Sound.collect();
  }

  return {
    // gap: seconds between things to jump. pairs: how often two come together.
    // mix: how much food is the wrong kind. clouds: how often Pteranodon meets one.
    // last: the settings for Pteranodon. Each animal from Triceratops on is a step closer.
    // up and g: how hard it jumps and falls. Little Explorers float a little longer. For
    // the last mission both grow, so jumps are as high but quicker, to match the speed.
    tune: {
      little: { time: 45, speed: 2.5, up: 6.6, g: 12.6, gap: [2.5, 3.5], pairs: 0, mix: 0, clouds: 0, hearts: 5, reach: 0.85 },
      captain: { time: 58, speed: 3.1, up: 7.2, g: 15, gap: [1.9, 2.9], pairs: 0, mix: 0.2, clouds: 0.42, hearts: 3, reach: 0.66, last: { speed: 4, up: 9, g: 23.4, gap: [1.3, 2], pairs: 0.6, mix: 0.5 } },
    },
    range: [0, 1],
    beat: 0.27,
    key: (m) => DINO_MISSIONS.indexOf(m) - 4,

    begin(g, E) {
      E.climb(DINO_MISSIONS);
      Object.assign(g, { run: 0, y: 0, vy: 0, jumps: 0, early: 0, yuck: 0, speed: g.T.speed });
      Object.assign(g.wait, { block: 2.2, food: 0.8, gift: 15 });
    },
    tap: (x, y, E) => jump(E),
    press(key, E) {
      if (![' ', 'ArrowUp', 'w', 'Enter'].includes(key)) return false;
      jump(E);
      return true;
    },

    update(dt, E) {
      const { g } = E, s = g.ship, T = g.T;
      for (const k of ['safe', 'hurt', 'boost']) s[k] = Math.max(0, s[k] - dt);
      g.early = Math.max(0, g.early - dt);
      g.yuck = Math.max(0, g.yuck - dt);

      // jumping and falling
      const before = g.y;
      g.vy -= T.g * (g.m.flies ? 0.55 : 1) * dt;
      if (g.m.flies) g.vy = Math.max(g.vy, -2.4);
      g.y += g.vy * dt;
      const top = (ground(E) - E.inset.t - 64) / unit(E) - 1.3;
      if (g.y > top) { g.y = top; g.vy = Math.min(g.vy, 0); }
      if (g.y <= 0) {
        g.y = 0;
        g.vy = 0;
        g.jumps = 0;
        if (before > 0.05) E.burst(runX(E), ground(E), ['#e6c48e', '#fff3dc'], 4, 3);
        if (g.early > 0) { g.early = 0; jump(E); }
      }

      const speed = T.speed * (1 + g.p * 0.15) * (g.m.id === 'velociraptor' ? 1.08 : 1) * (s.hurt > 0 ? 0.5 : 1);
      g.run += speed * dt;

      if (g.phase === 'leave') {
        s.fly += dt;
        if (s.fly > 1.8) E.finish();
        return;
      }
      if (g.quiet > 0) {
        if ((g.quiet -= dt) <= 0) g.on.factDone();
      } else {
        g.p = Math.min(g.learned < 3 ? FACT_AT[g.learned] : 1, g.p + dt / T.time);
        g.on.progress(g.p);
        if (g.p >= 1) {
          g.phase = 'leave';
          for (const o of g.things) if (o.bad) this.remove(o, E);
          g.things = [];
          Sound.win();
          E.burst(E.W / 2, ground(E) - unit(E) * 2, ['#ffc62e', '#fff', '#ff8fc0', '#8fe08a', '#6fd0ff'], 60, 9);
          return;
        }
        spawn(dt, E);
      }

      const mid = g.y + 0.62, P = unit(E);
      for (const o of g.things) {
        if (o.gone) continue;
        o.t += dt;
        o.d -= speed * dt;
        if (o.bad) {
          const touch = o.type === 'raincloud' ? Math.abs(g.y + 0.55 - o.h) < o.bh : g.y < o.bh * 0.72;
          if (Math.abs(o.d) < o.bw / 2 + 0.2 && touch) {
            E.bump(o);
            if (g.paused) return;
          }
        } else {
          const far = Math.hypot(o.d, o.h - mid);
          const pull = o.type === 'fossil' ? 2 : o.wrong ? 0 : s.boost > 0 ? 3.2 : 0;
          if (far < pull) {
            const k = Math.min(1, dt * 5);
            o.d -= o.d * k;
            o.h += (mid - o.h) * k;
          }
          if (far < (o.wrong ? 0.5 : o.type === 'fossil' ? 0.95 : T.reach)) catchIt(o, runX(E) + o.d * P, ground(E) - o.h * P, E);
        }
        if (o.d < -(runX(E) / P) - 1) o.gone = true;
      }
      g.things = g.things.filter((o) => !o.gone);
    },

    // A bumped rock or log tumbles away. Nests are only ever brushed past, never broken.
    remove(o, E) {
      const P = unit(E);
      o.bad = false;
      o.gone = true;
      E.burst(runX(E) + o.d * P, ground(E) - (o.h || 0.3) * P, o.type === 'nest' ? ['#d3a25c', '#a8743c'] : ['#c9bdb5', '#a39a95', '#fff'], 10, 4);
    },

    sky: (k, E) => Art.dinoSky(k, E.W, E.H, E.g.m.sky, ground(E)),
    backdrop: (c, W, H) => Art.dinoDusk(c, W, H),

    draw(c, E) {
      const { g, S, W, H } = E, s = g.ship, P = unit(E), base = ground(E);
      Art.dinoLand(c, W, H, base, g.run * P, P);
      for (const o of g.things) {
        if (o.gone) continue;
        const x = runX(E) + o.d * P, y = base - o.h * P;
        if (o.type === 'raincloud') Art.pic(c, o.type, x, y + Math.sin(o.t * 2) * 2, o.r, o.t);
        else if (o.bad) {
          const r = BLOCKS[o.type][2] * P;
          Art.oval(c, x, base + P * 0.05, r * 1.1, P * 0.05, 'rgba(50,30,10,.25)');
          Art.pic(c, o.type, x, base - r * 0.94, r);
        } else {
          const bob = Math.sin(o.t * 4) * 2.5;
          if (o.type === 'fossil') Art.circle(c, x, y, o.r * (1.45 + Math.sin(o.t * 4) * 0.1), 'rgba(255,240,160,.55)');
          else Art.circle(c, x, y + bob, o.r * 1.32, o.wrong ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.8)');
          Art.pic(c, o.type, x, y + bob, o.r, o.t);
        }
      }
      const x = runX(E) + s.fly * s.fly * W * 0.35, y = base - g.y * P;
      const size = P * (SIZE[g.m.id] || 0.66), air = g.y > 0.05;
      Art.oval(c, x, base + P * 0.06, P * 0.62 * Math.max(0.45, 1 - g.y * 0.22), P * 0.07, 'rgba(50,30,10,.28)');
      if (s.safe > 0 && s.safe < 2.5 && !E.calm) c.globalAlpha = 0.7 + Math.sin(g.t * 18) * 0.3; // just bumped
      Art.at(c, x, y, 1, air && !g.m.flies ? E.clamp(-g.vy * 0.022, -0.16, 0.16) : 0, () => Art.dino(c, g.m.id, 0, 0, size, E.calm ? 0.6 : g.run * 3.4, air, s.hurt > 0));
      c.globalAlpha = 1;
      if (s.boost > 0) {
        Art.circle(c, x, y - P * 0.6, P * 1.05);
        c.strokeStyle = 'rgba(217,58,38,.55)';
        c.lineWidth = 4 * S;
        c.stroke();
      }
      if (g.yuck > 0) {
        // a little thought bubble: the food it wants
        const by = y - P * 2, bx = x + P * 0.35;
        Art.circle(c, x + P * 0.3, y - P * 1.45, P * 0.07, '#fff');
        Art.circle(c, bx, by, P * 0.36, '#fff');
        Art.pic(c, g.m.food, bx, by, P * 0.23);
      }
    },

    // for tests
    peek: (g, E) => ({
      kind: g.m.id, y: g.y, vy: g.vy, speed: g.T.speed, air: (2 * g.T.up) / g.T.g, x: runX(E), base: ground(E),
      things: g.things.map((o) => ({ type: o.type, bad: o.bad, wrong: !!o.wrong, d: o.d, h: o.h })),
    }),
  };
})();
