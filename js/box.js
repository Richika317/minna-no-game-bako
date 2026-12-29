// ゲーム箱（段ボール）と、箱から出てくるガラクタ
import { boil, E, P, R, fill, brush, shape, scribble, at, text, clamp, hash, face, HUES } from './ink.js';
import { pigeon } from '../games/ikinokori/art.js';
export const KRAFT = '#c99b62', K = '#191514';
export function box(c, x, y, s, open, label, shake = 0) {
  at(c, x + shake, y, shake * .012, s, () => {
    fill(c, P([[-122, 104], [150, 98], [170, 112], [-100, 122]]), 'rgba(0,0,0,.22)');
    if (open > 0) { fill(c, P([[-108, -62], [-84, -96], [128, -100], [112, -66]]), '#5a3a1c'); for (const q of [-1, 1]) { const w = 62 * open; fill(c, P([[q * 108, -64], [q * (108 + w), -64 - 34 * open + 22], [q * (96 + w), -100 - 20 * open], [q * 92, -96]]), q < 0 ? '#ddb27a' : '#b98a52'); brush(c, P([[q * 108, -64], [q * (108 + w), -64 - 34 * open + 22], [q * (96 + w), -100 - 20 * open], [q * 92, -96]]), 4, K, { close: true }); } }
    else { const top = P([[-108, -62], [-82, -98], [132, -102], [112, -66]]); fill(c, top, '#ddb27a'); brush(c, top, 5, K, { close: true }); fill(c, P([[-6, -64], [18, -100], [40, -100], [18, -65]]), '#e8d9a8'); }
    const side = P([[112, -66], [132, -102], [140, 62], [110, 100]]); if (open <= 0) { fill(c, side, '#a87c47'); brush(c, side, 5, K, { close: true }); }
    const f = P([[-110, -62], [112, -66], [110, 100], [-106, 104]]); fill(c, f, KRAFT); for (let i = 0; i < 5; i++) brush(c, [[-96 + hash(i) * 180, -40 + i * 28], [-60 + hash(i) * 170, -40 + i * 28]], 2, '#b48850'); brush(c, f, 6, K, { close: true });
    if (open <= 0) fill(c, P([[-6, -64], [18, -65], [16, -34], [10, -38], [4, -33], [-4, -37]]), '#e8d9a8');
    if (label) text(c, label, 2, 24, 46, K, { rot: -.04 });
  });
}
const toast = c => { const b = [[-30, 36], [-30, 4], [-38, -10], [-28, -28], [0, -32], [28, -28], [38, -10], [30, 4], [30, 36]]; fill(c, b, '#b8641c'); fill(c, b.map(([x, y]) => [x * .8, y * .82]), '#f6d08a'); brush(c, b, 4, K, { close: true }); for (const q of [-11, 11]) fill(c, E(q, -4, 3), K); brush(c, [[-9, 14], [9, 12]], 3.5, K); };
const daikon = c => { for (const [a, b] of [[-18, -72], [0, -82], [18, -72]]) brush(c, [[0, -30], [a * .7, -54], [a, b]], 9, '#2f7d3a'); const p = [[-22, -32], [0, -38], [22, -32], [24, 0], [12, 34], [2, 62], [-12, 34], [-25, 0]]; fill(c, p, '#fffef6'); brush(c, p, 5, K, { close: true }); brush(c, [[-14, -8], [-4, -9]], 3, K); };
const tub = c => { const p = P([[-46, -18], [46, -20], [34, 24], [-34, 24]]); fill(c, p, '#aeb9c2'); brush(c, p, 5, K, { close: true }); fill(c, E(0, -19, 47, 12), '#6f7d88'); brush(c, E(0, -19, 47, 12), 5, K, { close: true }); brush(c, [[-30, 2], [-24, 16]], 5, '#fff'); };
const sock = c => { const p = [[-16, -40], [14, -40], [14, 4], [40, 16], [42, 36], [16, 40], [-12, 28], [-18, 4]]; fill(c, p, '#f4f4ef'); brush(c, p, 4.5, K, { close: true }); brush(c, [[-15, -28], [13, -28]], 7, '#e5342b'); brush(c, [[-15, -14], [13, -14]], 7, '#2a62c9'); };
export const STUFF = [toast, daikon, tub, sock, c => pigeon(c, 0, 0, 1.25, false, 1), c => face(c, 0, 0, .8, 3), c => face(c, 0, 0, .8, 7), c => face(c, 0, 0, .8, 11), c => face(c, 0, 0, .8, 8)];

// タイトル上部：開いた箱から、ガラクタが押し合いへし合い
export function heroScene(c, w, h, t) {
  boil(t); c.fillStyle = '#38a3b8'; c.fillRect(0, 0, w, h); scribble(c, R(-20, -20, w + 40, h + 40), '#4db3c6', { gap: 30, w: 15, rot: -.5 });
  const y = h, S = w / 390, put = (i, x, d, r, s = 1, o = 0) => at(c, w / 2 + x * S, y - d * S - Math.abs(Math.sin(t * 5 + o)) * 13 * S, r + Math.sin(t * 5 + o) * .06, s * S, () => STUFF[i](c));
  const n = (h / S - 40) / 270; put(1, -96, 226 * n, -.35, 1.35, 1); put(2, 104, 226 * n, .3, 1.2, 2); put(5, -8, 218 * n, .05, 1.35, .4); put(4, 148, 118 * n, .1, 1.4, 3); put(0, -146, 116 * n, -.25, 1.4, 2.4); put(8, 74, 116 * n, .15, 1.35, 4); put(6, -66, 108 * n, -.1, 1.35, 5); put(3, 8, 74 * n, .2, 1.35, 1.7);
}
export const confetti = (c, w, h, t) => { for (let i = 0; i < 46; i++) at(c, hash(i) * w + Math.sin(t * 2 + i) * 12, (hash(i + 90) * h + t * (90 + hash(i + 7) * 110)) % (h + 30) - 15, t * 4 + i, 1, () => { c.fillStyle = HUES[i % 12]; c.fillRect(-6, -3 * Math.abs(Math.sin(t * 6 + i)) - 1, 12, 7); }); };
export { clamp };
