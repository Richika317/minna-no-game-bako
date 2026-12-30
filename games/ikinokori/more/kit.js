// 遊び方のしくみ25種類。どれも make(条件) で1回分の状態を返し、bot() は人の反応・指の速さに合わせた自動プレイヤー（テスト用）。
// 状態の共通項目: ok(null/true/false) def(時間切れの結果) t(ゲーム内の時間0〜5) sp(速さ) snd(音)
export const W = 360, H = 560, TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (x, y, a, b) => Math.hypot(x - a, y - b);
const near = (l, x, y) => { let k = 0; l.forEach((p, i) => { if (dist(x, y, p.x, p.y) < dist(x, y, l[k].x, l[k].y)) k = i; }); return k; };
const eng = (kind, make, bot) => ({ kind, bot, make: a => { const sp = 5 / a.real, s = make({ ...a, sp }), tick = s.tick; return Object.assign(s, { ok: null, def: !!s.def, t: 0, sp, lv: a.lv, end(v) { if (this.ok === null) { this.ok = v; this.at2 = this.t; this.snd(v ? 'ok' : 'ng'); } }, snd() {}, tick(dt, t) { this.t = t; tick?.call(this, dt, t); } }); } });
const once = f => () => { let d = 0; return (o, t, sp, real) => { if (!d && f(o, t, sp, real)) d = 1; }; };

// 1 その瞬間にタップ。st: 0=まだ 1=いま 2=すぎた
export const tap = ({ a = 1.2, b = 3.4, w = 1, fakes = 2 } = {}) => eng('tap', ({ r, lv, sp }) => {
  const hit = a + r() * (b - a), win = Math.min(4.9 - hit, Math.max(w - lv * .05, .5 * sp)), fk = Array.from({ length: fakes }, () => .4 + r() * (hit - .9)).filter(x => hit - x > .55);
  return { hit, win, tapped: 0, st: 0, q: 0, fake(t) { return Math.max(0, ...fk.map(f => 1 - Math.abs(t - f) / .22)); }, tick(dt, t) { if (this.ok !== null) return; const was = this.st; this.st = t < hit ? 0 : t <= hit + win ? 1 : 2; this.q = clamp((t - hit) / win, 0, 1); if (!was && this.st === 1) this.snd('cue'); if (this.st === 2) this.end(false); }, down() { if (this.ok !== null) return; this.tapped = this.t; this.end(this.st === 1); } };
}, once((o, t, sp) => t > o.hit + .28 * sp && (o.down(180, 300), 1)));

// 2 行ったり来たりを、ちょうどで止める。p: 0〜1
export const gauge = ({ lo = .2, hi = .8, w = .24 } = {}) => eng('gauge', ({ r, lv }) => {
  const z = lo + r() * (hi - lo), ww = Math.max(.17, w - lv * .006), v = 2.4 + lv * .06, ph = -1.57 + r() * .6;
  return { z, w: ww, p: 0, v, tick(dt, t) { if (this.ok === null) this.p = .5 + .5 * Math.sin(t * v + ph); }, down() { if (this.ok === null) this.end(Math.abs(this.p - z) <= ww / 2); } };
}, once((o, t, sp) => t > .5 * sp && Math.abs(o.p - o.z) < o.w * .3 && (o.down(180, 300), 1)));

// 3 押してためて、ちょうどで離す。v: 0〜1
export const pour = ({ rate = .42, w = .17 } = {}) => eng('pour', ({ r, lv }) => {
  const lo = .48 + r() * .28, hi = lo + Math.max(.13, w - lv * .004);
  return { v: 0, lo, hi, hold: false, tick(dt) { if (this.ok === null && this.hold) { this.v += dt * rate; if (this.v > hi) this.end(false); } }, down() { if (this.ok === null) { this.hold = true; this.snd('act'); } }, up() { this.hold = false; if (this.ok === null && this.v >= lo) this.end(true); } };
}, () => (o, t, sp) => { if (o.ok !== null) return; if (!o.hold && t > .3 * sp && o.v < o.lo) o.down(180, 300); if (o.hold && o.v > o.lo + .04) o.up(); });

