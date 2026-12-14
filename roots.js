// A branch beneath the western grove. All combat and collection stay in Dimskogen.
function createRoots(api,{line,loop,bright,drop}){
 const {pos,state,hurt,save,tone}=api;
 const distance=(x,z)=>hypot(pos.x-x,pos.z-z);
 const jade=0x70ffe0,amber=0xffc149,hot=0xff6558,umber=0x663449,moss=0x398468;
 const cave=group(),floor=group(cave),fireflies=group(cave),fruits=[],portals=[];
 const wood=0x79424c;
 function gate(parent,x,z,yaw){
  const node=group(parent,x,0,z);node.rotation.y=yaw;node.userData.fade=true;
  const frame=group(node);
  for(let i=0;i<3;i++){
   const k=i*.24;
   line(frame,i===1?moss:wood,[[-1.25-k,0,k],[-1.16-k,1.94,k],[-.68,2.52+k,0],[.17,2.77+k,-.1],[1.23+k,1.77,k],[1.27+k,0,k]],.19);
  }
  for(let i=0;i<13;i++){
   const a=PI*i/12;
   ball(frame,i%2?0x62ac65:0x46935e,1.51*cos(a),1.57+1.41*sin(a),.25,.36,.33,.41,0)
  }
  for(let s of [-1,1]){
   ball(frame,moss,s*1.35,.17,.42,.71,.32,.82,0);
   line(frame,0x719759,[[s*1.37,2,.39],[s*1.4,1.1,.42],[s*1.14,.42,.81],[s*.84,.03,1.69]],.096)
  }
  batch(frame);
  const gleam=loop(node,jade,0,1.28,.03,1.04);gleam.rotation.x=0;gleam.scale.y=1.28;
  const light=bright(0x228d87);light.transparent=true;light.opacity=.52;light.depthWrite=false;
  ball(node,light,0,1.28,0,1.05,1.27,.064,2);
  const rune=ball(node,bright(amber),0,1.28,.18,.18,.39,.19,0);
  loop(parent,amber,x,.035,z,.96);
  portals.push({gleam,rune})
 }
 // The nearest instrument is three units east. A narrow reach prevents overlap.
 gate(scene,-20,0,PI/2);gate(cave,-49,10,PI);
 const rooms=[[-49,0,6.45],[-49,9.5,2.45],[-58,0,2.25],[-40,0,2.25]];
 for(const [x,z,r] of rooms){
  cyl(floor,0x38283e,x,-.32,z,r,r+.33,.52,36);
  cyl(floor,0x365357,x,-.09,z,r,r+.15,.18,42);
  for(let i=0;i<26;i++){
   const a=2*PI*i/26,dx=cos(a),dz=sin(a);
   if(Math.abs(dx)<.32||Math.abs(dz)<.32)continue;
   const u=x+r*dx,v=z+r*dz;
   ball(floor,umber,u,.13,v,.66,.42,.64,0);
   ball(floor,moss,u,.39,v,.56,.27,.54,0);
   ball(fireflies,i%2?jade:amber,u,.68,v,.13,.25,.13,0)
  }
 }
 for(const s of [-1,1]){
  const branch=group(floor,-49+s*7.42,0,0);
  for(let j=-2;j<=2;j++){
   line(branch,j%2?wood:umber,[[-2,-.18,.56*j],[0,-.17,.54*j],[2,-.18,.56*j]],.32);
   if(j%2===0)line(branch,0x6da362,[[-2,.14,.56*j],[0,.16,.54*j],[2,.14,.56*j]],.035)
  }
  const fruit=group(cave,-49+s*9,0,0);
  for(let j=0;j<7;j++){
   const a=2*PI*j/7;
   ball(fruit,j%2?moss:0x5ca86d,.35*cos(a),.38,.35*sin(a),.21,.43,.21,1)
  }
  ball(fruit,bright(amber),0,.72,0,.32,.56,.32,1);fruits.push(fruit)
 }
 for(let i=-2;i<=2;i++){
  line(floor,wood,[[-49+.56*i,-.17,5.6],[-49+.51*i,-.17,7.3],[-49+.56*i,-.17,8.5]],.32)
 }
 for(let i=0;i<18;i++){
  const a=2*PI*i/18;
  if(Math.abs(sin(a))<.32||cos(a)>.91)continue;
  const pillar=group(cave,-49+8.8*sin(a),0,8.8*cos(a));pillar.userData.fade=true;pillar.rotation.y=a;
  const h=7+(i%4);
  line(pillar,i%2?wood:umber,[[0,-.68,0],[-.49,2,.7],[.57,h*.67,-.23],[.5,h,-2],[.3,h+2,-5]],.85);
  line(pillar,moss,[[.15,0,-1.62],[-.68,2,-.24],[.31,h*.72,-1.04],[.53,h,-3.23]],.19);
  for(let j=0;j<4;j++)ball(pillar,0x30584c,sin(j*2.7),h+j*.35,-2-j*.85,2.5,1.32,2.7);
  batch(pillar)
 }
 for(let j=0;j<88;j++){
  const a=j*2.4,r=4+3*sin(j*4);
  ball(fireflies,j%2?0xffbe5d:0x9efe9b,-49+cos(a)*r,1.55+sin(j*3.5)*1.3,sin(a)*r,.041,.046,.041,0)
 }
 batch(floor);batch(fireflies);fireflies.children[0].material=new T.MeshBasicMaterial({vertexColors:true});
 // Kottväktaren unfolds its protective scales after each charge.
 const guard=group(cave,-49,0,-2.8),head=group(guard),scales=[],hearts=[];
 const core=ball(head,bright(amber),0,1.1,.56,.57,.67,.54,2);
 const halo=loop(head,amber,0,1.07,1.09,.72);halo.rotation.x=0;
 const mask=group(head);ball(mask,0x523043,0,1.24,-.21,.87,1.11,.78,2);
 for(let i=0;i<3;i++)for(let j=0;j<7;j++){
  const a=j*PI*2/7+i*.42;
  if(cos(a)>.45)continue;
  const r=group(mask);r.rotation.y=a;
  ball(r,i%2?0xbb6042:0xc8814c,0,.63+i*.53,.75,.43,.53,.23,1).rotation.x=.45
 }
 for(let s of [-1,1]){
  const cover=group(head);scales.push(cover);
  for(let j=0;j<2;j++)ball(cover,j?0xeb9d44:0xbe6041,s*.31,.78+j*.55,1,.41,.49,.21).rotation.z=s*.16;
  ball(mask,0xffe6a3,s*.32,1.91,.54,.24);
  ball(mask,0x26263b,s*.32,1.9,.75,.124);
  ball(mask,0x804034,s*.56,.22,.38,.38,.25,.49);
  ball(mask,moss,s*.31,2.45,0,.19,.56,.25).rotation.z=-s*.69;
  hearts.push(ball(head,bright(amber),s*.25,2.86,0,.119,.196,.119,0));
  batch(cover)
 }
 batch(mask);
 const target=loop(cave,hot,0,.16,0,1.12);
 const trace=box(cave,bright(hot),0,.121,0,.13,.024,1);
 const shadow=shade(cave,-49,-2.8,1.17);
 // The root lantern follows the explorer outside the chamber too.
 const lamp=group(),frame=group(lamp);
 for(let s of [-1,1]){
  cyl(frame,wood,0,.23*s,0,.19,.22,.082,7);
  line(frame,0x89b864,[[0,.28,0],[s*.2,.04,.05],[0,-.23,0]],.027)
 }
 batch(frame);ball(lamp,bright(0xffcc53),0,0,0,.17,.26,.17);
 loop(lamp,amber,0,.38,0,.122).rotation.x=0;
 let time=0,phase='rest',timer=0,hits=0,from=new T.Vector3(),to=new T.Vector3();
 function phaseTo(next,duration=0){
  phase=next;timer=duration;
  trace.visible=target.visible=phase==='aim';
  halo.visible=core.visible=phase==='open';
  for(let i=0;i<scales.length;i++)scales[i].rotation.z=phase==='open'?(i?-.99:.99):0
 }
 function retreat(){
  guard.position.set(-49,0,-2.8);guard.rotation.y=0;
  shadow.position.set(-49,.027,-2.8);phaseTo('rest')
 }
 function reset(){
  state.rootLantern=state.rootLantern===true;
  state.rootFruits??=[false,false];
  hits=0;time=0;retreat();
  guard.visible=shadow.visible=!state.rootLantern;lamp.visible=state.rootLantern;
  cave.visible=pos.x<-32;
  for(let i=0;i<2;i++){hearts[i].visible=true;fruits[i].visible=!state.rootFruits[i]}
 }
 function valid(x,z){
  return rooms.some(([u,v,r])=>hypot(x-u,z-v)<r-.2)||
   (Math.abs(x+49)<1.28&&z>=5&&z<=10)||
   (Math.abs(z)<1.28&&Math.abs(x+49)<9)
 }
 function act(){
  if(distance(-20,0)<1.62){
   pos.set(-49,0,8);api.p.rotation.y=PI;cave.visible=true;
   tone(261,.44);tone(523,.37,.11);return true
  }
  if(distance(-49,10)<2.24){
   pos.set(-18.55,0,1.75);api.p.rotation.y=PI/2;cave.visible=false;retreat();
   tone(523,.36);tone(261,.44,.11);return true
  }
  return false
 }
 function pulse(){
  if(pos.x>-32)return false;
  for(let i=0;i<fruits.length;i++){
   const f=fruits[i],v=f.position;
   if(f.visible&&distance(v.x,v.z)<2.7){
    f.visible=false;state.rootFruits[i]=true;drop(v.x,v.z,2);save();tone(659);return true
   }
  }
  const g=guard.position;
  if(phase!=='open'||distance(g.x,g.z)>3.75||state.rootLantern)return false;
  hearts[hits++].visible=false;tone(659,.36);tone(880,.4,.12);
  if(hits>=2){
   state.rootLantern=lamp.visible=true;guard.visible=shadow.visible=false;
   drop(g.x,g.z,5);save();phaseTo('done');tone(1318,.6,.23)
  }else phaseTo('return',1.22);
  return true
 }
 function update(dt){
  time+=dt;
  for(const {gleam,rune} of portals){
   rune.position.y=1.27+.11*sin(time*2.6);rune.rotation.y=time*2;
   gleam.scale.x=1.035+.058*sin(time*2)
  }
  cave.visible=pos.x<-32;
  if(state.rootLantern){
   lamp.position.set(pos.x+sin(time*1.6)*.74,pos.y+2.88+.12*sin(time*2.4),pos.z-.74*cos(time*1.6));
   lamp.rotation.y=time*1.5
  }
  if(!cave.visible)return;
  fireflies.position.y=.12*sin(time*1.57);
  if(state.rootLantern)return;
  const g=guard.position;
  if(distance(-49,0)>6.4){if(phase!=='rest')retreat();return}
  timer-=dt;
  if(phase==='rest')phaseTo('wait',1.16);
  if(phase==='wait'){
   guard.rotation.y=Math.atan2(pos.x-g.x,pos.z-g.z);
   if(timer<=0){
    from.copy(g);to.set(pos.x,0,pos.z);
    const r=hypot(to.x+49,to.z);
    if(r>5.47){to.x=-49+(to.x+49)*5.47/r;to.z*=5.47/r}
    target.position.set(to.x,.16,to.z);
    trace.scale.z=from.distanceTo(to);trace.rotation.y=Math.atan2(to.x-from.x,to.z-from.z);
    trace.position.set((from.x+to.x)/2,.121,(from.z+to.z)/2);
    phaseTo('aim',1.27);tone(196,.35)
   }
  }else if(phase==='aim'){
   target.scale.setScalar(1+.12*sin(time*14));
   if(timer<=0){phaseTo('dash',.79);tone(146,.28)}
  }else if(phase==='dash'){
   g.lerpVectors(from,to,Math.min(1,1-timer/.79));
   if(distance(g.x,g.z)<1.12&&pos.y<.85&&hurt())return;
   if(timer<=0){phaseTo('open',3.65);tone(523,.38)}
  }else if(phase==='open'){
   guard.rotation.y=Math.atan2(pos.x-g.x,pos.z-g.z);
   halo.scale.setScalar(.78+.12*sin(time*7));
   if(timer<=0)phaseTo('return',1.22)
  }else if(phase==='return'){
   g.x+=(-49-g.x)*Math.min(1,dt*4);g.z+=(-2.8-g.z)*Math.min(1,dt*4);
   if(timer<=0)retreat()
  }
  shadow.position.set(g.x,.027,g.z);head.position.y=.086*sin(time*3.76);
  head.rotation.x=phase==='dash'?.27:0
 }
 reset();
 return {reset,valid,act,pulse,update}
}
