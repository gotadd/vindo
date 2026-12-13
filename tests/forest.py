"""Regression for Dimskogen using a prior Vindö save in an isolated browser."""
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
 print('Previous victory unlocks Dimskogen',flush=True)
 start="""()=>{
 const {pos,state,level,update,pulse,act,jump}=campaign.current;
 const check=(c,msg)=>{if(!c)throw Error(msg)};
 const tick=n=>{for(let i=0;i<n;i++)update(.025)};
 const go=(x,z)=>{pos.set(x,0,z);tick(1)};
 const song=()=>{for(const x of [-14,-17,-11]){go(x,0);act()}};
 const solve=()=>{
  if(!state.seals[0])song();
  check(state.seals[0]&&!level.valid(0,6),'melody');
  for(const [x,n] of [[12,3],[16,2]]){go(x,-2);for(let i=0;i<n;i++)act()}
  check(state.seals[1]&&!level.valid(0,6),'mirrors');
  for(const x of [-4,0,4]){go(x,-14);jump();tick(35)}
  check(state.seals.every(Boolean)&&level.valid(0,6),'bridge');
  go(0,3)
 };
 """
 p.evaluate(start+"""
 check(!level.valid(0,6),'bridge already open');
 go(-8,11);pulse();tick(23);pulse();tick(30);
 check(state.coins===3&&state.defeated.length===1,'wisp loot');
 song();check(state.seals[0],'first seal')
 }""")
 p.reload(timeout=60000);loaded()
 assert p.evaluate("campaign.current.state.coins===3&&campaign.current.state.seals[0]")
 p.tap('#start')
 p.evaluate(start+"""
 solve();
 for(let i=0;i<800&&state.seals[0];i++)tick(1);
 check(campaign.current.hp===5&&pos.x===0&&pos.z===14,'death spawn');
 check(!state.seals.some(Boolean)&&!level.valid(0,6)&&state.bloom===0&&state.mirrors.join()==='1,2','seal reset');
 check(!state.coins&&!state.defeated.length&&state.seen&&!state.won,'forest save reset')
 }""")
 assert p.evaluate("localStorage.getItem('vindo.level1.v1')")==first
 assert p.evaluate("!JSON.parse(localStorage.getItem('vindo.level2.v1')).seals.some(Boolean)")
 print('Three seals, loot, reload, death and separate progress OK',flush=True)
 p.evaluate(start+"""
 solve();
 pulse();check(!state.won&&level.hud().includes('●●●'),'early hit');
 let hits=0;
 for(const [x,n] of [[-3.5,92],[0,90],[3.5,89]]){
  tick(n);jump();tick(16);pos.set(x,0,-1);pulse();hits++;
  check(state.won===(hits===3),'win timing '+hits);
  pos.set(0,0,3);tick(1)
 }
 check(!campaign.current.play&&!$('menu').hidden&&state.won,'victory menu')
 }""")
 second=p.evaluate("localStorage.getItem('vindo.level2.v1')")
 switch(1)
 assert p.evaluate("state.won&&state.coins===73&&state.tideHeart&&beam.visible")
 assert p.evaluate("localStorage.getItem('vindo.level2.v1')")==second
 switch(2)
 assert p.evaluate('campaign.current.state.won')
 p.once('dialog',lambda msg: msg.accept())
 with p.expect_navigation(timeout=60000):p.tap('#reset')
 loaded()
 assert p.evaluate("!campaign.current.state.won&&!campaign.current.state.seals.some(Boolean)")
 assert p.evaluate("localStorage.getItem('vindo.level1.v1')")==first
 assert not errors,errors
 print('Boss, return, forest-only reset and preserved Vindö OK',flush=True)
 b.close()