// 4 連打。k: 0〜1 の進み
export const mash = ({ base = 4 } = {}) => eng('mash', ({ lv, real }) => ({ n: 0, need: Math.round(real * Math.min(5.7, base + lv * .22)), last: -9, get k() { return Math.min(1, this.n / this.need); }, down() { if (this.ok !== null) return; this.n++; this.last = this.t; this.snd('act'); if (this.n >= this.need) this.end(true); } }), () => { let n = 0; return (o, t, sp) => { if (t / sp * 7 > n) { n++; o.down(180, 300); } }; });
// 5 左右交互に連打
export const alt = () => eng('alt', ({ lv, real }) => ({ n: 0, need: Math.round(real * Math.min(4.6, 3.4 + lv * .13)), side: 0, last: -9, get k() { return Math.min(1, this.n / this.need); }, down(x) { if (this.ok !== null || (x < W / 2 ? 0 : 1) !== this.side) return; this.side ^= 1; this.n++; this.last = this.t; this.snd('act'); if (this.n >= this.need) this.end(true); } }), () => { let n = 0; return (o, t, sp) => { if (t / sp * 6 > n) { n++; o.down(o.side ? 300 : 60, 300); } }; });

// 6 正しいものを1つタップ。items(r,lv) → {it:[{x,y,..}], hit}
export const pick = (items, R = 62) => eng('pick', ({ r, lv }) => ({ ...items(r, lv), pick: -1, down(x, y) { if (this.ok !== null) return; const k = near(this.it, x, y); if (dist(x, y, this.it[k].x, this.it[k].y) > (this.R || R)) return; this.pick = k; this.end(k === this.hit); } }), once((o, t, sp) => t > .95 * sp && (o.down(o.it[o.hit].x, o.it[o.hit].y), 1)));
export const grid = (r, lv, cols, rows, top = 120, h = 370) => { const it = Array.from({ length: cols * rows }, (_, i) => ({ x: (i % cols + .5) * 340 / cols + 10 + (r() - .5) * 8, y: top + (Math.floor(i / cols) + .5) * h / rows + (r() - .5) * 8, f: r() < .5, p: r() * 6 })); return { it, hit: Math.floor(r() * it.length), R: Math.min(170 / cols, h / rows / 2) + 6 }; };
export const crowd = (c0 = 4, r0 = 4) => pick((r, lv) => grid(r, lv, c0 + (lv > 4), Math.min(6, r0 + Math.floor(lv / 3))));

// 7 つかんで運ぶ。to(t,o) が目的地
export const drag = ({ from, to, R = 44, grab = 75 }) => eng('drag', ({ r, lv }) => {
  const f = from(r), s = { r0: r(), lv };
  return { ...s, x: f[0], y: f[1], held: null, to: t => to(t, s), tick(dt, t) { if (this.ok) [this.x, this.y] = to(this.at2, s); }, down(x, y) { if (this.ok === null && dist(x, y, this.x, this.y) < grab) { this.held = [this.x - x, this.y - y]; this.snd('act'); } }, move(x, y) { if (this.held && this.ok === null) { this.x = clamp(x + this.held[0], 10, 350); this.y = clamp(y + this.held[1], 60, 550); } }, up() { if (!this.held) return; this.held = null; const g = to(this.t, s); if (this.ok === null && dist(this.x, this.y, ...g) < R) this.end(true); } };
}, () => { let d = 0; return (o, t, sp, real) => { if (o.ok !== null || t < .45 * sp) return; if (!d) { d = 1; o.down(o.x, o.y); } const g = o.to(t), k = dist(o.x, o.y, ...g), m = Math.min(k, 700 * real); if (!o.held) o.down(o.x, o.y); if (k > 8) o.move(o.x + (g[0] - o.x) / k * m - 0, o.y + (g[1] - o.y) / k * m - 0); else o.up(); }; });

