"""Plays every game in a real browser. Needs Python Playwright and Chrome.
Run from the repo folder: python3 test/play.py"""
import http.server, threading, functools, re, os, shutil, sys
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
server = http.server.ThreadingHTTPServer(('localhost', 0), functools.partial(Quiet, directory='.'))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://localhost:{server.server_port}/'
errors = []

def open_page(browser, **kw):
    ctx = browser.new_context(viewport={'width': 1180, 'height': 820}, has_touch=True, **kw)
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.wait_for_selector('.home')
    return ctx, page

press = lambda p, k: p.evaluate("k => document.dispatchEvent(new KeyboardEvent('keydown', {key: k, bubbles: true}))", k)
def type_number(p, n):
    for d in str(n): press(p, d)
    press(p, 'Enter')
def evaluate(t):
    a, op, b = t.replace('=', '').split()
    return {'+': int(a)+int(b), '−': int(a)-int(b), '×': int(a)*int(b)}[op]
hint = lambda p: p.get_by_role('button', name='Hint', exact=True).click()

def solve(p, game):
    if game in ('cages', 'kakuro', 'sudoku'):
        for _ in range(120):
            if p.locator('dialog').count(): break
            hint(p); p.wait_for_timeout(5)
            if p.locator('.cell').evaluate_all("c => c.every(e => (e.querySelector('.value') ?? e).textContent)"): break
    elif game == 'target':
        while p.locator('.tile').count() > 1:
            hint(p)
            a, op, b = re.match(r'Try (\d+) (\S) (\d+)\.', p.locator('.radio').inner_text()).groups()
            sel = p.locator('.tile.selected')
            if sel.count(): sel.click()
            tiles = p.locator('.tile').all_inner_texts()
            i = tiles.index(a); j = next(k for k, t in enumerate(tiles) if t == b and k != i)
            p.locator('.tile').nth(i).click()
            p.locator('.key.op', has_text=op).click()
            p.locator('.tile').nth(j).click()
    elif game == 'codes':
        for c in p.locator('.clue-card').all():
            c.locator('.box').click()
            type_number(p, evaluate(c.locator('span').inner_text()))
    elif game == 'drill':
        p.get_by_role('button', name='Start the chase').click()
        for _ in range(12): 
            for d in str(evaluate(p.locator('.sum').inner_text())): press(p, d)
        press(p, '9'); press(p, '9'); press(p, '9')
        p.clock.run_for(61_000)
    else:
        if game == 'machine': p.get_by_role('button', name='I know the rule').click()
        # Try every number in every open box until all are filled.
        p.evaluate("""() => {
            const press = (key) => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
            for (let n = 0; n < 700; n++) for (const box of document.querySelectorAll('.box:not(.done)')) {
                box.click();
                [...String(n)].forEach(press);
                press('Enter');
            }
        }""")

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('google-chrome'))

    # Every game, every level, can be finished.
    ctx, p = open_page(browser)
    p.clock.install()
    for i, game in enumerate(['cages', 'target', 'drill', 'codes', 'machine', 'pattern', 'pyramid', 'kakuro', 'sudoku']):
        for level in range(1, 8):
            p.evaluate("""([g, l]) => { const d = JSON.parse(localStorage['math-games'] || '{}'); d.games ??= {};
                d.games[g] = {level: l, clean: 0, rough: 0, solved: 0, seen: true}; localStorage['math-games'] = JSON.stringify(d); }""", [game, level])
            p.reload(); p.wait_for_selector('.room')
            p.locator('.room').nth(i).click()
            solve(p, game)
            p.clock.run_for(1000)
            p.wait_for_selector('dialog', timeout=5000)
            if level == 1: print(game, '|', p.locator('dialog').inner_text().replace('\n', ' / '))
            top = p.evaluate("g => import('/js/registry.js').then(m => m.GAMES[g].screen.levels.length)", game)
            if level == top: break
    ctx.close()

    # Missions light the vault, and the vault pays out.
    ctx, p = open_page(browser)
    p.clock.install()
    p.evaluate("localStorage['math-games'] = JSON.stringify({...JSON.parse(localStorage['math-games']), lights: 6})")
    p.reload()
    for m in range(3):
        while not p.locator('.mission').nth(m).evaluate("e => e.classList.contains('complete')"):
            p.locator('.mission').nth(m).click()
            if p.locator('dialog').count(): p.locator('dialog button').click(); p.wait_for_selector('dialog', state='detached')
            solve(p, p.locator('main').get_attribute('class').split('game-')[1])
            p.clock.run_for(1000)
            p.locator('dialog').get_by_role('button', name='Headquarters').click()
    p.get_by_role('button', name='Open the vault').click()
    print('vault |', p.locator('dialog').inner_text().replace('\n', ' / '))
    p.locator('dialog button').click()
    p.wait_for_selector('.prizes li', timeout=5000)
    assert p.locator('.prizes li').count() == 1
    p.screenshot(path='/tmp/after.png', full_page=True)
    ctx.close()

    # A physical keyboard's Return key enters an answer after its box is tapped.
    ctx, p = open_page(browser)
    p.locator('.room').nth(3).click(); p.locator('dialog button').click()
    card = p.locator('.clue-card').nth(1); card.locator('.box').click()
    p.keyboard.type(str(evaluate(card.locator('span').inner_text()))); p.keyboard.press('Enter')
    assert card.locator('.box.done').count() == 1
    ctx.close()

    # Works with no connection after one visit.
    ctx, p = open_page(browser)
    p.evaluate("navigator.serviceWorker.ready.then(() => 1)")
    p.wait_for_function("caches.keys().then(async k => k.length === 1 && (await (await caches.open(k[0])).keys()).length > 30)")
    p.reload()
    ctx.set_offline(True); server.shutdown(); server.server_close()
    p.reload(); p.wait_for_selector('.room')
    p.locator('.room').first.click()
    assert p.locator('.cell').count() == 9
    assert p.evaluate("Promise.all(['400 16px Lexend','900 16px Londrina'].map(f => document.fonts.load(f))).then(r => r.every(x => x.length))")
    print('offline | ok')
    browser.close()

assert not errors, errors
print('all passed')
