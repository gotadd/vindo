// Himmelstopparna. The chapter owns its sky, flight routes, shrines and loot.
function createSky(api){
 const {p,pos,state,save,hurt,tone}=api;
 const shots=[
  [0,0,1.3,17,11,'HIMMELSTOPPARNA','Långt ovanför molnen väntar en övergiven flyghamn.'],
  [-21,0,1.35,9,5.6,'MOLNSPOLEN','Västanvinden har tappat sin riktning.'],
  [21,0,1.4,9,5.6,'GRYNINGSPRISMAT','Gryningens färger vilar hos kristallernas väktare.'],
  [0,21,.75,9.5,6.9,'SOLSPEGLARNA','Tre speglar delar samma ljus.'],
  [0,-22,1.6,12,7,'SOLSPINDELN','I norr breder Solspindelns väv ut sig över himlen.']
 ];
 const distance=(x,z)=>hypot(x-pos.x,z-pos.z);
 const islands=[[0,0,7],[-21,0,7],[21,0,7],[0,21,7],[0,-22,9]];
 const amber=0xffb534,ivory=0xffebcc,rose=0xef5569,azure=0x346995,navy=0x263855,mint=0x65fff6;
 const land=group(),grass=group(),clouds=group(),bridge=group(),floaters=[];
 const launch=[],jets=[],wheels=[],mirrors=[],jewels=[],enemies=[],drops=[],caches=[],locks=[];
 const shine=color=>new T.MeshBasicMaterial({color});
 const circle=new T.TorusGeometry(1,.047,6,42);
 function rim(parent,x,y,z,r,c){
  const o=mesh(parent,circle,shine(c),x,y,z,r,r,1);o.rotation.x=-PI/2;return o
 }
 function wire(parent,color,points,width=.04){
  const c=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
  return mesh(parent,new T.TubeGeometry(c,16,width,5),color,0,0,0,1,1,1)
 }
 let entropy=73519;
 const random=()=>((entropy=entropy*16807%2147483647)/2147483647);
 // A peach sunrise, a bank of illuminated cloud and distant flying buttresses.
 scene.fog=new T.FogExp2(0xffd5bc,.023);scene.background=new T.Color(0xffd8be);
 scene.add(new T.HemisphereLight(0xffecdf,0xb6b8eb,1.86));
 const light=new T.DirectionalLight(0xffda92,2.24);light.position.set(-16,29,12);scene.add(light);
 const vault=new T.Mesh(new T.SphereGeometry(102,32,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v; void main(){
   vec3 n=normalize(v);float h=smoothstep(-.07,.52,n.y);
   vec3 c=mix(vec3(1.,.845,.733),vec3(.29,.50,.84),sqrt(h));
   float sun=distance(n,normalize(vec3(-.48,.235,-1.)));
   c+=vec3(.27,.20,.045)*exp(-sun*4.6);
   gl_FragColor=vec4(mix(c,vec3(1.,.98,.83),1.-smoothstep(.082,.087,sun)),1.);
  }`
 }));scene.add(vault);
 for(let i=0;i<64;i++){
  const a=i*2.4,r=i<25?11+random()*17:35+random()*30,y=i<25?-7.8-random()*3:-4+random()*8;
  const x=r*cos(a),z=r*sin(a);
  for(let j=0;j<4;j++)ball(clouds,j===0?0xc0bfe1:0xfff0e2,x+j*2,y+(j?.3:-1.7),z,4.7,1.8+random()*2,3.8,1);
  if(i>=25&&i%3===0){
   const h=7+random()*14;
   cyl(land,0x80678b,x,h/2-2,z,1.2,3.5,h,7);
   cyl(land,0xffd290,x,h-1.6,z,.05,1.28,1.2,7)
  }
 }
 batch(clouds);
 for(let i=0;i<5;i++){
  const a=i*1.257,ship=group(scene,35*cos(a),5+random()*6,35*sin(a));
  for(let j=0;j<10;j++)ball(ship,j%2?ivory:[rose,azure,amber][i%3],.95*cos(j*.628),0,.95*sin(j*.628),.91,2.2,.91);
  cyl(ship,0x995240,0,-2.86,0,.7,.5,.75,8);
  for(let s of [-1,1])cyl(ship,navy,s*.51,-2.15,0,.038,.038,1.28,5);
  batch(ship);floaters.push([ship,ship.position.y])
 }
 for(const [id,[x,z,r]] of islands.entries()){
  const hue=[0x86bb82,0x67bdad,0xe29d7e,0xab9bdc,0x6a728d][id];
  cyl(land,0x685877,x,-5.22,z,r-.26,1.53,9.4,16);
  cyl(land,0xc17e5a,x,-.68,z,r+.06,r-.5,1.04,36);
  cyl(land,hue,x,-.16,z,r,r+.02,.32,64);
  for(let i=0;i<34;i++){
   const a=i*2.4,u=x+cos(a)*(r-.58),v=z+sin(a)*(r-.58);
   ball(land,i%3?0x936175:0xbb7761,u,-1.67,v,1.02,1.05+random()*1.45,1.04,0);
   if(Math.min(Math.abs(cos(a)),Math.abs(sin(a)))<.29)continue;
   if(i%4===0){
    cyl(land,ivory,u,.63,v,.28,.46,1.3,7);
    cyl(land,amber,u,1.34,v,.43,.43,.15,7);
    ball(land,id===4?amber:mint,u,1.72,v,.26,.45,.26,0)
   }else if(id!==4)ball(land,i%2?0x368978:0x549768,u,.28,v,.67,.56,.67)
  }
  if(id===4)continue;
  for(let i=0;i<115;i++){
   const a=i*2.4,b=4+random()*2.2;
   if(Math.min(Math.abs(cos(a)),Math.abs(sin(a)))<.24)continue;
   const u=x+b*cos(a),v=z+b*sin(a);
   for(let s of [-1,1])cyl(grass,0x619353,u+s*.05,.2,v,.005,.083,.4,4).rotation.z=-s*.39;
   if(i%3===0)ball(grass,[0xffd27a,ivory,0xff7897][i%5%3],u,.41,v,.14,.12,.14,0)
  }
 }
 for(const [x,z,r] of [[0,0,2.3],[0,-22,8.3],[0,-22,6.9]]){
  cyl(land,ivory,x,.012,z,r,r,.022,56);
  cyl(land,r>3?0x56628a:0xc57952,x,.025,z,r-.24,r-.24,.014,56)
 }
 for(let i=0;i<16;i++){
  const a=i*PI/8;
  box(land,amber,sin(a)*7.53,.042,-22+cos(a)*7.53,.19,.021,.64).rotation.y=a
 }
 // Launch pads are marked by feather inlays and animated updraft trails.
 for(const [dx,dz] of [[-1,0],[1,0],[0,1]]){
  for(const back of [false,true]){
   const k=back?15.6:5.4,plate=group(land,dx*k,0,dz*k);
   plate.rotation.y=Math.atan2(dx,dz)+(back?PI:0);
   cyl(plate,navy,0,.085,0,1.21,1.32,.18,18);
   cyl(plate,azure,0,.19,0,1.09,1.09,.06,18);
   box(plate,ivory,0,.25,0,.105,.055,1.62);
   for(let s of [-1,1])for(let j=0;j<4;j++)box(plate,ivory,s*(.19-j*.015),.25,-.44+j*.29,.14,.06,.52-j*.05).rotation.y=s*.8;
   rim(scene,dx*k,.246,dz*k,1.125,mint);
   launch.push({x:dx*k,z:dz*k,tx:dx*(back?3.4:17.6),tz:dz*(back?3.4:17.6)})
  }
  for(let i=-1;i<=1;i++){
   const pts=[];
   for(let j=0;j<=10;j++){
    const u=j/10,k=6.4+u*8.2;
    pts.push([k*dx+i*dz*.4,.47+sin(PI*u)*(2.97+.39*i),k*dz+i*dx*.4])
   }
   wire(land,0xc6f8ff,pts,.027);
   jets.push({dx,dz,i,o:ball(scene,shine(ivory),0,0,0,.12)})
  }
 }
 for(let i=0;i<19;i++)box(bridge,i%2?ivory:0xffcf79,0,-.08,-6.5-i*.4,3.68,.22,.37);
 for(let s of [-1,1])box(bridge,amber,s*1.77,.079,-10.1,.12,.14,7.36);
 batch(bridge);
 for(let i=0;i<3;i++){
  const x=(i-1)*1.44;
  cyl(land,navy,x,.22,-4.88,.37,.45,.44,8);
  locks.push(ball(scene,shine(navy),x,.99,-4.88,.34,.58,.34,0))
 }
 // West. All vanes must follow the pennants pointing inland.
 for(const [x,z] of [[-24,0],[-21,-2],[-18,0]]){
  const rotor=group(scene,x,1.56,z);
  cyl(land,navy,x,.78,z,.088,.15,1.57,9);
  cyl(land,ivory,x,.13,z,.91,1,.26,12);
  for(let side of [-1,1]){
   box(rotor,amber,.57*side,0,0,.19,.19,.55).rotation.y=side*.09;
   box(rotor,rose,0,0,-.24*side,.31,.23,.31)
  }
  box(rotor,ivory,0,0,0,1.99,.11,.14);
  cyl(rotor,rose,1.06,0,0,.001,.34,.55,5).rotation.z=-PI/2;
  for(let s of [-1,1])box(rotor,rose,-.84,0,s*.14,.38,.16,.13).rotation.y=s*.57;
  batch(rotor);
  for(let s of [-1,1])box(land,amber,x+1.23,.068,z+s*.18,.55,.09,.16).rotation.y=s*.71;
  wheels.push({x,z,rotor,base:rim(scene,x,.29,z,.94,amber)})
 }
 for(const z of [-4.6,4.6]){
  cyl(land,navy,-21,1.49,z,.059,.09,3,7);
  for(let i=0;i<5;i++)box(land,i%2?ivory:rose,-20.87+.28*i,2.55,z,.3,.81-i*.14,.09)
 }
 // East. Each crystal is protected by its own creature.
 const crests=createCrests();
 function creature(x,z,kind,home){
  const o=group(scene,x,.8,z),body=group(o),wings=[],c=kind?0x6e47d1:0xf56a41;
  ball(body,c,0,0,0,.65,.59,.56,1);
  for(let s of [-1,1]){
   ball(body,ivory,.23*s,.08,.51,.161,.175,.094);
   ball(body,navy,.23*s,.07,.573,.082,.107,.049);
   const wing=group(o,.43*s,0,0);
   if(kind){
    for(let i=0;i<3;i++)ball(wing,i===1?lilac:0x795ddd,s*(.42+.18*i),.15+.09*i,-.19*i,.58,.14,.19).rotation.z=s*.48;
    cyl(body,0xffbf4b,.29*s,.59,0,.009,.21,.53,5).rotation.z=-s*.42
   }else{
    ball(wing,rose,.29*s,0,0,.29,.45,.23);
    ball(wing,amber,.32*s,.29,0,.175,.31,.19,0).rotation.z=s*.35;
    ball(body,0xe35038,.28*s,-.48,.05,.22,.17,.22)
   }
   batch(wing);wings.push(wing)
  }
  ball(body,amber,0,-.12,.52,.126,.095,.15,0);batch(body);
  const life=kind?2:3;
  enemies.push({o,wings,home,x,z,kind,life,setCrest:crests.attach(o,'feather',life,life,.59),stun:0,mark:shade(scene,x,z,.64)})
 }
 const lilac=0xd9a5ff;
 for(const [i,[x,z]] of [[19,-2],[24,0],[19,2]].entries()){
  cyl(land,navy,x,.24,z,.46,.74,.48,7);
  const gem=ball(scene,shine([rose,amber,mint][i]),x,1.12,z,.47,.86,.47,0);
  jewels.push({x,z,gem,barrier:rim(scene,x,.69,z,.91,rose)});
  creature(x+.64,z+.67,i%2,2)
 }
 creature(-21,3.3,1,1);creature(0,24.9,0,3);
 // South. Golden paths link each mirror to its clockwise neighbour.
 const layout=[[-3,22],[0,18.5],[3,22]],focus=new T.Vector3(0,1.07,21);
 for(let i=0;i<3;i++){
  const [x,z]=layout[i],[tx,tz]=layout[(i+1)%3];
  const base=group(scene,x,1.07,z),a=Math.atan2(-x,21-z);
  cyl(land,navy,x,.23,z,.67,.84,.46,9);
  box(base,amber,0,0,0,1.56,1.39,.21);
  box(base,0xb3ffff,0,0,.13,1.38,1.18,.06);
  box(base,azure,0,0,-.13,1.38,1.18,.06);
  batch(base);
  const span=hypot(tx-x,tz-z),dir=Math.atan2(tx-x,tz-z);
  box(land,0xffdea6,(x+tx)/2,.078,(z+tz)/2,.075,.059,span).rotation.y=dir;
  const arrow=group(land,(x+tx)/2,.082,(z+tz)/2);arrow.rotation.y=dir;
  for(let s of [-1,1])box(arrow,amber,s*.14,.011,0,.13,.06,.51).rotation.y=-s*.59;
  mirrors.push({x,z,a,base,ray:box(scene,shine(mint),0,1.07,0,.074,.074,1),baseRing:rim(scene,x,.49,z,.77,amber)})
 }
 const sunGem=ball(scene,shine(rose),focus.x,focus.y,focus.z,.53,.88,.53,0);
 // Golden glints in low outcrops conceal optional treasure.
 for(const [x,z] of [[3.9,3.5],[-25,-2.7],[24.6,3.1],[-3.9,18.4]]){
  const stash=group(scene,x,0,z);
  ball(stash,0x83627c,0,.39,0,.72,.56,.69);
  ball(stash,0xe3b38a,0,.55,0,.54,.42,.49);
  ball(stash,amber,0,.94,0,.17,.2,.17,0);batch(stash);
  caches.push(stash)
 }
 batch(land);batch(grass);
 // Two relics orbit the explorer after their respective shrines awaken.
 const spool=group(),prism=group();
 cyl(spool,0x40beba,0,0,0,.13,.13,.36);
 for(let s of [-1,1])cyl(spool,amber,0,s*.19,0,.2,.2,.068);
 for(let i=0;i<4;i++)cyl(spool,i%2?ivory:mint,0,-.116+i*.078,0,.147,.147,.04,10);
 batch(spool);
 const facet=ball(prism,shine(mint),0,0,0,.197,.31,.197,0);
 const corona=rim(prism,0,0,0,.26,amber);
 const filaments=group(prism);
 for(let i=0;i<4;i++)ball(filaments,i%2?rose:ivory,.29*cos(i*PI/2),0,.29*sin(i*PI/2),.045,.082,.045,0);
 batch(filaments);
 let flight=null,time=0;
 function initialise(){
  state.windEcho=state.windEcho===true;
  state.coins??=0;state.won??=false;state.seals??=[false,false,false];state.vanes??=[1,2,3];
  state.prisms??=[false,false,false];state.sunMirrors??=[2,2,2];state.defeated??=[];state.found??=[]
 }
 initialise();
 const spider=createSpider(api);
 const shardMaterial=shine(amber);
 const shard=(x,z)=>drops.push(ball(scene,shardMaterial,x,.63,z,.19,.28,.19,0));
 const weave=createWeave(api,{wire,rim,shine,spill});
 function refresh(){
  bridge.visible=state.seals.every(Boolean);
  spool.visible=state.seals[0];prism.visible=state.seals[1];
  locks.forEach((g,i)=>g.material.color.setHex(state.seals[i]?mint:navy));
  wheels.forEach(({rotor,base},i)=>{
   rotor.rotation.y=state.vanes[i]*PI/2;
   base.material.color.setHex(state.vanes[i]?amber:mint)
  });
  jewels.forEach(({gem,barrier},i)=>{
   gem.visible=barrier.visible=!state.prisms[i];
   barrier.material.color.setHex(enemies[i].life?rose:mint)
  });
  sunGem.material.color.setHex(state.seals[2]?mint:rose);
  mirrors.forEach(({x,z,a,base,ray,baseRing},i)=>{
   const turn=state.sunMirrors[i],dir=a+turn*PI*2/3,len=turn?1.98:hypot(x,21-z);
   base.rotation.y=dir;ray.rotation.y=dir;ray.scale.z=len;
   ray.position.set(x+sin(dir)*len/2,1.07,z+cos(dir)*len/2);
   baseRing.material.color.setHex(turn?amber:mint);ray.material.color.setHex(turn?amber:mint)
  });
  caches.forEach((o,i)=>o.visible=!state.found.includes(i))
 }
 // The moon jelly floats above the southern shore, separate from crystal guardians.
 const jelly=group(scene,4,1.34,25),bell=group(jelly),tendrils=[];
 jelly.name='Molnmanet';
 ball(bell,0x8061ed,0,0,0,.84,.59,.84);
 ball(bell,0xe4bfff,0,.25,0,.61,.41,.61);
 for(let i=0;i<8;i++){
  const a=i*PI/4,x=.56*sin(a),z=.56*cos(a);
  ball(bell,i%2?mint:lilac,x,-.21,z,.36,.25,.36);
  const strand=group(jelly,x,-.25,z);
  for(let j=0;j<4;j++)ball(strand,j===3?mint:lilac,.07*sin(i+j),-.18*j,0,.086,.14,.086);
  batch(strand);tendrils.push(strand)
 }
 for(const s of [-1,1]){
  ball(bell,navy,s*.23,.06,.795,.079,.13,.06);
  ball(bell,ivory,s*.23,.102,.845,.035)
 }
 batch(bell);
 const mist=rim(scene,4,.09,25,1.05,mint);
 const veil=mesh(mist,new T.CircleGeometry(1,36),new T.MeshBasicMaterial({color:lilac,transparent:true,opacity:.32,depthWrite:false}),0,0,0,1,1,1);
 let jellyLife,flash=0,fogTime=0;
 const bolts=Array.from({length:3},(_,i)=>{
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(10*3),3));
  const beam=new T.Line(geometry,new T.LineBasicMaterial({color:[mint,ivory,lilac][i]}));
  beam.frustumCulled=false;scene.add(beam);return beam
 });
 function damage(e,i,boost=false){
  const v=e.o.position;
  e.stun=Math.max(e.stun,boost?.9:.48);tone(321,.18);
  e.life--;e.setCrest(e.life,true);
  if(!e.life){e.o.visible=e.mark.visible=false;state.defeated.push(i);spill(v.x,v.z,3);refresh();save()}
 }
 function cast(){
  flash=.45;
  const targets=enemies.map((e,i)=>({e,i,d:distance(e.o.position.x,e.o.position.z)}))
   .filter(a=>a.e.life&&a.d<=9).sort((a,b)=>a.d-b.d).slice(0,3);
  targets.forEach(({e,i},k)=>{
   const beam=bolts[k],points=beam.geometry.attributes.position,v=e.o.position;
   beam.visible=true;
   for(let j=0;j<10;j++){
    const u=j/9;
    points.setXYZ(j,pos.x+(v.x-pos.x)*u,1.1+(v.y-1.1)*u+sin(u*PI)*(1.6+.55*(j%2)),pos.z+(v.z-pos.z)*u)
   }
   points.needsUpdate=true;damage(e,i)
  })
 }
 // The harbour fox and its reflection never occupy a guardian slot.
 const fox=createEchoFox();
 function createEchoFox(){
  const spots=[[-4.4,2],[-1,4.6]];
  const silk=new T.MeshStandardMaterial({color:ivory,emissive:mint,emissiveIntensity:.3,flatShading:true});
  function model(){
   const o=group(),body=group(o),tails=[];
   o.name='Ekoräven';
   ball(body,ivory,0,0,0,.39,.39,.72);
   ball(body,ivory,0,.33,.41,.53,.46,.47);
   ball(body,ivory,0,.22,.79,.27,.22,.28);
   ball(body,navy,0,.26,1.04,.086,.07,.07);
   for(const side of [-1,1]){
    cyl(body,ivory,side*.35,.87,.27,.009,.223,.62,5).rotation.z=-side*.33;
    cyl(body,rose,side*.35,.87,.36,.006,.136,.4,5).rotation.z=-side*.33;
    ball(body,navy,side*.215,.41,.82,.055,.086,.04);
    ball(body,lilac,side*.31,.31,.744,.091,.045,.05);
    for(const z of [-.42,.34])ball(body,ivory,side*.225,-.27,z,.115,.22,.15)
   }
   batch(body);
   for(let i=-1;i<=1;i++){
    const tail=group(o,0,0,-.35);
    tail.rotation.y=i*.72;
    ball(tail,silk,0,.03,-.52,.194,.22,.665);
    ball(tail,shine(i===0?mint:lilac),0,.05,-1,.144,.158,.29);
    tails.push(tail)
   }
   const shadow=shade(scene,0,0,.82);
   shadow.material=new T.MeshBasicMaterial({transparent:true,opacity:.88,depthWrite:false});
   return {o,shadow,tails}
  }
  const pair=[model(),model()];
  const copy=hero(),clone=copy.p;
  clone.name='Molnklonen';
  const light=new T.MeshStandardMaterial({color:0xbfffff,emissive:0x66bfff,emissiveIntensity:.84,
   vertexColors:true,transparent:true,opacity:.78,depthWrite:false});
  clone.traverse(m=>{if(m.isMesh)m.material=light});
  const halo=rim(clone,mint,0,.05,0,.77);
  const button=$('foam'),note=$('foamNote'),help=$('foamHelp');
  button.setAttribute('aria-label','Molnklonen (R)');
  for(const panel of [note,help]){
   const title=document.createElement('strong');title.textContent='Molnklonen · R eller ◎';
   title.style.color='#bcf7ff';
   panel.replaceChildren(title,document.createElement('br'),'Lämna en kopia och smit undan. I 5 s lockar den luftvarelser inom 7 m på samma ö. Laddas om på 10 s.')
  }
  let split,real,life,cool,notice,island;
  function paint(){
   button.hidden=help.hidden=!state.echoFox;
   note.hidden=!notice||!$('magicNote').hidden;
   button.classList.toggle('charging',cool>0);button.disabled=cool>0||!!flight;
   const label=cool?Math.ceil(cool)+' s':'◎';
   if(button.textContent!==label)button.textContent=label
  }
  function arrange(){
   pair.forEach(({o,shadow},i)=>{
    const [x,z]=split?spots[i]:[-3.5,3.5];
    o.position.set(x,1.12,z);shadow.position.set(x,split&&i===1?.27:.04,z);
    o.visible=shadow.visible=!state.echoFox&&(split||i===0);
    shadow.material.color.setHex(i===real?0xffdb29:navy)
   })
  }
  function dismiss(){
   clone.visible=false;life=0;island=-1
  }
  function reset(){
   state.echoFox=state.echoFox===true;
   split=false;real=cool=notice=0;dismiss();arrange();paint()
  }
  function pulse(){
   if(state.echoFox)return false;
   let selected=-1,reach=state.windEcho?5.2:3.62;
   pair.forEach(({o},i)=>{
    if(!o.visible)return;
    const d=distance(o.position.x,o.position.z);
    if(d<=reach){selected=i;reach=d}
   });
   if(selected<0)return false;
   if(!split){split=true;tone(659,.36);tone(880,.3,.16)}
   else if(selected!==real){real=1-real;tone(294,.34)}
   else{
    state.echoFox=true;notice=7;save();
    [587,740,988].forEach((f,i)=>tone(f,.38,.12*i))
   }
   arrange();paint();return true
  }
  function secondary(){
   if(!state.echoFox||cool||flight)return;
   island=islands.findIndex(([x,z,r])=>distance(x,z)<r);
   life=5;cool=10;clone.visible=true;
   clone.position.set(pos.x,.07,pos.z);clone.rotation.y=p.rotation.y;
   tone(523,.4);tone(1046,.4,.12);paint()
  }
  function update(dt){
   const tick=x=>x-dt<1e-8?0:x-dt;
   life=tick(life);cool=tick(cool);
   if($('magicNote').hidden)notice=tick(notice);
   paint();
   if(clone.visible){
    if(!life||flight)dismiss();
    else{
     copy.animateHero(time,false,false,false,0);
     light.opacity=Math.min(1,life*2)*(.73+.12*sin(time*6));
     halo.scale.setScalar(.78+.14*sin(time*6))
    }
   }
   if(state.echoFox)return;
   silk.emissive.setHSL(.56+.14*sin(time*2),.91,.73);
   pair.forEach(({o,tails},i)=>{
    if(!o.visible)return;
    const v=o.position;
    v.y=1.16+.15*sin(3*time+i);
    o.rotation.y=Math.atan2(pos.x-v.x,pos.z-v.z)+.49;
    tails.forEach((tail,j)=>{
     tail.rotation.x=.59+(i===real?.43*sin(time*6+j):0);
     tail.rotation.y=(j-1)*.72+(i===real?.27*sin(time*5+j):0)
    })
   })
  }
  function lure(e){
   const v=e.o.position,c=clone.position;
   return life&&e.home===island&&hypot(v.x-c.x,v.z-c.z)<=7?c:null
  }
  return {reset,pulse,secondary,update,lure,dismiss,get decoy(){return life?clone.position:null}}
 }
 // The runner leads the player along the west rim, away from the vanes.
 const runner=createRunner();
 function createRunner(){
  const route=[[-25,3],[-26,.6],[-25,-2.5]];
  const o=group(scene,-25,0,3),body=group(o,0,.53),ears=[],pads=[];
  o.name='Vindlöparen';shade(o,0,0,.64);
  ball(body,0x1ac4bc,0,0,0,.42,.49,.51);
  ball(body,ivory,0,-.05,.26,.31,.34,.31);
  ball(body,0x40dbcb,0,.41,.19,.52,.45,.44);
  ball(body,ivory,0,.32,.55,.26,.15,.13);
  ball(body,rose,0,.38,.675,.075,.05,.04);
  ball(body,ivory,0,.01,-.52,.23);
  for(const s of [-1,1]){
   ball(body,navy,s*.21,.48,.578,.058,.096,.06);
   ball(body,ivory,s*.25,-.36,.21,.174,.14,.31);
   ball(body,0x17aea9,s*.36,-.06,.21,.116,.24,.14).rotation.z=s*.48;
   const ear=group(o,s*.18,1.22,.14);
   ball(ear,0x33daca,0,.54,0,.225,.69,.122);
   ball(ear,ivory,0,.58,.057,.168,.56,.09);
   for(let j=0;j<3;j++)box(ear,amber,0,.34+j*.22,.15,.29,.05,.025);
   batch(ear);ears.push(ear)
  }
  batch(body);
  for(const [x,z] of route){
   const pad=group(scene,x,.11,z),mat=shine(mint);
   pad.name='Vindavtryck';
   ball(pad,mat,0,0,.14,.31,.075,.24);
   for(let j=-1;j<=1;j++)ball(pad,mat,j*.25,0,-.24+.09*Math.abs(j),.105,.075,.142);
   const halo=rim(pad,0,0,0,.65,mint);
   pads.push({pad,mat,halo})
  }
  const feather=group(),ring=rim(scene,0,0,0,1,mint);
  feather.name='Vindstegsfjäder';ring.name='Klonpuls';
  box(feather,ivory,0,0,0,.028,.79,.026);
  for(let j=0;j<5;j++)for(const s of [-1,1]){
   ball(feather,j%2?mint:amber,s*.081,j*.114-.17,0,.069,.17,.055,0).rotation.z=-s*.69
  }
  batch(feather);
  const note=$('echoNote'),help=$('echoHelp');
  for(const panel of [note,help]){
   const title=document.createElement('strong');title.textContent='Vindsteget';
   title.style.color='#96fff3';
   panel.replaceChildren(title,' · Spring 5 m. F eller ◉ knuffar längre. Din Molnklon pulserar också.')
  }
  const start=new T.Vector3(),end=new T.Vector3();
  let step,hop,charge,notice,flash;
  function paint(){
   pads.forEach(({pad,mat,halo},i)=>{
    pad.visible=!state.windStep;
    mat.color.setHex(i===step?mint:i<step?amber:navy);
    halo.visible=i===step
   })
  }
  function reset(){
   state.windStep=state.windStep===true;
   step=hop=charge=notice=flash=0;
   o.position.set(-25,0,3);
   o.visible=help.hidden=!state.windStep;
   feather.visible=ring.visible=false;note.hidden=true;paint()
  }
  function pulse(){
   if(state.windStep||hop||step!==3||distance(o.position.x,o.position.z)>3.62)return false;
   state.windStep=true;o.visible=help.hidden=false;
   notice=7;note.hidden=!$('magicNote').hidden||!$('foamNote').hidden;
   paint();save();tone(988,.37);tone(1318,.4,.14);return true
  }
  function walk(m){
   if(!state.windStep||charge>=5||flight)return;
   charge=charge+m>=5-1e-8?5:charge+m;
   if(charge===5)tone(880,.2)
  }
  function consume(){
   if(charge<5)return false;
   charge=0;feather.visible=false;tone(659,.25);
   if(fox.decoy){
    ring.position.copy(fox.decoy);ring.position.y+=.62;
    ring.visible=true;ring.scale.setScalar(.32);flash=.4;tone(1046,.3,.1)
   }
   return true
  }
  function update(dt){
   if(state.windStep){
    const busy=!$('magicNote').hidden||!$('foamNote').hidden;
    if(!busy)notice=Math.max(0,notice-dt);
    note.hidden=busy||!notice;
    feather.visible=charge>=5&&!flight;
    if(feather.visible){
     feather.position.copy(pos);feather.position.y+=2.68+.07*sin(5*time);
     feather.rotation.set(0,api.yaw(),-.47)
    }
    if(flash>0){
     flash=Math.max(0,flash-dt);ring.visible=flash>0&&!flight;
     ring.scale.setScalar(.32+3.28*(1-flash/.4))
    }
    return
   }
   if(step<3){
    const [x,z]=route[step];
    pads[step].halo.scale.setScalar(.7+.1*sin(time*6));
    if(!flight&&api.grounded()&&distance(x,z)<.87){
     step++;tone(440+step*122,.21);paint();
     start.copy(o.position);end.set(route[Math.min(step,2)][0],0,route[Math.min(step,2)][1]);
     hop=.65
    }
   }
   if(hop){
    hop=hop-dt<1e-8?0:hop-dt;
    const u=1-hop/.65;
    o.position.lerpVectors(start,end,u);o.position.y+=1.36*sin(PI*u)
   }
   o.rotation.y=Math.atan2(pos.x-o.position.x,pos.z-o.position.z);
   body.position.y=.53+.035*sin(5*time);
   ears.forEach((ear,i)=>ear.rotation.z=(i?1:-1)*((step===3&&!hop?1.26:hop?.62:.22)+.08*sin(4*time)))
  }
  return {reset,pulse,walk,consume,update}
 }
 function reset(){
  fogTime=0;jellyLife=state.cloudJelly===true?0:2;
  jelly.visible=mist.visible=!!jellyLife;mist.material.color.setHex(mint);
  flash=0;bolts.forEach(b=>b.visible=false);
  crests.clear();initialise();flight=null;fox.reset();runner.reset();
  for(let o of drops)scene.remove(o);
  drops.length=0;
  for(const [x,z,n] of readLoot(state))if(n===1)shard(x,z);
  enemies.forEach((e,i)=>{
   e.life=state.defeated.includes(i)?0:e.kind?2:3;e.setCrest(e.life);e.stun=0;
   e.o.position.set(e.x,.8,e.z);e.o.visible=e.mark.visible=e.life>0
  });
  refresh();spider.reset();weave.reset()
 }
 function valid(x,z){
  return !flight&&(weave.valid(x,z)||islands.some(([u,v,r])=>hypot(u-x,v-z)<r-.23)||(bridge.visible&&Math.abs(x)<1.64&&z<=-5&&z>=-15))
 }
 function reward(i,done){
  if(done){state.seals[i]=true;[392,494,659,784].forEach((f,j)=>tone(f,.45,j*.11))}
  refresh();save()
 }
 function act(){
  if(flight)return false;
  const pad=launch.find(a=>distance(a.x,a.z)<1.8)||weave.pad();
  if(pad){
   fox.dismiss();
   flight={start:pos.clone(),end:new T.Vector3(pad.tx,0,pad.tz),elapsed:0};
   p.rotation.y=Math.atan2(pad.tx-pos.x,pad.tz-pos.z);
   tone(392,.31);tone(659,.38,.13);return true
  }
  if(weave.act())return true;
  if(!state.seals[0]){
   const i=wheels.findIndex(v=>distance(v.x,v.z)<1.74);
   if(i!==-1){
    state.vanes[i]=(state.vanes[i]+1)%4;tone(state.vanes[i]?392:784,.32);
    reward(0,state.vanes.every(n=>n===0));return true
   }
  }
  if(!state.seals[1]){
   const i=jewels.findIndex(v=>distance(v.x,v.z)<1.92);
   if(i!==-1&&!state.prisms[i]){
    if(enemies[i].life){tone(142,.23);return false}
    state.prisms[i]=true;tone(659,.29);reward(1,state.prisms.every(Boolean));return true
   }
  }
  if(!state.seals[2]){
   const i=mirrors.findIndex(v=>distance(v.x,v.z)<1.87);
   if(i!==-1){
    for(let j of [i,(i+1)%3])state.sunMirrors[j]=(state.sunMirrors[j]+1)%3;
    tone(392+i*110,.29);reward(2,state.sunMirrors.every(n=>!n));return true
   }
  }
  return bridge.visible&&spider.act()
 }
 function spill(x,z,n){
  for(let i=0;i<n;i++)shard(x+.38*cos(i*2.4),z+.38*sin(i*2.4))
 }
 function pulse(){
  if(flight)return false;
  if(fox.pulse())return true;
  if(weave.pulse())return true;
  if(bridge.visible&&distance(0,-22)<10)return spider.pulse();
  const boost=runner.consume();
  let hit=runner.pulse();
  if(jellyLife&&distance(4,25)<(state.windEcho?5.2:3.62)){
   hit=true;mist.material.color.setHex(amber);tone(825,.28);
   if(--jellyLife===0){
    state.cloudJelly=true;jelly.visible=mist.visible=false;spill(4,25,3);save()
   }
  }
  enemies.forEach((e,i)=>{
   const v=e.o.position;
   const copy=boost&&fox.lure(e);
   if(e.life&&(distance(v.x,v.z)<(state.windEcho?5.2:3.62)||(copy&&hypot(v.x-copy.x,v.z-copy.z)<=3.6))){
    hit=true;damage(e,i,boost)
   }
  });
  caches.forEach((o,i)=>{
   const v=o.position;
   if(o.visible&&distance(v.x,v.z)<(state.windEcho?5.2:2.78)){hit=true;o.visible=false;state.found.push(i);spill(v.x,v.z,5);save()}
  });
  return hit
 }
 function update(dt){
  time+=dt;crests.update(dt,time);fox.update(dt);runner.update(dt);
  if(jellyLife){
   const beat=sin(time*(jellyLife===1?6:3));
   jelly.position.y=1.36+.19*beat;bell.scale.set(1+.08*beat,1-.13*beat,1+.08*beat);
   tendrils.forEach((s,i)=>s.rotation.z=.38*sin(4*time+i));
   const near=!flight&&distance(4,25)<4.2;
   const before=fogTime;
   fogTime=near?fogTime+dt:0;
   if(before<1.6&&fogTime>=1.6)tone(310,.42);
   const warning=Math.min(1,Math.max(0,(fogTime-1.6)/1.4));
   mist.material.color.setHex(warning?rose:jellyLife===1?amber:mint);
   mist.scale.setScalar(1.05+.17*beat*(1-warning)+1.15*warning);
   veil.material.opacity=.25+.11*beat+warning*.34;
   if(fogTime>=3){
    fogTime=0;tone(185,.18);
    if(distance(4,25)<2.2&&pos.y<.46&&hurt())return
   }
  }
  if(flash>0&&(flash-=dt)<=0)bolts.forEach(b=>b.visible=false);
  vault.position.copy(camera.position);
  clouds.position.x=sin(time*.062)*1.55;grass.visible=api.quality()>0;
  floaters.forEach(([o,y],i)=>{o.position.y=y+.58*sin(time*.8+i);o.rotation.z=.074*sin(time*.5+i)});
  for(const {dx,dz,i,o} of jets){
   const u=(time*.46+(i+1)*.33)%1,k=6.4+u*8.2;
   o.position.set(k*dx+i*dz*.4,.47+sin(PI*u)*(2.97+.39*i),k*dz+i*dx*.4)
  }
  if(flight){
   const f=Math.min(1,(flight.elapsed+=dt)/1.8);
   pos.lerpVectors(flight.start,flight.end,f*f*(3-2*f));pos.y=4*sin(PI*f);
   if(f>=1){pos.copy(flight.end);flight=null;tone(784,.36)}
  }
  const phi=time*1.85;
  const yaw=api.yaw();
  if(spool.visible){
   placeRelic(spool,pos,yaw,-1,time);
   spool.rotation.set(.34*sin(phi),yaw+phi,.45*cos(phi));
   spool.scale.setScalar(1+.075*sin(time*3.5)+(flight?.18:0))
  }
  if(prism.visible){
   placeRelic(prism,pos,yaw,1,time);
   facet.rotation.y=phi;
   corona.rotation.x=-PI/2+.34*sin(phi);
   filaments.rotation.set(.27*sin(phi),-phi,0);
   filaments.scale.setScalar(1+.081*cos(time*3.5))
  }
  for(let g of locks)g.rotation.y=phi;
  for(const {gem} of jewels){gem.rotation.y=phi;gem.position.y=1.18+.1*sin(phi)}
  sunGem.rotation.y=phi;
  if(flight)return;
  weave.update(dt);
  for(const e of enemies)if(e.life){
   const v=e.o.position,[x,z]=islands[e.home],d=distance(v.x,v.z);
   const lure=fox.lure(e),chase=!lure&&distance(x,z)<6.65&&distance(e.x,e.z)<5.2;
   const target=lure||(chase?pos:null);
   const a=Math.atan2((target?target.x:e.x+sin(phi))-v.x,(target?target.z:e.z+cos(phi))-v.z);
   const speed=e.stun>0?-2.8:target?e.kind?2.45:1.55:.72;
   const u=v.x+sin(a)*speed*dt,w=v.z+cos(a)*speed*dt;
   if(hypot(u-x,w-z)<6.4){v.x=u;v.z=w}
   e.stun=Math.max(0,e.stun-dt);
   v.y=e.kind?1.17+.28*sin(time*4):.64+.39*Math.abs(sin(time*3.4));
   e.o.rotation.y=a;e.o.scale.setScalar(e.stun?.76:1);e.mark.position.set(v.x,.03,v.z);
   const flap=sin(time*(e.kind?12:4))*.45;e.wings[0].rotation.z=flap;e.wings[1].rotation.z=-flap;
   if(chase&&d<1.09&&!e.stun&&pos.y<1.08&&hurt())return
  }
  for(let i=drops.length-1;i>=0;i--){
   const o=drops[i],v=o.position,d=distance(v.x,v.z);o.rotation.y=time*3;v.y=.71+.15*sin(phi+i);
   if(d<4.1){v.x+=(pos.x-v.x)*dt*6;v.z+=(pos.z-v.z)*dt*6}
   if(d<.89){scene.remove(o);drops.splice(i,1);api.collect()}
  }
  if(bridge.visible&&!state.won)spider.update(dt)
 }
 reset();
 const pendingLoot=()=>drops.map(({position:v})=>[v.x,v.z,1]);
 return {spawn:[0,0],walk:runner.walk,secondary:fox.secondary,pendingLoot,shots,valid,update,faceCrests:crests.faceCamera,cast,act,pulse,reset,get flying(){return !!flight},
  hud:()=>spider.hud()||state.seals.map(b=>b?'◆':'◇').join('')}
}
