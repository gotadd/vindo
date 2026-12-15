// Dimskogen. The submerged causeway, three shrines and Dimmal share one level save.
function createForest(api){
 const {pos,state,save,hurt,win,tone}=api;
 const shots=[
  [0,0,1.3,18,10,'DIMSKOGEN','Tre sigill gömmer vägen till det sjunkna templet.'],
  [-14,0,.7,8,4.7,'EKOKLOCKAN','En glömd sång ekar bland stammarna.'],
  [14,-1,.8,8.5,6.6,'MOSSGLÖDEN','En strimma sol dröjer sig kvar i mossan.'],
  [0,-14,.2,9,5.4,'NÄCKROSDAMMEN','Vid midnatt vaknar de sista näckrosorna.'],
  [0,0,1.4,11,7,'DIMMAL','Bakom tre skuggor slår ett enda hjärta.']
 ];
 const distance=(x,z)=>hypot(pos.x-x,pos.z-z);
 const jade=0x5affcf,amber=0xffcb53,night=0x203043,rock=0x3e5970,lilac=0xd187fa;
 const terrain=group(),plants=group(),glints=group(),grove=[],foes=[],loot=[];
 const torus=new T.TorusGeometry(1,.045,5,50),bright=c=>new T.MeshBasicMaterial({color:c});
 function loop(parent,color,x,y,z,r){
  const m=mesh(parent,torus,bright(color),x,y,z,r,r,1);m.rotation.x=-PI/2;return m
 }
 function line(parent,color,pts,width){
  const spline=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)));
  return mesh(parent,new T.TubeGeometry(spline,14,width,5),color,0,0,0,1,1,1)
 }
 let entropy=69321;
 const random=()=>((entropy=entropy*16807%2147483647)/2147483647);
 scene.background=new T.Color(0x39817e);scene.fog=new T.FogExp2(0x43898d,.041);
 scene.add(new T.HemisphereLight(0xffedff,0x7094a1,1.53));
 const moon=new T.DirectionalLight(0xbde3ff,1.89);
 moon.position.set(-11,24,-18);scene.add(moon);
 const ground=cyl(terrain,0x23505a,0,-.32,0,24,24.5,.58,72);ground.scale.z*=.88;
 cyl(terrain,0x153445,0,-.74,0,85,85,.72,80);
 // Moss-covered roots rise above dark pools. Keep the four walking lanes open.
 function cypress(x,z,h,far){
  const p=far?group(terrain,x,0,z):group(scene,x,0,z);
  if(!far){p.userData.fade=true;grove.push([x,z])}
  cyl(p,0x303442,0,h*.46,0,.52,1.04,h,9);
  for(let i=0;i<5;i++){
   const a=i*PI*.4,r=group(p);r.rotation.y=a;
   ball(r,0x453747,0,.7,1,.41,.51,1.41,0).rotation.x=.4;
   ball(r,0x2d8464,0,.96,1,.43,.33,1.42,0).rotation.x=.4;
   const f=h*(.63+i*.068);
   ball(r,i%2?0x155450:0x1e6a51,0,f,1.4,2.4,1.8,2.5,far?0:1);
   if(!far)cyl(r,0x368866,.42,f-1.6,2.9,.17,.028,2.7+random()*2,5)
  }
  if(!far)batch(p)
 }
 for(let i=0;i<38;i++){
  const a=i*2.4,r=26+random()*13;cypress(r*cos(a),r*.9*sin(a),10+random()*12,true)
 }
 for(const sx of [-1,1])for(const sz of [-1,1]){
  for(const [x,z] of [[7.9,7.8],[17,8],[11,15]])cypress(sx*x,sz*z,10+random()*4,false)
 }
 const areas=[[-14,0],[14,0],[0,-14],[0,14]];
 for(const [x,z] of areas){
  cyl(terrain,0x326857,x,-.21,z,6.7,7,.42,38);
  for(let j=0;j<20;j++){
   const a=j*PI*.1;
   if(Math.min(Math.abs(cos(a)),Math.abs(sin(a)))<.24)continue;
   const px=x+5.9*cos(a),pz=z+5.9*sin(a);
   ball(terrain,0x417064,px,.05,pz,.79,.44,.74,0);
   cyl(plants,0x9abba6,px,.65,pz,.074,.11,.62,6);
   ball(glints,j%2?jade:lilac,px,.96,pz,.32,.21,.32,0)
  }
 }
 for(let i=0;i<460;i++){
  const a=random()*2*PI,r=8+random()*15,x=r*cos(a),z=r*.89*sin(a);
  if(areas.some(([u,v])=>hypot(x-u,z-v)<4.8)||Math.abs(x)<2)continue;
  if(i%4===0){
   cyl(plants,0x33806a,x,.018,z,.37,.38,.04,9);
   ball(glints,0xff9ad6,x,.12,z,.15,.13,.15,0)
  }else for(let j=-1;j<2;j++)cyl(plants,j?0x399663:0x90b34f,x+j*.105,.25,z,.005,.075,.35+random()*.46,4).rotation.z=j*.39
 }
 // Temple and its impassable moat. The bridge only grows once the shrines glow.
 cyl(terrain,0x102944,0,-.014,0,7.2,7.2,.018,64);
 cyl(terrain,rock,0,-.095,0,5.6,5.8,.22,48);
 cyl(terrain,night,0,.018,0,5.23,5.23,.017,48);
 for(let i=0;i<18;i++){
  const a=i*PI/9;
  for(let r of [2.4,4.6])box(terrain,0x648295,sin(a)*r,.032,cos(a)*r,.14,.018,.49).rotation.y=a
 }
 for(let s of [-1,1]){
  for(let z of [-3.6,3.6]){
   const x=s*4.8;
   cyl(terrain,rock,x,1.27,z,.51,.73,2.6,6);
   cyl(terrain,0x72a594,x,2.62,z,.81,.76,.38,6);
   ball(glints,jade,x,3.14,z,.31,.63,.31,0)
  }
 }
 const bridge=group(),gate=loop(scene,0x709197,0,.05,0,5.35);
 for(let i=-2;i<=2;i++){
  line(bridge,0x664c48,[[i*.7,-.1,8.4],[i*.65,.015,7.04],[i*.7,.042,6.42],[i*.62,-.09,5.2]],.205);
  line(bridge,0x8bef8c,[[i*.7,.105,8.15],[i*.65,.228,7.04],[i*.7,.25,6.42],[i*.62,.097,5.4]],.046)
 }
 batch(bridge);
 const sealGems=[];
 for(let i=0;i<3;i++){
  const x=1.35*(i-1);cyl(terrain,rock,x,.21,8.9,.34,.52,.45,6);
  sealGems.push(ball(scene,bright(night),x,.94,8.9,.26,.45,.26,0))
 }
 // West grove. Each instrument has its own pitch, colour and dot count.
 const keys=[],melody=[1,0,2],chord=[330,440,554],palette=[0x4bddff,0xff89cf,amber];
 for(let i=0;i<3;i++){
  const x=-17+3*i;
  cyl(terrain,0xd3cdab,x,.62,0,.24,.43,1.26);
  const cap=ball(scene,new T.MeshStandardMaterial({color:palette[i],emissive:palette[i]}),x,1.29,0,1.13,.56,1.13,2);
  for(let j=0;j<=i;j++)ball(terrain,0xfff0cc,x+(j-i*.5)*.37,1.66,.68,.12);
  keys.push({x,cap,base:loop(scene,0x397c89,x,.045,0,1.22)})
 }
 // East grove. A beam follows the physical orientation of each mirror.
 const mirrors=[],rays=[];
 const source=ball(scene,bright(amber),12,1.18,2,.34,.69,.34,0);
 const crystal=ball(scene,bright(night),16,1.18,2,.46,.88,.46,0);
 for(const x of [12,16])cyl(terrain,rock,x,.27,2,.51,.66,.54,8);
 for(let i=0;i<2;i++){
  const x=12+4*i,disc=group(scene,x,1.18,-2);
  box(disc,amber,0,0,0,1.63,1.7,.2);
  for(let s of [-1,1])box(disc,0xbcebed,0,0,s*.12,1.42,1.51,.068);
  cyl(terrain,rock,x,.15,-2,.84,1,.3,12);
  batch(disc);mirrors.push({x,disc,base:loop(scene,0x759ca5,x,.32,-2,.9)})
 }
 for(let j=0;j<3;j++)rays.push(box(scene,bright(amber),0,1.18,0,.077,.077,4));
 rays[0].position.set(12,1.18,0);
 // North grove. Gold petal rings light in sequence as the player jumps.
 const flowers=[];
 for(let i=0;i<3;i++){
  const x=(i-1)*4;
  cyl(terrain,0x157e70,x,.053,-14,1.53,1.41,.1,15);
  for(let j=0;j<10;j++){
   const a=j*PI*.2,petal=ball(terrain,0xf5abdc,x+sin(a)*.87,.22,-14+cos(a)*.87,.3,.2,.69);
   petal.rotation.y=a
  }
  flowers.push({x,core:ball(scene,bright(amber),x,.33,-14,.61,.35,.61),edge:loop(scene,amber,x,.14,-14,1.58)})
 }
 batch(terrain);batch(plants);batch(glints);
 glints.children[0].material=new T.MeshBasicMaterial({vertexColors:true});
 const motes=new T.BufferGeometry(),dots=[];
 for(let i=0;i<290;i++)dots.push(random()*47-23.5,.35+random()*5,random()*41-20.5);
 motes.setAttribute('position',new T.Float32BufferAttribute(dots,3));
 const insects=new T.Points(motes,new T.PointsMaterial({color:0xc9ff98,size:.081,transparent:true,opacity:.87}));
 scene.add(insects);
 const crests=createCrests();
 // Marsh wisps hide behind floating leaf masks. Two pulses release their drops.
 for(const [x,z] of [[-8,11],[9,10],[-10,-9]]){
  const wisp=group(scene,x,1,z);
  ball(wisp,0x542a70,0,0,0,.63,.67,.55);
  for(let s of [-1,1]){
   ball(wisp,0x7ad78a,s*.26,.08,.42,.33,.41,.13).rotation.z=s*.51;
   ball(wisp,night,s*.21,.08,.56,.11,.16,.07);
   ball(wisp,0xb6ed77,s*.42,.63,0,.18,.4,.15).rotation.z=-s*.69;
   ball(wisp,lilac,s*.62,-.28,0,.17,.21,.18)
  }
  batch(wisp);foes.push({x,z,wisp,setCrest:crests.attach(wisp,'leaf',2,2,.64),shadow:shade(scene,x,z,.59),life:2,stun:0})
 }
 // Slot 3 used to be a wisp. Keep its saved defeat ID when upgrading.
 const frog=group(scene,10,.61,-9),skin=group(frog);
 frog.name="Sporgroda";
 ball(skin,0x459845,0,-.08,-.13,.77,.57,.74);
 ball(skin,0xbfe37d,0,-.08,.32,.6,.47,.45);
 ball(skin,0x74d94c,0,.32,.18,.81,.39,.69);
 for(const side of [-1,1]){
  ball(skin,0x3e9432,side*.62,-.25,-.28,.42,.33,.51);
  ball(skin,0x78cd35,side*.65,-.48,.06,.33,.12,.43);
  ball(skin,0x73c740,side*.418,.58,.42,.28);
  ball(skin,0xffebb5,side*.418,.6,.543,.212);
  ball(skin,night,side*.416,.6,.673,.124,.152,.1);
  ball(skin,0xffffff,side*.417-.042,.668,.759,.044);
  ball(skin,0xffad48,side*.54,.266,.678,.116,.059,.068);
  for(let i=0;i<3;i++)ball(skin,0xd7f94e,side*(.29+i*.1),-.48,.6+.05*sin(i*1.6),.072,.09,.149,0)
 }
 line(skin,night,[[-.26,.234,.812],[0,.188,.841],[.26,.234,.812]],.022);
 batch(skin);
 const collar=group(frog,0,.065,0);
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  ball(collar,i%2?0xa9ff8c:0x55ffe0,.82*sin(a),0,.79*cos(a),.118,.088,.232,0).rotation.y=a
 }
 batch(collar);collar.children[0].material=new T.MeshBasicMaterial({vertexColors:true});
 const landing=loop(scene,0xdfff65,10,.076,-9,1.08);
 const jumper={x:10,z:-9,wisp:frog,shadow:shade(scene,10,-9,.85),life:2,stun:0};
 foes.push(jumper);
 let hopTime=0,wait=0,fromX,fromZ,toX,toZ,sleep=0;
 const dust=new T.BufferGeometry(),dustPos=new T.BufferAttribute(new Float32Array(84*3),3);
 dust.setAttribute('position',dustPos);
 const spores=new T.Points(dust,new T.PointsMaterial({color:0xc2ff84,size:.118,transparent:true,opacity:.94,depthWrite:false,blending:T.AdditiveBlending}));
 scene.add(spores);spores.visible=false;spores.frustumCulled=false;
 function calmFrog(){
  hopTime=wait=0;landing.visible=false;
  collar.scale.setScalar(1);frog.scale.setScalar(1);frog.position.y=.61
 }
 function cast(){
  owl.spore();
  for(const f of foes)if(f!==jumper&&f.life&&distance(f.wisp.position.x,f.wisp.position.z)<=7)f.asleep=4
 }
 function scatterSpores(){
  sleep=4;spores.visible=true;landing.visible=false;tone(659,.55);tone(988,.62,.18)
 }
 function drift(dt){
  if(!sleep)return;
  sleep=Math.max(0,sleep-dt);spores.visible=sleep>0;
  spores.material.opacity=Math.min(.94,sleep*2);
  const age=4-sleep,v=frog.position;
  for(let i=0;i<84;i++){
   const to=foes[i%3].wisp.position,u=Math.min(1,age/(.84+.112*(i%9)));
   const a=i*2.4+age*(1.7+i%2),r=u*(.52+i%6*.113+sin(u*PI)*2.1);
   dustPos.setXYZ(i,v.x+(to.x-v.x)*u+cos(a)*r,.78+sin(u*PI)*(2+i%4)+.44*sin(a*1.23),v.z+(to.z-v.z)*u+sin(a)*r)
  }
  dustPos.needsUpdate=true
 }
 function hop(dt){
  const v=frog.position,d=distance(v.x,v.z),chase=d<6.2&&distance(10,-9)<7;
  if(jumper.stun>0){calmFrog();frog.scale.y=.8;return}
  if(!hopTime){
   wait=Math.max(0,wait-dt);
   frog.scale.y=1+.046*sin(time*4);
   if(wait||(!chase&&hypot(v.x-10,v.z+9)<.1))return;
   // Lock the landing point once. A 1.9-unit stride per 1.28 s is under 1.5 units/s.
   fromX=v.x;fromZ=v.z;
   const dx=(chase?pos.x:10)-v.x,dz=(chase?pos.z:-9)-v.z;
   const step=Math.min(1,1.9/Math.max(.001,hypot(dx,dz)));
   toX=v.x+dx*step;toZ=v.z+dz*step;
   if(!valid(toX,toZ)){toX=v.x;toZ=v.z}
   landing.position.set(toX,.076,toZ);landing.visible=true;
   frog.rotation.y=Math.atan2(dx,dz);if(chase)tone(210,.24)
  }
  hopTime+=dt;
  if(hopTime<.7){
   const wind=hopTime/.7;collar.scale.setScalar(1+.47*wind);
   frog.scale.y=1-.31*wind;landing.scale.setScalar(1.37-.32*wind);return
  }
  const u=Math.min(1,(hopTime-.7)/.58);
  collar.scale.setScalar(1+.15*(1-u));frog.scale.y=1;
  v.set(fromX+(toX-fromX)*u,.61+5.9*u*(1-u),fromZ+(toZ-fromZ)*u);
  jumper.shadow.position.set(v.x,.03,v.z);
  if(u===1){
   calmFrog();wait=.54;
   if(distance(v.x,v.z)<1.07&&pos.y<.8)hurt()
  }
 }
 // Dimmal and two reflections.
 const moths=[];
 for(let i=0;i<3;i++){
  const m=group(scene,(i-1)*3.5,1.79,-1),torso=group(m),wings=[],tips=[];
  ball(torso,0x47316d,0,0,0,.34,.77,.32);
  ball(torso,0x8b62bb,0,.52,.07,.45,.43,.45);
  for(let side of [-1,1]){
   ball(torso,0xffeba1,side*.18,.56,.435,.102,.136,.092);
   cyl(torso,0xedc482,side*.35,1.03,0,.021,.036,.69,6).rotation.z=-side*.43;
   tips.push(ball(m,bright(0x754685),side*.5,1.35,0,.11));
   const w=group(m,side*.12,0,0);wings.push(w);
   for(let j of [-1,1]){
    let r=j===1?1:.74;
    for(let k=0;k<3;k++){
     const a=ball(w,[0x382c5b,0x8872d1,j===1?0x4dcabb:0xea94df][k],side*.81*r,j*.45,k*.022,(.98-k*.135)*r,(.59-k*.097)*r,.15);
     a.rotation.z=j*side*.64
    }
    ball(w,night,side*.98*r,j*.58,.18,.19*r,.21*r,.07);
    ball(w,amber,side*.98*r,j*.58,.24,.09*r,.1*r,.04)
   }
   batch(w)
  }
  batch(torso);moths.push({m,wings,tips})
 }
 // The chime sings as the wave passes. Moss fire then marks the strike.
 const chime=group(),moss=group(),strike=group();
 cyl(chime,amber,0,.03,0,.09,.19,.28,10);
 cyl(chime,0xffe994,0,-.12,0,.222,.236,.065,10);
 ball(chime,0xee7627,0,.2,0,.073);
 batch(chime);
 const clapper=ball(chime,bright(amber),0,-.185,0,.078);
 const leaves=group(moss);
 const ember=ball(moss,bright(jade),0,.085,0,.164,.296,.164,0);
 for(let i=0;i<5;i++){
  const leaf=group(leaves);leaf.rotation.y=i*PI*.4;
  ball(leaf,0x68bb50,0,-.08,.149,.096,.226,.083,0).rotation.x=.69
 }
 batch(leaves);
 const mossRing=loop(moss,jade,0,-.06,0,.31),echoRing=loop(chime,amber,0,0,0,.32);
 for(let i=0;i<13;i++){
  const petal=ball(strike,bright(i%2?jade:amber),cos(i*2*PI/13),sin(i*2*PI/13),0,.117,.225,.1,0);
  petal.rotation.z=i*2*PI/13-PI/2
 }
 batch(strike);
 strike.children[0].material=new T.MeshBasicMaterial({vertexColors:true});
 let burst=0;
 const wave=loop(scene,0xff9cdb,0,.25,-1,1),aura=loop(scene,jade,0,.22,0,.9);
 let time=0,echo=0,beat=-1,flash=-1,pop=0,landed=false,boss=false,ready=false,hits=0,real=0,radius=0,cooldown=0;
 function refresh(){
  bridge.visible=state.seals.every(Boolean);
  gate.material.color.setHex(bridge.visible?jade:0x609499);
  sealGems.forEach((g,i)=>g.material.color.setHex(state.seals[i]?jade:night));
  mirrors.forEach(({disc,base,x},i)=>{
   const step=state.mirrors[i];
   disc.rotation.y=(1+step)*PI/4;
   base.material.color.setHex(step===0?jade:0x759ca5);
   const phi=(1-i)*PI/2+step*PI/2,r=rays[i+1];
   r.visible=i===0||state.mirrors[0]===0;
   r.position.set(x+sin(phi)*2,1.18,-2+cos(phi)*2);r.rotation.y=phi
  });
  crystal.material.color.setHex(state.seals[1]?jade:night);
  flowers.forEach(({edge,core},i)=>{
   const color=i<state.bloom?jade:i===state.bloom?amber:0x593a75;
   edge.material.color.setHex(color);core.material.color.setHex(color)
  })
 }
 const shardMaterial=bright(amber);
 function drop(x,z,n=1){
  for(let i=0;i<n;i++){
   const a=i*2.4,r=Math.sqrt(i)*.39;
   loot.push(ball(scene,shardMaterial,x+cos(a)*r,.59,z+sin(a)*r,.18,.27,.18,0))
  }
 }
 // The roller is separate from the numbered wisps in existing saves.
 const roller=createRoller();
 function createRoller(){
  const o=group(scene,3,0,12),hedgehog=group(o,0,.62),shadow=shade(scene,3,12,.76);
  o.name='Barkrullaren';
  ball(hedgehog,0x854633,0,0,0,.66,.6,.71);
  ball(hedgehog,cream,0,-.045,.39,.55,.44,.49);
  ball(hedgehog,night,0,-.084,.85,.132,.107,.116);
  for(const s of [-1,1]){
   ball(hedgehog,night,s*.215,.056,.816,.06,.085,.057);
   ball(hedgehog,0xf37f71,s*.32,-.078,.768,.08,.048,.045);
   ball(hedgehog,0x9e5833,s*.43,.33,.31,.16,.17,.1);
   for(const z of [-.24,.27])ball(hedgehog,0x5c3028,s*.34,-.49,z,.165,.132,.21)
  }
  function leaf(parent,c){
   const g=group(parent);
   ball(g,c,0,0,0,.147,.31,.066,0);
   box(g,cream,0,-.045,.05,.024,.42,.019);
   batch(g);return g
  }
  for(let i=0;i<24;i++){
   const a=i*2.4,r=Math.sqrt(i/24);
   const v=new T.Vector3(r*cos(a),Math.abs(r*sin(a))+.07,-Math.sqrt(1-r*r)+.21).normalize();
   const spike=leaf(hedgehog,[amber,0xff9638,0xffe98a][i%3]);
   spike.position.copy(v).multiplyScalar(.64);
   spike.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v)
  }
  batch(hedgehog);
  const nut=group(o,0,1.35),path=group(),cloak=group();
  nut.name='Glödnöt';cloak.name='Bladmanteln';
  ball(nut,bright(amber),0,0,0,.26,.34,.26);
  ball(nut,0x864127,0,.22,0,.31,.14,.31);
  leaf(nut,0x87ed63).position.set(.13,.41,0);
  loop(nut,jade,0,-.13,0,.43);
  for(let i=0;i<8;i++){
   const mark=leaf(path,amber);mark.rotation.x=PI/2;mark.scale.setScalar(.68)
  }
  for(let i=0;i<6;i++)leaf(cloak,i%2?0xa9ff52:amber);
  const button=$('foam'),note=$('foamNote'),help=$('foamHelp');
  button.setAttribute('aria-label','Bladmanteln (R)');
  for(const panel of [note,help]){
   const title=document.createElement('strong');title.textContent='Bladmanteln · R eller ◎';
   title.style.color='#bcff8f';
   panel.replaceChildren(title,document.createElement('br'),'Använd precis före en smäll. Sex löv skyddar dig mot en träff i högst 4 s. Laddas om på 10 s.')
  }
  let phase,elapsed,hit,shield,cool,notice;
  const start=new T.Vector3(),end=new T.Vector3();
  function paint(){
   button.hidden=help.hidden=!state.leafMantle;
   note.hidden=!notice||!$('magicNote').hidden;
   button.classList.toggle('charging',cool>0);button.disabled=cool>0;
   const label=cool?Math.ceil(cool)+' s':'◎';
   if(button.textContent!==label)button.textContent=label;
   cloak.visible=shield>0
  }
  function reset(){
   state.leafMantle=state.leafMantle===true;
   phase='idle';elapsed=shield=cool=notice=0;
   path.visible=nut.visible=false;
   o.visible=shadow.visible=!state.leafMantle;
   o.position.set(3,0,12);shadow.position.set(3,.03,12);
   hedgehog.rotation.x=0;paint()
  }
  function pulse(){
   const v=o.position;
   if(!o.visible||distance(v.x,v.z)>3.75)return;
   if(phase==='open'){
    state.leafMantle=true;o.visible=shadow.visible=nut.visible=false;
    notice=7;paint();save();
    [587,740,880].forEach((f,i)=>tone(f,.38,.12*i));return
   }
   if(phase!=='idle')return;
   phase='warning';elapsed=0;hit=false;start.copy(v);end.set(pos.x,0,pos.z);
   o.rotation.y=Math.atan2(end.x-v.x,end.z-v.z);path.visible=true;
   path.children.forEach((m,i)=>{
    m.position.lerpVectors(start,end,(i+1)/8);m.position.y=.12;m.rotation.y=o.rotation.y
   });
   tone(372,.3)
  }
  function secondary(){
   if(!state.leafMantle||cool>0)return;
   shield=4;cool=10;cloak.position.copy(pos);paint();tone(690,.4);tone(920,.32,.13)
  }
  function block(){
   if(!shield)return false;
   shield=0;paint();tone(1175,.34);tone(880,.3,.11);return true
  }
  function update(dt){
   const tick=x=>x-dt<1e-8?0:x-dt;
   shield=tick(shield);cool=tick(cool);
   if($('magicNote').hidden)notice=tick(notice);
   paint();
   if(shield){
    cloak.position.copy(pos);
    cloak.children.forEach((m,i)=>{
     const a=time*3+i*PI/3;
     m.position.set(sin(a)*.95,.96+.29*sin(2*a),cos(a)*.95);
     m.rotation.set(.18,a,.49)
    })
   }
   if(!o.visible)return;
   const v=o.position;
   elapsed+=dt;
   if(phase==='idle'){
    o.rotation.y=Math.atan2(pos.x-v.x,pos.z-v.z);
    hedgehog.position.y=.62+.035*sin(time*4)
   }else if(phase==='warning'){
    path.position.y=.045*sin(time*14);
    if(elapsed>=.8-1e-8){phase='roll';elapsed=0;path.visible=false;tone(238,.45)}
   }else if(phase==='roll'){
    const u=Math.min(1,elapsed);
    v.lerpVectors(start,end,u);shadow.position.set(v.x,.03,v.z);
    hedgehog.rotation.x=u*PI*2;
    if(!hit&&distance(v.x,v.z)<.88&&pos.y<.55){hit=true;hurt()}
    if(elapsed>=1-1e-8){phase='open';elapsed=0;nut.visible=true;tone(784,.34)}
   }else{
    nut.position.y=1.54+.12*sin(time*6);nut.rotation.y=time*2;
    if(elapsed>=2.5-1e-8){nut.visible=false;phase='idle';elapsed=0}
   }
  }
  return {reset,pulse,secondary,block,update}
 }
 // The owl is optional and never changes the saved wisp indices.
 const owl=createOwl();
 function createOwl(){
  const x=-4.5,z=15,o=group(scene,x,0,z),body=group(o,0,1.1),mask=group(body);
  o.name='Skuggugglan';shade(o,0,0,.72);
  ball(mask,0x443361,0,0,0,.61,.77,.56);
  ball(mask,0x9671ba,0,.28,.16,.71,.56,.52);
  ball(mask,cream,0,.25,.37,.59,.42,.33);
  cyl(mask,amber,0,-.045,.64,.105,.003,.22,6);
  const wings=[],gems=[];
  for(const side of [-1,1]){
   cyl(mask,0x553281,side*.44,.75,.03,.004,.248,.61,5).rotation.z=-side*.49;
   ball(mask,amber,side*.23,-.64,.18,.17,.092,.225);
   const wing=group(body,side*.49,.29,.68);
   for(let i=0;i<5;i++){
    const feather=ball(wing,[0x342656,0x52397d,0x674690,0x9162bd,0xb998ec][i],
     side*(.26+i*.145),-.13+i*.067,0,.53-i*.035,.159,.124);
    feather.rotation.z=side*(i-2)*.13
   }
   batch(wing);wings.push(wing);
   gems.push(ball(body,bright(jade),side*.16,-.37,.49,.078))
  }
  batch(mask);
  const eye=group(body,0,.29,.685);eye.name='Månöga';
  ball(eye,bright(0xd287ff),0,0,0,.307,.26,.109);
  ball(eye,night,0,0,.088,.071,.172,.037);
  ball(eye,bright(cream),-.086,.12,.099,.063);
  const note=$('echoNote'),help=$('echoHelp');
  for(const panel of [note,help]){
   const title=document.createElement('strong');title.textContent='Månfjädern · F eller ◉';
   title.style.color='#dcb7ff';
   panel.replaceChildren(title,' – Nå irrbloss på 5 m. Sovande irrbloss försvinner i en puls på 7 m.')
  }
  const last=new T.Vector3(),up=new T.Vector3(0,1,0),delta=new T.Vector3();
  const threads=foes.slice(0,3).map(()=>{
   const beam=cyl(scene,bright(0xca87ff),0,0,0,.043,.043,1,6);
   beam.name='Måntråd';return beam
  });
  let hits,still,forced,notice,spread,flash;
  function reset(){
   state.moonFeather=state.moonFeather===true;
   hits=still=forced=notice=spread=flash=0;
   last.copy(pos);o.visible=help.hidden=!state.moonFeather;
   note.hidden=true;eye.visible=false;
   gems.forEach(g=>g.visible=true);threads.forEach(m=>m.visible=false);
   wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*PI)
  }
  function spore(){
   if(o.visible&&distance(x,z)<=7){
    forced=4;eye.visible=true;spread=1;tone(880,.26)
   }
  }
  function pulse(){
   if(!o.visible||!eye.visible||distance(x,z)>3.75)return;
   eye.visible=false;still=forced=0;gems[hits++].visible=false;tone(740,.34);
   if(hits===2){
    state.moonFeather=true;o.visible=help.hidden=false;
    notice=7;note.hidden=!$('magicNote').hidden||!$('foamNote').hidden;
    drop(x,z,3);save();tone(988,.47,.12);tone(1318,.4,.27)
   }
  }
  function thread(i,v){
   const beam=threads[i];
   delta.set(v.x-pos.x,v.y-pos.y-1,v.z-pos.z);
   beam.position.copy(v).addScaledVector(delta,-.5);
   beam.scale.y=delta.length();beam.quaternion.setFromUnitVectors(up,delta.normalize());
   beam.visible=true;flash=.27
  }
  function update(dt){
   if(flash>0&&(flash-=dt)<=0)threads.forEach(m=>m.visible=false);
   if(state.moonFeather){
    const busy=!$('magicNote').hidden||!$('foamNote').hidden;
    if(!busy)notice=Math.max(0,notice-dt);
    note.hidden=busy||!notice;return
   }
   forced=Math.max(0,forced-dt);
   if(distance(x,z)>3.75||!api.grounded()||pos.distanceToSquared(last)>.000001)still=0;
   else still+=dt;
   last.copy(pos);
   const ready=forced>0||still>=1.2-1e-8;
   if(ready&&!eye.visible)tone(659,.22);
   eye.visible=ready;eye.scale.setScalar(1+.12*sin(time*6));
   spread+=((ready?1:0)-spread)*Math.min(1,dt*13);
   wings.forEach((w,i)=>{
    const side=i?1:-1;
    w.rotation.z=side*(PI*(1-spread)+spread*(.1+.19*sin(time*4)));
    w.position.z=.83-.61*spread
   });
   o.rotation.y=Math.atan2(pos.x-x,pos.z-z);body.position.y=1.09+.084*sin(time*2.7)
  }
  return {reset,spore,pulse,thread,update}
 }
 const roots=createRoots(api,{line,loop,bright,drop});
 function reset(){
  state.rootLantern=state.rootLantern===true;
  crests.clear();owl.reset();roller.reset();roots.reset();calmFrog();sleep=0;spores.visible=false;
  state.coins??=0;state.seals??=[false,false,false];state.mirrors??=[1,2];state.bloom??=0;
  state.defeated??=[];state.won??=false;
  chime.visible=state.seals[0];moss.visible=state.seals[1];burst=0;strike.visible=false;echo=0;beat=flash=-1;pop=0;landed=boss=ready=wave.visible=aura.visible=false;hits=0;real=0;cooldown=radius=0;
  moths.forEach(({m})=>m.visible=false);
  for(const item of loot)scene.remove(item);
  loot.length=0;
  for(const [x,z,n] of readLoot(state))if(n===1)drop(x,z);
  foes.forEach(({x,z,wisp,shadow},i)=>{
   const f=foes[i];f.life=state.defeated.includes(i)?0:2;f.setCrest?.(f.life);f.stun=f.asleep=0;
   wisp.scale.setScalar(1);wisp.position.set(x,f===jumper?.61:1,z);shadow.position.set(x,.03,z);wisp.visible=shadow.visible=f.life>0
  });refresh()
 }
 function earn(i){
  if(state.seals[i])return;
  state.seals[i]=true;refresh();save();
  [523,659,784,1047].forEach((v,k)=>tone(v,.57,k*.13))
 }
 function valid(x,z){
  if(x < -36)return roots.valid(x,z);
  const r=hypot(x,z);
  if(hypot(x/23.25,z/20.43)>1)return false;
  if(r<7.2&&(r>5.55||!bridge.visible)&&!(bridge.visible&&Math.abs(x)<1.55&&z>5))return false;
  return !grove.some(([u,v])=>hypot(x-u,z-v)<1.12)
 }
 function act(){
  if(roots.act())return true;
  if(!state.seals[0]){
   const i=keys.findIndex(k=>distance(k.x,0)<1.93);
   if(i>=0){
    flash=i;pop=.41;tone(chord[i],.45);
    if(melody[echo]===i){if(++echo===3)earn(0)}
    else{echo=0;tone(138,.29,.12)}
    return true
   }
  }
  if(!state.seals[1]){
   const i=mirrors.findIndex(m=>distance(m.x,-2)<2);
   if(i>=0){
    state.mirrors[i]=(state.mirrors[i]+1)%4;refresh();tone(state.mirrors[i]?262:698,.24);
    if(state.mirrors.every(n=>n===0))earn(1);else save();
    return true
   }
  }
  return false
 }
 function pulse(){
  roller.pulse();owl.pulse();
  if(roots.pulse())return true;
  if(boss&&ready&&state.seals[1]&&distance(moths[real].m.position.x,-1)<3.15){
   burst=.56;strike.visible=true;strike.position.copy(moths[real].m.position);
   strike.quaternion.copy(camera.quaternion);strike.scale.setScalar(.3);
   tone(392,.28);tone(659,.36,.1);tone(987,.48,.19);
   ready=false;aura.visible=false;hits++;real=(real+1)%3;
   radius=0;cooldown=1.6;tone(880,.52);
   if(hits===3){boss=false;moths.forEach(({m})=>m.visible=false);win()}
   return true
  }
  foes.forEach((f,i)=>{
   const v=f.wisp.position;
   const boosted=state.moonFeather&&f!==jumper;
   const d=distance(v.x,v.z);
   if(f.life&&(boosted?d<=(f.asleep>0?7:5):d<3.75)){
    if(boosted)owl.thread(i,v);
    f.stun=state.rootLantern?1:.51;tone(350,.23);
    f.life=boosted&&f.asleep>0?0:f.life-1;f.setCrest?.(f.life,true);
    if(!f.life){
     f.wisp.visible=f.shadow.visible=false;
     if(f===jumper)scatterSpores();
     state.defeated.push(i);drop(v.x,v.z,3);save()
    }
   }
  });
  return false
 }
 function update(dt){
  roller.update(dt);owl.update(dt);
  time+=dt;pop=Math.max(0,pop-dt);
  chime.visible=state.seals[0];moss.visible=state.seals[1];
  const yaw=api.yaw();
  if(chime.visible){
   placeRelic(chime,pos,yaw,-1,time);
   chime.rotation.set(0,yaw,sin(time*(ready?15:3))*(ready?.75:.22));
   clapper.position.x=.092*sin(time*(ready?15:3)+.75);
   echoRing.scale.setScalar(ready?.52+.1*sin(time*8):.31+.028*sin(time*3));
   echoRing.position.y=-.065+.06*cos(time*3)
  }
  if(moss.visible){
   placeRelic(moss,pos,yaw,1,time);
   leaves.rotation.y=-time*1.2;
   ember.rotation.y=time*2.2;
   ember.position.y=.12+.044*sin(time*3);
   mossRing.scale.setScalar(ready?.52+.1*sin(time*8):.31+.025*cos(time*3));
   mossRing.rotation.x=-PI/2+.24*sin(time*2.1)
  }
  if(burst>0){
   burst=Math.max(0,burst-dt);
   strike.scale.setScalar(.28+(1-burst/.56)*1.48);
   strike.visible=burst>0
  }
  const quality=api.quality();
  plants.visible=quality>0;motes.setDrawRange(0,[65,150,290][quality]);
  insects.position.set(sin(time*.4)*.68,.37*sin(time*.78),cos(time*.45)*.7);
  for(let i=0;i<3;i++){sealGems[i].rotation.y=time;sealGems[i].position.y=.9+.08*sin(time*2+i)}
  const near=distance(-14,0)<7.3&&!state.seals[0],phase=time%5.3;
  const note=near&&phase<2.55&&phase%.85<.64?melody[Math.floor(phase/.85)]:-1;
  if(note!==beat){beat=note;if(note>=0&&!pop)tone(chord[note],.52)}
  keys.forEach(({cap,base},i)=>{
   const show=(pop>0?flash:note)===i;
   cap.material.emissiveIntensity=show?2.45:.16;
   cap.position.y=show?1.62:1.29;
   base.material.color.setHex(state.seals[0]||melody.slice(0,echo).includes(i)?jade:show?amber:0x397c89)
  });
  source.scale.y=.7+.11*sin(time*3);crystal.rotation.y=time;
  if(state.bloom<3){
   const f=flowers[state.bloom],airborne=!api.grounded()&&pos.y>.38;
   f.core.position.y=.48+.15*sin(time*4);
   if(airborne&&!landed&&distance(f.x,-14)<1.55){
    landed=true;state.bloom++;tone(520+97*state.bloom,.5);refresh();
    if(state.bloom===3)earn(2);else save()
   }
   if(api.grounded())landed=false
  }
  roots.update(dt);drift(dt);crests.update(dt,time);
  for(const f of foes)if(f.life){
   const v=f.wisp.position,d=distance(v.x,v.z),chase=d<5&&distance(f.x,f.z)<6;
   f.stun=Math.max(0,f.stun-dt);
   if(f===jumper){hop(dt);continue}
   f.asleep=Math.max(0,f.asleep-dt);
   if(f.asleep>0){f.wisp.scale.set(1,.55,1);continue}
   const a=Math.atan2((chase?pos.x:f.x+sin(time))-v.x,(chase?pos.z:f.z+cos(time))-v.z);
   const step=dt*(f.stun>0?-2.8:chase?1.55:.75);
   if(valid(v.x+sin(a)*step,v.z+cos(a)*step)){v.x+=sin(a)*step;v.z+=cos(a)*step}
   f.wisp.rotation.y=a;v.y=.86+.19*sin(time*3+f.x);
   f.wisp.scale.setScalar(f.stun?.73:1);f.shadow.position.set(v.x,.03,v.z);
   if(d<1.02&&pos.y<1&&!f.stun&&hurt())return
  }
  for(let i=loot.length-1;i>=0;i--){
   const item=loot[i],v=item.position,d=distance(v.x,v.z);
   item.rotation.y=time*3;
   if(d<(state.rootLantern?9:4.2)){v.x+=(pos.x-v.x)*dt*6;v.z+=(pos.z-v.z)*dt*6}
   if(d<.87){scene.remove(item);loot.splice(i,1);api.collect()}
  }
  if(state.won)return;
  if(!boss&&bridge.visible&&distance(0,0)<5.2){
   boss=true;cooldown=1.55;radius=0;ready=false;tone(164,.65);
   moths.forEach(({m})=>m.visible=true)
  }
  if(!boss)return;
  if(distance(0,0)>7.8){
   boss=ready=wave.visible=aura.visible=false;
   moths.forEach(({m})=>m.visible=false);return
  }
  moths.forEach(({m,wings,tips},i)=>{
   m.position.y=1.78+.22*sin(time*3+i);m.rotation.y=Math.atan2(pos.x-m.position.x,pos.z+1);
   wings[0].rotation.y=.63*sin(time*7+i);wings[1].rotation.y=-wings[0].rotation.y;
   for(const tip of tips){
    const show=ready&&i===real;tip.material.color.setHex(show?jade:0x76568b);tip.scale.setScalar(show?.23:.11)
   }
  });
  aura.visible=ready;wave.visible=!ready;
  if(ready){aura.position.x=moths[real].m.position.x;aura.position.z=-1;return}
  if(cooldown>0){cooldown-=dt;wave.scale.set(.6,.6,1);return}
  radius+=dt*(3.25+hits*.4);
  wave.scale.set(radius,radius,1);
  const d=distance(0,-1);
  if(state.seals[0]&&Math.abs(d-radius)<.66&&pos.y>.35){
   ready=true;wave.visible=false;tone(740,.38);tone(988,.28,.14)
  }else if(radius>d+.5||radius>9){
   radius=0;cooldown=1.65;hurt()
  }
 }
 reset();
 const pendingLoot=()=>loot.map(({position:v})=>[v.x,v.z,1]);
 return {spawn:[0,14],secondary:roller.secondary,block:roller.block,pendingLoot,shots,valid,update,faceCrests:crests.faceCamera,cast,pulse,act,reset,hud:()=>boss?'✦ '+'●'.repeat(3-hits)+'○'.repeat(hits):state.seals.map(b=>b?'◆':'◇').join('')}
}
