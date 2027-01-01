// Every picture in the game is drawn here with canvas shapes. Light always comes from the top left.
const Art = (() => {
  const TAU = Math.PI * 2;

  function circle(c, x, y, r, fill) {
    c.beginPath();
    c.arc(x, y, Math.max(0, r), 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
  }
  function oval(c, x, y, rx, ry, fill, rot = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
  }
  // Smooth closed curve through a list of [x, y] points.
  function blob(c, pts, fill) {
    const n = pts.length;
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    c.beginPath();
    c.moveTo(...mid(pts[n - 1], pts[0]));
    for (let i = 0; i < n; i++) c.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[(i + 1) % n]));
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
  }
  function poly(c, pts, fill) {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
  }
  function box(c, x, y, w, h, r, fill) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
  }
  function line(c, pts, color, width) {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = c.lineJoin = 'round';
    c.stroke();
  }
  function at(c, x, y, scale, rot, fn) {
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.scale(scale, scale);
    fn();
    c.restore();
  }

  function starPath(c, r, inner = 0.5, points = 5) {
    c.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = (i * Math.PI) / points - Math.PI / 2;
      const q = i % 2 ? r * inner : r;
      c.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    c.closePath();
  }
  function heartPath(c) {
    c.beginPath();
    c.moveTo(0, 0.85);
    c.bezierCurveTo(-1.35, -0.05, -0.85, -1.05, 0, -0.4);
    c.bezierCurveTo(0.85, -1.05, 1.35, -0.05, 0, 0.85);
    c.closePath();
  }

  // ---------- planets (drawn with radius 1 around 0,0) ----------
  function bands(c, list) {
    for (const [y, h, color] of list) {
      c.beginPath();
      c.moveTo(-1.1, y);
      c.bezierCurveTo(-0.4, y + 0.07, 0.3, y - 0.05, 1.1, y + 0.03);
      c.lineTo(1.1, y + h + 0.02);
      c.bezierCurveTo(0.3, y + h + 0.07, -0.4, y + h - 0.05, -1.1, y + h);
      c.fillStyle = color;
      c.fill();
    }
  }
  const SURFACE = {
    earth(c) {
      circle(c, 0, 0, 1, '#2f8fe8');
      oval(c, -0.3, -0.35, 0.75, 0.6, '#48a5f2');
      const land = '#4fb64c';
      blob(c, [[-0.25, -0.27], [0.1, -0.32], [0.36, -0.17], [0.55, 0.05], [0.36, 0.2], [0.27, 0.5], [0.08, 0.66], [-0.03, 0.36], [-0.05, 0.12], [-0.32, 0.07], [-0.42, -0.1]], land);
      blob(c, [[-0.25, -0.42], [-0.08, -0.62], [0.12, -0.82], [0.42, -0.74], [0.32, -0.5], [0.1, -0.42], [-0.05, -0.36]], '#62c25a');
      blob(c, [[0.4, -0.72], [0.72, -0.62], [1.02, -0.3], [0.94, 0.05], [0.72, -0.05], [0.62, 0.12], [0.5, -0.14], [0.42, -0.3], [0.34, -0.46]], land);
      blob(c, [[-1.02, -0.08], [-0.74, 0.02], [-0.55, 0.2], [-0.64, 0.46], [-0.78, 0.7], [-0.92, 0.4]], land);
      blob(c, [[-0.1, -0.14], [0.16, -0.2], [0.3, -0.1], [0.1, -0.03]], '#e6cf7c');
      oval(c, 0.05, 1.0, 0.62, 0.15, '#f5fbff');
      oval(c, 0, -1.02, 0.45, 0.12, '#f5fbff');
      c.globalAlpha = 0.88;
      line(c, [[-0.75, -0.28], [-0.42, -0.28]], '#fff', 0.09);
      line(c, [[-0.6, -0.2], [-0.25, -0.2]], '#fff', 0.07);
      line(c, [[0.28, 0.36], [0.72, 0.36]], '#fff', 0.09);
      line(c, [[0.45, 0.45], [0.66, 0.45]], '#fff', 0.07);
      line(c, [[-0.4, 0.62], [-0.16, 0.62]], '#fff', 0.07);
      c.globalAlpha = 1;
    },
    mars(c) {
      circle(c, 0, 0, 1, '#d9583a');
      blob(c, [[-0.9, -0.1], [-0.4, -0.28], [0.1, -0.1], [0.5, -0.2], [0.95, 0.05], [0.4, 0.2], [-0.1, 0.12], [-0.6, 0.18]], '#b8412c');
      blob(c, [[-0.5, 0.5], [0, 0.4], [0.5, 0.55], [0.2, 0.75], [-0.3, 0.72]], '#c44a31');
      blob(c, [[-0.6, -0.6], [-0.2, -0.72], [0.15, -0.55], [-0.2, -0.42]], '#ea7a52');
      for (const [x, y, r] of [[-0.45, 0.3, 0.12], [0.42, -0.45, 0.14], [0.2, 0.3, 0.09], [0.62, 0.38, 0.1]]) {
        circle(c, x, y, r, '#a33825');
        circle(c, x + r * 0.15, y + r * 0.2, r * 0.8, '#cf5035');
      }
      oval(c, 0, -0.98, 0.42, 0.14, '#fff3ea');
      oval(c, 0, 1.0, 0.3, 0.1, '#fff3ea');
    },
    jupiter(c) {
      circle(c, 0, 0, 1, '#f0d3a8');
      bands(c, [[-0.82, 0.16, '#c98d61'], [-0.5, 0.2, '#b06a45'], [-0.12, 0.12, '#dfae7c'], [0.12, 0.24, '#b5704a'], [0.52, 0.12, '#d49d70'], [0.76, 0.3, '#b98058']]);
      oval(c, 0.32, 0.34, 0.3, 0.18, '#f6dfbd');
      oval(c, 0.32, 0.34, 0.24, 0.135, '#d4492f');
      oval(c, 0.3, 0.33, 0.13, 0.065, '#ea7350');
    },
    saturn(c) {
      circle(c, 0, 0, 1, '#f1d48d');
      bands(c, [[-0.7, 0.18, '#dcb36a'], [-0.3, 0.14, '#e3bf78'], [0.1, 0.2, '#d6a95f'], [0.5, 0.16, '#e0b974'], [0.8, 0.3, '#c99a55']]);
    },
    pluto(c) {
      circle(c, 0, 0, 1, '#cdb39b');
      blob(c, [[-1, 0.1], [-0.5, -0.05], [-0.15, 0.25], [-0.3, 0.6], [-0.8, 0.6]], '#8d6a58');
      blob(c, [[-0.4, -0.95], [0.3, -0.98], [0.6, -0.7], [0, -0.6]], '#e2d0bd');
      at(c, 0.25, 0.2, 0.52, -0.15, () => { heartPath(c); c.fillStyle = '#fff6ea'; c.fill(); });
      for (const [x, y, r] of [[-0.5, -0.45, 0.13], [-0.15, -0.3, 0.07], [0.62, -0.42, 0.08]]) circle(c, x, y, r, '#af917a');
    },
    moon(c) {
      circle(c, 0, 0, 1, '#d9dce6');
      for (const [x, y, r] of [[-0.35, -0.3, 0.24], [0.35, 0.05, 0.3], [-0.3, 0.45, 0.17], [0.3, -0.58, 0.13], [0.2, 0.62, 0.12]]) {
        circle(c, x, y, r, '#b4b9ca');
        circle(c, x + r * 0.15, y + r * 0.18, r * 0.8, '#c6cad8');
      }
    },
    sun(c) {
      const g = c.createRadialGradient(-0.3, -0.3, 0.1, 0, 0, 1);
      g.addColorStop(0, '#fff2a0');
      g.addColorStop(0.55, '#ffcb3a');
      g.addColorStop(1, '#ff9a22');
      circle(c, 0, 0, 1, g);
      c.globalAlpha = 0.5;
      blob(c, [[-0.5, 0.3], [-0.1, 0.2], [0.2, 0.45], [-0.2, 0.55]], '#ffb02e');
      blob(c, [[0.2, -0.5], [0.6, -0.35], [0.5, -0.1], [0.2, -0.2]], '#ffb02e');
      c.globalAlpha = 1;
    },
  };
  // How far each planet's drawing reaches beyond its own radius.
  const REACH = { saturn: 2.15, sun: 1.38 };

  function ringHalf(c, front) {
    c.save();
    c.rotate(-0.32);
    const a0 = front ? 0 : Math.PI;
    for (const [r, w, color] of [[1.42, 0.2, '#c9a26a'], [1.68, 0.24, '#f0dbad'], [1.94, 0.14, '#d3b583']]) {
      c.beginPath();
      c.ellipse(0, 0, r, r * 0.27, 0, a0, a0 + Math.PI);
      c.strokeStyle = color;
      c.lineWidth = w * 0.62;
      c.lineCap = 'butt';
      c.stroke();
    }
    c.restore();
  }

  function planet(c, id, x, y, r) {
    at(c, x, y, r, 0, () => {
      if (id === 'sun') {
        starPath(c, 1.36, 0.8, 12);
        c.fillStyle = '#ffb02e';
        c.fill();
      }
      if (id === 'saturn') ringHalf(c, false);
      c.save();
      circle(c, 0, 0, 1);
      c.clip();
      SURFACE[id](c);
      if (id !== 'sun') {
        c.beginPath();
        c.rect(-2, -2, 4, 4);
        c.arc(-0.24, -0.24, 1.06, 0, TAU);
        c.fillStyle = 'rgba(16,14,62,.3)';
        c.fill('evenodd');
        c.beginPath();
        c.arc(0, 0, 0.965, Math.PI * 0.95, Math.PI * 1.55);
        c.strokeStyle = 'rgba(255,255,255,.5)';
        c.lineWidth = 0.05;
        c.lineCap = 'round';
        c.stroke();
      }
      c.restore();
      if (id === 'saturn') ringHalf(c, true);
    });
  }

  // A planet kept as a ready-made image, so big ones cost nothing to redraw each frame.
  const sprites = {};
  function planetSprite(id) {
    if (!sprites[id]) {
      const k = document.createElement('canvas');
      k.width = k.height = 1100;
      planet(k.getContext('2d'), id, 550, 550, 540 / (REACH[id] || 1.01));
      sprites[id] = k;
    }
    return sprites[id];
  }
  function planetFast(c, id, x, y, r, rot = 0) {
    const half = (r * 550) / (540 / (REACH[id] || 1.01));
    at(c, x, y, 1, rot, () => c.drawImage(planetSprite(id), -half, -half, half * 2, half * 2));
  }

  // ---------- characters ----------
  // The ship points up. "turn" rotates it, while the pilot's face stays upright.
  function ship(c, x, y, r, turn, t, happy = true) {
    at(c, x, y, r, turn, () => {
      const f = 0.75 + Math.sin(t * 26) * 0.14;
      blob(c, [[-0.3, 0.8], [0.3, 0.8], [0.22, 1.1 + f * 0.3], [0, 1.15 + f * 0.75], [-0.22, 1.1 + f * 0.3]], '#ff9a22');
      blob(c, [[-0.16, 0.8], [0.16, 0.8], [0, 1 + f * 0.5]], '#fff0a0');
      blob(c, [[-0.4, 0.05], [-1.05, 0.6], [-1.05, 1], [-0.75, 0.9], [-0.35, 0.75]], '#f2553d');
      blob(c, [[0.4, 0.05], [1.05, 0.6], [1.05, 1], [0.75, 0.9], [0.35, 0.75]], '#c93a33');
      box(c, -0.3, 0.62, 0.6, 0.26, 0.08, '#4a5080');
      const body = [[0, -1.5], [0.5, -0.75], [0.58, 0.05], [0.44, 0.8], [-0.44, 0.8], [-0.58, 0.05], [-0.5, -0.75]];
      c.save();
      blob(c, body, '#ffffff');
      c.clip();
      c.fillStyle = '#cfd6f2';
      c.fillRect(0.2, -2, 1, 4);
      c.fillStyle = '#f2553d';
      c.fillRect(-1, -1.7, 2, 0.78);
      c.fillStyle = '#c93a33';
      c.fillRect(0.2, -1.7, 1, 0.78);
      c.restore();
      c.save();
      c.translate(0, -0.18);
      c.rotate(-turn);
      circle(c, 0, 0, 0.4, '#4a5080');
      circle(c, 0, 0, 0.32, '#9fdcff');
      // pilot
      circle(c, 0, 0.05, 0.22, '#c98a5e');
      c.beginPath();
      c.arc(0, 0, 0.23, Math.PI, 0);
      c.fillStyle = '#3b2430';
      c.fill();
      circle(c, -0.08, 0.05, 0.033, '#24183a');
      circle(c, 0.08, 0.05, 0.033, '#24183a');
      c.beginPath();
      if (happy) c.arc(0, 0.1, 0.075, 0.15, Math.PI - 0.15);
      else c.arc(0, 0.2, 0.05, Math.PI, 0);
      c.strokeStyle = '#24183a';
      c.lineWidth = 0.035;
      c.stroke();
      line(c, [[-0.2, -0.14], [-0.1, -0.23]], 'rgba(255,255,255,.85)', 0.05);
      c.restore();
    });
  }

  const ALIENS = [
    { body: '#57d6b4', dark: '#2ea68c', eyes: 1 },
    { body: '#ff8fc0', dark: '#d9619a', eyes: 2 },
    { body: '#b7e24f', dark: '#86b42c', eyes: 3 },
  ];
  function alien(c, x, y, r, kind, t, caught) {
    const a = ALIENS[kind % 3];
    const wig = Math.sin(t * 5) * 0.1;
    at(c, x, y, r, 0, () => {
      line(c, [[-0.3, -0.6], [-0.45 + wig, -1.08]], a.dark, 0.1);
      line(c, [[0.3, -0.6], [0.45 + wig, -1.08]], a.dark, 0.1);
      circle(c, -0.45 + wig, -1.12, 0.14, '#ffe27a');
      circle(c, 0.45 + wig, -1.12, 0.14, '#ffe27a');
      line(c, [[-0.7, 0.1], [-1.05, caught ? -0.35 + wig : 0.25 + wig]], a.dark, 0.17);
      line(c, [[0.7, 0.1], [1.05, caught ? -0.35 - wig : 0.25 - wig]], a.dark, 0.17);
      const body = [[0, -0.95], [0.75, -0.7], [0.85, 0.2], [0.78, 0.95], [0.4, 0.72], [0, 0.98], [-0.4, 0.72], [-0.78, 0.95], [-0.85, 0.2], [-0.75, -0.7]];
      c.save();
      blob(c, body, a.body);
      c.clip();
      c.beginPath();
      c.rect(-2, -2, 4, 4);
      c.arc(-0.25, -0.2, 1.02, 0, TAU);
      c.fillStyle = a.dark;
      c.globalAlpha = 0.55;
      c.fill('evenodd');
      c.restore();
      const eyes = a.eyes === 1 ? [[0, -0.2, 0.34]] : a.eyes === 2 ? [[-0.27, -0.2, 0.23], [0.27, -0.2, 0.23]] : [[-0.4, -0.12, 0.17], [0, -0.32, 0.19], [0.4, -0.12, 0.17]];
      for (const [ex, ey, er] of eyes) {
        circle(c, ex, ey, er, '#fff');
        circle(c, ex + er * 0.1, ey + er * 0.15, er * 0.52, '#24183a');
        circle(c, ex - er * 0.08, ey - er * 0.08, er * 0.18, '#fff');
      }
      c.beginPath();
      c.arc(0, 0.26, 0.26, 0.1, Math.PI - 0.1);
      c.closePath();
      c.fillStyle = '#7a1f45';
      c.fill();
    });
    if (caught) {
      circle(c, x, y, r * 1.55, 'rgba(190,235,255,.24)');
      c.strokeStyle = 'rgba(255,255,255,.9)';
      c.lineWidth = r * 0.08;
      c.stroke();
      c.beginPath();
      c.arc(x, y, r * 1.3, Math.PI * 1.08, Math.PI * 1.4);
      c.lineWidth = r * 0.14;
      c.lineCap = 'round';
      c.stroke();
    }
  }

  const ROCK_SHAPES = [
    [[-0.2, -1.1], [0.6, -0.95], [1.05, -0.3], [0.95, 0.5], [0.4, 1.05], [-0.4, 1], [-1.05, 0.55], [-1, -0.4]],
    [[0.1, -1.05], [0.9, -0.75], [0.95, 0.1], [1.1, 0.65], [0.1, 1.1], [-0.75, 0.9], [-1.1, 0.1], [-0.7, -0.8]],
    [[-0.5, -0.95], [0.4, -1.15], [1, -0.55], [1.02, 0.35], [0.6, 0.9], [-0.1, 0.98], [-0.95, 0.75], [-1.12, -0.15]],
  ];
  function rock(c, x, y, r, rot, shape, colors) {
    at(c, x, y, r, rot, () => {
      c.save();
      blob(c, ROCK_SHAPES[shape % 3], colors[0]);
      c.clip();
      c.save();
      c.rotate(-rot);
      c.beginPath();
      c.rect(-2, -2, 4, 4);
      c.arc(-0.3, -0.3, 1.05, 0, TAU);
      c.fillStyle = colors[1];
      c.fill('evenodd');
      c.beginPath();
      c.arc(0, 0, 0.88, Math.PI, Math.PI * 1.5);
      c.strokeStyle = colors[2];
      c.lineWidth = 0.11;
      c.lineCap = 'round';
      c.stroke();
      c.restore();
      for (const [cx, cy, cr] of [[-0.25, -0.2, 0.25], [0.35, 0.3, 0.2], [-0.3, 0.45, 0.13]]) circle(c, cx, cy, cr, colors[1]);
      c.restore();
    });
  }

  function factStar(c, x, y, r, t) {
    at(c, x, y, r, 0, () => {
      const pulse = 1.35 + Math.sin(t * 4) * 0.1;
      circle(c, 0, 0, pulse, 'rgba(255,240,160,.25)');
      c.save();
      c.rotate(Math.sin(t * 2) * 0.16);
      starPath(c, 1.1, 0.56);
      c.lineJoin = 'round';
      c.strokeStyle = '#fff';
      c.lineWidth = 0.34;
      c.stroke();
      c.fillStyle = '#ffc62e';
      c.fill();
      circle(c, -0.2, -0.02, 0.085, '#3b2430');
      circle(c, 0.2, -0.02, 0.085, '#3b2430');
      c.beginPath();
      c.arc(0, 0.1, 0.19, 0.2, Math.PI - 0.2);
      c.strokeStyle = '#3b2430';
      c.lineWidth = 0.08;
      c.lineCap = 'round';
      c.stroke();
      c.restore();
    });
  }

  // ---------- small pictures (unit size, about -1 to 1) ----------
  const fillPath = (c, color) => { c.fillStyle = color; c.fill(); };
  const PIC = {
    drop(c) {
      c.beginPath();
      c.moveTo(0, -1);
      c.bezierCurveTo(0.25, -0.5, 0.75, -0.1, 0.75, 0.32);
      c.arc(0, 0.28, 0.75, 0, Math.PI);
      c.bezierCurveTo(-0.75, -0.1, -0.25, -0.5, 0, -1);
      fillPath(c, '#6fd0ff');
      c.beginPath();
      c.arc(0, 0.28, 0.5, Math.PI * 0.6, Math.PI);
      c.strokeStyle = '#fff';
      c.lineWidth = 0.14;
      c.lineCap = 'round';
      c.stroke();
    },
    crystal(c) {
      poly(c, [[0, -1], [0.62, -0.3], [0.42, 0.9], [-0.42, 0.9], [-0.62, -0.3]], '#ff7a66');
      poly(c, [[0, -1], [0.62, -0.3], [0.42, 0.9], [0, 0.9], [0.05, -0.2]], '#d9443c');
      poly(c, [[0, -1], [-0.62, -0.3], [0.05, -0.2]], '#ffc0b0');
    },
    swirl(c) {
      c.beginPath();
      for (let a = 0; a < 13; a += 0.3) c.lineTo(Math.cos(a) * a * 0.07, Math.sin(a) * a * 0.07);
      c.strokeStyle = '#ffe7c2';
      c.lineWidth = 0.24;
      c.lineCap = 'round';
      c.stroke();
    },
    ring(c) {
      c.lineWidth = 0.34;
      oval(c, 0, 0, 0.8, 0.52, null, -0.3);
      c.strokeStyle = '#d6a95f';
      c.stroke();
      c.lineWidth = 0.16;
      c.strokeStyle = '#fff0c4';
      c.stroke();
    },
    heart(c) {
      heartPath(c);
      fillPath(c, '#ff9fc4');
      line(c, [[-0.55, -0.3], [-0.38, -0.48]], '#fff', 0.15);
    },
    beam(c) {
      starPath(c, 1, 0.6, 8);
      fillPath(c, '#ffe15c');
      circle(c, 0, 0, 0.45, '#fff8c9');
    },
    shield(c) {
      circle(c, 0, 0, 1, '#ffffff');
      c.save();
      c.scale(0.68, 0.68);
      c.translate(0, 0.08);
      heartPath(c);
      fillPath(c, '#f2553d');
      c.restore();
    },
    power(c) {
      circle(c, 0, 0, 1, '#ffffff');
      poly(c, [[0.18, -0.75], [-0.48, 0.12], [-0.06, 0.12], [-0.18, 0.75], [0.48, -0.14], [0.06, -0.14]], '#2f6fe8');
    },
    water(c) {
      circle(c, 0, 0, 1, '#bfe6ff');
      c.save();
      circle(c, 0, 0, 1);
      c.clip();
      for (const [y, color] of [[-0.15, '#58b4f5'], [0.2, '#2f8fe8'], [0.58, '#1e6cc4']]) {
        c.beginPath();
        c.moveTo(-1.2, y);
        for (let i = 0; i < 4; i++) c.quadraticCurveTo(-0.9 + i * 0.6, y - 0.3, -0.6 + i * 0.6, y);
        c.lineTo(1.2, 1.2);
        c.lineTo(-1.2, 1.2);
        fillPath(c, color);
      }
      c.restore();
    },
    sand(c) {
      circle(c, 0, 0, 1, '#bfe6ff');
      c.save();
      circle(c, 0, 0, 1);
      c.clip();
      blob(c, [[-1.4, 0.4], [-0.5, -0.45], [0.3, 0.3], [0.5, 1.5], [-1.5, 1.5]], '#f0cd7d');
      blob(c, [[-0.7, 0.8], [0.3, 0.05], [1.3, 0.3], [1.5, 1.6], [-0.6, 1.6]], '#dcae55');
      c.restore();
    },
    icecream(c) {
      poly(c, [[-0.42, 0.05], [0.42, 0.05], [0, 1]], '#d9964a');
      line(c, [[-0.2, 0.1], [0.14, 0.62]], '#b87430', 0.06);
      line(c, [[0.2, 0.1], [-0.14, 0.62]], '#b87430', 0.06);
      circle(c, -0.24, -0.15, 0.36, '#ff9fc4');
      circle(c, 0.24, -0.15, 0.36, '#fff3c9');
      circle(c, 0, -0.52, 0.36, '#9be0c8');
      circle(c, 0, -0.9, 0.12, '#e2392f');
    },
    dust(c) {
      blob(c, [[-1.05, 0.85], [-0.6, 0], [-0.1, -0.4], [0.4, -0.1], [1.05, 0.85]], '#d9583a');
      blob(c, [[0.1, 0.85], [0.3, 0.1], [0.55, 0.2], [1.1, 0.85]], '#b8412c');
      at(c, -0.1, -0.25, 1, -0.6, () => { box(c, -0.5, -0.07, 1, 0.14, 0.03, '#a8704c'); box(c, 0.46, -0.24, 0.13, 0.48, 0.04, '#8a5636'); });
      for (const [x, y] of [[-0.75, -0.2], [0.55, -0.45], [0.8, -0.05], [-0.5, -0.65]]) circle(c, x, y, 0.07, '#ea7a52');
    },
    flower(c) {
      line(c, [[0, 0], [0, 0.95]], '#3f9a3f', 0.13);
      oval(c, 0.28, 0.6, 0.27, 0.12, '#4fb64c', -0.5);
      for (let i = 0; i < 6; i++) circle(c, Math.cos(i * TAU / 6) * 0.4, -0.3 + Math.sin(i * TAU / 6) * 0.4, 0.28, '#e2392f');
      circle(c, 0, -0.3, 0.25, '#ffcb3a');
    },
    ketchup(c) {
      poly(c, [[-0.1, -1], [0.1, -1], [0.17, -0.6], [-0.17, -0.6]], '#f4f4f4');
      box(c, -0.42, -0.62, 0.84, 1.55, 0.22, '#e2392f');
      box(c, 0.12, -0.62, 0.3, 1.55, 0.18, '#b92a24');
      box(c, -0.42, -0.1, 0.84, 0.55, 0, '#fff6e0');
      circle(c, 0, 0.17, 0.18, '#e2392f');
    },
    storm(c) {
      oval(c, 0, 0, 1, 0.68, '#f0d3a8');
      oval(c, 0, 0, 0.85, 0.54, '#d4492f');
      c.save();
      c.scale(1, 0.62);
      c.beginPath();
      for (let a = 0.5; a < 15; a += 0.3) c.lineTo(Math.cos(a) * a * 0.05, Math.sin(a) * a * 0.05);
      c.strokeStyle = '#ffc0a0';
      c.lineWidth = 0.1;
      c.stroke();
      c.restore();
    },
    volcano(c) {
      blob(c, [[-0.3, -0.5], [-0.2, -1], [0, -0.75], [0.25, -1.05], [0.3, -0.5]], '#ff9a22');
      poly(c, [[-0.32, -0.45], [0.32, -0.45], [1, 0.85], [-1, 0.85]], '#8a5a4a');
      poly(c, [[0.1, -0.45], [0.32, -0.45], [1, 0.85], [0.3, 0.85]], '#6b4038');
      blob(c, [[-0.35, -0.5], [0.35, -0.5], [0.2, 0.1], [0.05, -0.1], [-0.1, 0.35], [-0.22, -0.05]], '#f2553d');
    },
    balloon(c) {
      line(c, [[0, 0.5], [0.12, 0.75], [-0.05, 1]], '#6b6f95', 0.05);
      oval(c, 0, -0.25, 0.6, 0.72, '#f2553d');
      poly(c, [[0, 0.42], [0.12, 0.58], [-0.12, 0.58]], '#c93a33');
      oval(c, -0.22, -0.52, 0.12, 0.2, '#ffb3a2', 0.4);
    },
    icerock(c) {
      rock(c, -0.42, 0.28, 0.5, 0.4, 0, ['#b9d3e6', '#86a6c4', '#fff']);
      rock(c, 0.45, 0.42, 0.38, 1, 1, ['#a58f86', '#7b665f', '#d3c0b6']);
      rock(c, 0.2, -0.45, 0.44, 2, 2, ['#cfe6f5', '#9dbcd6', '#fff']);
    },
    gold(c) {
      for (const [x, y] of [[-0.48, 0.45], [0.48, 0.45], [0, -0.15]]) {
        poly(c, [[x - 0.34, y - 0.28], [x + 0.34, y - 0.28], [x + 0.48, y + 0.28], [x - 0.48, y + 0.28]], '#ffc62e');
        poly(c, [[x - 0.34, y - 0.28], [x + 0.34, y - 0.28], [x + 0.28, y - 0.12], [x - 0.28, y - 0.12]], '#fff0a0');
      }
    },
    cloud(c) {
      for (const [x, y, r] of [[-0.5, 0.2, 0.38], [0.05, -0.1, 0.52], [0.55, 0.22, 0.36]]) circle(c, x, y, r, '#ffffff');
      box(c, -0.85, 0.15, 1.72, 0.44, 0.22, '#ffffff');
      box(c, -0.7, 0.42, 1.45, 0.17, 0.08, '#cfdcf2');
    },
    farsun(c) {
      box(c, -1, -0.75, 2, 1.5, 0.3, '#0d2b45');
      planet(c, 'sun', -0.66, -0.4, 0.13);
      c.setLineDash([0.02, 0.16]);
      line(c, [[-0.4, -0.26], [0.16, 0.06]], '#fff', 0.07);
      c.setLineDash([]);
      planet(c, 'pluto', 0.5, 0.26, 0.32);
    },
    hat(c) {
      c.beginPath();
      c.arc(0, 0.3, 0.75, Math.PI, 0);
      fillPath(c, '#2f6fe8');
      c.beginPath();
      c.arc(0, 0.3, 0.75, -0.9, 0);
      c.lineTo(0.35, 0.3);
      fillPath(c, '#2053b8');
      box(c, -0.88, 0.22, 1.76, 0.38, 0.18, '#ffffff');
      circle(c, 0, -0.55, 0.25, '#ffffff');
    },
    sweet(c) {
      poly(c, [[-0.4, 0], [-1, -0.42], [-0.86, 0], [-1, 0.42]], '#ff9fc4');
      poly(c, [[0.4, 0], [1, -0.42], [0.86, 0], [1, 0.42]], '#d9619a');
      circle(c, 0, 0, 0.55, '#ff6fa8');
      c.save();
      circle(c, 0, 0, 0.55);
      c.clip();
      line(c, [[-0.4, 0.6], [0.05, -0.6]], '#fff', 0.15);
      line(c, [[0, 0.65], [0.45, -0.55]], '#fff', 0.15);
      c.restore();
    },
    ball(c) {
      circle(c, 0, 0, 0.85, '#ffffff');
      c.save();
      circle(c, 0, 0, 0.85);
      c.clip();
      ['#f2553d', '#ffc62e', '#2f8fe8'].forEach((color, i) => {
        c.beginPath();
        c.moveTo(-0.15, -0.2);
        c.arc(-0.15, -0.2, 1.4, i * 2.09, i * 2.09 + 1.05);
        fillPath(c, color);
      });
      circle(c, -0.15, -0.2, 0.17, '#fff');
      c.restore();
    },
    submarine(c) {
      oval(c, 0, 0.72, 0.8, 0.1, 'rgba(8,60,90,.35)');
      line(c, [[0.1, -0.5], [0.1, -0.92], [0.34, -0.92]], '#d98f12', 0.13);
      box(c, -0.26, -0.55, 0.62, 0.5, 0.12, '#ffc62e');
      poly(c, [[-0.8, 0.1], [-1.06, -0.3], [-1.06, 0.5]], '#d98f12');
      oval(c, 0, 0.1, 0.88, 0.48, '#ffc62e');
      c.save();
      oval(c, 0, 0.1, 0.88, 0.48);
      c.clip();
      oval(c, 0, 0.66, 1, 0.34, '#e8a01c');
      c.restore();
      for (const x of [-0.38, 0.02, 0.42]) { circle(c, x, 0.05, 0.16, '#fff'); circle(c, x, 0.05, 0.11, '#58b4f5'); }
      for (const [x, y, r] of [[-0.85, -0.6, 0.08], [-0.68, -0.85, 0.05], [0.8, -0.6, 0.07]]) circle(c, x, y, r, 'rgba(255,255,255,.7)');
    },
    garden(c, grow = 1) {
      const h = 0.35 + grow * 0.95;
      const top = 0.45 - h;
      line(c, [[0, 0.45], [0, top]], '#3f9a3f', 0.11);
      if (grow > 0.15) oval(c, 0.24, 0.45 - h * 0.42, 0.25, 0.12, '#62c25a', -0.5);
      if (grow > 0.35) oval(c, -0.24, 0.45 - h * 0.6, 0.25, 0.12, '#4fb64c', 0.5);
      if (grow > 0.75) {
        for (let i = 0; i < 7; i++) circle(c, Math.cos(i * TAU / 7) * 0.26, top + Math.sin(i * TAU / 7) * 0.26, 0.17, '#ff8fc0');
        circle(c, 0, top, 0.17, '#ffcb3a');
      } else {
        oval(c, -0.12, top, 0.17, 0.09, '#62c25a', 0.6);
        oval(c, 0.12, top, 0.17, 0.09, '#4fb64c', -0.6);
      }
      poly(c, [[-0.45, 0.45], [0.45, 0.45], [0.32, 1], [-0.32, 1]], '#d9764a');
      box(c, -0.52, 0.38, 1.04, 0.2, 0.05, '#ea8f5f');
    },
    numbers(c) {
      for (const [x, y, r, n, color] of [[-0.42, 0.3, 0.54, '1', '#ff7a66'], [0.48, 0.42, 0.42, '3', '#2f8fe8'], [0.2, -0.46, 0.5, '2', '#35a871']]) {
        circle(c, x, y, r, color);
        c.beginPath();
        c.arc(x, y, r * 0.78, Math.PI * 1.05, Math.PI * 1.4);
        c.strokeStyle = 'rgba(255,255,255,.8)';
        c.lineWidth = 0.07;
        c.lineCap = 'round';
        c.stroke();
        c.fillStyle = '#fff';
        c.font = `600 ${r * 1.2}px Fredoka, sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(n, x, y + r * 0.08);
      }
    },
    dino(c) {
      oval(c, 0, 0.88, 0.8, 0.09, 'rgba(40,20,70,.25)');
      blob(c, [[-0.3, 0.1], [-0.75, 0.2], [-1.15, -0.15], [-0.85, 0.6], [-0.2, 0.7]], '#6b4fc0');
      box(c, -0.4, 0.35, 0.26, 0.52, 0.1, '#5a3fae');
      box(c, 0.05, 0.35, 0.26, 0.52, 0.1, '#6b4fc0');
      blob(c, [[-0.55, 0.2], [-0.2, -0.3], [0.15, -0.6], [0.6, -0.1], [0.45, 0.6], [-0.3, 0.72]], '#7d60d4');
      blob(c, [[0.02, 0.05], [0.36, 0], [0.42, 0.5], [0, 0.62]], '#cdbcff');
      box(c, 0, -0.95, 0.88, 0.58, 0.26, '#7d60d4');
      line(c, [[0.5, -0.52], [0.8, -0.56]], '#4a3296', 0.05);
      circle(c, 0.34, -0.73, 0.11, '#fff');
      circle(c, 0.37, -0.72, 0.06, '#24183a');
      line(c, [[0.42, 0], [0.64, 0.08]], '#6b4fc0', 0.13);
      for (const [x, y] of [[-0.08, -0.72], [-0.17, -0.42], [-0.42, -0.1]]) circle(c, x, y, 0.1, '#ffc62e');
    },
  };
  const pic = (c, name, x, y, r, arg) => at(c, x, y, r, 0, () => PIC[name](c, arg));

  function starfield(c, w, h, count, seed = 7) {
    let s = seed;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) {
      c.globalAlpha = 0.3 + rnd() * 0.6;
      circle(c, rnd() * w, rnd() * h, 0.6 + rnd() * 1.5, '#fff');
    }
    c.globalAlpha = 1;
  }

  // The Earth Defenders poster on the arcade menu. Other games add theirs to POSTERS.
  function poster(c, w, h) {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#131a6b');
    g.addColorStop(1, '#3a5be0');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    starfield(c, w, h, 70);
    const m = Math.min(w, h * 1.3);
    const flat = w > h * 1.1; // a low, wide poster: keep everything clear of the title
    const low = h < 300, tiny = low && w < 330;
    const sx = w * (tiny ? 0.5 : flat ? 0.45 : 0.38), sy = h * (tiny ? 0.24 : low ? 0.29 : flat ? 0.36 : 0.45);
    planet(c, 'moon', w * 0.13, h * 0.2, m * 0.075);
    planet(c, 'earth', w * 0.97, h * 1.06, m * 0.5);
    c.save();
    c.translate(sx, sy);
    c.rotate(0.95);
    for (const d of [0.24, 0.34]) box(c, -m * 0.011, -m * d, m * 0.022, m * 0.065, m * 0.011, '#fff0a0');
    c.restore();
    ship(c, sx, sy, m * 0.105, 0.95, 0.3);
    rock(c, w * 0.9, h * 0.13, m * 0.085, 0.5, 0, MISSIONS[0].rock);
    if (!tiny) alien(c, w * (flat ? 0.69 : 0.62), h * 0.16, m * 0.062, 1, 0.4, true);
    if (!low) alien(c, w * (flat ? 0.27 : 0.12), h * (flat ? 0.34 : 0.4), m * 0.05, 0, 1, false);
  }

  const POSTERS = { space: poster };

  // Paint a picture by name into a <canvas data-pic="...">.
  function paint(el) {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    const d = Math.min(3, window.devicePixelRatio || 1);
    el.width = Math.round(w * d);
    el.height = Math.round(h * d);
    const c = el.getContext('2d');
    c.scale(d, d);
    const [name, arg, scale] = el.dataset.pic.split(':');
    const r = Math.min(w, h) / 2;
    if (name === 'poster') return POSTERS[arg](c, w, h);
    if (name === 'planet') return planet(c, arg, w / 2, h / 2, ((r * 0.95) / (REACH[arg] || 1)) * (Number(scale) || 1));
    if (name === 'paint') return at(c, w / 2, h / 2, r * 0.9, 0, () => blob(c, [[-0.2, -1.1], [0.5, -0.8], [1.1, -0.6], [0.8, 0], [1.1, 0.6], [0.3, 0.8], [-0.2, 1.1], [-0.7, 0.7], [-1.1, 0.4], [-0.8, -0.2], [-0.9, -0.9]], arg));
    if (name === 'shape') {
      return at(c, w / 2, h / 2, r * 0.85, 0, () => {
        if (arg === 'heart') { heartPath(c); fillPath(c, '#ff6fa8'); }
        if (arg === 'star') { starPath(c, 1, 0.52); fillPath(c, '#ffb41f'); }
        if (arg === 'square') box(c, -0.75, -0.75, 1.5, 1.5, 0.12, '#2f8fe8');
      });
    }
    pic(c, name, w / 2, h / 2, r * 0.88 * (Number(scale) || 1), arg);
  }

  return { TAU, PIC, POSTERS, circle, oval, blob, poly, box, line, at, planet, planetFast, ship, alien, rock, factStar, pic, starPath, starfield, paint };
})();
