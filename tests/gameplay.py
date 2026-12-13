"""Isolated browser regression, teleport between objectives; never modify production saves."""
from playwright.sync_api import sync_playwright
import os,sys
from pathlib import Path
url=sys.argv[1] if len(sys.argv)>1 else (Path(__file__).resolve().parents[1]/'index.html').as_uri()
with sync_playwright() as pw:
 kw={}
 if url.startswith('https') and os.environ.get('HTTPS_PROXY'): kw['proxy']={'server':os.environ['HTTPS_PROXY']}
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'), args=['--no-sandbox','--enable-unsafe-swiftshader'], **kw)
 p=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,ignore_https_errors=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' and 'shader' in msg.text.lower() else None)
 p.set_default_timeout(12000)
 p.goto(url,timeout=60000)
 p.tap('#start');p.tap('#skip')
 p.wait_for_function('play && renderer.info.render.triangles > 0')
 print('Start OK',url,flush=True)
 result=p.evaluate("""()=>{
 const go=(x,z)=>{pos.set(x,0,z);update(.01)},use=(x,z)=>{go(x,z);action()?.fn()},hit=(x,z)=>{go(x,z);attack=0;pulse()};
 const passed=[];function check(index){if(!state.lit[index])throw Error('Failed objective '+index);passed.push(index)}
 use(0,-23);if(state.won||beam.visible)throw Error('lighthouse unlocked early')
 use(-3,1);use(3,1);check(2);
 use(-23,1);use(-26,1);use(-20,1);check(0);
 for(let m of foes)for(let i=0;i<9&&m.h;i++)hit(m.o.position.x,m.o.position.z);
 check(1);check(6);
 for(let a of cages)hit(a.c.position.x,a.c.position.z);check(3);
 for(let d of dials)for(let j=0;j<4&&d.turn;j++)use(d.b.position.x,d.b.position.z);check(4);
 for(let a of arches){go(-23,a.hoop.position.z);jump();for(let i=0;i<36;i++)update(.025)}check(5);
 for(let i=0;i<32;i++)if(tiles.every((a,k)=>a.on^((i>>k&1)^(i>>(k+1)%5&1)^(i>>(k+4)%5&1)))){tiles.forEach((a,j)=>{if(i>>j&1)go(a.tile.position.x,a.tile.position.z)});break}check(7)
 use(0,-23);if(!state.won||!beam.visible||play||$('menu').hidden)throw Error('Victory failed')
 return passed.sort()}""")
 assert result==list(range(8)),result
 print('Victory OK',result,flush=True)
 p.reload(timeout=60000)
 assert p.evaluate('state.won && count()===8 && beam.visible')
 print('Reload OK',flush=True)
 p.once('dialog',lambda msg: msg.accept())
 with p.expect_navigation(timeout=60000):p.tap('#reset')
 assert p.evaluate('!state.won && !state.seen && count()===0 && !beam.visible')
 p.tap('#start');p.tap('#skip')
 assert p.evaluate('play && !state.won && count()===0')
 assert not errors,errors
 print('Reset OK. No shader or page errors.',flush=True)
 b.close()
