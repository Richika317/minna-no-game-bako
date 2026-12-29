// 音はすべてその場で鳴らす（音源ファイルなし）。音量は 0〜1 で端末に保存する。
let ac, out = {};
const vol = { se: .7, bgm: .5 };
try { Object.assign(vol, JSON.parse(localStorage.volume || '{}')); } catch {}
export const getVolume = k => vol[k];
export function setVolume(k, v) {
  vol[k] = v; if (out[k]) out[k].gain.value = v * v;
  try { localStorage.volume = JSON.stringify(vol); } catch {}
}
export function unlock() {
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); for (const k in vol) { out[k] = ac.createGain(); out[k].gain.value = vol[k] ** 2; out[k].connect(ac.destination); } }
    if (ac.state !== 'running') ac.resume();
  } catch {}
}
function note(f, at, len, type = 'square', v = .12, to = f, ch = 'se') {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(out[ch]); o.start(t); o.stop(t + len);
}
export const sfx = {
  tap: () => note(660, 0, .05),
  tick: () => note(990, 0, .04, 'square', .07),
  go: () => { note(523, 0, .08); note(784, .08, .16); },
  ok: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * .06, .12)),
  ng: () => note(220, 0, .4, 'sawtooth', .16, 55),
  out: () => { note(392, 0, .2, 'triangle', .25, 200); note(196, .2, .5, 'triangle', .25, 50); },
  win: () => [523, 523, 523, 698, 880, 784, 1047].forEach((f, i) => note(f, i * .12, .18, 'square', .14)),
  roll: () => note(400 + Math.random() * 500, 0, .04, 'square', .09),
};
// BGM: 8分音符のくり返し。対戦が速くなるとテンポも上がる
const BASS = [0, 0, 7, 0, 5, 5, 7, 10, 0, 0, 7, 0, 3, 3, 5, 7], LEAD = [12, 0, 15, 17, 0, 15, 12, 0, 19, 0, 17, 15, 0, 12, 10, 0];
let timer, step = 0, tempo = 1;
export function bgm(speed) {
  if (!speed) { clearTimeout(timer); timer = null; return; }
  tempo = speed; if (timer) return;
  const tickOn = () => {
    const i = step++ % 16, f = s => 110 * 2 ** (s / 12);
    if (!document.hidden) { note(f(BASS[i]), 0, .16, 'triangle', .3, undefined, 'bgm'); if (LEAD[i]) note(f(LEAD[i] + 12), 0, .1, 'square', .05, undefined, 'bgm'); }
    timer = setTimeout(tickOn, 210 / tempo);
  };
  tickOn();
}
