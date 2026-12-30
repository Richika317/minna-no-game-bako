import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../games/ikinokori/rules.js';
import { MICROS, KINDS } from '../games/ikinokori/micro.js';

test('ハートは4つ。3回ミスは生き残り、4回目で脱落', () => {
  let m = R.newMatch(['a', 'b', 'c'], 1, 0);
  for (let i = 1; i <= 3; i++) { m = R.settle(m, { b: 1, c: 1 }, 0); assert.equal(m.lives.a, 4 - i); assert.equal(m.phase, 'play'); }
  m = R.settle(m, { b: 1, c: 1 }, 0);
  assert.equal(m.lives.a, 0); assert.equal(m.outAt.a, 4); assert.equal(m.phase, 'play');
  for (let i = 0; i < 4; i++) m = R.settle(m, { c: 1 }, 0);
  assert.equal(m.phase, 'end'); assert.equal(m.win, 'c');
  assert.deepEqual(R.ranking(m).map(r => [r.uid, r.rank]), [['c', 1], ['b', 2], ['a', 3]]);
});
test('最後の全員が同時に脱落したら、その人たちだけで決着戦', () => {
  let m = R.newMatch(['a', 'b', 'c'], 1, 0);
  for (let i = 0; i < 4; i++) m = R.settle(m, i < 3 ? { a: 1 } : { a: 1, b: 1 }, 0);
  for (let i = 0; m.lives.c === 0 && i < 9 && !m.sudden; i++) m = R.settle(m, m.lives.a > m.lives.b ? { b: 1 } : {}, 0);
  assert.equal(m.sudden, true); assert.deepEqual([m.lives.a, m.lives.b, m.lives.c], [1, 1, 0]);
  m = R.settle(m, { b: 1 }, 0); assert.equal(m.win, 'b'); assert.equal(R.ranking(m)[1].uid, 'a');
});
test('全員の結果がそろうか、切断・時間切れで次へ進む', () => {
  const m = R.newMatch(['a', 'b'], 1, 0), t = R.times(1), end = t.intro + t.play, on = { a: { on: true }, b: { on: true } };
  assert.equal(R.shouldSettle(m, { a: 1, b: 1 }, on, end), false);
  assert.equal(R.shouldSettle(m, { a: 1, b: 1 }, on, end + 600), true);
  assert.equal(R.shouldSettle(m, { a: 1 }, on, end + 600), false);
  assert.equal(R.shouldSettle(m, { a: 1 }, { a: on.a, b: { on: false } }, end + 600), true);
  assert.equal(R.shouldSettle(m, {}, on, end + 3100), true);
});
test('同じミニゲームも同じ操作も続かず、1周で全種類出る', () => {
  const C = MICROS.length; assert.ok(C >= 112); assert.equal(new Set(MICROS.map(m => m.id)).size, C);
  for (let s = 0; s < 60; s++) { const a = Array.from({ length: C * 2 }, (_, i) => R.pickMicro(s, i + 1, C, KINDS)); let same = 0; for (let i = 1; i < a.length; i++) { assert.notEqual(a[i], a[i - 1]); same += KINDS[a[i]] === KINDS[a[i - 1]]; } assert.ok(same <= 4, '同じ操作の連続: ' + same); for (let k = 0; k < C * 2; k += C) assert.equal(new Set(a.slice(k, k + C)).size, C); }
});

