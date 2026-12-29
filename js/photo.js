// 友だちの顔写真。端末の中で小さく切り抜き、その部屋の人にだけ届ける（GitHubには置かない）。
import { E, fill, brush, trace, at, face } from './ink.js';
export const PIC = 144, isPic = s => typeof s === 'string' && s.length <= 16000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s);
const cache = new Map();
export function picture(src) {
  if (!isPic(src)) return null; let i = cache.get(src); if (!i) { i = new Image(); i.src = src; cache.set(src, i); } return i.complete && i.naturalWidth ? i : null;
}
// 参加者の顔。写真があれば切り抜きシール、なければ落書き顔
export function head(c, p, x, y, s, mood = 'ok') {
  const im = picture(p.pic); if (!im) return face(c, x, y, s, p.i, mood);
  at(c, x, y, mood === 'dead' ? .3 : mood === 'miss' ? -.12 : 0, s, () => {
    const e = E(0, 0, 43, 52, 0, 16); fill(c, e.map(([a, b]) => [a + 5, b + 6]), 'rgba(0,0,0,.28)'); fill(c, e.map(([a, b]) => [a * 1.13, b * 1.11]), '#fff');
    c.save(); trace(c, e, true); c.clip(); if (mood === 'dead') c.filter = 'grayscale(1)'; c.drawImage(im, -54, -54, 108, 108); if (mood === 'dead') { c.filter = 'none'; c.globalAlpha = .45; c.fillStyle = '#b9b4ae'; c.fillRect(-60, -60, 120, 120); } c.restore();
    if (mood === 'miss') for (const q of [-46, 48]) fill(c, E(q, -16, 6, 11), '#5cc0ee');
    if (mood === 'win') { fill(c, [[-34, -44], [-38, -74], [-17, -60], [0, -84], [17, -60], [38, -74], [34, -44]], '#f4cf2a'); brush(c, [[-34, -44], [-38, -74], [-17, -60], [0, -84], [17, -60], [38, -74], [34, -44]], 4, '#191514', { close: true }); }
  });
}
// 端末の写真を選ぶ
export const pickFiles = many => new Promise(done => { const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.multiple = !!many; f.oncancel = () => done([]); f.onchange = () => done([...f.files]); f.click(); });
// 丸の中に顔を合わせる画面。{pic, name}、やめたら null、読めない写真なら undefined
export const crop = (file, naming) => new Promise(done => {
  const url = URL.createObjectURL(file), im = new Image(); im.onerror = () => { URL.revokeObjectURL(url); done(undefined); };
  im.onload = () => {
    const d = document.createElement('dialog'); d.className = 'crop'; d.innerHTML = `<p>指で動かして、丸の中に顔を合わせる</p><canvas width="520" height="520"></canvas><label>大きさ<input type="range" min="1" max="5" step="0.02" value="1.3"></label>${naming ? '<label class="field"><b>よび名</b><input id="cname" maxlength="8" placeholder="8文字まで"></label>' : ''}<div class="two"><button class="tape white">やめる</button><button class="tape red">これにする</button></div>`;
    document.body.append(d); const cv = d.querySelector('canvas'), c = cv.getContext('2d'), z = d.querySelector('[type=range]'), [no, yes] = d.querySelectorAll('button'); let x = 0, y = 0, p = null;
    const paint = (g, S) => { const k = S / Math.min(im.width, im.height) * z.value, mx = Math.max(0, (im.width * k - S) / 2) / S, my = Math.max(0, (im.height * k - S) / 2) / S; x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y)); g.drawImage(im, S / 2 + x * S - im.width * k / 2, S / 2 + y * S - im.height * k / 2, im.width * k, im.height * k); };
    const draw = () => { c.fillStyle = '#fff'; c.fillRect(0, 0, 520, 520); paint(c, 520); c.fillStyle = 'rgba(20,15,10,.62)'; c.beginPath(); c.rect(0, 0, 520, 520); c.moveTo(467, 260); c.ellipse(260, 260, 207, 250, 0, 0, Math.PI * 2); c.fill('evenodd'); };
    cv.onpointerdown = e => { p = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (!p) return; const w = cv.clientWidth; x += (e.clientX - p[0]) / w; y += (e.clientY - p[1]) / w; p = [e.clientX, e.clientY]; draw(); }; cv.onpointerup = cv.onpointercancel = () => { p = null; }; z.oninput = draw;
    const end = v => { d.remove(); URL.revokeObjectURL(url); done(v); }; no.onclick = () => end(null); d.oncancel = () => end(null);
    yes.onclick = () => {
      const n = d.querySelector('#cname'), name = n?.value.trim().slice(0, 8); if (n && !name) { n.focus(); return; }
      const o = document.createElement('canvas'); o.width = o.height = PIC; const g = o.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, PIC, PIC); paint(g, PIC); let q = .8, s; do { s = o.toDataURL('image/jpeg', q); q -= .1; } while (s.length > 16000 && q > .1); end(isPic(s) ? { pic: s, name } : undefined);
    };
    draw(); d.showModal();
  };
  im.src = url;
});
