// 通信。どの方式でも open(code) は同じ形の「部屋」を返す。
//   net.announce(code, 情報|null) / net.watchList(fn) … 公開部屋の一覧
//   room.data / room.onChange(fn) / room.set(path, value) / room.tx(path, fn) / room.leave()
import { firebaseConfig } from '../config.js';

const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';

const dig = (o, path) => path.split('/').reduce((a, k) => a?.[k], o);
function put(o, path, val) {
  const keys = path.split('/'), last = keys.pop();
  for (const k of keys) o = o[k] ??= {};
  if (val == null) delete o[last]; else o[last] = JSON.parse(JSON.stringify(val));
}

// 練習用（この端末だけ）と、?net=local の動作確認用（同じブラウザのタブどうし）
function localNet(shared) {
  let uid = 'me';
  if (shared) {
    uid = sessionStorage.uid ||= 'u' + Math.random().toString(36).slice(2, 9);
  }
  return {
    uid, now: () => Date.now(), online: shared,
    async exists(code) { return !!localStorage['bako:' + code]; },
    async announce(code, info) {
      if (!shared) return;
      if (info) localStorage['bakolist:' + code] = JSON.stringify({ ...info, at: Date.now() }); else delete localStorage['bakolist:' + code];
    },
    watchList(fn) {
      const read = () => fn(Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('bakolist:')).map(k => [k.slice(9), JSON.parse(localStorage[k])])));
      read(); const t = setInterval(read, 700); return () => clearInterval(t);
    },
    async open(code) {
      const key = 'bako:' + code, subs = new Set();
      const ch = shared ? new BroadcastChannel(key) : null;
      // 別タブの localStorage は反映が遅れることがあるので、版番号の新しいほうを使う
      const load = () => { if (!shared) return room.data; const d = JSON.parse(localStorage[key] || '{}'); return (d._v || 0) >= (room.data._v || 0) ? d : structuredClone(room.data); };
      const save = d => { room.data = d; if (shared) { d._v = (d._v || 0) + 1; localStorage[key] = JSON.stringify(d); ch.postMessage(d); } subs.forEach(f => f()); };
      const alone = fn => shared && navigator.locks ? navigator.locks.request(key, fn) : fn();
      const room = {
        code, data: {},
        onChange(f) { subs.add(f); return () => subs.delete(f); },
        set: async (path, val) => alone(() => { const d = load(); put(d, path, val); save(d); }),
        tx: async (path, fn) => alone(() => { const d = load(), r = fn(dig(d, path) ?? null); if (r === undefined) return; put(d, path, r); save(d); }),
        async leave() { subs.clear(); await this.set('cast/' + uid, null); await this.set('players/' + uid, null); ch?.close(); },
      };
      room.data = load();
      if (ch) ch.onmessage = e => { if ((e.data._v || 0) < (room.data._v || 0)) return; room.data = e.data; subs.forEach(f => f()); };
      return room;
    },
  };
}

async function firebaseNet() {
  const [A, U, D] = await Promise.all(['app', 'auth', 'database'].map(m => import(SDK + `firebase-${m}.js`)));
  const app = A.initializeApp(firebaseConfig), db = D.getDatabase(app);
  const { user } = await U.signInAnonymously(U.getAuth(app));
  let offset = 0;
  D.onValue(D.ref(db, '.info/serverTimeOffset'), s => { offset = s.val() || 0; });
  const at = (code, p) => D.ref(db, `rooms/${code}${p ? '/' + p : ''}`);
  return {
    uid: user.uid, now: () => Date.now() + offset, online: true,
    announce: (code, info) => D.set(D.ref(db, 'lobby/' + code), info && { ...info, at: D.serverTimestamp() }),
    watchList(fn) {
      return D.onValue(D.ref(db, 'lobby'), s => {
        const all = s.val() || {}, now = Date.now() + offset;
        // だれもいなくなった部屋の表示を片づける
        for (const c in all) if (now - all[c].at > 150000) D.remove(D.ref(db, 'lobby/' + c)).catch(() => {});
        fn(all);
      }, () => fn(null));
    },
    async exists(code) { return (await D.get(at(code, 'created'))).exists(); },
    async open(code) {
      const subs = new Set(), offs = [];
      const me = at(code, 'players/' + user.uid), cast = at(code, 'cast/' + user.uid);
      const room = {
        code, data: {},
        onChange(f) { subs.add(f); return () => subs.delete(f); },
        set: (p, v) => D.set(at(code, p), v),
        tx: (p, fn) => D.runTransaction(at(code, p), fn, { applyLocally: false }),
        async leave() {
          offs.forEach(f => f()); subs.clear();
          await D.onDisconnect(me).cancel(); await D.onDisconnect(cast).cancel(); await D.remove(cast);
          await D.remove(me);
        },
      };
      if (!(await this.exists(code))) await D.set(at(code, 'created'), D.serverTimestamp());
      await new Promise((ok, ng) => offs.push(D.onValue(at(code), s => {
        room.data = s.val() || {}; subs.forEach(f => f()); ok();
      }, ng)));
      // 切れたら on:false、つながり直したら on:true
      offs.push(D.onValue(D.ref(db, '.info/connected'), async s => {
        if (!s.val()) return;
        await D.onDisconnect(me).update({ on: false, pic: null }); await D.onDisconnect(cast).remove(); // 切れたら写真はすぐ消す
        if (room.data.players?.[user.uid]) D.update(me, { on: true, ...(room.pic ? { pic: room.pic } : {}) }).then(() => room.cast && D.set(cast, room.cast)).catch(() => {});
      }));
      return room;
    },
  };
}

const wantLocal = new URLSearchParams(location.search).get('net') === 'local';
export const canOnline = wantLocal || !!firebaseConfig;
let online;
export const getOnline = () => online ??= (wantLocal ? Promise.resolve(localNet(true)) : firebaseNet()).catch(e => { online = null; throw e; });
export const getSolo = () => localNet(false);
