// ゲーム1「いきのこり5秒」。画面と入力の担当。進行は rules.js、ルールは micro.js、絵は art.js。
import { MICROS, KINDS, W, H } from './micro.js';
import { pigeon } from './art.js';
import * as R from './rules.js';
import { plan, AFTER } from './cameo.js';
import { boil, E, fill, brush, scribble, at, text, heart, mark, clamp, hash, R as rect } from '../../js/ink.js';
import { box } from '../../js/box.js';
import { head, picture } from '../../js/photo.js';
import { play, hush, bgm } from '../../js/sound.js';

const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const OJAMA = [['hato', 'ハト'], ['yure', 'ゆらす'], ['sumi', 'スミ']];
function makeMicro(m) {
  const g = MICROS[R.pickMicro(m.seed, m.n, MICROS.length, KINDS)], t = R.times(m.n), o = g.make({ r: R.rng(m.seed, m.n), lv: R.levelOf(m.n), real: t.play / 1000 });
  o.id = g.id; o.clock = 0; return o;
}
function run(o, t) { while (o.clock < t - 1e-6) { const dt = Math.min(1 / 60, t - o.clock); o.clock += dt; o.tick(dt, o.clock); } }
const outcome = o => o.ok === null ? o.def : o.ok, cpuWins = (skill, n) => Math.random() < Math.max(.35, skill - R.levelOf(n) * .04);

