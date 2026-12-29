// タイトル、マルチプレイ（部屋一覧・部屋づくり）、待合室、ゲーム選択、結果。どのゲームにも共通の部分。
import { GAMES, gameOf } from '../games/index.js';
import { canOnline, getOnline, getSolo } from './net.js';
import { play, hush, unlock, getVolume, setVolume, bgm } from './sound.js';
import { HUES, boil, brush, scribble, R, at, text } from './ink.js';
import { box, heroScene, confetti } from './box.js';
import { head, pickFiles, crop, isPic } from './photo.js';

const app = document.getElementById('app'), $ = s => app.querySelector(s);
const CPU = ['ポンた', 'おモチ', 'カニ江', 'ジロー', 'ミケ子', 'ゴン太', 'ハナ丸'];
const SKILL = [['よわい', .7], ['ふつう', .84], ['つよい', .94]], MODES = [['vote', '投票'], ['random', 'ランダム'], ['pick', '最初に選ぶ']];
const REVEAL = 2600, MAX = 12;
const store = { get: (k, d) => { try { return localStorage[k] ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage[k] = v; } catch {} } };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let net, room, solo = false, off = [], unmount = null, anim = 0, mounted = '';

addEventListener('pointerdown', unlock, true);
// 長押しメニュー・文字選択・連打での拡大を止める。入力欄とボタンの操作はそのまま
const typing = e => e.target.closest?.('input');
for (const n of ['contextmenu', 'selectstart', 'dragstart']) document.addEventListener(n, e => { if (!typing(e)) e.preventDefault(); });
for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => { if (!typing(e)) e.preventDefault(); }, { passive: false });
for (const n of ['touchstart', 'touchend']) document.addEventListener(n, e => { if (e.cancelable && e.target.closest?.('#play') && !e.target.closest('button')) e.preventDefault(); }, { passive: false });
let tt; function toast(s) { const t = document.getElementById('toast'); t.textContent = s; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, 3200); }

function screen(html, on = {}) {
  cancelAnimationFrame(anim); off.forEach(f => f()); off = []; unmount?.(); unmount = null; mounted = '';
  app.innerHTML = html; scrollTo(0, 0); bind(on); covers();
}
const bind = on => { for (const s in on) app.querySelectorAll(s).forEach(b => { b.onclick = e => { play('tap'); on[s](b, e); }; }); };
// 画面の中の絵。data-cover=ゲームの見本  data-head=参加者の顔  data-scene=大きな絵
let scene = null, albumMemo = ['', []];
const getAlbumCached = () => { const s = store.get('album', '[]'); if (albumMemo[0] !== s) albumMemo = [s, getAlbum()]; return albumMemo[1]; };
const me = () => ({ i: +store.get('faceNo', 0) || 0, pic: myPic(), name: store.get('name', '') });
const myPic = () => { const p = store.get('pic', ''); return isPic(p) ? p : null; };
function covers() {
  cancelAnimationFrame(anim); const cs = [...app.querySelectorAll('canvas[data-cover],canvas[data-head],canvas[data-scene]')]; if (!cs.length) return; const t0 = performance.now();
  const loop = ms => {
    anim = requestAnimationFrame(loop);
    for (const cv of cs) {
      const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w) continue; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      const c = cv.getContext('2d');
      if (cv.dataset.cover) { const k = cv.width / 360; c.setTransform(k, 0, 0, k, 0, -(560 * k - cv.height) * .62); gameOf(cv.dataset.cover).cover(c, ms / 1000); continue; }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
      if (cv.dataset.head) { boil(ms / 1000); const u = cv.dataset.head; head(c, u === 'ME' ? me() : /^A\d+$/.test(u) ? { i: 0, ...getAlbumCached()[+u.slice(1)] } : who(u), w / 2, h / 2 + 2, w / 128, cv.dataset.mood || 'ok'); } else scene?.(c, w, h, (ms - t0) / 1000);
    }
  };
  anim = requestAnimationFrame(loop);
}

