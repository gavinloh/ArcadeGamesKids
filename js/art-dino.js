// Dino Dash drawings. The running animals stand on y = 0, face right, and are about 2 wide.
// Small pictures fit in about -1 to 1. Light comes from the top left, as in art.js.
{
  const { TAU, PIC, circle, oval, blob, poly, box, line, at } = Art;
  const DARK = '#24183a';

  // A curved body with its lower part in shade.
  function body(c, pts, color, shade, cut) {
    c.save();
    blob(c, pts, color);
    c.clip();
    blob(c, cut, shade);
    c.restore();
  }
  function eye(c, x, y, r) {
    circle(c, x, y, r, '#fff');
    circle(c, x + r * 0.2, y + r * 0.1, r * 0.58, DARK);
    circle(c, x, y - r * 0.18, r * 0.2, '#fff');
  }
  function curve(c, pts, color, width) {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    c.bezierCurveTo(...pts.slice(2));
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.stroke();
  }
  // step: where this leg is in its stride. air: both legs tuck up in a jump.
  function leg(c, x, y, step, air, color, w = 0.2) {
    const swing = air ? 0.2 : Math.sin(step) * 0.24, lift = air ? 0.14 : Math.max(0, Math.cos(step)) * 0.14;
    const fx = x + swing, fy = -0.06 - lift;
    line(c, [[x, y], [x + swing * 0.2 - 0.05, (y + fy) / 2], [fx, fy]], color, w);
    oval(c, fx + 0.06, fy, w * 0.75, w * 0.36, color);
  }

  // t: how far it has run. air: it is off the ground. sad: it has just been bumped.
  const DINOS = {
    trex(c, t, air) {
      const bob = air ? 0 : Math.abs(Math.sin(t)) * 0.04;
      leg(c, -0.1, -0.5, t + Math.PI, air, '#b84f28', 0.25);
      c.save();
      c.translate(0, -bob);
      body(c, [[-1.2, -0.72], [-0.6, -0.72], [-0.2, -1.05], [0.22, -1.2], [0.42, -0.9], [0.3, -0.5], [-0.1, -0.34], [-0.5, -0.45]], '#ee7c42', '#c95a2c', [[-1.2, -0.6], [-0.3, -0.6], [0.5, -0.75], [0.5, -0.2], [-0.8, -0.2]]);
      for (const [x, y] of [[-0.62, -0.68], [-0.36, -0.86], [-0.08, -1.02]]) line(c, [[x, y], [x + 0.05, y + 0.16]], '#c95a2c', 0.06);
      // head
      blob(c, [[0.35, -0.98], [0.75, -0.92], [1.08, -0.98], [1.0, -0.8], [0.6, -0.74], [0.32, -0.82]], '#c95a2c');
      blob(c, [[0.1, -1.1], [0.16, -1.55], [0.6, -1.66], [1.08, -1.46], [1.2, -1.14], [0.95, -1], [0.45, -0.98]], '#ee7c42');
      for (let i = 0; i < 4; i++) poly(c, [[0.56 + i * 0.13, -1.01], [0.66 + i * 0.13, -1.02], [0.61 + i * 0.13, -0.91]], '#fff');
      eye(c, 0.52, -1.4, 0.1);
      line(c, [[0.42, -1.55], [0.62, -1.53]], '#c95a2c', 0.06);
      circle(c, 1.08, -1.3, 0.03, '#8a3a1a');
      const w = Math.sin(t * 2) * 0.04;
      line(c, [[0.3, -0.78], [0.46, -0.68 + w], [0.54, -0.74 + w]], '#c95a2c', 0.08);
      c.restore();
      leg(c, 0.02, -0.5, t, air, '#ee7c42', 0.27);
    },
    triceratops(c, t, air) {
      const bob = air ? 0 : Math.abs(Math.sin(t)) * 0.03;
      leg(c, -0.52, -0.42, t + Math.PI, air, '#2b78a8', 0.22);
      leg(c, 0.22, -0.42, t, air, '#2b78a8', 0.22);
      c.save();
      c.translate(0, -bob);
      body(c, [[-1.15, -0.4], [-0.8, -0.62], [-0.45, -0.98], [0.15, -1.02], [0.5, -0.78], [0.42, -0.36], [-0.2, -0.28], [-0.7, -0.32]], '#4aa8d8', '#2f86b8', [[-1.2, -0.42], [-0.3, -0.55], [0.6, -0.5], [0.6, -0.1], [-1, -0.1]]);
      c.restore();
      leg(c, -0.36, -0.42, t, air, '#4aa8d8', 0.24);
      leg(c, 0.36, -0.42, t + Math.PI, air, '#4aa8d8', 0.24);
      c.save();
      c.translate(0, -bob);
      // frill, then face and horns
      blob(c, [[0.2, -0.7], [0.14, -1.2], [0.42, -1.5], [0.74, -1.3], [0.74, -0.76], [0.46, -0.56]], '#f0a33c');
      for (const [x, y] of [[0.21, -1.02], [0.3, -1.28], [0.5, -1.4]]) circle(c, x, y, 0.06, '#fff0c4');
      blob(c, [[0.44, -0.98], [0.66, -1.16], [0.95, -0.98], [1.26, -0.64], [1.16, -0.48], [0.8, -0.44], [0.5, -0.58]], '#4aa8d8');
      blob(c, [[1.06, -0.72], [1.3, -0.64], [1.24, -0.42], [1.06, -0.5]], '#f4d9a0');
      poly(c, [[0.68, -1.06], [0.82, -1], [1.14, -1.44]], '#efd49a');
      poly(c, [[0.84, -1], [0.95, -0.92], [1.32, -1.24]], '#efd49a');
      poly(c, [[1.08, -0.78], [1.18, -0.7], [1.24, -0.94]], '#efd49a');
      eye(c, 0.78, -0.84, 0.085);
      curve(c, [0.86, -0.56, 0.95, -0.5, 1, -0.5, 1.06, -0.55], DARK, 0.035);
      c.restore();
    },
    stegosaurus(c, t, air) {
      const bob = air ? 0 : Math.abs(Math.sin(t)) * 0.03;
      leg(c, -0.3, -0.42, t + Math.PI, air, '#5a3fae', 0.22);
      leg(c, 0.36, -0.4, t, air, '#5a3fae', 0.2);
      c.save();
      c.translate(0, -bob);
      for (const [x, y, s, r] of [[-0.78, -0.72, 0.17, -0.5], [-0.52, -0.98, 0.25, -0.32], [-0.18, -1.16, 0.31, -0.1], [0.18, -1.08, 0.27, 0.15], [0.46, -0.86, 0.18, 0.4]]) {
        at(c, x, y, s, r, () => { blob(c, [[0, -1.25], [0.72, -0.35], [0.5, 0.7], [-0.5, 0.7], [-0.72, -0.35]], '#ffb03a'); blob(c, [[0.05, -1], [0.66, -0.3], [0.46, 0.6], [0.05, 0.6]], '#e8901c'); });
      }
      poly(c, [[-1.06, -0.52], [-0.94, -0.56], [-1.16, -0.86]], '#efd49a');
      poly(c, [[-1.2, -0.44], [-1.08, -0.48], [-1.36, -0.72]], '#efd49a');
      body(c, [[-1.3, -0.4], [-0.85, -0.62], [-0.5, -0.96], [0.1, -1.02], [0.5, -0.74], [0.5, -0.4], [0, -0.26], [-0.6, -0.34]], '#8d70e0', '#6d52c4', [[-1.3, -0.42], [-0.3, -0.52], [0.6, -0.5], [0.6, -0.1], [-1, -0.1]]);
      for (const [x, y] of [[-0.45, -0.7], [-0.15, -0.8], [0.12, -0.68]]) circle(c, x, y, 0.06, '#b29cf2');
      blob(c, [[0.4, -0.72], [0.66, -0.76], [0.95, -0.82], [1.24, -0.62], [1.18, -0.44], [0.8, -0.42], [0.44, -0.44]], '#8d70e0');
      eye(c, 0.92, -0.66, 0.08);
      curve(c, [1, -0.49, 1.06, -0.46, 1.12, -0.48, 1.16, -0.53], DARK, 0.035);
      c.restore();
      leg(c, -0.14, -0.42, t, air, '#8d70e0', 0.24);
      leg(c, 0.46, -0.4, t + Math.PI, air, '#8d70e0', 0.2);
    },
    diplodocus(c, t, air) {
      const bob = air ? 0 : Math.abs(Math.sin(t)) * 0.03, w = Math.sin(t * 0.5) * 0.06;
      leg(c, -0.4, -0.42, t + Math.PI, air, '#2b8a6a', 0.22);
      leg(c, 0.16, -0.42, t, air, '#2b8a6a', 0.22);
      c.save();
      c.translate(0, -bob);
      curve(c, [-0.5, -0.6, -0.9, -0.7, -1.1, -0.3, -1.42, -0.52 + w], '#3fa884', 0.13);
      curve(c, [0.18, -0.68, 0.7, -0.8, 0.5, -1.5, 0.86 + w * 0.5, -1.78], '#4fbf96', 0.25);
      body(c, [[-0.85, -0.55], [-0.5, -0.88], [0, -0.96], [0.4, -0.78], [0.44, -0.42], [0, -0.26], [-0.55, -0.32]], '#4fbf96', '#37a07a', [[-0.9, -0.45], [-0.2, -0.55], [0.5, -0.5], [0.5, -0.1], [-0.8, -0.1]]);
      for (const [x, y] of [[-0.42, -0.72], [-0.12, -0.78], [0.14, -0.66]]) circle(c, x, y, 0.055, '#8fe0c0');
      blob(c, [[0.72 + w * 0.5, -1.92], [1, -1.94], [1.28, -1.76], [1.24, -1.6], [0.92, -1.58], [0.7, -1.7]], '#4fbf96');
      eye(c, 0.94 + w * 0.3, -1.79, 0.08);
      curve(c, [1.02, -1.64, 1.08, -1.61, 1.14, -1.62, 1.2, -1.67], DARK, 0.035);
      c.restore();
      leg(c, -0.24, -0.42, t, air, '#4fbf96', 0.24);
      leg(c, 0.3, -0.42, t + Math.PI, air, '#4fbf96', 0.24);
    },
    velociraptor(c, t, air) {
      const bob = air ? 0 : Math.abs(Math.sin(t)) * 0.05;
      leg(c, -0.08, -0.46, t + Math.PI, air, '#a8442f', 0.14);
      c.save();
      c.translate(0, -bob);
      for (const [x, y, r] of [[-0.92, -0.78, 0.25], [-0.9, -0.71, 0], [-0.88, -0.65, -0.25]]) at(c, x, y, 1, r, () => oval(c, -0.12, 0, 0.2, 0.06, '#2f9fb0'));
      body(c, [[-1.15, -0.72], [-0.5, -0.7], [-0.1, -0.86], [0.22, -1.02], [0.36, -0.72], [0.1, -0.44], [-0.35, -0.5]], '#d9654a', '#b84a34', [[-1, -0.62], [-0.2, -0.62], [0.4, -0.68], [0.3, -0.3], [-0.6, -0.3]]);
      blob(c, [[0.06, -0.86], [0.2, -1.24], [0.42, -1.3], [0.42, -1.05], [0.3, -0.76]], '#d9654a');
      blob(c, [[0.18, -1.2], [0.3, -1.44], [0.6, -1.42], [1.02, -1.18], [0.98, -1.08], [0.6, -1.08], [0.3, -1.04]], '#d9654a');
      for (const [x, y, r] of [[0.28, -1.42, -2], [0.2, -1.34, -2.4], [0.14, -1.22, -2.7]]) at(c, x, y, 1, r, () => oval(c, 0.1, 0, 0.14, 0.045, '#2f9fb0'));
      eye(c, 0.52, -1.28, 0.085);
      curve(c, [0.66, -1.12, 0.76, -1.1, 0.86, -1.1, 0.95, -1.13], DARK, 0.03);
      const w = Math.sin(t * 2) * 0.12;
      for (let i = 0; i < 4; i++) at(c, 0.1 - i * 0.06, -0.7, 1, 0.9 + i * 0.28 + w, () => oval(c, 0.16, 0, 0.24, 0.06, i % 2 ? '#2f9fb0' : '#56c2cf'));
      c.restore();
      leg(c, 0.04, -0.46, t, air, '#d9654a', 0.15);
    },
    pteranodon(c, t, air) {
      const flap = air ? 0.38 + Math.sin(t * 2.2) * 0.55 : 0.4;
      if (!air) { leg(c, -0.06, -0.5, t + Math.PI, false, '#b9701c', 0.1); leg(c, 0.08, -0.5, t, false, '#d98a2c', 0.1); }
      const wing = (color, k) => blob(c, [[0.2, -0.78], [0, -0.9 - flap * 0.9 * k], [-0.5, -0.95 - flap * 1.5 * k], [-1.15, -0.72 - flap * 1.5 * k], [-0.6, -0.62 - flap * 0.5 * k], [-0.2, -0.56]], color);
      wing('#c97a1e', 0.75);
      body(c, [[-0.6, -0.6], [-0.1, -0.84], [0.32, -0.86], [0.4, -0.66], [0.05, -0.48], [-0.35, -0.5]], '#f0a63a', '#d98a2c', [[-0.6, -0.58], [0, -0.64], [0.5, -0.66], [0.3, -0.35], [-0.5, -0.35]]);
      blob(c, [[0.5, -1.1], [0.1, -1.4], [-0.15, -1.5], [0.24, -1.14]], '#e2553d');
      blob(c, [[0.24, -0.86], [0.34, -1.16], [0.62, -1.2], [0.74, -1.02], [0.46, -0.76]], '#f0a63a');
      poly(c, [[0.6, -1.15], [1.4, -0.94], [0.62, -0.92]], '#f8d27a');
      line(c, [[0.66, -1.02], [1.3, -0.94]], '#b9701c', 0.025);
      eye(c, 0.52, -1.06, 0.085);
      wing('#f0a63a', 1);
      line(c, [[0.16, -0.76], [-0.5, -0.9 - flap * 1.4], [-1.05, -0.74 - flap * 1.45]], '#d98a2c', 0.05);
    },
  };
  Art.dino = (c, id, x, y, size, t, air, hurt) => at(c, x, y, size, 0, () => {
    DINOS[id](c, t, air);
    if (hurt) for (const [a, b] of [[-0.3, -1.75], [0.25, -2], [0.8, -2.05]]) at(c, a, b, 0.14, t, () => { Art.starPath(c, 1); c.fillStyle = '#ffe27a'; c.fill(); });
  });

  for (const id of Object.keys(DINOS)) {
    const tall = { diplodocus: 0.92, trex: 0.82, pteranodon: 0.82 }[id] || 0.72;
    PIC[id] = (c) => at(c, 0, tall, { diplodocus: 0.74, pteranodon: 0.8 }[id] || 0.8, 0, () => at(c, id === 'pteranodon' ? -0.1 : 0, id === 'pteranodon' ? 0.2 : 0, 1, 0, () => DINOS[id](c, id === 'pteranodon' ? 0.4 : 0.6, id === 'pteranodon')));
  }

  Object.assign(PIC, {
    // ---------- food and fossils ----------
    meat(c) {
      line(c, [[0.25, 0.25], [0.72, 0.72]], '#fff3dc', 0.2);
      circle(c, 0.84, 0.66, 0.15, '#fff3dc');
      circle(c, 0.66, 0.84, 0.15, '#fff3dc');
      c.save();
      blob(c, [[-0.95, -0.35], [-0.5, -0.95], [0.2, -0.75], [0.52, 0.1], [0.3, 0.42], [-0.1, 0.5], [-0.8, 0.25]], '#c9603a');
      c.clip();
      blob(c, [[-0.3, 0.6], [0.1, 0], [0.6, -0.4], [0.8, 0.7]], '#a3452a');
      c.restore();
      line(c, [[-0.6, -0.3], [-0.38, -0.56]], '#f0a07a', 0.12);
    },
    fish(c) {
      poly(c, [[-0.4, 0], [-1.02, -0.46], [-0.86, 0], [-1.02, 0.46]], '#2f86b8');
      c.save();
      blob(c, [[-0.6, 0], [-0.1, -0.55], [0.6, -0.42], [0.98, 0], [0.6, 0.42], [-0.1, 0.55]], '#56b4e0');
      c.clip();
      blob(c, [[-0.6, 0.15], [0.2, 0.2], [1, 0.1], [0.8, 0.8], [-0.4, 0.8]], '#dff2fb');
      c.restore();
      eye(c, 0.56, -0.08, 0.13);
      for (const x of [-0.05, 0.2]) curve(c, [x, -0.2, x + 0.1, -0.1, x + 0.1, 0.1, x, 0.2], '#2f86b8', 0.05);
    },
    fossil(c) {
      circle(c, 0, 0, 1, '#b98a58');
      circle(c, -0.06, -0.06, 0.88, '#d3a670');
      c.beginPath();
      for (let a = 0; a < 15; a += 0.25) c.lineTo(Math.cos(a) * a * 0.045, Math.sin(a) * a * 0.045);
      c.strokeStyle = '#fff3dc';
      c.lineWidth = 0.15;
      c.lineCap = 'round';
      c.stroke();
      for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10 + 0.4; line(c, [[Math.cos(a) * 0.5, Math.sin(a) * 0.5], [Math.cos(a) * 0.66, Math.sin(a) * 0.66]], '#fff3dc', 0.07); }
    },

    // ---------- things to jump over (standing on y = 1) ----------
    boulder(c) {
      c.save();
      blob(c, [[-1.05, 1.1], [-0.95, 0.2], [-0.35, -0.5], [0.45, -0.35], [1, 0.3], [1.1, 1.1]], '#a39a95');
      c.clip();
      blob(c, [[0, 1.2], [0.25, 0.2], [0.6, -0.5], [1.4, 0], [1.3, 1.3]], '#7f7672');
      c.restore();
      line(c, [[-0.6, 0.15], [-0.28, -0.18]], '#d4cdc9', 0.12);
    },
    log(c) {
      box(c, -1, 0.15, 1.9, 0.85, 0.3, '#8a5a36');
      box(c, -1, 0.6, 1.9, 0.4, 0.2, '#6d4326');
      for (const [x, y, w] of [[-0.7, 0.4, 0.5], [-0.3, 0.7, 0.55]]) line(c, [[x, y], [x + w, y]], '#5a3620', 0.06);
      oval(c, 0.82, 0.58, 0.24, 0.42, '#e6bd84');
      oval(c, 0.82, 0.58, 0.13, 0.24, '#c99a5c');
      oval(c, 0.82, 0.58, 0.05, 0.1, '#e6bd84');
      line(c, [[-0.5, 0.15], [-0.6, -0.15]], '#8a5a36', 0.16);
      circle(c, -0.62, -0.2, 0.17, '#5cb356');
    },
    nest(c) {
      for (const [x, r] of [[-0.42, -0.2], [0.42, 0.2], [0, 0]]) at(c, x, 0.32, 1, r, () => { oval(c, 0, 0, 0.29, 0.4, '#fff3de'); c.strokeStyle = '#d9c08f'; c.lineWidth = 0.05; c.stroke(); circle(c, -0.08, -0.12, 0.05, '#c9b08a'); circle(c, 0.1, 0.02, 0.05, '#c9b08a'); });
      blob(c, [[-1.05, 0.45], [0, 0.66], [1.05, 0.45], [0.85, 1.08], [-0.85, 1.08]], '#a8743c');
      for (let i = 0; i < 6; i++) line(c, [[-0.8 + i * 0.28, 0.66 + (i % 2) * 0.1], [-0.5 + i * 0.28, 0.9 - (i % 2) * 0.12]], i % 2 ? '#d3a25c' : '#7d5226', 0.07);
    },
    stump(c) {
      poly(c, [[-0.55, -0.5], [0.55, -0.5], [0.75, 1], [-0.75, 1]], '#8a5a36');
      poly(c, [[0.15, -0.5], [0.55, -0.5], [0.75, 1], [0.2, 1]], '#6d4326');
      oval(c, 0, -0.5, 0.55, 0.2, '#e6bd84');
      oval(c, 0, -0.5, 0.3, 0.1, '#c99a5c');
      line(c, [[-0.3, 0], [-0.34, 0.6]], '#6d4326', 0.07);
    },

    raincloud(c, time) {
      const t = +time || 0;
      for (const [x, k] of [[-0.45, 0], [0, 0.4], [0.45, 0.75]]) {
        const y = 0.62 + ((t * 0.7 + k) % 1) * 0.35;
        line(c, [[x, y], [x - 0.06, y + 0.16]], '#3f86d0', 0.1);
      }
      for (const [x, y, r] of [[-0.5, 0.1, 0.42], [0.05, -0.22, 0.58], [0.6, 0.12, 0.38]]) circle(c, x, y, r, '#6b7690');
      box(c, -0.92, 0.1, 1.9, 0.44, 0.22, '#6b7690');
      box(c, -0.75, 0.36, 1.6, 0.18, 0.09, '#555f78');
      circle(c, -0.12, -0.38, 0.2, '#8b96ae');
      eye(c, -0.14, 0.08, 0.11);
      eye(c, 0.24, 0.08, 0.11);
      line(c, [[-0.02, 0.32], [0.12, 0.32]], DARK, 0.05);
    },

    // ---------- quiz pictures ----------
    footprint(c) {
      circle(c, 0, 0, 1, '#e6c48e');
      for (const r of [-0.62, 0, 0.62]) at(c, 0, 0.3, 1, r, () => blob(c, [[-0.17, 0], [-0.2, -0.6], [0, -0.98], [0.2, -0.6], [0.17, 0]], '#a87b48'));
      circle(c, 0, 0.38, 0.33, '#a87b48');
    },
    plates(c) {
      for (const [x, y, s, r] of [[-0.66, 0.2, 0.34, -0.4], [0.66, 0.2, 0.34, 0.4], [0, -0.12, 0.52, 0]]) at(c, x, y, s, r, () => { blob(c, [[0, -1.3], [0.75, -0.3], [0.5, 0.8], [-0.5, 0.8], [-0.75, -0.3]], '#ffb03a'); blob(c, [[0.05, -1.05], [0.68, -0.3], [0.46, 0.7], [0.05, 0.7]], '#e8901c'); });
      c.save();
      c.beginPath();
      c.rect(-1, 0.1, 2, 0.8);
      c.clip();
      oval(c, 0, 0.95, 1, 0.72, '#8d70e0');
      c.restore();
    },
    spikes(c) {
      for (const [x, y, a, b] of [[-0.1, 0, -0.35, -0.9], [0.24, -0.16, 0.2, -1], [0.5, 0.1, 0.98, -0.55], [0.3, 0.3, 0.9, 0.2]]) poly(c, [[x - 0.15, y + 0.1], [x + 0.15, y + 0.05], [a, b]], '#e6c27a');
      curve(c, [-0.95, 0.8, -0.4, 0.9, 0, 0.6, 0.35, 0.1], '#8d70e0', 0.42);
    },
    bus(c) {
      for (const [y, color, dark] of [[-0.42, '#e8503a', '#b93626'], [0.42, '#2f7fd6', '#2361ab']]) {
        at(c, 0, y, 1, 0, () => {
          box(c, -0.95, -0.34, 1.9, 0.6, 0.12, color);
          box(c, -0.95, 0.06, 1.9, 0.2, 0.08, dark);
          for (let i = 0; i < 5; i++) box(c, -0.85 + i * 0.35, -0.24, 0.27, 0.24, 0.05, '#d4f0fb');
          for (const x of [-0.55, 0.55]) { circle(c, x, 0.26, 0.14, DARK); circle(c, x, 0.26, 0.06, '#dfe5fa'); }
        });
      }
    },
    banana(c) {
      blob(c, [[-0.85, -0.55], [-0.7, 0.1], [-0.1, 0.55], [0.7, 0.45], [0.95, 0.15], [0.9, 0.55], [0.2, 1], [-0.6, 0.72], [-1, 0]], '#ffd23f');
      blob(c, [[-0.85, 0.15], [-0.2, 0.78], [0.5, 0.8], [0.92, 0.45], [0.3, 1], [-0.6, 0.75]], '#e8ac1c');
      line(c, [[-0.88, -0.5], [-0.86, -0.72]], '#7a5a1e', 0.14);
    },
    feather(c) {
      at(c, 0, 0, 1, 0.5, () => {
        blob(c, [[0, -1.1], [0.42, -0.6], [0.4, 0.2], [0, 0.65], [-0.4, 0.2], [-0.42, -0.6]], '#56c2cf');
        blob(c, [[0, -1], [0.38, -0.55], [0.36, 0.15], [0, 0.55]], '#2f9fb0');
        line(c, [[0, -0.8], [0, 1.05]], '#fff6dc', 0.07);
        for (const y of [-0.3, 0.05]) { line(c, [[0, y], [-0.25, y - 0.18]], '#fff6dc', 0.04); line(c, [[0, y], [0.25, y - 0.18]], '#fff6dc', 0.04); }
      });
    },
    bird(c) {
      line(c, [[-0.05, 0.5], [-0.05, 0.95]], '#d98a2c', 0.07);
      line(c, [[0.18, 0.5], [0.18, 0.95]], '#d98a2c', 0.07);
      poly(c, [[-0.5, 0.1], [-1.08, 0.12], [-1, 0.42], [-0.4, 0.45]], '#3f5fa8');
      c.save();
      blob(c, [[-0.65, 0.15], [-0.2, -0.35], [0.2, -0.85], [0.72, -0.6], [0.62, 0.1], [0.3, 0.62], [-0.3, 0.62]], '#5f86d8');
      c.clip();
      blob(c, [[0.1, 0.1], [0.7, -0.35], [0.9, 0.4], [0.2, 0.9], [-0.2, 0.6]], '#ffb48a');
      c.restore();
      blob(c, [[-0.55, 0.05], [0.02, -0.18], [0.15, 0.18], [-0.35, 0.42]], '#3f5fa8');
      poly(c, [[0.66, -0.6], [1.02, -0.45], [0.66, -0.36]], '#ffb41f');
      eye(c, 0.42, -0.52, 0.11);
    },
  });

  // ---------- the land of dinosaurs ----------
  function volcano(c, x, y, s, color, dark) {
    poly(c, [[x - s * 1.1, y], [x - s * 0.22, y - s], [x + s * 0.22, y - s], [x + s * 1.1, y]], color);
    poly(c, [[x + s * 0.05, y - s], [x + s * 0.22, y - s], [x + s * 1.1, y], [x + s * 0.3, y]], dark);
    blob(c, [[x - s * 0.24, y - s * 1.02], [x + s * 0.24, y - s * 1.02], [x + s * 0.14, y - s * 0.62], [x + s * 0.02, y - s * 0.78], [x - s * 0.08, y - s * 0.52], [x - s * 0.16, y - s * 0.8]], '#f2553d');
    for (const [a, b, r] of [[0.02, 1.16, 0.13], [0.2, 1.34, 0.18], [0.46, 1.5, 0.22]]) circle(c, x + a * s, y - b * s, r * s, 'rgba(255,255,255,.55)');
  }
  Art.dinoSky = (c, w, h, sky, base) => {
    const m = Math.min(w, h), g = c.createLinearGradient(0, 0, 0, base);
    g.addColorStop(0, sky[0]);
    g.addColorStop(1, sky[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    circle(c, w * 0.2, base * 0.42, m * 0.15, 'rgba(255,255,255,.28)');
    circle(c, w * 0.2, base * 0.42, m * 0.095, '#fff6d4');
    volcano(c, w * 0.74, base, Math.min(m * 0.48, base * 0.5), '#a8746a', '#8d5d58');
  };
  const wrap = (x, loop) => ((x % loop) + loop) % loop;
  function palm(c, x, y, s) {
    const trunk = '#86a06c', leaf = '#7fb878'; // pale, so it never looks like something to jump over
    curve(c, [x, y, x + s * 0.08, y - s * 0.4, x - s * 0.04, y - s * 0.7, x + s * 0.06, y - s], trunk, s * 0.1);
    for (const r of [-2.9, -2.3, -1.57, -0.85, -0.25]) at(c, x + s * 0.06, y - s, s, r, () => blob(c, [[0, 0], [0.25, -0.12], [0.58, 0.02], [0.25, 0.07]], leaf));
  }
  function fern(c, x, y, s) {
    for (const r of [-2.6, -2.1, -1.57, -1, -0.5]) at(c, x, y, s, r, () => blob(c, [[0, -0.06], [0.5, -0.16], [1, 0], [0.5, 0.12], [0, 0.06]], r > -1.6 ? '#2f8a3f' : '#4aa850'));
  }
  // Everything that slides past. run is in pixels.
  Art.dinoLand = (c, w, h, base, run, size) => {
    const row = (gap, speed, draw) => {
      const n = Math.ceil(w / gap) + 3, loop = n * gap;
      for (let i = 0; i < n; i++) draw(wrap(i * gap - run * speed, loop) - gap, i);
    };
    c.beginPath();
    c.moveTo(0, base);
    for (let x = 0; x <= w + 20; x += 20) c.lineTo(x, base - size * (0.35 + Math.sin((x + run * 0.12) / (size * 1.7)) * 0.22));
    c.lineTo(w + 20, base + 2);
    c.lineTo(0, base + 2);
    c.fillStyle = '#9cc98a';
    c.fill();
    row(size * 2.3, 0.3, (x, i) => palm(c, x + (i % 3) * size * 0.3, base, size * (1.15 + (i % 3) * 0.25)));
    row(size * 3.7, 0.6, (x, i) => (i % 2 ? palm(c, x, base, size * 2) : fern(c, x, base + 2, size * 0.42)));
    // the ground, with old layers and fossils inside
    const deep = h - base;
    box(c, 0, base, w, deep, 0, '#b9824c');
    box(c, 0, base + deep * 0.42, w, deep, 0, '#a06c3c');
    box(c, 0, base + deep * 0.75, w, deep, 0, '#875730');
    box(c, 0, base, w, Math.min(size * 0.16, deep * 0.3), 0, '#5cae52');
    row(size * 0.8, 1, (x, i) => line(c, [[x, base + 2], [x + size * 0.05 * (i % 2 ? 1 : -1), base - size * 0.1]], '#4a9a44', size * 0.045));
    row(size * 2.6, 1, (x, i) => {
      const y = base + Math.min(deep * 0.62, size * (0.55 + (i % 3) * 0.35));
      if (y + size * 0.2 > h) return;
      c.globalAlpha = 0.6;
      if (i % 2) at(c, x, y, size * 0.17, i, () => { line(c, [[-0.7, 0], [0.7, 0]], '#f0d9b0', 0.3); for (const s of [-1, 1]) { circle(c, s * 0.8, -0.2, 0.24, '#f0d9b0'); circle(c, s * 0.8, 0.2, 0.24, '#f0d9b0'); } });
      else at(c, x, y, size * 0.19, i, () => { c.beginPath(); for (let a = 0; a < 14; a += 0.4) c.lineTo(Math.cos(a) * a * 0.06, Math.sin(a) * a * 0.06); c.strokeStyle = '#f0d9b0'; c.lineWidth = 0.17; c.stroke(); });
      c.globalAlpha = 1;
    });
  };
  // Dusk behind the menus, dark enough for white words.
  Art.dinoDusk = (c, w, h) => {
    const m = Math.min(w, h), g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#47202f');
    g.addColorStop(1, '#96431f');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    Art.starfield(c, w, h * 0.4, Math.round(w / 24));
    c.globalAlpha = 0.35;
    volcano(c, w * 0.8, h * 0.9, m * 0.4, '#6b2f2a', '#552424');
    c.globalAlpha = 1;
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w + 20; x += 20) c.lineTo(x, h * (0.9 + Math.sin((x / w) * 6) * 0.02));
    c.lineTo(w + 20, h);
    c.fillStyle = '#5f2a1a';
    c.fill();
  };

  Art.POSTERS.dino = (c, w, h) => {
    const m = Math.min(w, h * 1.3), base = h * 0.84;
    const g = c.createLinearGradient(0, 0, 0, base);
    g.addColorStop(0, '#b8402f');
    g.addColorStop(1, '#e08a3c');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    circle(c, w * 0.16, h * 0.2, m * 0.08, '#ffe9b0');
    volcano(c, w * 0.42, base, h * 0.5, '#8f3f33', '#77322a');
    box(c, 0, base, w, h, 0, '#7a4a26');
    box(c, 0, base, w, h * 0.035, 0, '#4f9a48');
    fern(c, w * 0.96, base + 2, m * 0.13);
    Art.dino(c, 'triceratops', w * (w > h * 1.6 ? 0.58 : 0.5), base, m * (w > h * 1.6 ? 0.14 : 0.1), 0.6, false);
    Art.dino(c, 'trex', w * 0.75, base, m * 0.22, 0.7, false);
  };
}
