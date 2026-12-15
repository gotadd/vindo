// One spell per chapter. The game clock stops on pause, including cooldowns.
function createMagic(n,state,pos,allowed,cast,tone){
 const [name,effect,color]=[
  ['Stjärnvirvel','Omringad? Tre vattenringar träffar puffar och krukor inom 7 m.',0x68faff],
  ['Drömsporer','Söv irrbloss inom 7 m. Du har 4 s på dig att smita förbi.',0xafff7e],
  ['Norrskensblixten','Vänta tills fienderna samlas. Blixten träffar upp till tre luftvarelser inom 9 m.',0xc6a0ff]
 ][n-1];
 const owned=()=>n===1?state.starFound===true:n===2?state.defeated.includes(3):state.cloudJelly===true;
 const button=$('magic'),note=$('magicNote'),help=$('magicHelp');
 for(const panel of [note,help]){
  const title=document.createElement('strong');
  title.textContent=name+'  ·  Q eller ✦';
  title.style.color='#'+color.toString(16);
  panel.append(title,document.createElement('br'),effect+' Laddas om på 8 s.'+(n===1?' Vid fyndet får du tre extra långa pulser med F eller ◉.':''))
 }
 button.setAttribute('aria-label',name+' (Q)');
 const glow=group(),rings=[];
 for(let i=0;i<(n===1?3:1);i++){
  const m=new T.MeshBasicMaterial({color,transparent:true,side:T.DoubleSide,depthWrite:false});
  const ring=mesh(glow,new T.RingGeometry(.93,1,64),m,0,.24+i*.15,0,1,1,1);
  ring.rotation.x=-PI/2;rings.push(ring)
 }
 const bubble=n===2&&ball(glow,new T.MeshBasicMaterial({color,transparent:true,opacity:.22,depthWrite:false}),0,0,0,1,1,1,2);
 let remaining=0,notice=0,known=owned(),last=-1;
 function paint(){
  button.hidden=help.hidden=!known;
  note.hidden=!notice;
  button.disabled=remaining>0||!allowed();
  const sec=Math.ceil(remaining);
  if(last!==sec){button.classList.toggle('charging',sec>0);button.textContent=sec?sec+' s':'✦';last=sec}
 }
 function update(dt){
  const found=owned();
  if(found!==known){
   known=found;notice=known?7:0;remaining=0;
   if(known)[554,740,988].forEach((f,i)=>tone(f,.45,i*.12))
  }
  notice=Math.max(0,notice-dt);remaining=remaining-dt<1e-8?0:remaining-dt;
  const age=8-remaining;
  glow.visible=age<1.24;
  if(glow.visible){
   rings.forEach((r,i)=>{
    const u=Math.min(1,Math.max(0,(age-i*.21)/.82));
    r.scale.setScalar(.2+u*(n===3?2:6.8));r.material.opacity=.95*(1-u)
   });
   if(bubble){bubble.scale.setScalar(rings[0].scale.x);bubble.material.opacity=.27*rings[0].material.opacity}
  }
  paint()
 }
 function trigger(){
  if(!allowed()||!owned()||remaining>0)return;
  remaining=8;glow.position.copy(pos);cast();tone(493,.3);tone(740,.31,.12);update(0)
 }
 button.onpointerdown=e=>{if(e.button===0)trigger()};
 button.onclick=e=>{if(e.detail===0)trigger()};
 window.addEventListener('keydown',e=>{if(e.code==='KeyQ'&&!e.repeat)trigger()});
 update(0);
 return {update,trigger}
}
