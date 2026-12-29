// ミニゲーム12個の絵。1つずつ画材も画風も変える。o はミニゲームの状態、t はゲーム内の時間。
import { boil, E, P, R, fill, brush, shape, scribble, dots, clip, at, text, grain, pixels, hex, clamp, TAU, hash } from '../../js/ink.js';
const W = 360, H = 560, K = '#17130f', flat = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const grad = (c, x, y, r, a, b, dx = -.35, dy = -.4) => { const g = c.createRadialGradient(x + r * dx, y + r * dy, r * .05, x, y, r * 1.05); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(([p, q]) => g.addColorStop(p, q)); return g; };

/* 1 パン：安い折り込みチラシ。2色刷りで版ずれ */
function tomero(c, o, t) {
  const RD = '#e5342b', BL = '#1b3f9c'; flat(c, 0, 0, W, H, '#fbfaf3'); dots(c, 0, 0, W, 420, 13, '#f7c81e', (x, y) => clamp(1.25 - y / 420, .15, 1)); flat(c, 0, 432, W, 128, RD); dots(c, 0, 432, W, 128, 9, '#c21f1b', (x, y) => (y - 432) / 190);
  const hot = t > o.shake && t < o.pop ? Math.sin(t * 70) * (3 + 5 * Math.abs(Math.sin(t * 3))) : 0, y = o.ok ? o.got : o.h(t);
  at(c, 180, 330 - y, y ? Math.sin(t * 11) * .22 : 0, 1, () => {
    const b = [[-46, 58], [-46, 4], [-58, -18], [-44, -44], [0, -50], [44, -46], [58, -18], [46, 4], [46, 58]]; b.sharp = false;
    fill(c, b.map(([p, q]) => [p + 5, q + 3]), '#b8641c'); fill(c, b.map(([p, q]) => [p * .82, q * .84]), '#f6d08a'); brush(c, b, 5, BL, { close: true });
    if (o.friend) { c.save(); c.beginPath(); c.ellipse(0, 4, 34, 41, 0, 0, TAU); c.clip(); c.drawImage(o.friend, -43, -39, 86, 86); c.restore(); }
    else for (const q of [-1, 1]) { shape(c, E(q * 17, -10, 12, 9), '#fff', 3, BL); fill(c, E(q * 17 + 2, y ? -14 : -6, 4), BL); brush(c, [[q * 30, -26], [q * 8, y ? -30 : -20]], 5, BL); } if (!o.friend) { brush(c, [[-4, -4], [-9, 12], [4, 13]], 4, BL); y ? shape(c, E(2, 32, 15, 12), RD, 3, BL) : brush(c, [[-14, 28], [14, 26]], 4, BL); }
  });
  at(c, 180 + hot, 400, hot * .012, 1, () => {
    const b = [[-112, 66], [-116, 0], [-104, -52], [-70, -72], [70, -72], [106, -52], [116, 0], [112, 66]]; b.sharp = false;
    fill(c, b.map(([p, q]) => [p + 6, q + 4]), '#9fc4e8'); clip(c, b, () => { dots(c, -120, -80, 240, 150, 8, BL, (x, y) => clamp(Math.abs(x + 40) / 170 - .1, 0, .8)); fill(c, [[-84, -56], [-52, -60], [-66, 30], [-92, 40]], '#fff'); });
    brush(c, b, 7, BL, { close: true }); fill(c, P([[-78, -78], [80, -76], [74, -60], [-74, -62]]), BL); for (let i = 0; i < 6; i++) brush(c, [[-20 + i * 16, 20], [-22 + i * 16, 52]], 4, BL);
    shape(c, R(104, -20 + (t < o.pop ? 36 : 0), 34, 18), RD, 4, BL); fill(c, R(-92, 62, 34, 14), BL); fill(c, R(60, 62, 34, 14), BL); shape(c, E(-40, 34, 14), '#f7c81e', 4, BL); brush(c, [[-40, 34], [-40 + Math.sin(t * 2) * 10, 34 - Math.cos(t * 2) * 10]], 3, BL);
  });
  if (hot) for (const s of [-1, 1]) for (const q of [0, 1, 2]) brush(c, [[180 + s * (130 + q * 4), 345 + q * 26], [180 + s * 160, 330 + q * 30]], 5, RD);
  if (o.ok || (o.ok === false && o.got !== null)) at(c, o.ok ? 180 : 230, 330 - (o.ok ? y : 170), o.ok ? 0 : .7, 1, () => { // 横から出る手
    const hd = [[330, -26], [96, -22], [70, -48], [30, -44], [28, -30], [58, -26], [22, -14], [22, 0], [56, -2], [22, 10], [26, 24], [58, 18], [34, 32], [42, 44], [100, 34], [330, 40]]; hd.sharp = false; fill(c, hd.map(([p, q]) => [p + 4, q + 3]), '#f3b08a'); brush(c, hd, 6, BL); for (let i = 0; i < 9; i++) brush(c, [[120 + i * 13, -6 + hash(i) * 26], [128 + i * 13, -14 + hash(i) * 26]], 2.5, BL); });
  at(c, 58, 130, -.18, 1, () => { const s = E(0, 0, 50, 50, 0, 24).map(([a, b], i) => i % 2 ? [a, b] : [a * .78, b * .78]); s.sharp = true; fill(c, s, RD); text(c, '特価', 0, -8, 26, '#fff', { font: 'Reggae One' }); text(c, '98円', 0, 17, 19, '#ffe14a', { font: 'Reggae One' }); });
}