// 人間に近い制約（反応 0.25 秒、指の速さに上限）で遊ぶ自動プレイヤー
const bots = {
  tomero: () => (o, t, sp) => { if (o.ok === null && t > o.pop + .25 * sp && o.h(t) > 80) o.down(180, 300); },
  nuke: () => { let y = 0; return (o, t, sp, real) => { if (!y) o.down(180, 300); const goal = (o.z + o.w / 2) * 210; y = Math.min(goal, y + 700 * real); if (o.ok === null) o.move(180, 300 + y); }; },
  yokero: () => (o, t) => {
    // いま見えているタライだけを先読みして、いちばん長く無事でいられる場所へ動く（人の「待ってから抜ける」と同じ）
    const soon = o.tubs.filter(b => t >= b.t && t < b.t + 1.15);
    let best = o.x, score = -1;
    for (const goal of [o.x, ...Array.from({ length: 15 }, (_, i) => 40 + i * 20)]) {
      let x = o.x, k = 0;
      for (; k < 40; k++) { const u = t + k * .03; x += Math.max(-27, Math.min(27, goal - x)); if (soon.some(b => { const y = o.y(b, u); return y > 385 && y < 490 && Math.abs(b.x - x) < 54; })) break; }
      const v = k - Math.abs(goal - 180) / 400; if (v > score) { score = v; best = goal; }
    }
    o.move(best, 400);
  },
  osuna: () => (o, t) => { if (o.press && t > 1.2) o.down(o.bx, o.by); },
  fuke: () => { let d = 0, st = 0; return (o, t, sp, real) => { d += 1900 * real; const row = Math.floor(d / 260), y = 140 + row * 58, f = d % 260; const x = row % 2 ? 310 - f : 50 + f; if (!st) { st = 1; o.down(50, 140); } if (y < 460) o.move(x, y); }; },
  sagase: () => (o, t, sp) => { if (t > 1.3 * sp) o.down(o.b[o.hit].x, o.b[o.hit].y); },
  renda: () => { let n = 0; return (o, t, sp) => { if (t / sp * 7 > n) { n++; o.down(1, 1); } }; },
  kire: () => (o, t) => { for (const k of o.items) if (!k.cat && !k.cut && t > k.t + .5 && t < k.t + 1.2) { const [x, y] = o.pos(k, t); if (o.items.some(c => c.cat && t > c.t && Math.hypot(o.pos(c, t)[0] - x, o.pos(c, t)[1] - y) < 80)) continue; o.down(x - 25, y - 25); o.move(x + 25, y + 25); o.up(); } },
  tsume: () => (o, t) => { if (Math.abs(o.X(t) - o.top()) < 16) o.down(1, 1); },
  kakuse: () => { let q = 0; return (o, t, sp) => { const w = o.st(t); q = w ? q + 1 : 0; if (w === 0 && t > .25 * sp) o.down(); else if (w && q > .24 * 60) o.up(); }; },
  irero: () => { let last = -9; return (o, t, sp) => { if (!o.fly && t > .35 * sp && t - last > .3 * sp) { last = t; const x = o.mx(t + o.T); o.down(180, 460); o.up(180 + (x - 180) / 300 * 100, 360); } }; },
  awasero: () => { let k = 0; return (o, t, sp) => { if (t / sp > (k + 1) * .52 && o.P[k]) { const p = o.P[k++]; o.down(p.x, p.y); const h = [p.hx, p.hy]; o.move(...h); o.up(...h); } }; },
};
function play(g, n, seed, bot, seedBot) {
  const real = R.times(n).play / 1000, sp = R.speedOf(n), o = g.make({ r: R.rng(seed, n), lv: R.levelOf(n), real });
  const dt = sp / 60, b = (bot ?? (seedBot && g.bot))?.(); for (let t = dt; t < 5; t += dt) { o.tick(dt, t); b?.(o, t, sp, 1 / 60); }
  return o.ok === null ? o.def : o.ok;
}
for (const g of MICROS) test(`${g.id}: 速くなってもクリアできる／放置の結果が正しい`, () => {
  const rate = n => { let w = 0; for (let s = 0; s < 200; s++) w += play(g, n, s, bots[g.id], true); return w / 200; };
  const r = [1, 13, 25, 37].map(rate); console.log(g.id, ...r);
  assert.ok(r[0] > .9, '1回戦'); assert.ok(r[3] > .4, '最高速');
  const idle = []; for (let s = 0; s < 200; s++) idle.push(play(g, 13, s)); const w = idle.filter(Boolean).length / 200;
  if (g.id === 'osuna') assert.ok(w > .5 && w < .8); else if (g.kind === 'still') assert.equal(w, 1); else assert.ok(w < .1, '放置で成功してはいけない: ' + w);
});
import { plan } from '../games/ikinokori/cameo.js';
test('友だちの乱入：全員の画面で同じになり、出たり出なかったりして、全員に出番がある', () => {
  const folks = ['a', 'b', 'c', 'd'].map(u => ({ u, name: u, pic: null })), count = {}, seen = { live: 0, rest: 0, inside: 0, none: 0 };
  for (let s = 0; s < 200; s++) for (let n = 1; n <= 10; n++) {
    const p = plan({ seed: s * 7919, n }, folks), q = plan({ seed: s * 7919, n }, folks);
    assert.deepEqual([p.p[0].u, p.live, p.rest, p.when, p.inside], [q.p[0].u, q.live, q.rest, q.when, q.inside]);
    count[p.p[0].u] = (count[p.p[0].u] || 0) + 1; for (const k of ['live', 'rest', 'inside']) seen[k] += !!p[k]; seen.none += !p.live && !p.rest && !p.inside; assert.ok(p.when + 1.5 < 5);
  }
  console.log(count, seen); assert.equal(Object.keys(count).length, 4); for (const u in count) assert.ok(count[u] > 350); for (const k in seen) assert.ok(seen[k] > 200, k);
});
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
test('版番号が最新（tools/stamp.py の実行忘れがない）', () => {
  const before = readFileSync('index.html', 'utf8'); execFileSync('python3', ['tools/stamp.py']); assert.equal(readFileSync('index.html', 'utf8'), before);
});
