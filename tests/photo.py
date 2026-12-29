"""顔写真：選ぶ → 合わせる → 部屋の相手に届く → 箱の幕間とミニゲームに出る。"""
import sys, io
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp'
def dummy(col):
    im = Image.new('RGB', (900, 1200), col); d = ImageDraw.Draw(im); d.ellipse((230, 260, 670, 820), fill=(236, 190, 150)); d.pieslice((220, 220, 680, 700), 180, 360, fill=(40, 30, 30))
    for x in (350, 550): d.ellipse((x - 25, 500, x + 25, 550), fill=(20, 20, 20))
    d.arc((350, 580, 550, 720), 20, 160, fill=(150, 30, 30), width=16); b = io.BytesIO(); im.save(b, 'JPEG'); return b.getvalue()
with sync_playwright() as pw:
    b = pw.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 760}, has_touch=True, is_mobile=True, device_scale_factor=2); errs = []; ps = []
    for n, col in (('たろう', (90, 160, 220)), ('はなこ', (240, 170, 60))):
        p = c.new_page(); p.on('pageerror', lambda e: errs.append(str(e))); p.goto('http://localhost:8123/?net=local'); p.click('#multi'); p.fill('#name', n)
        with p.expect_file_chooser() as f: p.click('#mug2')
        f.value.set_files({'name': 'a.jpg', 'mimeType': 'image/jpeg', 'buffer': dummy(col)}); p.wait_for_selector('.crop'); p.fill('.crop input', '1.6'); p.wait_for_timeout(200)
        if n == 'たろう': p.screenshot(path=OUT + '/20crop.png')
        p.click('.crop .red'); p.wait_for_selector('#mugx'); assert p.input_value('#name') == n; pic = p.evaluate('localStorage.pic'); assert len(pic) <= 16000, len(pic)
        if not ps: p.click('#make'); assert '写真も' in p.inner_text('#on'); p.click('#go'); p.wait_for_selector('.codeBig'); code = p.inner_text('.codeBig')
        else: p.fill('#code', code); p.click('#byCode button'); p.wait_for_selector('.codeBig')
        ps.append(p)
    a = ps[0]; a.bring_to_front(); a.wait_for_timeout(500); a.screenshot(path=OUT + '/21lobby.png'); a.click('#start'); a.wait_for_selector('#rn:not([hidden])', timeout=8000); a.wait_for_timeout(400); a.screenshot(path=OUT + '/22reveal.png')
    a.wait_for_selector('.game'); a.wait_for_timeout(900); a.screenshot(path=OUT + '/23inter.png')
    a.evaluate("""async () => { const { MICROS } = await import('/games/ikinokori/micro.js'); const im = new Image(); im.src = localStorage.pic; await im.decode(); document.body.innerHTML = '';
      for (const [id, t] of [['tomero', 0], ['fuke', 0]]) { const o = MICROS.find(m => m.id === id).make({ r: Math.random, lv: 0, real: 5 }); o.friend = im; const v = document.createElement('canvas'); v.width = 360; v.height = 560; v.style = 'width:50%;float:left'; document.body.append(v); if (id === 'fuke') for (let y = 130; y < 420; y += 40) { o.down(60, y); o.move(300, y); } o.draw(v.getContext('2d'), id === 'tomero' ? o.pop + o.air / 2 : 1); } }""")
    a.screenshot(path=OUT + '/24micro.png'); print(errs); assert not errs; print('OK')
