"""Exercise all three magic drops in a fresh touch-enabled browser context."""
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
 spells=[
  ('Stjärnvirvel','vattenringar',(23,-29.6),(23,0),(0,0),'state.starFound'),
  ('Drömsporer','irrbloss',(10,-9),(-8,11),(0,14),'campaign.current.state.defeated.includes(3)'),
  ('Norrskensblixten','luftvarelser',(4,25),(21,0),(0,0),'campaign.current.state.cloudJelly')
 ]
 for n,(name,effect,source,target,home,owned) in enumerate(spells,1):
  if n>1:
   # Simulate an unlocked chapter and a prior victory. No magic flags are seeded.
   p.evaluate("""n=>{
    localStorage.setItem('vindo.activeLevel',String(n));
    localStorage.setItem('vindo.level'+(n-1)+'.v1',JSON.stringify({won:true,lit:Array(8).fill(true),seals:[true,true,true]}));
    localStorage.setItem('vindo.level'+n+'.v1',JSON.stringify({seen:true}))
   }""",n)
   p.reload(timeout=60000)
  loaded()
  assert p.evaluate("document.querySelector('[aria-current=page]').id")=='level'+str(n)
  assert p.is_hidden('#magicHelp')
  if n==1:p.get_by_text('Låg',exact=True).tap()
  p.tap('#start')
  if n==1:p.tap('#skip')
  p.wait_for_function("!document.getElementById('hud').hidden")
  context='const player=pos,step=update;' if n==1 else 'const {pos:player,update:step}=campaign.current;'
  def move(point):
   p.evaluate('([x,z])=>{'+context+'player.set(x,0,z)}',point)
  def ticks(count):
   p.evaluate('count=>{'+context+'for(let i=0;i<count;i++)step(.025)}',count)
  assert not p.evaluate(owned) and p.is_hidden('#magic')
  move(source)
  p.tap('#pulse');ticks(23)
  assert not p.evaluate(owned) and p.is_hidden('#magicNote')
  p.tap('#pulse')
  p.wait_for_function(owned)
  move(home)
  assert p.is_visible('#magicNote') and p.is_enabled('#magic')
  note=p.inner_text('#magicNote')
  assert all(s in note for s in [name,'Q','✦',effect,'8 s']),note
  if n==1:assert p.evaluate('state.starCharges===3')
  p.tap('#pause')
  assert p.is_visible('#magicHelp') and p.inner_text('#magicHelp')==note
  p.keyboard.press('q')
  p.tap('#start')
  assert p.is_enabled('#magic')
  # Activate with an actual touch, then immediately try Q during cooldown.
  move(target);p.tap('#magic')
  assert p.is_disabled('#magic') and p.inner_text('#magic') in ('8 s','7 s')
  p.keyboard.press('q')
  if n==1:
   assert p.evaluate('state.lit[1]&&foes.slice(0,3).every(m=>!m.h)&&foes[3].h===8&&state.starCharges===3')
  elif n==2:
   ticks(2)
   asleep='scene.children.filter(o=>o.isGroup&&o.scale.y===.55&&Math.hypot(o.position.x+8,o.position.z-11)<3).length'
   assert p.evaluate(asleep)==1
   health=p.evaluate('campaign.current.hp')
   ticks(110)
   assert p.evaluate(asleep)==1 and p.evaluate('campaign.current.hp')==health
   ticks(54)
   assert p.evaluate(asleep)==0 and p.evaluate('campaign.current.hp')<health
  else:
   assert p.evaluate('!campaign.current.state.defeated.length')
  move(home)
  p.tap('#pause')
  frozen=p.text_content('#magic')
  p.keyboard.press('q')
  p.wait_for_timeout(1100)
  assert p.text_content('#magic')==frozen
  p.tap('#start')
  assert p.is_disabled('#magic')
  ticks(325)
  assert p.is_enabled('#magic') and p.is_hidden('#magicNote')
  # Confirm a real keyboard cast after cooldown, with a second distinct effect.
  move((0,0) if n==1 else target)
  p.keyboard.press('q')
  assert p.is_disabled('#magic')
  if n==1:
   assert p.evaluate('[2,3,4].every(i=>state.opened.includes(i))&&state.starCharges===3')
  elif n==2:
   ticks(3)
   assert p.evaluate(asleep)==1
  else:
   assert p.evaluate('campaign.current.state.defeated.join()==="1"')
   move(home);ticks(325);move(target);p.keyboard.press('q')
   assert p.evaluate('campaign.current.state.defeated.slice().sort().join()==="0,1,2"')
  p.reload(timeout=60000);loaded()
  assert p.evaluate(owned) and p.is_visible('#magicHelp')
  p.tap('#start')
  assert p.is_visible('#magic') and p.is_hidden('#magicNote')
  p.tap('#pause')
  p.once('dialog',lambda msg: msg.accept())
  with p.expect_navigation(timeout=60000):p.tap('#reset')
  loaded()
  assert not p.evaluate(owned) and p.is_hidden('#magicHelp')
  p.tap('#start');p.tap('#skip')
  assert p.is_hidden('#magic') and p.is_hidden('#magicNote')
  assert not errors,errors
  print(name,'drop, instructions, touch, Q, effects, cooldown, pause, reload and reset OK',flush=True)
 b.close()