// 8 落ちてくるものをよける
export const avoid = ({ R = 46, y0 = 390, y1 = 480 } = {}) => eng('avoid', ({ r, lv }) => {
  const n = Math.min(9, 5 + (lv >> 1)), it = Array.from({ length: n }, (_, i) => ({ t: .25 + i * 3.4 / (n - 1), x: 40 + r() * 280, aim: i % 2 === 0, p: r() }));
  return { def: true, x: 180, tx: 180, it, y0, y1, R, y: (b, t) => -40 + ((t - b.t) / 1.15) ** 2 * 540, tick(dt, t) { if (this.ok === false) return; this.x += clamp(this.tx - this.x, -900 * dt, 900 * dt); for (const b of it) { if (t < b.t) continue; if (b.aim) { b.x = clamp(this.x, 40, 320); b.aim = false; } const y = this.y(b, t); if (y > 500 && !b.land) { b.land = 1; this.snd('act'); } if (y > y0 && y < y1 && Math.abs(b.x - this.x) < R) { b.hit = t; this.end(false); } } }, down(x) { this.tx = clamp(x, 30, 330); }, move(x) { this.tx = clamp(x, 30, 330); } };
}, () => (o, t) => {
  const soon = o.it.filter(b => t >= b.t && t < b.t + 1.15); let best = o.x, score = -1;
  for (const goal of [o.x, ...Array.from({ length: 15 }, (_, i) => 40 + i * 20)]) { let x = o.x, k = 0; for (; k < 40; k++) { const u = t + k * .03; x += clamp(goal - x, -27, 27); if (soon.some(b => { const y = o.y(b, u); return y > o.y0 - 10 && y < o.y1 + 10 && Math.abs(b.x - x) < o.R + 8; })) break; } const v = k - Math.abs(goal - 180) / 400; if (v > score) { score = v; best = goal; } }
  o.move(best);
});

// 9 落ちてくるものを受けとめる（bad は取ってはいけない）
export const grabfall = ({ Y = 420, R = 50 } = {}) => eng('grabfall', ({ r, lv }) => {
  const n = 6, bad = new Set([1 + Math.floor(r() * 2), 3 + Math.floor(r() * 2)].slice(0, lv > 2 ? 2 : 1)); let px = 180; const it = Array.from({ length: n }, (_, i) => { px = clamp(px + (r() < .5 ? -1 : 1) * (60 + r() * 110), 45, 315); if (px <= 46 || px >= 314) px = 90 + r() * 180; return { t: .1 + i * .56, x: px, bad: bad.has(i), p: r() }; });
  const good = n - bad.size; return { it, Y, x: 180, tx: 180, n: 0, need: good - 1, y: (b, t) => -40 + (t - b.t) / 1.5 * (Y + 40), tick(dt, t) { this.x += clamp(this.tx - this.x, -1100 * dt, 1100 * dt); for (const b of it) { if (b.got || b.miss || t < b.t) continue; const y = this.y(b, t); if (y > Y - 14 && y < Y + 26 && Math.abs(b.x - this.x) < R) { b.got = t; if (b.bad) this.end(false); else { this.n++; this.snd('act'); if (this.n >= this.need) this.end(true); } } else if (y > Y + 30) b.miss = 1; } }, down(x) { this.tx = clamp(x, 30, 330); }, move(x) { this.tx = clamp(x, 30, 330); } };
}, () => (o, t) => { const n = o.it.filter(b => !b.got && !b.miss && t >= b.t).sort((a, b) => a.t - b.t)[0]; if (n) o.move(n.bad ? (n.x > 180 ? n.x - 95 : n.x + 95) : n.x); });

// 10 こする。dirty(o, f) で残りのマスを描く
export const rub = ({ x = 60, y = 150, cols = 9, rows = 10, S = 27, need = .74, inside = () => true } = {}) => eng('rub', ({ lv }) => {
  const g = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (inside((i + .5) / cols * 2 - 1, (j + .5) / rows * 2 - 1)) g.push({ x: x + (i + .5) * S, y: y + (j + .5) * S, on: true }); let q = 0; const want = Math.min(.86, need + lv * .012);
  return { g, S, last: null, k: 0, rub(a, b) { const p = this.last || [a, b], n = Math.ceil(dist(a, b, ...p) / 10) || 1; this.last = [a, b]; if ((q += n) > 20 && this.ok === null) { q = 0; this.snd('act'); } for (let i = 1; i <= n; i++) { const u = p[0] + (a - p[0]) * i / n, v = p[1] + (b - p[1]) * i / n; for (const e of g) if (e.on && dist(u, v, e.x, e.y) < 37) e.on = false; } this.k = Math.min(1, 1 - g.filter(e => e.on).length / g.length); if (this.k >= want) this.end(true); }, down(a, b) { this.last = null; this.rub(a, b); }, move(a, b) { if (this.last) this.rub(a, b); }, up() { this.last = null; }, box: [x, y, cols * S, rows * S] };
}, () => { let d = 0; return (o, t, sp, real) => { const [x, y, w, h] = o.box, L = w - 20; d += 1900 * real; const row = Math.floor(d / L), f = d % L, v = y + 28 + row * 56; if (!o.last) o.down(x + 10, y + 28); if (v < y + h + 20) o.move(row % 2 ? x + w - 10 - f : x + 10 + f, Math.min(v, y + h - 10)); }; });

