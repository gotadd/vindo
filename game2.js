const {p,animateHero}=hero(),pos=p.position,shadow=shade(scene,0,0,.51),key='vindo.level1.v1',touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
let state;try{state=JSON.parse(localStorage.getItem(key))}catch{}
// Keep the original key so previous adventures can continue on the larger map.
if(!state||!Array.isArray(state.lit))state={};
state.lit=Array.from({length:8},(_,i)=>state.lit?.[i]===true);
state.won=state.won===true&&state.lit.every(Boolean);
if(!Number.isSafeInteger(state.coins)||state.coins<0)state.coins=0;
if(!Array.isArray(state.opened))state.opened=[];
state.tideHeart=state.tideHeart===true;
state.starFound=state.starFound===true;
state.foamShell=state.foamShell===true;
if(!state.starFound||![0,1,2,3].includes(state.starCharges))state.starCharges=0;
state.shellAwake=!state.tideHeart&&state.shellAwake===true;
function maxHP(){return 5}
const partial=state.puzzles||{};
function save(){
 state.pendingLoot=loot.map(({b,n})=>[b.position.x,b.position.z,n]);
 state.defeated=foes.flatMap((m,i)=>m.h?[]:[i]);
 state.puzzles={
  birds:cages.map(({c})=>!c.visible),
  turns:dials.map(d=>d.turn),
  rings:arches.map(a=>a.done),
  stars:tiles.map(a=>a.on)
 };
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
let play=false,hp=maxHP(),yaw=0,pitch=.35,vy=0,t=0,last=0,attack=0,inv=0,held=null,seq=0,until=0,muted=false,audio,near,zone=0,walking=false;
const keys={},things=[],foes=[],bits=[],loot=[],dist=(x,z)=>hypot(pos.x-x,pos.z-z),count=()=>state.lit.filter(Boolean).length;
function tone(f,d=.15,delay=0){
 if(!audio||muted)return;let a=audio.createOscillator(),g=audio.createGain(),s=audio.currentTime+delay;a.type='sine';a.frequency.value=f;g.gain.setValueAtTime(.085,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);a.connect(g).connect(audio.destination);a.start(s);a.stop(s+d)
}
function spark(x,z,c,y=1){for(let i=0;i<12;i++){let b=ball(scene,c,x,y,z,.105,.15,.105,0);bits.push({b,x:Math.random()*7-3.5,z:Math.random()*7-3.5,v:Math.random()*5+1,life:.67})}}
function drop(x,z,n=1){let b=ball(scene,gold,x,.6,z,.235,.355,.235,0);loot.push({b,n})}
// The two relics follow the player and are restored from the existing markers.
const sunSeed=group(),windPearl=group(),rays=group(sunSeed);
const seedGlow=new T.MeshBasicMaterial({color:0xffda49,transparent:true,opacity:.36,depthWrite:false,blending:T.AdditiveBlending});
ball(sunSeed,luminous(0xffcb32),0,0,0,.139,.161,.139);
ball(sunSeed,seedGlow,0,0,0,.32,.32,.32);
for(let i=0;i<8;i++){
 const a=i*PI/4;
 ball(rays,i%2?0xffab2e:0xffec80,.242*cos(a),.242*sin(a),0,.05,.083,.05,0).rotation.z=a-PI/2
}
batch(rays);
ball(windPearl,luminous(0x22edff),0,0,0,.135);
const breeze=ring(windPearl,0,0,0,.93,luminous(0xbcffff));breeze.scale.set(.29,.18,.18);
const eddy=ring(windPearl,0,0,0,.93,luminous(0x71d9ff));eddy.scale.set(.245,.24,.14);
function moveRelics(){
 if(sunSeed.visible){
  placeRelic(sunSeed,pos,yaw,-1,t);
  sunSeed.rotation.set(.13*sin(3*t),yaw,.08*sin(t*2));
  rays.rotation.z=t*1.6;
  rays.scale.setScalar(1+.09*sin(t*4)+(pos.y>0?.23:0));
  seedGlow.opacity=.38+.12*sin(t*4)+(pos.y>0?.2:0)
 }
 if(windPearl.visible){
  placeRelic(windPearl,pos,yaw,1,t);
  windPearl.rotation.y=yaw;
  breeze.rotation.set(.44*cos(t*2.7),.52*sin(t*2.7),t*2.7);
  eddy.rotation.set(1.09,.45*cos(t*2.7),-t*1.6);
  windPearl.scale.setScalar(1+attack*.66)
 }
}
// A tiny companion with a sprite halo avoids a moving light on mobile GPUs.
function makeTideLantern(){
 const lantern=group(scene),frame=group(lantern);
 for(const side of [-1,1]){
  cyl(frame,gold,0,side*.195,0,.173,.173,.045,8);
  cyl(frame,ink,0,side*.23,0,side>0?.075:.16,side>0?.16:.075,.07,8);
 }
 for(let i=0;i<4;i++)cyl(frame,gold,.152*cos(i*PI/2),0,.152*sin(i*PI/2),.016,.016,.38,5);
 mesh(frame,new T.TorusGeometry(.072,.014,5,12),gold,0,.324,0,1,1,1);
 // A slender cap and bead anchor the glass body.
 ball(frame,gold,0,-.283,0,.042,.062,.042);
 batch(frame);
 const glass=new T.MeshBasicMaterial({color:0x42ffea});
 ball(lantern,glass,0,0,0,.167,.207,.167);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 const pen=canvas.getContext('2d'),glow=pen.createRadialGradient(32,32,1,32,32,32);
 glow.addColorStop(0,'#e5ffff');glow.addColorStop(.33,'#20ffdc91');glow.addColorStop(1,'#08d1ff00');
 pen.fillStyle=glow;pen.fillRect(0,0,64,64);
 const halo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
 lantern.add(halo);
 lantern.visible=false;
 return {lantern,halo}
}
const {lantern,halo}=makeTideLantern();
let lanternFlare=0;
function followLantern(dt){
 if(!lantern.visible)return;
 lanternFlare=Math.max(0,lanternFlare-dt);
 const flash=lanternFlare/1.5,side=.98+.095*sin(t*1.7),back=.12+.08*cos(t*1.9);
 lantern.position.set(pos.x+side*cos(yaw)+back*sin(yaw),pos.y+(windPearl.visible?2.63:1.62)+.12*sin(t*3.1)+flash*.74,pos.z-side*sin(yaw)+back*cos(yaw));
 lantern.rotation.set(.11*sin(t*1.8),yaw+.5*sin(t*1.47)+flash*PI*2,.15*cos(t*2.7));
 lantern.scale.setScalar(1+flash*.59);halo.scale.setScalar(1.13+.16*sin(t*4.3)+flash*.95);
 halo.material.opacity=.77+.13*sin(t*3.1)+flash*.1
}
function awardTideHeart(){
 if(state.tideHeart)return;
 state.tideHeart=true;state.shellAwake=false;hp=Math.min(maxHP(),hp+1);
 lanternFlare=1.5;refresh();followLantern(0);save();
 const {x,y,z}=lantern.position;
 spark(x,z,0x24ffdf,y);spark(pos.x,pos.z,0xffdb79,pos.y+1.3);
 [523,659,784,1047,1319].forEach((f,i)=>tone(f,.83,.115*i))
}
function pulseRadius(){return state.lit[5]?4.7:3.5}
function refresh(){
 lantern.visible=state.tideHeart;sunSeed.visible=state.lit[4];windPearl.visible=state.lit[5];
 gems.forEach((g,i)=>{g.material.color.setHex(state.lit[i]?0x5dfff1:0x525675);g.material.emissive.setHex(state.lit[i]?0x18a899:0)});
 plate.material.color.setHex(state.lit[2]?teal:ink);
 bells.forEach((b,i)=>b.material.color.setHex([2,1,3][i]<=seq||state.lit[0]?teal:ink));
 beacon.material.color.setHex(state.won?0xfff991:0x386788);beam.visible=state.won;
 $('bag').textContent='◆ '+state.coins;$('hp').textContent='♥'.repeat(hp)+'♡'.repeat(maxHP()-hp)
}
function light(i){if(state.lit[i])return;state.lit[i]=true;let v=gems[i].position;spark(v.x,v.z,teal);[440,554,659,880].forEach((f,j)=>tone(f,.52,j*.11));refresh();save()}
function prop(x,z,rock=false){
 let id=things.length,o=group(scene,x,0,z);things.push({o,x,z,rock,id,homeX:x,homeZ:z});
 if(rock){ball(o,0x537186,0,.4,0,.71,.55,.57);ball(o,0x92acaa,-.07,.59,0,.57,.37,.5);ball(o,gold,0,.96,0,.14,.12,.14,0)}
 else{cyl(o,0xca593d,0,.34,0,.524,.338,.68);cyl(o,0xf17c42,0,.79,0,.31,.53,.26);cyl(o,cream,0,.62,0,.535,.52,.11);cyl(o,teal,0,.44,0,.488,.467,.071);cyl(o,cream,0,.97,0,.379,.379,.126);cyl(o,wood,0,1.04,0,.277,.277,.025)}
 batch(o);o.visible=rock||!state.opened.includes(id)
}
prop(-3,0,true);prop(-2,-3,true);prop(4,3);prop(-4,3);prop(2,-4);prop(-23,3,true);prop(-27,2);prop(-20,-2);prop(27,1);prop(20,3,true);prop(-3,-23);prop(3,-23,true);prop(4,-26)
function mob(x,z,c){
 let o=group(scene,x,0,z);ball(o,c,0,.68,0,.83,.76,.76,2);
 for(let i of [-1,1]){ball(o,c,i*.52,1.22,0,.23,.47,.23).rotation.z=-i*.47;ball(o,cream,i*.29,.83,.635,.172,.208,.12);ball(o,ink,i*.29,.84,.729,.086,.117,.05);ball(o,0xff80ae,i*.53,.59,.56,.11,.057,.058)}
 ball(o,ink,0,.58,.763,.11,.05,.024);batch(o);foes.push({o,x,z,h:3,s:shade(scene,x,z,.88),cool:0})
}
{mob(21,1,0x922be7);mob(25,-2,0xf05589);mob(25,3,0x685beb)}
// The five outer islands
const cages=[],dials=[],arches=[],tiles=[];
function luminous(color){return new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.42})}
function ring(parent,x,y,z,r,c){return mesh(parent,new T.TorusGeometry(r,.085,7,32),c,x,y,z,1,1,1)}
for(let i=0;i<3;i++){
 let x=-26+i*3,z=-24+(i%2?2:-1),c=group(scene,x,0,z),bird=group(scene,x,.58,z);
 for(let j=0;j<8;j++)cyl(c,ink,.78*cos(j*PI/4),.84,.78*sin(j*PI/4),.047,.047,1.68);
 cyl(c,red,0,1.86,0,.16,.99,.54);cyl(c,gold,0,.12,0,.89,.89,.2);ball(c,gold,0,2.2,0,.15);batch(c);
 ball(bird,cream,0,0,0,.46,.39,.45);ball(bird,cream,0,.31,.16,.32);
 for(let j of [-1,1]){ball(bird,ink,j*.134,.36,.44,.049);ball(bird,0x68bbdf,j*.39,.04,0,.14,.21,.35)}
 ball(bird,gold,0,.24,.49,.11,.08,.19);batch(bird);c.visible=bird.visible=!state.lit[3]&&partial.birds?.[i]!==true;cages.push({c,bird});
 let a=i*PI*2/3,x1=23+sin(a)*3.55,z1=-24+cos(a)*3.55,b=group(scene,x1,0,z1);
 cyl(b,ink,0,.34,0,.95,1,.68);cyl(b,gold,0,.67,0,.94,.94,.08);
 let arrow=group(b,0,.78,0);box(arrow,cream,0,0,.17,.22,.11,.94);
 for(let j of [-1,1])box(arrow,cream,j*.21,0,-.36,.18,.12,.65).rotation.y=j*.79;
 batch(arrow);let lamp=ball(b,luminous(gold),0,1.02,0,.14);dials.push({b,arrow,lamp,a,turn:state.lit[4]?0:[0,1,2,3].includes(partial.turns?.[i])?partial.turns[i]:i+1});
 let done=state.lit[5]||partial.rings?.[i]===true;
 let hoop=ring(scene,-23,2.46,21+3*i,1.07,luminous(done?teal:gold));arches.push({hoop,done});
 for(let j of [-1,1]){cyl(scene,ink,-23+j*1.05,.99,21+3*i,.075,.15,2);ball(scene,gold,-23+j*1.05,2,21+3*i,.15)}
}
for(let i=0;i<5;i++){
 let a=i*PI*.4,x=23+sin(a)*3.6,z=24+cos(a)*3.6;
 cyl(scene,ink,x,.055,z,1.05,1.1,.11,10);
 let tile=cyl(scene,luminous(0x765086),x,.123,z,.86,.86,.04,10);
 tiles.push({tile,on:state.lit[7]||(typeof partial.stars?.[i]==='boolean'?partial.stars[i]:i===0),last:false});
 let star=group(scene,x,.17,z);for(let j=0;j<3;j++)box(star,cream,0,0,0,1,.04,.095).rotation.y=j*PI/3;batch(star)
}
function paint(){
 for(let d of dials){d.arrow.rotation.y=d.a+d.turn*PI/2;d.lamp.material.color.setHex(d.turn?gold:teal);d.lamp.material.emissive.copy(d.lamp.material.color)}
 for(let a of tiles){a.tile.material.color.setHex(a.on?0x00d6cf:0x643572);a.tile.material.emissive.copy(a.tile.material.color)}
}
paint();
// Each interaction writes once, including the marker if this was the last step.
function checkpoint(i,complete){
 if(complete)light(i);
 else save()
}
function rescue(){
 for(let {c,bird} of cages)if(c.visible&&dist(c.position.x,c.position.z)<pulseRadius()-.15){
  c.visible=false;spark(c.position.x,c.position.z,cream);tone(1200);drop(c.position.x,c.position.z,2);
  checkpoint(3,cages.every(a=>!a.c.visible))
 }
}
function explore(dt){
 for(let {c,bird} of cages)if(bird.visible){if(c.visible)bird.position.y=.57+.08*sin(t*5);else{bird.position.y+=dt*3;bird.position.x+=dt*1.5;if(bird.position.y>10)bird.visible=false}}
 for(let a of arches)if(!a.done&&pos.y>.57&&dist(a.hoop.position.x,a.hoop.position.z)<1.02){
  a.done=true;a.hoop.material.color.setHex(teal);a.hoop.material.emissive.setHex(teal);tone(790);spark(pos.x,pos.z,teal,2);
  checkpoint(5,arches.every(a=>a.done))
 }
 if(!state.lit[7])tiles.forEach((a,i)=>{
  let on=pos.y<.2&&dist(a.tile.position.x,a.tile.position.z)<1;
  if(on&&!a.last){for(let j of [i,(i+1)%5,(i+4)%5])tiles[j].on=!tiles[j].on;
   paint();tone(320+80*i);checkpoint(7,tiles.every(b=>b.on))}
  a.last=on
 })
}
for(let [x,z] of islands.slice(4)){prop(x-3.5,z+2,true);if(x===-23&&z===24)prop(-18,23);else prop(x+3.7,z+2.6);prop(x-3.7,z-2.6)}
{
 mob(0,25,0xf55029);let king=foes.at(-1);king.king=true;king.h=8;king.o.scale.setScalar(1.85);
 cyl(king.o,gold,0,1.5,0,.48,.39,.3);
 for(let j=0;j<6;j++)cyl(king.o,gold,.4*sin(j*PI/3),1.78,.4*cos(j*PI/3),.005,.15,.39,5)
}