/* ---- タイトル ---- */
function title() {
  history.replaceState(null, '', location.pathname + location.search);
  scene = heroScene; screen(`<section class="title"><canvas class="hero" data-scene></canvas><div class="front"><h1>みんなの<br>ゲーム箱</h1>
    <nav><button class="tape red" id="solo">ひとりで遊ぶ<small>コンピュータ戦</small></button><button class="tape blue" id="multi">マルチプレイ<small>みんなのスマホで対戦</small></button><div class="pair"><button class="tape white" id="alb">友だちの顔</button><button class="tape white" id="conf">設定</button></div></nav></div></section>`,
  { '#solo': soloSetup, '#multi': multi, '#conf': settings, '#alb': () => album(title) });
}
const top = (t, id = 'back') => `<header class="top"><button class="back" id="${id}" aria-label="もどる"><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg></button><h2>${t}</h2></header>`;

/* ---- 友だちの顔（この端末にだけ保存。遊ぶときに部屋へ送る） ---- */
const ALBUM = 12;
const getAlbum = () => { try { return JSON.parse(store.get('album', '[]')).filter(p => isPic(p.pic) && p.name).slice(0, ALBUM); } catch { return []; } };
const packAlbum = (skip = 0) => Object.fromEntries(getAlbum().slice(skip).map((p, i) => ['p' + i, { name: p.name, pic: p.pic }]));
// 部屋に届いている乱入メンバー。全員の画面で同じ並びになる
const castOf = () => Object.keys(room?.data.cast || {}).sort().flatMap(u => Object.keys(room.data.cast[u]).sort().map((k, i) => ({ u: 'cast' + u + k, i: i % 12, name: room.data.cast[u][k].name, pic: room.data.cast[u][k].pic }))).filter(p => isPic(p.pic)).slice(0, 24);
function album(back) {
  const a = getAlbum(), again = () => album(back), save = v => { try { localStorage.album = JSON.stringify(v); } catch { toast('この端末に保存できませんでした'); } };
  screen(`<section class="page">${top('友だちの顔')}<p>何枚かまとめて選べます。登録した顔が、対戦中にとつぜん乱入します。CPU戦では対戦相手にもなります。</p>
    ${a.length ? `<ul class="members album">${a.map((p, i) => `<li><canvas data-head="A${i}"></canvas>${esc(p.name)}<button data-del="${i}" aria-label="${esc(p.name)}を消す">消す</button></li>`).join('')}</ul>` : ''}
    <button class="tape red" id="add" ${a.length >= ALBUM ? 'disabled' : ''}>${a.length >= ALBUM ? '12人まで登録できます' : '写真を選ぶ'}</button>
    <div class="paper"><p class="note">本人がOKした写真だけを使ってください。写真はこの端末に保存され、マルチプレイでは同じ部屋の人にだけ届きます。部屋を出ると部屋から消えます。</p></div></section>`,
  { '#back': back, '[data-del]': b => { save(a.filter((_, i) => i !== +b.dataset.del)); again(); },
    '#add': async () => { let bad = 0; for (const f of (await pickFiles(true)).slice(0, ALBUM - a.length)) { const r = await crop(f, true); if (r === undefined) bad++; if (r) { a.push(r); save(a); } } again(); if (bad) toast(`${bad}枚は読み込めませんでした`); } });
}

function settings() {
  const row = (k, l) => `<label class="vol"><b>${l}</b><output id="o-${k}">${Math.round(getVolume(k) * 100)}</output><input type="range" id="v-${k}" min="0" max="100" step="5" value="${Math.round(getVolume(k) * 100)}"></label>`;
  screen(`<section class="page">${top('設定')}<div class="paper">${row('bgm', 'BGMの音量')}${row('se', '効果音の音量')}</div><button class="tape white" id="try">BGMを試聴する</button></section>`, { '#back': title, '#try': b => { const on = b.dataset.on !== '1'; b.dataset.on = on ? '1' : ''; b.textContent = on ? 'BGMを止める' : 'BGMを試聴する'; bgm(on ? 1 : 0); } });
  unmount = () => bgm(0);
  for (const k of ['bgm', 'se']) { const i = $('#v-' + k); i.oninput = () => { setVolume(k, i.value / 100); $('#o-' + k).textContent = i.value; }; if (k === 'se') i.onchange = () => play('ok'); }
}

