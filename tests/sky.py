"""Regression for Himmelstopparna with prior chapter saves and simulated touch."""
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
 const go=(x,z)=>{pos.set(x,0,z);tick(1)};
 function fly(x,z){
  go(x,z);act();check(level.flying,'not flying');
  tick(54);check(level.flying&&pos.y>3,'flight height');
  tick(56);const radius=Math.hypot(x,z),target=radius>10?3.4:17.6;
  check(!level.flying&&Math.hypot(pos.x-target*x/radius,pos.z-target*z/radius)<.01,'landing')
 }
 function west(){
  fly(-5.4,0);
  for(const [x,z,n] of [[-24,0,3],[-21,-2,2],[-18,0,1]]){
   go(x,z);for(let i=0;i<n;i++)act()
  }
  check(state.seals[0]&&!level.valid(0,-10),'vanes');
 }
 """
 p.evaluate(setup+"""
 check(!level.valid(0,-10),'bridge open too early');
 west();go(-21,3.3);
 for(let i=0;i<800&&state.seals[0];i++)tick(1);
 check(campaign.current.hp===5&&pos.length()<.01&&!state.seals.some(Boolean),'death spawn');
 check(!state.won&&!state.coins&&state.seen&&state.vanes.join()==='1,2,3','retry state')
 }""")
 unaffected()
 print('Flight, west seal, death and isolated chapter retry OK',flush=True)
 p.evaluate(setup+"""
 west();fly(-15.6,0);fly(5.4,0);
 go(19,-2);act();check(!state.prisms[0],'unguarded crystal');
 for(const [i,[x,z]] of [[19,-2],[24,0],[19,2]].entries()){
  go(x,z);
  for(let n=0;n<6&&!state.defeated.includes(i);n++){pulse();tick(34)}
  act();check(state.prisms[i],'crystal '+i)
 }
 check(state.seals[1]&&!level.valid(0,-10)&&state.coins>0,'east seal or loot');
 fly(15.6,0);fly(0,5.4);
 for(const [x,z] of [[-3,22],[0,18.5],[3,22]]){go(x,z);act();act()}
 check(state.seals.every(Boolean)&&level.valid(0,-10),'mirrors, bridge');
 fly(0,15.6);go(0,-10)
 }""")
 p.reload(timeout=60000);loaded()
 assert p.evaluate('campaign.current.state.seals.every(Boolean)&&campaign.current.level.valid(0,-10)&&campaign.current.state.coins>0')
 unaffected()
 print('All seals, guarded crystals, loot, bridge and reload OK',flush=True)
 p.tap('#start')
 p.evaluate(setup+"""
 go(0,-10);check(!level.pulse(),'early hit');
 for(let i=0;i<3;i++){
  for(const x of [-5.2,5.2]){pos.set(x,0,-22);act()}
  pos.set(0,0,-19.5);tick(420);
  check(level.pulse(),'missed spider '+i);
  check(!state.won&&!level.pulse(),'duplicate hit or early win')
 }
 tick(110);check(state.won&&!campaign.current.play&&!$('menu').hidden,'victory')
 }""")
 third=p.evaluate("localStorage.getItem('vindo.level3.v1')")
 switch(2)
 assert p.evaluate("campaign.current.state.won&&campaign.current.state.coins===37")
 assert p.evaluate("localStorage.getItem('vindo.level3.v1')")==third
 switch(3)
 assert p.evaluate('campaign.current.state.won')
 p.once('dialog',lambda msg: msg.accept())
 with p.expect_navigation(timeout=60000):p.tap('#reset')
 loaded()
 assert p.evaluate("!campaign.current.state.won&&!campaign.current.state.seals.some(Boolean)&&!campaign.current.state.seen")
 unaffected()
 assert not errors,errors
 print('Spider victory, chapter switching and isolated reset OK',flush=True)
 b.close()
