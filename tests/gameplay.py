"""Isolated browser regression, teleport between objectives; never modify production saves."""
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
 result=p.evaluate("""()=>{
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const ticks=n=>{for(let i=0;i<n;i++)update(.025)};
 function solve(){
 const go=(x,z)=>{pos.set(x,0,z);update(.01)},use=(x,z)=>{go(x,z);action()?.fn()},hit=(x,z)=>{go(x,z);attack=0;pulse()};
 const passed=[];function check(index){if(!state.lit[index])throw Error('Failed objective '+index);passed.push(index)}
 use(0,-23);if(state.won||beam.visible)throw Error('lighthouse unlocked early')
 use(-3,1);ticks(12);use(3,1);check(2);
 use(-23,1);use(-26,1);use(-20,1);check(0);
 for(let m of foes)for(let i=0;i<9&&m.h;i++)hit(m.o.position.x,m.o.position.z);
 check(1);check(6);
 for(let a of cages)hit(a.c.position.x,a.c.position.z);check(3);
 use(0,-23);assert(!storm.active&&!state.won,'Missing both relics');
 for(let d of dials)for(let j=0;j<4&&d.turn;j++)use(d.b.position.x,d.b.position.z);check(4);
 use(0,-23);assert(sunSeed.visible&&!windPearl.visible&&!storm.active&&!state.won,'Missing pearl');
 for(let a of arches){go(-23,a.hoop.position.z);jump();for(let i=0;i<36;i++)update(.025)}check(5);
 for(let i=0;i<32;i++)if(tiles.every((a,k)=>a.on^((i>>k&1)^(i>>(k+1)%5&1)^(i>>(k+4)%5&1)))){tiles.forEach((a,j)=>{if(i>>j&1)go(a.tile.position.x,a.tile.position.z)});break}check(7)
 assert(sunSeed.visible&&windPearl.visible&&pulseRadius()===4.7,'Relic abilities');
 use(0,-23);assert(storm.active&&storm.lives===3&&!state.won&&!beam.visible,'Boss entry');
 return passed.sort()
 }
 // Let each crest land without jumping and verify reset on the final heart.
 solve();
 assert(hp>0&&state.opened.length&&state.coins>0,'Missing loot before death');
 const before=hp;
 for(let h=before;h>0;h--){
  for(let n=0;n<180&&hp===h&&storm.active;n++)update(.025);
  if(h>1)assert(hp===h-1&&storm.active&&count()===8,'Lost progress before final heart')
 }
 assert(play&&hp===5&&dist(0,3.55)<.01&&!storm.active&&!storm.charged&&storm.lives===3,'Retry failed');
 assert(!state.won&&!count()&&!state.coins&&!state.opened.length&&!sunSeed.visible&&!windPearl.visible&&pulseRadius()===3.5,'Relics or drops survived death');
 assert(!held&&!loot.length&&things.every(a=>a.o.visible&&!a.lock&&a.x===a.homeX&&a.z===a.homeZ),'Props not restored');
 assert(foes.every(m=>m.o.visible&&m.h===(m.king?8:3))&&cages.every(a=>a.c.visible&&a.bird.visible),'Creatures not restored');
 assert(arches.every(a=>!a.done)&&dials.every((d,i)=>d.turn===i+1)&&tiles.every((a,i)=>a.on===(i===0)),'Puzzles not restored');
 const saved=JSON.parse(localStorage.getItem(key));
 assert(!saved.won&&!saved.lit.some(Boolean)&&!saved.coins&&!saved.opened.length&&saved.seen,'Failed to persist retry');
 const passed=solve();
 for(let hearts=3;hearts>0;hearts--){
  pulse();assert(storm.lives===hearts&&!storm.charged&&!state.won,'Pulse without jump');
  ticks(73);jump();ticks(28);
  assert(storm.charged&&storm.lives===hearts&&!state.won,'Jump did not charge or won without pulse');
  for(const item of [4,5]){
   state.lit[item]=false;
   assert(!storm.pulse()&&storm.charged&&!state.won&&storm.lives===hearts,'Hit without both relics');
   state.lit[item]=true
  }
  pulse();assert(storm.lives===hearts-1&&!storm.charged,'Charged pulse failed');
 }
 assert(!storm.active&&state.won&&beam.visible&&!play&&!$('menu').hidden,'Victory failed');
 return passed}""")
 assert result==list(range(8)),result
 print('Death, retry, relics, Stormrockan and victory OK',result,flush=True)
 p.reload(timeout=60000)
 assert p.evaluate('state.won && count()===8 && beam.visible')
 print('Reload OK',flush=True)
 p.once('dialog',lambda msg: msg.accept())
 with p.expect_navigation(timeout=60000):p.tap('#reset')
 assert p.evaluate('!state.won && !state.seen && count()===0 && !beam.visible')
 p.tap('#start');p.tap('#skip')
 assert p.evaluate('play && !state.won && count()===0')
 assert not errors,errors
 print('Reset OK. No shader or page errors.',flush=True)
 b.close()
