"""Check chapter isolation, transit and legacy saves in a fresh browser context."""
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
 from urllib.parse import urlsplit
 from collections import Counter
 scripts={
  1: {'archipelago.js','gulls.js','boats.js','storm.js','shell.js','game2.js'},
  2: {'roots.js','forest.js'},
  3: {'spider.js','weave.js','sky.js'},
 }
 known=set.union(*scripts.values())
 requests=[]
 def record(req):
  name=Path(urlsplit(req.url).path).name
  if name in known:requests.append(name)
 p.on('request',record)
 def check(n):
  p.wait_for_function("!document.getElementById('start').disabled",timeout=60000)
  assert p.evaluate("document.querySelector('[aria-current=page]').id")=='level'+str(n)
  assert Counter(requests)==Counter(scripts[n]),(n,requests)
  assert p.evaluate("""()=>[
    typeof islands!=='undefined',typeof sea!=='undefined',typeof beam!=='undefined',
    typeof createForest==='function',typeof createSky==='function'
  ]""")==[n==1,n==1,n==1,n==2,n==3]
  if n==1:
   assert p.evaluate('scene.children.includes(sea)&&scene.children.includes(beam)&&islands.length===9&&gems.length===8')
   assert requests[0]=='archipelago.js' and requests[-1]=='game2.js'
  assert not errors,errors
  print('Chapter',n,'modules and scene OK',requests,flush=True)
 def navigate(n,reload=False):
  requests.clear()
  if reload:p.reload(timeout=60000)
  else:
   with p.expect_navigation(timeout=60000):p.tap('#level'+str(n))
  check(n)
 def play(n):
  p.tap('#start')
  p.wait_for_function("!document.getElementById('hud').hidden&&renderer.info.render.triangles>0")
  p.tap('#jump')
  p.wait_for_function('pos.y>0' if n==1 else 'campaign.current.pos.y>0')
  p.tap('#pause')
  assert Counter(requests)==Counter(scripts[n]),(n,requests)
  assert not errors,errors
 p.goto(url,timeout=60000);check(1)
 assert p.locator('#level2,#level3').count()==0
 # Legacy saves deliberately omit the side quests added after chapter release.
 p.evaluate("""()=>{
  [{seen:true,won:true,lit:Array(8).fill(true),coins:73,tideHeart:true},
   {seen:true,won:true,seals:[true,true,true],bloom:3,mirrors:[0,0],coins:37},
   {seen:true,won:false,seals:[true,false,false],vanes:[0,0,0],coins:11}
  ].forEach((s,i)=>localStorage.setItem('vindo.level'+(i+1)+'.v1',JSON.stringify(s)));
  localStorage.setItem('vindo.activeLevel','2')
 }""")
 navigate(2,reload=True)
 assert p.evaluate('campaign.current.state.won&&campaign.current.state.coins===37&&!campaign.current.state.rootLantern')
 play(2)
 navigate(3)
 assert p.evaluate("campaign.current.state.seals.join()==='true,false,false'&&!campaign.current.state.windEcho&&campaign.current.state.coins===11")
 play(3)
 navigate(3,reload=True)
 assert p.evaluate('campaign.current.state.seals[0]&&campaign.current.state.coins===11')
 navigate(1)
 assert p.evaluate('beam.visible&&state.won&&state.tideHeart&&state.coins===73')
 play(1)
 navigate(2)
 assert p.evaluate("[1,2,3].map(n=>JSON.parse(localStorage.getItem('vindo.level'+n+'.v1')).coins)")==[73,37,11]
 assert not errors,errors
 print('All chapters playable, legacy victories and partial save retained',flush=True)
 b.close()
