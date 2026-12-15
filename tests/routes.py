"""Travel by keyboard and touch, advancing the game clock without moving the hero directly."""
from datetime import datetime, timedelta, timezone
from pathlib import Path
import os
import sys

from playwright.sync_api import sync_playwright


class Route:
    def __init__(self, page):
        self.page = page
        self.cdp = page.context.new_cdp_session(page)
        self.press = page.keyboard.press

    def step(self, frames, axis=None, target=None, sign=None):
        return self.page.evaluate("""([frames,axis,target,sign])=>{
            const game=campaign.current || {pos,update,play};
            for(let i=0;i<frames;i++){
                if(!game.play)throw Error('Game paused');
                if(axis && sign*(target-game.pos[axis])<=0)break;
                game.update(.025)
            }
            return [game.pos.x,game.pos.z]
        }""", [frames, axis, target, sign])

    def touch(self, event, dx=0, dz=0):
        rect = self.page.locator('#stick').bounding_box()
        point = dict(x=rect['x'] + rect['width']/2 + dx*46,
                     y=rect['y'] + rect['height']/2 + dz*46, id=1)
        self.cdp.send('Input.dispatchTouchEvent', {
            'type': event, 'touchPoints': [] if event == 'touchEnd' else [point]
        })

    def walk(self, key, target, stick=False):
        dx, dz = {'w': (0,-1), 'a': (-1,0), 's': (0,1), 'd': (1,0)}[key]
        axis = 'x' if dx else 'z'
        start = self.step(0)
        if stick:
            self.touch('touchStart')
            self.touch('touchMove', dx, dz)
        else:
            self.page.keyboard.down(key)
        try:
            end = self.step(180, axis, target, dx or dz)
        finally:
            if stick:
                self.touch('touchEnd')
            else:
                self.page.keyboard.up(key)
        assert abs(end[0 if dx else 1] - target) < .18, (key, start, target, end)
        assert self.step(5) == end, ('continued moving after release', key, end)
        if stick:
            assert self.page.eval_on_selector('#knob', 'el=>el.style.transform') == 'none'

    def fly(self, x, z):
        self.press('e')
        self.step(35)
        assert self.page.evaluate('campaign.current.level.flying && campaign.current.pos.y>3')
        a, b = self.step(40)
        assert not self.page.evaluate('campaign.current.level.flying')
        assert abs(a-x)<.01 and abs(b-z)<.01, ('landing', a, b)


def vindo(r):
    r.walk('w', .55)
    r.walk('a', -3, stick=True)
    r.press('e')
    assert r.page.evaluate('held===things[0] && held.rock')
    r.walk('d', 3)
    r.press('e')
    assert r.page.evaluate('!held && things[0].lock && state.lit[2]')
    r.walk('a', -12, stick=True)
    assert r.page.evaluate('Math.abs(pos.z)<1.29 && zone===-1')
    r.walk('a', -17)
    r.walk('s', 1.5)
    r.walk('a', -23)
    r.walk('w', 1.2)
    assert r.page.evaluate("islands[zone][3]==='Klangholmen' && action()?.label==='Spela ton'")
    r.press('e')
    assert r.page.evaluate('seq===1')


def dimskogen(r):
    r.page.keyboard.down('w')
    try:
        x, z = r.step(60)
        assert abs(x)<.01 and 7.2<=z<7.38, ('bridge approach', x, z)
        assert r.step(25) == [x,z], 'walked across the locked bridge'
    finally:
        r.page.keyboard.up('w')
    r.walk('s', 15, stick=True)
    r.walk('a', -4.5)
    for _ in range(2):
        r.step(50)
        assert r.page.evaluate("scene.getObjectByName('Månöga').visible")
        r.press('f')
    r.step(30)
    assert r.page.evaluate("campaign.current.state.moonFeather && !scene.getObjectByName('Skuggugglan').visible")


def himmelstopparna(r):
    r.walk('s', 5.4, stick=True)
    r.fly(0, 17.6)
    r.walk('s', 24)
    r.walk('d', 3.5)
    r.press('f')
    r.step(23)
    r.press('f')
    assert r.page.evaluate('campaign.current.state.cloudJelly')
    r.walk('a', 0)
    r.walk('w', 15.6, stick=True)
    r.fly(0, 3.4)
    r.walk('w', 0)
    r.walk('d', 5.4)
    r.fly(17.6, 0)
    r.walk('d', 21, stick=True)
    assert r.page.is_enabled('#magic')
    r.press('q')
    assert r.page.is_disabled('#magic')
    assert r.page.evaluate("""()=>{
        const crests=[];
        scene.traverseVisible(o=>{if(o.userData.crest && o.parent.position.x>14)crests.push(o)});
        return crests.length===3 && crests.every(o=>o.geometry.drawRange.count<o.geometry.attributes.position.count)
    }""")


def run(browser, url, n, route):
    page = browser.new_page(viewport={'width': 844, 'height': 390}, has_touch=True,
                            is_mobile=True, ignore_https_errors=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    now = datetime.now(timezone.utc)
    page.clock.install(time=now)
    page.goto(url, timeout=60000)
    page.wait_for_function("!document.getElementById('start').disabled", timeout=60000)
    if n > 1:
        # Seed prior wins only. The selected chapter starts with no save.
        page.evaluate("""n=>{
            for(let i=1;i<n;i++){
                const won=i===1?{won:true,lit:Array(8).fill(true)}:{won:true,seals:[true,true,true]};
                localStorage.setItem('vindo.level'+i+'.v1',JSON.stringify(won))
            }
            localStorage.setItem('vindo.activeLevel',String(n))
        }""", n)
        page.reload(timeout=60000)
        page.wait_for_function("!document.getElementById('start').disabled", timeout=60000)
    assert page.locator('[aria-current=page]').get_attribute('id') == f'level{n}'
    page.get_by_text('Låg', exact=True).tap()
    page.tap('#start')
    page.tap('#skip')
    # Freeze automatic animation frames so input duration is independent of GPU speed.
    page.clock.pause_at(now + timedelta(minutes=5))
    route(Route(page))
    assert not errors, errors
    page.context.close()
    print(route.__name__, 'route OK', flush=True)


if __name__ == '__main__':
    url = sys.argv[1] if len(sys.argv)>1 else (Path(__file__).resolve().parents[1]/'index.html').as_uri()
    options = {}
    if url.startswith('https') and os.getenv('HTTPS_PROXY'):
        options['proxy'] = {'server': os.environ['HTTPS_PROXY']}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),
                                    args=['--no-sandbox', '--enable-unsafe-swiftshader'], **options)
        for n, chapter in enumerate((vindo, dimskogen, himmelstopparna), 1):
            run(browser, url, n, chapter)
        browser.close()
