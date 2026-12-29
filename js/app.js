// タイトル、マルチプレイ（部屋一覧・部屋づくり）、待合室、ゲーム選択、結果。どのゲームにも共通の部分。
import { GAMES, gameOf } from '../games/index.js';
import { canOnline, getOnline, getSolo } from './net.js';
import { sfx, unlock, getVolume, setVolume, bgm } from './sound.js';

const app = document.getElementById('app'), $ = s => app.querySelector(s);
const COLORS = ['#ff4b3a', '#2aa7ff', '#35c26b', '#ff9ec4', '#8a5cf0', '#ff9f43', '#22b8a6', '#c8762b', '#e14fb0', '#5b6ee0', '#9bbf2d', '#8fa3bf'];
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
const bind = on => { for (const s in on) app.querySelectorAll(s).forEach(b => { b.onclick = e => { sfx.tap(); on[s](b, e); }; }); };
function covers() {
  const cs = [...app.querySelectorAll('canvas[data-cover]')]; if (!cs.length) return;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const loop = ms => {
    for (const cv of cs) { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w) continue; if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const c = cv.getContext('2d'), k = cv.width / 360; c.setTransform(k, 0, 0, k, 0, -(560 * k - cv.height) * .62); gameOf(cv.dataset.cover).cover(c, still ? 1.4 : ms / 1000); }
    if (!still) anim = requestAnimationFrame(loop);
  };
  anim = requestAnimationFrame(loop); if (still) document.fonts?.ready.then(() => { anim = requestAnimationFrame(loop); });
}

/* ---- タイトル ---- */
function title() {
  history.replaceState(null, '', location.pathname + location.search);
  screen(`<section class="title"><div class="tv"><canvas data-cover="${GAMES[Math.floor(Math.random() * GAMES.length)].id}"></canvas></div>
    <h1>みんなの<br>ゲーム箱</h1>
    <nav><button class="btn red" id="solo">ひとりで遊ぶ<small>コンピュータ戦</small></button><button class="btn blue" id="multi">マルチプレイ<small>みんなのスマホで対戦</small></button><button class="btn plain" id="conf">設定</button></nav></section>`,
  { '#solo': soloSetup, '#multi': multi, '#conf': settings });
}
const top = (t, id = 'back') => `<header class="top"><button class="back" id="${id}" aria-label="もどる"><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg></button><h2>${t}</h2></header>`;

function settings() {
  const row = (k, l) => `<label class="vol"><b>${l}</b><output id="o-${k}">${Math.round(getVolume(k) * 100)}</output><input type="range" id="v-${k}" min="0" max="100" step="5" value="${Math.round(getVolume(k) * 100)}"></label>`;
  screen(`<section class="page">${top('設定')}<div class="card">${row('bgm', 'BGMの音量')}${row('se', '効果音の音量')}</div><button class="btn plain" id="try">BGMを試聴する</button></section>`, { '#back': title, '#try': b => { const on = b.dataset.on !== '1'; b.dataset.on = on ? '1' : ''; b.textContent = on ? 'BGMを止める' : 'BGMを試聴する'; bgm(on ? 1 : 0); } });
  unmount = () => bgm(0);
  for (const k of ['bgm', 'se']) { const i = $('#v-' + k); i.oninput = () => { setVolume(k, i.value / 100); $('#o-' + k).textContent = i.value; }; if (k === 'se') i.onchange = () => sfx.ok(); }
}

/* ---- ひとり ---- */
const seg = (name, items, cur) => `<div class="seg" role="group">${items.map(([v, l]) => `<button data-${name}="${v}" aria-pressed="${v == cur}">${l}</button>`).join('')}</div>`;
function soloSetup() {
  let n = +store.get('cpuN', 3), s = +store.get('cpuS', 1);
  const draw = () => {
    screen(`<section class="page">${top('ひとりで遊ぶ')}<div class="card"><b>コンピュータの人数</b>${seg('n', [1, 2, 3, 5, 7].map(v => [v, v + '人']), n)}<b>つよさ</b>${seg('s', SKILL.map((k, i) => [i, k[0]]), s)}</div><button class="btn red" id="go">ゲームを選ぶ</button></section>`,
      { '#back': title, '[data-n]': b => { n = +b.dataset.n; draw(); }, '[data-s]': b => { s = +b.dataset.s; draw(); },
        '#go': async () => {
          store.set('cpuN', n); store.set('cpuS', s); solo = true; net = getSolo(); room = await net.open('SOLO');
          await room.set('players/me', { name: store.get('name', 'あなた') || 'あなた', joined: 0, on: true });
          for (let i = 0; i < n; i++) await room.set('players/cpu' + i, { name: CPU[i], joined: i + 1, on: true, skill: SKILL[s][1] + (i % 3 - 1) * .04 });
          enter();
        } });
  };
  draw();
}

