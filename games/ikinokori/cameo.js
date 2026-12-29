// 友だちの乱入。いつ・だれが・どう出るかは対戦の種から決めるので、全員の画面で同時に同じことが起きる。
// プレイ中のものは、操作のじゃまにならないよう画面の上か端だけに短く出す。
import { rng } from './rules.js';
import { E, P, R, fill, brush, at, text, clamp, hash } from '../../js/ink.js';
const K = '#191514', ease = x => 1 - (1 - clamp(x, 0, 1)) ** 3, tri = (s, a = .25) => Math.min(ease(s / a), ease((1 - s) / a));
const legs = (c, x, y, t, s = 1) => { for (const q of [-1, 1]) brush(c, [[x + q * 7 * s, y], [x + q * 9 * s + Math.sin(t * 24 + q * 1.6) * 9 * s, y + 13 * s], [x + q * 9 * s + Math.sin(t * 24 + q * 1.6) * 16 * s, y + 25 * s]], 5 * s, K); };

// s: 0〜1 の進み  t: 秒  d: 顔を描く関数(だれ, x, y, 大きさ, 表情)  p: 出る人たち  z: 乱数(0〜1)
export const LIVE = {
  つりさがり: { len: 1500, se: 'boing', draw(c, s, t, d, p) { const y = -60 + 142 * tri(s, .22) + Math.sin(t * 13) * 9 * (1 - s), x = 110 + p.z * 90; brush(c, [[x, -10], [x + Math.sin(t * 5) * 5, y / 2], [x, y - 36]], 5, '#a3713a'); at(c, x, y, Math.PI + Math.sin(t * 6) * .16, 1, () => d(p[0], 0, 0, .82)); } },
  つなわたり: { len: 2300, se: 'start', draw(c, s, t, d, p) { brush(c, [[-10, 92], [180, 99], [370, 92]], 4, K, { taper: 0 }); const n = Math.min(5, Math.max(3, p.length)); for (let i = 0; i < n; i++) { const x = 400 - s * 760 + i * 62; legs(c, x, 72 + Math.sin(t * 12 + i) * 3, t + i * .1, .8); d(p[i % p.length], x, 50 - Math.abs(Math.sin(t * 12 + i)) * 7, .5); } } },
  のぞき見: { len: 2100, se: 'creak', draw(c, s, t, d, p) { const L = p.z < .5, k = s < .3 ? tri(s / .3, .4) * .45 : tri((s - .3) / .7, .2), x = L ? -44 + 66 * k : 404 - 66 * k; at(c, x, 230 + p.z * 90, L ? .35 : -.35, 1, () => d(p[0], 0, 0, .95)); if (s > .42 && s < .85) text(c, 'じーっ', L ? 74 : 286, 176 + p.z * 90, 24, '#fff', { outline: K, ow: 7, rot: L ? -.1 : .1 }); } },
  UFO: { len: 1900, se: 'wings', draw(c, s, t, d, p) { const x = -70 + s * 500, y = 72 + Math.sin(t * 7) * 13; c.globalAlpha = .4; fill(c, P([[x - 18, y + 16], [x + 18, y + 16], [x + 46, y + 84], [x - 46, y + 84]]), '#fff27a'); c.globalAlpha = 1; d(p[0], x, y - 22, .52); fill(c, E(x, y + 6, 58, 15), '#9aa7b3'); brush(c, E(x, y + 6, 58, 15), 4.5, K, { close: true }); for (let i = 0; i < 5; i++) fill(c, E(x - 40 + i * 20, y + 7, 4), Math.floor(t * 10 + i) % 2 ? '#e8252f' : '#ffe34d'); } },
  顔の雨: { len: 1200, se: 'pop', draw(c, s, t, d, p) { for (let i = 0; i < 12; i++) d(p[i % p.length], 18 + i * 30 + hash(i) * 10, -40 + (s * 1.25 - hash(i + 4) * .3) * 640, .24); } },
  ジェット: { len: 750, se: 'throw', draw(c, s, t, d, p) { const x = 430 - s * 560, y = 84 + p.z * 40; for (let i = 0; i < 4; i++) fill(c, E(x + 50 + i * 24, y + Math.sin(t * 40 + i) * 6, 17 - i * 3, 11 - i * 2), i % 2 ? '#ffe34d' : '#ff7a1a'); at(c, x, y, -.5, 1, () => d(p[0], 0, 0, .7, 'win')); } },
};
// 写真は使わず、だれでもない落書きキャラだけが飛ぶ
LIVE.お尻ブースト = { len: 1900, se: 'burp', draw(c, s, t) {
  const x = -90 + s * 560, y = 92 + Math.sin(t * 9) * 16 - s * 26; for (let i = 0; i < 7; i++) fill(c, E(x - 62 - i * 23, y + 6 + Math.sin(t * 30 + i) * (4 + i * 2), 13 + i * 4, 9 + i * 3), ['#fff', '#ffe34d', '#ff9a2a', '#ff7a1a', '#d9d2c6', '#c9c2b6', '#b9b2a6'][i]);
  at(c, x, y, -.12 + Math.sin(t * 20) * .05, 1, () => { for (const q of [-1, 1]) brush(c, [[-26, 6], [-44, 12 + q * 15], [-62, 4 + q * 25]], 9, K); fill(c, [[-46, -16], [-20, -24], [30, -18], [44, 2], [30, 20], [-20, 22], [-46, 14]], '#f4f0e4'); brush(c, [[-46, -16], [-20, -24], [30, -18], [44, 2], [30, 20], [-20, 22], [-46, 14]], 5, K, { close: true }); fill(c, [[-52, -14], [-34, -24], [-16, -22], [-14, 20], [-34, 24], [-52, 14]], '#e8252f'); brush(c, [[-52, 0], [-38, 1]], 4, K); brush(c, [[34, 4], [62, 2], [92, -6]], 9, K); fill(c, E(50, -14, 24, 22), '#ffd9a8'); brush(c, E(50, -14, 24, 22), 5, K, { close: true }); for (const q of [42, 60]) brush(c, [[q - 5, -18], [q + 5, -18]], 4, K); brush(c, [[46, -3], [60, -5]], 4, K); brush(c, [[40, -34], [34, -46], [46, -44]], 4, K); });
  if (s > .15 && s < .75) text(c, 'ブボボボ', x - 78, y - 40, 24, '#fff', { outline: K, ow: 7, rot: -.12 });
} };
export const REST = { // 幕間
  びっくり箱: { se: 'boing', at: .28, box: true, draw(c, s, t, d, p) { const y = 415 - 125 * ease(s * 5) - Math.sin(s * 40) * 22 * (1 - s), pts = []; for (let i = 0; i <= 12; i++) pts.push([180 + (i % 2 ? 19 : -19), 430 + (y + 40 - 430) * i / 12]); brush(c, pts, 6, '#6f7d88', { taper: .1 }); d(p[0], 180 + Math.sin(s * 30) * 9 * (1 - s), y, 1.5, 'win'); text(c, 'バァ！', 292, y - 46, 42, '#ffe34d', { outline: K, ow: 11, rot: .15 }); } },
  全員おなじ顔: { se: 'laugh', at: .3, same: true, draw(c, s, t, d, p) { if (s < .75) text(c, `全員${p[0].name}`, 180, 402, 34, '#fff', { outline: K, ow: 9, rot: -.05 }); } },
  日の出: { se: 'cock', at: .22, behind: true, draw(c, s, t, d, p) { const y = 560 - 300 * ease(s * 1.7); for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 + t * .7; fill(c, P([[180, y], [180 + Math.cos(a) * 430, y + Math.sin(a) * 430], [180 + Math.cos(a + .22) * 430, y + Math.sin(a + .22) * 430]]), '#ffd23a'); } d(p[0], 180, y, 3); } },
  速報: { se: 'notice', at: .18, draw(c, s, t, d, p) { const y = 372, k = tri(s, .1), n = p[0].name, m = [`${n}さん、靴下が左右ちがう`, `${n}さん、本日も絶好調`, `${n}さん、今夜はカレー`, `${n}さん、急に真顔`, `${n}さん、宇宙と交信中`, `${n}さん、寿司を3つ積む`][Math.floor(p.z * 6)]; at(c, 180, y, 0, [1, k], () => { fill(c, R(-190, -30, 380, 62), '#fbfaf5'); fill(c, R(-190, -30, 82, 62), '#e8252f'); text(c, '速報', -148, 1, 27, '#fff'); text(c, m, 36, 1, Math.min(20, 268 / [...m].length * 1.02), K); }); d(p[0], 318, y - 62 * k, .7); } },
};
export const AFTER = { ok: ['えらい！', 'さすが', '天才か？', 'いいね'], ng: ['ドンマイ', 'おしい！', 'つぎつぎ', 'あるある'] };

export function plan(mt, folks) {
  const r = rng(mt.seed ^ 0x5bd1e995, mt.n), z = r(), pics = folks.filter(f => f.pic), pool = pics.length && r() < .8 ? pics : folks, start = Math.floor(r() * pool.length), order = [...pool.slice(start), ...pool.slice(0, start)]; order.z = r();
  const of = o => { const k = Object.keys(o); return o[k[Math.floor(r() * k.length)]]; }, live = of(LIVE), rest = of(REST), when = .7 + r() * 2.3, after = r() < .3, line = Math.floor(r() * 4);
  // 毎回は出さない。来ない回があるから不意打ちになる
  return { p: order, inside: r() < .5, live: z < .42 ? live : null, when, rest: mt.n > 1 && !mt.sudden && z > .3 && z < .72 ? rest : null, after, line };
}
