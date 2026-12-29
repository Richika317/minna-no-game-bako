// 効果音は audio/ の録音素材（CC0、出どころは audio/CREDITS.md）。BGMは録音の打楽器＋その場で鳴らすベースとメロディ。
const V = { tap: .5, slam: .8, ok: .8, ng: .8, out: .9, start: .8, speed: .6, cheer: .8, clap: .7, roll: .8, tada: .8, tick: .9, match: .7, box: .8, open: .8, tape: .5, rattle: .6, boing: .9, slap: 1, clank: .7, scream: .7, pop: 1, creak: .7, pan: .35, gong: 1, switch: .9, boom: 1, wipe: .7, wipe2: .7, gasp: 1, cow: .9, laugh: .8, cock: .8, wings: .9, snore: .9, punch: .8, punch2: .8, punch3: .8, alarm: .6, throw: .8, slice: .9, slice2: .9, cat: .9, thud: 1, bell: .8, squish: .9, squish2: .9, notice: .9, gavel: 1, eat: .9, eat2: .9, burp: 1, door: .9, wash: .8, paper: .8, stick: 1, quake: 1, kick: .7, snare: .35, hat: .3 };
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
const BASS = [0, , 7, 0, , 0, 10, 12, 5, , 12, 5, , 3, 5, 7], LEAD = [12, , , 15, 12, , 10, , , 17, 18, 17, , 15, 12, ,], DRUM = 'k.h.s.hkk.hks.hh';
let timer, step = 0, tempo = 1;
export function bgm(speed) {
  if (!speed) { clearTimeout(timer); timer = null; return; } tempo = speed; if (timer) return;
  const next = () => {
    const i = step % 16, bar = Math.floor(step++ / 16) % 4, f = s => 82.4 * 2 ** (s / 12);
    if (ac && !document.hidden) { const d = { k: 'kick', s: 'snare', h: 'hat' }[DRUM[i]]; if (d) play(d, { ch: 'bgm', wobble: 0 }); if (BASS[i] != null) note(f(BASS[i] + (bar === 3 ? 2 : 0)), .17, 'triangle', .32); if (bar % 2 && LEAD[i] != null) note(f(LEAD[i] + 24), .09, 'square', .035); }
    timer = setTimeout(next, 118 / tempo * (i % 2 ? .9 : 1.1));
  };
  next();
}
