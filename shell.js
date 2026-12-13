// Snäckvävaren. Feathers remember the rescued birds, even before the stone moves.
function createShellQuest(){
 const x=-26.5,z=-22,stone=things.find(a=>a.homeX===x&&a.homeZ===z);
 const den=group(scene,x,0,z),crab=group(den),body=group(crab);
 const feathers=[],claws=[],pearls=[];
 const orange=0xe44f32,coral=0xff8051,ivory=0xfff2d5,mint=0x70ffe5;
 const path=(parent,points,width,color)=>mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length*2,width,6),color,0,0,0,1,1,1);
 for(let i=0;i<3;i++){
  const feather=group(den,.47*(i-1),1.25,0);
  cyl(feather,ivory,0,0,0,.013,.024,.72,5);
  for(let j=0;j<5;j++)for(let s of [-1,1]){
   const w=.76-.18*Math.abs(2-j);
   ball(feather,ivory,s*.09*w,-.08+j*.09,0,w*.093,.125,.043,0).rotation.z=-s*.58
  }
  batch(feather);feather.rotation.z=(1-i)*.54;feathers.push(feather)
 }
 const shadeDisc=shade(den,0,0,1.04);
 ball(body,orange,0,.47,.29,.76,.38,.57,2);
 ball(body,ivory,0,.42,.49,.59,.22,.41);
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   const k=i*.34-.46;
   path(body,[new T.Vector3(s*.36,.36,k),new T.Vector3(s*.79,.42,k),new T.Vector3(s*1.03,.06,k+.08)],.085,coral)
  }
  cyl(body,coral,s*.35,.87,.61,.082,.108,.56);
  ball(body,ivory,s*.35,1.13,.64,.192);
  ball(body,ink,s*.35,1.14,.794,.108);
  ball(body,0xffffff,s*.35-.03,1.18,.88,.036);
  let arm=group(crab,s*.58,.56,.52);
  ball(arm,orange,s*.24,0,.23,.27,.25,.27);
  for(let j of [-1,1]){
   const finger=ball(arm,coral,s*.23,j*.116,.423,.172,.12,.25);
   finger.rotation.x=-j*.42
  }
  batch(arm);claws.push(arm)
 }
 batch(body);
 const shell=group(crab,0,1.14,-.27);
 const nacre=new T.MeshStandardMaterial({color:0x687ada,metalness:.27,roughness:.27,emissive:0x412280,emissiveIntensity:.3});
 ball(shell,nacre,0,0,0,.94,.96,.78,3);
 const spiral=[];
 for(let j=0;j<=54;j++){
  const angle=j*.244,r=.06+j*.0152;
  spiral.push(new T.Vector3(r*cos(angle),r*sin(angle),.78*Math.sqrt(1-r*r)))
 }
 path(shell,spiral,.052,luminous(0xffcd86));
 for(let s of [-1,1]){
  ball(shell,gold,s*.44,.86,.06,.24);
  pearls.push(ball(shell,luminous(mint),s*.44,.91,.162,.183,.183,.183,2))
 }
 const bubble=group(),glass=new T.MeshBasicMaterial({color:0x9bfeff,transparent:true,opacity:.32,depthWrite:false});
 ball(bubble,glass,0,0,0,.52,.52,.52,2);
 const core=ball(bubble,luminous(mint),0,0,0,.258,.258,.258,2);
 const edge=mesh(bubble,new T.TorusGeometry(.5,.025,6,36),luminous(0xbffff6),0,0,0,1,1,1);
 ball(bubble,0xffffff,-.19,.28,.31,.095);
 const origin=new T.Vector3(x,1.36,z),from=new T.Vector3(),to=new T.Vector3();
 let active=false,hits=0,time=0,flight=0,delay=1.18,returning=false,rise=0;
 function dismiss(){
  bubble.visible=false;returning=false;flight=0;delay=1.18
 }
 function reset(){
  state.shellAwake=false;hits=0;time=rise=0;active=false;
  crab.visible=shadeDisc.visible=false;
  for(let feather of feathers)feather.visible=true;
  for(let pearl of pearls)pearl.visible=true;
  dismiss()
 }
 function cast(){
  from.copy(origin);to.set(pos.x,1.1,pos.z);
  bubble.position.copy(from);bubble.visible=true;flight=0;returning=false;
  core.material.color.setHex(mint);core.material.emissive.setHex(mint);
  edge.material.color.setHex(0xbffff6);tone(494,.2);tone(658,.3,.1)
 }
 function onIsland(){return dist(-23,-24)<7.95}
 function pulse(){
  if(!active||returning||!bubble.visible||!onIsland()||dist(bubble.position.x,bubble.position.z)>pulseRadius())return false;
  returning=true;flight=0;from.copy(bubble.position);to.copy(origin);
  core.material.color.setHex(gold);core.material.emissive.setHex(gold);
  edge.material.color.setHex(gold);tone(880,.3);return true
 }
 function update(dt){
  time+=dt;
  const free=state.lit[3]||cages.every(a=>!a.c.visible);
  if(!state.shellAwake&&!state.tideHeart&&free&&stone&&
    (held===stone||stone.x!==x||stone.z!==z||state.opened.includes(stone.id))){
   state.shellAwake=true;save();spark(x,z,mint);tone(392,.5);tone(587,.55,.18)
  }
  active=!!state.shellAwake&&!state.tideHeart;
  if(state.tideHeart)hits=2;
  if(stone&&held!==stone&&stone.x===x&&stone.z===z)stone.o.visible=!(active||state.tideHeart);
  feathers.forEach((f,i)=>{
   f.visible=!active&&!state.tideHeart;
   const lit=free||!cages[i].c.visible;
   f.position.y=1.29+.09*sin(time*2.7+i)+.12*(i===1);
   f.rotation.y=time*1.1;
   f.children[0].material.emissive.setHex(lit?0x48fff0:0);
   f.children[0].material.color.setHex(lit?0xffffff:0xc2cbdf)
  });
  crab.visible=shadeDisc.visible=active;
  if(!active||!onIsland()){dismiss();return}
  rise=Math.min(1,rise+dt*1.8);
  crab.scale.setScalar(.04+.96*rise);
  crab.rotation.y=Math.atan2(pos.x-x,pos.z-z);
  crab.position.y=.065+.05*sin(time*3.1);
  shell.rotation.z=.12*sin(time*2.1);
  nacre.color.setHSL(.65+.09*sin(time*1.6),.66,.61);
  claws.forEach((arm,i)=>arm.rotation.x=.45*sin(time*4.7+PI*i));
  if(!bubble.visible){delay-=dt;if(delay<=0)cast();return}
  flight=Math.min(1,flight+dt/(returning?.55:2.44));
  bubble.position.lerpVectors(from,to,flight);
  bubble.position.y+=(returning?1.27:1.55)*sin(PI*flight);
  bubble.quaternion.copy(camera.quaternion);
  bubble.scale.setScalar(.92+.08*sin(time*8));
  if(flight<1)return;
  if(returning){
   spark(x,z,mint,1.66);tone(784,.4);tone(1047,.4,.12);
   pearls[hits++].visible=false;
   if(hits===2){
    active=crab.visible=shadeDisc.visible=false;
    awardTideHeart()
   }
  }else{
   spark(to.x,to.z,0xa0eaff,1.1);tone(297,.12);tone(218,.18,.06)
  }
  dismiss();delay=.74
 }
 dismiss();update(0);
 return {update,pulse,reset,get active(){return active},get hits(){return hits},get bubble(){return bubble}}
}
