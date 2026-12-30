// ミニゲーム12個のルール。絵は art.js。座標は 360x560、時間 t は 0〜5。
// make({r: 乱数, lv: 難しさ, real: 実際の秒数}) が1回分を返す。
//   ok: null=まだ / true=成功 / false=失敗   def: 時間切れのときの結果
//   tick(dt,t) down(x,y) move(x,y) up(x,y)   se(名前): 効果音（画面側が差し込む）
import { draw, LETTER } from './art.js';
import { list } from './more/g.js';
import './more/a.js';
import './more/b.js';
export const W = 360, H = 560;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (x, y, a, b) => Math.hypot(x - a, y - b);
const TUNE = { tomero: 'cancan', nuke: 'king', yokero: 'tell', osuna: 'fate', fuke: 'elise', sagase: 'turk', renda: 'march', kire: 'sakura', tsume: 'enka', kakuse: 'spy', irero: 'disco', awasero: 'sakura' };
const game = (id, make) => ({ id, kind: id, tune: TUNE[id], make: a => ({ ok: null, def: false, letter: LETTER[id], tune: TUNE[id], tick() {}, ...make(a), draw(c, t) { draw(id, c, this, t); } }) });

const tomero = game('tomero', ({ r, lv }) => {
  const pop = 1.3 + r() * 2.2, air = Math.max(.72, 1 - lv * .04), shake = .4 + r() * .6;
  const h = t => { const s = (t - pop) / air; return s < 0 || s > 1 ? 0 : 4 * s * (1 - s) * 250; };
  return {
    word: 'とめろ！', hint: 'パンが飛び出したらタップ', pop, air, shake, h, t: 0, got: null,
    tick(dt, t) { if (this.t < shake && t >= shake) this.se?.('rattle'); if (this.t < pop && t >= pop) this.se?.('boing'); this.t = t; if (this.ok === null && t > pop + air) this.ok = false; },
    down() { if (this.ok === null) { this.got = h(this.t); this.ok = this.got > 70; this.se?.(this.ok ? 'slap' : 'clank'); } },
  };
});

const nuke = game('nuke', ({ r, lv }) => {
  const w = Math.max(.11, .2 - lv * .012), z = .38 + r() * .35;
  return {
    word: 'ぬけ！', hint: '下に引っぱって、緑でキープ', z, w, hold: 0, f: 0, d: null, x: 180,
    tick(dt) {
      if (this.ok !== null) return;
      if (this.f > z + w + .06) { this.ok = false; this.se?.('scream'); return; }
      this.hold = this.f >= z && this.f <= z + w ? this.hold + dt : Math.max(0, this.hold - dt);
      if (this.hold > .7) { this.ok = true; this.se?.('pop'); }
    },
    down(x, y) { if (y > 240) { this.d = [x, y]; if (this.ok === null) this.se?.('creak'); } },
    move(x, y) { if (this.d && this.ok === null) { this.f = clamp((y - this.d[1]) / 210, 0, 1.1); this.x = 180 + clamp(x - this.d[0], -40, 40); } },
    up() { this.d = null; if (this.ok === null) this.f = 0; },
  };
});

const yokero = game('yokero', ({ r, lv }) => {
  const n = Math.min(10, 5 + lv), tubs = Array.from({ length: n }, (_, i) => ({ t: .3 + i * 3.4 / (n - 1), x: 40 + r() * 280, aim: i % 2 === 0 }));
  return {
    word: 'よけろ！', hint: '指をすべらせて左右によける', def: true, x: 180, tx: 180, tubs,
    y: (b, t) => -40 + ((t - b.t) / 1.15) ** 2 * 540,
    tick(dt, t) {
      if (this.ok === false) return; this.x += clamp(this.tx - this.x, -900 * dt, 900 * dt);
      for (const b of tubs) {
        if (t < b.t) continue; if (b.aim) { b.x = clamp(this.x, 40, 320); b.aim = false; }
        const y = this.y(b, t); if (y > 500 && !b.land) { b.land = 1; this.se?.('pan'); }
        if (y > 395 && y < 480 && Math.abs(b.x - this.x) < 48) { this.ok = false; b.hit = t; this.se?.('gong'); }
      }
    },
    down(x) { this.tx = clamp(x, 30, 330); }, move(x) { this.tx = clamp(x, 30, 330); },
  };
});

const osuna = game('osuna', ({ r, lv }) => {
  const press = lv > 0 && r() < .35, a = r() * TAU, amp = Math.min(60, lv * 12);
  return {
    word: press ? 'おせ！' : 'おすな！', hint: press ? 'こんどは押す' : 'ぜったいに押さない', def: !press, press, bx: 180, by: 320, s: Math.floor(r() * 5),
    tick(dt, t) { if (this.ok === null) { this.bx = 180 + Math.sin(t * 2 + a) * amp; this.by = 320 + Math.cos(t * 2.6 + a) * amp * .6; } },
    down(x, y) { if (this.ok === null && dist(x, y, this.bx, this.by) < 105) { this.ok = press; this.se?.(press ? 'switch' : 'boom'); } },
  };
});