/* 2 鼻毛：鼻だけのどアップ。脂っこいマーカー画 */
function nuke(c, o, t) {
  flat(c, 0, 0, W, H, '#f0a878'); const f = o.f, j = f > .1 && o.ok === null ? Math.sin(t * 80) * f * 5 : 0, S = '#d9764e', D = '#7b2f22';
  scribble(c, R(0, 0, W, H), '#f6b98c', { gap: 26, w: 13, rot: 1.1 }); for (let i = 0; i < 46; i++) fill(c, E(hash(i) * W, hash(i + 50) * 330, 1.8 + hash(i + 9) * 1.8), S);
  at(c, 168 + j, 300, 0, [1 + f * .05, 1 + f * .1], () => {
    const n = [[-46, -260], [-50, -120], [-70, -60], [-128, -42], [-146, 8], [-122, 42], [-74, 34], [-40, 52], [0, 58], [40, 52], [74, 34], [122, 42], [146, 8], [128, -42], [70, -60], [50, -120], [46, -260]];
    fill(c, n, '#ef8f62'); scribble(c, E(20, -80, 80, 130), '#e87f54', { gap: 14, w: 7, rot: .5 }); fill(c, E(-24, -46, 26, 40, .3), '#ffd0ac'); fill(c, E(-32, -60, 9, 13, .3), '#fff'); brush(c, n, 9, D);
    for (const q of [-1, 1]) { fill(c, E(q * 72, 14, 40, 23, q * .25), '#2a0d0b'); brush(c, E(q * 72, 14, 42, 25, q * .25, 12, Math.PI, TAU), 7, D); for (let i = 0; i < 4; i++) brush(c, [[q * 72 - 20 + i * 13, 16], [q * 72 - 22 + i * 14, 36 + hash(i + q) * 10]], 3, K); }
    fill(c, E(-112, -8, 7), '#d6342c'); fill(c, E(-113, -10, 2.5), '#fff6c9');
  });
  for (let i = 0; i < 60; i++) { const x = 20 + hash(i * 2) * 300, y = 384 + hash(i * 3) * 60; brush(c, [[x, y], [x + 3 - hash(i) * 6, y + 13]], 3, '#5d4238'); }
  brush(c, [[164, 366], [160, 400], [154, 424]], 6, S); brush(c, [[182, 366], [186, 400], [192, 424]], 6, S);
  if (o.pal && t > 1) { const y = 236 - 60 * Math.min(1, (t - 1) * 3); clip(c, R(0, 0, W, 214), () => o.pal(c, 88, y, .62)); }
  const mo = o.ok === null ? 6 + f * 34 : o.ok ? 14 : 46; fill(c, E(172, 482, 104, mo + 22), '#c3423f'); fill(c, E(172, 482, 82, mo), '#3c0a10'); if (mo > 12) { fill(c, R(120, 484 - mo, 48, 13), '#fff3cf'); fill(c, R(172, 484 - mo, 40, 12), '#e9d9a4'); } brush(c, E(172, 482, 104, mo + 22), 7, D, { close: true });
  const len = 46 + f * 215, hx = o.x;
  if (o.ok) { brush(c, [[280, 500], [262, 470], [284, 440], [258, 410], [272, 380]], 7, K); shape(c, E(280, 504, 6, 9), '#fff', 2, K); tweezer(c, 270, 380); }
  else if (o.ok === false) { brush(c, [[236, 314], [240, 330]], 6, K); brush(c, [[300, 540], [288, 510], [300, 480]], 6, K); for (let i = 0; i < 5; i++) fill(c, E(60 + i * 60, 60 + hash(i) * 60 + (t % .5) * 60, 9, 16), '#8fd0f0'); }
  else { const x = 236 + (hx - 180); brush(c, [[236, 312], [234 + Math.sin(t * 7) * (f ? 0 : 6), 312 + len * .4], [x, 312 + len]], 7 - f * 2.5, K, { taper: .3 }); if (o.d) tweezer(c, x, 312 + len); }
  // 目盛りは肌に直接書いたマジック
  const g = v => 446 - v * 330; brush(c, [[338, 110], [336, 450]], 6, K); clip(c, R(316, g(o.z + o.w), 40, o.w * 330), () => flat(c, 0, 0, W, H, '#2fb34a')); clip(c, R(320, 104, 34, g(o.z + o.w + .06) - 104), () => scribble(c, R(316, 100, 44, 200), '#e02424', { gap: 9, w: 5 })); brush(c, [[338, 110], [336, 450]], 4, K);
  const m = g(Math.min(1, f)); fill(c, P([[322, m], [294, m - 15], [298, m + 14]]), K);
  function tweezer(c, x, y) { fill(c, P([[x - 5, y - 6], [x + 5, y - 6], [x + 34, y + 130], [x - 34, y + 130]]), '#9aa7b3'); fill(c, P([[x, y + 14], [x + 20, y + 130], [x - 20, y + 130]]), '#f0a878'); brush(c, [[x - 5, y - 6], [x - 34, y + 130]], 5, K); brush(c, [[x + 5, y - 6], [x + 34, y + 130]], 5, K); }
}

/* 3 タライ：電池で動く液晶ゲーム機 */
function yokero(c, o, t) {
  flat(c, 0, 0, W, H, '#b9c4a4'); const D = '#20241f', G = 'rgba(32,36,31,.07)';
  flat(c, 0, 0, W, 88, '#a72b2b'); flat(c, 0, 512, W, 48, '#a72b2b'); c.strokeStyle = '#e9c65a'; c.lineWidth = 3; c.strokeRect(7, 80, 346, 440);
  const tub = (x, y, col, tilt = 0) => at(c, x, y, tilt, 1, () => { c.fillStyle = col; c.beginPath(); c.moveTo(-44, -16); c.lineTo(44, -16); c.lineTo(34, 18); c.lineTo(-34, 18); c.fill(); c.fillRect(-48, -23, 96, 5); if (col === D) { c.fillStyle = '#b9c4a4'; c.fillRect(-32, -6, 64, 3); c.fillRect(-28, 5, 56, 3); } });
  const man = (x, y, col, p, dead) => at(c, x, y, 0, 1, () => { c.fillStyle = c.strokeStyle = col; c.lineWidth = 8; c.lineCap = 'butt'; c.beginPath(); c.arc(0, -30, 20, 0, TAU); c.fill(); c.fillRect(-24, -52, 48, 7); c.fillRect(-14, -7, 28, 36); c.beginPath(); const s = p ? 1 : -1; if (dead) { c.moveTo(-14, 0); c.lineTo(-34, 22); c.moveTo(14, 0); c.lineTo(34, 22); } else { c.moveTo(-14, 0); c.lineTo(-32, -14 * s); c.moveTo(14, 0); c.lineTo(32, 14 * s); } c.moveTo(-8, 28); c.lineTo(-10 - 12 * p, 56); c.moveTo(8, 28); c.lineTo(10 + 12 * !p, 56); c.stroke(); if (col === D) { c.fillStyle = '#b9c4a4'; if (dead) { c.fillRect(-12, -34, 9, 4); c.fillRect(4, -34, 9, 4); c.fillRect(-5, -20, 11, 6); } else { c.fillRect(-10, -36, 5, 8); c.fillRect(5, -36, 5, 8); } } });
  for (let i = 0; i < 4; i++) { for (let j = 0; j < 4; j++) tub(52 + i * 86, 130 + j * 82, G); man(52 + i * 86, 444, G, i % 2); }
  c.fillStyle = D; for (let i = 0; i < 26; i++) c.fillRect(14 + i * 13, 505, 9, 4);
  for (const x of [62, 298]) { c.fillRect(x - 16, 96, 32, 9); c.fillRect(x - 10, 105, 20, 8); }
  man(o.x, 444, D, Math.floor(o.x / 26 + t * 3) % 2, o.ok === false);
  if (o.pal) o.pal(c, o.x, 408, .62, o.ok === false ? 'dead' : 'ok');
  for (const b of o.tubs) { if (t < b.t) continue; const y = b.hit ? 392 : o.y(b, t); if (y > 500) { if (y < 720) for (const s of [-1, 1]) { c.fillStyle = D; c.fillRect(b.x + s * 40, 484, 5, 14); c.fillRect(b.x + s * 54, 490, 5, 8); } continue; } tub(b.x, Math.round(y / 9) * 9, D, b.hit ? .15 : 0); if (b.hit) { c.fillStyle = D; for (const s of [-1, 0, 1]) c.fillRect(b.x + s * 40 - 3, 344 - (s ? 0 : 12), 6, 18); } }
  text(c, '00' + o.tubs.filter(b => t > b.t + 1.1 && !b.hit).length, 316, 138, 30, D, { font: 'DotGothic16' });
  c.fillStyle = lin(c, 0, 80, 360, 520, [0, 'rgba(255,255,255,.28)'], [.32, 'rgba(255,255,255,.1)'], [.33, 'rgba(255,255,255,0)']); c.fillRect(8, 82, 344, 436);
}

