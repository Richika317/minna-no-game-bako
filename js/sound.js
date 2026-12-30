// 効果音は audio/ の録音素材（CC0、出どころは audio/CREDITS.md）。BGMは録音の打楽器＋その場で鳴らすベースとメロディ。
const V = { tap: .5, slam: .8, ok: .8, ng: .8, out: .9, start: .8, speed: .6, cheer: .8, clap: .7, roll: .8, tada: .8, tick: .9, match: .7, box: .8, open: .8, tape: .5, rattle: .6, boing: .9, slap: 1, clank: .7, scream: .7, pop: 1, creak: .7, pan: .35, gong: 1, switch: .9, boom: 1, wipe: .7, wipe2: .7, gasp: 1, cow: .9, laugh: .8, cock: .8, wings: .9, snore: .9, punch: .8, punch2: .8, punch3: .8, alarm: .6, throw: .8, slice: .9, slice2: .9, cat: .9, thud: 1, bell: .8, squish: .9, squish2: .9, notice: .9, gavel: 1, eat: .9, eat2: .9, burp: 1, door: .9, wash: .8, paper: .8, stick: 1, quake: 1, kick: .7, snare: .35, hat: .3, splash2: .8, step: .8, rip: .8, plastic: .8, water: .8, gate: .8, feather: .8, milk: .8, wood: .8, drop: .8, curtain: .8, chain: .8, drumhit: .8, ok2: .8, ng2: .8, camera: .8, bee: .8, crow: .8, dog: .8, duck: .8, frog: .8, horse: .8, sheep: .8, pig: .8, monkey: .8, wolf: .8, gull: .8, bellp: .8, phone: .8, flush: .8, type: .8, drill: .8, hammer: .8, chop: .8, pour: .8, bubble: .8, drink: .8, spray: .8, snip: .8, pencil: .8, page: .8, whip: .8, whistle: .8, siren: .8, horn: .8, heli: .8, thunder: .8, chime: .8, magic: .8, fire: .8, sizzle: .8, skid: .8, tamb: .8, crash: .8, cash: .8, heart: .8, roar: .8, zombie: .8, sting: .8, swim: .8, shock: .8, ice: .8, shovel: .8, owl: .8, leaves: .8, chicken: .8, dishes: .8, unlock: .8, breath: .8, plane: .8, paper2: .8 };
const ALT = { wipe: 2, punch: 3, slice: 2, squish: 2, eat: 2 };
let ac; const out = {}, buf = {}, live = new Set(), vol = { se: .7, bgm: .5 };
try { Object.assign(vol, JSON.parse(localStorage.volume || '{}')); } catch {}
const raw = Object.fromEntries(Object.keys(V).map(n => [n, fetch(new URL(`../audio/${n}.mp3`, import.meta.url)).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)]));
export const getVolume = k => vol[k];
export function setVolume(k, v) { vol[k] = v; if (out[k]) out[k].gain.value = v * v * 1.6; try { localStorage.volume = JSON.stringify(vol); } catch {} }
export function unlock() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      for (const k in vol) { out[k] = ac.createGain(); out[k].gain.value = vol[k] ** 2 * 1.6; out[k].connect(ac.destination); }
      for (const n in raw) raw[n].then(b => b && ac.decodeAudioData(b, d => { buf[n] = d; }, () => {}));
    }
    if (ac.state !== 'running') ac.resume();
  } catch {}
}
export function play(name, { rate = 1, v = 1, ch = 'se', wobble = .06 } = {}) {
  const n = ALT[name] ? [name, name + 2, name + 3][Math.floor(Math.random() * ALT[name])] : name;
  if (!ac || !buf[n]) return; const s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = buf[n]; s.playbackRate.value = rate * (1 + (Math.random() - .5) * wobble); g.gain.value = V[n] * v; s.connect(g).connect(out[ch]); s.start();
  if (ch === 'se') { live.add(s); s.onended = () => live.delete(s); }
}
export function hush() { for (const s of live) try { s.stop(); } catch {} live.clear(); }