const fuke = game('fuke', ({ r, lv }) => {
  const X = 40, Y = 110, S = 28, need = Math.min(.82, .68 + lv * .015), g = new Uint8Array(120); let q = 0;
  return {
    word: 'ふけ！', hint: 'こすって、くもりをとる', rate: 0, X, Y, S, g, kind: Math.floor(r() * 3), last: null,
    rub(x, y) {
      const p = this.last || [x, y], n = Math.ceil(dist(x, y, ...p) / 10) || 1; this.last = [x, y]; if ((q += n) > 22 && this.ok === null) { q = 0; this.se?.('wipe'); }
      for (let k = 1; k <= n; k++) { const a = p[0] + (x - p[0]) * k / n, b = p[1] + (y - p[1]) * k / n; for (let i = 0; i < 120; i++) if (!g[i] && dist(a, b, X + (i % 10 + .5) * S, Y + ((i / 10 | 0) + .5) * S) < 36) g[i] = 1; }
      this.rate = g.reduce((s, v) => s + v, 0) / 120; if (this.ok === null && this.rate >= need) { this.ok = true; this.se?.(['gasp', 'cow', 'laugh'][this.kind]); }
    },
    down(x, y) { this.last = null; this.rub(x, y); }, move(x, y) { if (this.last) this.rub(x, y); }, up() { this.last = null; },
  };
});

const sagase = game('sagase', ({ r, lv }) => {
  const cols = 4 + (lv > 2), rows = Math.min(7, 4 + Math.ceil(lv / 2)), n = cols * rows, hit = Math.floor(r() * n), bad = new Set();
  const b = Array.from({ length: n }, (_, i) => ({ x: (i % cols + .5) * 340 / cols + 10 + (r() - .5) * 14, y: 120 + (Math.floor(i / cols) + .5) * 390 / rows + (r() - .5) * 14, f: r() < .5, p: r() * 6 }));
  return {
    word: 'さがせ！', hint: 'ニワトリをタップ', b, hit, bad, sc: cols > 4 ? .8 : .95,
    down(x, y) { if (this.ok !== null) return; let k = 0; b.forEach((o, i) => { if (dist(x, y, o.x, o.y) < dist(x, y, b[k].x, b[k].y)) k = i; }); if (dist(x, y, b[k].x, b[k].y) > 44) return; this.ok = k === hit; if (k !== hit) bad.add(k); this.se?.(this.ok ? 'cock' : 'wings'); },
  };
});

const renda = game('renda', ({ lv, real }) => {
  let now = 0;
  return {
    word: 'れんだ！', hint: 'たたきまくって社長を起こす', n: 0, need: Math.round(real * Math.min(5.8, 4 + lv * .3)), last: -9,
    tick(dt, t) { if (!now) this.se?.('snore'); now = t; }, down() { if (this.ok === null) { this.last = now; this.se?.('punch'); if (++this.n >= this.need) { this.ok = true; this.se?.('alarm'); } } },
  };
});

const kire = game('kire', ({ r, lv }) => {
  const dk = 3 + Math.min(2, Math.floor(lv / 3)), ct = 1 + (lv > 2), n = dk + ct, order = Array.from({ length: n }, (_, i) => i < ct);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const fly = 1.6, items = order.map((cat, i) => ({ cat, t: .1 + i * 3.1 / (n - 1), x: 70 + r() * 220, v: (r() - .5) * 120, h: 330 + r() * 90, cut: 0 }));
  let p = null, now = 0; const pos = (o, t) => { const s = (t - o.t) / fly; return [o.x + o.v * s, 600 - 4 * o.h * s * (1 - s)]; };
  return {
    word: 'きれ！', hint: '大根だけスワイプで切る', items, pos, fly, trail: [],
    tick(dt, t) { for (const o of items) if (now < o.t && t >= o.t) this.se?.('throw'); now = t; this.trail = this.trail.filter(q => t - q[2] < .18); if (this.ok === null && items.some(o => !o.cat && !o.cut && t > o.t + fly)) this.ok = false; },
    down(x, y) { p = [x, y]; },
    move(x, y) {
      if (!p) return; this.trail.push([x, y, now]);
      const [a, b] = p, dx = x - a, dy = y - b, L = dx * dx + dy * dy; if (L < 64) return; p = [x, y]; if (this.ok !== null) return;
      for (const o of items) {
        if (o.cut || now < o.t || now > o.t + fly) continue; const [ox, oy] = pos(o, now), k = clamp(((ox - a) * dx + (oy - b) * dy) / L, 0, 1);
        if (dist(ox, oy, a + dx * k, b + dy * k) < (o.cat ? 30 : 44)) { o.cut = now; this.se?.(o.cat ? 'cat' : 'slice'); if (o.cat) this.ok = false; }
      }
      if (this.ok === null && items.every(o => o.cat || o.cut)) this.ok = true;
    },
    up() { p = null; },
  };
});

