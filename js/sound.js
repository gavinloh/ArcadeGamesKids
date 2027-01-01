// Saved choices, sound effects, music and the read-aloud voice.

// Progress stays on this device only. If storage is blocked, the game still works.
const Store = (() => {
  const KEY = 'arcade-explorers';
  let data = { level: 'little', sound: true, voice: true, stickers: {} };
  try { data = { ...data, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* start fresh */ }
  return {
    get: (k) => data[k],
    set(k, v) {
      data[k] = v;
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* not saved */ }
    },
  };
})();

const Sound = (() => {
  let ctx = null;
  // Phones only allow sound after a tap, so this is called from tap handlers.
  function wake() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  function note(freq, { at = 0, len = 0.15, type = 'triangle', vol = 0.14, to = freq } = {}) {
    if (!ctx || ctx.state !== 'running' || !Store.get('sound')) return;
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + len + 0.03);
  }
  const tune = (notes, step, opts) => notes.forEach((f, i) => note(f, { at: i * step, ...opts }));
  const SCALE = [262, 294, 330, 392, 440, 523];
  const SONG = [0, 2, 3, 5, 4, 3, 2, 3, 1, 3, 4, 5, 3, 2, 1, 2];
  return {
    wake,
    tap: () => note(520, { len: 0.08, to: 700 }),
    pop: () => note(300, { len: 0.12, to: 720, vol: 0.1 }),
    bubble: () => { note(420, { len: 0.16, to: 900, type: 'sine' }); note(640, { at: 0.1, len: 0.16, to: 1200, type: 'sine' }); },
    collect: () => tune([784, 1047], 0.06, { len: 0.12, vol: 0.09 }),
    fact: () => tune([523, 659, 784, 1047], 0.08, { len: 0.22 }),
    jump: () => note(330, { len: 0.16, to: 620, type: 'sine', vol: 0.12 }),
    flap: () => note(260, { len: 0.1, to: 380, type: 'sine', vol: 0.1 }),
    bump: () => note(220, { len: 0.3, to: 110, type: 'sine', vol: 0.25 }),
    oops: () => tune([392, 330], 0.14, { len: 0.2, type: 'sine' }),
    win: () => tune([523, 659, 784, 659, 784, 1047], 0.13, { len: 0.3 }),
    // One soft step of background music; the game calls this on a beat.
    beat(i, shift) {
      const f = SCALE[SONG[i % SONG.length]] * 2 ** (shift / 12);
      note(f, { len: 0.3, vol: 0.03 });
      if (i % 4 === 0) note(f / 2, { len: 0.6, vol: 0.05, type: 'sine' });
    },
    sleep: () => ctx && ctx.state === 'running' && ctx.suspend().catch(() => {}),
  };
})();

const Voice = (() => {
  const synth = window.speechSynthesis;
  let best = null;
  function pick() {
    const en = synth.getVoices().filter((v) => /^en/i.test(v.lang));
    best = en.find((v) => v.localService && v.default) || en.find((v) => v.localService) || en[0] || null;
  }
  if (synth) {
    try {
      pick();
      synth.addEventListener?.('voiceschanged', pick);
    } catch { /* no voice on this device */ }
  }
  return {
    available: !!synth,
    stop() { try { synth?.cancel(); } catch { /* ignore */ } },
    // force: the child pressed "Listen", so speak even if automatic reading is off.
    say(text, force = false) {
      if (!synth || (!force && !Store.get('voice'))) return;
      try {
        synth.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = best?.lang || 'en';
        if (best) u.voice = best;
        u.rate = 0.9;
        u.pitch = 1.1;
        synth.speak(u);
      } catch { /* ignore */ }
    },
  };
})();
