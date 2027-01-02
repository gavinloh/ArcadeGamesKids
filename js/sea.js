// Ocean Rescue: steer a submarine, pick up litter and help sea animals. Nothing is shot
// at: jellyfish and pufferfish just need space. Held upright, litter sinks from above.
// Held sideways, the submarine swims to the right.
const SeaGame = {
  // every: seconds between jellyfish or pufferfish, at the start and end of a mission.
  // rush: how much faster they drift by the end (0.25 is 25% faster).
  // last: the settings for the anglerfish. Each mission from the turtle on is a step closer.
  tune: {
    little: { time: 50, every: [2.6, 1.9], speed: [0.13, 0.18], treasure: [0.9, 1.6], hearts: 5, grab: 1.6, clean: 20, rush: 0 },
    captain: { time: 65, every: [3.3, 2.4], speed: [0.16, 0.24], treasure: [0.8, 1.4], hearts: 3, grab: 1.15, clean: 32, rush: 0, last: { every: [1.8, 1.2], speed: [0.18, 0.28], rush: 0.25 } },
  },
  range: [0.2, 0.64],
  agile: 7, // a submarine glides, so it turns more softly than the rocket
  pace: 0.85,
  power: 'magnet',
  treasureSize: 19,
  factSize: 34,
  beat: 0.42,
  key: (m) => -3 - SEA_MISSIONS.indexOf(m),
  LITTER: ['bottle', 'bag', 'can', 'cup'],
  // where rescued friends swim, next to and behind the submarine
  SPOTS: [[-0.17, -0.1], [0.17, -0.11], [0, -0.17]],

  begin(g, E) {
    E.climb(SEA_MISSIONS);
    g.murk = 1; // dirty water, which clears as litter is picked up
    g.dir = 1;
    g.friends = [];
    g.wait.hazard = 2.4;
  },

  spawn(dt, { g, S, rand, add }) {
    const T = g.T;
    g.wait.hazard -= dt;
    if (g.wait.hazard > 0) return;
    g.wait.hazard = (T.every[0] + (T.every[1] - T.every[0]) * g.p) * rand(0.8, 1.2);
    const jelly = Math.random() < 0.65;
    add(jelly ? 'jelly' : 'puffer', rand(0.12, 0.88), { bad: true, speed: rand(...T.speed) * (1 + T.rush * g.p), r: (jelly ? 27 : 24) * S, sway: jelly ? 0.07 : 0.03 });
  },

  // Sea animals are never hurt. They simply swim away.
  remove(o) {
    o.bad = false;
    o.away = 0.55;
    Sound.bubble();
  },

  met(o, { g }) {
    g.friends.push({ u: o.u, v: o.v, t: o.t });
  },

  step(dt, { g, clamp }) {
    const s = g.ship;
    if (Math.abs(s.du) > 0.015) g.dir = Math.sign(s.du);
    g.murk += (clamp(1 - g.treasure / g.T.clean, 0, 1) - g.murk) * Math.min(1, dt * 1.5);
    g.friends.forEach((f, i) => {
      const [du, dv] = this.SPOTS[i];
      const k = Math.min(1, dt * 2.4);
      f.t += dt;
      f.u += (clamp(s.u + du, 0.08, 0.92) + Math.sin(f.t * 1.3) * 0.012 - f.u) * k;
      f.v += (s.v + dv - f.v) * k;
    });
  },

  sky(k, { g, W, H }) {
    Art.water(k, W, H, g.m.sky, !g.m.dark);
  },
  backdrop(c, W, H) {
    Art.water(c, W, H, ['#1787ab', '#0d5f92', '#0a3f74']);
    c.globalAlpha = 0.45;
    Art.seabed(c, W, H, { ...SEA_MISSIONS[1], floor: [] }, Math.min(W, H) * 0.11);
    c.globalAlpha = 1;
  },

  draw(c, E) {
    const { g, S, W, H, wide, place, inset } = E;
    const s = g.ship, { m } = g;
    const move = wide && !E.calm ? g.t * 34 * S + s.fly * s.fly * 200 : 0;
    Art.seabed(c, W, H, m, (wide ? 40 : 50) * S + inset.b * 0.6, move, E.calm ? 0 : g.t);
    if (g.murk > 0.01) {
      c.globalAlpha = g.murk * 0.42;
      c.fillStyle = m.dark ? '#2a3324' : '#5f6a35';
      c.fillRect(0, 0, W, H);
      c.globalAlpha = 1;
    }
    // bubbles, glowing specks in the deep, and krill near the whales
    for (const q of g.drift) {
      const [x, y] = place(q.u + Math.sin(g.t + q.z * 20) * 0.015, wide ? q.v : 1 - q.v);
      if (m.dark) Art.circle(c, x, y, (0.8 + q.z * 1.8) * S, q.z > 0.65 ? 'rgba(120,240,215,.75)' : 'rgba(150,180,255,.5)');
      else if (m.id === 'whale' && q.z > 0.6) Art.box(c, x, y, 8 * S * q.z, 3.4 * S * q.z, 2, 'rgba(255,160,136,.8)');
      else {
        Art.circle(c, x, y, (1.4 + q.z * 3.4) * S);
        c.strokeStyle = 'rgba(255,255,255,.38)';
        c.lineWidth = 1.3;
        c.stroke();
      }
    }
    for (const o of g.things) {
      if (o.type === 'fact') continue;
      const [x, y] = place(o.u, o.v);
      if (o.type === 'jelly' || o.type === 'puffer') Art.pic(c, o.type, x, y, o.r, o.t);
      else if (o.type === 'treasure') {
        Art.circle(c, x, y, o.r * 1.35, 'rgba(255,255,255,.2)');
        Art.at(c, x, y, o.r, Math.sin(o.t * 1.6) * 0.5, () => Art.PIC[this.LITTER[o.kind % 4]](c));
      } else E.drawGift(o, x, y, o.type);
    }

    const [x, y] = place(s.u, s.v);
    const dir = wide ? 1 : g.dir;
    if (m.dark) this.drawDark(c, E, x, y, dir);
    for (const o of g.things) {
      if (o.type !== 'fact') continue;
      const [fx, fy] = place(o.u, o.v);
      const r = o.r * (m.size ? 1.6 : 1);
      const pulse = 1.35 + Math.sin(o.t * 4) * 0.08;
      Art.circle(c, fx, fy, r * pulse, 'rgba(255,240,160,.3)');
      Art.at(c, fx, fy, 1, 0, () => { c.scale(-1, 1); Art.pic(c, m.art, 0, 0, r, o.t); });
      if (m.net) Art.net(c, fx, fy, r);
    }
    for (const f of g.friends) {
      const [fx, fy] = place(f.u, f.v);
      Art.at(c, fx, fy, 1, 0, () => { c.scale(dir, 1); Art.pic(c, m.art, 0, 0, 23 * S * (m.size || 1), f.t); });
    }
    const shake = s.hurt > 0 && !E.calm ? Math.sin(s.hurt * 60) * 5 * S : 0;
    const bob = E.calm ? 0 : Math.sin(g.t * 2) * 2.5 * S;
    Art.sub(c, x + shake, y + bob, 27 * S, dir, wide ? s.tilt * 0.6 : 0, g.t, s.hurt <= 0);
    E.drawShield(x, y);
  },

  // Deep-sea darkness with a pool of light around the submarine.
  drawDark(c, { W, H, S }, x, y, dir) {
    const r = Math.max(W, H) * 0.62;
    const g = c.createRadialGradient(x, y, 60 * S, x, y, r);
    g.addColorStop(0, 'rgba(3,8,28,0)');
    g.addColorStop(0.45, 'rgba(3,8,28,.28)');
    g.addColorStop(1, 'rgba(3,8,28,.66)');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    const beam = c.createLinearGradient(x, 0, x + dir * 230 * S, 0);
    beam.addColorStop(0, 'rgba(255,248,201,.4)');
    beam.addColorStop(1, 'rgba(255,248,201,0)');
    Art.poly(c, [[x + dir * 26 * S, y], [x + dir * 230 * S, y - 75 * S], [x + dir * 230 * S, y + 85 * S], [x + dir * 26 * S, y + 9 * S]], beam);
  },
};
