// Vävarens ö – a single thread, four posts, five undirected edges.
function createWeave(api,{wire,rim,shine,spill}){
 const {p,state,save,pos,tone}=api;
 const distance=(x,z)=>hypot(x-pos.x,z-pos.z);
 const gold=0xffc04b,cream=0xffedc4,mint=0x63ffe4,blue=0x263e71,violet=0x845dba;
 const centerX=-21,centerZ=-19;
 const corners=[[-23.5,-21.5],[-18.5,-21.5],[-18.5,-16.5],[-23.5,-16.5]];
 const links=[[0,1],[1,2],[2,3],[3,0],[0,2]];
 const edge=(a,b)=>links.findIndex(([u,v])=>(a===u&&b===v)||(a===v&&b===u));
 function maskOf(path){
  let used=0;
  for(let i=1;i<path.length;i++){
   const k=edge(path[i-1],path[i]);
   if(k<0||(used&(1<<k)))return -1;
   used|=1<<k
  }
  return used
 }
 // Check the remaining trail. A valid but isolating step would strand a thread.
 function finishes(v,used){
  if(used===31)return true;
  return links.some(([a,b],k)=>!(used&(1<<k))&&(v===a||v===b)&&finishes(v===a?b:a,used|(1<<k)))
 }
 const island=group(),land=group(island),veil=group(scene,centerX,0,centerZ),stream=group(island);
 const posts=[],paths=[],shuttles=[],spools=[];
 const islandRim=rim(island,centerX,.027,centerZ,5.86,cream);
 cyl(land,0x80517d,centerX,-4.32,centerZ,6.35,1.53,7.77,14);
 cyl(land,0xc17e5a,centerX,-.53,centerZ,6.48,6.24,.65,36);
 cyl(land,0x626da3,centerX,-.115,centerZ,6.5,6.51,.23,56);
 cyl(land,0x464575,centerX,.01,centerZ,4.76,4.86,.015,48);
 for(let i=0;i<32;i++){
  const a=i*PI/16,dx=sin(a),dz=cos(a),x=centerX+6.04*dx,z=centerZ+6.04*dz;
  ball(land,i%3?violet:0xad6784,x,-1.23,z,.83,1.2+.49*sin(i*1.6),.83,0);
  if(dz>.92)continue;
  const post=group(land,x,0,z);post.rotation.y=a;
  if(i%4===0){
   cyl(post,cream,0,.59,0,.19,.41,1.21,6);
   cyl(post,gold,0,1.21,0,.36,.33,.15,6);
   ball(post,mint,0,1.58,0,.23,.47,.23,0)
  }else{
   for(let j=-1;j<=1;j++){
    ball(post,j?0xb380e4:0xff9fba,j*.17,.32,0,.14,j?.38:.47,.22,0).rotation.z=-j*.46
   }
  }
  box(land,0xc69ef5,centerX+4.42*dx,.038,centerZ+4.42*dz,.16,.03,.35).rotation.y=a
 }
 for(let i=0;i<15;i++){
  const a=i*2.4,r=i%3===0?2.45:5.25;
  ball(veil,i%2?0xffead9:0xe9dcfb,cos(a)*r,-.51+sin(i)*.78,sin(a)*r,3.8,2.4,3.4,1)
 }
 batch(veil);
 // The embroidery on the wind island matches the design in the clouds.
 const embroidery=group(scene,-21,0,-5.5);
 cyl(embroidery,blue,0,.073,0,1.12,1.21,.15,20);
 for(let i=0;i<6;i++){
  const petal=group(embroidery);petal.rotation.y=i*PI/3;
  wire(petal,gold,[[0,.17,.12],[-.18,.18,.57],[0,.17,.94],[.18,.18,.57],[0,.17,.12]],.037)
 }
 batch(embroidery);
 const sigil=rim(scene,-21,.19,-5.5,1.04,gold);
 const needle=ball(scene,shine(cream),-21,.49,-5.5,.11,.44,.11,0);
 cyl(land,blue,-21,.07,-13.5,1.05,1.16,.14,18);
 rim(island,-21,.19,-13.5,1.02,mint);
 for(let j=-1;j<=1;j++){
  const pts=[];
  for(let i=0;i<=12;i++){
   const k=i/12;pts.push([-21+j*.34,.42+sin(PI*k)*(3.11+j*.24),-6.2-k*6.92])
  }
  wire(stream,j?cream:mint,pts,.028);
  shuttles.push(ball(island,shine(cream),0,0,0,.102))
 }
 for(let s of [-1,1])for(let i=0;i<3;i++)box(land,cream,-21+s*.18,.18,-14+i*.42,.16,.04,.57).rotation.y=-s*.69;
 batch(stream);
 for(const [i,[x,z]] of corners.entries()){
  const odd=i%2===0;
  cyl(land,cream,x,.49,z,.33,.57,.97,9);
  cyl(land,blue,x,1.02,z,.45,.39,.19,9);
  const post={ring:rim(island,x,.058,z,.95,gold),tip:ball(island,shine(cream),x,1.27,z,.27,.39,.27,0)};
  posts.push(post);
  if(odd){
   const spool=group(island,x,1.96,z);
   for(let side of [-1,1])cyl(spool,gold,0,.19*side,0,.29,.29,.086,9);
   cyl(spool,mint,0,0,0,.193,.196,.38,10);batch(spool);spools.push(spool)
  }
 }
 for(const [a,b] of links){
  const [x,z]=corners[a],[u,v]=corners[b],r=hypot(u-x,v-z);
  box(land,0xc69b59,(x+u)/2,.051,(z+v)/2,.088,.04,r).rotation.y=Math.atan2(u-x,v-z);
  const thread=wire(island,shine(mint),[[x,1.19,z],[(x+u)/2,.86,(z+v)/2],[u,1.19,v]],.055);
  paths.push(thread)
 }
 batch(land);
 // A small winged shuttle fastened to the explorer's pack.
 const brooch=group(p,0,.89,-.53),wings=[];
 ball(brooch,shine(mint),0,0,-.093,.167,.253,.107,0);
 for(let s of [-1,1]){
  const wing=group(brooch,s*.1,0,-.08);
  for(let j=0;j<3;j++){
   const quill=ball(wing,[gold,cream,mint][j],s*(.19+j*.055),j*.11-.075,0,.105,.23+j*.06,.059,1);
   quill.rotation.z=-s*1.03
  }
  batch(wing);wings.push(wing)
 }
 const aura=rim(brooch,0,0,-.15,.22,gold);aura.rotation.x=PI/2;
 let time=0,reveal=0,flash=0,bad=-1,reward=0;
 function refresh(){
  const open=state.weaveOpen;
  island.visible=open;veil.visible=!open||reveal>0;
  brooch.visible=state.windEcho;sigil.material.color.setHex(open?mint:state.seals?.[0]?gold:0x9e8ca4);
  needle.visible=!open&&!!state.seals?.[0];
  const path=state.weavePath,mask=maskOf(path),last=path[path.length-1];
  paths.forEach((v,i)=>v.visible=state.windEcho||!!(mask&(1<<i)));
  posts.forEach(({ring,tip},i)=>{
   const color=bad===i?0xff3654:state.windEcho||i===last?mint:i%2===0?gold:cream;
   ring.material.color.setHex(color);tip.material.color.setHex(color)
  });
  islandRim.material.color.setHex(state.windEcho?mint:cream)
 }
 function reset(){
  time=reveal=flash=reward=0;bad=-1;
  state.windEcho=state.windEcho===true;
  state.weaveOpen=state.windEcho||!!(state.seals?.[0]&&state.weaveOpen);
  const path=state.weavePath;
  if(!state.weaveOpen||!Array.isArray(path)||path.length>6||!path.every(i=>Number.isInteger(i)&&i>=0&&i<4)||maskOf(path)<0||
    (path.length&&!finishes(path[path.length-1],maskOf(path))))state.weavePath=[];
  veil.position.y=0;refresh()
 }
 function valid(x,z){return state.weaveOpen&&hypot(x-centerX,z-centerZ)<6.27}
 function pad(){
  if(!state.weaveOpen)return null;
  if(distance(-21,-5.5)<1.76)return {tx:-21,tz:-15.5};
  if(distance(-21,-13.5)<1.76)return {tx:-21,tz:-3.5};
  return null
 }
 function pulse(){
  if(state.weaveOpen||!state.seals?.[0]||distance(-21,-5.5)>2.35)return false;
  state.weaveOpen=true;reveal=1.19;refresh();save();
  [330,494,659,988].forEach((v,i)=>tone(v,.61,i*.14));return true
 }
 function act(){
  if(!state.weaveOpen||state.windEcho)return false;
  const i=corners.findIndex(([x,z])=>distance(x,z)<1.8);
  if(i<0)return false;
  const path=state.weavePath,last=path[path.length-1];
  bad=-1;flash=0;
  if(i===last){path.pop();tone(311,.23)}
  else{
   const mask=maskOf([...path,i]);
   if(mask===-1||!finishes(i,mask)){
    bad=i;flash=.64;refresh();tone(156,.25);return true
   }
   path.push(i);tone([392,440,523,587,659,784][path.length-1],.38);
   if(mask===31){
    state.windEcho=true;reward=1.8;spill(corners[i][0],corners[i][1],5);
    [784,988,1175,1568].forEach((v,j)=>tone(v,.56,j*.11))
   }
  }
  refresh();save();return true
 }
 function update(dt){
  time+=dt;
  if(veil.visible){
   reveal=Math.max(0,reveal-dt);
   veil.position.y=(state.weaveOpen?-10*(1-reveal/1.19):0)+.33*sin(time*.8);
   veil.rotation.y=.048*time;veil.visible=!state.weaveOpen||reveal>0
  }
  if(!state.weaveOpen&&needle.visible!==!!state.seals?.[0])refresh();
  if(!state.weaveOpen){needle.position.y=.59+.13*sin(time*3);needle.rotation.y=time*2.7;return}
  if(flash>0){
   flash=Math.max(0,flash-dt);
   if(flash===0){bad=-1;refresh()}
   else posts[bad].ring.material.color.setHex(sin(flash*29)>0?0xff2750:0xffc0b9)
  }
  for(const [i,s] of spools.entries()){
   s.position.y=1.96+.12*sin(time*3+i*PI);s.rotation.z=.31*sin(time*2.4+i)
  }
  // Hide the launch trail when it would sit between the camera and the hero.
  stream.visible=!(pos.z<-13&&camera.position.z>pos.z&&Math.abs(pos.x+21)<5);
  shuttles.forEach((o,j)=>{
   o.visible=stream.visible;
   const u=(time*.46+j/3)%1;
   o.position.set(-21+(j-1)*.34,.42+sin(PI*u)*(3.11+(j-1)*.24),-6.2-u*6.92)
  });
  if(state.windEcho){
   reward=Math.max(0,reward-dt);brooch.scale.setScalar(1+reward*.34);
   wings.forEach((wing,i)=>wing.rotation.y=(i?1:-1)*.39*sin(time*5))
  }
 }
 reset();
 return {reset,valid,act,pulse,update,pad}
}