// Keep hidden enemies available so a retry needs neither a reload nor new assets.
if(!Array.isArray(state.defeated))state.defeated=[];
for(const [i,m] of foes.entries())if(state.lit[m.king?6:1]||state.defeated.includes(i)){
 m.h=0;m.o.visible=m.s.visible=false
}
const crests=createCrests();
for(const m of foes)if(!m.king)m.setCrest=crests.attach(m.o,'shell',3,m.h,1.43);
for(const [x,z,n] of readLoot(state))drop(x,z,n);
let wave=new T.Mesh(new T.RingGeometry(.84,1,48),new T.MeshBasicMaterial({color:0x93ffff,transparent:true,side:T.DoubleSide}));wave.rotation.x=-PI/2;scene.add(wave);
// Bubbelbus is a friendly encounter, outside the saved enemy index.
const foam=createFoam();
function createFoam(){
 const crab=group(scene,.9,0,1.4),body=group(crab),claws=[],coral=0xff627c;
 crab.name='Bubbelbus';
 const shadeCrab=shade(scene,.9,1.4,.61);
 ball(body,coral,0,.33,0,.57,.32,.41);
 ball(body,0xffccb3,0,.25,.19,.44,.19,.26);
 for(const side of [-1,1]){
  for(let i=0;i<3;i++)ball(body,coral,side*.47,.15,.25*(i-1),.29,.085,.1).rotation.z=-side*.43;
  ball(body,cream,side*.21,.55,.25,.155,.19,.13);
  ball(body,ink,side*.21,.56,.36,.076,.111,.066);
  ball(body,cream,side*.19,.61,.41,.026);
  const claw=group(crab,side*.59,.47,.12);
  ball(claw,coral,0,.1,0,.19,.2,.17);
  for(const s of [-1,1])ball(claw,0xff8693,s*.115,.24,0,.084,.162,.126).rotation.z=s*.28;
  batch(claw);claws.push(claw)
 }
 batch(body);
 // A translucent film is brightest at grazing angles, so the shell stays legible.
 const film=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{clock:{value:0}},
  vertexShader:`varying vec3 N,V;
   void main(){vec4 v=modelViewMatrix*vec4(position,1.);V=-v.xyz;
   N=normalMatrix*normal;gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying vec3 N,V;uniform float clock;
   void main(){vec3 n=normalize(N);float edge=pow(1.-clamp(dot(n,normalize(V)),0.,1.),1.4);
   vec3 tint=.71+.29*cos(vec3(0.,2.1,4.2)+n.y*6.+n.x*2.+clock);
   gl_FragColor=vec4(tint,.12+.85*edge);}`
 });
 const globe=new T.SphereGeometry(1,28,18),glint=new T.MeshBasicMaterial({color:0xffffff});
 function bubble(parent,y,r){
  const g=group(parent,0,y,0);g.scale.setScalar(r);
  mesh(g,globe,film,0,0,0,1,1,1);
  ball(g,glint,-.44,.63,.64,.18,.079,.049).rotation.z=.54;
  ball(g,glint,-.63,.43,.65,.065);
  return g
 }
 const orb=bubble(crab,1.55,.86),trap=bubble(scene,0,1.36),shell=group(orb);
 for(let i=-3;i<=3;i++){
  const a=i*.34;
  ball(shell,i%2?0x227dec:0x50caff,.29*sin(a),.29*cos(a)-.24,0,.13,.36,.145).rotation.z=-a
 }
 ball(shell,cream,0,-.25,.13,.116);batch(shell);
 const button=$('foam'),note=$('foamNote'),help=$('foamHelp');
 note.textContent=help.textContent='Skumsnäckan · R eller ◎';
 for(const panel of [help,note]){
  const title=document.createElement('strong');title.textContent=panel.textContent;
  panel.replaceChildren(title,document.createElement('br'),'Blir du jagad? Bubblan lyfter närmaste puff inom 8 m i 3 s så du kan fly. Laddas om på 6 s.')
 }
 let target=null,lift=0,cool=0,notice=0;
 function release(){
  if(target)target.o.position.y=0;
  trap.visible=false;target=null;lift=0
 }
 function paint(){
  button.hidden=help.hidden=!state.foamShell;
  note.hidden=!notice||!$('magicNote').hidden;
  button.classList.toggle('charging',cool>0);button.disabled=cool>0;
  const text=cool?Math.ceil(cool)+' s':'◎';
  if(button.textContent!==text)button.textContent=text
 }
 function reset(){
  release();cool=notice=0;crab.visible=shadeCrab.visible=!state.foamShell;paint()
 }
 function pop(){
  const v=crab.position;
  if(state.foamShell||dist(v.x,v.z)>pulseRadius())return;
  state.foamShell=true;crab.visible=shadeCrab.visible=false;notice=7;
  spark(v.x,v.z,0x68eaff,v.y+1.55);tone(735,.22);tone(1100,.29,.12);paint();save()
 }
 function cast(){
  if(!play||!state.foamShell||cool>0)return;
  let reach=8;
  for(const m of foes)if(m.h&&!m.king){
   const v=m.o.position,d=dist(v.x,v.z);
   if(d<=reach){reach=d;target=m}
  }
  if(!target)return;
  lift=3;cool=6;trap.visible=true;tone(550,.42);tone(825,.28,.15);update(0)
 }
 function update(dt){
  film.uniforms.clock.value=t*2;
  if(crab.visible){
   const a=sin(t*1.6);
   crab.position.set(.9+.42*a,.24*Math.abs(sin(t*4.8)),1.4+.22*a*a);
   shadeCrab.position.set(crab.position.x,.024,crab.position.z);
   shell.rotation.y=t*2;orb.position.y=1.55+.08*sin(t*4);
   claws.forEach((c,i)=>c.rotation.z=(i?1:-1)*(.37+.25*sin(t*5+i)))
  }
  if(target){
   lift-=dt;
   if(!target.h||lift<1e-8)release();
   else{
    const v=target.o.position;
    v.y=Math.min(1,lift*4,(3-lift)*4)*(1.55+.14*sin(t*5));
    trap.position.set(v.x,v.y+.8,v.z);target.o.scale.y=1
   }
  }
  cool=cool-dt<1e-8?0:cool-dt;
  if($('magicNote').hidden)notice=Math.max(0,notice-dt);
  paint()
 }
 button.onpointerdown=e=>{if(e.button===0)cast()};
 button.onclick=e=>{if(e.detail===0)cast()};
 reset();return {reset,pop,cast,update,get target(){return target}}
}
const strandStar=createStrandStar();
function createStrandStar(){
 const o=group(scene,23,.57,-29.6),body=group(o),arms=[],shine=luminous(0x66fff1);
 const shadow=shade(scene,23,-29.6,.7),core=ball(body,shine,0,.24,0,.28);
 const crown=ring(body,0,.19,0,.29,luminous(gold));crown.rotation.x=PI/2;
 ball(body,0xf25969,0,0,0,.47,.29,.47);
 for(let i=0;i<5;i++){
  const arm=group(body);arm.rotation.y=i*2*PI/5;
  ball(arm,0xff7965,0,0,.48,.235,.18,.47);
  ball(arm,0xffb345,0,0,.83,.116,.11,.25);
  for(let j=0;j<3;j++)ball(arm,cream,0,.176-j*.022,.43+j*.17,.061-j*.01);
  batch(arm);arms.push(arm)
 }
 for(const side of [-1,1]){
  ball(o,ink,side*.13,.045,.41,.068,.084,.057);
  ball(o,cream,side*.13+.018,.079,.456,.024)
 }
 const swirl=group(),charges=group();
 for(let i=0;i<15;i++)ball(swirl,shine,0,0,0,.095,.105,.18,0);
 for(let i=0;i<3;i++)ball(charges,shine,0,0,0,.09,.13,.09,0);
 let angle,dir,open,flare;
 function reset(){
  angle=open=flare=0;dir=1;o.position.set(23,.57,-29.6);
  shadow.position.set(23,.025,-29.6);shadow.visible=o.visible=!state.starFound;
  core.visible=swirl.visible=charges.visible=false
 }
 function hit(){
  const {x,z}=o.position;
  if(state.starFound||dist(x,z)>=pulseRadius())return;
  if(!open){
   open=1.8;core.visible=true;spark(x,z,teal);tone(730,.25);tone(980,.22,.11);return
  }
  state.starFound=true;state.starCharges=3;o.visible=shadow.visible=false;
  for(let i=-1;i<=1;i++)drop(x+i*.55,z+.38*Math.abs(i),1);
  flare=1.25;swirl.position.set(x,.35,z);swirl.visible=true;
  [660,880,1100].forEach((f,i)=>tone(f,.38,.09*i));save()
 }
 function update(dt){
  if(o.visible){
   open=Math.max(0,open-dt);
   const v=o.position;
   if(!open&&dist(v.x,v.z)<5.5){
    if(Math.abs(pos.x-v.x)>.55)dir=pos.x<v.x?1:-1;
    angle=Math.max(-.15,Math.min(.4,angle+dir*dt*.32))
   }
   const radius=5.6+Math.min(1,Math.abs(angle)*6)*1.12;
   v.set(23+radius*sin(angle),.57+.075*sin(t*4),-24-radius*cos(angle));
   shadow.position.set(v.x,.025,v.z);
   body.rotation.x=.39;body.rotation.y=t*.66;
   arms.forEach((a,i)=>a.rotation.x=open?.47:.19*sin(4*t+i*1.26));
   core.visible=open>0;core.scale.setScalar(.2+.12*open+.036*sin(t*13));
   crown.scale.setScalar(open?1.32:1)
  }
  if(flare>0){
   flare=Math.max(0,flare-dt);swirl.visible=flare>0;
   swirl.children.forEach((b,i)=>{
    const a=flare*7+i*.42,r=flare*(.45+i*.08);
    b.position.set(r*cos(a),1.7*(1.25-flare)+i*.049,r*sin(a));b.rotation.y=-a;b.scale.setScalar(.13*flare)
   })
  }
  charges.visible=state.starCharges>0;
  if(charges.visible){
   charges.position.copy(pos);
   charges.children.forEach((b,i)=>{
    b.visible=i<state.starCharges;
    const a=t*3+i*2*PI/state.starCharges;
    b.position.set(.82*cos(a),.58+.14*sin(a*2),.82*sin(a))
   })
  }
 }
 reset();return {o,core,hit,reset,update}
}
const tideSeal=createTideSeal();
function createTideSeal(){
 const x=-21,z=29,o=group(scene,x,0,z),body=group(o),tail=group(o,0,.32,-.64);
 o.name='Tidvattensälen';shade(o,0,0,.83);
 ball(body,0x11acb3,0,.46,0,.6,.51,.91);
 ball(body,0x9bfff1,0,.44,.49,.5,.44,.51);
 ball(body,0x1acbc4,0,.97,.45,.57,.53,.58);
 ball(body,cream,0,.91,.89,.34,.21,.23);
 ball(body,ink,0,.99,1.1,.089,.056,.055);
 for(const side of [-1,1]){
  ball(body,ink,side*.235,1.13,.955,.078,.099,.063);
  ball(body,cream,side*.25,1.16,1.004,.028);
  ball(body,0xff9990,side*.369,.97,.866,.1,.049,.048);
  ball(body,0x14adae,side*.56,.27,.25,.19,.16,.51).rotation.y=side*.58;
  ball(tail,0x08bfbf,side*.185,0,-.39,.23,.118,.49).rotation.y=-side*.47
 }
 batch(body);batch(tail);
 const crown=group(o,0,1.41,.4),shell=luminous(0xffaf54),pearls=[];
 crown.name='Snäckkrona';
 cyl(crown,gold,0,0,0,.355,.32,.115);
 for(let i=-3;i<=3;i++){
  const a=i*.38;
  ball(crown,shell,.21*sin(a),.21*cos(a),.16,.104,.255,.09).rotation.z=-a
 }
 for(const s of [-1,1])pearls.push(ball(crown,luminous(0xfffab9),s*.23,.08,.28,.086));
 const surf=group(o,0,.14,0),froth=group(surf);
 ring(surf,0,0,0,1,luminous(0xb1ffff)).rotation.x=-PI/2;
 for(let i=0;i<24;i++)ball(froth,cream,sin(i*PI/12),0,cos(i*PI/12),.09,.054,.09,0);
 batch(froth);
 const echo=new T.Mesh(new T.RingGeometry(.9,1,48),new T.MeshBasicMaterial({color:0xffdd60,transparent:true,side:T.DoubleSide}));
 echo.rotation.x=-PI/2;scene.add(echo);
 const note=$('echoNote'),help=$('echoHelp');
 for(const panel of [note,help]){
  const title=document.createElement('strong');title.textContent='Ekomusslan · F eller ◉';
  panel.replaceChildren(title,' · Pulsen träffar automatiskt vanliga puffar igen efter 0,3 s.')
 }
 let hits,wait,radius,open,notice,delay,age,reach;
 const marked=[];
 function reset(){
  state.echoShell=state.echoShell===true;
  o.visible=help.hidden=!state.echoShell;surf.visible=echo.visible=false;note.hidden=true;
  hits=radius=open=notice=delay=0;age=1;wait=1.1;marked.length=0;
  pearls.forEach(b=>b.visible=true)
 }
 function pulse(){
  if(!open||dist(x,z)>pulseRadius())return;
  open=radius=0;surf.visible=false;wait=1.1;
  pearls[hits++].visible=false;spark(x,z,gold,1.65);tone(880,.3);
  if(hits===2){
   state.echoShell=true;o.visible=help.hidden=false;
   for(let i=-1;i<=1;i++)drop(x+i*.58,z+.42*Math.abs(i),1);
   notice=7;note.hidden=!$('magicNote').hidden||!$('foamNote').hidden;
   tone(1109,.36,.15);tone(1320,.44,.3);save()
  }
 }
 function schedule(r){
  if(!state.echoShell)return;
  marked.length=0;
  for(const m of foes)if(!m.king&&m.h&&dist(m.o.position.x,m.o.position.z)<r)marked.push(m);
  if(marked.length){delay=.3;reach=r;echo.position.copy(pos);echo.position.y+=.69}
 }
 function update(dt){
  if(delay>0&&(delay-=dt)<1e-8){
   delay=age=0;echo.visible=true;tone(1175,.34);tone(1568,.22,.07);
   for(const m of marked)if(m.h)hitFoe(m,1);
   marked.length=0
  }
  if(echo.visible){
   age+=dt;echo.visible=age<.31;echo.scale.setScalar(.32+(reach-.32)*age/.31);echo.material.opacity=Math.max(0,1-age/.31)
  }
  if(state.echoShell){
   const busy=!$('magicNote').hidden||!$('foamNote').hidden;
   if(!busy)notice=Math.max(0,notice-dt);
   note.hidden=busy||!notice;return
  }
  const d=dist(x,z);
  if(d<5)o.rotation.y=Math.atan2(pos.x-x,pos.z-z);
  body.position.y=.044*sin(t*3);
  if(open>0)open=Math.max(0,open-dt);
  else if(d>2){radius=0;wait=1.1;surf.visible=false}
  else if(wait>0){
   wait-=dt;
   if(wait<=0){radius=.25;surf.visible=true;tone(363,.22)}
  }else{
   radius+=dt*1.72;
   if(Math.abs(d-radius)<.45&&pos.y>.32){
    open=2.5;surf.visible=false;wait=1.1;tone(988,.39)
   }else if(radius>=2){surf.visible=false;radius=0;wait=1.1}
  }
  surf.scale.setScalar(Math.min(2,radius));
  tail.rotation.x=surf.visible?-.23:d<2&&!open?.18+Math.max(0,1-wait)*1.13:.18;
  shell.emissiveIntensity=open?2.3:.18;
  crown.scale.setScalar(open?1.36+.12*sin(10*t):1)
 }
 reset();return {reset,pulse,schedule,update,get open(){return open},get hits(){return hits},surf,echo}
}
let waveRadius=0;
function pulse(){
 if(!play||attack>0)return;attack=.52;rescue();storm.pulse();shellQuest.pulse();wave.position.copy(pos);wave.position.y+=.56;tone(181,.27);tone(363,.22,.05);
 const powered=state.starCharges>0;
 waveRadius=pulseRadius()+(powered?2.4:0);
 wave.material.color.setHex(powered?0x12ffca:0x93ffff);
 if(powered){state.starCharges--;tone(744,.29);spark(pos.x,pos.z,teal,pos.y+.53)}
 strandStar.hit();magic.update(0);foam.pop();
 tideSeal.pulse();tideSeal.schedule(waveRadius);
 hitTargets(waveRadius,false);
 if(powered)save()
}
const magic=createMagic(1,state,pos,()=>play,()=>hitTargets(7,true),tone);
function hitTargets(reach,whirl){
 for(let a of things)if(!a.rock&&a.o.visible&&dist(a.x,a.z)<reach-(whirl?0:.15)){
 a.o.visible=false;spark(a.x,a.z,0xff854e);drop(a.x,a.z,2);state.opened.push(a.id);tone(610);save()}
 for(let m of foes){let {x,z}=m.o.position;if(m.h&&!(whirl&&m.king)&&dist(x,z)<(m.king?pulseRadius():reach))hitFoe(m,whirl?3:1)}
}
function hitFoe(m,damage){
 const {x,z}=m.o.position;
 m.h=Math.max(0,m.h-damage);m.setCrest?.(m.h,true);m.cool=.48;spark(x,z,0xb799ff);tone(480);
 if(!m.h){m.o.visible=m.s.visible=false;drop(x,z,5);if(m.king)light(6);else checkpoint(1,foes.every(f=>f.king||!f.h))}
}
function valid(x,z){
 return (islands.some(([a,b,r])=>hypot(a-x,b-z)<r-.23)||Math.abs(z-24*Math.round(z/24))<1.29&&Math.abs(z)<26&&Math.abs(x)<23||Math.abs(x-23*Math.round(x/23))<1.29&&Math.abs(x)<25&&Math.abs(z)<24)&&!solid.some(([a,b,r])=>hypot(a-x,b-z)<r)
}
function action(){
 if(held)return {label:'Lägg ner',fn:()=>{
 let on=dist(3,0)<2.35&&!state.lit[2],x=pos.x+sin(p.rotation.y)*1.25,z=pos.z+cos(p.rotation.y)*1.25;
 if(on){x=3;z=0;held.lock=true;light(2)}else if(!valid(x,z)){x=pos.x;z=pos.z}
 held.x=x;held.z=z;held.o.position.set(x,on?.09:0,z);held=null;tone(155)}}
 let best=2.5,res;function add(x,z,label,fn){let d=dist(x,z);if(d<best){best=d;res={label,fn}}}
 for(let a of things)if(a.o.visible&&!a.lock)add(a.x,a.z,a.rock?'Lyft sten':'Krossa kruka',()=>{
 if(!a.rock)return pulse();held=a;tone(356);if(!state.opened.includes(a.id)){drop(a.x,a.z);state.opened.push(a.id);save()}
 })
 if(!state.lit[0])bells.forEach((b,i)=>add(b.position.x,0,'Spela ton',()=>{
 let n=[2,1,3][i];tone([0,392,494,587][n],.74);if(n==seq+1){seq++;if(seq==3)light(0);}else{seq=0;tone(115,.28)}refresh()}))
 if(!state.lit[4])for(let d of dials)add(d.b.position.x,d.b.position.z,'',()=>{d.turn=(d.turn+1)%4;paint();tone(d.turn?330:660);checkpoint(4,dials.every(e=>!e.turn))})
 if(dist(0,-26)<4.4)return {label:state.won?'Visa seger':'Tänd fyren',fn:()=>{
 if(count()<8)return tone(130,.4)
 if(state.won)return menu(true)
 if(!storm.active)storm.start()}}
 return res
}
function winLevel(){
 state.won=true;save();refresh();spark(0,-24,gold,2);
 [330,440,554,660,880,1108].forEach((f,i)=>tone(f,.85,i*.15));menu(true)
}
function retryLevel(){
 crests.clear();
 storm.reset();clear();held=null;seq=attack=vy=yaw=zone=0;pitch=.35;hp=maxHP();inv=1.65;
 pos.set(0,0,3.55);p.rotation.y=PI;p.visible=true;shadow.position.set(0,.032,pos.z);wave.visible=false;
 state.echoShell=false;tideSeal.reset();
 state.foamShell=false;foam.reset();
 state.starFound=false;state.starCharges=0;strandStar.reset();magic.update(0);
 state.lit.fill(false);state.coins=0;state.opened=[];state.won=false;
 for(let a of things){a.x=a.homeX;a.z=a.homeZ;a.o.position.set(a.x,0,a.z);a.lock=false;a.o.visible=true}
 for(let m of foes){
  m.h=m.king?8:3;m.setCrest?.(m.h);m.cool=0;m.o.visible=m.s.visible=true;
  m.o.position.set(m.x,0,m.z);m.o.scale.setScalar(m.king?1.85:1);m.s.position.set(m.x,.028,m.z)
 }
 for(let {c,bird} of cages){c.visible=bird.visible=true;bird.position.set(c.position.x,.58,c.position.z)}
 dials.forEach((d,i)=>d.turn=i+1);
 for(let a of arches){a.done=false;a.hoop.material.color.setHex(gold);a.hoop.material.emissive.setHex(gold)}
 tiles.forEach((a,i)=>{a.last=false;a.on=i===0});
 for(let pool of [bits,loot]){for(let a of pool)scene.remove(a.b);pool.length=0}
 state.shellAwake=false;shellQuest.reset();lanternFlare=0;
 paint();refresh();followLantern(0);save();tone(145,.4);tone(220,.45,.2)
}
function loseHeart(){
 if(!play||inv>0||state.won)return false;
 hp--;tone(108,.41);inv=1.65;
 if(!hp)retryLevel();else refresh();
 return true
}
function jump(){if(play&&pos.y<=.001){vy=state.lit[4]?8.5:6.9;tone(state.lit[4]?465:310)}}
function steer(){
 let x=+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft)+joy.x,z=+!!(keys.KeyS||keys.ArrowDown)-!!(keys.KeyW||keys.ArrowUp)+joy.z,l=Math.max(1,hypot(x,z));return [(x*cos(yaw)+z*sin(yaw))/l,(z*cos(yaw)-x*sin(yaw))/l]
}
function update(dt){
 storm.update(dt);
 shellQuest.update(dt);
 strandStar.update(dt);magic.update(dt);foam.update(dt);
 if(!play)return;
 explore(dt);
 attack=Math.max(0,attack-dt);inv=Math.max(0,inv-dt);
 wave.visible=attack>.18;wave.scale.setScalar(.3+(.52-attack)*(waveRadius-.3)/.34);wave.material.opacity=(attack-.18)*2.8;
 let [dx,dz]=steer(),speed=dt*(held?4.8:6.7);walking=hypot(dx,dz)>.08;
 if(walking){p.rotation.y=Math.atan2(dx,dz);if(valid(pos.x+dx*speed,pos.z))pos.x+=dx*speed;if(valid(pos.x,pos.z+dz*speed))pos.z+=dz*speed}
 vy-=18*dt;pos.y=Math.max(0,pos.y+vy*dt);if(!pos.y)vy=0;
 tideSeal.update(dt);moveRelics();followLantern(dt);
 shadow.position.set(pos.x,.032,pos.z);animateHero(t,walking,pos.y>0,false,attack);
 p.visible=inv<=0||sin(t*28)>-.4;
 if(held)held.o.position.set(pos.x,pos.y+2.35,pos.z)
 zone=islands.findIndex(([a,b,r])=>dist(a,b)<r);
 for(let m of foes)if(m.h&&foam.target!==m){
 let q=m.o.position,d=dist(q.x,q.z),chase=zone==(m.king?7:2)&&d<9;m.cool-=dt;
 let a=Math.atan2((chase?pos.x:m.x+sin(t)) -q.x,(chase?pos.z:m.z+cos(t))-q.z);
 m.o.rotation.y=a;let s=dt*(m.cool>.23?-4:chase?1.84:1);
 let x=q.x+sin(a)*s,z=q.z+cos(a)*s;if(hypot(x-(m.king?0:23),z-(m.king?24:0))<7.3&&valid(x,z)){q.x=x;q.z=z}
 q.y=.58*Math.abs(sin(t*3.1+m.x));m.s.position.set(q.x,.028,q.z);m.o.scale.y=(m.king?1.85:1)*(m.cool>.21?.47:.91+q.y*.33);
 if(chase&&d<(m.king?1.75:1.17)&&inv<=0&&pos.y<1&&m.cool<=0){m.cool=.64;loseHeart()}
 }
 crests.update(dt,t);
 for(let i=loot.length-1;i>=0;i--){let {b,n}=loot[i],v=b.position;v.y=.71+.14*sin(t*4);b.rotation.y=t*3;let d=dist(v.x,v.z);
 if(d<(state.tideHeart?6:3.8)){v.x+=(pos.x-v.x)*dt*6;v.z+=(pos.z-v.z)*dt*6}
 if(d<.89){scene.remove(b);loot.splice(i,1);state.coins+=n;if(n>=2)hp=Math.min(maxHP(),hp+1);tone(965);refresh();save();}}
 if(state.coins>=5&&Math.random()<dt*.55)spark(pos.x,pos.z,gold,pos.y+2.2);
 for(let i=bits.length-1;i>=0;i--){let a=bits[i],v=a.b.position;v.x+=a.x*dt;v.z+=a.z*dt;v.y+=a.v*dt;a.v-=13*dt;a.life-=dt;a.b.scale.setScalar(.16*a.life);if(a.life<0){scene.remove(a.b);bits.splice(i,1)}}

}
let joy={x:0,z:0},drag=null,stick=null;
function clear(){for(let k in keys)keys[k]=false;drag=stick=null;joy.x=joy.z=0;$('knob').style.transform='none'}
function menu(win=false){campaign.menu(state.won);play=false;clear();$('menu').hidden=false;$('hud').hidden=true;$('sub').textContent=win?'✦  Skärgården är räddad':'✦  Äventyret pausat';$('intro').textContent=win?'Fyren lyser igen!  ◆ '+state.coins:'';$('start').textContent='Fortsätt';$('reset').hidden=false}
$('reset').onclick=()=>{if(confirm('Börja om på Vindö? Bara framstegen på den här banan raderas.')){try{localStorage.removeItem(key)}catch{}location.reload()}}
$('start').onclick=()=>{try{audio??=new AudioContext();audio.resume()}catch{}$('menu').hidden=true;if(started||state.seen)begin();else{filmTime=0;$('film').hidden=false}};
$('pause').onpointerdown=e=>{if(e.button===0&&play)menu()};
$('pause').onclick=e=>{if(e.detail===0&&play)menu()};
$('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'×':'♫';tone(440)};
$('act').onpointerdown=e=>{if(play&&e.button===0)action()?.fn()};
$('act').onclick=e=>{if(play&&e.detail===0)action()?.fn()};
for(const [id,fn] of Object.entries({pulse,jump})){
 $(id).onpointerdown=e=>{if(play&&e.button===0)fn()};
 $(id).onclick=e=>{if(play&&e.detail===0)fn()}
}
window.onkeydown=e=>{if(!play)return;keys[e.code]=true;if(e.repeat)return;if(e.code=='KeyE')action()?.fn();if(e.code=='Space'){e.preventDefault();jump()}if(e.code=='KeyF')pulse();if(e.code=='KeyR')foam.cast();if(e.code=='Escape')menu()};
window.onkeyup=e=>keys[e.code]=false;window.onblur=()=>{if(play)menu()};
let canvas=$('view');canvas.onpointerdown=e=>{if(play&&!drag){canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,m:0}}};
canvas.onpointermove=e=>{if(drag?.id!==e.pointerId)return;let x=e.clientX-drag.x,y=e.clientY-drag.y;drag.m+=Math.abs(x)+Math.abs(y);yaw-=x*.007;pitch=Math.max(.08,Math.min(1.15,pitch+y*.005));drag.x=e.clientX;drag.y=e.clientY};
canvas.onpointerup=e=>{if(e.pointerId==drag?.id){if(drag.m<6)pulse();drag=null}};canvas.onpointercancel=()=>drag=null;
let pad=$('stick');pad.onpointerdown=e=>{stick=e.pointerId;pad.setPointerCapture(stick);pad.onpointermove(e)};
pad.onpointermove=e=>{if(stick!==e.pointerId)return;let r=pad.getBoundingClientRect(),x=e.clientX-r.left-59,z=e.clientY-r.top-59,l=Math.max(40,hypot(x,z));joy={x:x/l,z:z/l};$('knob').style.transform='translate('+joy.x*38+'px,'+joy.z*38+'px)'};
pad.onlostpointercapture=()=>{stick=null;joy={x:0,z:0};$('knob').style.transform='none'};
let quality=1,filmTime=-1,chapter=-1,started=false;
try{quality=Number(localStorage.getItem('vindo.quality')??1)}catch{}
const grades=[...$('quality').querySelectorAll('button')];
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(devicePixelRatio*[.72,1,1.35][quality],[1,1.55,2.2][quality],Math.sqrt([760000,1600000,3200000][quality]/(innerWidth*innerHeight))));
 renderer.setSize(innerWidth,innerHeight,false)
}
function graphics(q){
 quality=q;grades.forEach((b,i)=>b.setAttribute('aria-pressed',i===q?'true':'false'));
 foliage.forEach((a,i)=>a.visible=i<=q);
 renderer.shadowMap.enabled=q===2;renderer.shadowMap.type=T.PCFSoftShadowMap;
 sun.castShadow=q===2;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.045;sun.shadow.bias=-.0003;
 Object.assign(sun.shadow.camera,{left:-48,right:48,bottom:-48,top:48,near:.5,far:130});sun.shadow.camera.updateProjectionMatrix();sun.position.set(-38,64,28);
 fixed.children[0].receiveShadow=true;
 for(let a of [...occlude,p,...things.map(a=>a.o),...foes.map(m=>m.o)])a.traverse(o=>{if(o.isMesh&&!o.userData.crest)o.castShadow=true});
 resize();try{localStorage.setItem('vindo.quality',q)}catch{}
}
grades.forEach((b,i)=>b.onclick=()=>graphics(i));graphics([0,1,2].includes(quality)?quality:1);
const shots=[
 [0,-26,5,19,9,'VINDÖ','I natt slocknade fyren.'],
 [0,0,0,42,37,'SKÄRGÅRDEN','Åtta sjömärken sover. En tung sten kan väcka det första.'],
 [-23,-24,1,7,5,'FÅGELSKÄR','Befria de fångna fåglarna.'],
 [0,25,1.6,6,3.8,'KRONÖN','Besegra väktaren och hans puffar.'],
 [23,-24,0,8,7,'SOLUDDEN','Lös öarnas gåtor och väck alla åtta sjömärken.'],
 [0,-26,5,19,10,'FYRENS HEMLIGHET','Stormrockan vaktar fyren. Solfröet och Vindpärlan hör ihop.']
];
function begin(){filmTime=-1;started=true;state.seen=true;save();play=true;$('film').hidden=true;$('hud').hidden=false;clear();tone(523);tone(784,.3,.11)}
$('skip').onclick=begin;
function film(dt){
 filmTime+=dt;let i=Math.floor(filmTime/3.6),f=filmTime/3.6-i;
 if(i>=shots.length){begin();return}
 let [x,z,y,d,h,title,line]=shots[i];
 if(chapter!==i){chapter=i;$('caption').innerHTML='<small>'+title+'</small>'+line;
 let root=[196,220,261.63,164.81,220,261.63][i];[1,1.5,2,2.5].forEach((n,j)=>tone(root*n,2.3,.28*j))}
 $('caption').style.opacity=Math.min(1,f*9,(1-f)*9);
 let a=(i===0?.85:i===5?-.84:0)+.46*(f-.5);
 d*=Math.max(1,Math.min(1.7,.86/camera.aspect))*(1.09-.13*f);
 camera.position.set(x+sin(a)*d,h+1.6*(1-f),z+cos(a)*d);camera.lookAt(x,y-.05*d,z)
}
window.onresize=resize;resize();pos.z=3.55;p.rotation.y=PI;
if(state.lit[2]){let a=things[0];a.x=3;a.o.position.set(3,.09,0);a.lock=true}
refresh();
const storm=createStorm();
const shellQuest=createShellQuest();
moveRelics();followLantern(0);
const flyGulls=createGulls(),sailBoats=createBoats();
let filmLast=0;function frame(ms){
 if(!play&&started&&filmTime<0&&ms-last<100){requestAnimationFrame(frame);return}
 flyGulls(ms/1000,quality);sailBoats(ms/1000,quality);
 let dt=Math.min(.05,(ms-last)/1000);last=ms;time.value=ms/1000;beam.rotation.y=ms*.0006;
 if(play){t+=dt;update(dt);updateRelicHud()}
 for(let i=0;i<gems.length;i++){let g=gems[i];g.rotation.y=ms*.0016;g.position.y=1.53+sin(ms*.002+i)*.16}
 if(filmTime>=0)film(Math.min(.15,(ms-filmLast)/1000));else if(!$('menu').hidden&&$('sub').textContent.includes('pausat')===false){
 let w=camera.aspect<1;camera.position.set((w?8:12)+sin(ms*.00023)*2,9, w?-8:-10);camera.lookAt(w?0:-6,4,-24);
 }else{
 let reach=storm.active?Math.min(17,Math.max(7.4,8.35/camera.aspect-3.5)):7.4,d=cos(pitch)*reach;camera.position.set(pos.x+sin(yaw)*d,1.42+pos.y*.62+sin(pitch)*reach,pos.z+cos(yaw)*d);camera.lookAt(pos.x,1.28+pos.y*.62,pos.z)}
 for(let o of occlude){let a=o.position,x=camera.position.x-a.x,z=camera.position.z-a.z,u=camera.position.x-pos.x,v=camera.position.z-pos.z,k=(x*u+z*v)/(u*u+v*v);
 o.visible=filmTime>=0?(o==tower||hypot(x,z)>6.5):!play||k>1||k<-.32||hypot(x-k*u,z-k*v)>(o==tower?2.45:2.55)}
 filmLast=ms;sky.position.copy(camera.position);crests.faceCamera();
 renderer.render(scene,camera);requestAnimationFrame(frame)
}
$('start').disabled=false;$('start').textContent=state.seen||state.won||count()||state.opened.length?'Fortsätt  ▶':'Spela  ▶';$('reset').hidden=!(state.seen||state.won||count()||state.opened.length);frame(0)
