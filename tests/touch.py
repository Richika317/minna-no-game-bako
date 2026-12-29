"""長押し・連打でブラウザのメニューや拡大が出ず、ゲームの操作は届くことの確認。"""
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b = pw.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 760}, has_touch=True, is_mobile=True); p = c.new_page(); errs = []
    p.on('pageerror', lambda e: errs.append(str(e))); p.goto('http://localhost:8123/?net=local')
    fire = "(s) => ['contextmenu','selectstart','touchstart','dblclick'].map(n => !document.querySelector(s).dispatchEvent(new Event(n, {bubbles:true, cancelable:true})))"
    assert p.evaluate(fire, 'h1') == [True, True, False, True]
    p.tap('#multi'); assert not any(p.evaluate(fire, '#name')); p.fill('#name', 'あ'); p.tap('#back')
    p.tap('#solo'); p.tap('#go'); p.tap('#start'); p.wait_for_selector('.stage canvas'); assert all(p.evaluate(fire, '.stage canvas')); assert p.evaluate(fire, '#quit')[2] is False
    p.wait_for_function("() => window.__micro && document.querySelector('.inter').hidden && document.querySelector('.word').hidden", timeout=20000)
    p.evaluate("() => { window.hits = 0; const d = window.__micro.down; window.__micro.down = function (...a) { window.hits++; return d?.apply(this, a); } }")
    for _ in range(5): p.touchscreen.tap(195, 400)
    assert p.evaluate('hits') == 5; p.tap('#quit'); p.wait_for_selector('dialog'); p.tap('dialog .red'); p.wait_for_selector('#solo'); assert not errs; print('OK')