/* ---- ひとり ---- */
const seg = (name, items, cur) => `<div class="seg" role="group">${items.map(([v, l]) => `<button data-${name}="${v}" aria-pressed="${v == cur}">${l}</button>`).join('')}</div>`;
function soloSetup() {
  let n = +store.get('cpuN', 3), s = +store.get('cpuS', 1);
  const draw = () => {
    screen(`<section class="page">${top('ひとりで遊ぶ')}<div class="paper"><b>コンピュータの人数</b>${seg('n', [1, 2, 3, 5, 7].map(v => [v, v + '人']), n)}<b>つよさ</b>${seg('s', SKILL.map((k, i) => [i, k[0]]), s)}</div><button class="tape red" id="go">ゲームを選ぶ</button></section>`,
      { '#back': title, '[data-n]': b => { n = +b.dataset.n; draw(); }, '[data-s]': b => { s = +b.dataset.s; draw(); },
        '#go': async () => {
          store.set('cpuN', n); store.set('cpuS', s); solo = true; net = getSolo(); room = await net.open('SOLO');
          await room.set('players/me', { name: store.get('name', 'あなた') || 'あなた', joined: 0, on: true, ...(myPic() ? { pic: myPic() } : {}) });
          const al = getAlbum(); await room.set('cast/me', al.length > n ? packAlbum(n) : null);
          for (let i = 0; i < n; i++) await room.set('players/cpu' + i, { name: al[i]?.name ?? CPU[i], ...(al[i] ? { pic: al[i].pic } : {}), joined: i + 1, on: true, skill: SKILL[s][1] + (i % 3 - 1) * .04 });
          enter();
        } });
  };
  draw();
}

/* ---- マルチプレイ ---- */
async function connect() { try { net = await getOnline(); solo = false; return true; } catch (e) { console.error(e); toast('つながりませんでした。電波を確認してもう一度どうぞ'); return false; } }
const nameField = () => `<div class="who"><button class="mug" id="mug" aria-label="顔写真を選ぶ"><canvas data-head="ME"></canvas></button><label class="field"><b>なまえ</b><input id="name" maxlength="8" autocomplete="nickname" value="${esc(store.get('name', ''))}" placeholder="8文字まで"></label></div><div class="mugs"><button id="mug2">${myPic() ? '写真を変える' : '自分の顔写真を使う'}</button>${myPic() ? '<button id="mugx">写真を消す</button>' : ''}</div><p class="note">写真は、同じ部屋で遊ぶ人にだけ見えます。部屋を出ると部屋から消えます。</p>`;
function bindFace(redraw) {
  const pick = async () => { const [f] = await pickFiles(); if (!f) return; const r = await crop(f), p = r && r.pic; if (r === null) return; if (p === undefined) return toast('その写真は使えませんでした。別の写真を選んでください'); if (!p) return; keep(); store.set('pic', p); redraw(); };
  const keep = () => { const n = $('#name')?.value.trim().slice(0, 8); if (n) store.set('name', n); };
  bind({ '#mug': pick, '#mug2': pick, '#mugx': () => { keep(); store.set('pic', ''); redraw(); } });
}
function readName() { const v = $('#name').value.trim().slice(0, 8); if (!v) { $('#name').focus(); toast('なまえを入れてください'); return; } store.set('name', v); return v; }

