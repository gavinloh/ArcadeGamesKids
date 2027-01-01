// Number Pop drawings. Same rules as the others: about -1 to 1, light from the top left.
{
  const { TAU, PIC, circle, oval, blob, poly, box, line, at } = Art;
  const DARK = '#24183a';

  function shade(c, color, x = -0.2, y = -0.25, r = 1) {
    c.beginPath();
    c.rect(-3, -3, 6, 6);
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = color;
    c.fill('evenodd');
  }
  function solid(c, pts, color, dark, x, y, r) {
    c.save();
    blob(c, pts, color);
    c.clip();
    shade(c, dark, x, y, r);
    c.restore();
  }
  function ball(c, x, y, r, color, dark) {
    at(c, x, y, r, 0, () => {
      c.save();
      circle(c, 0, 0, 1, color);
      c.clip();
      shade(c, dark, -0.25, -0.28, 1);
      c.restore();
    });
  }
  function eye(c, x, y, r) {
    circle(c, x, y, r, '#fff');
    circle(c, x + r * 0.1, y + r * 0.1, r * 0.58, DARK);
    circle(c, x - r * 0.08, y - r * 0.15, r * 0.2, '#fff');
  }
  function smile(c, x, y, r, w = 0.05) {
    c.beginPath();
    c.arc(x, y, r, 0.2, Math.PI - 0.2);
    c.strokeStyle = DARK;
    c.lineWidth = w;
    c.lineCap = 'round';
    c.stroke();
  }

  // The caterpillar's face, looking left. Used on its own in the counting puzzles.
  Art.catHead = (c, x, y, r) => at(c, x, y, r, 0, () => {
    line(c, [[-0.3, -0.8], [-0.5, -1.25]], '#3f8f3a', 0.1);
    line(c, [[0.25, -0.85], [0.3, -1.3]], '#3f8f3a', 0.1);
    circle(c, -0.5, -1.28, 0.14, '#ffc62e');
    circle(c, 0.3, -1.33, 0.14, '#ffc62e');
    ball(c, 0, 0, 1, '#ffb03a', '#e88a1c');
    eye(c, -0.42, -0.18, 0.25);
    eye(c, 0.22, -0.18, 0.25);
    smile(c, -0.1, 0.2, 0.32, 0.09);
  });
  Art.catBody = (c, x, y, r, i) => {
    oval(c, x - r * 0.4, y + r * 0.95, r * 0.2, r * 0.24, '#3f8f3a');
    oval(c, x + r * 0.4, y + r * 0.95, r * 0.2, r * 0.24, '#3f8f3a');
    ball(c, x, y, r, i % 2 ? '#6cc24a' : '#8ad65e', i % 2 ? '#4c9c34' : '#62b43f');
  };

  Object.assign(PIC, {
    caterpillar(c) {
      for (const [x, y, i] of [[0.78, 0.3, 1], [0.48, 0.12, 2], [0.14, 0.24, 3], [-0.18, 0.1, 4]]) Art.catBody(c, x, y, 0.28, i);
      Art.catHead(c, -0.52, -0.08, 0.38);
    },
    // arg: how many spots
    ladybird(c, spots) {
      const n = Number(spots) || 7;
      for (const s of [-1, 1]) for (const y of [-0.3, 0.1, 0.5]) line(c, [[s * 0.7, y], [s * 1.02, y + 0.12]], DARK, 0.09);
      for (const s of [-1, 1]) { line(c, [[s * 0.15, -0.85], [s * 0.32, -1.08]], DARK, 0.06); circle(c, s * 0.33, -1.1, 0.07, DARK); }
      circle(c, 0, -0.62, 0.42, '#3a2a55');
      eye(c, -0.17, -0.78, 0.12);
      eye(c, 0.17, -0.78, 0.12);
      ball(c, 0, 0.12, 0.84, '#ec4534', '#bb2a24');
      line(c, [[0, -0.7], [0, 0.95]], '#3a2a55', 0.045);
      const at6 = [[0.42, 0.14], [0.27, -0.33], [0.28, 0.62], [0.63, -0.15], [0.62, 0.43], [0.16, 0.13]];
      for (let i = 0; i < n; i++) {
        const [x, y] = at6[Math.floor(i / 2) % 6];
        circle(c, i % 2 ? x : -x, y, 0.105, DARK);
      }
    },
    elephant(c) {
      blob(c, [[0.72, -0.2], [0.98, 0.05], [1.02, 0.42], [0.94, 0.42], [0.86, 0.12]], '#7486a8');
      box(c, 0.42, 0.3, 0.3, 0.65, 0.1, '#74859f');
      box(c, -0.2, 0.3, 0.3, 0.65, 0.1, '#74859f');
      solid(c, [[-0.35, -0.35], [0.2, -0.62], [0.78, -0.42], [0.9, 0.12], [0.75, 0.58], [0.1, 0.62], [-0.35, 0.45]], '#9fb0cd', '#8294b4', 0.1, -0.35, 0.85);
      box(c, 0.16, 0.35, 0.3, 0.62, 0.1, '#9fb0cd');
      c.beginPath();
      c.moveTo(-0.66, -0.1);
      c.bezierCurveTo(-0.98, 0.1, -0.68, 0.55, -0.92, 0.72);
      c.strokeStyle = '#9fb0cd';
      c.lineWidth = 0.25;
      c.lineCap = 'round';
      c.stroke();
      circle(c, -0.5, -0.32, 0.43, '#aebfda');
      solid(c, [[-0.38, -0.66], [0.05, -0.82], [0.34, -0.4], [0.18, 0.08], [-0.2, 0.1], [-0.35, -0.2]], '#8294b4', '#7284a6', -0.15, -0.55, 0.6);
      blob(c, [[-0.25, -0.5], [0.02, -0.62], [0.18, -0.35], [0.06, -0.06], [-0.16, -0.06]], '#f0b4c0');
      poly(c, [[-0.6, 0.02], [-0.44, 0.06], [-0.66, 0.26]], '#fff');
      eye(c, -0.6, -0.36, 0.1);
    },
    bee(c, time) {
      const w = Math.sin((+time || 0) * 24) * 0.12;
      at(c, -0.12, -0.34, 1, -0.5 + w, () => oval(c, 0, -0.36, 0.25, 0.44, '#d8f0ff'));
      at(c, 0.14, -0.36, 1, 0.3 - w, () => oval(c, 0, -0.36, 0.27, 0.46, '#f2fbff'));
      poly(c, [[-0.78, 0.04], [-1.04, 0.14], [-0.78, 0.24]], DARK);
      c.save();
      oval(c, 0, 0.14, 0.84, 0.54, '#ffc62e');
      c.clip();
      for (const x of [-0.6, -0.22, 0.16]) box(c, x, -0.6, 0.19, 1.5, 0, DARK);
      c.beginPath();
      c.rect(-2, -2, 4, 4);
      c.arc(-0.05, -0.2, 0.9, 0, TAU);
      c.fillStyle = 'rgba(140,70,0,.3)';
      c.fill('evenodd');
      c.restore();
      line(c, [[0.55, -0.3], [0.68, -0.64]], DARK, 0.06);
      line(c, [[0.72, -0.2], [0.94, -0.48]], DARK, 0.06);
      circle(c, 0.68, -0.66, 0.07, DARK);
      circle(c, 0.95, -0.5, 0.07, DARK);
      eye(c, 0.56, 0.02, 0.14);
      smile(c, 0.66, 0.22, 0.11);
    },
    frog(c) {
      for (const s of [-1, 1]) {
        oval(c, s * 0.66, 0.5, 0.3, 0.42, '#4b9a3f', s * 0.3);
        oval(c, s * 0.72, 0.86, 0.3, 0.1, '#4b9a3f');
        oval(c, s * 0.26, 0.88, 0.2, 0.09, '#6cc24a');
        circle(c, s * 0.38, -0.52, 0.27, '#6cc24a');
      }
      solid(c, [[-0.5, -0.5], [0.5, -0.5], [0.8, -0.05], [0.66, 0.62], [0, 0.95], [-0.66, 0.62], [-0.8, -0.05]], '#6cc24a', '#4b9a3f', -0.15, -0.2, 0.9);
      oval(c, 0, 0.46, 0.42, 0.34, '#d6f0b0');
      eye(c, -0.38, -0.54, 0.18);
      eye(c, 0.38, -0.54, 0.18);
      smile(c, 0, -0.22, 0.38, 0.06);
      circle(c, -0.52, -0.1, 0.1, '#ff9a8a');
      circle(c, 0.52, -0.1, 0.1, '#ff9a8a');
    },
    penguin(c) {
      for (const s of [-1, 1]) {
        oval(c, s * 0.28, 0.92, 0.25, 0.11, '#ff9a22');
        at(c, s * 0.58, -0.05, 1, s * -0.35, () => oval(c, 0, 0.18, 0.15, 0.46, '#2b3566'));
      }
      solid(c, [[0, -1.12], [0.52, -0.82], [0.62, 0], [0.58, 0.78], [0, 0.98], [-0.58, 0.78], [-0.62, 0], [-0.52, -0.82]], '#3d4a86', '#2b3566', -0.2, -0.2, 0.95);
      blob(c, [[0, -0.1], [0.4, 0], [0.42, 0.62], [0, 0.95], [-0.42, 0.62], [-0.4, 0]], '#fff');
      oval(c, -0.17, -0.42, 0.21, 0.25, '#fff');
      oval(c, 0.17, -0.42, 0.21, 0.25, '#fff');
      circle(c, -0.13, -0.43, 0.075, DARK);
      circle(c, 0.13, -0.43, 0.075, DARK);
      poly(c, [[-0.13, -0.3], [0.13, -0.3], [0, -0.12]], '#ff9a22');
    },
    butterfly(c) {
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        blob(c, [[0.05, -0.1], [0.35, -0.95], [1, -0.85], [0.95, -0.2], [0.35, 0.1]], '#ff8a3c');
        blob(c, [[0.05, 0.05], [0.7, 0.05], [0.8, 0.65], [0.35, 0.85], [0.05, 0.4]], '#f2553d');
        circle(c, 0.64, -0.5, 0.18, '#ffe27a');
        circle(c, 0.44, 0.42, 0.13, '#ffe27a');
        line(c, [[0.03, -0.45], [0.2, -0.88]], DARK, 0.05);
        c.restore();
      }
      oval(c, 0, 0.05, 0.1, 0.58, DARK);
    },
  });

  // Soft evening hills behind the bubbles.
  Art.meadow = (c, w, h, sky) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, sky[0]);
    g.addColorStop(1, sky[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    Art.starfield(c, w, h * 0.5, Math.round(w / 22));
    for (const [y, a, k, color] of [[0.84, 0.035, 2.1, 'rgba(50,18,70,.28)'], [0.91, 0.03, 3.3, 'rgba(50,18,70,.4)']]) {
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w + 20; x += 20) c.lineTo(x, h * (y + Math.sin((x / w) * k * 3 + k) * a));
      c.lineTo(w + 20, h);
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
  };

  // A glassy bubble with a number. look: 'hint' glows, 'no' is faded.
  Art.bubble = (c, x, y, r, n, color, look, dots) => {
    if (look === 'hint') circle(c, x, y, r * 1.2, 'rgba(255,240,140,.55)');
    c.save();
    if (look === 'no') c.globalAlpha = 0.45;
    circle(c, x, y, r, color);
    c.strokeStyle = '#fff';
    c.lineWidth = r * 0.07;
    c.stroke();
    c.beginPath();
    c.arc(x, y, r * 0.78, Math.PI * 1.08, Math.PI * 1.42);
    c.strokeStyle = 'rgba(255,255,255,.8)';
    c.lineWidth = r * 0.1;
    c.lineCap = 'round';
    c.stroke();
    if (n !== undefined) {
      c.fillStyle = '#fff';
      c.font = `600 ${r * (String(n).length > 1 ? 0.88 : 1.05)}px Fredoka, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(n, x, y + r * (dots ? -0.1 : 0.06));
      if (dots) {
        for (let i = 0; i < n; i++) {
          const row = Math.floor(i / 5), inRow = Math.min(5, n - row * 5);
          circle(c, x + ((i % 5) - (inRow - 1) / 2) * r * 0.19, y + r * (0.47 + row * 0.19), r * 0.07, '#fff');
        }
      }
    }
    c.restore();
  };

  Art.POSTERS.numbers = (c, w, h) => {
    const m = Math.min(w, h * 1.3);
    Art.meadow(c, w, h, ['#5a2266', '#c8527a']);
    const B = [[0.86, 0.24, 0.13, 3, '#2f7fd6'], [0.6, 0.2, 0.1, 1, '#d9452f'], w < h ? [0.84, 0.44, 0.11, 2, '#2f8f57'] : [0.72, 0.56, 0.12, 2, '#2f8f57'], [0.95, 0.63, 0.08, 5, '#8a4fc4']];
    for (const [x, y, r, n, color] of B) Art.bubble(c, w * x, h * y, m * r, n, color);
    Art.pic(c, 'ladybird', w * 0.16, h * 0.24, m * 0.11);
    Art.pic(c, 'caterpillar', w * 0.76, h * 0.86, m * 0.15);
    Art.pic(c, 'bee', w * 0.38, h * 0.3, m * 0.09, 0.2);
  };
}
