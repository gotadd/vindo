"""Check Barkrullaren and Bladmanteln in Dimskogen with an older save."""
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
 const roller=scene.getObjectByName('Barkrullaren'),nut=scene.getObjectByName('Glödnöt');
 const cloak=scene.getObjectByName('Bladmanteln'),button=document.querySelector('#foam');
 """
 assert p.is_hidden('#foam')
 p.keyboard.press('r')
 p.evaluate(setup+"""
 check(roller.visible&&!nut.visible&&!cloak.visible,'initial state');
 pulse();tick(32);check(!nut.visible&&!state.leafMantle&&game.hp===5,'warning');
 tick(40);check(nut.visible&&game.hp===4,'roll should cost one heart');
 tick(100);check(!nut.visible&&game.hp===4,'missed opening should close');
 pos.set(3,0,12);pulse();tick(32);pos.set(3,0,14);tick(40);
 check(nut.visible&&game.hp===4&&!state.leafMantle,'dodge');
 pulse();pos.set(0,0,14);check(state.leafMantle&&!roller.visible&&!nut.visible,'reward')
 }""")
 assert p.is_visible('#foam') and p.is_visible('#foamNote')
 note=p.inner_text('#foamNote')
 assert all(s in note for s in ['Bladmanteln','R','◎','en träff','4 s','10 s']),note
 print('Roll damage, missed opening, dodge, reward and instructions OK',flush=True)
 p.evaluate(setup+"""
 level.secondary();tick(159);
 check(cloak.visible&&cloak.children.length===6,'six leaves should remain before 4 s');
 tick(1);check(!cloak.visible&&hurt()&&game.hp===3,'hit after expiration');
 tick(239);level.secondary();check(button.disabled&&!cloak.visible,'cooldown ended early');
 tick(1);check(!button.disabled,'cooldown not over after 10 s')
 }""")
 visible='scene.getObjectByName("Bladmanteln").visible'
 p.keyboard.press('r')
 assert p.evaluate(visible) and p.is_disabled('#foam')
 p.tap('#pause')
 assert p.is_visible('#foamHelp') and p.inner_text('#foamHelp')==note
 frozen=p.inner_text('#foam')
 p.wait_for_timeout(1100)
 assert p.evaluate(visible) and p.inner_text('#foam')==frozen
 p.tap('#start')
 p.evaluate(setup+"""
 check(!hurt()&&game.hp===3&&!cloak.visible,'one blocked hit');
 tick(32);check(hurt()&&game.hp===2,'second hit should cost a heart')
 }""")
 p.keyboard.press('r')
 assert not p.evaluate(visible)
 print('4 s protection, 10 s recharge, keyboard, pause and single hit OK',flush=True)
 p.reload(timeout=60000);loaded()
 assert p.is_visible('#foamHelp') and p.inner_text('#foamHelp')==note
 p.tap('#start')
 assert p.is_enabled('#foam') and p.is_hidden('#foamNote')
 p.evaluate(setup+"""check(state.leafMantle&&!roller.visible&&!cloak.visible,'restored mantle') }""")
 p.tap('#foam')
 assert p.evaluate(visible) and p.is_disabled('#foam')
 p.evaluate(setup+"""
 check(!hurt()&&game.hp===5&&!cloak.visible,'touch shield');tick(32);
 for(let i=0;i<5;i++){hurt();tick(70)}
 check(game.hp===5&&roller.visible&&!state.leafMantle&&!cloak.visible&&button.hidden,'death');
 pulse();tick(72);pulse();check(state.leafMantle,'earn again')
 }""")
 p.tap('#pause');p.once('dialog',lambda msg: msg.accept())
 with p.expect_navigation(timeout=60000):p.tap('#reset')
 loaded()
 p.evaluate(setup+"""check(!state.seen&&!state.leafMantle&&roller.visible,'manual reset') }""")
 assert p.is_hidden('#foamHelp') and p.evaluate("localStorage.getItem('vindo.level1.v1')")==first
 assert not errors,errors
 print('Reload, touch, death, reacquisition and manual reset OK',flush=True)
 b.close()