function multi() {
  if (!canOnline) return screen(`<section class="page">${top('マルチプレイ')}<div class="paper"><p>オンライン対戦は準備中です。いまは「ひとりで遊ぶ」が使えます。</p></div></section>`, { '#back': title });
  screen(`<section class="page">${top('マルチプレイ')}<div class="paper">${nameField()}</div>
    <button class="tape red" id="make">部屋を立てる</button>
    <h3>部屋一覧</h3><ul class="rooms" id="rooms"><li class="empty">さがしています…</li></ul>
    <form class="paper code" id="byCode"><label class="field"><b>部屋番号で入る</b><input id="code" maxlength="5" autocapitalize="characters" autocomplete="off" placeholder="ABCDE"></label><button class="tape white">入る</button></form></section>`,
  { '#back': title, '#make': () => { if (readName()) makeRoom(); } });
  bindFace(multi); $('#byCode').onsubmit = e => { e.preventDefault(); if (readName()) join($('#code').value.toUpperCase().trim()); };
  const ul = $('#rooms');
  connect().then(ok => {
    if (!ul.isConnected) return; if (!ok) { ul.innerHTML = '<li class="empty">一覧を読み込めませんでした</li>'; return; }
    let last = {}; const show = all => {
      last = all ?? last; const list = Object.entries(last).filter(([, r]) => net.now() - r.at < 60000).sort((a, b) => a[1].playing - b[1].playing || b[1].at - a[1].at);
      const html = list.map(([c, r]) => `<li><button data-code="${esc(c)}"><b>${esc(r.title)}</b><span>${+r.n}人・${r.playing ? '対戦中（観戦できます）' : '待機中'}</span></button></li>`).join('') || '<li class="empty">いま開いている部屋はありません。最初の部屋を立てましょう</li>';
      if (ul.dataset.h === html) return; ul.dataset.h = html; ul.innerHTML = html; bind({ '[data-code]': b => { if (readName()) join(b.dataset.code); } });
    };
    off.push(net.watchList(show)); const iv = setInterval(() => show(), 5000); off.push(() => clearInterval(iv));
  });
}

const openNote = () => 'だれでも一覧から入れます' + (myPic() ? '。入った人には写真も見えます' : '');
function makeRoom() {
  let open = true;
  screen(`<section class="page">${top('部屋を立てる')}<div class="paper"><label class="field"><b>部屋の名前</b><input id="rt" maxlength="14" value="${esc(store.get('name', '')).slice(0, 60)}の部屋"></label><b>部屋一覧に</b>${seg('o', [[1, '出す'], [0, '出さない']], 1)}<p class="note" id="on">${openNote()}</p></div><button class="tape red" id="go">この部屋を立てる</button></section>`,
    { '#back': multi, '[data-o]': b => { open = b.dataset.o === '1'; app.querySelectorAll('[data-o]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#on').textContent = open ? openNote() : 'リンクか部屋番号を知っている人だけ入れます'; },
      '#go': async b => {
        const t = $('#rt').value.trim().slice(0, 14) || 'みんなの部屋'; b.disabled = true;
        if (!await connect()) { b.disabled = false; return; }
        const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let code; do code = Array.from({ length: 5 }, () => A[Math.floor(Math.random() * 24)]).join(''); while (await net.exists(code));
        join(code, { title: t, open });
      } });
}

async function join(code, info) {
  if (!/^[A-Z]{5}$/.test(code)) return toast('部屋番号はアルファベット5文字です');
  if (!await connect()) return;
  try {
    if (!info && !await net.exists(code)) { toast('その部屋は見つかりませんでした'); return multi(); }
    room = await net.open(code);
    if (Object.values(room.data.players || {}).filter(p => p.on).length >= MAX && !room.data.players[net.uid]) { room.leave(); toast('この部屋は満員です'); return multi(); }
const p = { name: store.get('name', 'だれか'), joined: room.data.players?.[net.uid]?.joined ?? net.now(), on: true }, pic = myPic();
    if (!pic) await room.set('players/' + net.uid, p);
    else try { await room.set('players/' + net.uid, { ...p, pic }); room.pic = pic; } catch (e) { await room.set('players/' + net.uid, p); toast('写真は送れませんでした（Firebaseのルールが古いようです）'); }
    if (info) await room.set('info', info);
    if (getAlbum().length) try { const cast = packAlbum(); await room.set('cast/' + net.uid, cast); room.cast = cast; } catch (e) { toast('友だちの顔は送れませんでした（Firebaseのルールが古いようです）'); }
  } catch (e) { console.error(e); toast('部屋に入れませんでした'); return multi(); }
  history.replaceState(null, '', '#' + code); enter();
}
async function leave() { const r = room, was = solo; room = null; if (r) { const last = people(r).length <= 1; if (!was && last) await net.announce(r.code, null)?.catch?.(() => {}); r.leave(); } was ? title() : multi(); }

