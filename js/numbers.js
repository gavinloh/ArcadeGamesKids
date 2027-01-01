// Number Pop: read or hear a number puzzle, then tap the bubble with the answer.
// There is no steering and nothing to lose. After two wrong taps the answer glows.
//
// The screen has two parts: a white card with the puzzle, and a field of bubbles.
// Upright, the card is above the field. Sideways, it is on the left. Bubbles remember
// their place as a fraction of the field, so turning the device keeps them in it.
const NumberGame = (() => {
  const ROUNDS = 9; // a fact comes after every third puzzle
  const COLORS = ['#d9452f', '#2f7fd6', '#2f8f57', '#8a4fc4', '#c23f78', '#b0610c'];
  const WORDS = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
  const word = (n) => WORDS[n] || String(n);
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (list) => list[int(0, list.length - 1)];
  const shuffle = (list) => list.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

  // ---------- making puzzles ----------
  // Each returns what to show, what to say, and the right answer. "all" fixes the bubbles.
  const PUZZLES = {
    caterpillar(little) {
      const back = !little && Math.random() < 0.4;
      const shown = little ? 3 : 4, d = back ? -1 : 1;
      const first = back ? int(shown + 1, 24) : int(1, little ? 6 : 26);
      const list = Array.from({ length: shown }, (_, i) => first + i * d);
      return { list, text: back ? 'Count back! What is next?' : 'What comes next?', say: `${list.join(', ')}. What comes next?`, right: first + shown * d };
    },
    ladybird(little) {
      return { n: little ? int(1, 6) : int(5, 12), text: 'How many spots?', say: 'How many spots can you count?', get right() { return this.n; } };
    },
    elephant(little) {
      const small = !little && Math.random() < 0.5;
      const all = new Set();
      while (all.size < (little ? 3 : 5)) all.add(int(1, little ? 10 : 99));
      const list = [...all];
      const text = `Pop the ${small ? 'smallest' : 'biggest'} number`;
      return { text, say: text, all: list, right: small ? Math.min(...list) : Math.max(...list) };
    },
    bee(little) {
      const a = little ? int(1, 4) : int(3, 10), b = little ? int(1, 3) : int(2, 9);
      return { a, b, sign: '+', text: 'How many altogether?', say: `${a} add ${b}. How many altogether?`, right: a + b };
    },
    frog(little) {
      const a = little ? int(2, 6) : int(8, 18), b = little ? int(1, Math.min(3, a - 1)) : int(2, Math.min(8, a - 1));
      return { a, b, sign: '−', text: 'How many are left?', say: `${a} frogs. ${b} hop away. How many are left?`, right: a - b };
    },
    penguin(little) {
      const step = little ? 2 : pick([2, 5, 10]);
      const n = little ? int(2, 5) : int(3, 5), skip = little ? 0 : int(0, 3) * step;
      const list = Array.from({ length: n - 1 }, (_, i) => skip + (i + 1) * step);
      const how = { 2: 'twos', 5: 'fives', 10: 'tens' }[step];
      return { list, text: little ? 'How many feet?' : `Count in ${how}`, say: `Count in ${how}. ${list.join(', ')}. ${little ? 'How many feet altogether?' : 'What comes next?'}`, right: skip + n * step };
    },
  };
  function bubblesFor(q, count) {
    if (q.all) return shuffle(q.all);
    const set = new Set([q.right]);
    for (const n of shuffle([q.right - 2, q.right - 1, q.right + 1, q.right + 2, q.right + 3, q.right - 3, q.right + 5])) {
      if (set.size < count && n > 0) set.add(n);
    }
    return shuffle([...set]);
  }

  // ---------- where things go ----------
  function layout({ W, H, S, wide, inset }) {
    const top = inset.t + 64, gap = 12;
    if (wide) {
      const w = Math.min((W - inset.l - inset.r) * 0.42, 620);
      const h = Math.min(H - top - inset.b - gap, 620);
      const x = inset.l + gap;
      return { card: { x, y: top + (H - top - inset.b - gap - h) / 2, w, h }, field: { x: x + w + gap, y: top, w: W - inset.r - gap - (x + w + gap), h: H - top - inset.b - gap } };
    }
    const w = Math.min(W - gap * 2, 720), h = Math.min((H - top) * 0.36, 430);
    return { card: { x: (W - w) / 2, y: top, w, h }, field: { x: gap, y: top + h + gap, w: W - gap * 2, h: H - inset.b - gap - (top + h + gap), S } };
  }
  const radius = (field, n) => Math.min(96, Math.sqrt((field.w * field.h) / n) * 0.3, field.h * 0.24);
  // centre of a bubble on screen
  const spot = (f, r, b) => [f.x + r + b.u * (f.w - r * 2), f.y + r + b.v * (f.h - r * 2)];

  // ---------- playing ----------
  function ask(E) {
    const { g } = E;
    const little = g.level === 'little';
    let q;
    do q = PUZZLES[g.m.id](little); while (q.right === g.last);
    g.last = q.right;
    g.q = q;
    g.wrong = 0;
    g.done = false;
    g.pick = -1;
    const shift = int(0, 5);
    const nums = bubblesFor(q, g.T.bubbles);
    g.bubbles = nums.map((n, i) => {
      const a = Math.random() * Art.TAU;
      // start spread out, so no bubble hides another
      const cols = Math.ceil(nums.length / 2);
      return { n, u: ((i % cols) + 0.5) / cols, v: i < cols ? 0.2 : 0.8, du: Math.cos(a), dv: Math.sin(a), color: COLORS[(i + shift) % 6], grow: 0, shake: 0, no: false, t: Math.random() * 6 };
    });
    g.on.say(q.say);
  }
  function pop(b, E) {
    const { g, S } = E;
    const { field } = layout(E);
    const [x, y] = spot(field, radius(field, g.bubbles.length), b);
    if (b.n !== g.q.right) {
      g.wrong++;
      b.no = true;
      b.shake = 0.5;
      Sound.oops();
      return;
    }
    g.done = true;
    g.cheer = 1.5;
    b.gone = true;
    E.burst(x, y, [b.color, '#fff', '#ffe27a'], 26, 7 * Math.max(1, S * 0.8));
    Sound.pop();
    Sound.collect();
    g.on.treasure(++g.treasure);
    g.on.say(`${pick(['Yes', 'Well done', 'Great'])}! ${word(b.n)}.`);
  }
  function nextStep(E) {
    const { g } = E;
    g.round++;
    g.p = g.round / ROUNDS;
    g.on.progress(g.p);
    if (g.round % 3) return ask(E);
    const text = g.m.facts[g.learned++];
    g.quiet = E.clamp(text.length * 0.082, 4.5, 7.5);
    g.bubbles = [];
    Sound.fact();
    g.on.fact(text, g.learned, false);
  }

  // ---------- drawing the card ----------
  function write(c, text, x, y, size, color, max) {
    c.font = `600 ${size}px Fredoka, sans-serif`;
    const w = c.measureText(text).width;
    if (max && w > max) c.font = `600 ${(size * max) / w}px Fredoka, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = color;
    c.fillText(text, x, y);
  }
  // Put n things in neat rows inside a box, as large as they fit.
  // most: size them as if there were this many, so that two groups match.
  function rows(n, x, y, w, h, draw, most = n) {
    let best = { s: 0, cols: 1 };
    for (let cols = 1; cols <= Math.min(most, 5); cols++) {
      const s = Math.min(w / cols, h / Math.ceil(most / cols));
      if (s > best.s) best = { s, cols };
    }
    const { s, cols } = best, count = Math.ceil(n / cols);
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols);
      draw(x + w / 2 + ((i % cols) - (inRow - 1) / 2) * s, y + h / 2 + (row - (count - 1) / 2) * s, s * 0.42, i);
    }
  }
  const INK = '#1b1c57', YES = '#1f7a45';
  const PICTURES = {
    caterpillar(c, g, x, y, w, h) {
      const q = g.q, n = q.list.length + 1;
      const r = Math.min(w / (n * 1.72 + 2.2), h * 0.3);
      const left = x + w / 2 - (r * (n * 1.72 + 2)) / 2;
      const mid = y + h * 0.56;
      for (let i = n - 1; i >= 0; i--) {
        const px = left + r * (2.95 + i * 1.72), py = mid + Math.sin(g.t * 2 + i * 1.1) * r * 0.12;
        const last = i === n - 1;
        if (last && !g.done) {
          Art.circle(c, px, py, r * 0.95, '#fff6d0');
          c.setLineDash([r * 0.25, r * 0.2]);
          c.strokeStyle = '#c98a00';
          c.lineWidth = r * 0.1;
          c.stroke();
          c.setLineDash([]);
        } else Art.catBody(c, px, py, r, i);
        write(c, last ? (g.done ? q.right : '?') : q.list[i], px, py + r * 0.05, r * 0.95, INK);
      }
      Art.catHead(c, left + r * 1.1, mid - r * 0.15, r * 1.12);
    },
    ladybird(c, g, x, y, w, h) {
      friend(c, g, x, y, w, h, 'ladybird', g.q.n);
    },
    elephant(c, g, x, y, w, h) {
      friend(c, g, x, y, w, h, 'elephant');
    },
    bee(c, g, x, y, w, h) {
      const q = g.q, half = w * 0.42, hh = h * 0.68;
      const flower = (px, py, r) => Art.pic(c, 'flower', px, py, r), most = Math.max(q.a, q.b);
      rows(q.a, x, y, half, hh, flower, most);
      rows(q.b, x + w - half, y, half, hh, flower, most);
      write(c, '+', x + w / 2, y + hh / 2, hh * 0.3, INK);
      Art.pic(c, 'bee', x + w * 0.5, y + hh * (0.12 + Math.sin(g.t * 3) * 0.03), Math.min(w * 0.07, hh * 0.16), g.t);
      sum(c, g, x, y + hh, w, h - hh);
    },
    frog(c, g, x, y, w, h) {
      const q = g.q, hh = h * 0.68;
      rows(q.a, x, y, w, hh, (px, py, r, i) => {
        const away = i >= q.a - q.b;
        c.globalAlpha = away ? 0.28 : 1;
        Art.pic(c, 'frog', px, py - (away ? Math.abs(Math.sin(g.t * 3 + i)) * r * 0.35 : 0), r);
        c.globalAlpha = 1;
      });
      sum(c, g, x, y + hh, w, h - hh);
    },
    penguin(c, g, x, y, w, h) {
      const q = g.q, n = q.list.length + 1, s = Math.min(w / n, h * 0.72), mid = y + h / 2;
      for (let i = 0; i < n; i++) {
        const px = x + w / 2 + (i - (n - 1) / 2) * s, last = i === n - 1;
        Art.pic(c, 'penguin', px, mid - s * 0.17, s * 0.45);
        write(c, last ? (g.done ? q.right : '?') : q.list[i], px, mid + s * 0.5, s * 0.34, last ? (g.done ? YES : '#b5301f') : INK);
      }
    },
  };
  // One big animal, which moves over to show the answer.
  function friend(c, g, x, y, w, h, name, arg) {
    const r = Math.min(w * (g.done ? 0.31 : 0.46), h * 0.46);
    Art.pic(c, name, x + w * (g.done ? 0.33 : 0.5), y + h * 0.52, r, arg);
    if (g.done) write(c, g.q.right, x + w * 0.83, y + h * 0.52, r, YES, w * 0.3);
  }
  function sum(c, g, x, y, w, h) {
    const q = g.q;
    write(c, `${q.a} ${q.sign} ${q.b} = ${g.done ? q.right : '?'}`, x + w / 2, y + h * 0.55, h * 0.78, g.done ? YES : INK, w);
  }

  return {
    tune: {
      little: { bubbles: 4, drift: 14, hearts: 0 },
      captain: { bubbles: 6, drift: 30, hearts: 0 },
    },
    range: [0, 1],
    beat: 0.4,
    key: (m) => NUMBER_MISSIONS.indexOf(m) - 1,

    begin(g, E) {
      Object.assign(g, { round: 0, bubbles: [], cheer: 0, last: null });
      ask(E);
    },
    update(dt, E) {
      const { g } = E;
      if (!g.moved && g.t > 4) { g.moved = true; g.on.moved(); } // the tip has been read
      if (g.phase === 'leave') {
        if ((g.cheer -= dt) <= 0) E.finish();
        return;
      }
      if (g.quiet > 0) {
        g.quiet -= dt;
        if (g.quiet <= 0) {
          g.on.factDone();
          if (g.round < ROUNDS) ask(E);
          else {
            g.phase = 'leave';
            g.cheer = 1.2;
            Sound.win();
            E.burst(E.W / 2, E.H / 2, COLORS.concat('#fff'), 60, 9);
          }
        }
      } else if (g.done && (g.cheer -= dt) <= 0) return nextStep(E);

      // bubbles drift, bounce off the edges and push each other apart
      const { field } = layout(E);
      const r = radius(field, g.bubbles.length || 1);
      const fw = Math.max(1, field.w - r * 2), fh = Math.max(1, field.h - r * 2);
      const speed = g.T.drift * E.S * (E.calm ? 0.3 : 1);
      for (const b of g.bubbles) {
        b.t += dt;
        b.grow = Math.min(1, b.grow + dt * (g.done ? -3 : 3));
        b.shake = Math.max(0, b.shake - dt);
        b.u += (b.du * speed * dt) / fw;
        b.v += (b.dv * speed * dt) / fh;
        for (const o of g.bubbles) {
          if (o === b) continue;
          const dx = (b.u - o.u) * fw, dy = (b.v - o.v) * fh, d = Math.hypot(dx, dy) || 1;
          if (d >= r * 2.12) continue;
          const push = Math.min(r * 2.12 - d, 160 * dt) / 2;
          b.u += ((dx / d) * push) / fw;
          b.v += ((dy / d) * push) / fh;
          if (b.du * dx + b.dv * dy < 0) { b.du = dx / d; b.dv = dy / d; }
        }
        if (b.u < 0 || b.u > 1) b.du = b.u < 0 ? Math.abs(b.du) : -Math.abs(b.du);
        if (b.v < 0 || b.v > 1) b.dv = b.v < 0 ? Math.abs(b.dv) : -Math.abs(b.dv);
        b.u = E.clamp(b.u, 0, 1);
        b.v = E.clamp(b.v, 0, 1);
      }
      g.bubbles = g.bubbles.filter((b) => !b.gone && !(g.done && b.grow <= 0));
    },

    tap(x, y, E) {
      const { g } = E;
      if (g.quiet > 0 || g.done || g.phase !== 'fly') return;
      if (!g.moved) { g.moved = true; g.on.moved(); }
      const { field } = layout(E);
      const r = radius(field, g.bubbles.length);
      const near = g.bubbles.filter((b) => !b.no)
        .map((b) => { const [bx, by] = spot(field, r, b); return [Math.hypot(x - bx, y - by), b]; })
        .sort((a, b) => a[0] - b[0])[0];
      if (near && near[0] < r * 1.15) pop(near[1], E);
    },
    // Arrow keys choose a bubble and Enter pops it. Number keys pop small numbers directly.
    press(key, E) {
      const { g } = E;
      if (g.quiet > 0 || g.done || g.phase !== 'fly') return false;
      const open = g.bubbles.filter((b) => !b.no);
      const typed = open.find((b) => String(b.n) === key);
      const now = open.indexOf(g.bubbles[g.pick]);
      if (typed) pop(typed, E);
      else if (/^Arrow(Right|Down)$/.test(key)) g.pick = g.bubbles.indexOf(open[(now + 1) % open.length]);
      else if (/^Arrow(Left|Up)$/.test(key)) g.pick = g.bubbles.indexOf(open[(Math.max(now, 0) - 1 + open.length) % open.length]);
      else if ((key === 'Enter' || key === ' ') && now >= 0) pop(open[now], E);
      else return false;
      if (!g.moved) { g.moved = true; g.on.moved(); }
      return true;
    },

    sky: (k, { g, W, H }) => Art.meadow(k, W, H, g.m.sky),
    backdrop: (c, W, H) => Art.meadow(c, W, H, ['#54205f', '#a8467a']),

    draw(c, E) {
      const { g, S } = E;
      const { card, field } = layout(E);
      if (!(g.quiet > 0) && g.phase === 'fly') {
        Art.box(c, card.x, card.y + 6, card.w, card.h, 28, 'rgba(40,10,55,.45)');
        Art.box(c, card.x, card.y, card.w, card.h, 28, '#fffaf0');
        const pad = card.w * 0.05, head = Math.min(card.h * 0.24, 56 * S);
        write(c, g.q.text, card.x + card.w / 2, card.y + head * 0.62, head * 0.55, INK, card.w - pad * 2);
        PICTURES[g.m.id](c, g, card.x + pad, card.y + head, card.w - pad * 2, card.h - head - pad * 0.7);
      }
      const r = radius(field, g.bubbles.length || 1);
      const dots = g.m.id === 'elephant' && g.level === 'little';
      g.bubbles.forEach((b, i) => {
        const [x, y] = spot(field, r, b);
        const wob = b.shake > 0 && !E.calm ? Math.sin(b.shake * 50) * r * 0.1 : 0;
        const hint = g.wrong >= 2 && b.n === g.q.right;
        const size = r * Math.max(0, b.grow) * (hint && !E.calm ? 1 + Math.sin(g.t * 6) * 0.04 : 1);
        Art.bubble(c, x + wob, y, size, b.n, b.color, b.no ? 'no' : hint ? 'hint' : '', dots);
        if (i === g.pick && !b.no && !g.done) {
          Art.circle(c, x, y, size * 1.1);
          c.strokeStyle = '#ffcf3f';
          c.lineWidth = 5;
          c.stroke();
        }
      });
    },

    // for tests
    peek(g, E) {
      const { field, card } = layout(E);
      const r = radius(field, g.bubbles.length || 1);
      return { kind: g.m.id, q: g.q, done: g.done, wrong: g.wrong, r, field, card, bubbles: g.bubbles.map((b) => ({ n: b.n, no: b.no, at: spot(field, r, b) })) };
    },
  };
})();