const tsume = game('tsume', ({ r, lv }) => {
  const v = 2.6 + lv * .22, ph = r() * TAU, base = 462, th = 44, X = t => 180 + 125 * Math.sin(t * v + ph);
  return {
    word: 'つめ！', hint: 'タップで落として3つ積む', stack: [], drop: null, wait: 0, X, now: 0, lost: [], base, th,
    top() { return this.stack.length ? this.stack.at(-1) : 180; },
    tick(dt, t) {
      this.now = t; this.wait -= dt; const d = this.drop; if (!d) return; d.y += 1700 * dt; const y = base - this.stack.length * th;
      if (d.y >= y) { this.drop = null; this.wait = .12; if (Math.abs(d.x - this.top()) < (this.stack.length ? 40 : 62)) { this.stack.push(d.x); this.se?.('thud'); if (this.stack.length === 3) { this.ok = true; this.se?.('bell'); } } else { this.lost.push({ x: d.x, y, t, s: Math.sign(d.x - this.top()) }); this.se?.('squish'); } }
    },
    down() { if (!this.drop && this.wait <= 0 && this.ok === null) this.drop = { x: X(this.now), y: 170 }; },
  };
});

const kakuse = game('kakuse', ({ r, lv, real }) => {
  // 予告は速くなっても実時間で 0.36 秒を下回らない
  const warn = Math.max(.46, .38 * 5 / real), a = .9 + r() * .6, b = 2.7 + r() * .6, need = 1.45 - Math.min(.3, lv * .04), looks = [[a, a + .65], [b, b + .65]];
  const st = t => { for (const [s, e] of looks) { if (t >= s && t < e) return 2; if (t >= s - warn && t < s) return 1; } return 0; }; let was = 0, bite = 0;
  return {
    word: 'かくせ！', hint: '押して食べる／先生が見たら離す', eat: 0, hold: false, st, need,
    tick(dt, t) {
      const s = st(t); if (this.ok === null && s !== was) { was = s; if (s === 1) this.se?.('notice'); }
      if (this.ok !== null || !this.hold) return; if (s === 2) { this.ok = false; this.se?.('gavel'); return; }
      this.eat += dt; if (this.eat > bite) { bite = this.eat + .4; this.se?.('eat'); } if (this.eat >= need) { this.ok = true; this.se?.('burp'); }
    },
    down() { this.hold = true; }, up() { this.hold = false; },
  };
});

const irero = game('irero', ({ r, lv }) => {
  const v = 1.3 + lv * .22, ph = r() * TAU, amp = Math.min(105, 60 + lv * 9), T = .42, mx = t => 180 + amp * Math.sin(t * v + ph); let d = null, now = 0;
  return {
    word: 'いれろ！', hint: '靴下を洗濯機へフリック', n: 0, need: lv > 3 ? 2 : 1, mx, T, fly: null, late: [],
    tick(dt, t) { now = t; const f = this.fly; if (f && t >= f.t + T) { this.fly = null; if (Math.abs(f.x + f.dx - mx(t)) < 50) { this.se?.('door'); if (++this.n >= this.need) { this.ok = true; this.se?.('wash'); } } else { this.late.push({ x: f.x + f.dx, t }); this.se?.('squish'); } } },
    down(x, y) { d = [x, y]; },
    up(x, y) { if (d && !this.fly && this.ok === null && d[1] - y > 40) { this.fly = { t: now, x: 180, dx: (x - d[0]) / (d[1] - y) * 300 }; this.se?.('throw'); } d = null; },
  };
});

const awasero = game('awasero', ({ r, lv }) => {
  const far = (x, y) => { const a = r() * TAU, d = 85 + r() * 45; return [clamp(x + Math.cos(a) * d, 70, 290), clamp(y + Math.sin(a) * d, 150, 470)]; };
  const P = [[180, 270], [180, 330], [180, 396], ...(lv > 3 ? [[180, 190]] : [])].map(([hx, hy], k) => ({ hx, hy, k, in: false }));
  for (const p of P) do [p.x, p.y] = far(p.hx, p.hy); while (dist(p.x, p.y, p.hx, p.hy) < 55);
  return {
    word: 'あわせろ！', hint: '顔のパーツを正しい場所へ運ぶ', P, g: null,
    down(x, y) { this.g = null; let m = 75; for (const p of P) if (!p.in && dist(x, y, p.x, p.y) < m) { m = dist(x, y, p.x, p.y); this.g = { p, dx: p.x - x, dy: p.y - y }; } if (this.g) this.se?.('paper'); },
    move(x, y) { const g = this.g; if (g) { g.p.x = clamp(x + g.dx, 20, 340); g.p.y = clamp(y + g.dy, 90, 540); } },
    up() { if (!this.g) return; const p = this.g.p; this.g = null; if (dist(p.x, p.y, p.hx, p.hy) < 28) { p.x = p.hx; p.y = p.hy; p.in = true; this.se?.('stick'); if (P.every(q => q.in)) { this.ok = true; this.se?.('laugh'); } } },
  };
});

export const MICROS = [tomero, nuke, yokero, osuna, fuke, sagase, renda, kire, tsume, kakuse, irero, awasero, ...list];
export const KINDS = MICROS.map(m => m.kind);
