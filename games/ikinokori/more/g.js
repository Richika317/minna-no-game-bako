// ネタ1個の入れ物。真顔のナレーション（オチ）と、ドット絵などの仕上げをまとめて面倒みる。
import { boil, R, fill, text, pixels, hex, clamp } from '../../../js/ink.js';
const PAL = { gb: [4, hex('0f380f 306230 8bac0f c4cf3a')], pix: [4, hex('17130f 5a3a28 a5683a f3bd90 fdfdf8 c9302a f2862e ffd92e 4ea84a 2d6f3a 2f8fd0 1f3f7a 8a4fb0 f5a9b3 9aa7b3 8ed0ee')], fax: [2, hex('101010 ffffff')], ao: [2, hex('102a6b 3f6fc4 dfeaff')], neon: [4, hex('0b0620 3a0f6b ff2e93 23e0e8 f8ff5a ffffff')], sepia: [2, hex('2a1a0c 7a5530 c9a56a f3e2b8')], aka: [2, hex('2a0508 d3202b f7e6cf')] };
export const LET = [['Yusei Magic', '#fff', '#17130f'], ['Reggae One', '#ffe34d', '#7a1420'], ['Potta One', '#fff', '#1f5f9a'], ['DotGothic16', '#fff', '#17130f'], ['Yuji Boku', '#17130f', '#fdf6e4'], ['Hachi Maru Pop', '#ff4f7a', '#fff'], ['Reggae One', '#e5342b', '#fff'], ['Potta One', '#ffe34d', '#2d5a2e']];
export const list = [];
export function g(id, word, hint, engine, draw, opt = {}) {
  const S = { ok: 'ok2', ng: 'ng2', ...opt.s };
  list.push({ id, kind: engine.kind, bot: engine.bot, tune: opt.m || 'box', make(a) {
    const o = engine.make(a); Object.assign(o, { word, hint, letter: LET[opt.l ?? 0], tune: opt.m || 'box', snd(k) { const n = S[k]; if (n) this.se?.(n); } });
    o.draw = function (c, t) {
      boil(t); c.save(); const f = PAL[opt.px]; if (f) pixels(c, 360, 560, f[0], f[1], q => { q.save(); draw(q, this, t); q.restore(); }); else draw(c, this, t); c.restore();
      if (this.pal && opt.pal) { const p = typeof opt.pal === 'function' ? opt.pal(this, t) : opt.pal; if (p) this.pal(c, p[0], p[1], p[2], this.ok === false ? 'miss' : this.ok ? 'win' : 'ok'); }
      const r = this.ok === null ? (t > 4.97 ? this.def : null) : this.ok, s = r === null ? '' : r ? opt.o : opt.n || 'だめだった。';
      if (s) { const n = [...s].length, z = Math.min(21, 338 / n); fill(c, R(0, 508, 360, 40), 'rgba(12,10,8,.86)', 0); text(c, s, 180, 529, z, '#fff', { font: 'Zen Kaku Gothic New' }); }
    };
    return o;
  } });
}
export const late = (o, t, d = .4) => o.ok === null ? 0 : clamp((t - o.at2) / d, 0, 1);