/* 4 ボタン：90年代の自作ホームページ風CG */
function osuna(c, o, t) {
  c.fillStyle = lin(c, 0, 0, 0, 300, [0, '#0a0a78'], [.6, '#c02fd0'], [1, '#ffb45c']); c.fillRect(0, 0, W, 300);
  for (let i = 0; i < 40; i++) flat(c, hash(i) * W, hash(i + 40) * 230, 2, 2, '#fff');
  for (let j = 0; j < 13; j++) { const y0 = 290 + 270 * (j / 13) ** 2, y1 = 290 + 270 * ((j + 1) / 13) ** 2; for (let i = -12; i < 12; i++) { const f = (y, k) => 180 + (k + (t * .5) % 2) * (12 + (y - 290) * .55); c.fillStyle = (i + j) & 1 ? '#fff' : '#00a7a0'; c.beginPath(); c.moveTo(f(y0, i), y0); c.lineTo(f(y0, i + 1), y0); c.lineTo(f(y1, i + 1), y1); c.lineTo(f(y1, i), y1); c.fill(); } }
  const p = o.ok !== null, x = o.bx, y = o.by; c.fillStyle = 'rgba(0,0,40,.4)'; c.beginPath(); c.ellipse(x + 20, y + 118, 118, 28, 0, 0, TAU); c.fill();
  c.fillStyle = lin(c, x - 100, 0, x + 100, 0, [0, '#555'], [.2, '#fff'], [.45, '#999'], [.8, '#eee'], [1, '#444']); c.beginPath(); c.ellipse(x, y + 98, 104, 34, 0, 0, Math.PI); c.ellipse(x, y + 28, 104, 38, 0, Math.PI, 0, true); c.fill(); c.beginPath(); c.ellipse(x, y + 28, 104, 38, 0, 0, TAU); c.fillStyle = '#8a8a96'; c.fill();
  const q = p ? 26 : 0; c.beginPath(); c.ellipse(x, y + 26, 80, 27, 0, 0, Math.PI); c.ellipse(x, y - 14 + q, 80, 62, 0, Math.PI, 0); c.fillStyle = grad(c, x, y - 10 + q, 88, '#ffc3b8', '#8d0000', -.35, -.45); c.fill(); c.beginPath(); c.ellipse(x - 28, y - 46 + q, 24, 11, -.4, 0, TAU); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill();
  const m = o.press ? ['これは押して', 'ホントに押して'] : ['押すな', '押すと爆発', '見てるぞ', 'ダメだってば', '押したいでしょ']; const s = m[(o.s + Math.floor(t / 1.2)) % m.length];
  if (!p) { at(c, 180, 156, Math.sin(t * 4) * .07, [1, 1 + Math.sin(t * 7) * .12], () => { for (let i = 9; i > 0; i--) text(c, s, i, i, 44, i > 1 ? '#3a0a6e' : '#fff', { font: 'Reggae One' }); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '44px "Reggae One",sans-serif'; c.fillStyle = lin(c, 0, -22, 0, 22, [0, '#ff2020'], [.3, '#ffe600'], [.55, '#18e048'], [.8, '#20a8ff'], [1, '#d040ff']); c.fillText(s, 0, 0); }); }
  else if (o.ok) text(c, 'えらい！', 180, 160, 60, '#ffe600', { font: 'Reggae One', outline: '#0a0a78' });
  else { const k = clamp((t - (o.at ??= t)) * 4, 0, 1); for (const [r, q] of [[260, '#ff2a00'], [190, '#ff9900'], [110, '#fff36b']]) { const b = E(180, 300, r * k, r * k, 0, 26).map(([a, d], i) => i % 2 ? [a, d] : [180 + (a - 180) * .68, 300 + (d - 300) * .68]); b.sharp = true; fill(c, b, q, 5); } text(c, 'ドカーン', 180, 300, 64, '#fff', { font: 'Reggae One', outline: '#7a0000' }); if (o.pal && k === 1) o.pal(c, 180, 440, 1.3, 'miss'); }
  flat(c, 0, 84, W, 17, '#ffff00'); c.save(); c.beginPath(); c.rect(0, 84, W, 17); c.clip(); text(c, '☆ようこそ！ あなたは 0004649 人目の お客様です☆ キリ番ゲットおめでとう☆', 620 - (t * 90) % 800, 93, 13, '#d00000', { font: 'DotGothic16' }); c.restore();
}

