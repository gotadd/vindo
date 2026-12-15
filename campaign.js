// One renderer and one running chapter per page. Only the chosen game logic is loaded.
const campaign=(()=>{
 const chapters=[
  {name:'Vindö',title:'Fyrens hemlighet',scripts:['archipelago.js','gulls.js','boats.js','storm.js','shell.js','game2.js']},
  {name:'Dimskogen',title:'Skogens sigill',scripts:['roots.js','forest.js'],build:api=>createForest(api)},
  {name:'Himmelstopparna',title:'Solspindelns väv',scripts:['spider.js','weave.js','sky.js'],build:api=>createSky(api)}
 ];
 const key=n=>'vindo.level'+n+'.v1';
 function read(n){
  try{const data=JSON.parse(localStorage.getItem(key(n)));if(data&&typeof data==='object'&&!Array.isArray(data))return data}catch{}
  return {}
 }
 function won(n){
  const s=read(n);
  return s.won===true&&(n!==1||Array.isArray(s.lit)&&s.lit.length===8&&s.lit.every(v=>v===true))
 }
 function open(n){return n===1||won(n-1)||won(n)||read(n).seen===true}
 let active=1;
 try{active=Number(localStorage.getItem('vindo.activeLevel')||1)}catch{}
 function remember(n){
  try{localStorage.setItem('vindo.activeLevel',String(n));return true}catch{return false}
 }
 function switchTo(n){
  if(remember(n))location.reload();
  else if(active!==1)location.replace(location.pathname)
 }
 if(!chapters[active-1]||!open(active)){active=1;remember(1)}
 const chapter=chapters[active-1];
 function menu(complete=won(active)){
  const nav=$('chapters');nav.replaceChildren();
  chapters.forEach(({name},i)=>{
   const n=i+1,b=document.createElement('button'),current=n===active,done=current?complete:won(n);
   const locked=!current&&!open(n)&&!(complete&&n===active+1);
   if(locked)return;
   b.type='button';b.id='level'+n;
   if(current)b.setAttribute('aria-current','page');
   if(!current&&complete&&n===active+1)b.className='next';
   b.innerHTML='<span class="chNo">'+(done?'✓':String(n).padStart(2,'0'))+'</span>'+name;
   b.setAttribute('aria-label',name+(done?', klar':''));
   b.onclick=()=>{if(!current)switchTo(n)};
   nav.appendChild(b)
  })
 }
 function load(src){
  return new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.onload=resolve;script.onerror=reject;
   script.src=src+'?v=21';document.body.appendChild(script)
  })
 }
 async function start(){
  menu();
  try{
   const dependencies=chapter.scripts.slice(0,-1);
   if(active===1)await load(dependencies.shift());
   await Promise.all(dependencies.map(load));
   await load(chapter.scripts[chapter.scripts.length-1]);
   if(chapter.build)run(chapter,active);
   if($('start').disabled)throw Error('Kunde inte starta '+chapter.name)
  }catch(error){
   console.error(error);
   if(active!==1)switchTo(1);
   else $('help').textContent='Spelet kunde inte laddas. Ladda om sidan.'
  }
 }
 function run(chapter,n){
  scene.clear();scene.fog=null;
  const {p,animateHero}=hero(),pos=p.position,shadow=shade(scene,0,0,.53),state=read(n);
  if(!Number.isSafeInteger(state.coins)||state.coins<0)state.coins=0;
  state.won=state.won===true;
  let play=false,started=false,hp=5,inv=0,vy=0,yaw=0,pitch=.38,clock=0,attack=0,last=0;
  let muted=false,audio,quality=1,film=-1,shot=-1,dead=false;
  try{quality=Number(localStorage.getItem('vindo.quality')??1)}catch{}
  if(![0,1,2].includes(quality))quality=1;
  let level,healTime=0;
  function save(){
   if(level)state.pendingLoot=level.pendingLoot();
   try{localStorage.setItem(key(n),JSON.stringify(state))}catch{}
  }
  // The world removes this shard first, so coins and remaining loot commit together.
  function collect(){
   state.coins++;
   if(!dead&&hp<5&&state.coins%5===0){
    hp++;healTime=.82;tone(659,.36);tone(988,.44,.115)
   }else tone(n===2?895:980,.18);
   save()
  }
  function tone(f,d=.15,delay=0){
   if(muted||!audio)return;
   const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;
   o.frequency.value=f;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
   o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d)
  }
  const grounded=()=>!level?.flying&&pos.y<=.001&&vy<=0;
  function hurt(){
   if(!play||inv>0||dead||state.won)return false;
   if(level?.block?.()){inv=.75;return false}
   inv=1.65;tone(108,.41);dead=--hp<=0;return true
  }
  function win(){
   if(!play||dead||state.won)return;
   state.won=true;save();[330,440,554,660,880,1108].forEach((f,i)=>tone(f,.85,i*.15));pause(true)
  }
  level=chapter.build({p,pos,state,save,collect,hurt,win,tone,quality:()=>quality,yaw:()=>yaw,grounded});
  const wave=new T.Mesh(new T.RingGeometry(.84,1,48),new T.MeshBasicMaterial({color:0x93ffff,transparent:true,side:T.DoubleSide}));
  wave.rotation.x=-PI/2;wave.visible=false;scene.add(wave);
  const magic=createMagic(n,state,pos,()=>play&&!dead&&!level.flying,level.cast,tone);
  function secondary(){if(play&&!dead&&!level.flying)level.secondary?.()}
  if(level.secondary){
   $('foam').onpointerdown=e=>{if(e.button===0)secondary()};
   $('foam').onclick=e=>{if(e.detail===0)secondary()}
  }
  const keys={},pad=$('stick'),canvas=$('view');
  let sx=0,sz=0,stick=null,drag=null;
  function center(){stick=null;sx=sz=0;$('knob').style.transform='none'}
  function clear(){center();drag=null;for(let k in keys)keys[k]=false}
  function spawn(){
   pos.set(level.spawn[0],0,level.spawn[1]);p.rotation.y=PI;p.visible=true;
   shadow.position.set(pos.x,.03,pos.z);hp=5;inv=vy=yaw=attack=0;pitch=.38;wave.visible=false;clear()
  }
  function retry(){
   for(let k of Object.keys(state))delete state[k];
   Object.assign(state,{won:false,coins:0,seen:true});
   dead=false;healTime=0;level.reset();magic.update(0);spawn();inv=1.65;save();tone(145,.4);tone(220,.45,.2)
  }
  function jump(){if(play&&grounded()){vy=6.9;tone(310)}}
  function act(){if(play&&!level.flying)level.act()}
  let pulseReach=3.7;
  function pulse(){
   if(!play||level.flying||attack>0)return;
   pulseReach=n===3&&state.windEcho===true?5.2:3.7;
   wave.material.color.setHex(pulseReach===5.2?0xffdb94:0x93ffff);
   attack=.52;wave.position.copy(pos);wave.position.y+=.56;tone(181,.27);tone(363,.22,.05);level.pulse();magic.update(0)
  }
  function pause(winning=false){
   play=false;clear();save();menu(state.won);$('menu').hidden=false;$('hud').hidden=true;
   $('sub').textContent=winning?'✦  Banan är klar':'✦  Äventyret pausat';
   const finale=winning&&n===3&&won(1)&&won(2);
   $('menu').classList.toggle('finale',finale);
   if(finale){
    $('sub').textContent='✦  Alla tre banorna är klara  ✦';
    [523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,1.3,1+i*.16))
   }
   $('intro').textContent=finale?'Fyren lyser. Dimman har lättat. Solen är tillbaka över Vindö.':winning?'◆ '+state.coins:'';$('start').textContent='Fortsätt';$('reset').hidden=false
  }
  function begin(){
   clear();started=true;film=-1;play=true;state.seen=true;save();$('film').hidden=true;$('hud').hidden=false;tone(523);tone(784,.3,.11)
  }
  function drawFilm(dt){
   film+=dt;let i=Math.floor(film/4),progress=film/4-i;
   if(i>=level.shots.length){begin();return}
   const [x,z,y,d,h,title,line]=level.shots[i];
   if(shot!==i){
    shot=i;$('caption').innerHTML='<small>'+title+'</small>'+line;
    [1,1.5,2,2.5].forEach((k,j)=>tone([196,220,261.63,164.81][i%4]*k,2,.29*j))
   }
   $('caption').style.opacity=Math.min(1,progress*10,(1-progress)*10);
   let a=.43*(progress-.5),dist=d*Math.max(1,Math.min(1.7,.86/camera.aspect))*(1.09-.13*progress);
   camera.position.set(x+sin(a)*dist,h+1.6*(1-progress),z+cos(a)*dist);camera.lookAt(x,y-.05*dist,z)
  }
  const grades=[...$('quality').querySelectorAll('button')],fade=[];
  let keyLight;
  scene.traverse(o=>{
   if(o.userData.fade)fade.push(o);
   if(!keyLight&&o.isDirectionalLight)keyLight=o;
   if(o.isMesh&&o.material.isMeshStandardMaterial&&!o.material.transparent){o.receiveShadow=true;o.castShadow=true}
  });
  function resize(){
   camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
   renderer.setPixelRatio(Math.min(devicePixelRatio*[.72,1,1.35][quality],[1,1.55,2.2][quality],Math.sqrt([760000,1600000,3200000][quality]/(innerWidth*innerHeight))));
   renderer.setSize(innerWidth,innerHeight,false)
  }
  function graphics(q){
   quality=q;grades.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===q)));
   renderer.shadowMap.enabled=q===2;renderer.shadowMap.type=T.PCFSoftShadowMap;
   if(keyLight){
    keyLight.castShadow=q===2;keyLight.shadow.mapSize.set(2048,2048);keyLight.shadow.normalBias=.045;keyLight.shadow.bias=-.0003;
    Object.assign(keyLight.shadow.camera,{left:-36,right:36,bottom:-36,top:36,near:.1,far:145});keyLight.shadow.camera.updateProjectionMatrix()
   }
   resize();try{localStorage.setItem('vindo.quality',q)}catch{}
  }
  function update(dt){
   if(!play)return;
   healTime=Math.max(0,healTime-dt);
   clock+=dt;attack=Math.max(0,attack-dt);inv=Math.max(0,inv-dt);
   wave.visible=attack>.18;wave.scale.setScalar(.3+Math.min(1,(.52-attack)/.34)*(pulseReach-.3));wave.material.opacity=(attack-.18)*2.8;
   let x=+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft)+sx;
   let z=+!!(keys.KeyS||keys.ArrowDown)-!!(keys.KeyW||keys.ArrowUp)+sz;
   if(level.flying)x=z=0;
   let len=hypot(x,z),speed=6.7*dt/Math.max(1,len),dx=(x*cos(yaw)+z*sin(yaw))*speed,dz=(z*cos(yaw)-x*sin(yaw))*speed;
   if(len>.08){
    const fromX=pos.x,fromZ=pos.z;
    p.rotation.y=Math.atan2(dx,dz);
    if(level.valid(pos.x+dx,pos.z))pos.x+=dx;
    if(level.valid(pos.x,pos.z+dz))pos.z+=dz;
    if(grounded())level.walk?.(hypot(pos.x-fromX,pos.z-fromZ))
   }
   if(level.flying)vy=0;else{vy-=18*dt;pos.y=Math.max(0,pos.y+vy*dt);if(!pos.y)vy=0}
   shadow.position.set(pos.x,.03,pos.z);p.visible=inv<=0||sin(clock*28)>-.4;
   animateHero(clock,len>.08,pos.y>0,!!level.flying,attack);
   level.update(dt);magic.update(dt);
   if(dead)retry();
   shadow.visible=!level.flying;if(level.flying)vy=0;
   $('windEcho').toggleAttribute('hidden',!(n===3&&state.windEcho));
   $('rootLantern').toggleAttribute('hidden',!(n===2&&state.rootLantern));
   $('hp').classList.toggle('heal',healTime>0);
   $('marks').textContent=level.hud();$('bag').textContent='◆ '+state.coins;$('hp').textContent='♥'.repeat(hp)+'♡'.repeat(5-hp)
  }
  const treePos=new T.Vector3();
  function frame(ms){
   if(!play&&film<0&&last&&ms-last<100){requestAnimationFrame(frame);return}
   const dt=Math.max(0,Math.min(.05,(ms-last)/1000));last=ms;
   if(play)update(dt);
   if(film>=0)drawFilm(dt);
   else if(!started){camera.position.set(pos.x+4+sin(ms*.00023)*1.5,5,pos.z+7);camera.lookAt(pos.x-3,1.55,pos.z-3)}
   else{
    const arena=n===3&&!state.won&&state.seals?.every(Boolean)&&!level.flying?Math.max(0,Math.min(1,(11-hypot(pos.x,pos.z+22))/3)):0;
    const elevation=pitch+arena*.39,dist=7.4+arena*5.2,reach=cos(elevation)*dist;
    const focusX=pos.x*(1-.38*arena),focusZ=pos.z-(pos.z+22)*.38*arena;
    camera.position.set(focusX+sin(yaw)*reach,1.42+pos.y*.62+sin(elevation)*dist,focusZ+cos(yaw)*reach);
    camera.lookAt(focusX,1.28+pos.y*.62,focusZ)
   }
   for(let o of fade){
    o.getWorldPosition(treePos);
    const x=camera.position.x-treePos.x,z=camera.position.z-treePos.z,u=camera.position.x-pos.x,v=camera.position.z-pos.z,k=(x*u+z*v)/Math.max(.01,u*u+v*v);
    o.visible=film>=0?hypot(x,z)>6:(k>1||k<-.32||hypot(x-k*u,z-k*v)>2.35)
   }
   level.faceCrests();
   renderer.render(scene,camera);requestAnimationFrame(frame)
  }
  window.onresize=resize;window.onblur=()=>{if(play)pause()};
  window.onkeydown=e=>{
   if(!play)return;keys[e.code]=true;if(e.repeat)return;
   if(e.code==='KeyE')act();if(e.code==='Space'){e.preventDefault();jump()}
   if(e.code==='KeyR')secondary();if(e.code==='KeyF')pulse();if(e.code==='Escape')pause()
  };
  window.onkeyup=e=>keys[e.code]=false;
  pad.onpointerdown=e=>{if(stick!==null)return;stick=e.pointerId;pad.setPointerCapture(stick);pad.onpointermove(e)};
  pad.onpointermove=e=>{
   if(e.pointerId!==stick)return;const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,l=Math.max(40,hypot(x,z));
   sx=x/l;sz=z/l;$('knob').style.transform='translate('+sx*38+'px,'+sz*38+'px)'
  };
  pad.onlostpointercapture=center;
  canvas.onpointerdown=e=>{if(play&&!drag){canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,m:0}}};
  canvas.onpointermove=e=>{
   if(e.pointerId!==drag?.id)return;const x=e.clientX-drag.x,y=e.clientY-drag.y;drag.m+=Math.abs(x)+Math.abs(y);
   yaw-=x*.007;pitch=Math.max(.08,Math.min(1.15,pitch+y*.005));drag.x=e.clientX;drag.y=e.clientY
  };
  canvas.onpointerup=e=>{if(e.pointerId===drag?.id){if(drag.m<6)pulse();drag=null}};canvas.onpointercancel=()=>drag=null;
  $('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'×':'♫';tone(440)};
  $('pause').onpointerdown=e=>{if(e.button===0&&play)pause()};
  $('pause').onclick=e=>{if(e.detail===0&&play)pause()};
  $('skip').onclick=begin;
  for(let [name,fn] of Object.entries({act,pulse,jump})){
   $(name).onpointerdown=e=>{if(e.button===0)fn()};$(name).onclick=e=>{if(!e.detail)fn()}
  }
  $('reset').onclick=()=>{
   if(!confirm('Börja om i '+chapter.name+'? Bara framstegen på den här banan raderas.'))return;
   try{localStorage.removeItem(key(n))}catch{}location.reload()
  };
  $('start').onclick=()=>{
   try{audio??=new AudioContext();audio.resume()}catch{}
   $('menu').hidden=true;
   if(started||state.seen||state.won||!level.shots?.length)begin();else{film=0;$('film').hidden=false}
  };
  $('menu').classList.add('forest');if(n===3)$('menu').classList.add('peaks');$('sub').textContent='✦  '+chapter.title;
  document.querySelector('#menu h1').textContent=chapter.name;document.title='Vindö • '+chapter.name;
  $('start').textContent=state.seen||state.won?'Fortsätt  ▶':'Spela  ▶';$('reset').hidden=!(state.seen||state.won);
  campaign.current={level,state,pos,update,pulse,act,jump,hurt,get hp(){return hp},get play(){return play}};
  grades.forEach((b,i)=>b.onclick=()=>graphics(i));graphics(quality);spawn();frame(0);$('start').disabled=false
 }
 return {menu,start}
})();
campaign.start();
