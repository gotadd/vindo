"""Check enemy crests in real rendered frames and deterministic combat steps."""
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
 for n in range(1,4):
  p.evaluate("""n=>{
   localStorage.setItem('vindo.quality','2');
   localStorage.setItem('vindo.activeLevel',String(n));
   for(let i=1;i<n;i++)localStorage.setItem('vindo.level'+i+'.v1',JSON.stringify({won:true,lit:Array(8).fill(true),seals:[true,true,true]}));
   localStorage.setItem('vindo.level'+n+'.v1',JSON.stringify({seen:true,lit:Array(8).fill(false)}))
  }""",n)
  p.reload(timeout=60000);loaded();p.evaluate("document.getElementById('start').click()")
  p.wait_for_function("!document.getElementById('hud').hidden")
  setup="""n=>{
   const player=n===1?pos:campaign.current.pos;
   const check=(c,msg)=>{if(!c)throw Error(msg)};
   const crests=[],burst=scene.getObjectByName('Kristallgnistor');
   scene.traverse(o=>{if(o.name==='Kristallkam')crests.push(o)});
   const full=[null,[3,3,3],[2,2,2],[3,2,3,2,3]][n],stride=n===2?18:30;
   function expect(hp){
    check(crests.length===hp.length,'crest count');
    crests.forEach((o,i)=>{
     check(o.userData.crest===['','shell','leaf','feather'][n],'shape');
     check(o.visible===!!hp[i]&&o.parent.visible===!!hp[i],'visibility '+i);
     check(o.geometry.drawRange.count===stride*hp[i],'remaining '+i+' '+o.geometry.drawRange.count);
     const c=o.geometry.attributes.color;
     check(c.getX(1)>c.getY(1)&&c.getY(1)>c.getZ(1),'gold first');
    })
   }
  """
  p.evaluate(setup+"""
   expect(full);
   check(renderer.shadowMap.enabled&&[...crests,burst].every(o=>!o.castShadow&&!o.receiveShadow),'shadows');
   const render=renderer.render;
   window.framesChecked=[];
   renderer.render=function(...args){
    const result=render.apply(this,args);
    const dots=crests.map(o=>{
     const d=camera.position.clone().sub(o.getWorldPosition(new T.Vector3()));
     d.y=0;return d.normalize().dot(o.getWorldDirection(new T.Vector3()))
    });
    framesChecked.push([camera.position.clone().sub(player).setY(0).normalize(),Math.min(...dots)]);
    return result
   }
  }""",n)
  p.mouse.move(240,145);p.mouse.down()
  p.wait_for_function('framesChecked.length>0')
  p.mouse.move(689,145);p.mouse.up()
  p.wait_for_function("framesChecked.some(([v])=>v.dot(framesChecked[0][0])<-.99)")
  assert p.evaluate("framesChecked.every(([v,d])=>d>.9999)"),p.evaluate("framesChecked")
  print(n,'camera turn and shadows OK',flush=True)
  p.evaluate(setup+"""
   const step=n===1?update:campaign.current.update;
   const hit=n===1?pulse:campaign.current.pulse;
   const data=n===1?state:campaign.current.state;
   const tick=k=>{while(k--){if(n===1)t+=.025;step(.025)}};
   const reset=()=>{
    if(n===1)retryLevel();
    else {data.defeated=[];campaign.current.level.reset()}
    expect(full);sparks(0);
    check(crests.every(o=>o.scale.x===1),'pulse scale reset')
   };
   function sparks(count){
    check(burst.visible===!!count&&burst.geometry.drawRange.count===count*stride,'sparks '+burst.geometry.drawRange.count);
    check(burst.geometry.attributes.position.array.every(Number.isFinite),'spark positions')
   }
   reset();
   const index=n===3?4:0,target=crests[index],v=target.parent.position;
   for(let h=full[index]-1;h>=0;h--){
    player.set(v.x-(n===1?2:0),0,v.z);hit();tick(1);
    expect(full.map((hp,i)=>i===index?h:hp));sparks(1);
    if(h===1){
     const s=target.scale.x;tick(3);check(s!==target.scale.x,'last blade pulse')
    }
    if(h){tick(22);sparks(0)}
   }
   reset();tick(23);
   if(n===1){data.starFound=true;player.set(23,0,0)}
   if(n===2){data.defeated=[3];data.moonFeather=true;player.set(v.x,0,v.z)}
   if(n===3){data.cloudJelly=true;player.set(21,0,0)}
   document.getElementById('magic').onpointerdown({button:0});tick(1);
   if(n===1){expect([0,0,0]);sparks(9);check(foes[3].h===8,'king')}
   if(n===2){expect(full);sparks(0);hit();tick(1);expect([0,2,2]);sparks(2)}
   if(n===3){
    expect([2,1,2,2,3]);sparks(3);
    for(let i=0;i<2;i++){
     player.set(0,0,0);tick(325);sparks(0);player.set(21,0,0);
     document.getElementById('magic').onpointerdown({button:0});tick(1);
     expect([1-i,0,1-i,2,3]);sparks(3-i)
    }
   }
  }""",n)
  p.reload(timeout=60000);loaded()
  p.evaluate(setup+"expect(n===2?[0,2,2]:n===1?[0,0,0]:[0,0,0,2,3]);check(!burst.visible,'reload sparks')}",n)
  assert not errors,errors
  print(n,'hits, sparks, reset, magic and reload OK',flush=True)
 b.close()
