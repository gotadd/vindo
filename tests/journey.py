"""Win the campaign in one empty browser context. Only movement is teleported."""
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright


def menu(page, active, unlocked):
    page.wait_for_function("!document.getElementById('start').disabled", timeout=60000)
    assert page.is_visible('#menu')
    assert page.locator('#chapters [aria-current=page]').get_attribute('id') == f'level{active}'
    assert page.locator('#chapters button').evaluate_all('buttons=>buttons.map(b=>b.id)') == [
        f'level{i}' for i in range(1, unlocked + 1)
    ]


def collect_and_cast(page, name, source, target):
    assert page.is_hidden('#magic')
    page.evaluate("""([x,z,tx,tz])=>{
        const hero=campaign.current || {pos,update,pulse};
        hero.pos.set(x,0,z);
        hero.pulse();
        for(let i=0;i<23;i++)hero.update(.025);
        hero.pulse();
        hero.pos.set(tx,0,tz);
    }""", [*source, *target])
    assert name in page.inner_text('#magicNote') and page.is_visible('#magicNote')
    page.tap('#magic')
    assert page.is_disabled('#magic') and page.locator('#magic').inner_text().endswith(' s')


def vindo(page):
    collect_and_cast(page, 'Stjärnvirvel', (23, -29.6), (23, 0))
    page.evaluate("""()=>{
        const check=(ok,msg)=>{if(!ok)throw Error(msg)};
        const tick=n=>{for(let i=0;i<n;i++)update(.025)};
        const go=(x,z)=>{pos.set(x,0,z);tick(1)};
        const use=(x,z)=>{go(x,z);action()?.fn()};
        check(state.starFound&&foes.every(m=>m.king||!m.h),'whirl');
        tick(24);
        use(0,-23);check(!storm.active&&!beam.visible,'lighthouse unlocked early');
        use(-3,1);tick(12);use(3,1);
        for(const x of [-23,-26,-20])use(x,1);

        const king=foes.find(m=>m.king);
        for(let i=0;i<8&&king.h;i++){
            const v=king.o.position;
            pos.set(v.x,0,v.z+2.3);pulse();tick(23)
        }
        check(!king.h,'king');
        for(const {c} of cages){go(c.position.x,c.position.z);pulse();tick(23)}
        for(const {b,turn} of dials)
            for(let j=turn;j<4;j++)use(b.position.x,b.position.z);
        for(const {hoop} of arches){go(-23,hoop.position.z);jump();tick(36)}

        // Each star toggles itself and both neighbours on a five-star ring.
        const bit=(mask,k)=>(mask>>(k%5))&1;
        for(let mask=0;mask<32;mask++){
            if(!tiles.every(({on},k)=>on^bit(mask,k)^bit(mask,k+1)^bit(mask,k+4)))continue;
            tiles.forEach(({tile},k)=>{if(bit(mask,k))go(tile.position.x,tile.position.z)});
            break
        }
        check(count()===8&&sunSeed.visible&&windPearl.visible,'island objectives');
        use(0,-23);check(storm.active&&!state.won,'storm start');
        for(let hearts=3;hearts>0;hearts--){
            tick(73);jump();tick(28);
            check(storm.charged&&!state.won,'storm charge');
            pulse();check(storm.lives===hearts-1,'storm hit')
        }
        check(state.won&&beam.visible&&!play,'lighthouse')
    }""")


def dimskogen(page):
    collect_and_cast(page, 'Drömsporer', (10, -9), (-8, 11))
    page.evaluate("""()=>{
        const {pos,state,level,update,pulse,act,jump}=campaign.current;
        const check=(ok,msg)=>{if(!ok)throw Error(msg)};
        const tick=n=>{for(let i=0;i<n;i++)update(.025)};
        const go=(x,z)=>{pos.set(x,0,z);tick(1)};
        tick(24);
        check(scene.children.some(o=>o.isGroup&&o.scale.y===.55&&
              Math.hypot(o.position.x+8,o.position.z-11)<3),'sleeping wisp');
        pulse();tick(23);pulse();tick(30);
        check(state.coins>0&&state.defeated.length>=2,'wisp loot');
        for(const x of [-14,-17,-11]){go(x,0);act()}
        check(state.seals[0]&&!level.valid(0,6),'melody');
        for(const [x,n] of [[12,3],[16,2]]){go(x,-2);for(let i=0;i<n;i++)act()}
        check(state.seals[1]&&!level.valid(0,6),'mirrors');
        for(const x of [-4,0,4]){go(x,-14);jump();tick(35)}
        check(state.seals.every(Boolean)&&level.valid(0,6),'forest bridge');
        go(0,3);
        for(const [x,n] of [[-3.5,92],[0,90],[3.5,89]]){
            tick(n);jump();tick(16);pos.set(x,0,-1);pulse();
            check(state.won===(x===3.5),'moth hit '+x);
            if(!state.won)go(0,3)
        }
    }""")


