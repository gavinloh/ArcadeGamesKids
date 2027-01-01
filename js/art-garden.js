// Garden Catch drawings: plants that grow, the smiling pot, what falls from the sky,
// and the places plants live. Small pictures fit in about -1 to 1, as in art.js.
{
  const { TAU, PIC, circle, oval, blob, poly, box, line, at, starPath } = Art;
  const DARK = '#24183a';
  const ease = (x) => Math.min(1, Math.max(0, x));

  function shaded(c, shape, color, dark, x, y, r) {
    c.save();
    shape(color);
    c.clip();
    c.beginPath();
    c.rect(-4, -4, 8, 8);
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = dark;
    c.fill('evenodd');
    c.restore();
  }
  const solid = (c, pts, color, dark, x = -0.2, y = -0.25, r = 1) => shaded(c, (f) => blob(c, pts, f), color, dark, x, y, r);
  function face(c, x, y, s) {
    for (const d of [-1, 1]) {
      circle(c, x + d * s * 0.42, y, s * 0.17, DARK);
      circle(c, x + d * s * 0.42 - s * 0.05, y - s * 0.06, s * 0.06, '#fff');
    }
    c.beginPath();
    c.arc(x, y + s * 0.08, s * 0.28, 0.2, Math.PI - 0.2);
    c.strokeStyle = DARK;
    c.lineWidth = s * 0.11;
    c.lineCap = 'round';
    c.stroke();
  }
  function leaf(c, x, y, size, rot, color = '#4fae4a') {
    at(c, x, y, size, rot, () => {
      blob(c, [[0, 0.1], [0.3, -0.34], [0.8, -0.3], [1.05, 0], [0.75, 0.24], [0.3, 0.26]], color);
      line(c, [[0.1, 0.02], [0.8, -0.03]], 'rgba(20,70,30,.35)', 0.05);
    });
  }
  function berry(c, x, y, s) {
    at(c, x, y, s, 0, () => {
      solid(c, [[-0.75, -0.55], [0, -0.7], [0.75, -0.55], [0.72, 0.15], [0, 1.1], [-0.72, 0.15]], '#ec3f3a', '#b92630', -0.25, -0.3, 0.9);
      for (const [a, b] of [[-0.4, -0.2], [0.05, -0.3], [0.42, -0.15], [-0.2, 0.2], [0.24, 0.22], [0, 0.58]]) oval(c, a, b, 0.055, 0.085, '#ffe08a');
      for (let i = 0; i < 5; i++) leaf(c, 0, -0.6, 0.5, -Math.PI * (0.02 + i * 0.24), '#3f9a3f');
    });
  }
  function blossom(c, x, y, s, petal = '#ffffff') {
    for (let i = 0; i < 5; i++) circle(c, x + Math.cos((i * TAU) / 5 - 1.57) * s * 0.52, y + Math.sin((i * TAU) / 5 - 1.57) * s * 0.52, s * 0.4, petal);
    circle(c, x, y, s * 0.3, '#ffc62e');
  }
  function apple(c, x, y, s) {
    at(c, x, y, s, 0, () => {
      line(c, [[0, -0.5], [0.08, -0.98]], '#7a4a30', 0.13);
      leaf(c, 0.06, -0.8, 0.5, -0.4);
      solid(c, [[0, -0.5], [0.55, -0.75], [0.98, -0.2], [0.8, 0.6], [0.3, 0.95], [0, 0.82], [-0.3, 0.95], [-0.8, 0.6], [-0.98, -0.2], [-0.55, -0.75]], '#e8433a', '#b92a2a', -0.25, -0.25, 1);
      line(c, [[-0.6, -0.15], [-0.45, -0.4]], 'rgba(255,255,255,.8)', 0.13);
    });
  }
  function sunHead(c, x, y, s, smiling = true) {
    at(c, x, y, s, 0, () => {
      for (let ring = 0; ring < 2; ring++) {
        for (let i = 0; i < 12; i++) at(c, 0, 0, 1, ((i + ring / 2) * TAU) / 12, () => oval(c, 0.72, 0, 0.3, 0.15, ring ? '#ffc62e' : '#f09a17'));
      }
      circle(c, 0, 0, 0.53, '#8a5230');
      circle(c, -0.04, -0.05, 0.45, '#a0643c');
      if (smiling) face(c, 0, -0.04, 0.5);
    });
  }

  // ---------- growing plants ----------
  // Soil is at y = 0 and the pot is 1 wide. k is the growth: 0 is a seed, 3 is fully grown.
  const GROW = {
    sunflower(c, k, t) {
      const h = k * 0.58, sway = Math.sin(t * 1.3) * 0.03 * k;
      line(c, [[0, 0.05], [sway * 0.4, -h * 0.5], [sway, -h]], '#3f9a3f', 0.05 + k * 0.016);
      for (const [from, y, d] of [[0.5, 0.28, 1], [0.9, 0.42, -1], [1.4, 0.58, 1], [1.8, 0.7, -1]]) {
        const s = ease(k - from) * 0.42;
        if (s > 0.02) at(c, sway * y, -h * y, 1, 0, () => { c.scale(d, 1); leaf(c, 0, 0, s, -0.35); });
      }
      if (k < 2) { leaf(c, sway, -h, 0.1 + k * 0.1, -0.5); at(c, sway, -h, 1, 0, () => { c.scale(-1, 1); leaf(c, 0, 0, 0.1 + k * 0.1, -0.5); }); }
      const open = ease((k - 1.9) / 1.1);
      if (open > 0) sunHead(c, sway, -h, 0.14 + open * 0.38, open > 0.6);
    },
    carrot(c, k, t) {
      for (let i = 0; i < 7; i++) {
        const a = (i - 3) * 0.24 + Math.sin(t * 1.5 + i) * 0.03, len = (0.1 + k * 0.3) * (1 - Math.abs(i - 3) * 0.08);
        const x = Math.sin(a) * len, y = -Math.cos(a) * len;
        line(c, [[0, 0.04], [x, y]], i % 2 ? '#3f9a3f' : '#55b04f', 0.045);
        for (const q of [0.55, 0.75, 0.95]) {
          line(c, [[x * q, y * q], [x * q - 0.05 * k, y * q - 0.05 * k]], '#55b04f', 0.035);
          line(c, [[x * q, y * q], [x * q + 0.05 * k, y * q - 0.05 * k]], '#55b04f', 0.035);
        }
      }
    },
    strawberry(c, k, t) {
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * (0.08 + i * 0.14), len = 0.1 + k * 0.2;
        const x = Math.cos(a) * len * 1.15, y = Math.sin(a) * len + Math.sin(t * 1.4 + i) * 0.01;
        line(c, [[0, 0.03], [x, y]], '#3f9a3f', 0.04);
        const s = 0.05 + k * 0.062;
        for (const [dx, dy] of [[-0.8, 0.1], [0.8, 0.1], [0, -0.75]]) circle(c, x + dx * s, y + dy * s, s, i % 2 ? '#4fae4a' : '#3c9440');
      }
      const ripe = ease((k - 2) / 0.8);
      const bloom = ease(k - 0.9) * (1 - ripe);
      for (const [x, y] of [[-0.42, -0.42], [0.08, -0.72], [0.45, -0.36], [-0.14, -0.3]]) {
        if (bloom > 0.02) blossom(c, x, y, 0.15 * bloom);
        if (ripe > 0.02) berry(c, x, y + ripe * 0.08, 0.17 * ripe);
      }
    },
    cactus(c, k) {
      const h = 0.14 + k * 0.48, w = 0.17 + k * 0.05;
      const limb = (x, y, lw, lh) => {
        box(c, x - lw, y - lh, lw * 2, lh + 0.05, lw, '#3f9a5a');
        box(c, x + lw * 0.25, y - lh, lw * 0.75, lh + 0.05, lw * 0.6, '#2c7a45');
        for (let q = y - lh + lw; q < y - 0.04; q += 0.17) for (const s of [-0.5, 0.35]) line(c, [[x + lw * s, q], [x + lw * s + 0.04, q - 0.045]], '#e8f5c8', 0.025);
      };
      const arm = ease(k - 1.1);
      if (arm > 0.05) {
        for (const [d, y, l] of [[-1, 0.5, 0.42], [1, 0.36, 0.55]]) {
          line(c, [[0, -h * y], [d * (w + 0.2 * arm), -h * y]], d < 0 ? '#3f9a5a' : '#2c7a45', 0.17 * arm + 0.02);
          limb(d * (w + 0.22 * arm), -h * y + 0.05, 0.1 * arm, l * arm);
        }
      }
      limb(0, 0.03, w, h);
      const open = ease(k - 2.1);
      if (open > 0.02) { for (let i = 0; i < 5; i++) at(c, 0, -h + 0.02, 1, -Math.PI * (0.1 + i * 0.2), () => oval(c, 0.14 * open, 0, 0.15 * open, 0.07 * open, '#ff6fa8')); circle(c, 0, -h, 0.07 * open, '#ffe27a'); }
    },
    rice(c, k, t) {
      for (let i = 0; i < 9; i++) {
        const d = (i - 4) / 4, len = (0.15 + k * 0.52) * (1 - Math.abs(d) * 0.2), w = Math.sin(t * 1.6 + i) * 0.03 * k;
        const x = d * 0.16, tx = d * (0.2 + k * 0.17) + w, ty = -len;
        c.beginPath();
        c.moveTo(x, 0.06);
        c.quadraticCurveTo(x + d * 0.03, -len * 0.7, tx, ty);
        c.strokeStyle = i % 2 ? '#58b04c' : '#7cc653';
        c.lineWidth = 0.055;
        c.lineCap = 'round';
        c.stroke();
        const ripe = ease(k - 1.9);
        if (ripe > 0.02 && i % 2 === 0) for (let q = 0; q < 6; q++) oval(c, tx + (d || 0.3) * q * 0.045 * ripe, ty + q * q * 0.012 + q * 0.03, 0.035 * ripe + 0.008, 0.06 * ripe + 0.01, '#f0c04a', 0.5 - d);
      }
    },
    apple(c, k, t) {
      const h = k * 0.36, r = k * 0.23;
      line(c, [[0, 0.05], [0, -h]], k < 0.8 ? '#4f9a46' : '#8a5a3a', 0.05 + k * 0.05);
      if (k > 1.2) { line(c, [[0, -h * 0.7], [-r * 0.5, -h - r * 0.2]], '#8a5a3a', 0.07); line(c, [[0, -h * 0.6], [r * 0.5, -h - r * 0.2]], '#8a5a3a', 0.07); }
      if (k < 0.9) { leaf(c, 0, -h, 0.1 + k * 0.2, -0.5); at(c, 0, -h, 1, 0, () => { c.scale(-1, 1); leaf(c, 0, 0, 0.1 + k * 0.2, -0.5); }); return; }
      const w = Math.sin(t * 1.2) * 0.012;
      circle(c, r * 0.75 + w, -h - r * 0.45, r * 0.8, '#2f8a3f');
      circle(c, -r * 0.75 + w, -h - r * 0.45, r * 0.8, '#3f9f4a');
      circle(c, w, -h - r * 1.15, r * 0.95, '#55b85a');
      const ripe = ease((k - 2.1) / 0.8), bloom = ease((k - 1.3) * 1.5) * (1 - ripe);
      for (const [x, y] of [[-0.9, -0.4], [0.05, -0.45], [0.85, -0.55], [-0.35, -1.3], [0.45, -1.35]]) {
        if (bloom > 0.02) blossom(c, x * r + w, -h + y * r, 0.09 * bloom, '#ffe3ee');
        if (ripe > 0.02) apple(c, x * r + w, -h + y * r, 0.13 * ripe);
      }
    },
  };

  // The pot and its plant. (x, y) is the middle of the soil, size is the pot's width.
  Art.pot = (c, id, x, y, size, k, t, happy = true) => at(c, x, y, size, 0, () => {
    for (const s of [-1, 1]) { circle(c, s * 0.27, 0.82, 0.13, '#4a5080'); circle(c, s * 0.27, 0.82, 0.055, '#dfe5fa'); }
    const shape = [[-0.5, 0], [0.5, 0], [0.38, 0.78], [-0.38, 0.78]];
    if (id === 'carrot') {
      poly(c, shape, '#7a4a30');
      for (const [a, b] of [[-0.3, 0.25], [0.3, 0.4], [-0.22, 0.6], [0.24, 0.16]]) circle(c, a, b, 0.035, '#a06a44');
      const q = k / 3;
      for (const d of [-1, 1]) line(c, [[0, 0.1 + q * 0.2], [d * (0.08 + q * 0.2), 0.16 + q * 0.34]], '#d9a06a', 0.02);
      blob(c, [[-0.05 - q * 0.17, 0.03], [0.05 + q * 0.17, 0.03], [0.04 + q * 0.13, 0.14 + q * 0.22], [0.01, 0.16 + q * 0.58], [-0.04 - q * 0.13, 0.14 + q * 0.22]], '#ff8a2b');
      for (const b of [0.15, 0.28]) if (q > 0.4) line(c, [[-0.1 * q, b], [0.03 * q, b]], '#d9661c', 0.025);
      poly(c, [[-0.46, 0.05], [-0.34, 0.05], [-0.27, 0.74], [-0.35, 0.74]], 'rgba(255,255,255,.3)');
      box(c, -0.55, -0.07, 1.1, 0.15, 0.06, '#cfeaf5');
    } else {
      const water = id === 'rice';
      const colors = water ? ['#3f86d0', '#2c64a8', '#5aa0e6'] : ['#e07a4a', '#b9552f', '#f09566'];
      poly(c, shape, colors[0]);
      poly(c, [[0.18, 0], [0.5, 0], [0.38, 0.78], [0.12, 0.78]], colors[1]);
      box(c, -0.56, -0.08, 1.12, 0.22, 0.06, colors[2]);
      box(c, 0.22, -0.08, 0.34, 0.22, 0.06, colors[0]);
      oval(c, 0, -0.06, 0.48, 0.07, water ? '#bfe9ff' : '#6b4028');
      if (happy) face(c, 0, 0.36, 0.34);
      else {
        for (const s of [-1, 1]) line(c, [[s * 0.18, 0.31], [s * 0.1, 0.36], [s * 0.18, 0.41]], DARK, 0.035);
        circle(c, 0, 0.5, 0.05, DARK);
      }
    }
    if (k < 0.35) oval(c, 0, -0.05, 0.09, 0.055, '#e6c27a');
    if (k > 0.03) GROW[id](c, k, t);
  });

  Object.assign(PIC, {
    // ---------- stickers ----------
    sunflower(c) { line(c, [[0, 0.3], [0, 1]], '#3f9a3f', 0.14); leaf(c, 0.03, 0.85, 0.55, -0.4); sunHead(c, 0, -0.14, 0.86); },
    carrot(c) {
      for (const [a, b] of [[-0.4, -0.95], [-0.15, -1.08], [0.15, -1.08], [0.4, -0.95]]) line(c, [[0, -0.45], [a, b]], '#4fae4a', 0.16);
      solid(c, [[-0.52, -0.5], [0, -0.62], [0.52, -0.5], [0.42, 0.15], [0.02, 1.15], [-0.42, 0.15]], '#ff8a2b', '#d9661c', -0.25, -0.2, 0.85);
      line(c, [[-0.38, 0.28], [-0.16, 0.28]], '#d9661c', 0.06);
      line(c, [[0.05, 0.55], [0.2, 0.55]], '#b9501a', 0.06);
      face(c, 0, -0.16, 0.5);
    },
    strawberry(c) { berry(c, 0, -0.02, 0.92); },
    cactus(c) {
      for (const [d, y, l] of [[-1, 0.15, 0.5], [1, 0.3, 0.6]]) { line(c, [[0, y], [d * 0.62, y], [d * 0.62, y - l]], d < 0 ? '#3f9a5a' : '#2c7a45', 0.26); }
      box(c, -0.36, -0.9, 0.72, 1.5, 0.36, '#3f9a5a');
      box(c, 0.1, -0.84, 0.26, 1.4, 0.2, '#2c7a45');
      for (const [x, y] of [[-0.2, -0.6], [0.2, -0.55], [-0.2, 0.25], [0.2, 0.2], [0, -0.72]]) line(c, [[x, y], [x + 0.07, y - 0.08]], '#e8f5c8', 0.045);
      for (let i = 0; i < 5; i++) at(c, 0, -0.88, 1, -Math.PI * (0.1 + i * 0.2), () => oval(c, 0.16, 0, 0.16, 0.08, '#ff6fa8'));
      face(c, 0, -0.2, 0.42);
      poly(c, [[-0.5, 0.55], [0.5, 0.55], [0.38, 1.02], [-0.38, 1.02]], '#e07a4a');
      box(c, -0.56, 0.48, 1.12, 0.18, 0.05, '#f09566');
    },
    rice(c) {
      for (let i = 0; i < 7; i++) { const d = i - 3; oval(c, d * 0.19, -0.2 - (3 - Math.abs(d)) * 0.13, 0.2, 0.17, '#ffffff'); }
      circle(c, 0, -0.28, 0.42, '#ffffff');
      box(c, -0.72, -0.28, 1.44, 0.34, 0.1, '#ffffff');
      for (const [x, y] of [[-0.3, -0.35], [0.05, -0.5], [0.34, -0.28], [-0.05, -0.2]]) oval(c, x, y, 0.1, 0.045, '#dfe6f0', x * 2);
      c.beginPath();
      c.arc(0, -0.02, 0.86, 0, Math.PI);
      c.fillStyle = '#2f7fd6';
      c.fill();
      c.beginPath();
      c.arc(0, -0.02, 0.86, 0, 1.15);
      c.lineTo(0.3, -0.02);
      c.fillStyle = '#2361ab';
      c.fill();
      box(c, -0.92, -0.1, 1.84, 0.16, 0.06, '#7fb6f0');
      box(c, -0.34, 0.76, 0.68, 0.16, 0.05, '#2361ab');
      face(c, 0, 0.3, 0.46);
    },
    apple(c) { apple(c, 0, 0.08, 0.88); face(c, 0, 0.1, 0.55); },

    // ---------- what falls from the sky ----------
    air(c) {
      for (const [y, x, r, d] of [[-0.3, 0.3, 0.27, -1], [0.05, 0.55, 0.2, -1], [0.36, 0.1, 0.22, 1]]) {
        c.beginPath();
        c.moveTo(-0.85, y);
        c.lineTo(x, y);
        c.arc(x, y + d * r, r, d < 0 ? Math.PI / 2 : -Math.PI / 2, d < 0 ? -Math.PI * 0.8 : Math.PI * 0.8, d < 0);
        c.strokeStyle = '#4a9ad0';
        c.lineWidth = 0.15;
        c.lineCap = 'round';
        c.stroke();
      }
    },
    sunny(c) { starPath(c, 1.05, 0.62, 9); c.fillStyle = '#ff9d1f'; c.fill(); circle(c, 0, 0, 0.55, '#ffd23f'); },
    worm(c, time) {
      const w = Math.sin((+time || 0) * 5) * 0.06;
      c.beginPath();
      c.moveTo(-0.8, 0.45);
      c.bezierCurveTo(-0.5, -0.35 + w, -0.2, -0.25, -0.08, 0.2);
      c.bezierCurveTo(0.05, 0.65, 0.5, 0.5 - w, 0.45, -0.3);
      c.strokeStyle = '#ec8f9e';
      c.lineWidth = 0.36;
      c.lineCap = 'round';
      c.stroke();
      circle(c, 0.38, -0.36, 0.07, DARK);
      circle(c, 0.56, -0.36, 0.07, DARK);
      c.beginPath();
      c.arc(0.47, -0.24, 0.08, 0.3, Math.PI - 0.3);
      c.strokeStyle = DARK;
      c.lineWidth = 0.04;
      c.stroke();
      line(c, [[-0.56, -0.02], [-0.42, 0.12]], '#cf6b80', 0.05);
    },
    leafy(c) { at(c, -0.72, 0.5, 1.6, -0.6, () => leaf(c, 0, 0, 1, 0)); },

    // ---------- quiz pictures ----------
    seed(c) {
      solid(c, [[0, -0.95], [0.5, -0.1], [0.45, 0.7], [0, 0.95], [-0.45, 0.7], [-0.5, -0.1]], '#e6c27a', '#bd9148', -0.2, -0.1, 0.85);
      for (const x of [-0.2, 0.08]) line(c, [[x * 0.6, -0.5], [x * 1.2, 0.6]], '#8a6230', 0.08);
    },
    egg(c) { solid(c, [[0, -1.05], [0.66, -0.5], [0.78, 0.4], [0.4, 0.95], [-0.4, 0.95], [-0.78, 0.4], [-0.66, -0.5]], '#fff3de', '#e6cfa8', -0.25, -0.2, 0.95); oval(c, -0.28, -0.4, 0.12, 0.22, '#ffffff', 0.4); },
    stone(c) { solid(c, [[-0.95, 0.3], [-0.6, -0.45], [0.1, -0.62], [0.8, -0.3], [1, 0.35], [0.5, 0.72], [-0.5, 0.72]], '#a9b0bf', '#838b9d', -0.25, -0.35, 0.95); line(c, [[-0.5, -0.15], [-0.2, -0.34]], '#dfe3ea', 0.1); },
    needs(c) {
      at(c, -0.42, -0.35, 0.52, 0, () => { starPath(c, 1, 0.6, 8); c.fillStyle = '#ffb41f'; c.fill(); circle(c, 0, 0, 0.45, '#ffe27a'); });
      at(c, 0.45, -0.3, 0.52, 0, () => PIC.drop(c));
      at(c, 0, 0.5, 0.56, 0, () => PIC.air(c));
    },
    soil(c) {
      c.save();
      circle(c, 0, 0, 1, '#bfe9ff');
      c.clip();
      box(c, -1, -0.25, 2, 1.4, 0, '#7a4a30');
      box(c, -1, -0.32, 2, 0.14, 0, '#4fae4a');
      for (const x of [-0.18, 0, 0.18]) line(c, [[0, -0.3], [x * 1.4, -0.8]], '#3f9a3f', 0.1);
      blob(c, [[-0.28, -0.24], [0.28, -0.24], [0.2, 0.2], [0, 0.82], [-0.2, 0.2]], '#ff8a2b');
      for (const [x, y] of [[-0.6, 0.1], [0.55, 0.3], [-0.45, 0.55], [0.5, -0.05]]) circle(c, x, y, 0.07, '#a06a44');
      c.restore();
    },
    roots(c) {
      c.save();
      circle(c, 0, 0, 1, '#bfe9ff');
      c.clip();
      box(c, -1, -0.2, 2, 1.4, 0, '#7a4a30');
      for (const pts of [[[0, -0.2], [0, 0.75]], [[0, 0], [-0.35, 0.3], [-0.5, 0.65]], [[0, 0.05], [0.35, 0.3], [0.5, 0.7]], [[0, 0.3], [-0.16, 0.6]], [[0, 0.35], [0.18, 0.65]]]) line(c, pts, '#f0d3a0', 0.07);
      line(c, [[0, -0.15], [0, -0.55]], '#3f9a3f', 0.1);
      leaf(c, 0, -0.5, 0.5, -0.5);
      at(c, 0, -0.5, 1, 0, () => { c.scale(-1, 1); leaf(c, 0, 0, 0.5, -0.5); });
      for (const [x, y] of [[-0.72, 0.4], [0.72, 0.4], [0.3, 0.05]]) at(c, x, y, 0.15, 0, () => PIC.drop(c));
      c.restore();
    },
    blossom(c) { blossom(c, 0, 0, 1, '#ffffff'); c.globalAlpha = 0.5; for (let i = 0; i < 5; i++) { circle(c, Math.cos((i * TAU) / 5 - 1.57) * 0.52, Math.sin((i * TAU) / 5 - 1.57) * 0.52, 0.4); c.strokeStyle = '#b9c6dd'; c.lineWidth = 0.04; c.stroke(); } c.globalAlpha = 1; circle(c, 0, 0, 0.3, '#ffc62e'); },
    desert(c) {
      c.save();
      circle(c, 0, 0, 1, '#ffd9a0');
      c.clip();
      circle(c, 0.45, -0.5, 0.2, '#ff9a22');
      blob(c, [[-1.4, 0.4], [-0.4, 0.05], [0.5, 0.45], [1.4, 0.2], [1.4, 1.5], [-1.4, 1.5]], '#e8ac5c');
      blob(c, [[-1.4, 0.75], [0.1, 0.45], [1.4, 0.75], [1.4, 1.5], [-1.4, 1.5]], '#d4913f');
      at(c, -0.3, 0.02, 0.5, 0, () => { line(c, [[0, 0.9], [0, -0.7]], '#3f9a5a', 0.36); line(c, [[0, 0.3], [-0.5, 0.3], [-0.5, -0.15]], '#3f9a5a', 0.24); line(c, [[0, 0.1], [0.5, 0.1], [0.5, -0.35]], '#2c7a45', 0.24); });
      c.restore();
    },
    paddy(c) {
      c.save();
      circle(c, 0, 0, 1, '#d4f0fb');
      c.clip();
      blob(c, [[-1.4, 0], [-0.4, -0.45], [0.4, -0.15], [1.4, -0.4], [1.4, 0.6], [-1.4, 0.6]], '#6cb86a');
      box(c, -1, 0.02, 2, 1.2, 0, '#7cc4e8');
      for (const [y, s] of [[0.22, 0.16], [0.52, 0.22], [0.9, 0.3]]) for (let x = -0.9; x < 1; x += s * 2) for (const d of [-0.3, 0, 0.3]) line(c, [[x, y], [x + d * s, y - s]], '#3f9a3f', 0.05);
      c.restore();
    },
    bucket(c) {
      c.beginPath();
      c.arc(0, -0.4, 0.62, Math.PI, 0);
      c.strokeStyle = '#7d8799';
      c.lineWidth = 0.09;
      c.stroke();
      poly(c, [[-0.72, -0.4], [0.72, -0.4], [0.5, 0.9], [-0.5, 0.9]], '#e8503a');
      poly(c, [[0.25, -0.4], [0.72, -0.4], [0.5, 0.9], [0.17, 0.9]], '#b93626');
      oval(c, 0, -0.4, 0.72, 0.17, '#8fd0f5');
    },
    rings(c) {
      circle(c, 0, 0, 0.98, '#7a4a30');
      for (const [r, color] of [[0.85, '#e6bd84'], [0.68, '#c99a5c'], [0.61, '#e6bd84'], [0.46, '#c99a5c'], [0.39, '#e6bd84'], [0.24, '#c99a5c'], [0.17, '#e6bd84']]) circle(c, 0.03, 0.02, r, color);
    },
  });

  // ---------- places ----------
  const VIEWS = {
    garden: { sky: ['#5fb8ea', '#cdeefb'], hills: ['#8fd07a', '#6cba5c'], ground: ['#4c9a45', '#3c8038'] },
    desert: { sky: ['#f0955a', '#ffe0ae'], hills: ['#e9b46c', '#dd9f52'], ground: ['#cf8a3f', '#b87430'] },
    paddy: { sky: ['#6fc2e2', '#e2f6ee'], hills: ['#9ad28a', '#74bd72'], ground: ['#5aaed0', '#3f90b8'] },
  };
  Art.garden = (c, w, h, view, base) => {
    const v = VIEWS[view], m = Math.min(w, h);
    const g = c.createLinearGradient(0, 0, 0, base);
    g.addColorStop(0, v.sky[0]);
    g.addColorStop(1, v.sky[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    circle(c, w * 0.86, h * 0.2, m * 0.16, 'rgba(255,245,190,.35)');
    circle(c, w * 0.86, h * 0.2, m * 0.1, '#ffe27a');
    if (view !== 'desert') {
      for (const [x, y, s] of [[0.16, 0.25, 0.1], [0.55, 0.16, 0.075], [0.4, 0.42, 0.06]]) {
        c.globalAlpha = 0.85;
        at(c, w * x, h * y, m * s, 0, () => { for (const [a, b, r] of [[-0.5, 0.2, 0.38], [0.05, -0.1, 0.52], [0.55, 0.22, 0.36]]) circle(c, a, b, r, '#fff'); box(c, -0.85, 0.15, 1.72, 0.44, 0.22, '#fff'); });
        c.globalAlpha = 1;
      }
    }
    const hill = (y, amp, n, shift, color) => {
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w + 20; x += 20) c.lineTo(x, y + Math.sin((x / w) * n + shift) * amp);
      c.lineTo(w + 20, h);
      c.closePath();
      c.fillStyle = color;
      c.fill();
    };
    hill(base - m * 0.16, m * 0.06, 5, 0.6, v.hills[0]);
    hill(base - m * 0.06, m * 0.04, 7, 2.4, v.hills[1]);
    box(c, 0, base, w, h - base, 0, v.ground[0]);
    box(c, 0, base + (h - base) * 0.55, w, h, 0, v.ground[1]);
    for (let i = 0; i * m * 0.16 < w; i++) {
      const x = (i + 0.4) * m * 0.16, y = base + (i % 2 ? 0.02 : 0.05) * m, s = m * 0.022;
      if (view === 'desert') oval(c, x, y + s, s * 1.3, s * 0.5, '#b87430');
      else for (const d of [-0.5, 0, 0.5]) line(c, [[x, y + s], [x + d * s, y - s]], view === 'paddy' ? '#3f9a3f' : '#6cba5c', s * 0.35);
    }
  };
  // A deep green garden behind the menus, dark enough for white words.
  Art.gardenDusk = (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#12503a');
    g.addColorStop(1, '#2a7440');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (const [y, n, s, color] of [[0.82, 5, 1, 'rgba(10,60,40,.35)'], [0.9, 8, 3, 'rgba(8,50,34,.5)']]) {
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w + 20; x += 20) c.lineTo(x, h * (y + Math.sin((x / w) * n + s) * 0.03));
      c.lineTo(w + 20, h);
      c.fillStyle = color;
      c.fill();
    }
    for (let i = 0; i < 26; i++) circle(c, ((i * 0.381) % 1) * w, ((i * 0.617) % 0.8) * h, 1.5 + (i % 3), 'rgba(255,240,150,.4)');
  };

  Art.POSTERS.garden = (c, w, h) => {
    const m = Math.min(w, h * 1.3), low = h < 300;
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2f9fd8');
    g.addColorStop(0.62, '#2a86a8');
    g.addColorStop(0.63, '#2f8a48');
    g.addColorStop(1, '#1d6636');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    circle(c, w * 0.16, h * 0.16, m * 0.11, '#ffe27a');
    blob(c, [[-w * 0.1, h * 0.66], [w * 0.3, h * 0.54], [w * 0.7, h * 0.64], [w * 1.1, h * 0.52], [w * 1.1, h * 0.8], [-w * 0.1, h * 0.8]], '#3b9a52');
    Art.pot(c, 'sunflower', w * 0.82, h * (low ? 0.7 : 0.72), m * 0.24, 2.9, 0.4);
    at(c, w * 0.45, h * 0.2, m * 0.06, 0.1, () => PIC.drop(c));
    at(c, w * 0.34, h * (low ? 0.34 : 0.4), m * 0.05, 0.1, () => PIC.drop(c));
    if (!low) Art.pic(c, 'butterfly', w * 0.3, h * 0.27, m * 0.06);
  };
}
