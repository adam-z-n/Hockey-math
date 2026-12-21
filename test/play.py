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
FRACTIONS = {'½': 1/2, '⅓': 1/3, '⅔': 2/3, '¼': 1/4, '¾': 3/4, '⅕': 1/5, '⅖': 2/5, '⅗': 3/5, '⅘': 4/5, '⅙': 1/6, '⅚': 5/6, '⅛': 1/8, '⅜': 3/8, '⅝': 5/8, '⅞': 7/8, '⅒': 1/10}
def evaluate(t):
    t = t.replace('=', '').strip()
    if ' of ' in t:
        f, n = t.split(' of ')
        v = FRACTIONS[f] * int(n)
    else:
        v = eval(t.replace('×', '*').replace('÷', '/').replace('−', '-'))
    v = round(v, 4)
    return int(v) if v == int(v) else v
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
        p.get_by_role('button', name='Drop the puck').click()
        for _ in range(12): 
            for d in str(evaluate(p.locator('.sum').inner_text())): press(p, d)
        press(p, '9'); press(p, '9'); press(p, '9')
        p.clock.run_for(61_000)
    else:
        if game == 'machine': p.get_by_role('button', name='I know the rule').click()
        # Try every likely number in every open box until all are filled:
        # whole numbers, numbers below zero, decimals in steps of 0.005, and save percentages.
        p.evaluate("""() => {
            const press = (key) => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
            const tries = [], add = (t) => tries.includes(t) || tries.push(t);
            for (let n = 0; n <= 300; n++) add(String(n));
            for (let n = 999; n >= 800; n--) add('.' + n);
            for (let n = 1; n <= 2000; n++) add(String(n * 5 / 100));
            for (let n = 1; n <= 20000; n++) add(String(n * 5 / 1000));
            for (let n = 301; n <= 1000; n++) add(String(n));
            for (let n = 1; n <= 60; n++) add('-' + n);
            for (let pass = 0; pass < 3; pass++) for (const box of document.querySelectorAll('.box:not(.done)')) {
                for (const t of tries) {
                    if (box.classList.contains('done')) break;
                    box.click(); [...t].forEach(press); press('Enter');
                }
            }
        }""")
        if game == 'stats':
            for b in p.locator('.pick').all():
                if p.locator('dialog').count(): break
                b.click(); p.clock.run_for(800)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROME') or shutil.which('google-chrome'))

    # Every game, every level, can be finished.
    ctx, p = open_page(browser)
    p.clock.install()
    for i, game in enumerate(['stats', 'cages', 'target', 'drill', 'codes', 'machine', 'pattern', 'pyramid', 'kakuro', 'sudoku']):
        for level in range(1, 8):
            p.evaluate("""([g, l]) => { const d = JSON.parse(localStorage['hockey-math'] || '{}'); d.games ??= {};
                d.sound = false; d.games[g] = {level: l, clean: 0, rough: 0, solved: 0, seen: true}; localStorage['hockey-math'] = JSON.stringify(d); }""", [game, level])
            p.reload(); p.wait_for_selector('.room')
            p.locator('.room').nth(i).click()
            solve(p, game)
            p.clock.run_for(1000)
            p.wait_for_selector('dialog', timeout=5000)
            print(game, level, flush=True)
            if level == 1: print(game, '|', p.locator('dialog').inner_text().replace('\n', ' / '))
            top = p.evaluate("g => import('/js/registry.js').then(m => m.GAMES[g].screen.levels.length)", game)
            if level == top: break
    ctx.close()

    # Missions light the vault, and the vault pays out.
    ctx, p = open_page(browser)
    p.clock.install()
    # An old save with 8 lights becomes 80 points; three missions bring it past 90.
    p.evaluate("localStorage['hockey-math'] = JSON.stringify({...JSON.parse(localStorage['hockey-math']), lights: 8, sound: false})")
    p.reload()
    for m in range(3):
        while not p.locator('.mission').nth(m).evaluate("e => e.classList.contains('complete')"):
            p.locator('.mission').nth(m).click()
            if p.locator('dialog').count(): p.locator('dialog button').click(); p.wait_for_selector('dialog', state='detached')
            solve(p, p.locator('main').get_attribute('class').split('game-')[1])
            p.clock.run_for(1000)
            p.locator('dialog').get_by_role('button', name='Locker room').click()
    p.get_by_role('button', name='Claim the award').click()
    print('vault |', p.locator('dialog').inner_text().replace('\n', ' / '))
    p.locator('dialog button').click()
    p.wait_for_selector('.prizes:not(.awards) li', timeout=5000)
    assert p.locator('.prizes:not(.awards) li').count() == 1
    p.screenshot(path=os.environ.get('SHOTS', '/tmp') + '/after.png', full_page=True)
    ctx.close()

    # Practice levels earn nothing; the daily shot pays out; clearing a hard level wins a level award.
    ctx, p = open_page(browser)
    p.clock.install()
    def setup(games, shot=None):
        p.evaluate("""([games, shot]) => { const d = JSON.parse(localStorage['hockey-math']); d.sound = false;
            for (const [g, v] of Object.entries(games)) d.games[g] = { clean: 0, rough: 0, solved: 1, seen: true, ...v };
            if (shot) d.daily.shot = { id: shot, taken: false, scored: false };
            localStorage['hockey-math'] = JSON.stringify(d); }""", [games, shot])
        p.reload(); p.wait_for_selector('.room')
    def finish(game):
        solve(p, game); p.clock.run_for(1000); p.wait_for_selector('dialog', timeout=5000)
        text = p.locator('dialog').inner_text()
        p.locator('dialog').get_by_role('button', name='Locker room').click(); p.wait_for_selector('.home')
        return text
    setup({'stats': {'level': 1, 'floor': 3, 'best': 3}})
    p.locator('.room').nth(0).click()
    assert 'Practice' in p.locator('.radio').inner_text()
    text = finish('stats')
    assert 'Practice level' in text and 'goal' in text and '+' not in text, text
    print('practice |', text.replace('\n', ' / '))
    setup({'stats': {'level': 3, 'floor': 3, 'best': 3}}, shot='stats')
    p.locator('.shot').click()
    assert 'SHOT ON GOAL' in p.locator('header').inner_text().upper()
    text = finish('stats')
    assert 'scores' in text and '+24 goals' in text, text   # level 4: 4 goals, plus 20 for the shot
    assert p.locator('.shot').is_disabled()
    print('shot |', text.replace('\n', ' / '))
    setup({'stats': {'level': 5, 'floor': 5, 'best': 4}})
    p.locator('.room').nth(0).click()
    text = finish('stats')
    assert 'Golden Glove' in text and 'Hall of Fame' in text, text
    assert 'HALL OF FAME' in p.locator('.room').nth(0).inner_text().upper()
    assert p.locator('.awards li:not(.locked)').count() == 1
    print('award |', text.replace('\n', ' / '))
    p.screenshot(path=os.environ.get('SHOTS', '/tmp') + '/rewards.png', full_page=True)
    ctx.close()

    # A physical keyboard's Return key enters an answer after its box is tapped.
    ctx, p = open_page(browser)
    p.locator('.room').nth(4).click(); p.locator('dialog button').click()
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
    assert p.locator('.sheet tbody tr').count() == 4
    assert p.evaluate("Promise.all(['400 16px Lexend', 'italic 800 16px \\'Barlow Condensed\\''].map(f => document.fonts.load(f))).then(r => r.every(x => x.length))")
    print('offline | ok')
    browser.close()

assert not errors, errors
print('all passed')