// 11 スワイプ。seq の向き（0右 1下 2左 3上）へ順にはらう。not:true なら「その向き以外」
export const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const swipe = ({ dirs = [0, 1, 2, 3], n = 1, more = 1, not = false } = {}) => eng('swipe', ({ r, lv }) => {
  const seq = Array.from({ length: Math.min(4, n + (lv >> 2) * more) }, () => dirs[Math.floor(r() * dirs.length)]); let p = null;
  return { seq, notDir: not, i: 0, last: -9, did: -1, bad: 0, down(x, y) { p = [x, y]; }, move(x, y) { if (!p || this.ok !== null) return; const dx = x - p[0], dy = y - p[1]; if (Math.hypot(dx, dy) < 55) return; p = null; const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3; this.did = d; this.last = this.t; if ((d === seq[this.i]) !== not) { this.i++; this.snd('act'); if (this.i >= seq.length) this.end(true); } else { this.bad = this.t; if (not) this.end(false); else this.snd('miss'); } }, up() { p = null; } };
}, () => { let n = 0; return (o, t, sp) => { if (o.ok === null && t / sp > .6 + n * .42) { n++; const want = o.notDir ? (o.seq[o.i] + 1) % 4 : o.seq[o.i], [x, y] = DIR[want]; o.down(180, 300); o.move(180 + x * 70, 300 + y * 70); o.up(); } }; });

// 12 線をなぞる。path(r) → 点の列。はみ出したら失敗
export const trace = ({ path, tol = 38 }) => eng('trace', ({ r, lv }) => {
  const c = path(r, lv), p = []; for (let i = 0; i < c.length - 1; i++) { const a = c[Math.max(0, i - 1)], b = c[i], d = c[i + 1], e = c[Math.min(c.length - 1, i + 2)]; for (let k = 0; k < 14; k++) { const t = k / 14, q = t * t, u = q * t, f = j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * q + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u); p.push([f(0), f(1)]); } } p.push(c.at(-1));
  return { p, i: 0, on: false, x: p[0][0], y: p[0][1], tol, get k() { return this.i / (p.length - 1); }, down(x, y) { if (this.ok === null && dist(x, y, ...p[this.i]) < 58) { this.on = true; this.snd('act'); } }, move(x, y) { if (!this.on || this.ok !== null) return; let best = 1e9; for (let k = Math.max(0, this.i - 4); k < Math.min(p.length, this.i + 14); k++) { const d = dist(x, y, ...p[k]); if (d < best) { best = d; if (k > this.i && d < tol) this.i = k; } } this.x = x; this.y = y; if (best > tol) { this.on = false; this.end(false); } else if (this.i >= p.length - 2) this.end(true); }, up() { this.on = false; } };
}, () => { let s = 0, k = 0; return (o, t, sp, real) => { if (t < .4 * sp || o.ok !== null) return; if (!o.on) o.down(...o.p[o.i]); s += 420 * real; while (k < o.p.length - 1 && s > dist(...o.p[k], ...o.p[k + 1])) { s -= dist(...o.p[k], ...o.p[k + 1]); k++; } o.move(...o.p[k]); }; });

// 13 押しているあいだ進む。見られているとき(2)は離す。1は予告
export const sneak = ({ need = 1.45 } = {}) => eng('sneak', ({ r, lv, real }) => {
  const warn = Math.max(.46, .38 * 5 / real), a = .9 + r() * .6, b = 2.7 + r() * .6, looks = [[a, a + .65], [b, b + .65]], want = need - Math.min(.3, lv * .04); let was = 0, beat = 0; const see = t => { for (const [s, e] of looks) { if (t >= s && t < e) return 2; if (t >= s - warn && t < s) return 1; } return 0; };
  return { v: 0, hold: false, see, get k() { return Math.min(1, this.v / want); }, tick(dt, t) { const s = see(t); if (this.ok === null && s !== was) { was = s; if (s === 1) this.snd('cue'); } if (this.ok !== null || !this.hold) return; if (s === 2) return this.end(false); this.v += dt; if (this.v > beat) { beat = this.v + .32; this.snd('act'); } if (this.v >= want) this.end(true); }, down() { this.hold = true; }, up() { this.hold = false; } };
}, () => { let q = 0; return (o, t, sp) => { const w = o.see(t); q = w ? q + 1 : 0; if (!w && t > .25 * sp) o.down(); else if (w && q > 14) o.up(); }; });

