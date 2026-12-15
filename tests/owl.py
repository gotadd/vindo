"""Exercise Skuggugglan and Månfjädern, with and without Drömsporer."""
from playwright.sync_api import sync_playwright
import os,sys
from pathlib import Path
url=sys.argv[1] if len(sys.argv)>1 else (Path(__file__).resolve().parents[1]/'index.html').as_uri()
with sync_playwright() as pw:
 kw={}
 if url.startswith('https') and os.environ.get('HTTPS_PROXY'): kw['proxy']={'server':os.environ['HTTPS_PROXY']}
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'), args=['--no-sandbox','--enable-unsafe-swiftshader'], **kw)
 p=b.new_page(viewport={'width':740,'height':370},has_touch=True,is_mobile=True,ignore_https_errors=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' and 'shader' in msg.text.lower() else None)
 p.set_default_timeout(20000)
 p.goto(url,timeout=60000)
 def loaded():
  p.wait_for_function("!document.getElementById('start').disabled",timeout=60000)
 loaded()
 first=p.evaluate("""()=>{
  const raw=JSON.stringify({won:true,lit:Array(8).fill(true),seen:true,coins:73});
  localStorage.setItem('vindo.level1.v1',raw);
  localStorage.setItem('vindo.activeLevel','2');localStorage.setItem('vindo.quality','0');return raw
 }""")
 p.reload(timeout=60000);loaded();p.tap('#start');p.tap('#skip')
 p.wait_for_function('campaign.current.play&&renderer.info.render.triangles>0')
 setup="""()=>{
 const game=campaign.current,{pos,state,level,update,pulse,hurt}=game;
 const check=(c,msg)=>{if(!c)throw Error(msg)};
 const tick=n=>{for(let i=0;i<n;i++)update(.025)};
 const owl=scene.getObjectByName('Skuggugglan'),eye=scene.getObjectByName('Månöga');
 const beam=()=>scene.children.some(o=>o.name==='Måntråd'&&o.visible);
 """
 p.evaluate(setup+"""
 check(owl.position.x===-4.5&&owl.position.z===15&&owl.visible&&!eye.visible&&!state.moonFeather,'initial owl');
 pos.set(-2.5,0,15);tick(1);pulse();tick(47);
 check(!eye.visible,'too early');tick(1);check(eye.visible,'1.2 s still');
 pos.x+=.1;tick(1);check(!eye.visible,'movement closes eye');
 tick(48);pulse();check(!eye.visible&&!state.moonFeather,'first hit');
 tick(24);pulse();check(!state.moonFeather,'no second hit while closed');
 tick(24);check(eye.visible,'new opening');pulse();
 check(state.moonFeather&&!owl.visible&&!eye.visible,'feather');
 check(!state.coins&&level.pendingLoot().length===3,'three shards');
 tick(35);check(state.coins===3&&!level.pendingLoot().length,'collection')
 }""")
 note=p.inner_text('#echoNote')
 assert p.is_visible('#echoNote') and all(s in note for s in ['Månfjädern','F','◉','irrbloss','5 m','7 m']),note
 p.tap('#pause')
 assert p.is_visible('#echoHelp') and p.inner_text('#echoHelp')==note
 p.reload(timeout=60000);loaded()
 assert p.is_visible('#echoHelp') and p.inner_text('#echoHelp')==note
 p.tap('#start')
 assert p.is_hidden('#echoNote')
 print('Stillness, movement, two openings, shards, card and restore OK',flush=True)
 p.evaluate(setup+"""
 check(state.moonFeather&&!owl.visible&&state.coins===3&&!level.pendingLoot().length,'save');
 level.reset();pos.set(-2.99,0,11);level.pulse();check(!beam(),'outside 5 m');
 pos.x=-3;level.pulse();check(beam()&&!state.defeated.length,'awake first hit at 5 m');
 level.pulse();check(state.defeated.join()==='0','awake second hit');
 tick(12);check(!beam(),'thread fades');
 level.reset();pos.set(15,0,-9);level.pulse();level.pulse();
 check(!beam()&&!state.defeated.includes(3),'frog excluded at 5 m');
 pos.set(10,0,-9);pulse();tick(24);pulse();
 check(state.defeated.includes(3)&&!beam(),'normal frog defeat');
 tick(310);level.reset();pos.set(16,0,10);
 dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ'}));
 pos.x=16.01;level.pulse();check(!beam(),'sleeping outside 7 m');
 pos.x=16;level.pulse();check(beam()&&state.defeated.includes(1),'single sleeping hit at 7 m');
 pos.set(0,0,14);for(let i=0;i<5;i++){hurt();tick(70)}
 check(game.hp===5&&!state.moonFeather&&!state.coins&&owl.visible&&!eye.visible&&!beam(),'death')
 }""")
 print('Awake range, thread, frog exclusion, sleeping range and death OK',flush=True)
 p.evaluate(setup+"""
 pos.set(10,0,-9);pulse();tick(24);pulse();pos.set(0,0,14);tick(320);
 pos.set(-2.5,0,15);tick(1);check(!eye.visible,'closed before spores')
 }""")
 p.keyboard.press('q')
 p.evaluate(setup+"""
 pos.x+=.1;tick(1);check(eye.visible,'Q opens while moving');pulse();
 check(!eye.visible&&!state.moonFeather,'Q grants one opening');
 tick(48);pulse();check(state.moonFeather,'second reward')
 }""")
 p.tap('#pause');p.once('dialog',lambda msg: msg.accept())
 with p.expect_navigation(timeout=60000):p.tap('#reset')
 loaded()
 p.evaluate(setup+"""check(!state.seen&&!state.moonFeather&&owl.visible&&!eye.visible,'manual reset') }""")
 assert p.is_hidden('#echoHelp') and p.evaluate("localStorage.getItem('vindo.level1.v1')")==first
 assert not errors,errors
 print('Q opening, new reward, manual reset and previous victory OK',flush=True)
 b.close()
