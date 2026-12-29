// ミニゲーム12個。座標は 360x560、時間 t は 0〜5（UNITS）。
// make({r: 乱数, lv: 難しさ, real: 実際の秒数}) が1回分を返す。
//   ok: null=まだ / true=成功 / false=失敗   def: 時間切れのときの結果
//   tick(dt,t) draw(c,t) down(x,y) move(x,y) up(x,y)
export const W = 360, H = 560;
const INK = '#1d1a26', SKIN = '#ffcf9f', TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (x, y, a, b) => Math.hypot(x - a, y - b);

/* ---- 描画の道具 ---- */
function paint(c, fill, lw = 5) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
}
const ell = (c, x, y, a, b, f, lw, rot = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); paint(c, f, lw); };
const circ = (c, x, y, r, f, lw) => ell(c, x, y, r, r, f, lw);
const box = (c, x, y, w, h, r, f, lw) => { c.beginPath(); c.roundRect(x, y, w, h, r); paint(c, f, lw); };
const poly = (c, pts, f, lw) => { c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); paint(c, f, lw); };
const line = (c, pts, lw = 5, col = INK) => { c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.lineWidth = lw; c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
const arc = (c, x, y, r, a, b, lw = 5) => { c.beginPath(); c.arc(x, y, r, a, b); c.lineWidth = lw; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); };
const flat = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
function text(c, s, x, y, size, f = INK, outline) {
  c.font = `${size}px "Dela Gothic One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (outline) { c.lineWidth = size / 4; c.strokeStyle = outline; c.lineJoin = 'round'; c.strokeText(s, x, y); }
  c.fillStyle = f; c.fillText(s, x, y);
}
const at = (c, x, y, rot, s, fn) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); fn(); c.restore(); };
function rays(c, a, b, x = 180, y = 300) {
  flat(c, 0, 0, W, H, a); c.fillStyle = b;
  for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, 700, i * TAU / 12, (i + .5) * TAU / 12); c.fill(); }
}
function eyes(c, x, y, gap, r, mood) {
  for (const s of [-1, 1]) {
    const ex = x + s * gap;
    if (mood === 'shut') arc(c, ex, y - r / 2, r, .2, Math.PI - .2, 4);
    else if (mood === 'dead') { line(c, [[ex - r * .7, y - r * .7], [ex + r * .7, y + r * .7]], 4); line(c, [[ex + r * .7, y - r * .7], [ex - r * .7, y + r * .7]], 4); }
    else { circ(c, ex, y, r, '#fff', 4); circ(c, ex, y, r * .4, INK, 0); }
  }
}
export function pigeon(c, x, y, s, flip, col = '#8fa3bf') {
  at(c, x, y, 0, s, () => {
    if (flip) c.scale(-1, 1);
    line(c, [[-4, 18], [-4, 30]], 4, '#e8623d'); line(c, [[6, 18], [6, 30]], 4, '#e8623d');
    poly(c, [[-20, 2], [-40, -4], [-34, 14]], col, 4);
    ell(c, 0, 4, 25, 18, col, 4); ell(c, 18, -16, 11, 12, '#5fae9a', 4);
    poly(c, [[28, -18], [38, -13], [28, -10]], '#ffb92e', 3); circ(c, 20, -18, 2.6, INK, 0);
    c.beginPath(); c.arc(-4, 2, 12, .2, 2.6); paint(c, null, 3);
  });
}
function hen(c, x, y, s, flip) {
  at(c, x, y, 0, s, () => {
    if (flip) c.scale(-1, 1);
    line(c, [[-4, 18], [-4, 30]], 4, '#e8623d'); line(c, [[6, 18], [6, 30]], 4, '#e8623d');
    poly(c, [[-18, 0], [-38, -16], [-32, 12]], '#fff', 4);
    ell(c, 0, 4, 25, 18, '#fff', 4);
    for (const [a, b] of [[12, -29], [19, -32], [26, -28]]) circ(c, a, b, 5, '#ee3b2b', 3);
    ell(c, 18, -16, 11, 12, '#fff', 4);
    poly(c, [[28, -18], [38, -13], [28, -10]], '#ffb92e', 3); circ(c, 20, -18, 2.6, INK, 0); ell(c, 25, -3, 4, 6, '#ee3b2b', 3);
  });
}

/* ---- ミニゲーム ---- */
const tomero = {
  id: 'tomero', make({ r, lv }) {
    const pop = 1.3 + r() * 2.2, air = Math.max(.72, 1 - lv * .04), shake = .4 + r() * .6;
    const h = t => { const s = (t - pop) / air; return s < 0 || s > 1 ? 0 : 4 * s * (1 - s) * 250; };
    return {
      word: 'とめろ！', hint: 'パンが飛び出したらタップ', ok: null, def: false, pop, air, h, t: 0, got: 0,
      tick(dt, t) { this.t = t; if (this.ok === null && t > pop + air) this.ok = false; },
      down() { if (this.ok === null) { this.got = h(this.t); this.ok = this.got > 70; } },
      draw(c, t) {
        rays(c, '#ffd21f', '#ffc400'); flat(c, 0, 440, W, 120, '#e8623d'); line(c, [[0, 440], [W, 440]]);
        const hot = t > shake && t < pop ? Math.sin(t * 60) * (2 + 4 * Math.abs(Math.sin(t * 3))) : 0;
        const y = this.ok ? this.got : h(t);
        const toast = () => at(c, 180, 330 - y, y ? Math.sin(t * 9) * .15 : 0, 1, () => {
          c.beginPath(); c.moveTo(-44, 50); c.lineTo(-44, -10); c.arc(-26, -22, 24, Math.PI, -.6); c.arc(26, -22, 24, Math.PI + .6, 0); c.lineTo(44, 50); c.closePath(); paint(c, '#c8762b');
          box(c, -32, -22, 64, 62, 14, '#ffe0a3', 0); if (y) { eyes(c, 0, 4, 13, 8); circ(c, 0, 24, 5, INK, 0); }
        });
        toast();
        at(c, 180 + hot, 400, hot * .008, 1, () => {
          box(c, -100, -66, 200, 130, 34, '#bfe6f5'); box(c, -72, -74, 144, 18, 9, '#33425c', 4);
          eyes(c, 0, -14, 34, 15, hot ? '' : 'shut'); arc(c, 0, 14, 18, .3, Math.PI - .3); box(c, 88, -10, 24, 34, 8, '#ee3b2b', 4);
          box(c, -78, 62, 26, 12, 4, INK, 0); box(c, 52, 62, 26, 12, 4, INK, 0);
        });
        if (hot) for (const s of [-1, 1]) line(c, [[180 + s * 124, 360], [180 + s * 140, 346]], 5);
        if (this.ok) at(c, 180, 330 - y, 0, 1, () => { ell(c, -58, 14, 16, 26, SKIN); ell(c, 58, 14, 16, 26, SKIN); });
      },
    };
  },
};

const nuke = {
  id: 'nuke', make({ r, lv }) {
    const w = Math.max(.11, .2 - lv * .012), z = .38 + r() * .35, X = 180, Y = 318;
    return {
      word: 'ぬけ！', hint: '下に引っぱって、緑でキープ', ok: null, def: false, z, w, hold: 0, f: 0, d: null, x: X,
      tick(dt) {
        if (this.ok !== null) return;
        if (this.f > z + w + .06) { this.ok = false; return; }
        this.hold = this.f >= z && this.f <= z + w ? this.hold + dt : Math.max(0, this.hold - dt);
        if (this.hold > .7) this.ok = true;
      },
      down(x, y) { if (y > 240) this.d = [x, y]; },
      move(x, y) { if (this.d && this.ok === null) { this.f = clamp((y - this.d[1]) / 210, 0, 1.1); this.x = X + clamp(x - this.d[0], -40, 40); } },
      up() { this.d = null; if (this.ok === null) this.f = 0; },
      draw(c, t) {
        flat(c, 0, 0, W, H, '#7fd4f0'); for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) circ(c, 30 + i * 60 + (j % 2) * 30, 30 + j * 62, 7, '#6cc6e6', 0);
        const j = this.f > .1 && this.ok === null ? Math.sin(t * 70) * this.f * 4 : 0;
        at(c, 180 + j, 0, 0, 1, () => {
          box(c, -170, 450, 340, 160, 60, '#3d5a9e'); poly(c, [[-30, 440], [30, 440], [0, 500]], '#fff');
          ell(c, -140, 270, 24, 34, SKIN); ell(c, 140, 270, 24, 34, SKIN);
          box(c, -140, 80, 280, 380, 120, SKIN);
          for (const s of [-1, 0, 1]) { c.beginPath(); c.moveTo(s * 50, 84); c.quadraticCurveTo(s * 60 + 30, 50, s * 60 + 50, 92); paint(c, null, 7); }
          eyes(c, 0, 195, 58, 30, this.ok === false ? 'dead' : this.f > .25 ? 'shut' : '');
          line(c, [[-92, 145 - this.f * 14], [-34, 152]], 12); line(c, [[92, 145 - this.f * 14], [34, 152]], 12);
          ell(c, 0, 280, 46, 38, '#ffb27a'); ell(c, -18, 300, 12, 10, INK, 0); ell(c, 18, 300, 12, 10, INK, 0);
          this.ok ? arc(c, 0, 350, 46, .2, Math.PI - .2, 7) : ell(c, 0, 386, 34, 10 + this.f * 22, '#a8293a');
        });
        const len = 40 + this.f * 210;
        if (this.ok === true) line(c, [[250, 420], [262, 460], [250, 500], [268, 530]], 6);
        else if (this.ok === false) { line(c, [[198, 300], [200, 322]], 6); line(c, [[210, 480], [218, 510]], 6); }
        else line(c, [[198, 300], [198 + (this.x - 180) * .5 + Math.sin(t * 8) * (this.f ? 0 : 5), 300 + len / 2], [198 + (this.x - 180), 300 + len]], 6);
        box(c, 318, 90, 26, 330, 13, '#fff'); const g = v => 416 - v * 320;
        box(c, 321, g(z + w), 20, w * 320, 4, '#35c26b', 0); flat(c, 321, 94, 20, Math.max(0, g(z + w + .06) - 94), '#ee3b2b');
        poly(c, [[316, g(Math.min(1, this.f))], [298, g(Math.min(1, this.f)) - 11], [298, g(Math.min(1, this.f)) + 11]], '#ffd21f', 4);
      },
    };
  },
};

const yokero = {
  id: 'yokero', make({ r, lv }) {
    const n = Math.min(10, 5 + lv), tubs = Array.from({ length: n }, (_, i) => ({ t: .3 + i * 3.4 / (n - 1), x: 40 + r() * 280, aim: i % 2 === 0 }));
    return {
      word: 'よけろ！', hint: '指をすべらせて左右によける', ok: null, def: true, x: 180, tx: 180, t: 0, tubs,
      y(b, t) { return -40 + ((t - b.t) / 1.15) ** 2 * 540; },
      tick(dt, t) {
        this.t = t; if (this.ok === false) return;
        this.x += clamp(this.tx - this.x, -900 * dt, 900 * dt);
        for (const b of tubs) {
          if (t < b.t) continue;
          if (b.aim) { b.x = clamp(this.x, 40, 320); b.aim = false; }
          const y = this.y(b, t); if (y > 395 && y < 480 && Math.abs(b.x - this.x) < 48) { this.ok = false; b.hit = t; }
        }
      },
      down(x) { this.tx = clamp(x, 30, 330); }, move(x) { this.tx = clamp(x, 30, 330); },
      draw(c, t) {
        flat(c, 0, 0, W, H, '#ff9ec4'); for (let i = 0; i < 6; i++) flat(c, i * 72, 0, 36, 500, '#ff8bb8');
        flat(c, 0, 500, W, 60, '#a86a3a'); line(c, [[0, 500], [W, 500]]);
        for (const b of tubs) if (t >= b.t && this.y(b, t) < 480) ell(c, b.x, 503, 34, 7, 'rgba(29,26,38,.3)', 0);
        at(c, this.x, 440, clamp((this.tx - this.x) / 300, -.3, .3), 1, () => {
          line(c, [[-14, 40], [-16, 60]], 8); line(c, [[14, 40], [16, 60]], 8); box(c, -28, -4, 56, 50, 16, '#fff');
          line(c, [[0, 0], [0, 44]], 4); circ(c, 0, -26, 32, SKIN); flat(c, -30, -48, 60, 10, '#ee3b2b');
          eyes(c, 0, -26, 12, 8, this.ok === false ? 'dead' : ''); ell(c, 0, -6, 8, this.ok === false ? 3 : 6, INK, 0);
        });
        for (const b of tubs) {
          if (t < b.t) continue; const y = b.hit ? 388 : this.y(b, t); if (y > 640) continue;
          at(c, b.x, y, b.hit ? .2 : 0, 1, () => { poly(c, [[-42, -18], [42, -18], [32, 20], [-32, 20]], '#ffd21f'); ell(c, 0, -18, 42, 9, '#ffe98a', 4); });
          if (b.hit) text(c, 'ゴーン', b.x < 180 ? b.x + 80 : b.x - 80, 340, 34, '#fff', INK);
        }
      },
    };
  },
};

const osuna = {
  id: 'osuna', make({ r, lv }) {
    const press = lv > 0 && r() < .35, a = r() * TAU, amp = Math.min(60, lv * 12), msgs = ['おして♡', 'ちょっとだけ', 'いまなら無料', '押すと褒めるよ', 'みんな押してる'];
    const s = Math.floor(r() * 5);
    return {
      word: press ? 'おせ！' : 'おすな！', hint: press ? 'こんどは押す' : 'ぜったいに押さない', ok: null, def: !press, press, bx: 180, by: 320,
      tick(dt, t) { this.bx = 180 + Math.sin(t * 2 + a) * amp; this.by = 320 + Math.cos(t * 2.6 + a) * amp * .6; },
      down(x, y) { if (this.ok === null && dist(x, y, this.bx, this.by) < 105) this.ok = press; },
      draw(c, t) {
        rays(c, press ? '#35c26b' : '#8a5cf0', press ? '#2eb25f' : '#7d4fe3');
        const p = this.ok !== null, puls = 1 + Math.sin(t * 9) * .04;
        at(c, this.bx, this.by, 0, puls, () => {
          ell(c, 0, 44, 122, 62, '#fff'); ell(c, 0, 34, 98, 48, '#9b1c1c'); if (!p) box(c, -98, -10, 196, 46, 0, '#c92a2a', 0);
          if (!p) { line(c, [[-98, -10], [-98, 34]]); line(c, [[98, -10], [98, 34]]); }
          ell(c, 0, p ? 26 : -10, 98, 48, '#ff4b3a'); ell(c, -34, p ? 10 : -26, 22, 9, '#ff9c8f', 0);
        });
        if (!p) { const m = msgs[(s + Math.floor(t / 1.25)) % 5]; box(c, 46, 120, 268, 70, 30, '#fff'); poly(c, [[166, 188], [200, 188], [180, 216]], '#fff', 5); flat(c, 164, 180, 36, 9, '#fff'); text(c, press ? 'いまだけ本気' : m, 180, 156, 28); }
        else text(c, this.ok ? 'えらい' : 'おしたね？', 180, 156, 46, '#fff', INK);
      },
    };
  },
};

const fuke = {
  id: 'fuke', make({ r, lv }) {
    const X = 40, Y = 110, S = 28, need = Math.min(.82, .68 + lv * .015), g = new Uint8Array(120), kind = Math.floor(r() * 3);
    let last = null;
    return {
      word: 'ふけ！', hint: 'こすって、くもりをとる', ok: null, def: false, rate: 0, X, Y, S, g,
      rub(x, y) {
        const p = last || [x, y], n = Math.ceil(dist(x, y, ...p) / 10) || 1; last = [x, y];
        for (let k = 1; k <= n; k++) { const a = p[0] + (x - p[0]) * k / n, b = p[1] + (y - p[1]) * k / n; for (let i = 0; i < 120; i++) if (!g[i] && dist(a, b, X + (i % 10 + .5) * S, Y + ((i / 10 | 0) + .5) * S) < 36) g[i] = 1; }
        this.rate = g.reduce((s, v) => s + v, 0) / 120; if (this.rate >= need) this.ok = true;
      },
      tick() {}, down(x, y) { last = null; this.rub(x, y); }, move(x, y) { if (last) this.rub(x, y); }, up() { last = null; },
      draw(c, t) {
        flat(c, 0, 0, W, H, '#e8623d'); for (let j = 0; j < 10; j++) for (let i = 0; i < 5; i++) box(c, i * 90 - (j % 2) * 45, j * 58, 86, 54, 4, '#f0764f', 0);
        c.save(); c.beginPath(); c.rect(X, Y, 280, 336); c.clip(); flat(c, X, Y, 280, 336, '#2b3f77'); circ(c, 270, 170, 26, '#ffe98a', 0);
        const y = 330 + Math.sin(t * 5) * 6;
        if (kind === 0) { poly(c, [[95, y - 90], [105, y - 170], [160, y - 110]], '#ff9f43'); poly(c, [[265, y - 90], [255, y - 170], [200, y - 110]], '#ff9f43'); circ(c, 180, y, 100, '#ff9f43'); eyes(c, 180, y - 15, 40, 24); poly(c, [[168, y + 20], [192, y + 20], [180, y + 34]], INK, 0); for (const s of [-1, 1]) for (const k of [0, 18]) line(c, [[180 + s * 50, y + 26 + k], [180 + s * 94, y + 18 + k * 1.4]], 4); }
        else if (kind === 1) { circ(c, 180, y, 104, SKIN); c.beginPath(); c.arc(180, y - 10, 104, Math.PI, 0); paint(c, '#5b3b8c'); eyes(c, 180, y + 12, 42, 28); ell(c, 180, y + 70, 40, 18, '#a8293a'); ell(c, 180, y + 78, 20, 10, '#ff8fa3', 0); }
        else { c.beginPath(); c.arc(180, y - 20, 95, Math.PI, 0); c.lineTo(275, 480); c.lineTo(85, 480); c.closePath(); paint(c, '#fff'); eyes(c, 180, y - 20, 36, 20); ell(c, 180, y + 38, 18, 26, INK, 0); }
        c.restore();
        for (let i = 0; i < 120; i++) if (!g[i]) flat(c, X + i % 10 * S, Y + (i / 10 | 0) * S, S + 1, S + 1, (i % 10 + (i / 10 | 0)) % 2 ? '#dcecf2' : '#d3e6ee');
        c.beginPath(); c.rect(X, Y, 280, 336); paint(c, null, 14); box(c, 24, 446, 312, 26, 6, '#fff');
        if (last) at(c, last[0], last[1], .2, 1, () => box(c, -34, -26, 68, 52, 12, '#ffd21f'));
      },
    };
  },
};

const sagase = {
  id: 'sagase', make({ r, lv }) {
    const cols = 4 + (lv > 2), rows = Math.min(7, 4 + Math.ceil(lv / 2)), n = cols * rows, hit = Math.floor(r() * n), bad = new Set();
    const b = Array.from({ length: n }, (_, i) => ({ x: (i % cols + .5) * 340 / cols + 10 + (r() - .5) * 14, y: 120 + (Math.floor(i / cols) + .5) * 390 / rows + (r() - .5) * 14, f: r() < .5, p: r() * 6 }));
    const s = cols > 4 ? .82 : 1;
    return {
      word: 'さがせ！', hint: 'ニワトリをタップ', ok: null, def: false, b, hit,
      tick() {},
      down(x, y) { if (this.ok !== null) return; let k = 0; b.forEach((o, i) => { if (dist(x, y, o.x, o.y) < dist(x, y, b[k].x, b[k].y)) k = i; }); if (dist(x, y, b[k].x, b[k].y) > 44) return; this.ok = k === hit; if (k !== hit) bad.add(k); },
      draw(c, t) {
        flat(c, 0, 0, W, H, '#ffe07a'); for (let i = 0; i < 9; i++) line(c, [[0, 110 + i * 58], [W, 96 + i * 58]], 3, '#f2cb55');
        b.forEach((o, i) => { const y = o.y - Math.abs(Math.sin(t * 5 + o.p)) * 7; if (this.ok !== null && i === hit) circ(c, o.x, o.y, 40, '#fff', 6); (i === hit ? hen : pigeon)(c, o.x, y, s, o.f); if (bad.has(i)) eyes(c, o.x, o.y, 20, 18, 'dead'); });
      },
    };
  },
};

const renda = {
  id: 'renda', make({ lv, real }) {
    const need = Math.round(real * Math.min(5.8, 4 + lv * .3)); let last = -9, now = 0;
    return {
      word: 'れんだ！', hint: 'たたきまくって社長を起こす', ok: null, def: false, n: 0, need,
      tick(dt, t) { now = t; }, down() { if (this.ok === null) { last = now; if (++this.n >= need) this.ok = true; } },
      draw(c, t) {
        flat(c, 0, 0, W, H, '#5b6ee0'); for (let i = 0; i < 20; i++) circ(c, (i * 97) % 360, (i * 53) % 260, 3, '#fff', 0);
        flat(c, 0, 400, W, 160, '#8d5a3b'); line(c, [[0, 400], [W, 400]]);
        const k = Math.max(0, 1 - (t - last) * 8), up = this.ok;
        box(c, 20, 270, 320, 190, 24, '#a86a3a'); box(c, 50, 300, 260, 90, 40, '#fff');
        at(c, 180 + Math.sin(t * 90) * k * 8, up ? 240 : 310, 0, 1, () => {
          circ(c, 0, 0, 72, SKIN); c.beginPath(); c.arc(0, -4, 72, Math.PI * 1.08, Math.PI * 1.92); paint(c, '#c9c9d6'); eyes(c, 0, 6, 28, 17, up ? '' : 'shut');
          c.beginPath(); c.ellipse(-18, 36, 20, 8, -.2, 0, TAU); c.ellipse(18, 36, 20, 8, .2, 0, TAU); paint(c, '#c9c9d6', 4);
          if (up) ell(c, 0, 54, 14, 12, '#a8293a', 4); else if (!k) circ(c, 26, 30, 10 + Math.sin(t * 4) * 8, '#bfe6f5', 3);
        });
        box(c, 30, 370, 300, 150, 30, '#ee3b2b'); for (let i = 0; i < 5; i++) circ(c, 70 + i * 55, 445, 14, '#ff8a7d', 0);
        if (k) { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(c, [[180 + Math.cos(a) * 95, 310 + Math.sin(a) * 95], [180 + Math.cos(a) * 125, 310 + Math.sin(a) * 125]], 7, '#ffd21f'); } }
        if (!up) for (let i = 0; i < 3; i++) text(c, 'Z', 262 + i * 26, 236 - i * 40 + Math.sin(t * 3 + i) * 6, 26 + i * 9, '#fff');
        box(c, 40, 118, 280, 32, 16, '#fff'); if (this.n) box(c, 44, 122, Math.max(24, 272 * Math.min(1, this.n / need)), 24, 12, '#ffd21f', 0);
        if (up) text(c, '遅刻だ！', 180, 190, 40, '#fff', INK);
      },
    };
  },
};

const kire = {
  id: 'kire', make({ r, lv }) {
    const dk = 3 + Math.min(2, Math.floor(lv / 3)), ct = 1 + (lv > 2), n = dk + ct, order = Array.from({ length: n }, (_, i) => i < ct);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const fly = 1.6, items = order.map((cat, i) => ({ cat, t: .1 + i * 3.1 / (n - 1), x: 70 + r() * 220, v: (r() - .5) * 120, h: 330 + r() * 90, cut: 0 }));
    let p = null, trail = [], now = 0;
    const pos = (o, t) => { const s = (t - o.t) / fly; return [o.x + o.v * s, 600 - 4 * o.h * s * (1 - s)]; };
    return {
      word: 'きれ！', hint: '大根だけスワイプで切る', ok: null, def: false, items, pos, fly,
      tick(dt, t) { now = t; trail = trail.filter(q => t - q[2] < .18); if (this.ok === null && items.some(o => !o.cat && !o.cut && t > o.t + fly)) this.ok = false; },
      down(x, y) { p = [x, y]; },
      move(x, y) {
        if (!p) return; trail.push([x, y, now]);
        const [a, b] = p, dx = x - a, dy = y - b, L = dx * dx + dy * dy; if (L < 64) return; p = [x, y]; if (this.ok !== null) return;
        for (const o of items) {
          if (o.cut || now < o.t || now > o.t + fly) continue;
          const [ox, oy] = pos(o, now), k = clamp(((ox - a) * dx + (oy - b) * dy) / L, 0, 1);
          if (dist(ox, oy, a + dx * k, b + dy * k) < (o.cat ? 30 : 44)) { o.cut = now; if (o.cat) this.ok = false; }
        }
        if (this.ok === null && items.every(o => o.cat || o.cut)) this.ok = true;
      },
      up() { p = null; },
      draw(c, t) {
        rays(c, '#22b8a6', '#1ca795'); flat(c, 0, 500, W, 60, '#ffd21f'); line(c, [[0, 500], [W, 500]]);
        for (const o of items) {
          if (t < o.t || (!o.cut && t > o.t + fly)) continue;
          if (o.cat) { const [x, y] = pos(o, o.cut || t); at(c, x, y, Math.sin(t * 6) * .3, 1, () => { ell(c, 0, 30, 24, 28, '#33364d'); poly(c, [[-30, -14], [-28, -44], [-6, -26]], '#33364d'); poly(c, [[30, -14], [28, -44], [6, -26]], '#33364d'); circ(c, 0, -6, 30, '#33364d'); eyes(c, 0, -8, 12, 9, o.cut ? 'dead' : ''); circ(c, 0, 6, 4, '#ff9ec4', 0); }); if (o.cut) text(c, 'ニャー！', 180, 200, 44, '#fff', INK); continue; }
          const s = o.cut ? t - o.cut : 0; if (s > .9) continue; const [x, y] = pos(o, o.cut || t);
          for (const k of o.cut ? [-1, 1] : [0]) at(c, x + k * s * 130, y + s * s * 500, (t - s) * 2 + k * s * 4, 1, () => {
            c.save(); if (k) { c.beginPath(); c.rect(-60, k < 0 ? -110 : 0, 120, 112); c.clip(); }
            for (const q of [-14, 0, 14]) ell(c, q, -62, 9, 26, '#35c26b', 4, q * .03);
            c.beginPath(); c.moveTo(-26, -40); c.quadraticCurveTo(0, -56, 26, -40); c.quadraticCurveTo(28, 20, 0, 66); c.quadraticCurveTo(-28, 20, -26, -40); paint(c, '#fff');
            line(c, [[-14, -10], [-4, -10]], 3, '#c9d6d2'); line(c, [[4, 14], [14, 14]], 3, '#c9d6d2'); c.restore();
          });
        }
        if (trail.length > 1) { line(c, trail, 14, '#fff'); line(c, trail, 5, '#ff4b3a'); }
      },
    };
  },
};

const tsume = {
  id: 'tsume', make({ r, lv }) {
    const v = 2.6 + lv * .22, ph = r() * TAU, base = 462, th = 44, kinds = ['#ff7a5c', '#fff3dc', '#ffc93c'];
    const X = t => 180 + 125 * Math.sin(t * v + ph);
    const sushi = (c, x, y, k, rot = 0) => at(c, x, y, rot, 1, () => { box(c, -40, -16, 80, 34, 15, '#fff'); c.beginPath(); c.roundRect(-50, -26, 100, 24, [16, 16, 8, 8]); paint(c, kinds[k % 3]); for (const q of [-22, 4, 28]) line(c, [[q, -20], [q - 8, -8]], 3, 'rgba(255,255,255,.7)'); });
    return {
      word: 'つめ！', hint: 'タップで落として3つ積む', ok: null, def: false, stack: [], drop: null, wait: 0, X, now: 0, lost: [],
      top() { return this.stack.length ? this.stack.at(-1) : 180; },
      tick(dt, t) {
        this.now = t; this.wait -= dt; const d = this.drop; if (!d) return; d.y += 1700 * dt;
        const y = base - this.stack.length * th;
        if (d.y >= y) { this.drop = null; this.wait = .12; if (Math.abs(d.x - this.top()) < (this.stack.length ? 40 : 62)) { this.stack.push(d.x); if (this.stack.length === 3) this.ok = true; } else this.lost.push({ x: d.x, y, t, s: Math.sign(d.x - this.top()) }); }
      },
      down() { if (!this.drop && this.wait <= 0 && this.ok === null) this.drop = { x: X(this.now), y: 170 }; },
      draw(c, t) {
        flat(c, 0, 0, W, H, '#ee3b2b'); for (let j = 0; j < 12; j++) for (let i = 0; i < 8; i++) arc(c, i * 52 + (j % 2) * 26, j * 40 + 100, 22, Math.PI, 0, 0.01);
        c.globalAlpha = .18; for (let j = 0; j < 13; j++) for (let i = -1; i < 8; i++) { c.beginPath(); c.arc(i * 52 + (j % 2) * 26, j * 36 + 90, 24, Math.PI, 0); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); } c.globalAlpha = 1;
        flat(c, 0, 505, W, 55, '#f3d19c'); line(c, [[0, 505], [W, 505]]); ell(c, 180, 492, 92, 14, '#2aa7ff');
        this.stack.forEach((x, i) => sushi(c, x, base - i * th, i));
        for (const o of this.lost) { const s = t - o.t; sushi(c, o.x + o.s * s * 120, o.y + s * s * 700, this.stack.length, o.s * s * 5); }
        if (this.drop) sushi(c, this.drop.x, this.drop.y, this.stack.length);
        if (!this.ok) { const x = X(t); line(c, [[x, 0], [x, 120]], 7); if (!this.drop) sushi(c, x, 170, this.stack.length); line(c, [[x - 48, 172], [x - 54, 134], [x, 118], [x + 54, 134], [x + 48, 172]], 8); }
        else text(c, 'へいお待ち', 180, 220, 42, '#fff', INK);
      },
    };
  },
};

const kakuse = {
  id: 'kakuse', make({ r, lv, real }) {
    // 予告は速くなっても実時間で 0.36 秒を下回らない
    const warn = Math.max(.46, .38 * 5 / real), a = .9 + r() * .6, b = 2.7 + r() * .6, need = 1.45 - Math.min(.3, lv * .04), looks = [[a, a + .65], [b, b + .65]];
    const st = t => { for (const [s, e] of looks) { if (t >= s && t < e) return 2; if (t >= s - warn && t < s) return 1; } return 0; };
    return {
      word: 'かくせ！', hint: '押して食べる／先生が見たら離す', ok: null, def: false, eat: 0, hold: false, st, need,
      tick(dt, t) { if (this.ok !== null) return; if (this.hold) { if (st(t) === 2) { this.ok = false; return; } this.eat += dt; if (this.eat >= need) this.ok = true; } },
      down() { this.hold = true; }, up() { this.hold = false; },
      draw(c, t) {
        const s = this.ok === false ? 2 : this.ok ? 0 : st(t), eat = this.hold && this.ok === null;
        flat(c, 0, 0, W, H, '#f6e3b8'); box(c, 20, 96, 320, 170, 6, '#23694f', 10); text(c, '2 + 3 = 7', 104, 150, 24, '#e6f5ec');
        at(c, 255, 230, 0, 1, () => {
          box(c, -40, 10, 80, 110, 20, '#7a4fd0');
          if (s === 2) { circ(c, 0, -24, 42, SKIN); c.beginPath(); c.arc(0, -30, 42, Math.PI, 0); paint(c, '#4a2f22'); eyes(c, 0, -20, 17, 13); line(c, [[-30, -44], [-6, -34]], 6); line(c, [[30, -44], [6, -34]], 6); ell(c, 0, 4, 12, 6, '#a8293a', 4); }
          else { circ(c, 0, -24, 42, '#4a2f22'); circ(c, 0, -62, 16, '#4a2f22'); line(c, [[-36, 40], [-66, -6 + Math.sin(t * 12) * 6]], 12, SKIN); }
          if (s === 1) text(c, '！', 0, -104, 60, '#ee3b2b', '#fff');
        });
        box(c, 24, 420, 312, 150, 14, '#c98a4b');
        at(c, 140, 380 + (eat ? Math.sin(t * 30) * 4 : 0), 0, 1, () => { box(c, -44, 30, 88, 60, 20, '#2f4a86'); circ(c, 0, 0, 46, SKIN); c.beginPath(); c.arc(0, -6, 46, Math.PI, 0); paint(c, INK); eyes(c, 0, 6, 16, 9, this.ok === false ? 'dead' : ''); eat ? ell(c, 0, 28, 13, 6 + 5 * Math.sin(t * 30), '#a8293a', 4) : line(c, [[-8, 28], [8, 28]], 4); });
        if (eat || this.ok === false) { box(c, 82, 440, 130, 70, 12, '#ee3b2b'); box(c, 92, 450, 110, 50, 6, '#fff', 3); const left = 1 - this.eat / need; flat(c, 94, 452, 106 * left, 46, '#fff7e6'); if (left > .5) circ(c, 147, 475, 11, '#ee3b2b', 0); circ(c, 186, 475, 8, '#ffd21f', 0); }
        else { poly(c, [[74, 500], [92, 436], [212, 436], [226, 500]], '#2aa7ff'); text(c, 'さんすう', 150, 470, 24, '#fff'); }
        box(c, 236, 450, 80, 24, 12, '#fff', 4); box(c, 239, 453, Math.max(14, 74 * Math.min(1, this.eat / need)), 18, 9, '#35c26b', 0);
        if (this.ok) text(c, 'ごちそうさま', 180, 330, 36, '#fff', INK);
      },
    };
  },
};

const irero = {
  id: 'irero', make({ r, lv }) {
    const need = lv > 3 ? 2 : 1, v = 1.3 + lv * .22, ph = r() * TAU, amp = Math.min(105, 60 + lv * 9), T = .42;
    const mx = t => 180 + amp * Math.sin(t * v + ph);
    let d = null, now = 0;
    const sock = (c, x, y, rot, s) => at(c, x, y, rot, s, () => { c.beginPath(); c.moveTo(-18, -46); c.lineTo(18, -46); c.lineTo(18, 4); c.lineTo(46, 20); c.quadraticCurveTo(58, 44, 30, 44); c.lineTo(-4, 34); c.quadraticCurveTo(-18, 28, -18, 4); c.closePath(); paint(c, '#fff'); box(c, -20, -50, 40, 16, 5, '#ee3b2b', 4); line(c, [[-16, -20], [16, -20]], 5, '#2aa7ff'); });
    return {
      word: 'いれろ！', hint: '靴下を洗濯機へフリック', ok: null, def: false, n: 0, need, mx, T, fly: null, late: [],
      tick(dt, t) {
        now = t; const f = this.fly; if (!f) return;
        if (t >= f.t + T) { this.fly = null; if (Math.abs(f.x + f.dx - mx(t)) < 50) { if (++this.n >= need) this.ok = true; } else this.late.push({ x: f.x + f.dx, t }); }
      },
      down(x, y) { d = [x, y]; },
      up(x, y) { if (d && !this.fly && this.ok === null && d[1] - y > 40) this.fly = { t: now, x: 180, dx: (x - d[0]) / (d[1] - y) * 300 }; d = null; },
      draw(c, t) {
        flat(c, 0, 0, W, H, '#bfe6f5'); for (let i = 0; i < 7; i++) line(c, [[i * 60, 0], [i * 60, 300]], 3, '#a5d8ec'); for (let i = 0; i < 6; i++) line(c, [[0, i * 60], [W, i * 60]], 3, '#a5d8ec');
        flat(c, 0, 300, W, 260, '#ff9ec4'); line(c, [[0, 300], [W, 300]]);
        at(c, mx(t), 210, this.ok ? Math.sin(t * 40) * .04 : 0, 1, () => { box(c, -72, -86, 144, 168, 16, '#fff'); box(c, -60, -76, 120, 24, 6, '#dfe5ee', 3); circ(c, 44, -64, 7, '#ee3b2b', 3); circ(c, 0, 14, 52, '#dfe5ee'); circ(c, 0, 14, 38, '#2b3f77'); if (this.ok) at(c, 0, 14, t * 14, 1, () => ell(c, 12, 0, 18, 10, '#fff', 3)); });
        for (const o of this.late) { const s = t - o.t; if (s < 1) sock(c, o.x, 230 + s * 180, s * 8, .6); }
        if (this.fly) { const s = clamp((t - this.fly.t) / T, 0, 1); sock(c, 180 + this.fly.dx * s, 460 - 236 * s, s * 9, 1 - s * .45); }
        else if (!this.ok) { sock(c, 180, 460, 0, 1.1); const k = (t * 1.6) % 1; line(c, [[166, 385 - k * 30], [180, 371 - k * 30], [194, 385 - k * 30]], 7); }
        if (need > 1 && !this.ok) text(c, `あと${need - this.n}`, 310, 500, 30, '#fff', INK);
      },
    };
  },
};

const awasero = {
  id: 'awasero', make({ r, lv }) {
    const far = (x, y) => { const a = r() * TAU, d = 85 + r() * 45; return [clamp(x + Math.cos(a) * d, 70, 290), clamp(y + Math.sin(a) * d, 150, 470)]; };
    const P = [
      { hx: 180, hy: 262, d: c => { eyes(c, 0, 0, 42, 22); line(c, [[-66, -32], [-24, -30]], 9); line(c, [[66, -32], [24, -30]], 9); } },
      { hx: 180, hy: 318, d: c => ell(c, 0, 0, 20, 24, '#ffb27a') },
      { hx: 180, hy: 374, d: c => { ell(c, 0, 0, 42, 17, '#ee3b2b'); line(c, [[-40, 0], [40, 0]], 4); } },
    ];
    if (lv > 3) P.push({ hx: 180, hy: 190, d: c => { c.beginPath(); c.ellipse(0, 16, 104, 58, 0, Math.PI, 0); c.closePath(); paint(c, '#4a2f22'); } });
    for (const p of P) { do [p.x, p.y] = far(p.hx, p.hy); while (dist(p.x, p.y, p.hx, p.hy) < 55); p.in = false; }
    let g = null;
    return {
      word: 'あわせろ！', hint: 'パーツを正しい場所へ運ぶ', ok: null, def: false, P,
      tick() {},
      down(x, y) { g = null; let m = 75; for (const p of P) if (!p.in && dist(x, y, p.x, p.y) < m) { m = dist(x, y, p.x, p.y); g = { p, dx: p.x - x, dy: p.y - y }; } },
      move(x, y) { if (g) { g.p.x = clamp(x + g.dx, 20, 340); g.p.y = clamp(y + g.dy, 90, 540); } },
      up() { if (!g) return; const p = g.p; g = null; if (dist(p.x, p.y, p.hx, p.hy) < 28) { p.x = p.hx; p.y = p.hy; p.in = true; if (P.every(q => q.in)) this.ok = true; } },
      draw(c, t) {
        flat(c, 0, 0, W, H, '#2aa7ff'); for (let i = -6; i < 12; i++) line(c, [[i * 60, 0], [i * 60 + 300, 560]], 18, '#46b4ff');
        box(c, 34, 104, 292, 400, 8, '#fff'); flat(c, 54, 124, 252, 330, '#ffd9e6');
        c.save(); c.beginPath(); c.rect(54, 124, 252, 330); c.clip(); box(c, 90, 420, 180, 90, 30, '#33364d'); box(c, 84, 160, 192, 260, 90, SKIN); if (lv <= 3) { c.beginPath(); c.ellipse(180, 206, 104, 58, 0, Math.PI, 0); c.closePath(); paint(c, '#4a2f22'); } c.restore();
        for (const p of P) if (!p.in) { c.setLineDash([5, 9]); ell(c, p.hx, p.hy, 30, 18, null, 3); c.setLineDash([]); }
        for (const p of [...P].reverse()) at(c, p.x, p.y, p.in || g?.p === p ? 0 : Math.sin(t * 5 + p.hy) * .12, g?.p === p ? 1.1 : 1, () => p.d(c));
        text(c, '証明写真', 180, 480, 22);
      },
    };
  },
};

export const MICROS = [tomero, nuke, yokero, osuna, fuke, sagase, renda, kire, tsume, kakuse, irero, awasero];
