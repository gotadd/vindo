"""Exercise Tidvattensälen, Ekomusslan and the delayed pulse."""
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
 setup="""()=>{
 const seal=scene.getObjectByName('Tidvattensälen');
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 const tick=n=>{for(let i=0;i<n;i++)update(.025)};
 const waitSurf=()=>{
  for(let i=0;i<95&&!tideSeal.surf.visible;i++)tick(1);
  check(tideSeal.surf.visible,'missing wave')
 };
 """
 p.evaluate(setup+"""
 check(seal.visible&&!state.echoShell,'initial seal');
 pos.set(-21,0,27.7);waitSurf();tick(24);pulse();tick(24);
 check(!tideSeal.open&&!tideSeal.hits&&!state.echoShell,'grounded miss');
 waitSurf();jump();tick(24);check(tideSeal.open>0,'jump');
 tick(101);pulse();check(!tideSeal.hits,'missed opening');
 for(let i=1;i<=2;i++){
  waitSurf();jump();tick(24);check(tideSeal.open>0,'new opening');pulse();
  check(!tideSeal.open&&tideSeal.hits===i,'seal hits');
  check(!!state.echoShell===(i===2)&&seal.visible===(i===1),'reward timing')
 }
 check(JSON.parse(localStorage.getItem(key)).echoShell,'save on pickup')
 }""")
 assert p.is_visible('#echoNote')
 note=p.inner_text('#echoNote')
 assert all(s in note for s in ['Ekomusslan','F','◉','puffar','0,3 s']),note
 p.tap('#pause')
 assert p.is_visible('#echoHelp') and p.inner_text('#echoHelp')==note
 print('Miss, expired opening, two jumps, reward and pause card OK',flush=True)
 p.reload(timeout=60000);loaded()
 assert p.is_visible('#echoHelp') and p.inner_text('#echoHelp')==note
 p.tap('#start')
 assert p.is_hidden('#echoNote')
 p.evaluate(setup+"""
 check(state.echoShell&&!seal.visible&&!tideSeal.echo.visible,'reload');
 const puff=foes[0],king=foes.find(m=>m.king),cage=cages[0].c;
 pos.copy(puff.o.position);pulse();check(puff.h===2,'first pulse');
 pos.copy(cage.position);tick(11);
 check(!tideSeal.echo.visible&&puff.h===2,'too early');
 tick(1);check(tideSeal.echo.visible&&puff.h===1,'echo at 0.3 s');
 check(cage.visible&&!state.lit[3],'echo must not rescue');
 tick(16);check(!tideSeal.echo.visible&&puff.h===1,'no third hit');
 pos.copy(king.o.position);pulse();tick(12);
 check(king.h===7&&!tideSeal.echo.visible,'no boss echo');
 tick(14);pos.copy(cage.position);pulse();tick(12);
 check(!cage.visible&&!tideSeal.echo.visible&&!state.lit[3],'normal rescue only');
 tick(14);pos.copy(foes[1].o.position);pulse();
 for(let i=0;i<5;i++){inv=0;loseHeart()}
 tick(15);
 check(hp===5&&seal.visible&&!state.echoShell&&!tideSeal.hits&&!tideSeal.echo.visible,'death');
 check(foes[1].h===3&&cage.visible&&!JSON.parse(localStorage.getItem(key)).echoShell,'pending echo cleared')
 }""")
 p.tap('#pause')
 assert p.is_hidden('#echoHelp') and not errors,errors
 print('Reload, 0.3 s echo, boss and puzzle exclusion, death and save reset OK',flush=True)
 b.close()
