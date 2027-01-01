// Ocean Rescue drawings. Animals face right, fit in about -1 to 1, and take the time
// as their argument so they can swim. Light comes from the top left, as in art.js.
{
  const { TAU, PIC, circle, oval, blob, poly, box, line, at } = Art;
  const DARK = '#24183a';

  // Draw a shape, then shade its lower right side.
  function solid(c, pts, color, shade, ox = -0.2, oy = -0.28, r = 1) {
    c.save();
    blob(c, pts, color);
    c.clip();
    c.beginPath();
    c.rect(-3, -3, 6, 6);
    c.arc(ox, oy, r, 0, TAU);
    c.fillStyle = shade;
    c.fill('evenodd');
    c.restore();
  }
  function eye(c, x, y, r) {
    circle(c, x, y, r, '#fff');
    circle(c, x + r * 0.2, y + r * 0.1, r * 0.58, DARK);
    circle(c, x + r * 0.02, y - r * 0.15, r * 0.2, '#fff');
  }
  function smile(c, x, y, r, w = 0.05, from = 0.2, to = Math.PI - 0.2) {
    c.beginPath();
    c.arc(x, y, r, from, to);
    c.strokeStyle = DARK;
    c.lineWidth = w;
    c.lineCap = 'round';
    c.stroke();
  }

  // Some animals reach further than others; this makes them fit the same space.
  const snug = (name, scale, dx, dy) => {
    const full = PIC[name];
    PIC[name] = (c, time) => at(c, dx, dy, scale, 0, () => full(c, time));
  };

  Object.assign(PIC, {
    // ---------- animals ----------
    turtle(c, time) {
      const w = Math.sin((+time || 0) * 3.2) * 0.28;
      at(c, -0.55, 0.22, 1, 0.5 + w * 0.6, () => blob(c, [[-0.05, -0.1], [0.15, 0.05], [-0.2, 0.5], [-0.42, 0.4]], '#4f9a58'));
      solid(c, [[0.5, -0.12], [0.75, -0.32], [1.08, -0.2], [1.1, 0.08], [0.8, 0.2], [0.5, 0.22]], '#7cc473', '#559a58', 0.6, -0.3, 0.5);
      solid(c, [[-0.95, 0.2], [-0.72, -0.35], [-0.1, -0.74], [0.5, -0.42], [0.76, 0.18], [0.4, 0.34], [-0.5, 0.36]], '#a9793f', '#835a2c', -0.3, -0.45, 0.95);
      for (const [x, y, r] of [[-0.45, -0.18, 0.17], [0, -0.38, 0.19], [0.36, -0.12, 0.16], [-0.08, 0.04, 0.16]]) oval(c, x, y, r, r * 0.82, '#d0a05c');
      box(c, -0.72, 0.17, 1.34, 0.17, 0.08, '#f2dda2');
      at(c, 0.28, 0.24, 1, 0.35 + w, () => blob(c, [[-0.16, -0.08], [0.14, -0.06], [-0.05, 0.62], [-0.36, 0.72], [-0.3, 0.3]], '#7cc473'));
      eye(c, 0.84, -0.1, 0.095);
      smile(c, 0.93, 0, 0.1, 0.04, 0.1, 2);
    },
    clownfish(c, time) {
      const w = Math.sin((+time || 0) * 7) * 0.12;
      at(c, -0.62, 0, 1, w, () => { blob(c, [[0.05, -0.12], [-0.42, -0.42], [-0.34, 0], [-0.42, 0.42], [0.05, 0.12]], '#e8641c'); });
      blob(c, [[-0.4, -0.35], [-0.1, -0.78], [0.3, -0.62], [0.35, -0.35]], '#e8641c');
      blob(c, [[-0.25, 0.38], [-0.15, 0.75], [0.15, 0.62], [0.2, 0.38]], '#e8641c');
      c.save();
      oval(c, 0.1, 0, 0.82, 0.52, '#ff8a2b');
      c.clip();
      for (const [x, b] of [[0.42, 0.2], [-0.12, 0.22], [-0.56, 0.16]]) {
        box(c, x - b / 2 - 0.045, -0.7, b + 0.09, 1.4, 0.1, DARK);
        box(c, x - b / 2, -0.7, b, 1.4, 0.08, '#fff');
      }
      c.beginPath();
      c.rect(-2, -2, 4, 4);
      c.arc(-0.02, -0.3, 0.86, 0, TAU);
      c.fillStyle = 'rgba(120,30,20,.28)';
      c.fill('evenodd');
      c.restore();
      at(c, 0.14, 0.12, 1, w * 2, () => oval(c, -0.1, 0.06, 0.2, 0.12, '#e8641c', 0.4));
      eye(c, 0.66, -0.1, 0.12);
      smile(c, 0.74, 0.1, 0.1, 0.045, 0.2, 2.2);
    },
    octopus(c, time) {
      const t = +time || 0;
      const k = (Math.sin(t * 0.9) + 1) / 2; // it changes colour as it swims
      const col = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
      const body = col([235, 104, 92], [150, 96, 214]), dark = col([190, 66, 68], [108, 62, 168]);
      for (let i = 0; i < 8; i++) {
        const x = -0.6 + i * 0.171, s = (i - 3.5) * 0.11, w = Math.sin(t * 3 + i) * 0.09;
        c.beginPath();
        c.moveTo(x * 0.75, 0.12);
        c.bezierCurveTo(x * 0.9, 0.5, x + s + w, 0.55, x + s * 1.3 - w, 0.92);
        c.strokeStyle = i % 2 ? dark : body;
        c.lineWidth = 0.17;
        c.lineCap = 'round';
        c.stroke();
      }
      solid(c, [[0, -1.12], [0.66, -0.85], [0.68, -0.25], [0.52, 0.34], [0, 0.42], [-0.52, 0.34], [-0.68, -0.25], [-0.66, -0.85]], body, dark, -0.2, -0.5, 0.88);
      oval(c, -0.28, -0.72, 0.15, 0.09, 'rgba(255,255,255,.45)', -0.6);
      eye(c, -0.2, -0.24, 0.17);
      eye(c, 0.24, -0.24, 0.17);
      smile(c, 0.02, 0.02, 0.15);
    },
    dolphin(c, time) {
      const w = Math.sin((+time || 0) * 3.5) * 0.14;
      at(c, -0.72, 0.18, 1, w, () => blob(c, [[0.1, -0.08], [-0.2, -0.3], [-0.42, -0.22], [-0.24, 0.06], [-0.3, 0.38], [-0.08, 0.3], [0.1, 0.1]], '#4b7ba6'));
      blob(c, [[-0.2, -0.3], [-0.32, -0.78], [0, -0.66], [0.22, -0.34]], '#4b7ba6');
      c.save();
      blob(c, [[-0.95, 0.2], [-0.5, -0.22], [0, -0.48], [0.45, -0.42], [0.72, -0.16], [1.12, -0.02], [1.1, 0.14], [0.7, 0.2], [0.2, 0.36], [-0.4, 0.32]], '#6ea3cf');
      c.clip();
      blob(c, [[-0.7, 0.34], [-0.1, 0.14], [0.5, 0.06], [1.2, 0.07], [1.2, 0.6], [-0.7, 0.7]], '#e6f2fb');
      c.restore();
      at(c, 0.12, 0.2, 1, -w, () => blob(c, [[-0.1, -0.05], [0.14, -0.02], [-0.02, 0.44], [-0.24, 0.42]], '#4b7ba6'));
      eye(c, 0.56, -0.1, 0.08);
      smile(c, 0.82, -0.08, 0.2, 0.04, 0.5, 2.2);
    },
    whale(c, time) {
      const w = Math.sin((+time || 0) * 2) * 0.12;
      at(c, -0.72, -0.1, 1, w, () => blob(c, [[0.14, 0.14], [-0.14, -0.1], [-0.42, -0.36], [-0.36, -0.52], [-0.08, -0.4], [0.02, -0.6], [0.16, -0.55], [0.14, -0.2]], '#2f62b0'));
      c.save();
      blob(c, [[-0.92, -0.12], [-0.45, -0.1], [0, -0.48], [0.55, -0.52], [1.05, -0.2], [1.08, 0.2], [0.75, 0.48], [0.1, 0.52], [-0.4, 0.32]], '#4a86d8');
      c.clip();
      blob(c, [[-0.3, 0.36], [0.2, 0.16], [0.8, 0.14], [1.3, 0.1], [1.2, 0.8], [-0.2, 0.8]], '#dcebfb');
      for (let i = 0; i < 4; i++) line(c, [[0.16 + i * 0.05, 0.24 + i * 0.075], [1, 0.2 + i * 0.08]], '#a9c6e6', 0.025);
      for (const [x, y] of [[0, -0.28], [0.25, -0.38], [-0.3, -0.02], [-0.05, -0.05]]) circle(c, x, y, 0.045, '#7fb0ee');
      c.restore();
      at(c, 0.2, 0.3, 1, -w * 1.4, () => blob(c, [[-0.1, -0.06], [0.16, -0.02], [-0.08, 0.4], [-0.34, 0.42]], '#2f62b0'));
      eye(c, 0.66, -0.06, 0.07);
      smile(c, 0.82, -0.02, 0.16, 0.04, 0.5, 2.2);
      line(c, [[0.5, -0.56], [0.48, -0.78]], '#bfe6ff', 0.06);
      line(c, [[0.48, -0.78], [0.32, -0.86]], '#bfe6ff', 0.06);
      line(c, [[0.48, -0.78], [0.64, -0.88]], '#bfe6ff', 0.06);
    },
    angler(c, time) {
      const t = +time || 0, w = Math.sin(t * 4) * 0.13;
      const glow = 0.3 + Math.sin(t * 3) * 0.05;
      circle(c, 0.74, -0.78, glow + 0.12, 'rgba(190,255,220,.25)');
      circle(c, 0.74, -0.78, glow * 0.75, 'rgba(210,255,230,.45)');
      c.beginPath();
      c.moveTo(0.1, -0.5);
      c.quadraticCurveTo(0.3, -1.1, 0.72, -0.84);
      c.strokeStyle = '#8c6fb0';
      c.lineWidth = 0.06;
      c.stroke();
      circle(c, 0.74, -0.78, 0.13, '#eaffd8');
      at(c, -0.66, 0.08, 1, w, () => blob(c, [[0.1, -0.12], [-0.34, -0.38], [-0.26, 0], [-0.34, 0.38], [0.1, 0.12]], '#6a4f92'));
      blob(c, [[-0.35, -0.4], [-0.25, -0.75], [0.05, -0.62], [0.15, -0.45]], '#6a4f92');
      c.save();
      blob(c, [[-0.72, 0.05], [-0.4, -0.48], [0.15, -0.64], [0.66, -0.4], [0.88, 0.05], [0.72, 0.52], [0.15, 0.68], [-0.45, 0.48]], '#8c6fb0');
      c.clip();
      c.beginPath();
      c.rect(-2, -2, 4, 4);
      c.arc(0, -0.2, 0.82, 0, TAU);
      c.fillStyle = '#6a4f92';
      c.fill('evenodd');
      blob(c, [[0.1, 0.12], [0.6, 0.02], [1.1, -0.05], [1.1, 0.5], [0.45, 0.42]], '#3a1f4f');
      for (let i = 0; i < 4; i++) {
        const x = 0.3 + i * 0.16;
        poly(c, [[x, 0.06 - i * 0.02], [x + 0.11, 0.05 - i * 0.02], [x + 0.055, 0.2 - i * 0.02]], '#fff');
      }
      c.restore();
      at(c, -0.12, 0.2, 1, -w, () => oval(c, -0.1, 0.05, 0.2, 0.13, '#6a4f92', 0.3));
      eye(c, 0.36, -0.22, 0.16);
    },
    jelly(c, time) {
      const t = +time || 0, q = Math.sin(t * 3) * 0.06;
      for (let i = 0; i < 5; i++) {
        const x = -0.48 + i * 0.24;
        c.beginPath();
        c.moveTo(x, 0);
        c.bezierCurveTo(x + 0.14, 0.35 + q, x - 0.16, 0.6, x + Math.sin(t * 2 + i) * 0.1, 1);
        c.strokeStyle = i % 2 ? '#ff9ad0' : '#ffc4e4';
        c.lineWidth = 0.1;
        c.lineCap = 'round';
        c.stroke();
      }
      blob(c, [[-0.78 - q, 0.16], [-0.7 - q, -0.5], [0, -1.05], [0.7 + q, -0.5], [0.78 + q, 0.16], [0.4, 0.02], [0, 0.18], [-0.4, 0.02]], '#f26bb4');
      blob(c, [[-0.5, -0.1], [-0.5, -0.5], [-0.05, -0.85], [0.1, -0.5], [-0.1, -0.1]], '#ff9ad0');
      eye(c, -0.18, -0.24, 0.11);
      eye(c, 0.2, -0.24, 0.11);
    },
    puffer(c, time) {
      const q = 1 + Math.sin((+time || 0) * 2.5) * 0.05;
      for (let i = 0; i < 14; i++) {
        const a = (i * TAU) / 14;
        poly(c, [[Math.cos(a - 0.13) * 0.72, Math.sin(a - 0.13) * 0.72], [Math.cos(a) * 1.05 * q, Math.sin(a) * 1.05 * q], [Math.cos(a + 0.13) * 0.72, Math.sin(a + 0.13) * 0.72]], '#d98f12');
      }
      c.save();
      circle(c, 0, 0, 0.8, '#ffc93c');
      c.clip();
      oval(c, 0, 0.72, 0.9, 0.5, '#fff6dc');
      for (const [x, y] of [[-0.3, -0.5], [0.1, -0.6], [0.4, -0.45], [-0.55, -0.2]]) circle(c, x, y, 0.08, '#d98f12');
      c.restore();
      eye(c, -0.26, -0.1, 0.17);
      eye(c, 0.26, -0.1, 0.17);
      circle(c, 0, 0.24, 0.1, '#a8431c');
    },

    // ---------- litter ----------
    bottle(c) {
      box(c, -0.15, -1, 0.3, 0.22, 0.05, '#f2553d');
      c.save();
      blob(c, [[-0.16, -0.8], [0.16, -0.8], [0.42, -0.35], [0.42, 0.95], [-0.42, 0.95], [-0.42, -0.35]], '#c9f0f5');
      c.clip();
      c.fillStyle = '#8fd0dc';
      c.fillRect(0.14, -1, 1, 2);
      c.fillStyle = '#2f8fe8';
      c.fillRect(-1, -0.1, 2, 0.5);
      c.restore();
      line(c, [[-0.24, -0.35], [-0.24, 0.55]], 'rgba(255,255,255,.9)', 0.09);
    },
    bag(c) {
      c.lineWidth = 0.12;
      c.strokeStyle = '#e8eef4';
      for (const x of [-0.3, 0.3]) { c.beginPath(); c.ellipse(x, -0.6, 0.16, 0.32, 0, 0, TAU); c.stroke(); }
      solid(c, [[-0.55, -0.5], [0, -0.38], [0.55, -0.5], [0.72, 0.3], [0.6, 0.95], [0, 0.85], [-0.6, 0.95], [-0.72, 0.3]], '#ffffff', '#c3cedb', -0.2, 0, 0.8);
      line(c, [[-0.25, -0.1], [-0.3, 0.5]], '#c3cedb', 0.06);
      line(c, [[0.12, -0.1], [0.08, 0.4]], '#c3cedb', 0.06);
    },
    can(c) {
      box(c, -0.48, -0.78, 0.96, 1.56, 0.14, '#3fb37a');
      box(c, 0.12, -0.78, 0.36, 1.56, 0.14, '#2b8a5b');
      oval(c, 0, -0.76, 0.46, 0.16, '#e3e8ef');
      oval(c, 0.05, -0.76, 0.17, 0.06, '#8b95a5');
      oval(c, 0, 0.78, 0.46, 0.12, '#b9c2ce');
      circle(c, -0.08, 0.05, 0.22, '#fff');
    },
    cup(c) {
      line(c, [[0.1, -0.6], [0.28, -1.05]], '#f2553d', 0.11);
      poly(c, [[-0.52, -0.5], [0.52, -0.5], [0.36, 0.95], [-0.36, 0.95]], '#ffe7c2');
      poly(c, [[0.14, -0.5], [0.52, -0.5], [0.36, 0.95], [0.1, 0.95]], '#e0bd8a');
      poly(c, [[-0.49, -0.15], [0.49, -0.15], [0.43, 0.4], [-0.43, 0.4]], '#f2553d');
      box(c, -0.6, -0.66, 1.2, 0.2, 0.08, '#fff');
    },
    magnet(c) {
      circle(c, 0, 0, 1, '#ffffff');
      c.lineCap = 'butt';
      c.lineWidth = 0.34;
      c.beginPath();
      c.moveTo(-0.38, -0.5);
      c.lineTo(-0.38, 0.1);
      c.arc(0, 0.1, 0.38, Math.PI, 0, true);
      c.lineTo(0.38, -0.5);
      c.strokeStyle = '#d93a26';
      c.stroke();
      c.fillStyle = '#9aa6b8';
      c.fillRect(-0.55, -0.62, 0.34, 0.25);
      c.fillRect(0.21, -0.62, 0.34, 0.25);
    },

    // ---------- sea bed (standing on y = 1) ----------
    weed(c, time) {
      const t = +time || 0;
      for (const [x, h, color] of [[-0.35, 1.3, '#2f9a6a'], [0, 1.85, '#43b57c'], [0.35, 1.1, '#26835a']]) {
        const w = Math.sin(t * 1.4 + x * 4) * 0.16;
        c.beginPath();
        c.moveTo(x, 1);
        c.bezierCurveTo(x + 0.25, 1 - h * 0.35, x - 0.25 + w, 1 - h * 0.65, x + w * 1.6, 1 - h);
        c.strokeStyle = color;
        c.lineWidth = 0.2;
        c.lineCap = 'round';
        c.stroke();
      }
    },
    coral(c) {
      for (const [pts, color, w] of [
        [[[0, 1], [0, 0.1], [-0.05, -0.75]], '#ff7a8a', 0.28], [[[0, 0.35], [-0.5, 0], [-0.58, -0.5]], '#ff7a8a', 0.24],
        [[[0, 0.15], [0.48, -0.15], [0.55, -0.62]], '#e85a72', 0.24], [[[-0.5, 0], [-0.85, -0.1]], '#ff7a8a', 0.2], [[[0.48, -0.15], [0.86, -0.2]], '#e85a72', 0.2],
      ]) line(c, pts, color, w);
      for (const [x, y] of [[-0.05, -0.75], [-0.58, -0.5], [0.55, -0.62], [-0.85, -0.1], [0.86, -0.2], [0, 0.1], [0.02, 0.6]]) circle(c, x, y, 0.06, '#ffe0e4');
    },
    anemone(c, time) {
      const t = +time || 0;
      for (let i = 0; i < 9; i++) {
        const x = -0.64 + i * 0.16, w = Math.sin(t * 2 + i * 0.8) * 0.13;
        c.beginPath();
        c.moveTo(x * 0.7, 0.5);
        c.quadraticCurveTo(x, 0, x * 1.25 + w, -0.45 - (4 - Math.abs(i - 4)) * 0.08);
        c.strokeStyle = i % 2 ? '#b77be0' : '#d6a6f2';
        c.lineWidth = 0.15;
        c.lineCap = 'round';
        c.stroke();
        circle(c, x * 1.25 + w, -0.45 - (4 - Math.abs(i - 4)) * 0.08, 0.1, '#fbe3ff');
      }
      blob(c, [[-0.62, 0.35], [0.62, 0.35], [0.5, 1.05], [-0.5, 1.05]], '#8d52bd');
    },
    starfish(c) {
      at(c, 0, 0.1, 1, 0.2, () => {
        Art.starPath(c, 0.95, 0.48);
        c.lineJoin = 'round';
        c.strokeStyle = c.fillStyle = '#ff9a4d';
        c.lineWidth = 0.24;
        c.stroke();
        c.fill();
        for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5 - Math.PI / 2; circle(c, Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.07, '#ffd9a8'); }
      });
      eye(c, -0.14, 0.05, 0.1);
      eye(c, 0.17, 0.05, 0.1);
    },
    rock(c) {
      solid(c, [[-1.1, 1.1], [-0.95, 0.2], [-0.3, -0.25], [0.4, 0.05], [1.05, 0.5], [1.15, 1.1]], '#6d7f96', '#52627a', -0.5, 0.3, 0.85);
      line(c, [[-0.6, 0.28], [-0.28, 0.08]], '#a3b3c7', 0.1);
    },
    glow(c, time) {
      const k = 0.5 + Math.sin((+time || 0) * 2) * 0.15;
      for (const [x, h, color] of [[-0.45, 0.8, '#5ff0d0'], [0.05, 1.3, '#8fb4ff'], [0.5, 0.6, '#d79bff']]) {
        line(c, [[x, 1], [x, 1 - h]], '#3b5a8c', 0.09);
        c.globalAlpha = k * 0.5;
        circle(c, x, 1 - h, 0.34, color);
        c.globalAlpha = 1;
        circle(c, x, 1 - h, 0.15, color);
      }
    },

    // ---------- quiz pictures ----------
    beach(c) {
      c.save();
      circle(c, 0, 0, 1, '#a8e3f7');
      c.clip();
      c.fillStyle = '#2f9fd0';
      c.fillRect(-1, -0.15, 2, 1);
      blob(c, [[-1.5, 0.35], [-0.2, 0.1], [0.7, 0.5], [1.4, 0.4], [1.4, 1.5], [-1.5, 1.5]], '#f0cd7d');
      circle(c, 0.5, -0.55, 0.2, '#ffcb3a');
      for (const [x, y] of [[-0.5, 0.5], [-0.2, 0.58], [-0.36, 0.7]]) oval(c, x, y, 0.13, 0.16, '#fff');
      c.restore();
    },
    tree(c) {
      box(c, -0.15, 0.1, 0.3, 0.9, 0.08, '#8a5a3a');
      circle(c, -0.4, -0.05, 0.42, '#3f9a4c');
      circle(c, 0.42, -0.05, 0.42, '#2f7f3e');
      circle(c, 0, -0.45, 0.52, '#55b85e');
      for (const [x, y] of [[-0.3, -0.1], [0.3, -0.25], [0, -0.6]]) circle(c, x, y, 0.09, '#f2553d');
    },
    house(c) {
      box(c, -0.68, -0.15, 1.36, 1.1, 0.05, '#ffe7c2');
      box(c, 0.3, -0.15, 0.38, 1.1, 0.05, '#ecc996');
      poly(c, [[-0.92, -0.1], [0, -0.95], [0.92, -0.1]], '#d9583a');
      box(c, -0.18, 0.35, 0.38, 0.6, 0.06, '#7a4a30');
      box(c, -0.55, 0.1, 0.28, 0.28, 0.04, '#7cc8f0');
      box(c, 0.32, 0.1, 0.28, 0.28, 0.04, '#7cc8f0');
    },
    number(c, n) {
      circle(c, 0, 0, 0.92, '#7a2d78');
      c.fillStyle = '#fff';
      c.font = '600 1.3px Fredoka, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(n, 0, 0.08);
    },
    krill(c, time) {
      for (const [x, y, s, r] of [[-0.35, -0.42, 0.62, 0.1], [0.38, 0, 0.66, -0.15], [-0.3, 0.5, 0.56, 0.2]]) {
        at(c, x, y, s, r + Math.sin((+time || 0) * 5 + x) * 0.1, () => {
          line(c, [[0.5, -0.15], [0.95, -0.4]], '#ffb7a0', 0.05);
          line(c, [[0.5, -0.1], [1, -0.18]], '#ffb7a0', 0.05);
          for (let i = 0; i < 5; i++) line(c, [[-0.3 + i * 0.17, 0.12], [-0.36 + i * 0.17, 0.4]], '#e8765c', 0.06);
          blob(c, [[0.7, -0.1], [0.3, -0.3], [-0.3, -0.25], [-0.75, 0.1], [-0.95, 0.35], [-0.5, 0.25], [0.3, 0.18]], '#ff9a80');
          circle(c, 0.48, -0.1, 0.09, DARK);
        });
      }
    },
    bulb(c) {
      circle(c, 0, -0.2, 0.92, 'rgba(255,214,70,.28)');
      blob(c, [[-0.3, 0.4], [-0.62, -0.2], [-0.35, -0.82], [0.35, -0.82], [0.62, -0.2], [0.3, 0.4]], '#ffd646');
      line(c, [[-0.3, -0.45], [-0.16, -0.62]], '#fff', 0.12);
      line(c, [[-0.16, 0.3], [-0.1, -0.1], [0, 0.05], [0.1, -0.1], [0.16, 0.3]], '#c97f0a', 0.06);
      box(c, -0.26, 0.42, 0.52, 0.4, 0.1, '#7d8799');
      line(c, [[-0.24, 0.62], [0.24, 0.62]], '#b9c2ce', 0.06);
    },
    darksea(c) {
      c.save();
      c.beginPath();
      c.roundRect(-0.85, -1, 1.7, 2, 0.25);
      c.clip();
      const g = c.createLinearGradient(0, -0.5, 0, 0.9);
      g.addColorStop(0, '#4fc3e8');
      g.addColorStop(0.5, '#174a8c');
      g.addColorStop(1, '#050c26');
      c.fillStyle = '#cdeffc';
      c.fillRect(-1, -1, 2, 2);
      c.fillStyle = g;
      c.fillRect(-1, -0.5, 2, 2);
      poly(c, [[0.1, -0.5], [0.5, -0.5], [0.15, 0.2], [-0.35, 0.2]], 'rgba(255,255,255,.25)');
      circle(c, 0.45, -0.75, 0.17, '#ffcb3a');
      at(c, -0.1, 0.62, 0.34, 0, () => PIC.angler(c));
      c.restore();
    },
  });

  snug('angler', 0.86, -0.06, 0.16);
  snug('octopus', 0.92, 0, 0.06);

  // ---------- submarine ----------
  Art.sub = (c, x, y, r, dir, tilt, t, happy = true) => {
    c.save();
    c.translate(x, y);
    c.scale(r * dir, r);
    c.rotate(tilt);
    // propeller
    at(c, -1.18, 0.12, 1, 0, () => oval(c, 0, 0, 0.09, 0.42 * Math.abs(Math.cos(t * 14)) + 0.08, '#8fa0bd'));
    line(c, [[-1.15, 0.12], [-0.9, 0.12]], '#6b7a99', 0.14);
    poly(c, [[-0.75, 0.1], [-1.05, -0.38], [-0.78, -0.42], [-0.45, -0.15]], '#d98f12');
    poly(c, [[-0.75, 0.15], [-1.05, 0.64], [-0.78, 0.68], [-0.45, 0.4]], '#c27c08');
    // periscope and tower
    line(c, [[0.05, -0.7], [0.05, -1.14], [0.32, -1.14]], '#d98f12', 0.14);
    circle(c, 0.38, -1.14, 0.12, '#9fdcff');
    box(c, -0.38, -0.82, 0.78, 0.5, 0.14, '#f2553d');
    box(c, 0.12, -0.82, 0.28, 0.5, 0.14, '#c93a33');
    // hull
    c.save();
    oval(c, 0, 0.12, 1.02, 0.62, '#ffc62e');
    c.clip();
    c.beginPath();
    c.rect(-2, -2, 4, 4);
    c.ellipse(-0.12, -0.16, 1.1, 0.72, 0, 0, TAU);
    c.fillStyle = '#e39a12';
    c.fill('evenodd');
    c.restore();
    line(c, [[-0.62, -0.2], [-0.3, -0.34]], 'rgba(255,255,255,.8)', 0.08);
    circle(c, -0.55, 0.16, 0.16, '#4a5080');
    circle(c, -0.55, 0.16, 0.11, '#9fdcff');
    circle(c, 0.98, 0.16, 0.13, '#fff8c9');
    // pilot in the big window
    circle(c, 0.2, 0.06, 0.46, '#4a5080');
    c.save();
    circle(c, 0.2, 0.06, 0.37, '#9fdcff');
    c.clip();
    circle(c, 0.2, -0.16, 0.25, '#6b3a1e');
    circle(c, -0.05, 0.02, 0.1, '#6b3a1e');
    circle(c, 0.45, 0.02, 0.1, '#6b3a1e');
    circle(c, 0.2, 0.1, 0.24, '#f0c09a');
    c.beginPath();
    c.arc(0.2, 0.04, 0.25, Math.PI * 1.05, Math.PI * 1.95);
    c.fillStyle = '#6b3a1e';
    c.fill();
    c.restore();
    circle(c, 0.13, 0.11, 0.036, DARK);
    circle(c, 0.3, 0.11, 0.036, DARK);
    c.beginPath();
    if (happy) c.arc(0.215, 0.17, 0.08, 0.15, Math.PI - 0.15);
    else c.arc(0.215, 0.27, 0.05, Math.PI, 0);
    c.strokeStyle = DARK;
    c.lineWidth = 0.035;
    c.stroke();
    c.restore();
  };

  // An old fishing net over an animal.
  Art.net = (c, x, y, r) => at(c, x, y, r, 0.1, () => {
    c.save();
    circle(c, 0, 0, 1.15, 'rgba(240,250,255,.12)');
    c.clip();
    c.beginPath();
    for (let i = -5; i <= 5; i++) {
      c.moveTo(i * 0.34 - 1.2, -1.2);
      c.lineTo(i * 0.34 + 1.2, 1.2);
      c.moveTo(i * 0.34 + 1.2, -1.2);
      c.lineTo(i * 0.34 - 1.2, 1.2);
    }
    c.strokeStyle = 'rgba(232,240,214,.8)';
    c.lineWidth = 0.05;
    c.stroke();
    c.restore();
    circle(c, 0, 0, 1.15);
    c.strokeStyle = '#e8f0d6';
    c.lineWidth = 0.09;
    c.stroke();
  });

  // Water, light from above, and a sea bed that can slide past. shift is in pixels.
  Art.water = (c, w, h, sky, rays = true) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    sky.forEach((s, i) => g.addColorStop(i / (sky.length - 1), s));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    if (!rays) return;
    const fade = c.createLinearGradient(0, 0, 0, h * 0.8);
    fade.addColorStop(0, 'rgba(255,255,255,.28)');
    fade.addColorStop(1, 'rgba(255,255,255,0)');
    for (const [x, b] of [[0.12, 0.09], [0.38, 0.14], [0.66, 0.07], [0.86, 0.12]]) {
      poly(c, [[x * w, 0], [(x + b) * w, 0], [(x + b * 1.9 - 0.16) * w, h * 0.8], [(x - 0.22) * w, h * 0.8]], fade);
    }
  };
  // clear: leave this much of the left side free of plants, for words.
  Art.seabed = (c, w, h, m, size, shift = 0, t = 0, clear = -Infinity) => {
    const base = h - size * 0.9;
    const hill = (y, amp, color, slide, wave) => {
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w + 20; x += 20) c.lineTo(x, y + Math.sin((x + slide) / wave) * amp);
      c.lineTo(w + 20, h);
      c.closePath();
      c.fillStyle = color;
      c.fill();
    };
    hill(base - size * 0.25, size * 0.16, m.sand[1], shift * 0.5, size * 2.2);
    const gap = size * 2.1, n = Math.ceil(w / gap) + 3, loop = n * gap;
    for (let i = 0; i < n; i++) {
      const x = ((((i * gap - shift) % loop) + loop) % loop) - gap;
      if (x < clear || !m.floor.length) continue;
      const r = size * (0.62 + ((i * 7) % 5) * 0.09);
      Art.pic(c, m.floor[i % m.floor.length], x, base + size * 0.25 - r, r, t + i);
    }
    hill(base + size * 0.2, size * 0.1, m.sand[0], shift, size * 1.5);
  };

  // The Ocean Rescue poster on the arcade menu.
  Art.POSTERS.sea = (c, w, h) => {
    const m = Math.min(w, h * 1.3), first = SEA_MISSIONS[1];
    const flat = w > h * 1.1, low = h < 260, tiny = low && w < 330;
    Art.water(c, w, h, ['#45c8de', '#0f86ad', '#0a4f80']);
    c.globalAlpha = 0.35;
    Art.pic(c, 'whale', w * 0.2, h * 0.2, m * 0.17);
    c.globalAlpha = 1;
    Art.seabed(c, w, h, first, m * 0.13, m * 0.1, 0.5, w * 0.6);
    Art.sub(c, w * (tiny ? 0.45 : flat ? 0.52 : 0.42), h * (tiny ? 0.25 : low ? 0.32 : 0.4), m * 0.135, 1, -0.08, 0.1);
    Art.pic(c, 'turtle', w * 0.83, h * (flat ? 0.56 : 0.6), m * 0.12, 0.4);
    Art.pic(c, 'clownfish', w * (flat ? 0.68 : 0.72), h * (flat ? 0.76 : 0.75), m * 0.055, 0);
    at(c, w * 0.79, h * 0.2, m * 0.055, 0.5, () => PIC.bottle(c));
    at(c, w * 0.92, h * 0.28, m * 0.045, -0.3, () => PIC.can(c));
    for (const [x, y, r] of [[0.36, 0.14, 0.012], [0.4, 0.08, 0.008], [0.6, 0.12, 0.01], [0.94, 0.45, 0.009]]) {
      circle(c, w * x, h * y, m * r);
      c.strokeStyle = 'rgba(255,255,255,.8)';
      c.lineWidth = 1.5;
      c.stroke();
    }
  };
}
