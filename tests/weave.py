"""Exercise Vävarens ö on top of two earlier victories in an isolated profile."""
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
 function cross(back=false){
  go(-21,back?-13.5:-5.5);act();check(level.flying,'hidden route did not start');
  tick(54);check(level.flying&&pos.y>3,'altitude');
  tick(56);check(!level.flying&&Math.abs(pos.z-(back?-3.5:-15.5))<.01&&level.valid(pos.x,pos.z),'landing')
 }
 const corners=[[-23.5,-21.5],[-18.5,-21.5],[-18.5,-16.5],[-23.5,-16.5]];
 const visit=i=>{go(...corners[i]);act()};
 const path=expected=>check(state.weavePath.join('')===expected,'expected '+expected+' got '+state.weavePath);
 """
 p.evaluate(setup+"""
 check(!level.valid(-21,-19)&&!state.weaveOpen,'island exposed');
 go(1,0);pulse();tick(36);check(!state.found.includes(0),'normal pulse reached distant cache');
 fly(-5.4,0);go(-21,-5.5);pulse();act();tick(36);
 check(!state.weaveOpen&&!level.flying,'opened before seal');
 for(const [x,z,n] of [[-24,0,3],[-21,-2,2],[-18,0,1]]){
  go(x,z);for(let i=0;i<n;i++)act()
 }
 check(state.seals[0]&&!state.weaveOpen,'seal alone uncovered the island');
 go(-21,-5.5);pulse();tick(80);
 check(state.weaveOpen&&level.valid(-21,-19)&&!level.valid(-21,-10),'reveal');
 cross();
 visit(1);path(''); // No complete trail can begin at this even-degree vertex.
 visit(0);visit(1);path('01');
 visit(3);path('01'); // No diagonal here.
 visit(0);path('01'); // Reusing the same edge backwards is forbidden.
 visit(2);path('012');visit(2);path('01'); // Undo last step.
 check(!state.windEcho&&!state.coins,'early reward')
 }""")
 unaffected()
 print('Hidden island, reveal, invalid moves and undo OK',flush=True)
 p.reload(timeout=60000);loaded();p.tap('#start')
 p.evaluate(setup+"""
 check(state.weaveOpen&&!state.windEcho,'progress missing');path('01');
 fly(-5.4,0);cross();
 for(const i of [2,3,0])visit(i);
 path('01230');check(!state.windEcho,'incomplete trail');
 visit(2);tick(35);path('012302');
 check(state.windEcho&&!$('windEcho').hasAttribute('hidden')&&state.coins===5,'missing reward');
 visit(2);tick(34);path('012302');
 check(state.coins===5&&!state.won,'duplicate reward');
 cross(true);fly(-15.6,0);
 go(1,0);pulse();check(state.found.includes(0),'increased pulse range inactive')
 }""")
 print('Progress reload, five edges, reward, return flight and stronger pulse OK',flush=True)
 p.reload(timeout=60000);loaded();p.tap('#start')
 p.evaluate(setup+"""
 check(state.windEcho&&state.weaveOpen,'reward lost on reload');path('012302');
 fly(-5.4,0);go(-21,3.3);
 for(let i=0;i<800&&state.windEcho;i++)tick(1);
 check(campaign.current.hp===5&&pos.length()<.01&&!state.seals.some(Boolean),'death reset');
 check(!state.windEcho&&!state.weaveOpen&&!level.valid(-21,-19)&&!state.coins&&$('windEcho').hasAttribute('hidden'),'side quest survived death');path('')
 }""")
 unaffected()
 p.reload(timeout=60000);loaded()
 assert p.evaluate("!campaign.current.state.windEcho&&!campaign.current.state.weaveOpen&&!campaign.current.state.weavePath.length")
 assert not errors,errors
 print('Death, persistent reset and previous chapter saves OK',flush=True)
 b.close()
