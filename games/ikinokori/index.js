// ゲーム1「いきのこり5秒」。画面と入力の担当。進行は rules.js、中身は micro.js。
import { MICROS, W, H, pigeon } from './micro.js';
import * as R from './rules.js';
import { sfx, bgm } from '../../js/sound.js';

const HEART = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20C5 15 2 11 2 7a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 8-10 13z"/></svg>';
const hearts = n => `<span class="hearts" role="img" aria-label="ハート${n}つ">${Array.from({ length: R.HEARTS }, (_, i) => `<i class="${i < n ? '' : 'gone'}">${HEART}</i>`).join('')}</span>`;
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const OJAMA = [['hato', 'ハトの群れ'], ['yure', '画面ゆらし'], ['sumi', 'スミ']];

function makeMicro(m) {
  const g = MICROS[R.pickMicro(m.seed, m.n, MICROS.length)], t = R.times(m.n);
  const o = g.make({ r: R.rng(m.seed, m.n), lv: R.levelOf(m.n), real: t.play / 1000 });
  o.id = g.id; o.clock = 0;
  return o;
}
function run(o, t) {
  while (o.clock < t - 1e-6) { const dt = Math.min(1 / 60, t - o.clock); o.clock += dt; o.tick(dt, o.clock); }
}
const outcome = o => o.ok === null ? o.def : o.ok;
const cpuWins = (skill, n) => Math.random() < Math.max(.35, skill - R.levelOf(n) * .04);

