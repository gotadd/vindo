// The sun weaver tracks a single target, then runs along the marked path.
// The web catches it from either direction. A miss leaves the web in place.
function createSpider(api){
 const {state,pos,tone,hurt,win}=api,root=group(),spider=group(root),core=group(spider);
 const plum=0x552f70,sunGold=0xffbd3d,petal=0xf05843,pearl=0xffedab,mint=0x58ffed;
 const shine=color=>new T.MeshBasicMaterial({color});
 const floorRing=(parent,x,z,r,material)=>{
  const o=mesh(parent,new T.RingGeometry(.9,1,44),material,x,.065,z,r,r,1);o.rotation.x=-PI/2;return o
 };
 const legs=[];
 for(let sign of [-1,1])for(let i=0;i<4;i++){
  const leg=group(spider,sign*.59,.7,(i-1.5)*.51);
  const a=box(leg,plum,.52,.34,0,1.31,.165,.19);a.rotation.z=.51;
  ball(leg,sunGold,1.06,.64,0,.191);
  const b=box(leg,petal,1.29,.04,0,.186,1.43,.19);b.rotation.z=.36;
  ball(leg,plum,1.54,-.58,0,.147);
  batch(leg);leg.rotation.y=(sign<0?PI:0)+(1.5-i)*.32*sign;
  legs.push(leg)
 }
 ball(core,plum,0,.99,-.49,1.08,.94,1.14,2);
 ball(core,sunGold,0,1.35,-.65,1.04,.82,1.08);
 for(let i=0;i<10;i++){
  const a=i*PI/5;
  ball(core,petal,.88*sin(a),1.49+.72*cos(a),-.8,.25,.56,.27).rotation.z=-a
 }
 ball(core,petal,0,.97,.56,.91,.77,.81,2);
 for(let sign of [-1,1]){
  ball(core,pearl,sign*.38,1.17,1.21,.31,.34,.245);
  ball(core,plum,sign*.36,1.19,1.398,.184,.205,.135);
  ball(core,0xffffff,sign*.37-.064,1.268,1.517,.059);
  ball(core,plum,sign*.17,.73,1.31,.07,.095,.066)
 }
 batch(core);
 const gem=ball(core,shine(sunGold),0,1.67,.994,.222,.33,.198,0);
 const shadeDisk=shade(spider,0,0,1.65),starHalo=group(spider,0,2.52,0);
 for(let i=0;i<5;i++){
  let a=i*PI*.4;
  ball(starHalo,pearl,.92*cos(a),0,.92*sin(a),.128,.244,.13,0)
 }
 batch(starHalo);
 const posts=[[-5.2,-22],[5.2,-22],[0,-27.2]].map(([x,z])=>{
  const post=group(root,x,0,z);
  cyl(post,plum,0,.16,0,.42,.6,.32,8);
  cyl(post,sunGold,0,.8,0,.18,.27,1.22,8);
  for(let y of [.44,1.04,1.28])cyl(post,plum,0,y,0,.33,.33,.105,8);
  batch(post);
  const cap=ball(post,shine(pearl),0,1.61,0,.35,.47,.35,0);
  const ring=floorRing(post,0,0,.91,cap.material);
  return {x,z,cap,ring}
 });
 const strand=group(root);
 for(let i of [-1,0,1])box(strand,shine(i?mint:0xffffff),0,i*.085,0,1,i?.034:.085,.07);
 const path=box(root,shine(0xff7856),0,.068,0,.125,.02,1);
 const target=floorRing(root,0,0,1.35,shine(0xff7629));
 const rainbow=group(root);
 for(let i=0;i<6;i++)box(rainbow,shine([mint,sunGold,0xffbded][i%3]),0,i*.056,0,1,.056,.055);
 const burst=floorRing(root,0,0,1,shine(mint));
 let phase='idle',clock=0,left=0,hits=0,chosen=[],sx,sz,tx,tz,span,flash=0,finish=0;
 const ready=()=>state.seals?.[0]&&state.seals?.[1]&&state.seals?.[2];
 const distance=(x,z)=>hypot(x-pos.x,z-pos.z);
 function setPhase(name,seconds=0){
  phase=name;left=seconds;
  starHalo.visible=name==='stun';
  path.visible=target.visible=name==='mark';
  gem.material.color.setHex(name==='stun'?mint:name==='mark'?0xff3571:sunGold)
 }
 function arrange(){
  strand.visible=chosen.length===2;
  for(let i=0;i<posts.length;i++)posts[i].cap.material.color.setHex(chosen.includes(i)?mint:pearl);
  if(!strand.visible)return;
  const [a,b]=chosen.map(i=>posts[i]);
  strand.position.set((a.x+b.x)/2,1.05,(a.z+b.z)/2);
  strand.scale.x=hypot(a.x-b.x,a.z-b.z);
  strand.rotation.y=Math.atan2(a.z-b.z,b.x-a.x)
 }
 function reset(){
  setPhase('idle');chosen=[];arrange();hits=flash=finish=clock=0;
  burst.visible=rainbow.visible=false;root.visible=!state.won;spider.visible=true;
  spider.scale.setScalar(1);spider.position.set(0,0,-25.1);spider.rotation.set(0,0,0);
  core.position.y=0;shadeDisk.visible=true
 }
 function act(){
  if(!ready()||state.won||phase==='celebrate')return false;
  const index=posts.findIndex(a=>distance(a.x,a.z)<2.55);
  if(index<0)return false;
  if(chosen.includes(index))chosen=chosen.filter(k=>k!==index);
  else{if(chosen.length===2)chosen.shift();chosen.push(index)}
  arrange();tone([294,523,784][chosen.length],.33);return true
 }
 function pulse(){
  if(!ready()||state.won||phase!=='stun'||distance(spider.position.x,spider.position.z)>(state.windEcho===true?5.2:4.65))return false;
  const v=spider.position;
  rainbow.position.set((pos.x+v.x)/2,1,(pos.z+v.z)/2);
  rainbow.rotation.y=Math.atan2(pos.z-v.z,v.x-pos.x);
  rainbow.scale.x=distance(v.x,v.z);rainbow.visible=true;
  burst.position.set(v.x,.1,v.z);burst.visible=true;flash=.4;
  hits++;tone(587,.4);tone(880,.37,.11);tone(1175,.29,.23);
  setPhase(hits===3?'celebrate':'recover',hits===3?1.65:1.55);
  return true
 }
 function mark(){
  const v=spider.position;sx=v.x;sz=v.z;tx=pos.x;tz=pos.z;span=.96-.08*hits;
  setPhase('mark',1.22-.08*hits);target.position.set(tx,.079,tz);
  path.position.set((sx+tx)/2,.07,(sz+tz)/2);
  path.scale.z=distance(sx,sz);path.rotation.y=spider.rotation.y=Math.atan2(tx-sx,tz-sz);
  tone(246,.26);tone(329,.29,.16)
 }
 function caught(x,z){
  if(chosen.length!==2)return false;
  const a=posts[chosen[0]],b=posts[chosen[1]],dx=b.x-a.x,dz=b.z-a.z;
  const k=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
  return hypot(x-a.x-k*dx,z-a.z-k*dz)<.79
 }
 function update(dt){
  root.visible=!state.won;if(!root.visible||!ready())return;
  clock+=dt;left-=dt;flash=Math.max(0,flash-dt);
  const v=spider.position;
  rainbow.visible=flash>.17;burst.visible=flash>0;burst.scale.setScalar(1+(.4-flash)*9);
  posts.forEach(({cap,ring},i)=>{cap.rotation.y=clock*2;ring.scale.setScalar(chosen.includes(i)?1.05:.86+.08*sin(clock*3+i))});
  strand.position.y=1.05+.048*sin(clock*6);
  core.position.y=.075*sin(clock*3);starHalo.rotation.y=clock*3.1;
  legs.forEach((leg,i)=>leg.rotation.z=.14*sin(clock*(phase==='rush'?15:4)+i*2.7));
  if(phase==='celebrate'){
   finish+=dt;spider.rotation.y+=dt*4;v.y=finish*2.9;
   spider.scale.setScalar(Math.max(.02,1-finish*.52));shadeDisk.visible=false;
   for(let a of posts)a.cap.material.color.setHex(mint);
   if(left<=0){root.visible=false;win()}
   return
  }
  if(distance(0,-22)>9.7){
   if(phase!=='idle')reset();
   return
  }
  if(phase==='idle'){setPhase('wait',4.2);tone(220,.45)}
  if(phase==='wait'){
   spider.rotation.y=Math.atan2(pos.x-v.x,pos.z-v.z);
   if(left<=0)mark()
  }else if(phase==='mark'){
   target.scale.setScalar(1.05+.21*sin(clock*16));
   if(left<=0){setPhase('rush',span);tone(158,.23)}
  }else if(phase==='rush'){
   const f=Math.min(1,1-left/span);v.set(sx+(tx-sx)*f,0,sz+(tz-sz)*f);
   if(caught(v.x,v.z)){
    chosen=[];arrange();setPhase('stun',4.25);tone(1047,.4);tone(1568,.3,.1)
   }else if((distance(v.x,v.z)<1.36&&pos.y<.79)||left<=0){
    if(distance(v.x,v.z)<1.36&&pos.y<.79)hurt();
    setPhase('recover',1.45)
   }
  }else if(phase==='stun'){
   core.position.y=-.33+.045*sin(clock*8);
   if(left<=0)setPhase('recover',1.4)
  }else if(phase==='recover'){
   const k=Math.min(1,dt*4.8);v.x+=(0-v.x)*k;v.z+=(-25.1-v.z)*k;
   if(left<=0)setPhase('wait',3.3-.22*hits)
  }
 }
 reset();
 return {update,act,pulse,reset,hud:()=>phase==='idle'||state.won?'':'☀ '+'●'.repeat(3-hits)+'○'.repeat(hits)+'  '+('◆'.repeat(chosen.length)+'◇'.repeat(2-chosen.length))}
}