/* 5 窓：クレヨンのお絵かき */
function fuke(c, o, t) {
  flat(c, 0, 0, W, H, '#f8f4ea'); scribble(c, R(0, 0, W, H), '#8a5a34', { gap: 15, w: 12, rot: 0 }); scribble(c, R(0, 0, W, H), '#a36c3f', { gap: 34, w: 9, rot: 1.57 });
  const { X, Y, S, g } = o; c.save(); c.beginPath(); c.rect(X, Y, 280, 336); c.clip(); flat(c, X, Y, 280, 336, '#23315e'); scribble(c, R(X, Y, 280, 336), '#2f4384', { gap: 16, w: 10 }); for (let i = 0; i < 22; i++) fill(c, E(X + hash(i) * 280, Y + (hash(i + 5) * 336 + t * 60) % 336, 4), '#fff');
  const y = 330 + Math.sin(t * 6) * 7;
  if (o.friend) { scribble(c, R(70, 440, 220, 60), '#d9483b', { gap: 8, w: 7 }); c.save(); c.beginPath(); c.ellipse(180, y, 100, 122, 0, 0, TAU); c.clip(); c.drawImage(o.friend, 180 - 128, y - 128, 256, 256); c.restore(); brush(c, E(180, y, 100, 122), 9, '#fff', { close: true }); for (const q of [70, 290]) shape(c, E(q, y + 66, 22, 30), '#f7c39b', 5, '#6b3320'); }
  else if (o.kind === 0) { // 窓に張りついたサラリーマン
    scribble(c, R(70, 440, 220, 60), '#555', { gap: 8, w: 7 }); scribble(c, E(180, y, 92, 118), '#f3b184', { gap: 9, w: 9 }); brush(c, E(180, y, 92, 118), 7, '#6b3320', { close: true }); scribble(c, E(180, y - 96, 86, 34), '#222', { gap: 8, w: 8 }); shape(c, E(142, y - 22, 30, 24), '#fff', 6, '#222'); shape(c, E(220, y - 22, 30, 24), '#fff', 6, '#222'); brush(c, [[172, y - 22], [190, y - 22]], 6, '#222'); fill(c, E(142, y - 20, 6), '#222'); fill(c, E(220, y - 20, 6), '#222'); shape(c, E(180, y + 18, 26, 17), '#ee8e78', 5, '#6b3320'); shape(c, E(180, y + 62, 48, 20), '#e06a6a', 6, '#6b3320'); fill(c, R(150, y + 53, 60, 13), '#fff'); for (const q of [66, 294]) shape(c, E(q, y + 60, 22, 30), '#f7c39b', 5, '#6b3320'); }
  else if (o.kind === 1) { // 牛
    fill(c, E(180, y - 10, 82, 96), '#fff'); scribble(c, E(226, y - 60, 40, 44), '#222', { gap: 7, w: 7 }); for (const q of [-1, 1]) { scribble(c, E(180 + q * 104, y - 66, 34, 17, q * .3), '#c99', { gap: 6, w: 6 }); brush(c, [[180 + q * 50, y - 96], [180 + q * 68, y - 124], [180 + q * 52, y - 142]], 12, '#c9a350'); fill(c, E(180 + q * 40, y - 34, 11, 14), '#222'); fill(c, E(180 + q * 40 - 3, y - 39, 4), '#fff'); } scribble(c, E(180, y + 52, 86, 50), '#f29aa8', { gap: 8, w: 8 }); brush(c, E(180, y + 52, 86, 50), 6, '#8a3b48', { close: true }); for (const q of [-30, 30]) fill(c, E(180 + q, y + 40, 11, 15), '#8a3b48'); brush(c, [[130, y + 76], [180, y + 84], [234, y + 72]], 5, '#8a3b48'); brush(c, E(180, y - 10, 82, 96, 0, 14, Math.PI, TAU), 6, '#222'); }
  else { // 知らないおばあちゃん
    scribble(c, E(180, y - 20, 112, 116), '#9a63c4', { gap: 9, w: 10 }); scribble(c, E(180, y + 14, 80, 92), '#f6c39d', { gap: 8, w: 8 }); for (const q of [-34, 34]) { brush(c, [[180 + q - 18, y], [180 + q, y - 12], [180 + q + 18, y]], 6, '#5a2c2c'); brush(c, [[180 + q - 14, y + 14], [180 + q + 14, y + 12]], 3, '#c98a6a'); } brush(c, [[176, y + 10], [168, y + 34], [186, y + 34]], 5, '#c07a58'); fill(c, E(180, y + 62, 34, 20, 0, 12, 0, Math.PI), '#7a1f2b'); fill(c, R(172, y + 62, 12, 11), '#fff'); for (const q of [-60, 60]) scribble(c, E(180 + q, y + 38, 18, 13), '#ee6a7c', { gap: 5, w: 4 }); scribble(c, R(80, 440, 200, 60), '#d9483b', { gap: 9, w: 9 }); }
  for (let i = 0; i < 120; i++) if (!g[i]) { const x = X + i % 10 * S, v = Y + (i / 10 | 0) * S; c.fillStyle = hash(i) > .5 ? '#d9e4ea' : '#cddbe3'; c.beginPath(); c.arc(x + 14, v + 14, 22, 0, TAU); c.fill(); }
  c.restore(); for (const r of [[26, 98, 308, 16], [26, 440, 308, 20], [26, 98, 18, 360], [316, 98, 18, 360]]) { const p = R(...r); flat(c, ...r, '#fff'); scribble(c, p, '#e9e3d2', { gap: 8, w: 4 }); brush(c, p, 5, '#6b4a2c', { close: true }); }
  if (o.last) at(c, o.last[0], o.last[1], .2, 1, () => { fill(c, [[-46, -24], [0, -34], [44, -22], [50, 18], [6, 30], [-48, 22]], '#f4d03a'); scribble(c, E(0, 0, 46, 28), '#e0b51e', { gap: 9, w: 5 }); for (let i = 0; i < 4; i++) shape(c, E(-26 + i * 17, -4, 9, 18), '#f3b184', 4, '#6b3320'); });
  grain(c, W, H, '#fff', .06, 1.6);
}

/* 6 ハト：筆の置き絵。輪郭線なし */
export function pigeon(c, x, y, s, flip, i = 0) {
  at(c, x, y, 0, [flip ? -s : s, s], () => { const b = ['#77808f', '#8c93a0', '#666d7c', '#9a9088'][i % 4]; brush(c, [[-3, 14], [-6, 32], [2, 33]], 4, '#e2604a'); brush(c, [[9, 14], [9, 32], [17, 33]], 4, '#e2604a'); fill(c, [[-44, 4], [-24, -12], [10, -14], [24, 2], [16, 20], [-12, 20], [-46, 14]], b); fill(c, [[-46, 6], [-20, -6], [2, 2], [-14, 14], [-40, 13]], '#50576a'); brush(c, [[-24, 8], [-10, -4]], 4, '#2f3442'); fill(c, [[8, 4], [12, -24], [24, -30], [30, -18], [24, 6]], '#3f7f6d'); fill(c, [[10, 2], [14, -8], [26, -6], [23, 8]], '#8a5b9a'); fill(c, E(24, -26, 10, 9), b); fill(c, P([[32, -29], [44, -23], [32, -21]]), '#3a3536'); fill(c, E(26, -28, 3.4), '#f58a1f'); fill(c, E(26, -28, 1.5), '#111'); });
}
function hen(c, x, y, s, flip) {
  at(c, x, y, 0, [flip ? -s : s, s], () => { brush(c, [[-3, 14], [-6, 32], [2, 33]], 4, '#e5a020'); brush(c, [[9, 14], [9, 32], [17, 33]], 4, '#e5a020'); fill(c, [[-46, -26], [-30, -10], [8, -12], [24, 2], [16, 22], [-14, 22], [-36, 8]], '#f7f3ea'); fill(c, [[-22, 0], [2, 0], [-6, 14], [-20, 12]], '#ddd3c0'); fill(c, [[8, 4], [12, -24], [24, -30], [31, -18], [24, 8]], '#fffdf6'); fill(c, [[12, -28], [12, -40], [18, -35], [23, -44], [27, -35], [34, -38], [31, -26]], '#d8231d'); fill(c, P([[31, -26], [43, -20], [31, -17]]), '#eaa81c'); fill(c, E(29, -10, 5, 9), '#d8231d'); fill(c, E(24, -24, 2.6), '#111'); });
}
function sagase(c, o, t) {
  flat(c, 0, 0, W, H, '#c9b79a'); for (let j = 0; j < 9; j++) for (let i = -1; i < 5; i++) fill(c, R(i * 88 + (j % 2) * 44 + 3, 84 + j * 56, 82, 50), hash(i * 7 + j) > .5 ? '#c0ab8b' : '#d1c0a4', .5);
  for (let i = 0; i < 70; i++) fill(c, E(hash(i) * W, 90 + hash(i + 70) * 460, 2.5, 1.8), '#fff3c4');
  o.b.forEach((q, i) => { const pk = Math.sin(t * 4 + q.p) > .55 ? 5 : 0; fill(c, E(q.x, q.y + 32 * o.sc, 30, 6), 'rgba(70,50,30,.25)'); (i === o.hit ? hen : pigeon)(c, q.x, q.y + pk, o.sc, q.f, i); if (o.pal && i === (o.hit + 5) % o.b.length) o.pal(c, q.x + (q.f ? -22 : 22) * o.sc, q.y + pk - 24 * o.sc, .34); if (o.bad.has(i)) { text(c, 'ポ？', q.x + 4, q.y - 48, 26, '#fff', { outline: '#333' }); } });
  if (o.ok !== null) { const q = o.b[o.hit]; brush(c, E(q.x, q.y, 46, 44, 0, 14, -.4, TAU + .1), 9, '#e8252f'); }
  grain(c, W, H, '#6b5136', .02, 1.3);
}