def himmelstopparna(page):
    collect_and_cast(page, 'Norrskensblixten', (4, 25), (21, 0))
    page.evaluate("""()=>{
        const {pos,state,level,update,pulse,act}=campaign.current;
        const check=(ok,msg)=>{if(!ok)throw Error(msg)};
        const tick=n=>{for(let i=0;i<n;i++)update(1/60)};
        const go=(x,z)=>{pos.set(x,0,z);tick(1)};
        function fly(x,z){
            go(x,z);act();tick(54);check(level.flying&&pos.y>3,'flight');
            tick(56);check(!level.flying,'landing')
        }
        go(0,0);tick(485);go(21,0);
        document.getElementById('magic').click();
        check(state.defeated.includes(1),'lightning');
        fly(-5.4,0);
        for(const [x,z,n] of [[-24,0,3],[-21,-2,2],[-18,0,1]]){
            go(x,z);for(let i=0;i<n;i++)act()
        }
        check(state.seals[0]&&!level.valid(0,-10),'vanes');
        fly(-15.6,0);fly(5.4,0);
        for(const [i,[x,z]] of [[19,-2],[24,0],[19,2]].entries()){
            go(x,z);
            for(let n=0;n<6&&!state.defeated.includes(i);n++){pulse();tick(34)}
            act();check(state.prisms[i],'crystal '+i)
        }
        check(state.seals[1]&&!level.valid(0,-10)&&state.coins>0,'east seal or loot');
        fly(15.6,0);fly(0,5.4);
        for(const [x,z] of [[-3,22],[0,18.5],[3,22]]){go(x,z);act();act()}
        check(state.seals.every(Boolean)&&level.valid(0,-10),'sky bridge');
        fly(0,15.6);go(0,-10);
        for(let i=0;i<3;i++){
            for(const x of [-5.2,5.2]){pos.set(x,0,-22);act()}
            pos.set(0,0,-19.5);tick(420);
            pulse();check(!state.won,'premature win')
        }
        tick(110);check(state.won&&!campaign.current.play,'spider')
    }""")


def saves(page, count):
    return page.evaluate("""n=>Array.from({length:n},(_,i)=>
        JSON.parse(localStorage.getItem('vindo.level'+(i+1)+'.v1')))""", count)


def journey(page, url):
    page.goto(url, timeout=60000)
    previous = []
    for n, chapter in enumerate((vindo, dimskogen, himmelstopparna), 1):
        if n > 1:
            with page.expect_navigation(timeout=60000):
                page.tap(f'#level{n}')
        menu(page, n, n)
        assert saves(page, n - 1) == previous
        assert not page.is_visible('#magicHelp')
        page.tap('#start')
        page.tap('#skip')
        page.wait_for_function("!document.getElementById('hud').hidden")
        chapter(page)
        menu(page, n, min(3, n + 1))
        completed = saves(page, n)
        assert completed[:-1] == previous
        current = completed[-1]
        assert current['won'] and current['coins'] > 0
        assert (current['starFound'] if n == 1 else
                3 in current['defeated'] if n == 2 else current['cloudJelly'])
        page.reload(timeout=60000)
        menu(page, n, min(3, n + 1))
        assert saves(page, n) == completed
        restored = page.evaluate('campaign.current ? campaign.current.state : state')
        assert restored['won'] and restored['coins'] == current['coins']
        assert page.is_visible('#magicHelp')
        previous = completed
        print(chapter.__name__, 'won, magic and loot preserved', current['coins'], flush=True)


if __name__ == '__main__':
    url = sys.argv[1] if len(sys.argv) > 1 else (Path(__file__).resolve().parents[1] / 'index.html').as_uri()
    options = {}
    if url.startswith('https') and os.getenv('HTTPS_PROXY'):
        options['proxy'] = {'server': os.environ['HTTPS_PROXY']}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),
                                    args=['--no-sandbox', '--enable-unsafe-swiftshader'], **options)
        page = browser.new_page(viewport={'width': 844, 'height': 390}, has_touch=True,
                                is_mobile=True, ignore_https_errors=True)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('console', lambda m: errors.append(m.text)
                if m.type == 'error' and 'shader' in m.text.lower() else None)
        page.set_default_timeout(20000)
        journey(page, url)
        assert not errors, errors
        browser.close()