/* ---- マルチプレイ ---- */
async function connect() { try { net = await getOnline(); solo = false; return true; } catch (e) { console.error(e); toast('つながりませんでした。電波を確認してもう一度どうぞ'); return false; } }
const nameField = () => `<label class="field"><b>なまえ</b><input id="name" maxlength="8" autocomplete="nickname" value="${esc(store.get('name', ''))}" placeholder="8文字まで"></label>`;
function readName() { const v = $('#name').value.trim().slice(0, 8); if (!v) { $('#name').focus(); toast('なまえを入れてください'); return; } store.set('name', v); return v; }

function multi() {
  if (!canOnline) return screen(`<section class="page">${top('マルチプレイ')}<div class="card"><p>オンライン対戦は準備中です。いまは「ひとりで遊ぶ」が使えます。</p></div></section>`, { '#back': title });
  screen(`<section class="page">${top('マルチプレイ')}<div class="card">${nameField()}</div>
    <button class="btn red" id="make">部屋を立てる</button>
    <h3>部屋一覧</h3><ul class="rooms" id="rooms"><li class="empty">さがしています…</li></ul>
    <form class="card code" id="byCode"><label class="field"><b>部屋番号で入る</b><input id="code" maxlength="5" autocapitalize="characters" autocomplete="off" placeholder="ABCDE"></label><button class="btn plain">入る</button></form></section>`,
  { '#back': title, '#make': () => { if (readName()) makeRoom(); } });
  $('#byCode').onsubmit = e => { e.preventDefault(); if (readName()) join($('#code').value.toUpperCase().trim()); };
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

function makeRoom() {
  let open = true;
  screen(`<section class="page">${top('部屋を立てる')}<div class="card"><label class="field"><b>部屋の名前</b><input id="rt" maxlength="14" value="${esc(store.get('name', '')).slice(0, 60)}の部屋"></label><b>部屋一覧に</b>${seg('o', [[1, '出す'], [0, '出さない']], 1)}<p class="note" id="on">だれでも一覧から入れます</p></div><button class="btn red" id="go">この部屋を立てる</button></section>`,
    { '#back': multi, '[data-o]': b => { open = b.dataset.o === '1'; app.querySelectorAll('[data-o]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#on').textContent = open ? 'だれでも一覧から入れます' : 'リンクか部屋番号を知っている人だけ入れます'; },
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
    await room.set('players/' + net.uid, { name: store.get('name', 'だれか'), joined: room.data.players?.[net.uid]?.joined ?? net.now(), on: true });
    if (info) await room.set('info', info);
  } catch (e) { console.error(e); toast('部屋に入れませんでした'); return multi(); }
  history.replaceState(null, '', '#' + code); enter();
}
async function leave() { const r = room, was = solo; room = null; if (r) { const last = people(r).length <= 1; if (!was && last) await net.announce(r.code, null)?.catch?.(() => {}); r.leave(); } was ? title() : multi(); }

/* ---- 部屋 ---- */
const people = (r = room) => Object.entries(r.data.players || {}).filter(([, p]) => p.on).sort((a, b) => a[1].joined - b[1].joined || (a[0] < b[0] ? -1 : 1));
function who(u) {
  const mt = room.data.match, ids = mt?.lives ? Object.keys(mt.lives) : people().map(p => p[0]), p = room.data.players?.[u];
  return { name: p?.name ?? mt?.names?.[u] ?? 'だれか', skill: p?.skill, color: COLORS[Math.max(0, ids.indexOf(u)) % COLORS.length] };
}
function enter() {
  screen('<section class="page" id="room"></section>'); let sig = '', beat = 0;
  const render = () => {
    if (!room) return; const mt = room.data.match;
    if (!mt) { const s = 'lobby' + JSON.stringify([room.data.players, room.data.mode, room.data.pick, room.data.votes, room.data.info]); if (s !== sig) { sig = s; lobby(); } }
    else if (mt.phase === 'end') { const s = 'end' + mt.id + (net.now() < mt.at - 200); if (s !== sig) { sig = s; ending(mt); } }
    else if (net.now() < mt.at && mt.n === 1) { if (sig !== 'rev' + mt.id) { sig = 'rev' + mt.id; reveal(mt); } }
    else if (sig !== 'play' + mt.id) { sig = 'play' + mt.id; cancelAnimationFrame(anim); unmount?.(); app.innerHTML = '<div id="play"></div><button class="quit" id="quit">ぬける</button>'; unmount = gameOf(mt.game).mount($('#play'), { net, room, uid: net.uid, solo, who }); bind({ '#quit': confirmQuit }); }
  };
  // いちばん先に入った人が、部屋一覧の表示を更新し続ける
  const announce = () => { if (!room || solo || !room.data.info?.open || people()[0]?.[0] !== net.uid) return; const n = people().length, playing = room.data.match?.phase === 'play', k = n + '/' + playing; if (k === announce.k && Date.now() - beat < 20000) return; announce.k = k; beat = Date.now(); Promise.resolve(net.announce(room.code, { title: room.data.info.title, n, playing })).catch(() => {}); };
  const go = () => { render(); announce(); };
  const iv = setInterval(go, 100); off.push(() => clearInterval(iv), room.onChange(go));
  let lock; const wake = () => { if (!document.hidden) navigator.wakeLock?.request('screen').then(l => { lock = l; }).catch(() => {}); };
  wake(); document.addEventListener('visibilitychange', wake); off.push(() => { document.removeEventListener('visibilitychange', wake); lock?.release?.(); });
  go();
}
function confirmQuit() {
  const d = document.createElement('dialog'); d.innerHTML = '<p>対戦をぬけますか？</p><div class="two"><button class="btn plain">つづける</button><button class="btn red">ぬける</button></div>';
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
    ${solo ? '' : `<div class="card invite"><div id="qr"></div><div><b class="codeBig">${room.code}</b><button class="btn plain" id="share">友だちを呼ぶ</button></div></div>`}
    <ul class="members">${ps.map(([u, p]) => `<li style="--pc:${who(u).color}">${esc(p.name)}${u === net.uid && !solo ? '<small>自分</small>' : ''}</li>`).join('')}</ul>
    <h3>ゲームの決めかた</h3>${seg('mode', modes, mode)}<p class="note">${say}</p>
    <ul class="shelf">${GAMES.map(g => { const v = mode === 'vote' ? votesOf(g.id) : []; return `<li><button data-game="${g.id}" aria-pressed="${mode !== 'random' && mine === g.id}" ${mode === 'random' ? 'disabled' : ''}><canvas data-cover="${g.id}"></canvas><span><b>${g.title}</b><small>${g.tag}</small><em>${v.map(([u]) => `<i style="--pc:${who(u).color}">${esc(who(u).name)}</i>`).join('')}</em></span></button></li>`; }).join('')}</ul>
    <button class="btn red start" id="start" ${ready ? '' : 'disabled'}>${ps.length < 2 ? 'あと1人でスタートできます' : 'スタート！'}</button></section>`;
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
  app.innerHTML = `<section class="reveal"><p>${how}</p><b id="rn"></b><canvas data-cover="${g.id}"></canvas><p class="note">${g.tag}</p></section>`;
  const b = $('#rn'); let i = 0; const spin = GAMES.length > 1 && mt.how !== 'pick' && mt.how !== 'again';
  const t = setInterval(() => { if (!b.isConnected) return clearInterval(t); if (spin && net.now() < mt.at - 1300) { b.textContent = GAMES[i++ % GAMES.length].title; sfx.roll(); } else { b.textContent = g.title; b.className = 'fix'; sfx.go(); clearInterval(t); } }, 90);
  covers();
}
function ending(mt) {
  clearView(); const g = gameOf(mt.game), rk = g.ranking(mt), first = rk[0].uid, iWon = first === net.uid; iWon ? sfx.win() : sfx.go();
  app.innerHTML = `<section class="end" style="--pc:${who(first).color}"><p>優勝</p><h1>${esc(who(first).name)}</h1><p class="note">${iWon ? '最後まで生き残りました！' : 'おめでとう！'}</p>
    <ol>${rk.map(r => `<li class="${r.uid === net.uid ? 'me' : ''}" style="--pc:${who(r.uid).color}"><i>${r.rank}</i><b>${esc(who(r.uid).name)}</b><span>${g.unit(r)}</span></li>`).join('')}</ol>
    <div class="two"><button class="btn plain" id="pickAgain">ゲームを選ぶ</button><button class="btn red" id="again">もう一回</button></div><button class="link" id="out">${solo ? 'タイトルへ' : '部屋を出る'}</button></section>`;
  bind({ '#again': () => start(mt.game), '#pickAgain': () => room.tx('match', c => c && c.phase !== 'end' ? undefined : null), '#out': leave });
}

/* ---- 起動 ---- */
const code = location.hash.slice(1).toUpperCase();
if (/^[A-Z]{5}$/.test(code) && canOnline) {
  if (store.get('name', '')) { title(); history.replaceState(null, '', '#' + code); join(code); }
  else { screen(`<section class="page">${top('部屋に招待されました')}<div class="card">${nameField()}</div><button class="btn red" id="go">参加する</button></section>`, { '#back': title, '#go': () => { if (readName()) join(code); } }); }
} else title();
