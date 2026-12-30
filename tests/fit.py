"""いろいろな画面の大きさで、ゲーム画面が切れず、縦横の比が保たれることの確認。"""
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for w, h in [(320, 460), (320, 568), (375, 553), (390, 664), (390, 844), (412, 915), (768, 1024), (1040, 992), (844, 390)]:
        p = b.new_page(viewport={'width': w, 'height': h}); p.goto('http://localhost:8123/?net=local'); p.click('#solo'); p.click('#go'); p.click('#start'); p.wait_for_selector('.game'); p.wait_for_timeout(200)
        r = p.evaluate("() => ['.hud','.game','.fuse'].map(s => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })")
        g = r[1]; ratio = (g[2] - g[0]) / (g[3] - g[1]); assert abs(ratio - 360 / 560) < .006, (w, h, ratio)
        assert r[0][1] >= -1 and r[2][3] <= h + 1 and g[0] >= -1 and g[2] <= w + 1, (w, h, r); p.close()
    b.close(); print('OK')
