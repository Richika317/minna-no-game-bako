// 手描きの道具。線は1秒に8回だけ描き直して、ぶるぶるさせる。
let F = 0, N = 0;
export const boil = t => { F = Math.floor(t * 8) % 5; N = 0; };
export const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const hash = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const h = () => { const s = Math.sin(++N * 12.9898 + F * 78.233) * 43758.5453; return s - Math.floor(s) - .5; };

/* 形（点の列） */
export const E = (x, y, a, b = a, rot = 0, n = 14, from = 0, to = TAU) => {
  const full = to - from > 6.2, k = full ? n : n - 1, c = Math.cos(rot), s = Math.sin(rot);
  return Array.from({ length: n }, (_, i) => { const q = from + (to - from) * i / k, u = Math.cos(q) * a, v = Math.sin(q) * b; return [x + u * c - v * s, y + u * s + v * c]; });
};
export const P = (pts, close = true) => { // 角のある形。辺を割って手のゆれを入れる
  const o = [], n = pts.length; for (let i = 0; i < (close ? n : n - 1); i++) { const a = pts[i], b = pts[(i + 1) % n]; o.push(a, [(a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3], [(a[0] + b[0] * 2) / 3, (a[1] + b[1] * 2) / 3]); }
  if (!close) o.push(pts[n - 1]); o.sharp = true; return o;
};
export const R = (x, y, w, hh) => P([[x, y], [x + w, y], [x + w, y + hh], [x, y + hh]]);
const wob = (pts, a) => a ? pts.map(([x, y]) => [x + h() * a * 2, y + h() * a * 2]) : pts;
export function trace(c, p, closed, sharp) {
  c.beginPath(); const n = p.length;
  if (sharp || n < 3) { p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); if (closed) c.closePath(); return; }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (closed) { const s = mid(p[n - 1], p[0]); c.moveTo(...s); for (let i = 0; i < n; i++) c.quadraticCurveTo(...p[i], ...mid(p[i], p[(i + 1) % n])); c.closePath(); }
  else { c.moveTo(...p[0]); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(...p[i], ...mid(p[i], p[i + 1])); c.lineTo(...p[n - 1]); }
}
export function fill(c, pts, col, a = 1.2) { trace(c, wob(pts, a), true, pts.sharp); c.fillStyle = col; c.fill(); }
// 筆：太さが変わる線
export function brush(c, pts, w = 5, col = '#111', { a = 1.2, taper = .75, close = false } = {}) {
  let p = wob(pts, a); if (close) p = [...p, p[0], p[1]];
  const s = []; const n = p.length;
  if (pts.sharp || n < 3) for (let i = 0; i < n - 1; i++) for (let k = 0; k < 3; k++) s.push([p[i][0] + (p[i + 1][0] - p[i][0]) * k / 3, p[i][1] + (p[i + 1][1] - p[i][1]) * k / 3]);
  else for (let i = 0; i < n - 1; i++) { const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(n - 1, i + 2)]; for (let k = 0; k < 4; k++) { const t = k / 4, q = t * t, r = q * t, f = j => .5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * q + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * r); s.push([f(0), f(1)]); } }
  s.push(p[n - 1]); const L = [], Q = [], m = s.length;
  for (let i = 0; i < m; i++) { const A = s[Math.max(0, i - 1)], B = s[Math.min(m - 1, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, u = i / (m - 1) * 2 - 1, z = w / 2 * (1 - taper * u ** 4) * (.86 + .28 * hash(i * 3 + m)); L.push([s[i][0] - dy / l * z, s[i][1] + dx / l * z]); Q.push([s[i][0] + dy / l * z, s[i][1] - dx / l * z]); }
  c.beginPath(); L.concat(Q.reverse()).forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath(); c.fillStyle = col; c.fill('nonzero');
}
export function shape(c, pts, col, w = 5, line = '#111', o) { if (col) fill(c, pts, col, .8); if (w) brush(c, pts, w, line, { close: true, ...o }); }
// ぐりぐり塗り（ペンやクレヨン）
export function scribble(c, pts, col, { gap = 9, w = 5, rot = -.6, alpha = 1 } = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.hypot(x1 - x0, y1 - y0) / 2 + 4;
  c.save(); trace(c, pts, true, pts.sharp); c.clip(); c.translate(cx, cy); c.rotate(rot); c.beginPath();
  for (let y = -r, k = 0; y < r; y += gap, k++) { const e = k % 2 ? 1 : -1; c.lineTo(-e * (r + h() * 9), y + h() * gap * .5); c.lineTo(e * (r + h() * 9), y + gap * .45 + h() * gap * .5); }
  c.globalAlpha *= alpha; c.lineWidth = w; c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); c.restore();
}
// 網点
export function dots(c, x, y, w, hh, gap, col, f) {
  c.fillStyle = col; c.beginPath();
  for (let j = 0, v = y; v < y + hh; v += gap * .5, j++) for (let u = x + (j % 2) * gap / 2; u < x + w; u += gap) { const r = (typeof f === 'function' ? f(u, v) : f) * gap * .5; if (r > .25) { c.moveTo(u + r, v); c.arc(u, v, r, 0, TAU); } }
  c.fill();
}
export const clip = (c, pts, fn) => { c.save(); trace(c, pts, true, pts.sharp); c.clip(); fn(); c.restore(); };
export const at = (c, x, y, rot, s, fn) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); Array.isArray(s) ? c.scale(...s) : s !== 1 && c.scale(s, s); fn(); c.restore(); };
export function text(c, s, x, y, size, col = '#111', { font = 'Yusei Magic', outline, ow = size / 4, align = 'center', rot = 0 } = {}) {
  at(c, x, y, rot, 1, () => { c.font = `${size}px "${font}", sans-serif`; c.textAlign = align; c.textBaseline = 'middle'; if (outline) { c.lineWidth = ow; c.lineJoin = 'round'; c.strokeStyle = outline; c.strokeText(s, 0, 0); } c.fillStyle = col; c.fillText(s, 0, 0); });
}
// 紙やクレヨンのざらざら
const noises = {};
export function grain(c, w, hh, col, amount, size = 1) {
  const k = col + amount + size; let n = noises[k];
  if (!n) { n = noises[k] = document.createElement('canvas'); n.width = n.height = 160; const g = n.getContext('2d'); g.fillStyle = col; for (let i = 0; i < 25600 * amount; i++) { g.globalAlpha = hash(i * 7.3) * .8 + .2; const s = size * (.5 + hash(i * 1.9)); g.fillRect(hash(i * 3.1) * 160, hash(i * 5.7) * 160, s, s); } }
  c.save(); c.fillStyle = c.createPattern(n, 'repeat'); c.translate((F * 37) % 160 - 160, (F * 71) % 160 - 160); c.fillRect(0, 0, w + 160, hh + 160); c.restore();
}
// 低解像度＋限られた色のドット絵
const px = {};
export function pixels(c, w, hh, scale, palette, draw) {
  const W = Math.round(w / scale), H = Math.round(hh / scale), key = W + 'x' + H; let p = px[key];
  if (!p) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; p = px[key] = { cv, g: cv.getContext('2d', { willReadFrequently: true }) }; }
  const g = p.g; g.setTransform(1 / scale, 0, 0, 1 / scale, 0, 0); draw(g); const im = g.getImageData(0, 0, W, H), d = im.data, memo = new Map();
  for (let i = 0; i < d.length; i += 4) { const v = d[i] << 16 | d[i + 1] << 8 | d[i + 2]; let b = memo.get(v); if (!b) { let m = 1e9; for (const q of palette) { const e = (q[0] - d[i]) ** 2 + (q[1] - d[i + 1]) ** 2 + (q[2] - d[i + 2]) ** 2; if (e < m) { m = e; b = q; } } memo.set(v, b); } d[i] = b[0]; d[i + 1] = b[1]; d[i + 2] = b[2]; d[i + 3] = 255; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(im, 0, 0); c.save(); c.imageSmoothingEnabled = false; c.drawImage(p.cv, 0, 0, w, hh); c.restore();
}
export const hex = s => s.split(' ').map(x => [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16)));

