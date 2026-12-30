// いきのこり5秒の進行。画面にも通信にも触らない純粋な計算だけを置く。
export const HEARTS = 4;
export const UNITS = 5; // ミニゲームの長さ（ゲーム内の秒）。速くなるほど実時間は縮む

export const levelOf = n => Math.floor((n - 1) / 4);
export const speedOf = n => Math.min(2, 1 + levelOf(n) * .12);
export function times(n) {
  const sp = speedOf(n), word = Math.max(1000, 1350 / sp), intro = (n === 1 ? 2600 : 2200 / Math.sqrt(sp)) + word;
  return { intro, word, play: UNITS * 1000 / sp };
}

export function rng(seed, n) {
  let a = (seed ^ Math.imul(n, 0x9E3779B1)) >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function bag(seed, k, count, kinds) {
  const r = rng(seed, 1e6 + k), b = [...Array(count).keys()];
  for (let i = count - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  // 同じ操作のゲームが続かないように、近くのものと入れかえる
  if (kinds) for (let i = 1; i < count; i++) if (kinds[b[i]] === kinds[b[i - 1]]) for (let j = i + 1; j < count; j++) if (kinds[b[j]] !== kinds[b[i - 1]]) { [b[i], b[j]] = [b[j], b[i]]; break; }
  return b;
}
// 全種類を1周するまで同じものは出ない。周の変わり目でも連続しない
export function pickMicro(seed, n, count, kinds) {
  const k = Math.floor((n - 1) / count), i = (n - 1) % count, b = bag(seed, k, count, kinds);
  if (k > 0 && count > 1) { const prev = pickMicro(seed, k * count, count, kinds); if (b[0] === prev) [b[0], b[1]] = [b[1], b[0]]; }
  return b[i];
}

export function newMatch(uids, seed, at) {
  return { seed, n: 1, at, phase: 'play', size: uids.length, lives: Object.fromEntries(uids.map(u => [u, HEARTS])) };
}
export const alive = m => Object.keys(m.lives).filter(u => m.lives[u] > 0);

export function shouldSettle(m, results, players, now) {
  if (m.phase !== 'play') return false;
  const t = times(m.n), end = m.at + t.intro + t.play;
  if (now < end + 500) return false;
  return now > end + 3000 || alive(m).every(u => results[u] != null || players[u]?.on !== true);
}

export function settle(m, results, now) {
  const lives = { ...m.lives }, outAt = { ...m.outAt }, miss = {}, before = alive(m);
  for (const u of before) if (results[u] !== 1) { lives[u]--; miss[u] = true; if (!lives[u]) outAt[u] = m.n; }
  const next = { ...m, lives, outAt, miss, n: m.n + 1, at: now + 200, sudden: false };
  const left = before.filter(u => lives[u] > 0);
  if (m.size === 1) { if (!left.length) next.phase = 'end'; return next; }
  if (left.length === 1) { next.phase = 'end'; next.win = left[0]; }
  else if (!left.length) {
    // 全員同時に脱落 → その人たちだけハート1つで決着戦
    for (const u of before) { lives[u] = 1; delete outAt[u]; }
    next.sudden = true;
  }
  return next;
}

export function ranking(m) {
  const key = u => m.lives[u] > 0 ? Infinity : m.outAt?.[u] ?? 0;
  const us = Object.keys(m.lives).sort((a, b) => key(b) - key(a));
  return us.map(u => ({ uid: u, rank: 1 + us.filter(v => key(v) > key(u)).length, rounds: m.outAt?.[u] ?? m.n - 1 }));
}