/* 7 社長：16ビット風ドット絵 */
const P7 = hex('120e24 2b2152 4a3c8c 7b6bc4 e8c39a c98e62 8a5136 5a2f22 f4f0e0 b8b6c8 d23b3b 8e1f34 f2b62c ffffff 3f8f5a 6fc2e8');
function renda(c, o, t) {
  const up = o.ok, k = Math.max(0, 1 - (t - o.last) * 8);
  pixels(c, W, H, 4, P7, g => {
    const f = (x, y, w, h, q) => flat(g, x, y, w, h, q), el = (x, y, a, b, q, r = 0) => { g.fillStyle = q; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
    f(0, 0, W, H, '#2b2152'); for (let i = 0; i < 9; i++) f(i * 44, 0, 4, 400, '#4a3c8c'); f(0, 396, W, 164, '#5a2f22'); for (let i = 0; i < 6; i++) f(0, 404 + i * 28, W, 4, '#8a5136');
    f(28, 96, 96, 80, '#8a5136'); f(36, 104, 80, 64, up ? '#6fc2e8' : '#120e24'); if (up) el(76, 140, 20, 20, '#f2b62c'); else el(92, 124, 10, 10, '#f4f0e0'); f(74, 104, 4, 64, '#8a5136');
    f(292, 112, 40, 56, '#f2b62c'); f(298, 118, 28, 44, '#f4f0e0'); f(306, 126, 12, 12, '#c98e62'); f(302, 140, 20, 18, '#120e24');
    f(12, 244, 336, 40, '#8a5136'); f(12, 244, 336, 8, '#c98e62'); f(20, 280, 320, 150, '#5a2f22'); f(60, 280, 240, 90, '#f4f0e0'); f(60, 352, 240, 12, '#b8b6c8');
    const x = 180 + (k ? (Math.floor(t * 40) % 2 ? 8 : -8) : 0), y = up ? 236 : 312 + (Math.floor(t * 2) % 2 ? 4 : 0);
    el(x, y, 68, 60, '#c98e62'); el(x, y - 4, 64, 56, '#e8c39a'); el(x - 66, y, 10, 16, '#c98e62'); el(x + 66, y, 10, 16, '#c98e62'); f(x - 20, y - 48, 28, 6, '#ffffff'); f(x - 66, y - 16, 12, 28, '#b8b6c8'); f(x + 54, y - 16, 12, 28, '#b8b6c8');
    f(x - 44, y - 22, 32, 8, '#5a2f22'); f(x + 12, y - 22, 32, 8, '#5a2f22');
    if (up) { for (const q of [-28, 28]) { el(x + q, y - 2, 16, 14, '#ffffff'); f(x + q - 4, y - 4, 8, 8, '#120e24'); } f(x - 20, y + 32, 40, 20, '#8e1f34'); f(x - 20, y + 32, 40, 5, '#ffffff'); } else { f(x - 42, y, 28, 4, '#5a2f22'); f(x + 14, y, 28, 4, '#5a2f22'); if (!k) el(x + 24, y + 34, 10 + 10 * Math.abs(Math.sin(t * 2.5)), 10 + 10 * Math.abs(Math.sin(t * 2.5)), '#6fc2e8'); }
    el(x, y + 12, 13, 11, '#c98e62'); f(x - 28, y + 24, 56, 9, '#120e24');
    f(20, 372, 320, 150, '#d23b3b'); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const q = 52 + i * 64, z = 412 + j * 60; f(q - 12, z - 12, 24, 24, '#f2b62c'); f(q - 6, z - 6, 12, 12, '#8e1f34'); } f(20, 372, 320, 20, '#f4f0e0'); f(20, 388, 320, 4, '#b8b6c8');
    if (k) { const q = up ? 236 : 312; f(196, q - 120, 60, 40, '#e8c39a'); f(256, q - 116, 110, 30, '#ffffff'); for (let i = 0; i < 4; i++) f(184, q - 118 + i * 11, 16, 8, '#e8c39a'); for (const [a, b] of [[100, -90], [82, -60], [250, -50], [120, -110]]) f(a, q + b, 12, 12, '#f2b62c'); }
    f(36, 56, 288, 24, '#120e24'); f(40, 60, 280 * Math.min(1, o.n / o.need), 16, up ? '#3f8f5a' : '#f2b62c');
  });
  if (o.pal) { clip(c, R(36, 104, 80, 64), () => o.pal(c, 76 + Math.sin(t * 3) * 14, 150 - 8 * Math.abs(Math.sin(t * 5)), .6, up ? 'win' : 'ok')); flat(c, 74, 104, 4, 64, '#8a5136'); }
  if (!up) for (let i = 0; i < 3; i++) text(c, 'Z', 262 + i * 24, 262 - i * 34 - (Math.floor(t * 3) % 2) * 6, 22 + i * 8, '#fff', { font: 'DotGothic16' }); else text(c, '会議があった！', 180, 150, 34, '#fff', { font: 'DotGothic16', outline: '#120e24' });
}

/* 8 大根：墨絵 */
function kire(c, o, t) {
  flat(c, 0, 0, W, H, '#f3efe4'); const I = '#15151a'; fill(c, E(250, 200, 88), '#d9311f', 2); if (o.pal) o.pal(c, 250, 204, 1.25, o.ok ? 'win' : 'ok');
  for (const [y, a] of [[430, .16], [462, .28], [500, .5]]) { c.globalAlpha = a; fill(c, [[-20, 580], [-20, y + 20], [50, y - 14], [110, y + 12], [190, y - 34], [260, y + 6], [320, y - 20], [390, y + 14], [390, 580]], '#3b4252', 2); } c.globalAlpha = 1;
  brush(c, [[-10, 130], [40, 118], [90, 128], [120, 110]], 7, I); for (const [x, y] of [[36, 118], [66, 124], [98, 122]]) for (const q of [-1, 0, 1]) brush(c, [[x, y], [x + q * 13, y + 30]], 6, I);
  for (const q of o.items) {
    if (t < q.t || (!q.cut && t > q.t + o.fly)) continue; const [x, y] = o.pos(q, q.cut || t);
    if (q.cat) { at(c, x, y, Math.sin(t * 7) * .35, 1, () => { fill(c, [[-24, 0], [-12, -14], [14, -14], [26, 6], [24, 46], [-22, 48]], I, 2); fill(c, [[-32, -8], [-30, -50], [-12, -34], [12, -34], [30, -50], [32, -8], [0, 14]], I, 1.5); brush(c, [[20, 40], [50, 34], [48, 4]], 10, I); for (const z of [-13, 13]) { fill(c, E(z, -16, 8, q.cut ? 3 : 9), '#f3efe4'); if (!q.cut) fill(c, E(z, -16, 2.5, 8), I); } for (const z of [-1, 1]) for (const u of [0, 7]) brush(c, [[z * 14, -2 + u], [z * 46, -8 + u * 2]], 2.5, I); }); if (q.cut) text(c, 'ギニャア', 176, 330, 62, '#d9311f', { font: 'Yuji Boku', rot: -.1 }); continue; }
    const s = q.cut ? t - q.cut : 0; if (s > .9) continue;
    for (const k of q.cut ? [-1, 1] : [0]) at(c, x + k * s * 150, y + s * s * 520, (t - s) * 2.4 + k * s * 5, 1, () => {
      c.save(); if (k) { c.beginPath(); if (k < 0) { c.moveTo(-80, -130); c.lineTo(80, -130); c.lineTo(80, -14); c.lineTo(-80, 18); } else { c.moveTo(-80, 18); c.lineTo(80, -14); c.lineTo(80, 130); c.lineTo(-80, 130); } c.clip(); }
      for (const [a, b, w] of [[-26, -92, 8], [-10, -106, 10], [8, -104, 10], [26, -90, 8]]) { brush(c, [[a * .3, -44], [a * .8, -72], [a, b]], w, '#2f4a35', { a: 2 }); brush(c, [[a * .7, -68], [a * 1.5, -78]], 5, '#2f4a35'); }
      const p = [[-27, -40], [-4, -48], [26, -40], [30, -4], [18, 38], [3, 76], [-3, 78], [-20, 36], [-31, -4]]; fill(c, p, '#fffef9'); c.globalAlpha = .14; fill(c, [[8, -42], [27, -38], [30, -2], [16, 40], [3, 72]], I); c.globalAlpha = 1; brush(c, p, 7, I, { close: true, a: 1.6 }); brush(c, [[-20, -12], [-6, -14]], 3, I); brush(c, [[6, 10], [18, 8]], 3, I); brush(c, [[-12, 32], [0, 31]], 3, I); c.restore();
      if (k) brush(c, [[-30, 9], [30, -5]], 6, '#d9311f');
    });
  }
  if (o.trail.length > 2) brush(c, o.trail, 24, I, { a: 0, taper: 1 }); at(c, 318, 470, 0, 1, () => { fill(c, R(-17, -17, 34, 34), '#d9311f', 1); text(c, '斬', 0, 1, 25, '#f3efe4', { font: 'Yuji Boku' }); }); grain(c, W, H, '#b9ad92', .025, 1.2);
}