/* 参加者の落書き顔。番号ごとに頭・髪・目・口の組み合わせが変わる */
export const HUES = ['#f2542d', '#2f8fd0', '#58a942', '#e86fa3', '#7c55b8', '#f0a020', '#1f9e8f', '#a8683a', '#c03a8c', '#5a6bd8', '#9bb22c', '#8894a8'];
export function face(c, x, y, s, i, mood = 'ok') {
  const col = mood === 'dead' ? '#b9b4ae' : HUES[i % 12], K = '#191514';
  at(c, x, y, mood === 'dead' ? .25 : 0, s, () => {
    const hd = [E(0, 0, 38, 42), P([[-34, -36], [36, -32], [32, 38], [-36, 36]]), E(0, 4, 46, 34), P([[0, -44], [40, 34], [-40, 34]]), E(0, 0, 28, 48), P([[-30, -30], [0, -44], [32, -28], [36, 20], [0, 42], [-38, 22]])][i % 6];
    fill(c, hd.map(([a, b]) => [a + 3, b + 2]), col, 1); hd.sharp && 0; brush(c, hd, 5, K, { close: true });
    const j = (i * 5 + 1) % 6;
    if (j === 0) for (const a of [-16, -4, 8, 20]) brush(c, [[a, -34], [a + 3, -50], [a + 12, -58]], 4, K);
    if (j === 1) { fill(c, E(0, -34, 40, 16, 0, 10, Math.PI, TAU), K); brush(c, [[-40, -32], [44, -30]], 7, K); }
    if (j === 2) for (const a of [-26, 26]) shape(c, E(a, -40, 13), K, 0);
    if (j === 3) brush(c, [[0, -40], [-3, -54], [8, -60], [10, -50], [0, -52]], 4, K);
    if (j === 4) scribble(c, E(0, -34, 42, 18), K, { gap: 6, w: 4, rot: .4 });
    if (j === 5) { shape(c, P([[-20, -36], [20, -38], [14, -68], [-14, -66]]), '#fff', 4, K); brush(c, [[-36, -36], [36, -38]], 6, K); }
    const m = mood === 'dead' ? 9 : mood === 'miss' ? 8 : i % 5;
    for (const q of [-1, 1]) {
      const e = q * 14;
      if (m === 9) { brush(c, [[e - 7, -13], [e + 7, 1]], 4, K); brush(c, [[e + 7, -13], [e - 7, 1]], 4, K); }
      else if (m === 8) { brush(c, [[e - q * 9, -12], [e + q * 6, -6], [e - q * 9, 0]], 4, K); }
      else if (m === 0) { shape(c, E(e, -6, q > 0 ? 11 : 8), '#fff', 3.5, K); fill(c, E(e + 2, -5, 3), K); }
      else if (m === 1) fill(c, E(e, -6, 4, 7), K);
      else if (m === 2) { brush(c, [[e - 9, -6], [e + 9, -7]], 5, K); fill(c, E(e, -3, 4, 4), K); }
      else if (m === 3) brush(c, [[e - 8, -3], [e, -12], [e + 8, -3]], 4, K);
      else { shape(c, E(e, -6, 12, 10), '#fff', 3.5, K); fill(c, E(e, -1, 5, 4), K); brush(c, [[e - 12, -10], [e + 12, -10]], 5, K); }
    }
    if (mood === 'miss') { shape(c, E(0, 18, 11, 13), '#a11d23', 4, K); fill(c, E(34, -22, 6, 10), '#8fd6f5'); }
    else if (mood === 'dead') brush(c, [[-12, 20], [-4, 15], [4, 21], [12, 15]], 4, K);
    else if (mood === 'win') { fill(c, E(0, 12, 20, 18, 0, 10, 0, Math.PI), '#a11d23'); brush(c, [[-22, 12], [22, 12]], 5, K); }
    else [() => brush(c, [[-12, 14], [0, 22], [14, 12]], 4, K), () => { brush(c, [[-10, 18], [12, 17]], 4, K); }, () => { shape(c, R(-10, 11, 22, 11), '#fff', 3.5, K); brush(c, [[1, 11], [1, 22]], 3, K); }, () => { brush(c, [[-14, 13], [-6, 19], [0, 13], [7, 19], [14, 13]], 4, K); }, () => { brush(c, [[-8, 20], [6, 14], [14, 17]], 5, K); }][(i * 3 + 2) % 5]();
    if (i % 4 === 2) brush(c, [[-20, 10], [-8, 6], [0, 9], [8, 6], [20, 11]], 6, K);
    if (i % 4 === 3) for (const q of [-26, 24]) scribble(c, E(q, 8, 9, 6), '#f04a6a', { gap: 4, w: 2, rot: .8 });
  });
}
export function heart(c, x, y, s, on, t = 0) {
  const p = [[0, 16], [-14, 2], [-16, -8], [-8, -15], [0, -6], [8, -15], [17, -7], [13, 3]];
  at(c, x, y, on ? Math.sin(t * 6 + x) * .08 : .3, s, () => { if (on) { fill(c, p.map(([a, b]) => [a * 1.05 + 1, b]), '#e8252f'); brush(c, [[-9, -8], [-6, -11]], 3, '#fff'); } brush(c, p, on ? 3.5 : 2, '#191514', { close: true }); if (!on) brush(c, [[3, -12], [-3, -4], [4, 2], [-2, 12]], 3, '#191514'); });
}
// 花丸とバツ。k は 0〜1 の描き進み
export function mark(c, ok, x, y, s, k) {
  at(c, x, y, -.1, s, () => {
    if (!ok) { const a = clamp(k * 2, 0, 1), b = clamp(k * 2 - 1, 0, 1); brush(c, [[-60, -62], [-60 + 62 * a, -62 + 58 * a], [-60 + 122 * a, -62 + 128 * a]], 24, '#2457c5'); if (b) brush(c, [[62, -66], [62 - 60 * b, -66 + 62 * b], [62 - 126 * b, -66 + 130 * b]], 24, '#2457c5'); return; }
    const sp = []; for (let i = 0; i < 34 * Math.min(1, k * 1.6); i++) { const q = i * .42 - 1.4, r = 8 + i * 1.5; sp.push([Math.cos(q) * r, Math.sin(q) * r]); }
    if (sp.length > 3) brush(c, sp, 12, '#e8252f'); if (k > .6) { const pt = []; const n = Math.ceil(64 * Math.min(1, (k - .6) * 2.5)); for (let i = 0; i <= n; i++) { const q = i / 64 * TAU - 1.4, r = 74 + 13 * Math.abs(Math.sin(i / 64 * Math.PI * 8)); pt.push([Math.cos(q) * r, Math.sin(q) * r]); } if (pt.length > 3) brush(c, pt, 10, '#e8252f'); }
  });
}