function note(f, len, type, v) {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out.bgm); o.start(t); o.stop(t + len);
}
// 曲。どれも作曲者の死後長くたち、著作権が切れた曲の自作アレンジ（enka・box・spy・disco は自作曲）。1文字列＝1小節ぶんの並び、'.' は休み
const N = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, midi = s => s === '.' ? null : N[s[0]] + (s[1] === '#' ? 1 : s[1] === '-' ? -1 : 0) + 12 * (+s.at(-1) + 1);
const TUNES = {
  box: { v: 1.1, m: '. . . . . . . . . . . . . . . . e5 . . g5 e5 . d5 . . a5 a#5 a5 . g5 e5 .', b: 'e2 g2 a2 b2', d: 'k.h.s.hkk.hks.hh' },
  cancan: { v: 1.25, m: 'c5 . . . d5 f5 e5 d5 g5 . g5 . g5 a5 e5 f5 d5 . d5 . d5 f5 e5 d5 c5 c6 b5 a5 g5 f5 e5 d5', b: 'c3 g2 g2 g2', d: 'k.s.k.s.k.s.k.s.' },
  tell: { v: 1.35, m: 'g4 g4 g4 . g4 g4 g4 . g4 g4 c5 . d5 . e5 . g4 g4 g4 . g4 g4 c5 e5 e5 d5 . b4 . g4 . .', b: 'c3 c3 c3 g2', d: 'k.ksk.ksk.ksk.ks' },
  turk: { v: 1.2, m: 'b4 a4 g#4 a4 c5 . . . d5 c5 b4 c5 e5 . . . f5 e5 d#5 e5 b5 a5 g#5 a5 b5 a5 g#5 a5 c6 . . .', b: 'a2 a2 a2 a2', d: 'k.h.s.h.k.h.s.h.' },
  elise: { v: .9, m: 'e5 d#5 e5 d#5 e5 b4 d5 c5 a4 . . c4 e4 a4 b4 . . e4 g#4 b4 c5 . . e4 e5 d#5 e5 d#5 e5 b4 d5 c5', b: 'a2 a2 e2 a2', w: 'triangle' },
  king: { v: .95, m: 'b3 c#4 d4 e4 f#4 d4 f#4 . f4 c#4 f4 . e4 c4 e4 . b3 c#4 d4 e4 f#4 d4 f#4 b4 a4 f#4 d4 f#4 a4 . . .', b: 'b1 f2 b1 d2', d: 'k...s...k...s...' },
  fate: { v: 1, m: '. g4 g4 g4 e-4 . . . . f4 f4 f4 d4 . . . . g4 g4 g4 e-4 a-4 a-4 a-4 g4 e-5 e-5 e-5 c5 . . .', b: 'c2 g1 c2 c2', w: 'sawtooth', d: '....k.......k...' },
  swan: { v: .7, m: 'f#5 . . . b4 c#5 d5 e5 f#5 . . d5 f#5 . . d5 f#5 . . b4 d5 b4 g4 d5 b4 . . . . . . .', b: 'b2 b2 g2 b2', w: 'triangle' },
  sakura: { v: .7, m: 'a4 . a4 . b4 . . . a4 . a4 . b4 . . . a4 . b4 . c5 . b4 . a4 . b4 a4 f4 . . .', b: 'a2 a2 f2 e2', w: 'triangle', d: 'k.......k...k...' },
  toccata: { v: .8, m: 'a5 g5 a5 . . . . . g5 f5 e5 d5 c#5 . d5 . . . a4 g4 a4 . . . e4 f4 c#4 d4 . . . .', b: 'd2 d2 a1 d2', w: 'sawtooth' },
  carmen: { v: .85, m: 'd5 . . c#5 c5 . c5 c5 b4 . . a#4 a4 . a4 a4 g#4 . . g4 f4 g4 a4 g4 f4 . . e4 d4 . . .', b: 'd2 d2 d2 d2', d: 'k..kk.k.k..kk.k.' },
  ode: { v: 1, m: 'e4 . e4 . f4 . g4 . g4 . f4 . e4 . d4 . c4 . c4 . d4 . e4 . e4 . . d4 d4 . . .', b: 'c2 g2 c2 g2', d: 'k...s...k...s...' },
  gym: { v: .55, m: '. . . . f#5 . a5 . g5 . f#5 . c#5 . b4 . c#5 . d5 . a4 . . . . . . . . . . .', b: 'g2 d2 g2 d2', w: 'sine' },
  funeral: { v: .7, m: 'c4 . . c4 . c4 c4 . . . e-4 . d4 d4 . c4 c4 . b3 c4 . . . . c4 . . c4 . c4 c4 .', b: 'c2 c2 c2 c2', w: 'sawtooth', d: 'k.......k.......' },
  hotaru: { v: .8, m: 'c4 . f4 . . f4 f4 . a4 . g4 . . f4 g4 . a4 . f4 . . f4 a4 . c5 . d5 . . . . .', b: 'f2 c2 f2 b-1', w: 'triangle' },
  march: { v: 1.05, m: 'c5 . . c5 c5 c5 c5 . . . . . c5 c5 c5 . f5 . . e5 b4 . . d5 c5 . a4 . f4 . . .', b: 'c3 c3 g2 f2', d: 'k.k.kkk.k.k.kkk.' },
  enka: { v: .7, m: 'a4 . . c5 e5 . . . d5 c5 a4 . . . . . e4 . . a4 c5 . b4 a4 e4 . . . . . . .', b: 'a1 d2 e2 a1', w: 'sawtooth', d: 'k...h...k...h.h.' },
  spy: { v: 1, m: '. . . . . . b4 . . . . . a#4 . . . . . . . . . b4 . c5 . b4 . a#4 . . .', b: 'e2 e2 g2 f#2', d: 'h.h.hhh.h.h.hhh.' },
  disco: { v: 1.15, m: 'a4 . c5 . d5 . e5 . . e5 d5 c5 . a4 . . g4 . a4 . c5 . d5 . . d5 c5 a4 . g4 . .', b: 'a1 a1 g1 f1', d: 'k.h.s.h.k.h.s.h.' },
};
for (const k in TUNES) { const T = TUNES[k]; T.n = T.m.split(' ').map(midi); T.r = T.b.split(' ').map(midi); }
let timer, step = 0, tempo = 1, tune = 'box';
export function bgm(speed, name = 'box') {
  if (!speed) { clearTimeout(timer); timer = null; return; }
  tempo = speed; if (name !== tune) { tune = TUNES[name] ? name : 'box'; step = 0; } if (timer) return;
  const next = () => {
    const T = TUNES[tune], i = step++ % T.n.length, f = m => 440 * 2 ** ((m - 69) / 12);
    if (ac && !document.hidden) {
      const d = { k: 'kick', s: 'snare', h: 'hat' }[T.d?.[i % 16]]; if (d) play(d, { ch: 'bgm', wobble: 0 });
      if (T.n[i] != null) { const w = T.w || 'square'; note(f(T.n[i]), .26, w, { square: .06, sawtooth: .05, triangle: .22, sine: .25 }[w]); }
      if (i % 4 === 0 || (i % 4 === 2 && T.d)) note(f(T.r[Math.floor(i / 8) % T.r.length] + (i % 4 ? 12 : 0)), .2, 'triangle', .28);
    }
    timer = setTimeout(next, 125 / T.v / tempo);
  };
  next();
}
