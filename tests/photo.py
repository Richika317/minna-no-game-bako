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
    a.screenshot(path=OUT + '/24micro.png')
    # 友だちの顔：まとめて登録 → CPU戦の相手と乱入、部屋の相手にも届く
    for p in ps: p.close()
    q = c.new_page(); q.on('pageerror', lambda e: errs.append(str(e))); q.goto('http://localhost:8123/?net=local'); q.click('#alb')
    with q.expect_file_chooser() as f: q.click('#add')
    f.value.set_files([{'name': f'{i}.jpg', 'mimeType': 'image/jpeg', 'buffer': dummy(col)} for i, col in enumerate([(200, 80, 80), (80, 200, 120), (150, 90, 210)])])
    for n in ('ゆうき', 'だいち', 'そら'):
        q.wait_for_selector('.crop'); q.click('.crop .red'); assert q.locator('.crop').count() == 1  # よび名なしでは進まない
        q.fill('#cname', n); q.click('.crop .red'); q.wait_for_timeout(250)
    q.wait_for_function("() => document.querySelectorAll('.album li').length === 3"); q.wait_for_timeout(400); q.screenshot(path=OUT + '/25album.png')
    q.click('[data-del="2"]'); assert q.locator('.album li').count() == 2; q.click('#back')
    q.click('#solo'); q.click('[data-n="1"]'); q.click('#go'); q.wait_for_timeout(400); assert 'ゆうき' in q.inner_text('.members') and 'だいち' in q.inner_text('.room'); q.screenshot(path=OUT + '/26solo.png'); q.click('#out')
    q.click('#multi'); q.click('#make'); q.click('#go'); q.wait_for_selector('.codeBig'); code = q.inner_text('.codeBig')
    r = c.new_page(); r.on('pageerror', lambda e: errs.append(str(e))); r.goto('http://localhost:8123/?net=local#' + code); r.wait_for_selector('.codeBig'); r.wait_for_function("() => document.querySelector('.room').innerText.includes('ゆうき')")
    q.bring_to_front(); q.click('#out'); q.wait_for_selector('#make'); r.wait_for_function("k => { const d = JSON.parse(localStorage[k]); return Object.keys(d.cast).length === 1 && Object.keys(d.players).length === 1; }", arg='bako:' + code, timeout=3000)  # 出た人の写真は残らない
    r.bring_to_front(); r.click('#out'); r.wait_for_selector('#make'); r.wait_for_function("k => { const d = JSON.parse(localStorage[k]); return !Object.keys(d.cast).length && !Object.keys(d.players).length; }", arg='bako:' + code, timeout=3000)
    print(errs); assert not errs; print('OK')
