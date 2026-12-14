"""Exercise the Snäckvävaren side quest in a fresh browser context."""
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
 p.tap('#start');p.tap('#skip')
 p.wait_for_function('play && renderer.info.render.triangles > 0')
 print('Start OK',url,flush=True)
 # Speed up elapsed game time and move between encounters, but exercise the real
 # interactions, pulse cooldown, returning projectile and contact damage.
 die="""()=>{
  const enemy=foes.find(m=>!m.king&&m.h);
  for(let i=0;i<650;i++){
   pos.copy(enemy.o.position);pos.y=0;update(.025);
   if(dist(0,3.55)<.02)return play&&hp===maxHP()&&!count()&&!state.opened.length&&!state.shellAwake&&!shellQuest.active
  }
  return false
 }"""
 p.evaluate("""()=>{
  for(const a of cages){
   pos.set(a.c.position.x,0,a.c.position.z);
   pulse();for(let n=0;n<28;n++)update(.025)
  }
  pos.set(-26.5,0,-22);update(.025)
 }""")
 assert p.evaluate('state.lit[3]&&!shellQuest.active&&maxHP()===5&&!lantern.visible')
 p.tap('#act')
 p.wait_for_function('shellQuest.active&&state.shellAwake')
 p.reload(timeout=60000)
 p.tap('#start')
 assert p.evaluate('play&&shellQuest.active&&!state.tideHeart')
 def bounce():
  return p.evaluate("""()=>{
   pos.set(-25,0,-22);
   for(let i=0;i<100&&!shellQuest.bubble.visible;i++)update(.025);
   if(!shellQuest.bubble.visible)throw Error('Missing bubble');
   pulse();
   if(shellQuest.pulse())throw Error('Returning projectile counted twice');
   for(let i=0;i<26;i++)update(.025);
   return shellQuest.hits
  }""")
 assert bounce()==1
 assert p.evaluate('shellQuest.active&&!state.tideHeart&&maxHP()===5&&!lantern.visible')
 assert p.evaluate(die)
 assert p.evaluate('shellQuest.hits===0&&maxHP()===5&&!shellQuest.bubble.visible')
 print('Single-hit defeat and retry OK',flush=True)
 # Reverse the order of the triggers after death.
 p.evaluate('pos.set(-26.5,0,-22)')
 p.tap('#act')
 assert p.evaluate('!!held&&!shellQuest.active')
 p.tap('#act')
 p.evaluate("""()=>{
  for(const a of cages){
   pos.set(a.c.position.x,0,a.c.position.z);
   pulse();for(let n=0;n<28;n++)update(.025)
  }
 }""")
 assert p.evaluate('state.lit[3]&&shellQuest.active')
 assert bounce()==1
 p.evaluate('hp=4;refresh()')
 assert bounce()==2
 reward="""state.tideHeart&&maxHP()===5&&hp===5&&lantern.visible&&
  !state.shellAwake&&!shellQuest.active&&!shellQuest.bubble.visible&&
  $('hp').textContent==='♥'.repeat(5)"""
 assert p.evaluate(reward)
 assert p.evaluate('''()=>{
  const coins=state.coins;
  drop(pos.x+5.8,pos.z);drop(pos.x+6.2,pos.z);
  for(let i=0;i<30;i++)update(.025);
  return state.coins===coins+1&&loot.some(a=>dist(a.b.position.x,a.b.position.z)>6)
 }''')
 print('Two separate reflections, healing, five hearts and six-unit magnet OK',flush=True)
 p.reload(timeout=60000)
 p.tap('#start')
 assert p.evaluate(reward)
 assert p.evaluate(die)
 assert p.evaluate(reward)
 p.reload(timeout=60000)
 assert p.evaluate(reward+'&&!count()')
 print('Reward persisted through death and reload OK',flush=True)
 p.once('dialog',lambda msg: msg.accept())
 with p.expect_navigation(timeout=60000):p.tap('#reset')
 assert p.evaluate('!state.tideHeart&&!state.shellAwake&&!lantern.visible&&maxHP()===5&&hp===5&&!count()&&!state.seen')
 assert not errors,errors
 print('Manual reset clears reward. No shader or page errors.',flush=True)
 b.close()
