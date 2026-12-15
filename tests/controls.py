"""Check contextual instructions, keyboard activation and overlapping real touch contacts."""
from datetime import datetime, timedelta, timezone
from pathlib import Path
import os
import sys

from playwright.sync_api import sync_playwright


def instructions(page, touch):
    assert page.is_visible('#menu') and page.is_visible('#controls')
    assert page.is_visible('#controls .touch') == touch
    assert page.is_visible('#controls .keys') != touch
    text = page.inner_text('#controls')
    expected = ('spaken', 'andra fingret', '↑', 'Använd', 'Puls') if touch else (
        'WASD/pilar', 'Mellanslag', 'E använd', 'F puls', 'Esc pausa')
    assert all(word in text for word in expected), text
    assert page.eval_on_selector('#controls', """o=>{
        const r=o.getBoundingClientRect();
        return r.top>=0 && r.bottom<=innerHeight && r.left>=0 && r.right<=innerWidth
    }""")


def step(page, frames):
    return page.evaluate("""frames=>{
        for(let i=0;i<frames;i++){t+=.025;update(.025)}
        return [pos.x,pos.y,pos.z]
    }""", frames)


def enter(page):
    # The desktop layout only displays the action buttons in narrower windows.
    page.set_viewport_size(dict(width=844, height=500))
    for selector in ('#jump', '#pulse'):
        assert page.is_visible(selector)
        page.focus(selector)
        assert page.evaluate('s=>document.activeElement.matches(s)', selector)
        page.keyboard.press('Enter')
        step(page, 5)
        if selector == '#jump':
            assert page.evaluate('pos.y>.5 && !wave.visible')
        else:
            assert page.evaluate('wave.visible && attack>0 && pos.y===0')
        step(page, 36)
        assert page.evaluate('pos.y===0 && !wave.visible')


def two_fingers(page):
    session = page.context.new_cdp_session(page)
    page.evaluate("""()=>{
        window.contacts=[];
        for(const name of ['touchstart','touchend']){
            addEventListener(name,e=>contacts.push([e.target.closest('button,#stick').id,
                ...Array.from(e.touches,t=>t.identifier)]))
        }
    }""")

    def point(selector, finger):
        r = page.locator(selector).bounding_box()
        return dict(x=r['x']+r['width']/2, y=r['y']+r['height']/2, id=finger)

    def send(event, *points):
        session.send('Input.dispatchTouchEvent', dict(type=event, touchPoints=list(points)))

    stick, jump = point('#stick', 1), point('#jump', 2)
    start = step(page, 0)
    send('touchStart', stick)
    stick['y'] -= 46
    send('touchMove', stick)
    walking = step(page, 5)
    assert walking[2] < start[2]-.5 and walking[1] == 0
    send('touchStart', stick, jump)
    airborne = step(page, 4)
    assert airborne[1] > .4 and airborne[2] < walking[2]-.4
    send('touchEnd', jump)
    moving = step(page, 6)
    assert moving[2] < airborne[2]-.7 and moving[1] > airborne[1]
    send('touchEnd', stick)
    assert page.evaluate('contacts') == [['stick',1], ['jump',1,2], ['jump',1], ['stick']]
    stopped = step(page, 30)
    assert stopped == [moving[0], 0, moving[2]]
    assert page.eval_on_selector('#knob', "o=>o.style.transform==='none'")


def run(browser, url, touch):
    page = browser.new_page(viewport=dict(width=844, height=390) if touch else
                            dict(width=1200, height=720), has_touch=touch,
                            is_mobile=touch, ignore_https_errors=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    now = datetime.now(timezone.utc)
    page.clock.install(time=now)
    page.goto(url, timeout=60000)
    page.wait_for_function("!document.getElementById('start').disabled", timeout=60000)
    instructions(page, touch)
    page.get_by_text('Låg', exact=True).click()
    activate = page.tap if touch else page.click
    activate('#start')
    assert page.is_visible('#film') and page.is_hidden('#controls')
    activate('#skip')
    assert page.is_visible('#hud') and page.is_hidden('#controls')
    if touch:
        activate('#pause')
    else:
        page.keyboard.press('Escape')
    instructions(page, touch)
    activate('#start')
    assert page.is_visible('#hud') and page.is_hidden('#controls')
    page.clock.pause_at(now + timedelta(minutes=5))
    if touch:
        two_fingers(page)
    else:
        enter(page)
    # Exercise the actual victory menu layout without completing a whole campaign.
    page.evaluate('menu(true)')
    assert page.is_visible('#intro') and page.is_hidden('#controls')
    assert not errors, errors
    page.context.close()
    print('Menu, intro, play, pause, victory and', 'two fingers' if touch else 'Enter', 'OK', flush=True)


if __name__ == '__main__':
    url = sys.argv[1] if len(sys.argv)>1 else (Path(__file__).resolve().parents[1]/'index.html').as_uri()
    options = {}
    if url.startswith('https') and os.getenv('HTTPS_PROXY'):
        options['proxy'] = {'server': os.environ['HTTPS_PROXY']}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),
                                    args=['--no-sandbox', '--enable-unsafe-swiftshader'], **options)
        for touch in (False, True):
            run(browser, url, touch)
        browser.close()