// 14 倒れそうな側をタップして押しもどす。a: 傾き
export const balance = () => eng('balance', ({ r, lv }) => ({ def: true, a: (r() < .5 ? -1 : 1) * .13, v: 0, last: -9, side: 0, tick(dt, t) { if (this.ok === false) { this.a += Math.sign(this.a) * dt * 2.4; return; } this.v += (this.a * (2 + lv * .07) + Math.sin(t * 3.1 + lv) * .12) * dt; this.a += this.v * dt; if (Math.abs(this.a) > .85) this.end(false); }, down(x) { if (this.ok !== null) return; const s = x < W / 2 ? 1 : -1; this.v = clamp(this.v + s * .75, -1.1, 1.1); this.side = -s; this.last = this.t; this.snd('act'); } }), () => { let l = -9; return (o, t, sp) => { if (Math.abs(o.a + o.v * .3) > .14 && t - l > .24 * sp) { l = t; o.down(o.a + o.v * .3 > 0 ? 300 : 60); } }; });

// 15 動く的へフリック
export const toss = ({ Y = 210, R = 50, amp = 80, more = 3 } = {}) => eng('toss', ({ r, lv }) => {
  const v = 1.3 + lv * .16, ph = r() * TAU, A = Math.min(110, amp + lv * 5), mx = t => 180 + A * Math.sin(t * v + ph), T = .42; let d = null;
  return { n: 0, need: lv > more ? 2 : 1, mx, T, Y, fly: null, late: [], hitT: -9, tick(dt, t) { const f = this.fly; if (f && t >= f.t + T) { this.fly = null; if (Math.abs(180 + f.dx - mx(t)) < R) { this.hitT = t; if (++this.n >= this.need) this.end(true); else this.snd('ok'); } else { this.late.push({ x: 180 + f.dx, t }); this.snd('miss'); } } }, down(x, y) { d = [x, y]; }, up(x, y) { if (d && !this.fly && this.ok === null && d[1] - y > 40) { this.fly = { t: this.t, dx: (x - d[0]) / (d[1] - y) * (460 - Y) * 1.15 }; this.snd('act'); } d = null; }, at(t) { if (!this.fly) return null; const s = clamp((t - this.fly.t) / T, 0, 1); return [180 + this.fly.dx * s, 460 - (460 - Y) * s, s]; } };
}, () => { let l = -9; return (o, t, sp) => { if (!o.fly && t > .35 * sp && t - l > .3 * sp) { l = t; o.down(180, 460); o.up(180 + (o.mx(t + o.T) - 180) / ((460 - o.Y) * 1.15) * 100, 360); } }; });

// 16 順番にタップ
export const order = (pos) => eng('order', ({ r, lv, real }) => {
  const n = Math.min(3 + Math.min(3, 1 + (lv >> 1)), Math.floor(real * 1.6)), sl = pos.slice(); for (let i = sl.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [sl[i], sl[j]] = [sl[j], sl[i]]; }
  return { it: Array.from({ length: n }, (_, i) => ({ x: sl[i][0], y: sl[i][1], v: i, p: r() })), i: 0, down(x, y) { if (this.ok !== null) return; const k = near(this.it, x, y); if (dist(x, y, this.it[k].x, this.it[k].y) > 58 || k < this.i) return; if (k !== this.i) { this.wrong = k; return this.end(false); } this.i++; this.snd('act'); if (this.i >= n) this.end(true); } };
}, () => { let n = 0; return (o, t, sp) => { if (o.ok === null && t / sp > .55 + n * .4) { n++; o.down(o.it[o.i].x, o.it[o.i].y); } }; });