export default {
  id: 'ikinokori', title: 'いきのこり5秒', tag: `5秒のミニゲームが${MICROS.length}種類。4回ミスしたら負け`,
  min: 2, max: 12, newMatch: R.newMatch, ranking: R.ranking, unit: r => `${r.rounds}回戦`,
  cover(c, t) { // ゲーム選択で流す見本
    const k = Math.floor(t / 2.4), g = MICROS[k * 5 % MICROS.length], s = (this._k === k ? this._o : (this._k = k, this._o = Object.assign(g.make({ r: R.rng(k, 3), lv: 0, real: 5 }), { clock: 0 })));
    run(s, Math.min(4.9, (t % 2.4) * 1.5)); s.draw(c, s.clock);
  },

  mount(root, { net, room, uid, solo, who, cast = () => [] }) {
    root.innerHTML = '<div class="iki"><canvas class="hud"></canvas><div class="stage"><canvas class="game"></canvas></div><canvas class="fuse"></canvas><div class="ojama" hidden></div></div>';
    const $ = s => root.querySelector(s), cv = $('.game'), c = cv.getContext('2d'), hud = $('.hud'), fuse = $('.fuse'), oj = $('.ojama'), hc = hud.getContext('2d'), fc = fuse.getContext('2d');
    let raf, key = '', o = null, sent = false, settling = 0, lastOk = null, okAt = 0, lastTick = 0, seen = {}, sentOj = false, dead = false, cue = '', gag = null, rung = {};
    const d = (p, x, y, s, mood) => head(c, p, x, y, s, mood), once = (k, n) => { if (!rung[k]) { rung[k] = 1; play(n); } };
    const m = () => room.data.match, move = (kind, mt, u) => `moves/${mt.id}/${kind}/r${mt.n}/${u}`, got = (kind, mt) => room.data.moves?.[mt.id]?.[kind]?.['r' + mt.n] || {};
    for (const f of ['Reggae One', 'Potta One', 'DotGothic16', 'Yuji Boku', 'Hachi Maru Pop', 'Zen Kaku Gothic New']) document.fonts?.load(`40px "${f}"`, 'よけろ').catch(() => {});
    document.fonts?.load('40px "Yusei Magic"', 'のこり').catch(() => {});

    for (const [id, label] of OJAMA) { const b = el('button', 'tape', label); b.onclick = () => { const mt = m(); if (sentOj || !mt) return; sentOj = true; play('tape'); paintOj(); room.set(move('oja', mt, uid), id); }; oj.append(b); }
    const paintOj = () => oj.querySelectorAll('button').forEach(b => { b.disabled = sentOj; });
    const size = () => { const d = Math.min(2.5, devicePixelRatio || 1); for (const v of [cv, hud, fuse]) { v.width = v.clientWidth * d; v.height = v.clientHeight * d; } };
    const ro = new ResizeObserver(size); ro.observe(cv); size();

    const pt = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
    const phase = () => { const mt = m(), t = R.times(mt.n), x = net.now() - mt.at; return { t, x, p: (x - t.intro) / t.play }; };
    const can = () => { const mt = m(); if (!o || !mt || !(mt.lives[uid] > 0) || mt.phase !== 'play') return false; const { p } = phase(); if (p < 0 || p >= 1) return false; run(o, p * R.UNITS); return true; };
    const input = k => e => { e.preventDefault(); if (k === 'down') try { cv.setPointerCapture(e.pointerId); } catch {} if (can()) o[k]?.(...pt(e)); };
    cv.addEventListener('pointerdown', input('down')); cv.addEventListener('pointermove', input('move')); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, input('up'));

    // 箱が拍に合わせてはねる幕間
    function drawInter(mt, x, t) {
      const live = R.alive(mt), missed = Object.keys(mt.miss || {}), outs = missed.filter(u => !mt.lives[u] || mt.sudden), all = Object.keys(mt.lives), sp = R.speedOf(mt.n), beat = Math.abs(Math.sin(x / 1000 * Math.PI * 2 * sp)), sec = x / 1000;
      const up = mt.n > 1 && sp > R.speedOf(mt.n - 1), [b1, b2] = outs.length ? ['#c9302a', '#b82420'] : missed.length ? ['#e58a1f', '#d97c12'] : ['#38a3b8', '#2f95aa'];
      boil(sec); c.fillStyle = b1; c.fillRect(0, 0, W, H); scribble(c, rect(-10, -10, 380, 580), b2, { gap: 34, w: 17, rot: -.5 });
      const gr = gag?.rest, gs = gr ? (x - gr.at * R.times(mt.n).intro) / 1150 : -1, on = gr && gs > 0 && gs < 1, same = on && gr.same ? gag.p[0] : null; if (on) { once('rest', gr.se); if (gr.behind) gr.draw(c, gs, sec, d, gag.p); }
      const big = mt.sudden ? '全滅！？' : outs.length ? (outs.length === 1 ? who(outs[0]).name : outs.length + '人') : up ? 'はやくなる！' : mt.n === 1 ? '4回ミスで負け' : missed.length ? 'ミス！' : '全員セーフ！';
      const sub = mt.sudden ? 'ハート1つで決着戦' : outs.length ? 'だつらく〜！' : `のこり${live.length}人`, z = Math.max(1, 2.2 - x / 160), fit = Math.min(54, 330 / Math.max(3, [...big].length) * .98);
      at(c, 180, 48, -.04, z, () => text(c, big, 0, 0, fit, '#fff', { outline: '#191514', ow: 12 })); text(c, sub, 180, 96, 27, '#ffe34d', { outline: '#191514', ow: 8, rot: .02 });
      const cols = all.length <= 4 ? 2 : all.length <= 9 ? 3 : 4, rows = Math.ceil(all.length / cols), cw = 340 / cols, ch = Math.min(146, 270 / rows), hs = Math.min(cw / 112, ch / 152, 1);
      all.forEach((u, i) => {
        const hit = missed.includes(u), gone = !(mt.lives[u] > 0), px = 10 + cw * (i % cols + .5), py = 124 + ch * (Math.floor(i / cols) + .46), jump = gone ? 0 : hit ? Math.sin(x / 28) * Math.max(0, 1 - x / 700) * 12 : 0;
        head(c, same || who(u), px + jump, py - (gone ? 0 : beat * 9 * hs), hs * .86, gone ? 'dead' : hit ? 'miss' : 'ok');
        text(c, (same || who(u)).name, px, py + 53 * hs + 3, Math.max(13, 19 * hs), '#fff', { outline: '#191514', ow: 5 });
        if (!gone) for (let k = 0; k < R.HEARTS; k++) heart(c, px + (k - 1.5) * 19 * hs, py + 72 * hs + 3, hs * .52, k < mt.lives[u], sec);
      });
      box(c, 180, 478, .78 + beat * .035, on && gr.box ? 1 : 0, `${mt.n}回戦`, Math.sin(x / 40) * (x % 900 > 640 ? 5 : 0)); if (on && !gr.behind) gr.draw(c, gs, sec, d, gag.p);
    }
    const drawWord = (k) => {
      const [font, col, line] = o.letter, cs = [...o.word], s = Math.min(92, 330 / cs.length);
      cs.forEach((ch, i) => { const z = clamp(k * 5 - i * .35, 0, 1); if (z > 0) at(c, 180 + (i - (cs.length - 1) / 2) * s * .98, 232 + (i % 2 ? 9 : -7), (i % 2 ? .1 : -.08), 2.4 - 1.4 * z, () => text(c, ch, 0, 0, s, col, { font, outline: line, ow: 14 })); });
      const w = Math.min(352, [...o.hint].length * 17 + 26); fill(c, rect(180 - w / 2, 300, w, 38), '#fff'); text(c, o.hint, 180, 320, Math.min(17, 336 / [...o.hint].length), '#191514', { font: 'Zen Kaku Gothic New' });
    };
    function drawHud(mt) {
      const k = hud.width / 360; hc.setTransform(k, 0, 0, k, 0, 0); hc.clearRect(0, 0, 360, 44);
      if (dead) text(hc, '観戦中', 14, 23, 18, '#fff', { align: 'left' }); else for (let i = 0; i < R.HEARTS; i++) heart(hc, 26 + i * 36, 23, .92, i < mt.lives[uid]);
      text(hc, `のこり${R.alive(mt).length}人`, 232, 23, 19, '#ffe34d');
    }
    // 残り時間：マッチが燃えていく
    function drawFuse(p, now) {
      const k = fuse.width / 360; fc.setTransform(k, 0, 0, k, 0, 0); fc.clearRect(0, 0, 360, 34); const x = 22 + 318 * (1 - clamp(p, 0, 1));
      brush(fc, [[340, 21], [(x + 340) / 2, 23], [x, 20]], 3.5, '#6a625a', { a: .3, taper: .2 }); if (x > 24) brush(fc, [[10, 21], [x / 2, 21], [x, 21]], 9, '#e6c48a', { a: .3, taper: 0 });
      if (p > 0 && p < 1) { const f = Math.sin(now / 45) * 3; fill(fc, [[x - 9, 23], [x - 6, 12], [x + f, 1], [x + 8, 12], [x + 8, 24], [x, 28]], '#ff7a1a'); fill(fc, [[x - 4, 24], [x + f * .5, 11], [x + 5, 24]], '#ffe34d'); } else if (p <= 0) fill(fc, E(340, 21, 9, 7), '#d3282b');
    }

    function newRound(mt) {
      hush(); o = makeMicro(mt); o.se = n => play(n); sent = false; lastOk = null; seen = {}; sentOj = false; lastTick = 0; cue = ''; rung = {}; gag = plan(mt, [...Object.keys(mt.lives).map(u => ({ ...who(u), u })), ...cast()]);
      if (gag.inside) o.pal = (g, x, y, s, mood) => head(g, gag.p[0], x, y, s, mood);
      dead = !(mt.lives[uid] > 0); oj.hidden = !dead || solo; paintOj(); bgm(R.speedOf(mt.n));
      const missed = Object.keys(mt.miss || {}), outs = missed.filter(u => !mt.lives[u]); play(outs.length || mt.sudden ? 'out' : missed.includes(uid) ? 'ng' : mt.n === 1 ? 'start' : 'ok');
      if (mt.n > 1 && R.speedOf(mt.n) > R.speedOf(mt.n - 1) && !outs.length) setTimeout(() => play('speed'), 350);
      window.__micro = o; // 自動テスト用
    }
    const friend = () => gag.inside ? picture(gag.p[0].pic) : null;
    function effects(mt, now) {
      const fx = got('oja', mt); for (const u in fx) if (!seen[u]) { seen[u] = { t: now, kind: fx[u], u, y: 160 + (u.charCodeAt(0) * 37 + u.length * 91 + u.charCodeAt(u.length - 1) * 53) % 240 }; play({ hato: 'wings', yure: 'quake', sumi: 'squish' }[fx[u]] || 'tape'); }
      return Object.values(seen).filter(f => now - f.t < 1500);
    }
    function drawGame(mt, t, fx, now) {
      c.save(); if (fx.some(f => f.kind === 'yure')) { c.translate(W / 2, H / 2); c.rotate(Math.sin(now / 45) * .05); c.scale(1.08, 1.08); c.translate(-W / 2 + Math.sin(now / 31) * 7, -H / 2); }
      o.friend = friend(mt); o.draw(c, t); c.restore();
      for (const f of fx) {
        const s = (now - f.t) / 1500, who1 = { ...who(f.u) };
        if (f.kind === 'hato') for (let i = 0; i < 6; i++) pigeon(c, -200 + s * 800 - i * 46 + 60, f.y + Math.sin(i * 2 + s * 20) * 40, 1.5, false, i);
        if (f.kind === 'sumi') { c.globalAlpha = Math.min(1, (1 - s) * 3); for (const [a, b, r] of [[0, 0, 74], [70, 34, 34], [-64, 44, 30], [30, -70, 26], [-54, -50, 20]]) fill(c, E(180 + a, f.y + b + s * 40, r), '#15151a', 2); c.globalAlpha = 1; }
        head(c, who1, 316, 470 - Math.sin(Math.min(1, s * 3) * 1.57) * 30, .62, 'ok'); // だれのしわざか
      }
    }

    function report(mt) {
      if (sent) return; sent = true; if (!dead) room.set(move('res', mt, uid), outcome(o) ? 1 : 0)?.catch?.(() => {});
      if (solo) for (const u of R.alive(mt)) if (u !== uid) room.set(move('res', mt, u), cpuWins(who(u).skill, mt.n) ? 1 : 0);
    }
    function trySettle(mt, now) {
      if (now < settling || !R.shouldSettle(mt, got('res', mt), room.data.players || {}, now)) return; settling = now + 900; const res = got('res', mt);
      room.tx('match', cur => {
        if (cur === null) return null; if (cur.id !== mt.id || cur.n !== mt.n || cur.phase !== 'play') return undefined; let nx = R.settle(cur, res, now);
        // CPU戦で自分が脱落したら、残りは一気に決着させる
        for (let i = 0; solo && nx.phase === 'play' && !nx.lives[uid] && i < 500; i++) nx = R.settle(nx, Object.fromEntries(R.alive(nx).map(u => [u, cpuWins(who(u).skill, nx.n) ? 1 : 0])), now);
        return nx;
      })?.catch?.(() => {});
    }

    function frame() {
      raf = requestAnimationFrame(frame); const mt = m(); if (!mt?.lives || mt.phase !== 'play') return;
      const now = net.now(); if (key !== mt.id + mt.n) { key = mt.id + mt.n; newRound(mt); }
      const { t, x, p } = phase(), k = cv.width / W, wx = x - (t.intro - t.word), g = clamp(p, 0, 1) * R.UNITS; c.setTransform(k, 0, 0, k, 0, 0);
      cv.dataset.phase = wx < 0 ? 'inter' : p < 0 ? 'word' : p < 1 ? 'play' : 'done';
      if (wx < 0) drawInter(mt, Math.max(0, x), t);
      else {
        if (cue !== 'word' && p < 0) { cue = 'word'; play('open'); play('slam'); } if (g > 0) run(o, g); if (p > 0 && cue !== 'go') { cue = 'go'; play('match'); bgm(R.speedOf(mt.n), o.tune); }
        if (wx < 240) { // 箱から飛び出してくる
          drawInter(mt, x, t); const q = 1 - (1 - wx / 240) ** 3; box(c, 180, 478, .8, q, '', 0); at(c, 180 * q + 180 * (1 - q), 280 * q + 420 * (1 - q), (1 - q) * .8, Math.max(.02, q), () => { c.translate(-180, -280); c.beginPath(); c.rect(0, 0, W, H); c.clip(); drawGame(mt, 0, [], now); });
        } else drawGame(mt, g, p > 0 && p < 1 ? effects(mt, now) : [], now);
        if (p < 0) { c.setTransform(k, 0, 0, k, 0, 0); drawWord(wx / t.word); }
      }
      // 不意打ち。おじゃまと重なったら引っこむ
      if (gag.live && p > 0 && p < 1 && !effects(mt, now).length) { const q = (g - gag.when) / R.UNITS * t.play / Math.min(gag.live.len, t.play * .5); if (q > 0 && q < 1) { boil(now / 1000); once('live', gag.live.se); c.save(); gag.live.draw(c, q, now / 1000, d, gag.p); c.restore(); } }
      if (gag.after && p >= 1) { const w = outcome(o), k2 = clamp((x - t.intro - t.play) / 160, 0, 1); once('after', 'pop'); boil(now / 1000); d(gag.p[0], 78, 600 - 118 * k2, 1.3, dead || w ? 'win' : 'ok'); at(c, 218, 470, -.06, k2 || .01, () => { fill(c, rect(-86, -30, 172, 60), '#fbfaf5'); brush(c, rect(-86, -30, 172, 60), 5, '#191514', { close: true }); text(c, AFTER[dead || w ? 'ok' : 'ng'][gag.line], 0, 1, 33, '#e8252f'); }); }
      drawHud(mt); drawFuse(p, now); const s = Math.ceil((1 - p) * R.UNITS);
      if (p > 0 && p < 1 && s <= 3) { if (s !== lastTick) { lastTick = s; play('tick'); } if (o.ok === null) text(c, String(s), 326, 520, 54, '#fff', { outline: '#e8252f', ow: 12, rot: .1 }); }
      const ok = p >= 1 ? outcome(o) : o.ok; if (!dead && ok !== lastOk && p > 0) { lastOk = ok; okAt = now; }
      if (!dead && ok !== null && p > 0) { boil(now / 1000); mark(c, ok, 292, 88, .62, clamp((now - okAt) / 420, 0, 1)); }
      if (p >= 1) report(mt); trySettle(mt, now);
    }
    // 画面を閉じている人がいても進行が止まらないように、描画とは別に見張る
    const iv = setInterval(() => { const mt = m(); if (document.hidden && mt?.phase === 'play' && mt.lives) trySettle(mt, net.now()); }, 500);
    frame(); return () => { cancelAnimationFrame(raf); clearInterval(iv); ro.disconnect(); bgm(0); hush(); root.replaceChildren(); };
  },
};
