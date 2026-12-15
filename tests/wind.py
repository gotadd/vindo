"""Exercise Vindlöparen, ground movement, Vindsteget and overlapping clone pulses."""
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
 def loaded():
  p.wait_for_function("!document.getElementById('start').disabled",timeout=60000)
 def switch(n):
  with p.expect_navigation(timeout=60000):p.tap('#level'+str(n))
  loaded()
  assert p.evaluate("document.querySelector('[aria-current=page]').id")=='level'+str(n)
 loaded()
 assert p.locator('#level3').count()==0
 prior=p.evaluate("""()=>{
  const data=[
   {won:true,seen:true,lit:Array(8).fill(true),coins:73,tideHeart:true},
   {won:true,seen:true,seals:[true,true,true],bloom:3,mirrors:[0,0],coins:37}
  ].map(item=>JSON.stringify(item));
  data.forEach((v,i)=>localStorage.setItem('vindo.level'+(i+1)+'.v1',v));
  return data
 }""")
 def unaffected():
  assert p.evaluate("[1,2].map(n=>localStorage.getItem('vindo.level'+n+'.v1'))")==prior
 p.reload(timeout=60000);loaded();switch(3)
 assert p.evaluate("campaign.current.hp===5&&!campaign.current.state.won&&!campaign.current.state.coins")
 p.tap('#start');p.tap('#skip')
 p.wait_for_function('campaign.current.play&&renderer.info.render.triangles>0')
 print('Previous victory unlocks Himmelstopparna',flush=True)
 setup="""()=>{
 const {pos,state,level,update,pulse,act,jump}=campaign.current;
 const check=(c,msg)=>{if(!c)throw Error(msg)};
 const tick=n=>{for(let i=0;i<n;i++)update(1/60)};
 const game=campaign.current,clone=scene.getObjectByName('Molnklonen');
 const runner=scene.getObjectByName('Vindlöparen'),ring=scene.getObjectByName('Klonpuls');
 const feather=scene.getObjectByName('Vindstegsfjäder');
 const go=(x,z)=>{pos.set(x,0,z);tick(1)};
 const run=n=>{
  dispatchEvent(new KeyboardEvent('keydown',{code:'KeyD'}));tick(n);
  dispatchEvent(new KeyboardEvent('keyup',{code:'KeyD'}))
 };
 const unlock=()=>{
  go(-25,3);tick(41);go(-26,.6);tick(41);
  go(-25,-2.5);pulse();check(!state.windStep,'too early during hop');
  tick(41);pulse();check(state.windStep&&!runner.visible,'wind step reward')
 };
 """
 p.evaluate(setup+"""
 go(-26,.6);tick(42);go(-25,-2.5);pulse();tick(42);
 check(runner.visible&&!state.windStep&&runner.position.z===3,'skipped first pad');
 unlock()
 }""")
 note=p.inner_text('#echoNote')
 assert p.is_visible('#echoNote') and all(s in note for s in ['Vindsteget','5 m','F','◉','Molnklon']),note
 p.tap('#pause')
 assert p.is_visible('#echoHelp') and p.inner_text('#echoHelp')==note
 p.tap('#start')
 p.evaluate(setup+"""
 go(-3.5,3.5);tick(40);pulse();tick(36);go(-4.4,2);pulse();
 check(state.echoFox&&state.windStep,'both rewards')
 }""")
 p.reload(timeout=60000);loaded();unaffected()
 assert p.is_visible('#echoHelp') and p.is_visible('#foamHelp')
 p.tap('#start')
 assert p.is_hidden('#echoNote')
 print('Ordered pads, jump timing, reward, card and restore OK',flush=True)
 p.evaluate(setup+"""
 check(!runner.visible&&!feather.visible&&state.windStep&&state.echoFox,'restored state');
 go(-5.4,0);act();tick(120);check(!level.flying&&!feather.visible,'flight');
 go(6.76,0);run(60);check(!feather.visible,'blocked movement');
 go(-3,0);jump();run(45);tick(10);check(pos.x>2&&!feather.visible,'airborne movement');
 go(-3,0);run(44);check(!feather.visible,'less than 5 m');
 run(1);check(feather.visible,'over 5 m');pulse();
 check(!feather.visible&&!ring.visible,'spent without clone');tick(36);
 // Compare the same two-hit western guardian with and without a charged pulse.
 const reset=()=>{
  level.reset();
  return scene.children.find(o=>o.position.x===-21&&o.position.z===3.3&&o.position.y===.8)
 };
 const charge=()=>{pos.set(-3,0,0);run(45);check(feather.visible,'charge')};
 let enemy=reset();
 pos.set(-21,0,2.3);pulse();tick(40);const plain=enemy.position.z;
 enemy=reset();charge();
 pos.set(-21,0,enemy.position.z-1);const start=enemy.position.z;
 pulse();tick(40);
 check(enemy.position.z-start>plain-3.3+.3,'extra push');
 enemy=reset();charge();
 pos.set(-21,0,enemy.position.z-1);level.secondary();pulse();
 check(ring.visible&&clone.visible&&!feather.visible&&enemy.visible&&!state.defeated.includes(3),'overlap only one hit');
 check(ring.position.x===clone.position.x&&ring.position.z===clone.position.z,'ring at copy');
 tick(35);check(!ring.visible,'ring fades');
 pos.copy(enemy.position);pulse();check(state.defeated.includes(3),'second hit finishes guardian');
 // A distant two-hit eastern guardian is reachable only from the copy.
 level.reset();charge();pos.set(24.64,0,.67);level.secondary();
 pos.set(16,0,0);pulse();check(ring.visible&&!state.defeated.includes(1),'remote pulse');
 tick(36);pos.set(24.64,0,.67);pulse();
 check(state.defeated.includes(1),'remote hit plus ordinary pulse');
 pos.set(0,0,0);for(let i=0;i<5;i++){game.hurt();tick(105)}
 check(game.hp===5&&!state.windStep&&!state.echoFox&&runner.visible&&!feather.visible&&!ring.visible,'death');
 unlock()
 }""")
 print('Ground distance, extra push, overlapping and remote pulse, death and reacquisition OK',flush=True)
 p.tap('#pause');p.once('dialog',lambda msg: msg.accept())
 with p.expect_navigation(timeout=60000):p.tap('#reset')
 loaded();unaffected()
 p.evaluate(setup+"""check(!state.seen&&!state.windStep&&runner.visible,'reset') }""")
 assert p.is_hidden('#echoHelp') and not errors,errors
 print('Manual reset preserves previous wins OK',flush=True)
 b.close()
