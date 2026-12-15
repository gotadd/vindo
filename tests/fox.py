"""Exercise Ekoräven and Molnklonen in Himmelstopparna with prior saves."""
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
 const count=()=>scene.children.filter(o=>o.name==='Ekoräven'&&o.visible).length;
 const gold=x=>scene.children.some(o=>o.visible&&o.position.x===x&&o.material?.color?.getHex()===0xffdb29);
 const button=document.getElementById('foam');
 """
 assert p.is_hidden('#foam')
 p.keyboard.press('r')
 p.evaluate(setup+"""
 check(!clone.visible&&count()===1,'locked');
 pos.set(-3.5,0,3.5);pulse();tick(36);
 check(count()===2&&gold(-4.4)&&!gold(-1),'split');
 pos.set(-1,0,4.6);pulse();tick(36);
 check(!state.echoFox&&count()===2&&gold(-1)&&!gold(-4.4),'wrong choice');
 pulse();check(state.echoFox&&!count()&&!button.hidden,'reward')
 }""")
 note=p.inner_text('#foamNote')
 assert p.is_visible('#foamNote') and all(s in note for s in ['Molnklonen','R','◎','7 m','samma ö','5 s','10 s']),note
 visible='scene.getObjectByName("Molnklonen").visible'
 p.keyboard.press('r')
 assert p.evaluate(visible) and p.is_disabled('#foam')
 p.tap('#pause')
 assert p.is_visible('#foamHelp') and p.inner_text('#foamHelp')==note
 frozen=p.inner_text('#foam')
 p.wait_for_timeout(1100)
 assert p.evaluate(visible) and p.inner_text('#foam')==frozen
 p.reload(timeout=60000);loaded();unaffected()
 assert p.is_visible('#foamHelp')
 p.tap('#start')
 assert p.is_enabled('#foam') and p.is_hidden('#foamNote')
 p.evaluate(setup+"""check(state.echoFox&&!clone.visible&&!count(),'restore') }""")
 print('Split, moving shadow, reward, keyboard, pause and reload OK',flush=True)
 p.tap('#foam')
 assert p.evaluate(visible) and p.is_disabled('#foam')
 p.evaluate(setup+"""
 pos.set(-5.4,0,0);act();check(level.flying&&!clone.visible,'flight cancels clone');
 tick(120);pos.set(0,0,0);tick(600);
 pos.set(-5.4,0,0);act();tick(1);level.secondary();
 check(level.flying&&button.disabled&&!clone.visible,'flight prevents casting');
 tick(120);check(!button.disabled,'landed');
 pos.set(0,0,0);level.reset();
 const v=scene.children.find(o=>o.position.x===-21&&o.position.z===3.3&&o.position.y===.8).position;
 // Bring a harbour clone close to the western guardian to isolate the island restriction.
 level.secondary();clone.position.set(-21,.07,0);pos.set(-21,0,5);tick(1);
 check(v.z>3.3,'another island should not lure');
 level.reset();pos.set(-21,0,-3.71);level.secondary();pos.set(-21,0,5);tick(1);
 check(v.z>3.3,'outside 7 m');
 level.reset();pos.set(-21,0,-3.7);level.secondary();pos.set(-21,0,3.4);tick(60);
 check(v.z<1&&game.hp===5,'lure at 7 m overrides chase and contact damage');
 tick(239);check(clone.visible&&v.z<-3.5,'follow for 5 s');
 tick(1);check(!clone.visible,'clone expires at 5 s');
 pos.set(0,0,0);tick(299);level.secondary();
 check(button.disabled&&!clone.visible,'early recast');
 tick(1);check(!button.disabled,'recharge at 10 s')
 }""")
 print('Touch, flight, island, 7 m range, enemy movement, 5 s life and 10 s recharge OK',flush=True)
 p.evaluate(setup+"""
 level.secondary();
 for(let i=0;i<5;i++){game.hurt();tick(105)}
 check(game.hp===5&&!state.echoFox&&!clone.visible&&count()===1&&button.hidden,'death');
 pos.set(-3.5,0,3.5);pulse();tick(36);pos.set(-4.4,0,2);pulse();
 check(state.echoFox,'first choice correct')
 }""")
 p.tap('#pause');p.once('dialog',lambda msg: msg.accept())
 with p.expect_navigation(timeout=60000):p.tap('#reset')
 loaded();unaffected()
 p.evaluate(setup+"""check(!state.seen&&!state.echoFox&&count()===1,'reset') }""")
 assert p.is_hidden('#foamHelp') and not errors,errors
 print('Death, new reward and manual reset preserve prior saves OK',flush=True)
 b.close()