// 17 シャッフルを目で追う
export const shell = () => eng('shell', ({ r }) => {
  const X = [75, 180, 285], hit = Math.floor(r() * 3), sw = []; for (let i = 0; i < 3; i++) { const a = Math.floor(r() * 3); sw.push([a, (a + 1 + Math.floor(r() * 2)) % 3]); }
  const S = 1, D = .68, pos = (i, t) => { let s = i, up = 0; for (let k = 0; k < 3; k++) { const q = (t - S - k * D) / D; if (q <= 0) break; const [a, b] = sw[k], to = s === a ? b : s === b ? a : s; if (q >= 1) s = to; else { const e = q * q * (3 - 2 * q); if (to !== s) up = Math.sin(q * Math.PI) * (s === a ? -44 : 44); return [X[s] + (X[to] - X[s]) * e, up]; } } return [X[s], 0]; };
  return { hit, pos, pick: -1, done: S + 3 * D, peek: t => clamp(1.4 - Math.abs(t - .4) * 3, 0, 1), down(x, y) { if (this.ok !== null || this.t < S + 3 * D) return; let k = 0; for (let i = 1; i < 3; i++) if (Math.abs(pos(i, this.t)[0] - x) < Math.abs(pos(k, this.t)[0] - x)) k = i; if (y < 180 || y > 500) return; this.pick = k; this.end(k === hit); }, tick(dt, t) { for (let k = 0; k < 3; k++) if (t - dt < S + k * D && t >= S + k * D) this.snd('act'); } };
}, once((o, t, sp) => t > o.done + .3 * sp && (o.down(o.pos(o.hit, t)[0], 330), 1)));

// 18 数えて、答えの札をタップ
export const count = ({ lo = 3, hi = 7, top = 120, h = 290 } = {}) => eng('count', ({ r }) => {
  const n = lo + Math.floor(r() * (hi - lo + 1)), slots = [...Array(12).keys()]; for (let i = 11; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }
  const base = Math.max(1, n - Math.floor(r() * 3)), op = [base, base + 1, base + 2]; return { n, all: slots.map((s, i) => ({ x: 48 + (s % 4) * 88 + (r() - .5) * 14, y: top + (Math.floor(s / 4) + .5) * h / 3 + (r() - .5) * 14, on: i < n, p: r() * 6 })), op, pick: -1, down(x, y) { if (this.ok !== null || y < 445) return; const k = x < 125 ? 0 : x < 235 ? 1 : 2; this.pick = k; this.end(op[k] === n); } };
}, once((o, t, sp) => t > 1.1 * sp && (o.down([70, 180, 290][o.op.indexOf(o.n)], 490), 1)));

// 19 ぐるぐる回す
export const spin = ({ cx = 180, cy = 300, k = .9 } = {}) => eng('spin', ({ lv, real }) => { let p = null, beat = 0; const need = real * Math.min(1.25, k + lv * .04) * TAU; return { cx, cy, a: 0, sum: 0, get k() { return Math.min(1, this.sum / need); }, down(x, y) { p = Math.atan2(y - cy, x - cx); }, move(x, y) { if (p === null || this.ok !== null) return; const n = Math.atan2(y - cy, x - cx); let d = n - p; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; p = n; if (Math.abs(d) > 1.6) return; this.a += d; this.sum += Math.abs(d); if (this.sum > beat) { beat = this.sum + 4; this.snd('act'); } if (this.sum >= need) this.end(true); }, up() { p = null; } }; }, () => { let a = 0, d = 0; return (o, t, sp, real) => { if (!d) { d = 1; o.down(o.cx + 100, o.cy); } a += 1.9 * TAU * real; o.move(o.cx + Math.cos(a) * 100, o.cy + Math.sin(a) * 100); }; });

// 20 出てきたものを全部たたく（bad はたたかない）
export const HOLES = [[70, 200], [180, 200], [290, 200], [70, 320], [180, 320], [290, 320], [70, 440], [180, 440], [290, 440]];
export const whack = () => eng('whack', ({ r, lv, sp }) => {
  const h = HOLES.map((_, i) => i); for (let i = 8; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [h[i], h[j]] = [h[j], h[i]]; } const n = 5, bad = 1 + Math.floor(r() * 4), dur = Math.max(1.35, .8 * sp), it = Array.from({ length: n }, (_, i) => ({ x: HOLES[h[i]][0], y: HOLES[h[i]][1], t: .2 + i * .58, bad: i === bad || (lv > 5 && i === (bad + 2) % 5) }));
  return { it, dur, rise(b, t) { const s = (t - b.t) / dur; return b.hit ? Math.max(0, 1 - (t - b.hit) * 5) : s < 0 || s > 1 ? 0 : Math.min(1, s * 7, (1 - s) * 7); }, tick(dt, t) { if (this.ok !== null) return; for (const b of it) if (!b.bad && !b.hit && t > b.t + dur) return this.end(false); if (it.every(b => b.bad || b.hit)) this.end(true); }, down(x, y) { if (this.ok !== null) return; for (const b of it) if (!b.hit && this.t >= b.t && this.t < b.t + dur && dist(x, y, b.x, b.y - 10) < 56) { b.hit = this.t; if (b.bad) this.end(false); else this.snd('act'); return; } } };
}, () => (o, t, sp) => { for (const b of o.it) if (!b.bad && !b.hit && t > b.t + .32 * sp) { o.down(b.x, b.y - 10); return; } });