/* 9 寿司：粘土のコマ撮り */
function tsume(c, o, t) {
  c.fillStyle = grad(c, 180, 240, 380, '#6fb7a5', '#1d5e5b'); c.fillRect(0, 0, W, H);
  const clay = (x, y, a, b, hi, lo, rot = 0) => { fill(c, E(x, y, a, b, rot), grad(c, x, y, Math.max(a, b), hi, lo), 1.6); };
  c.fillStyle = lin(c, 0, 496, 0, 560, [0, '#c98f55'], [1, '#6d4122']); c.fillRect(0, 498, W, 62); for (let i = 0; i < 5; i++) { c.globalAlpha = .3; brush(c, [[0, 508 + i * 11], [120, 505 + i * 11], [250, 511 + i * 11], [360, 507 + i * 11]], 3, '#5a3319', { a: .3 }); c.globalAlpha = 1; }
  const kinds = [['#ff9d6f', '#d9471d'], ['#fbe9e2', '#d99c96'], ['#ffd86a', '#d99a14']];
  const sushi = (x, y, k, rot = 0) => at(c, x, y, rot, 1, () => { fill(c, E(0, 22, 48, 8), 'rgba(20,20,20,.28)'); for (let i = 0; i < 17; i++) clay(-37 + (i % 9) * 9.3, 2 + (i > 8 ? 9 : 0) + hash(i) * 5, 8.5, 6.5, '#fffef8', '#cfc6ad', hash(i) * 2); const [a, b] = kinds[k % 3], p = [[-54, 0], [-50, -20], [-20, -30], [22, -29], [52, -18], [56, 2], [24, -4], [-24, -4]]; fill(c, p, lin(c, 0, -30, 0, 4, [0, a], [1, b])); for (let i = 0; i < 4; i++) { c.globalAlpha = .45; brush(c, [[-34 + i * 21, -6], [-24 + i * 21, -25]], 4, k % 3 === 1 ? '#e2574f' : '#fff0dd'); c.globalAlpha = 1; } c.globalAlpha = .5; fill(c, E(-22, -23, 13, 3, -.2), '#fff'); c.globalAlpha = 1; if (k % 3 === 2) fill(c, R(-10, -30, 18, 40), '#1d2b22'); });
  fill(c, E(180, 498, 112, 13), 'rgba(0,0,0,.3)'); clay(180, 489, 104, 15, '#ffe9b0', '#a87d2c'); fill(c, E(180, 485, 84, 8), '#8a6218');
  o.stack.forEach((x, i) => sushi(x, o.base - i * o.th, i)); for (const q of o.lost) { const s = t - q.t; if (s < 1) sushi(q.x + q.s * s * 130, q.y + s * s * 700, o.stack.length, q.s * s * 6); }
  if (o.drop) sushi(o.drop.x, o.drop.y, o.stack.length);
  if (!o.ok) { const x = o.X(t); if (!o.drop) sushi(x, 168, o.stack.length); at(c, x, 134, 0, 1, () => { fill(c, P([[-22, -150], [22, -150], [30, -26], [-30, -26]]), lin(c, -30, 0, 30, 0, [0, '#fff'], [1, '#b7c2c9'])); clay(0, -10, 44, 25, '#f7c095', '#bb6b43'); for (let i = 0; i < 4; i++) clay(-36 + i * 24, o.drop ? 2 : 14, 11, o.drop ? 14 : 22, '#f9c9a0', '#c0714a', (i - 1.5) * -.12); }); }
  else { if (o.pal) o.pal(c, 180, o.base - 3 * o.th + 2, .72, 'win'); text(c, 'へい、おまち', 180, 210, 48, '#fff', { font: 'Yuji Boku', outline: '#7d1f12', ow: 9 }); }
  if (o.wait > 0 && o.lost.length && t - o.lost.at(-1).t < .5) text(c, 'ぼとっ', 180, 330, 40, '#fff', { outline: '#1d5e5b' });
}

