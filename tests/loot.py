"""Exercise real drops, isolated saves, reloads and healing on each chapter."""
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
 def launch(n,first=False):
  loaded()
  assert p.evaluate("document.querySelector('[aria-current=page]').id")=='level'+str(n)
  p.tap('#start')
  if first:p.tap('#skip')
  p.wait_for_function('play' if n==1 else 'campaign.current.play')
 def reload(n):
  p.reload(timeout=60000);launch(n)
 def save(n):
  return p.evaluate("n=>JSON.parse(localStorage.getItem('vindo.level'+n+'.v1'))",n)
 launch(1,True)
 # Pulse at just one enemy and a pot. Leave before drops move towards the player.
 p.evaluate("""()=>{
  pos.set(21,0,1);for(let i=0;i<3;i++){attack=0;pulse()}
  pos.set(4,0,3);attack=0;pulse();pos.set(0,0,0)
 }""")
 def partial():
  s=save(1)
  assert s['defeated']==[0] and not s['lit'][1] and s['coins']==0,s
  assert sorted(row[2] for row in s['pendingLoot'])==[2,5],s
 partial();reload(1);partial()
 assert p.evaluate("!foes[0].h&&!foes[0].o.visible&&foes[1].h===3&&loot.length===2&&!things[2].o.visible")
 p.evaluate("""()=>{
  for(const [x,z] of [[4,3],[21,1]]){
   pos.set(x,0,z);attack=0;pulse();update(.025)
  }
  pos.set(0,0,0)
 }""")
 reload(1)
 assert p.evaluate("state.coins===7&&!loot.length&&!foes[0].h&&!state.lit[1]")
 p.evaluate("""()=>{
  pos.set(-4,0,3);pulse();pos.set(0,0,0);
  if(!loot.length)throw Error('Missing retry fixture');
  for(let i=0;i<5;i++){inv=0;loseHeart()}
 }""")
 reload(1)
 assert p.evaluate("state.coins===0&&!state.pendingLoot.length&&!state.defeated.length&&!loot.length&&foes[0].h===3&&things[2].o.visible")
 print('Vindö: partial enemy victory, pot, pending loot, no duplication and retry OK',flush=True)
 setup="""()=>{
 const {pos,state,level,pulse,update,hurt}=campaign.current;
 const tick=n=>{for(let i=0;i<n;i++)update(.025)};
 const check=(c,msg)=>{if(!c)throw Error(msg)};
 """
 for n,total in [(2,6),(3,5)]:
  # Select a previously visited chapter with no prior loot.
  p.evaluate("""n=>{
    localStorage.setItem('vindo.level'+n+'.v1',JSON.stringify({seen:true}));
    localStorage.setItem('vindo.activeLevel',String(n))
  }""",n)
  reload(n)
  if n==2:
   p.evaluate(setup+"""
    for(const [x,z] of [[-8,11],[9,10]]){
     pos.set(x,0,z);pulse();tick(23);pulse();pos.set(0,0,14);tick(23)
    }
    check(state.defeated.length===2,'two wisps')
   }""")
  else:
   p.evaluate(setup+"""
    pos.set(3.9,0,3.5);pulse();pos.set(0,0,0);
    check(state.found.length===1,'cache')
   }""")
  for i in range(2):
   s=save(n)
   assert s['coins']==0 and len(s['pendingLoot'])==total and all(v[2]==1 for v in s['pendingLoot']),s
   reload(n)
  # One real damage event, then collect each cluster. Verify no early healing.
  p.evaluate(setup+"""
   check(hurt()&&campaign.current.hp===4,'damage fixture');
   const count=level.pendingLoot().length;
   for(let i=0;i<4;i++){
    const row=level.pendingLoot()[0];if(!row)break;
    pos.set(row[0],0,row[1]);tick(1);
    check(campaign.current.hp===(state.coins>=5?5:4),'healing threshold');
    check(state.coins+level.pendingLoot().length===count,'duplicated drops')
   }
   check(state.coins===count&&campaign.current.hp===5&&$('hp').classList.contains('heal'),'fifth shard healing');
   check(JSON.parse(localStorage.getItem('vindo.level'+(count===6?2:3)+'.v1')).pendingLoot.length===0,'stale loot');
  }""")
  reload(n)
  p.evaluate(setup+"""
   for(const [x,z] of (state.defeated.length?[[-8,11],[9,10]]:[[3.9,3.5]])){
    pos.set(x,0,z);pulse();tick(25);pulse();tick(25)
   }
   check(!level.pendingLoot().length,'opened source respawned')
  }""")
  assert save(n)['coins']==total,save(n)
  p.evaluate(setup+"""
   const forest=state.defeated.length>0;
   if(forest){pos.set(-10,0,-9);pulse();tick(23);pulse()}
   else{pos.set(-25,0,-2.7);pulse()}
   pos.set(0,0,forest?14:0);
   check(level.pendingLoot().length>0,'missing pending drops before death');
   for(let i=0;i<5;i++){hurt();tick(70)}
   check(campaign.current.hp===5&&!state.coins&&!level.pendingLoot().length,'retry')
  }""")
  reload(n)
  s=save(n)
  assert not s['pendingLoot'] and not s['coins'] and not s['defeated'] and not s.get('found'),s
  print('Chapter',n,'shards, healing, reload, no duplication and retry OK',flush=True)
 assert not errors,errors
 b.close()