/* ---- 部屋 ---- */
const people = (r = room) => Object.entries(r.data.players || {}).filter(([, p]) => p.on).sort((a, b) => a[1].joined - b[1].joined || (a[0] < b[0] ? -1 : 1));
function who(u) {
  const mt = room.data.match, ids = mt?.lives ? Object.keys(mt.lives) : people().map(p => p[0]), p = room.data.players?.[u];
  const i = Math.max(0, ids.indexOf(u)); return { name: p?.name ?? mt?.names?.[u] ?? 'だれか', skill: p?.skill, pic: p?.pic, i: i % 12, color: HUES[i % 12] };
}
function enter() {
  screen('<section class="page" id="room"></section>'); let sig = '', beat = 0;
  const render = () => {
    if (!room) return; const mt = room.data.match;
    if (!mt) { const s = 'lobby' + JSON.stringify([castOf().length, people().map(([u, p]) => [u, p.name, p.pic?.length]), room.data.mode, room.data.pick, room.data.votes, room.data.info]); if (s !== sig) { sig = s; lobby(); } }
    else if (mt.phase === 'end') { const s = 'end' + mt.id + (net.now() < mt.at - 200); if (s !== sig) { sig = s; ending(mt); } }
    else if (net.now() < mt.at && mt.n === 1) { if (sig !== 'rev' + mt.id) { sig = 'rev' + mt.id; reveal(mt); } }
    else if (sig !== 'play' + mt.id) { sig = 'play' + mt.id; cancelAnimationFrame(anim); unmount?.(); app.innerHTML = '<div id="play"></div><button class="quit" id="quit">ぬける</button>'; unmount = gameOf(mt.game).mount($('#play'), { net, room, uid: net.uid, solo, who, cast: castOf }); bind({ '#quit': confirmQuit }); }
  };
  // いちばん先に入った人が、部屋一覧の表示を更新し続ける
  const announce = () => { if (!room || solo || !room.data.info?.open || people()[0]?.[0] !== net.uid) return; const n = people().length, playing = room.data.match?.phase === 'play', k = n + '/' + playing; if (k === announce.k && Date.now() - beat < 20000) return; announce.k = k; beat = Date.now(); Promise.resolve(net.announce(room.code, { title: room.data.info.title, n, playing })).catch(() => {}); };
  const go = () => { render(); announce(); };
  const iv = setInterval(go, 100); off.push(() => clearInterval(iv), room.onChange(go));
  let lock; const wake = () => { if (!document.hidden) navigator.wakeLock?.request('screen').then(l => { lock = l; }).catch(() => {}); };
  const run = lobbyRunner(); off.push(run);
  wake(); document.addEventListener('visibilitychange', wake); off.push(() => { document.removeEventListener('visibilitychange', wake); lock?.release?.(); });
  go();
}
// 待っているあいだ、忘れたころにだれかが画面を駆けぬける
function lobbyRunner() {
  const cv = document.createElement('canvas'); cv.className = 'runner'; cv.hidden = true; document.body.append(cv); let tm, raf;
  const next = () => { tm = setTimeout(go, 5000 + Math.random() * 9000); };
  const go = () => {
    const ps = room ? people() : []; if (!ps.length || room.data.match || document.hidden || document.querySelector('dialog')) return next();
    const cs = castOf(), pk = Math.floor(Math.random() * (ps.length + cs.length)), u = pk < ps.length ? who(ps[pk][0]) : cs[pk - ps.length], dir = Math.random() < .5 ? 1 : -1, trip = Math.random() < .35, dance = !trip && Math.random() < .4, t0 = performance.now(), dpr = Math.min(2, devicePixelRatio || 1), c = cv.getContext('2d'); cv.hidden = false; const w = cv.clientWidth, h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; play(trip ? 'boing' : 'pop');
    const f = ms => {
      const t = (ms - t0) / 1000, T = dance ? 3.4 : 2.1, k = t / T; if (k > 1 || !room || room.data.match) { cv.hidden = true; return next(); } raf = requestAnimationFrame(f);
      const m = dance ? (k < .35 ? k / .35 * .5 : k < .7 ? .5 : .5 + (k - .7) / .3 * .5) : k, x = (dir > 0 ? m : 1 - m) * (w + 140) - 70, fall = trip && k > .4 && k < .62; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); boil(t); const y = h - 74 - (fall ? 0 : Math.abs(Math.sin(t * 13)) * 16);
      if (!fall) for (const q of [-1, 1]) brush(c, [[x + q * 10, y + 34], [x + q * 12 + Math.sin(t * 22 + q * 1.6) * 12, y + 50], [x + q * 12 + Math.sin(t * 22 + q * 1.6) * 21, y + 66]], 6, '#191514');
      at(c, x, y + (fall ? 26 : 0), fall ? (k - .4) / .22 * Math.PI * 2 * dir : dance && k > .35 && k < .7 ? Math.sin(t * 14) * .4 : 0, .85, () => head(c, u, 0, 0, 1, fall ? 'miss' : 'ok'));
      if (dance && k > .4 && k < .68) text(c, 'まだ〜？', Math.min(w - 60, x + 78), y - 40, 26, '#fff', { outline: '#191514', ow: 8, rot: .1 });
    }; raf = requestAnimationFrame(f);
  };
  next(); return () => { clearTimeout(tm); cancelAnimationFrame(raf); cv.remove(); };
}
function confirmQuit() {
  const d = document.createElement('dialog'); d.innerHTML = '<p>対戦をぬけますか？</p><div class="two"><button class="tape white">つづける</button><button class="tape red">ぬける</button></div>';
  app.append(d); const [a, b] = d.querySelectorAll('button'); a.onclick = () => d.remove(); b.onclick = () => leave(); d.showModal();
}