/* 10 早弁：授業中のノートの落書き */
function kakuse(c, o, t) {
  flat(c, 0, 0, W, H, '#fdfdf8'); for (let i = 0; i < 17; i++) flat(c, 0, 92 + i * 29, W, 1.5, '#a9cfe6'); flat(c, 34, 0, 2, H, '#f0a0a8'); for (const y of [130, 300, 470]) { c.beginPath(); c.arc(15, y, 8, 0, TAU); c.fillStyle = '#c4c0b6'; c.fill(); }
  const B = '#22409e', RP = '#e0242c', s = o.ok === false ? 2 : o.ok ? 0 : o.st(t), eat = o.hold && o.ok === null; const b = (p, w = 3, col = B, q) => brush(c, p, w, col, { a: 1, taper: .5, ...q });
  b(R(52, 104, 286, 146), 3.5, B, { close: true }); scribble(c, R(54, 106, 282, 142), '#3c5fc4', { gap: 6, w: 1.6, rot: -.8, alpha: .55 }); fill(c, R(66, 118, 122, 40), '#fdfdf8'); text(c, '3 × 7 ＝ 20', 128, 139, 20, B);
  at(c, 262, 214, 0, 1, () => {
    fill(c, P([[-34, 10], [34, 10], [48, 128], [-48, 128]]), '#fdfdf8'); b(P([[-34, 10], [34, 10], [48, 128], [-48, 128]]), 3.5, B, { close: true }); scribble(c, P([[-34, 10], [34, 10], [48, 128], [-48, 128]]), B, { gap: 11, w: 1.6, rot: .5 }); fill(c, E(0, -26, 44, 46), '#fdfdf8'); b(E(0, -26, 44, 46), 3.5, B, { close: true });
    if (s === 2 && o.pal) { o.pal(c, 0, -30, 1.05); b([[-30, -92], [-6, -80]], 7, RP); b([[30, -92], [6, -80]], 7, RP); }
    else if (s === 2) { const q = [[-48, -40], [-56, -78], [-30, -62], [-18, -90], [0, -66], [20, -90], [30, -62], [56, -76], [48, -40]]; q.sharp = true; b(q, 5, RP); for (const z of [-17, 17]) { b(E(z, -26, 13, 15), 3, B, { close: true }); fill(c, E(z, -24, 5), RP); } b([[-34, -52], [-6, -38]], 6); b([[34, -52], [6, -38]], 6); const m = [[-24, 0], [-12, -9], [0, 0], [12, -9], [24, 0], [12, 10], [0, 2], [-12, 10]]; m.sharp = true; b(m, 3.5, B, { close: true }); }
    else { scribble(c, E(0, -34, 42, 40), B, { gap: 4, w: 3, rot: .3 }); b([[-30, 30], [-66, -10 + Math.sin(t * 14) * 8]], 6); fill(c, R(-74, -20 + Math.sin(t * 14) * 8, 14, 7), '#fff'); b(R(-74, -20 + Math.sin(t * 14) * 8, 14, 7), 2, B, { close: true }); }
    if (s === 1) { for (let i = 0; i < 2; i++) at(c, -8 + i * 24, -106, .15, 1, () => { brush(c, [[0, -30], [-2, 0]], 13, RP, { taper: .9 }); fill(c, E(-2, 14, 7), RP); }); }
  });
  at(c, 142, 400 + (eat ? Math.sin(t * 34) * 5 : 0), 0, 1, () => { const hd = E(0, 0, 56, 50); fill(c, hd, '#fdfdf8'); b(hd, 4, B, { close: true }); scribble(c, [[-56, -8], [-44, -44], [0, -56], [46, -44], [57, -8], [30, -22], [8, -10], [-14, -24], [-34, -8]], '#111', { gap: 4, w: 3.5 }); if (o.ok === false) { for (const z of [-18, 18]) { b([[z - 8, -4], [z + 8, 10]], 4); b([[z + 8, -4], [z - 8, 10]], 4); } b(E(0, 28, 12, 10), 4, B, { close: true }); } else if (eat) { for (const z of [-18, 18]) b([[z - 9, 6], [z, -4], [z + 9, 6]], 4); fill(c, E(-32, 22, 18, 14), '#fdfdf8'); b(E(-32, 22, 18, 14), 3, B); b(E(32, 22, 18, 14), 3, B); fill(c, E(0, 26, 9, 5 + 5 * Math.sin(t * 34)), RP); for (let i = 0; i < 4; i++) fill(c, E(-34 + hash(i + Math.floor(t * 9)) * 70, 34 + hash(i) * 18, 3), '#111'); } else { for (const z of [-18, 18]) { b(E(z, 4, 9, 8), 3, B, { close: true }); fill(c, E(z + 5, 4, 4), B); } b([[-8, 28], [8, 27]], 4); b([[52, -30], [56, -18]], 3); } });
  fill(c, R(36, 448, 300, 112), '#fdfdf8'); b([[36, 448], [338, 446]], 5); b([[52, 450], [54, 560]], 4); b([[322, 450], [320, 560]], 4);
  if (eat || o.ok === false) { const p = R(78, 462, 134, 66), k = Math.max(0, 1 - o.eat / o.need); fill(c, p, '#fdfdf8'); b(p, 4, RP, { close: true }); b([[166, 462], [167, 528]], 3, RP); for (let i = 0; i < 36 * k; i++) b(E(87 + (i % 9) * 9, 472 + (i / 9 | 0) * 14, 3, 4, 1, 6), 1.8, B, { close: true }); if (k > .4) fill(c, E(122, 494, 11), RP); if (k > .2) { scribble(c, E(188, 482, 14, 10), '#e9b020', { gap: 4, w: 4 }); } b(E(188, 510, 13, 7), 3, RP, { close: true }); }
  else at(c, 144, 496, -.04, 1, () => { fill(c, P([[-76, 34], [-62, -44], [64, -44], [78, 34]]), '#fdfdf8'); scribble(c, P([[-76, 34], [-62, -44], [64, -44], [78, 34]]), '#f2a7c0', { gap: 6, w: 4 }); b(P([[-76, 34], [-62, -44], [64, -44], [78, 34]]), 4, B, { close: true }); text(c, 'こくご', 0, -4, 30, B, { outline: '#fdfdf8' }); });
  for (let i = 0; i < 5; i++) { b(R(232 + i * 17, 470, 15, 18), 2, B, { close: true }); if (o.eat / o.need > (i + .5) / 5) scribble(c, R(232 + i * 17, 470, 15, 18), RP, { gap: 4, w: 3 }); }
  if (o.ok) text(c, '完食', 270, 380, 54, RP, { rot: -.15 }); if (o.ok === false) text(c, 'コラァ！', 128, 296, 56, RP, { rot: -.12 });
}

/* 11 靴下：4階調の携帯ゲーム機 */
const P11 = hex('0f380f 306230 8bac0f c4cf3a');
function irero(c, o, t) {
  const [A, B, C, D] = ['#0f380f', '#306230', '#8bac0f', '#c4cf3a'];
  pixels(c, W, H, 4, P11, g => {
    const f = (x, y, w, h, q) => flat(g, x, y, w, h, q), el = (x, y, a, b, q) => { g.fillStyle = q; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); };
    f(0, 0, W, H, D); for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) f(i * 48, 84 + j * 48, 48, 48, C); f(0, 308, W, 8, A); f(0, 316, W, 244, C); for (let i = 0; i < 9; i++) f((i * 61) % 340, 340 + (i * 47) % 200, 24, 4, B);
    f(20, 100, 60, 8, A); for (const x of [28, 48, 66]) { f(x, 108, 4, 8, A); } f(24, 116, 14, 30, D); f(24, 116, 4, 30, A); f(60, 116, 14, 24, B);
    const x = Math.round(o.mx(t) / 4) * 4 + (o.ok ? (Math.floor(t * 30) % 2) * 8 - 4 : 0); f(x - 80, 120, 160, 190, A); f(x - 72, 128, 144, 174, D); f(x - 72, 128, 144, 28, C); f(x - 60, 136, 40, 12, A); f(x + 28, 136, 12, 12, A); f(x + 48, 136, 12, 12, B); el(x, 226, 62, 62, A); el(x, 226, 54, 54, C); el(x, 226, 42, 42, A); f(x - 60, 298, 20, 14, A); f(x + 40, 298, 20, 14, A);
    if (o.ok) { const q = t * 14; el(x + Math.cos(q) * 22, 226 + Math.sin(q) * 22, 14, 10, D); el(x - Math.cos(q) * 22, 226 - Math.sin(q) * 22, 8, 8, B); } else { f(x - 26, 206, 8, 16, C); f(x - 26, 200, 16, 6, C); }
    const sock = (X, Y, r, s) => { g.save(); g.translate(X, Y); g.rotate(Math.round(r / .8) * .785); g.scale(s, s); const p = (x, y, w, h, q) => flat(g, x, y, w, h, q); p(-24, -52, 44, 64, A); p(-24, 4, 84, 44, A); p(-16, -44, 28, 56, D); p(-16, 12, 68, 28, D); p(-16, -44, 28, 8, B); p(-16, -28, 28, 8, B); p(40, 12, 12, 28, B); p(-16, 28, 14, 12, B); g.restore(); };
    for (const q of o.late) { const s = t - q.t; if (s < 1) sock(q.x, 230 + s * 180, s * 9, .6); }
    if (o.fly) { const s = clamp((t - o.fly.t) / o.T, 0, 1); sock(180 + o.fly.dx * s, 460 - 236 * s, s * 9, 1 - s * .45); }
    else if (!o.ok) { sock(176, 460, 0, 1.15); if (Math.floor(t * 5) % 2) { f(172, 364, 16, 16, A); f(156, 380, 48, 8, A); f(164, 372, 32, 8, A); } for (let i = 0; i < 3; i++) f(120 + (i * 13 + Math.floor(t * 8) * 11) % 130, 380 + i * 18, 6, 6, A); }
  });
  if (o.pal) { const x = Math.round(o.mx(t) / 4) * 4; o.pal(c, x + 44, 104 - 14 * Math.abs(Math.sin(t * 6)), .5, o.ok ? 'win' : 'ok'); }
  if (o.need > 1 && !o.ok) text(c, `あと${o.need - o.n}`, 308, 500, 32, A, { font: 'DotGothic16' }); c.globalAlpha = .1; c.fillStyle = A; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1); for (let x = 0; x < W; x += 4) c.fillRect(x, 0, 1, H); c.globalAlpha = 1;
}