// 21 タップで跳ぶ
export const jump = () => eng('jump', ({ r, sp }) => { const J = Math.max(.8, .44 * sp), it = [1.25, 2.6, 3.95].map(t => ({ t: t + (r() - .5) * .3 })); let j = -9; return { def: true, it, J, h(t) { const s = (t - j) / J; return s < 0 || s > 1 ? 0 : 4 * s * (1 - s); }, xo: (b, t) => 105 + (b.t - t) * 210, tick(dt, t) { if (this.ok === null) for (const b of it) if (Math.abs(t - b.t) < .11 && this.h(t) < .34) { b.hit = 1; this.end(false); } }, down() { if (this.ok === null && this.t > j + J) { j = this.t; this.snd('act'); } } }; }, () => { let k = 0; return (o, t) => { const b = o.it[k]; if (b && t > b.t - o.J / 2) { k++; o.down(); } }; });
// 22 タップで羽ばたく。y: 0上 1下
export const flap = () => eng('flap', ({ sp }) => { let go = false; return { def: true, y: .5, v: 0, last: -9, tick(dt, t) { if (this.ok === false) { this.v += 3 * dt; this.y += this.v * dt; return; } if (!go && t > .7 * sp) go = true; if (!go) return; this.v += 1.9 * dt; this.y += this.v * dt; if (this.y > 1 || this.y < 0) this.end(false); }, down() { if (this.ok !== null) return; go = true; this.v = -.74; this.last = this.t; this.snd('act'); } }; }, () => (o, t, sp) => { if (t > .4 * sp && o.y > .62 && o.v >= 0) o.down(); });

// 23 リズム。b の時刻にぴったりタップ
export const beat = ({ n = 4, a = 1.1, step = .85 } = {}) => eng('beat', ({ sp }) => { const tol = Math.max(.2, .14 * sp), b = Array.from({ length: n }, (_, i) => ({ t: a + i * step })); return { b, i: 0, last: -9, tick(dt, t) { if (this.ok !== null) return; const q = b[this.i]; if (q && t > q.t + tol) this.end(false); }, down() { if (this.ok !== null) return; const q = b[this.i]; if (Math.abs(this.t - q.t) <= tol) { q.hit = this.t; this.last = this.t; this.i++; this.snd('act'); if (this.i >= n) this.end(true); } else if (this.t > q.t - step * .6) this.end(false); } }; }, () => (o, t) => { const q = o.b[o.i]; if (q && o.ok === null && t >= q.t) o.down(); });
// 24 左右に仕分け。kinds: [左の種類, 右の種類]
export const sort = (kinds) => eng('sort', ({ r, lv, real }) => { const n = Math.min(3 + (lv >> 2), Math.max(3, Math.floor(real * 1.25))); return { q: Array.from({ length: n }, () => { const s = r() < .5 ? 0 : 1; return { s, k: kinds[s][Math.floor(r() * kinds[s].length)] }; }), i: 0, last: -9, side: 0, down(x) { if (this.ok !== null) return; const s = x < W / 2 ? 0 : 1; this.side = s; this.last = this.t; if (this.q[this.i].s !== s) return this.end(false); this.i++; this.snd('act'); if (this.i >= n) this.end(true); } }; }, () => { let n = 0; return (o, t, sp) => { if (o.ok === null && t / sp > .6 + n * .5) { n++; o.down(o.q[o.i].s ? 300 : 60); } }; });
// 25 なにもしない
export const still = () => eng('still', ({ r }) => ({ def: true, s: r(), down() { this.end(false); } }), () => () => {});
