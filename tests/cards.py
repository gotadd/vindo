"""Check mobile spell cards and charging icons in each chapter."""
from playwright.sync_api import sync_playwright
import os,sys
from pathlib import Path
url=sys.argv[1] if len(sys.argv)>1 else (Path(__file__).resolve().parents[1]/'index.html').as_uri()
with sync_playwright() as pw:
 kw={}
 if url.startswith('https') and os.environ.get('HTTPS_PROXY'): kw['proxy']={'server':os.environ['HTTPS_PROXY']}
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'), args=['--no-sandbox','--enable-unsafe-swiftshader'], **kw)
 p=b.new_page(viewport={'width':568,'height':320},has_touch=True,is_mobile=True,ignore_https_errors=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' and 'shader' in msg.text.lower() else None)
 p.set_default_timeout(20000)
 p.goto(url,timeout=60000)
 def loaded():
  p.wait_for_function("!document.getElementById('start').disabled",timeout=60000)
 loaded()
 touch=b.contexts[0].new_cdp_session(p)
 def check_scroll():
  overflow=p.eval_on_selector('#menu',"""m=>{
   m.scrollTop=0;
   return [getComputedStyle(m).overflowY,getComputedStyle(m).touchAction,
           m.scrollHeight-m.clientHeight,m.scrollWidth-m.clientWidth]
  }""")
  assert overflow[:2]==['auto','pan-y'] and overflow[3]==0,overflow
  if overflow[2]>0:
   for y in range(170,15,-30):
    touch.send('Input.dispatchTouchEvent',dict(type='touchStart' if y==170 else 'touchMove',touchPoints=[dict(x=280,y=y)]))
   touch.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
   p.wait_for_function("document.querySelector('#menu').scrollTop>0",timeout=3000)
  return overflow[2]
 for n,(r,q,unlock) in enumerate([
  ('Skumsnäckan','Stjärnvirvel',{'starFound':True}),
  ('Bladmanteln','Drömsporer',{'defeated':[3]}),
  ('Molnklonen','Norrskensblixten',{'cloudJelly':True})
 ],1):
  for both in [False,True]:
   save={'seen':True,['foamShell','leafMantle','echoFox'][n-1]:True}
   if n==1: save['lit']=[False]*8
   if both: save.update(unlock)
   p.evaluate("""([n,save])=>{
    localStorage.setItem('vindo.quality','0');localStorage.setItem('vindo.activeLevel',n);
    for(let i=1;i<n;i++)localStorage.setItem('vindo.level'+i+'.v1',JSON.stringify({won:true,lit:Array(8).fill(true),seals:[true,true,true]}));
    localStorage.setItem('vindo.level'+n+'.v1',JSON.stringify(save))
   }""",[n,save])
   p.reload(timeout=60000);loaded();p.tap('#start')
   if n==1:p.evaluate('pos.set(18,0,0)')
   cards=[('#foam','◎',r,'R')]+([('#magic','✦',q,'Q')] if both else [])
   for sel,icon,name,key in cards:
    assert p.inner_text(sel)==icon
    p.tap(sel)
    assert p.eval_on_selector(sel,"(b,i)=>b.disabled&&b.innerText.endsWith(' s')&&getComputedStyle(b,'::before').content.includes(i)",icon),name
   p.tap('#pause')
   assert p.is_visible('#magicHelp')==both
   for sel,icon,name,key in cards:
    note=p.text_content(sel+'Help')
    assert note==p.text_content(sel+'Note') and all(s in note for s in [name,key,icon,'Laddas om']),note
   check_scroll()
   # Simulate lost vertical space from browser toolbars. Force a real touch scroll.
   p.set_viewport_size(dict(width=568,height=190))
   scroll=check_scroll()
   assert scroll>0
   p.set_viewport_size(dict(width=568,height=320))
   print(n,'R+Q' if both else 'R','cards, icons and scroll OK',scroll,'px',flush=True)
 assert not errors,errors
 b.close()
