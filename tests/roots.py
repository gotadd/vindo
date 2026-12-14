"""Exercise Dimskogen’s optional root chamber in an isolated browser context."""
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
 assert p.locator('#level2').count()==0
 # Emulate an existing, complete level-one save before campaign support.
 first=p.evaluate("""()=>{
  const raw=JSON.stringify({won:true,seen:true,lit:Array(8).fill(true),coins:73,opened:[0,1],tideHeart:true});
  localStorage.setItem('vindo.level1.v1',raw);return raw
 }""")
 p.reload(timeout=60000);loaded()
 assert p.evaluate('state.won&&beam.visible&&state.tideHeart')
 switch(2)
 assert p.evaluate("campaign.current.hp===5&&!campaign.current.state.won&&!campaign.current.state.coins")
 p.tap('#start');p.tap('#skip')
 p.wait_for_function('campaign.current.play&&renderer.info.render.triangles>0')
 setup="""()=>{
 const {pos,state,level,update,pulse,act}=campaign.current;
 const check=(c,msg)=>{if(!c)throw Error(msg)};
 const tick=n=>{for(let i=0;i<n;i++)update(.025)};
 const go=(x,z)=>{pos.set(x,0,z);tick(1)};
 function enter(){
  go(-20,0);act();check(pos.x===-49&&pos.z===8,'portal entry');
  for(let i=0;i<=80;i++)check(level.valid(-49,i/10),'gap on entry bridge');
  for(let i=-90;i<=90;i++)check(level.valid(-49+i/10,0),'gap on branch bridge');
  check(!level.valid(-49,13)&&!level.valid(-39,5),'outside chamber')
 }
 function leave(){
  go(-49,10);act();
  check(pos.x===-18.55&&pos.z===1.75&&level.valid(pos.x,pos.z),'portal exit')
 }
 function winLamp(){
  go(-49,0);check(!level.pulse(),'early hit');
  tick(145);pulse();check(!state.rootLantern&&!level.pulse(),'double count during retreat');
  tick(25);pulse();check(!state.rootLantern,'one opening counted twice');
  tick(166);pulse();tick(26);
  check(state.rootLantern&&!$('rootLantern').hasAttribute('hidden'),'missing lantern');
  check(!level.pulse()&&!state.won&&!state.seals.some(Boolean),'repeated reward or chapter win')
 }
 """
 p.evaluate(setup+"""
 enter();
 go(-58,0);pulse();tick(24);
 check(state.rootFruits[0]&&!state.rootFruits[1]&&state.coins===2,'first fruit');
 pulse();tick(24);check(state.coins===2,'duplicate fruit');
 winLamp();check(state.coins===7,'guardian drops');
 go(-40,0);pulse();go(-46,0);tick(25);
 check(state.rootFruits.every(Boolean)&&state.coins===9,'lantern pickup radius');
 leave()
 }""")
 print('Entry, walkable bridges, two independent hits, lantern, loot and exit OK',flush=True)
 p.reload(timeout=60000);loaded();p.tap('#start')
 p.evaluate(setup+"""
 tick(1);check(state.rootLantern&&state.coins===9&&state.rootFruits.every(Boolean),'reload');
 enter();go(-49,0);tick(155);pulse();tick(30);
 check(state.coins===9&&campaign.current.hp===5,'guardian respawned after reload');
 leave();go(-8,11);
 for(let i=0;i<500&&state.rootLantern;i++)tick(1);
 check(campaign.current.hp===5&&pos.x===0&&pos.z===14&&!state.rootLantern,'death retry');
 check($('rootLantern').hasAttribute('hidden')&&!state.coins&&!state.rootFruits.some(Boolean),'death loot');
 enter();winLamp();check(state.coins===5,'guardian did not respawn after death');leave()
 }""")
 print('Reload, death, restored guardian and second reward OK',flush=True)
 p.tap('#pause')
 p.once('dialog',lambda msg: msg.accept())
 with p.expect_navigation(timeout=60000):p.tap('#reset')
 loaded()
 assert p.evaluate("!campaign.current.state.rootLantern&&!campaign.current.state.rootFruits.some(Boolean)&&!campaign.current.state.coins&&!campaign.current.state.seen")
 assert p.evaluate("localStorage.getItem('vindo.level1.v1')")==first
 assert not errors,errors
 print('Manual reset and isolated chapter saves OK',flush=True)
 b.close()
