"""Exercise Bubbelbus, Skumsnäckan and the two independent Vindö magic controls."""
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
 loaded()
 p.get_by_text('Låg',exact=True).tap()
 p.tap('#start');p.tap('#skip')
 p.wait_for_function('play && renderer.info.render.triangles>0')
 crab='scene.getObjectByName("Bubbelbus").visible'
 assert p.evaluate(crab) and p.is_hidden('#foam')
 p.evaluate('pos.set(21,0,1)')
 p.keyboard.press('r')
 assert p.evaluate('!foam.target')
 p.evaluate('pos.set(.9,0,1.4)')
 p.tap('#pulse')
 assert p.evaluate('state.foamShell') and not p.evaluate(crab)
 assert p.is_visible('#foam') and p.is_visible('#foamNote')
 note=p.inner_text('#foamNote')
 assert all(s in note for s in ['Skumsnäckan','R','◎','8 m','3 s','6 s']),note
 # Single JS turn to measure precise boundaries independently of rendering speed.
 p.evaluate("""()=>{
  const check=(v,msg)=>{if(!v)throw Error(msg)};
  const tick=n=>{for(let i=0;i<n;i++)update(.025)};
  const king=foes.find(m=>m.king);
  pos.copy(king.o.position);foam.cast();
  check(!foam.target&&!$('foam').disabled&&king.h===8,'king should be immune');
  const puff=foes[0],v=puff.o.position,x=v.x,z=v.z;
  pos.set(x-8.1,0,z);foam.cast();
  check(!foam.target&&!$('foam').disabled,'out of range');
  pos.set(x-7.9,0,z);foam.cast();
  check(foam.target===puff&&$('foam').disabled,'nearest eligible puff');
  pos.set(x,0,z);const before=hp;tick(18);
  check(v.y>1.3&&v.x===x&&v.z===z,'puff should float and stop chasing');
  pos.set(x-7.9,0,z);tick(101);
  check(hp===before&&foam.target===puff&&puff.h===3,'released before 3 s');
  tick(1);check(!foam.target&&$('foam').disabled,'release at 3 s');
  pos.set(0,0,0);tick(119);check($('foam').disabled,'cooldown ended early');
  tick(1);check(!$('foam').disabled,'cooldown not over after 6 s')
 }""")
 print('Bubbelbus, instructions, immunity, range, 3s capture and 6s cooldown OK',flush=True)
 p.evaluate('pos.set(18,0,0)')
 p.keyboard.press('r')
 assert p.evaluate('foam.target===foes[0]') and p.is_disabled('#foam')
 p.tap('#pause')
 assert p.is_visible('#foamHelp') and p.inner_text('#foamHelp')==note
 frozen=p.evaluate('[t,foam.target.o.position.y,$("foam").textContent]')
 p.keyboard.press('r');p.wait_for_timeout(1100)
 assert p.evaluate('[t,foam.target.o.position.y,$("foam").textContent]')==frozen
 p.tap('#start')
 p.evaluate("""()=>{
  pos.set(0,0,0);for(let i=0;i<130;i++)update(.025);
  pos.set(18,0,0)
 }""")
 p.keyboard.press('r')
 assert p.evaluate('!foam.target') and p.is_disabled('#foam')
 p.evaluate("""()=>{
  pos.set(23,0,-29.6);for(let i=0;i<120;i++)update(.025);
  pulse();for(let i=0;i<23;i++)update(.025);pulse()
 }""")
 assert p.evaluate('state.starFound&&state.foamShell&&state.starCharges===3')
 assert p.is_visible('#magicNote') and p.is_hidden('#foamNote')
 p.tap('#pause')
 assert p.is_visible('#foamHelp') and p.is_visible('#magicHelp')
 p.reload(timeout=60000);loaded()
 assert p.is_visible('#foamHelp') and p.is_visible('#magicHelp')
 p.tap('#start')
 assert p.is_visible('#foam') and p.is_visible('#magic') and p.is_hidden('#foamNote')
 p.evaluate('pos.set(23,0,0)')
 p.tap('#foam')
 assert p.evaluate('!!foam.target') and p.is_enabled('#magic')
 p.tap('#magic')
 p.wait_for_function('state.lit[1]&&!foam.target')
 assert p.evaluate('state.starCharges===3&&foes[3].h===8')
 assert p.is_disabled('#foam') and p.is_disabled('#magic')
 print('Keyboard, pause, touch, reload and independent combined spells OK',flush=True)
 p.evaluate("""()=>{
  for(let i=0;i<5;i++){inv=0;loseHeart()}
 }""")
 assert p.evaluate('!state.foamShell&&!state.starFound&&!foam.target&&hp===5') and p.evaluate(crab)
 assert p.is_hidden('#foam') and p.is_hidden('#magic')
 p.tap('#pulse')
 assert p.evaluate('state.foamShell')
 p.tap('#pause');p.once('dialog',lambda msg: msg.accept())
 with p.expect_navigation(timeout=60000):p.tap('#reset')
 loaded()
 assert p.evaluate('!state.foamShell&&!state.starFound&&!state.seen') and p.evaluate(crab)
 assert p.is_hidden('#foamHelp') and p.is_hidden('#magicHelp')
 assert not errors,errors
 print('Death and full reset OK',flush=True)
 b.close()
