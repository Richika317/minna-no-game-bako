"""画面の通しテスト。別ターミナルで `python3 -m http.server 8123` を動かしてから実行する。"""
import sys, os
from playwright.sync_api import sync_playwright
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/shots'; os.makedirs(OUT, exist_ok=True)
B = 'http://localhost:8123/?net=local'; errs = []
def page(ctx, url=B):
    p = ctx.new_page(); p.on('pageerror', lambda e: errs.append(str(e))); p.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and errs.append(m.text)); p.goto(url); return p
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'])
    ctx = b.new_context(viewport={'width': 390, 'height': 760}, has_touch=True, is_mobile=True, device_scale_factor=2)
    a = page(ctx); a.wait_for_timeout(900); a.screenshot(path=f'{OUT}/01title.png')
    a.click('#conf'); a.screenshot(path=f'{OUT}/02conf.png'); a.fill('#v-bgm', '20'); assert a.inner_text('#o-bgm') == '20'; a.click('#back')
    a.click('#conf'); assert a.input_value('#v-bgm') == '20'; a.click('#back')
    # ひとり
    a.click('#solo'); a.screenshot(path=f'{OUT}/03solo.png'); a.click('#go'); a.wait_for_timeout(400); a.screenshot(path=f'{OUT}/04sololobby.png'); a.click('#start')
    a.wait_for_timeout(1200); a.screenshot(path=f'{OUT}/05reveal.png'); a.wait_for_timeout(2600); a.screenshot(path=f'{OUT}/06inter.png'); a.wait_for_timeout(1700); a.screenshot(path=f'{OUT}/07word.png')
    a.click('#quit'); a.wait_for_timeout(200); a.screenshot(path=f'{OUT}/08quit.png'); a.click('dialog .red'); a.wait_for_selector('#solo')
    # マルチ
    a.click('#multi'); a.fill('#name', 'たろう'); a.wait_for_timeout(300); a.click('#make'); a.screenshot(path=f'{OUT}/09make.png'); a.click('#go'); a.wait_for_selector('.codeBig')
    code = a.inner_text('.codeBig'); ps = [a]
    for n in ['はなこ', 'けん']:
        p = page(ctx); p.click('#multi'); p.fill('#name', n); p.wait_for_selector('[data-code]', timeout=5000)
        if n == 'はなこ': p.screenshot(path=f'{OUT}/10list.png')
        p.click(f'[data-code={code}]'); p.wait_for_selector('.codeBig'); ps.append(p)
    a.wait_for_function("() => document.querySelectorAll('.members li').length === 3", timeout=8000)
    for p in ps[:2]: p.click('[data-game]')
    a.wait_for_function("() => document.querySelectorAll('.slip em canvas').length === 2", timeout=8000); a.bring_to_front(); a.screenshot(path=f'{OUT}/11lobby.png', full_page=True)
    ps[1].click('#start')
    get = "() => { const r = JSON.parse(localStorage['bako:%s']); return r.match }" % code
    a.wait_for_function("k => JSON.parse(localStorage[k]).match", arg='bako:' + code)
    ids = a.evaluate(get)['lives']; me = [p.evaluate('() => sessionStorage.uid') for p in ps]
    # aだけ毎回成功させ、けんは途中で抜ける
    a.evaluate("() => setInterval(() => { if (window.__micro) window.__micro.ok = true }, 50)")
    ps[1].evaluate("() => { let n=0; setInterval(() => { if (window.__micro) window.__micro.ok = false }, 50) }")
    ps[2].evaluate("() => setInterval(() => { if (window.__micro) window.__micro.ok = Math.random() < 2 }, 50)")
    a.wait_for_function("(k) => JSON.parse(localStorage[k]).match.n === 5", arg='bako:' + code, timeout=90000)
    m = a.evaluate(get); print(m['lives']); assert m['lives'][me[1]] == 0 and m['lives'][me[0]] == 4 and m['lives'][me[2]] == 4
    a.wait_for_timeout(700); a.screenshot(path=f'{OUT}/12out.png')
    ps[1].bring_to_front(); ps[1].wait_for_selector('.ojama'); ps[1].wait_for_function("() => document.querySelector('.game').dataset.phase === 'play'"); ps[1].screenshot(path=f'{OUT}/13spect.png')
    ps[1].locator('.ojama button').nth(0).click(); a.bring_to_front(); a.wait_for_timeout(450); a.screenshot(path=f'{OUT}/14ojama.png')
    ps[2].close()  # 途中で接続が切れた人は、時間切れのミスが4回で脱落する
    a.wait_for_selector('.end', timeout=90000); a.wait_for_timeout(500); a.screenshot(path=f'{OUT}/15end.png'); assert a.inner_text('.end li:first-child b') == 'たろう'
    a.click('#pickAgain'); a.wait_for_selector('.codeBig'); ps[1].wait_for_selector('.codeBig')
    print('errors', errs); assert not errs; b.close(); print('OK')
