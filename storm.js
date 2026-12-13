// Stormrockan – anchored in the clearing between the lighthouse and the bridge.
function createStorm(){
 const root=group(scene,0,0,-21),ray=group(root),hull=group(ray),wings=[],pearls=[];
 const navy=0x142453,trim=0xffbc41,ice=0x6eeaff;
 let active=false,charged=false,lives=3,age=0,windup=0,radius=0,hit=0;
 const shadow=shade(root,0,0,1.9);
 function ribbon(parent,points,width,color){
  const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
  return mesh(parent,new T.TubeGeometry(curve,22,width,6),color,0,0,0,1,1,1)
 }
 ball(hull,navy,0,0,0,1.16,.52,1.26,2);
 ball(hull,0x93d9ef,0,-.17,.07,1.07,.42,1.18,2);
 ball(hull,0x254493,0,.24,-.16,.8,.36,.95,2);
 ribbon(hull,[[0,0,-.9],[.16,-.05,-1.62],[-.13,.14,-2.36],[0,.58,-2.94]],.072,navy);
 ball(hull,trim,0,.58,-2.94,.13,.14,.24);
 for(const side of [-1,1]){
  const pivot=group(ray,side*.73,0,0),wing=group(pivot);
  wing.scale.x=side;
  wings.push({pivot,side});
  // Closed swept wing with a scalloped trailing edge and a curved leading rim.
  const shape=new T.Shape();
  shape.moveTo(-.12,.93);
  shape.bezierCurveTo(.83,.96,1.94,.32,2.77,-.94);
  shape.bezierCurveTo(1.65,-.59,1.61,-1.13,.92,-.84);
  shape.quadraticCurveTo(.42,-.75,-.12,-1.14);
  shape.closePath();
  const fin=mesh(wing,new T.ExtrudeGeometry(shape,{depth:.085,bevelSegments:2,steps:1,bevelSize:.055,bevelThickness:.05,curveSegments:10}),navy,0,.05,0,1,1,1);
  fin.rotation.x=PI/2;
  ribbon(wing,[[0,.03,.94],[.76,.03,.78],[1.68,.03,.22],[2.37,.03,-.43],[2.78,.03,-.94]],.065,trim);
  ribbon(wing,[[.06,.12,.43],[.75,.12,.25],[1.52,.12,-.20],[2.39,.12,-.73]],.048,ice);
  for(let i=0;i<5;i++)ball(wing,i%2?trim:ice,.28+i*.265,.12,-.06-i*.118,.11-i*.013,.034,.105-i*.012);
  batch(wing);
  const x=side*.51;
  ball(hull,0xf2fbff,x,.1,1.02,.224,.235,.174);
  ball(hull,navy,x,.1,1.155,.14,.165,.082);
  ball(hull,0xffffff,x-.045,.157,1.223,.049);
  ribbon(hull,[[side*.88,-.08,.56],[side*.92,-.15,1.17],[side*.72,0,1.55]],.095,trim);
 }
 batch(hull);
 for(let i=-1;i<=1;i++){
  const x=i*.67,y=1.04-.18*Math.abs(i);
  ring(ray,x,y,0,.248,trim);
  const pearl=ball(ray,luminous(ice),x,y,0,.206,.206,.206,2);
  pearls.push(pearl)
 }
 // Reuse both rings across waves. The inner circle telegraphs the next wave.
 const band=mesh(root,new T.RingGeometry(.92,1,72),new T.MeshBasicMaterial({color:0xfd526d,transparent:true,opacity:.63,side:T.DoubleSide,depthWrite:false}),0,.18,0,1,1,1);
 band.rotation.x=-PI/2;
 const crest=mesh(root,new T.TorusGeometry(1,.018,6,72),new T.MeshBasicMaterial({color:0xffe6a3}),0,.24,0,1,1,1);
 crest.rotation.x=-PI/2;
 const seed=group(root);
 ball(seed,luminous(0xffda49),0,0,0,.17);
 ring(seed,0,0,0,.295,luminous(0xffed91));
 function reset(){
  active=charged=root.visible=seed.visible=false;
  band.visible=crest.visible=false;
  age=hit=radius=0;lives=3;windup=1.3
 }
 function start(){
  if(active||state.won||!state.lit[4]||!state.lit[5]||count()<8)return false;
  reset();root.visible=active=true;
  pos.set(0,0,-17.35);vy=0;yaw=0;pitch=.54;p.rotation.y=PI;
  tone(146,.58);tone(220,.63,.24);update(0);return true
 }
 function pulse(){
  if(!active||!charged||!state.lit[4]||!state.lit[5]||dist(0,-21)>pulseRadius())return false;
  charged=seed.visible=false;
  lives--;hit=.44;windup=1.35;radius=0;
  spark(0,-21,trim,2.4);tone(392,.31);tone(659,.42,.12);
  if(!lives){
   active=root.visible=false;
   winLevel()
  }
  return true
 }
 function update(dt){
  if(!active)return;
  const d=dist(0,-21);
  if(d>12){reset();return}
  age+=dt;hit=Math.max(0,hit-dt);
  ray.position.y=1.65+.19*sin(age*2.35)+hit;
  ray.rotation.z=.046*sin(age*3)+hit*sin(age*25)*.37;
  ray.rotation.y=Math.atan2(pos.x,pos.z+21);
  shadow.scale.x=1.95+.13*sin(age*2.35);
  for(const {pivot,side} of wings)pivot.rotation.z=side*(.14+.29*sin(age*3.4));
  for(let i=0;i<3;i++){
   const jewel=pearls[i],color=i>=lives?0x253555:charged?0xffdc57:ice;
   jewel.material.color.setHex(color);jewel.material.emissive.setHex(color);
   jewel.material.emissiveIntensity=i>=lives?0:.65+.35*sin(age*5+i)
  }
  if(charged){
   seed.position.set(pos.x,pos.y+2.86+.09*sin(age*5),pos.z+21);
   seed.quaternion.copy(camera.quaternion);
   return
  }
  if(windup>0){
   windup-=dt;
   radius=.44+.45*Math.max(0,windup);
   if(windup<=0){radius=0;tone(196,.36);tone(294,.24,.1)}
  }else{
   radius+=dt*(3.25+(3-lives)*.48);
   // Detect a jump across the broad crest, and allow a late jump before damage.
   if(Math.abs(d-radius)<.66&&pos.y>.35&&state.lit[5]){
    seed.visible=charged=true;
    seed.position.set(pos.x,pos.y+2.86,pos.z+21);
    band.visible=crest.visible=false;
    spark(pos.x,pos.z,trim,pos.y+2.3);tone(784,.34);tone(1047,.4,.1);
    return
   }
   if(radius>d+.5||radius>12.5){
    windup=1.65;radius=0;band.visible=crest.visible=false;
    loseHeart();return
   }
  }
  band.visible=crest.visible=true;
  band.scale.set(radius,radius,1);
  crest.scale.set(radius,radius,1);
  band.material.color.setHex(windup>0?0xffa837:0xfc4268)
 }
 reset();
 return {start,update,pulse,reset,get active(){return active},get charged(){return charged},get lives(){return lives}}
}