/* 12 福笑い：お正月の紙おもちゃ */
const PARTS = [
  c => { for (const q of [-1, 1]) { const p = [[q * 14, 4], [q * 30, -8], [q * 56, -4], [q * 72, 8], [q * 52, 9], [q * 30, 10]]; cut(c, E(q * 42, 0, 38, 20)); fill(c, p, '#fff', .5); brush(c, p, 4, K, { close: true, a: .6 }); fill(c, E(q * 42, 2, 9), K, .4); cut(c, E(q * 40, -40, 26, 13)); fill(c, E(q * 40, -40, 21, 9), K, .5); } },
  c => { cut(c, E(0, 0, 32, 30)); brush(c, [[-4, -20], [-14, 8], [-20, 14], [-10, 20], [0, 16], [10, 20], [20, 14], [14, 6]], 5, '#b3614c', { a: .6 }); },
  c => { cut(c, E(0, 0, 40, 26)); fill(c, [[-28, -2], [-10, -14], [0, -8], [10, -14], [28, -2], [10, 14], [-10, 14]], '#d3202b', .5); brush(c, [[-28, -1], [0, 2], [28, -1]], 3, '#650d14', { a: .5 }); },
  c => { const p = [[-112, 40], [-118, -10], [-80, -54], [0, -72], [80, -54], [118, -10], [112, 40], [84, 4], [40, -14], [0, -26], [-40, -14], [-84, 4]]; cut(c, p.map(([x, y]) => [x * 1.05, y * 1.08])); fill(c, p, K, .6); fill(c, E(0, -66, 30, 22), K, .5); brush(c, [[-24, -52], [24, -52]], 8, '#d3202b'); },
];
function cut(c, p) { fill(c, p.map(([x, y]) => [x + 4, y + 6]), 'rgba(60,20,10,.28)', .3); fill(c, p, '#fff8ec', .3); }
function awasero(c, o, t) {
  flat(c, 0, 0, W, H, '#1f7a55'); for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) if ((i + j) % 2) flat(c, i * 36, j * 36, 36, 36, '#123f2f'); // 市松
  if (o.pal) o.pal(c, 250, 104 - 34 * clamp((t - .8) * 2, 0, 1), .8, o.ok ? 'win' : 'ok');
  at(c, 0, 0, 0, 1, () => { flat(c, 26, 112, 316, 408, 'rgba(0,0,0,.3)'); flat(c, 18, 102, 324, 408, '#f6e6c4'); c.strokeStyle = '#d3202b'; c.lineWidth = 5; c.strokeRect(28, 112, 304, 388); });
  text(c, '福', 58, 142, 38, '#d3202b', { font: 'Yuji Boku' }); text(c, '笑', 302, 142, 38, '#d3202b', { font: 'Yuji Boku' });
  const hd = [[180, 150], [104, 178], [72, 250], [66, 350], [98, 430], [180, 462], [262, 430], [294, 350], [288, 250], [256, 178]]; fill(c, hd, '#fffdf7'); for (const q of [-1, 1]) for (let i = 4; i > 0; i--) { c.globalAlpha = .16; fill(c, E(180 + q * 74, 360, 9 * i, 8 * i), '#ee4a55'); } c.globalAlpha = 1; brush(c, hd, 5, K, { close: true });
  if (o.P.length < 4) at(c, 180, 190, 0, 1, () => { c.save(); c.beginPath(); c.rect(-140, -100, 280, 150); c.clip(); const p = [[-112, 40], [-118, -10], [-80, -54], [0, -72], [80, -54], [118, -10], [112, 40], [84, 4], [40, -14], [0, -26], [-40, -14], [-84, 4]]; fill(c, p, K, .6); fill(c, E(0, -62, 30, 20), K, .5); c.restore(); });
  for (const p of o.P) if (!p.in) { c.setLineDash([4, 7]); c.strokeStyle = '#d99'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(p.hx, p.hy, 34, 18, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
  for (const p of [...o.P].reverse()) at(c, p.x, p.y, p.in || o.g?.p === p ? 0 : Math.sin(t * 3 + p.hy) * .1 + (p.hy % 3 - 1) * .3, o.g?.p === p ? 1.12 : 1, () => PARTS[p.k](c));
  grain(c, W, H, '#7a5a30', .008, 1.2);
}

const ART = { tomero, nuke, yokero, osuna, fuke, sagase, renda, kire, tsume, kakuse, irero, awasero };
export const draw = (id, c, o, t) => { boil(t); c.save(); ART[id](c, o, t); c.restore(); };
// お題の文字も絵に合わせる
export const LETTER = { tomero: ['Reggae One', '#e5342b', '#fff'], nuke: ['Potta One', '#fff', '#7b2f22'], yokero: ['DotGothic16', '#20241f', '#dfe8c8'], osuna: ['Reggae One', '#ffe600', '#0a0a78'], fuke: ['Hachi Maru Pop', '#e8442e', '#fff'], sagase: ['Potta One', '#fffdf6', '#3f7f6d'], renda: ['DotGothic16', '#f2b62c', '#120e24'], kire: ['Yuji Boku', '#15151a', '#f3efe4'], tsume: ['Potta One', '#fff', '#a3341a'], kakuse: ['Yusei Magic', '#e0242c', '#fdfdf8'], irero: ['DotGothic16', '#c4cf3a', '#0f380f'], awasero: ['Yuji Boku', '#d3202b', '#fffdf7'] };