function clearView() { unmount?.(); unmount = null; cancelAnimationFrame(anim); }
const votesOf = id => people().filter(([u]) => room.data.votes?.[u] === id);
function lobby() {
  clearView(); const ps = people(), mode = room.data.mode || (solo ? 'pick' : 'vote'), mine = mode === 'vote' ? room.data.votes?.[net.uid] : room.data.pick || (GAMES.length === 1 ? GAMES[0].id : null);
  const modes = solo ? MODES.filter(x => x[0] !== 'vote') : MODES, ready = ps.length >= 2 && (mode !== 'pick' || mine);
  const say = { vote: '遊びたいゲームをタップして投票', random: 'スタートすると自動で決まります', pick: '選ばれたゲームで遊びます' }[mode];
  const y = scrollY;
  app.innerHTML = `<section class="page room">${top(solo ? 'ゲーム選択' : esc(room.data.info?.title || '部屋'), 'out')}
    ${solo ? '' : `<div class="paper invite"><div id="qr"></div><div><b class="codeBig">${room.code}</b><button class="tape white" id="share">友だちを呼ぶ</button></div></div>`}
    <ul class="members">${ps.map(([u, p]) => `<li><canvas data-head="${esc(u)}"></canvas>${esc(p.name)}${u === net.uid && !solo ? '' : ''}</li>`).join('')}</ul>
    ${castOf().length ? `<p class="note">乱入メンバー：${castOf().map(p => esc(p.name)).join('、')}</p>` : ''}
    <h3>ゲームの決めかた</h3>${seg('mode', modes, mode)}<p class="note">${say}</p>
    <ul class="shelf">${GAMES.map(g => { const v = mode === 'vote' ? votesOf(g.id) : []; return `<li><button data-game="${g.id}" class="slip" aria-pressed="${mode !== 'random' && mine === g.id}" ${mode === 'random' ? 'disabled' : ''}><canvas data-cover="${g.id}"></canvas><span><b>${g.title}</b><small>${g.tag}</small><em>${v.map(([u]) => `<canvas data-head="${esc(u)}" aria-label="${esc(who(u).name)}"></canvas>`).join('')}</em></span></button></li>`; }).join('')}</ul>
    <button class="tape red start" id="start" ${ready ? '' : 'disabled'}>${ps.length < 2 ? 'あと1人でスタートできます' : 'スタート！'}</button></section>`;
  scrollTo(0, y);
  bind({ '#out': leave, '#share': share, '#start': b => { b.disabled = true; start(); }, '[data-mode]': b => room.set('mode', b.dataset.mode), '[data-game]': b => mode === 'vote' ? room.set('votes/' + net.uid, b.dataset.game) : room.set('pick', b.dataset.game) });
  if (!solo && window.qrcode) { const q = qrcode(0, 'M'); q.addData(link()); q.make(); $('#qr').innerHTML = q.createSvgTag({ scalable: true, margin: 2 }); }
  covers();
}
const link = () => location.origin + location.pathname + location.search + '#' + room.code;
async function share() {
  try { if (navigator.share) return await navigator.share({ title: 'みんなのゲーム箱', text: `「${room.data.info?.title || '部屋'}」で遊ぼう`, url: link() }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(link()); toast('リンクをコピーしました'); } catch { toast('部屋番号 ' + room.code + ' を伝えてください'); }
}

export function choose(mode, games, votes, pick, rnd = Math.random) {
  const any = a => a[Math.floor(rnd() * a.length)];
  if (mode === 'pick') return games.includes(pick) ? pick : any(games);
  if (mode === 'random') return any(games);
  const n = games.map(g => votes.filter(v => v === g).length), best = Math.max(...n);
  return any(games.filter((_, i) => n[i] === best)); // 同数ならその中から抽選
}
function start(same) {
  const ps = people().slice(0, MAX), ids = ps.map(p => p[0]); if (ids.length < 2) { toast('2人以上でスタートできます'); return; }
  const mode = room.data.mode || (solo ? 'pick' : 'vote'), game = same || choose(mode, GAMES.map(g => g.id), ids.map(u => room.data.votes?.[u]), room.data.pick);
  const now = net.now(), seed = Math.floor(Math.random() * 2 ** 31), id = 'm' + now.toString(36) + seed.toString(36);
  const mt = { ...gameOf(game).newMatch(ids, seed, now + REVEAL), id, game, how: same ? 'again' : mode, names: Object.fromEntries(ps.map(([u, p]) => [u, p.name])) };
  Promise.resolve(room.tx('match', cur => cur && cur.phase !== 'end' ? undefined : mt)).catch(() => toast('スタートできませんでした'));
}
function reveal(mt) {
  clearView(); const g = gameOf(mt.game), how = { vote: '投票の結果', random: 'ランダム抽選', pick: '選ばれたのは', again: 'もう一回！' }[mt.how] || '';
  app.innerHTML = `<section class="reveal"><canvas data-scene></canvas><b id="rn" hidden></b></section>`; const b = $('#rn'); let opened = false; play('roll');
  scene = (c, w, h, t) => {
    const left = mt.at - net.now(), open = Math.max(0, Math.min(1, (1300 - left) / 180)); boil(t); c.fillStyle = '#e58a1f'; c.fillRect(0, 0, w, h); scribble(c, R(-20, -20, w + 40, h + 40), '#d97c12', { gap: 36, w: 18, rot: -.5 });
    text(c, how, w / 2, h * .16, 34, '#fff', { outline: '#191514', ow: 9, rot: -.04 }); box(c, w / 2, h * .66, 1.15, open, open ? '' : '？', open ? 0 : Math.sin(t * 50) * 7);
    if (open) { confetti(c, w, h * .6, t); const us = Object.keys(mt.lives), a = (1300 - left) / 1000; us.forEach((u, i) => { const v = (i + .5) / us.length * 2 - 1; head(c, who(u), w / 2 + v * w * .62 * Math.min(1, a * 1.6) + 0, h * .6 - (a * 1500 - a * a * 1350) * h / 760, .62 + .2 * (i % 2), 'win'); }); }
    if (open && !opened) { opened = true; hush(); play('open'); play('tada'); b.textContent = g.title; b.hidden = false; }
  };
  covers();
}
function ending(mt) {
  clearView(); hush(); const g = gameOf(mt.game), rk = g.ranking(mt), first = rk[0].uid, iWon = first === net.uid; play('speed'); play(iWon ? 'cheer' : 'clap');
  app.innerHTML = `<section class="end"><canvas class="podium" data-scene></canvas><div class="page"><ol class="paper">${rk.map(r => `<li class="${r.uid === net.uid ? 'me' : ''}"><i>${r.rank}</i><canvas data-head="${esc(r.uid)}" data-mood="${r.rank === 1 ? 'win' : 'ok'}"></canvas><b>${esc(who(r.uid).name)}</b><span>${g.unit(r)}</span></li>`).join('')}</ol>
    <div class="two"><button class="tape white" id="pickAgain">ゲームを選ぶ</button><button class="tape red" id="again">もう一回</button></div><button class="link" id="out">${solo ? 'タイトルへ' : '部屋を出る'}</button></div></section>`;
  const w1 = who(first); scene = (c, w, h, t) => {
    boil(t); c.fillStyle = '#c9302a'; c.fillRect(0, 0, w, h); scribble(c, R(-20, -20, w + 40, h + 40), '#dd4433', { gap: 40, w: 20, rot: .5 }); confetti(c, w, h, t);
    const k = Math.min(1, t * 2.4), y = h * .5 + (1 - k) * 160 - Math.abs(Math.sin(t * 5)) * 14; const rest = rk.slice(1); rest.forEach((r, i) => { const q = (i / Math.max(1, rest.length) + t * .09) % 1; head(c, who(r.uid), q * (w + 80) - 40, h * .62 + Math.sin(q * 9) * 26 - Math.abs(Math.sin(t * 6 + i * 2)) * 24, .5, i % 3 === 1 ? 'miss' : 'ok'); });
    at(c, w / 2, y, Math.sin(t * 5) * .07, h / 260 * 1.1, () => head(c, w1, 0, 0, 1, 'win')); box(c, w / 2, h * 1.03, h / 260 * .72, 1, '', 0);
    text(c, '優勝！', w / 2, 38, 44, '#ffe34d', { outline: '#191514', ow: 12, rot: -.05 }); text(c, w1.name, w / 2, h - 30, 36, '#fff', { outline: '#191514', ow: 10 });
  };
  bind({ '#again': () => start(mt.game), '#pickAgain': () => room.tx('match', c => c && c.phase !== 'end' ? undefined : null), '#out': leave }); covers();
}

/* ---- 起動 ---- */
// 古い版が端末に残っていたら、1回だけ読み直す（遊んでいる途中では読み直さない）
fetch('version.json', { cache: 'no-store' }).then(r => r.json()).then(({ v }) => {
  if (v === document.documentElement.dataset.v || room || sessionStorage.fresh === v) return; sessionStorage.fresh = v; location.reload();
}).catch(() => {});
const code = location.hash.slice(1).toUpperCase();
if (/^[A-Z]{5}$/.test(code) && canOnline) {
  if (store.get('name', '')) { title(); history.replaceState(null, '', '#' + code); join(code); }
  else { const invited = () => { screen(`<section class="page">${top('部屋に招待されました')}<div class="paper">${nameField()}</div><button class="tape red" id="go">参加する</button></section>`, { '#back': title, '#go': () => { if (readName()) join(code); } }); bindFace(invited); }; invited(); }
} else title();