export default {
  id: 'ikinokori', title: 'いきのこり5秒', tag: '5秒のミニゲームが次々に出る。4回ミスしたら負け',
  min: 2, max: 12, newMatch: R.newMatch, ranking: R.ranking,
  unit: r => `${r.rounds}回戦`,
  cover(c, t) { // ゲーム選択とタイトルで流す見本
    const k = Math.floor(t / 2.4), g = MICROS[k % MICROS.length], s = (this._k === k ? this._o : (this._k = k, this._o = Object.assign(g.make({ r: R.rng(k, 3), lv: 0, real: 5 }), { clock: 0 })));
    run(s, Math.min(4.9, (t % 2.4) * 1.5)); s.draw(c, s.clock);
  },

  mount(root, { net, room, uid, solo, who }) {
    root.innerHTML = `<div class="iki"><header><span class="mine"></span><b class="left"></b></header>
      <div class="stage"><canvas></canvas><div class="word" hidden><b></b><span></span></div><div class="stamp" hidden></div><div class="inter"></div></div>
      <div class="fuse"><i></i></div><div class="ojama" hidden></div></div>`;
    const $ = s => root.querySelector(s), cv = $('canvas'), c = cv.getContext('2d');
    const inter = $('.inter'), word = $('.word'), stamp = $('.stamp'), fuse = $('.fuse i'), oj = $('.ojama');
    let raf, key = '', o = null, sent = false, settling = 0, lastOk = null, lastTick = 0, seen = {}, sentOj = false, dead = false;
    const m = () => room.data.match, move = (kind, mt, u) => `moves/${mt.id}/${kind}/r${mt.n}/${u}`;
    const got = (kind, mt) => room.data.moves?.[mt.id]?.[kind]?.['r' + mt.n] || {};

    for (const [id, label] of OJAMA) {
      const b = el('button', '', label);
      b.onclick = () => { const mt = m(); if (sentOj || !mt) return; sentOj = true; sfx.tap(); paintOj(); room.set(move('oja', mt, uid), id); };
      oj.append(b);
    }
    const paintOj = () => oj.querySelectorAll('button').forEach(b => { b.disabled = sentOj; });

    const size = () => { const d = Math.min(3, devicePixelRatio || 1), w = cv.clientWidth; cv.width = w * d; cv.height = w * d * H / W; };
    const ro = new ResizeObserver(size); ro.observe(cv);

    const pt = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
    const phase = () => { const mt = m(), t = R.times(mt.n), x = net.now() - mt.at; return { t, x, p: (x - t.intro) / t.play }; };
    const can = () => { const mt = m(); if (!o || !mt || !(mt.lives[uid] > 0) || mt.phase !== 'play') return false; const { p } = phase(); if (p < 0 || p >= 1) return false; run(o, p * R.UNITS); return true; };
    const input = k => e => { e.preventDefault(); if (k === 'down') try { cv.setPointerCapture(e.pointerId); } catch {} if (can()) o[k]?.(...pt(e)); };
    cv.addEventListener('pointerdown', input('down')); cv.addEventListener('pointermove', input('move'));
    for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, input('up'));

    function showInter(mt) {
      const live = R.alive(mt), missed = Object.keys(mt.miss || {}), outs = missed.filter(u => !mt.lives[u]);
      inter.replaceChildren();
      inter.dataset.mood = outs.length ? 'out' : missed.length ? 'miss' : 'calm';
      inter.append(el('p', 'round', `${mt.n}回戦`));
      const big = el('p', 'big', mt.sudden ? '全員脱落！' : outs.length ? `${outs.length === 1 ? who(outs[0]).name : outs.length + '人'} 脱落！` : `のこり${live.length}人`);
      inter.append(big);
      inter.append(el('p', 'sub', mt.sudden ? 'ハート1つで決着戦' : outs.length ? `のこり${live.length}人` : mt.n > 1 && R.speedOf(mt.n) > R.speedOf(mt.n - 1) ? 'スピードアップ！' : mt.n === 1 ? '4回ミスしたら負け' : missed.length ? `${missed.length}人ミス` : '全員セーフ'));
      const ul = el('ul', 'folks');
      for (const u of Object.keys(mt.lives)) {
        const li = el('li', (mt.lives[u] > 0 ? '' : 'dead') + (mt.miss?.[u] ? ' hit' : '')); li.style.setProperty('--pc', who(u).color);
        li.append(el('b', '', who(u).name)); li.insertAdjacentHTML('beforeend', hearts(mt.lives[u])); ul.append(li);
      }
      inter.append(ul);
      if (missed.includes(uid)) mt.lives[uid] ? sfx.ng() : sfx.out(); else if (outs.length) sfx.out();
    }

    function newRound(mt) {
      o = makeMicro(mt); sent = false; lastOk = null; seen = {}; sentOj = false; lastTick = 0;
      dead = !(mt.lives[uid] > 0);
      $('.mine').innerHTML = dead ? '観戦中' : hearts(mt.lives[uid]); $('.left').textContent = `のこり${R.alive(mt).length}人`;
      word.children[0].textContent = o.word; word.children[1].textContent = o.hint;
      oj.hidden = !dead || solo; paintOj(); showInter(mt); bgm(R.speedOf(mt.n));
      window.__micro = o; // 自動テスト用
    }

    function effects(mt, now) {
      const fx = got('oja', mt);
      for (const u in fx) seen[u] ??= { t: now, kind: fx[u], y: 160 + (u.charCodeAt(0) * 37 + u.length * 91 + u.charCodeAt(u.length - 1) * 53) % 240 };
      return Object.values(seen).filter(f => now - f.t < 1500);
    }

    function draw(mt, t, fx, now) {
      const k = cv.width / W; c.setTransform(k, 0, 0, k, 0, 0);
      if (fx.some(f => f.kind === 'yure')) { c.translate(W / 2, H / 2); c.rotate(Math.sin(now / 45) * .05); c.scale(1.08, 1.08); c.translate(-W / 2 + Math.sin(now / 31) * 7, -H / 2); }
      o.draw(c, t); c.setTransform(k, 0, 0, k, 0, 0);
      for (const f of fx) {
        const s = (now - f.t) / 1500;
        if (f.kind === 'hato') for (let i = 0; i < 6; i++) pigeon(c, -200 + s * 800 - i * 46 + 60, f.y + Math.sin(i * 2 + s * 20) * 40, 1.5);
        if (f.kind === 'sumi') { c.globalAlpha = Math.min(1, (1 - s) * 3); c.fillStyle = '#1d1a26'; for (const [a, b, r] of [[0, 0, 74], [70, 34, 34], [-64, 44, 30], [30, -70, 26], [-54, -50, 20]]) { c.beginPath(); c.arc(180 + a, f.y + b + s * 40, r, 0, 7); c.fill(); } c.globalAlpha = 1; }
      }
    }

    function report(mt) {
      if (sent) return; sent = true;
      if (!dead) room.set(move('res', mt, uid), outcome(o) ? 1 : 0)?.catch?.(() => {});
      if (solo) for (const u of R.alive(mt)) if (u !== uid) room.set(move('res', mt, u), cpuWins(who(u).skill, mt.n) ? 1 : 0);
    }

    function trySettle(mt, now) {
      if (now < settling || !R.shouldSettle(mt, got('res', mt), room.data.players || {}, now)) return;
      settling = now + 900; const res = got('res', mt);
      room.tx('match', cur => {
        if (cur === null) return null;
        if (cur.id !== mt.id || cur.n !== mt.n || cur.phase !== 'play') return undefined;
        let nx = R.settle(cur, res, now);
        // CPU戦で自分が脱落したら、残りは一気に決着させる
        for (let i = 0; solo && nx.phase === 'play' && !nx.lives[uid] && i < 500; i++) nx = R.settle(nx, Object.fromEntries(R.alive(nx).map(u => [u, cpuWins(who(u).skill, nx.n) ? 1 : 0])), now);
        return nx;
      })?.catch?.(() => {});
    }

    function frame() {
      raf = requestAnimationFrame(frame); const mt = m(); if (!mt?.lives || mt.phase !== 'play') return;
      const now = net.now(); if (key !== mt.id + mt.n) { key = mt.id + mt.n; newRound(mt); }
      const { t, x, p } = phase(), showing = x < t.intro - t.word;
      inter.hidden = !showing;
      if (word.hidden === (x >= t.intro - t.word && x < t.intro)) { word.hidden = !word.hidden; if (!word.hidden) sfx.go(); }
      const g = Math.max(0, Math.min(1, p)) * R.UNITS; if (g > 0) run(o, g);
      if (!showing) draw(mt, g, p > 0 && p < 1 ? effects(mt, now) : [], now);
      fuse.style.transform = `scaleX(${1 - Math.max(0, Math.min(1, p))})`;
      const s = Math.ceil((1 - p) * R.UNITS); if (p > 0 && p < 1 && s <= 3 && s !== lastTick) { lastTick = s; sfx.tick(); }
      const ok = p >= 1 ? outcome(o) : o.ok;
      if (!dead && ok !== lastOk && p > 0) { lastOk = ok; if (ok !== null) (ok ? sfx.ok : sfx.ng)(); }
      stamp.hidden = dead || ok === null || p <= 0; if (!stamp.hidden) { stamp.textContent = ok ? 'せいこう！' : 'しっぱい…'; stamp.className = 'stamp ' + (ok ? 'ok' : 'ng'); }
      if (p >= 1) report(mt);
      trySettle(mt, now);
    }
    // 画面を閉じている人がいても進行が止まらないように、描画とは別に見張る
    const iv = setInterval(() => { const mt = m(); if (document.hidden && mt?.phase === 'play' && mt.lives) trySettle(mt, net.now()); }, 500);
    frame();
    return () => { cancelAnimationFrame(raf); clearInterval(iv); ro.disconnect(); bgm(0); root.replaceChildren(); };
  },
};
