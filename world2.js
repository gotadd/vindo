const T=THREE,$=id=>document.getElementById(id),scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,135),renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true}),{sin,cos,PI,hypot}=Math;
function group(parent=scene,x=0,y=0,z=0){let a=new T.Group();parent.add(a);a.position.set(x,y,z);return a}
const mats={},geos={};
function mesh(p,g,c,x,y,z,w,h,d){
 let o=new T.Mesh(g,typeof c=='object'?c:(mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.88,flatShading:true})));o.scale.set(w,h,d);o.position.set(x,y,z);p.add(o);return o
}
function ball(p,c,x,y,z,w,h=w,d=w,l=1){return mesh(p,geos[l]??=new T.IcosahedronGeometry(1,l),c,x,y,z,w,h,d)}
function box(p,c,x,y,z,w,h,d){return mesh(p,geos.box??=new T.BoxGeometry(),c,x,y,z,w,h,d)}
function cyl(p,c,x,y,z,r,b,h,n=12){let k=[r/b,n].join();return mesh(p,geos[k]??=new T.CylinderGeometry(r/b,1,1,n),c,x,y,z,b,h,b)}
function batch(p){
 let vertices=[],colors=[],v=new T.Vector3(),m=new T.Matrix4();p.updateWorldMatrix(true,true);let inv=p.matrixWorld.clone().invert();
 p.traverse(o=>{if(!o.isMesh)return;m.multiplyMatrices(inv,o.matrixWorld);let g=o.geometry,a=g.attributes.position,i=g.index,c=o.material.color;for(let j=0;j<(i?i.count:a.count);j++){v.fromBufferAttribute(a,i?i.getX(j):j).applyMatrix4(m);vertices.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b)}})
 p.clear();let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();p.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true})))
}
const shadowMat=new T.MeshBasicMaterial({color:0x183a40,transparent:true,opacity:.23,depthWrite:false}),disc=new T.CircleGeometry(1,20);
function shade(p,x,z,r){let o=mesh(p,disc,shadowMat,x,.021,z,r,r*.75,1);o.rotation.x=-PI/2;return o}
const wood=0x8c503a,ink=0x233555,gold=0xffad27,red=0xe34138,cream=0xffefc6,teal=0x04caba;

// A camera-relative shoulder offset keeps both items outside the facial silhouette.
function placeRelic(o,pos,yaw,side,t){
 const c=cos(yaw),s=sin(yaw);
 o.position.set(pos.x+side*1.03*c+.22*s,pos.y+1.52+.12*sin(3*t+side),pos.z-side*1.03*s+.22*c)
}

function hero(){
 const p=group(),body=group(p),legs=[],arms=[];
 for(const side of [-1,1]){
  const leg=group(p,side*.159,.54,0);legs.push(leg);
  cyl(leg,ink,0,-.19,0,.133,.11,.39);
  ball(leg,wood,0,-.41,.039,.155,.14,.23);
  batch(leg)
 }
 cyl(body,0x137ba3,0,.8,0,.25,.39,.69);cyl(body,gold,0,.51,0,.39,.4,.077);
 ball(body,0xffbd87,0,1.46,0,.438,.46,.437,2);ball(body,0x422936,0,1.49,-.13,.478,.48,.401);
 for(let i of [-1,1]){ball(body,ink,i*.154,1.455,.398,.045,.076,.036);ball(body,0x623029,i*.384,1.57,.14,.107,.194,.13)}
 ball(body,red,0,1.13,0,.43,.141,.403);box(body,red,.2,.91,-.45,.19,.56,.05).rotation.z=.34;
 ball(body,gold,0,1.84,-.054,.49,.39,.49);cyl(body,0xf4851b,0,1.756,0,.516,.522,.163,24);ball(body,cream,0,2.24,-.08,.14);
 box(body,wood,0,.815,-.333,.5,.5,.25);
 box(body,0xd38739,0,.94,-.465,.51,.22,.07);
 box(body,gold,0,.87,-.511,.152,.152,.04).rotation.z=PI/4;
 box(body,teal,0,.87,-.539,.096,.096,.025).rotation.z=PI/4;
 batch(body);
 // Anchor the body at the belt and each sleeve at the shoulder.
 body.children[0].geometry.translate(0,-.54,0);
 body.position.y=.54;
 for(const side of [-1,1]){
  const arm=group(body,side*.36,.46,0);arms.push(arm);
  ball(arm,0x157c98,0,-.18,0,.145,.27,.15);
  ball(arm,0xffbd81,side*.01,-.39,.046,.128);
  batch(arm)
 }
 let previous=-1,run=0,lift=0,glide=0;
 function animateHero(t,walking,air,flight,attack){
  const dt=previous<0?1/60:Math.min(.1,Math.max(0,t-previous));
  previous=t;
  const blend=1-Math.exp(-dt*17);
  run+=((walking&&!air&&!flight?1:0)-run)*blend;
  lift+=((air&&!flight?1:0)-lift)*blend;
  glide+=((flight?1:0)-glide)*blend;
  const stride=sin(t*12)*run,sway=cos(t*12)*run;
  const breath=.013*sin(t*3.1)*(1-run);
  const recoil=attack>0?Math.sin(PI*Math.min(1,attack/.52))**3:0;
  const hipX=.042*sway,hipY=.54+stride*stride*.076;
  body.position.set(hipX,hipY+breath-.048*recoil,-.044*recoil);
  body.rotation.set(.092*run+.105*lift+.37*glide-.158*recoil,
                    -.115*stride+.132*recoil,
                    -.048*sway+.077*glide*sin(t*4.25));
  for(let i=0;i<2;i++){
   const side=i*2-1,leg=legs[i],arm=arms[i];
   leg.position.set(side*.159+hipX,hipY+.016*side*sway,0);
   leg.rotation.set(.73*side*stride+lift*(side*.61-.11)+glide*(.54+.12*side*sin(t*5)),
                    .048*side*lift,side*(.14*lift+.095*glide+.1*recoil));
   arm.rotation.set(-.68*side*stride-.62*lift-.11*glide-1.22*recoil,0,
                    side*(.07+.085*run+.44*lift+1.37*glide+.28*recoil))
  }
 }
 return {p,body,legs,animateHero}
}

// Validate saved drops before creating any meshes, including for older saves.
function readLoot(state){
 const drops=[];
 if(Array.isArray(state.pendingLoot))for(const row of state.pendingLoot){
  if(!Array.isArray(row)||row.length!==3)continue;
  const [x,z,n]=row;
  if(Number.isFinite(x)&&Math.abs(x)<=100&&Number.isFinite(z)&&Math.abs(z)<=100&&
     (n===1||n===2||n===5))drops.push([x,z,n]);
  if(drops.length===100)break;
 }
 state.pendingLoot=drops;
 return drops;
}

// One faceted comb per creature. Draw the gold blade first so it survives to the last hit.
// Broken facets from simultaneous hits share one short-lived, fixed-size spark buffer.
function createCrests(){
 const list=[],shards=[],buffer=new T.BufferGeometry();
 const points=new T.BufferAttribute(new Float32Array(9*192),3).setUsage(T.DynamicDrawUsage);
 buffer.setAttribute('position',points);buffer.setDrawRange(0,0);
 const burst=new T.Mesh(buffer,new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}));
 burst.name='Kristallgnistor';burst.frustumCulled=false;burst.visible=false;scene.add(burst);
 function split(o,first,last){
  o.updateWorldMatrix(true,false);
  const a=o.geometry.attributes.position;
  for(let i=first;i<last&&shards.length<192;i+=3){
   const tri=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(a,i+j).applyMatrix4(o.matrixWorld));
   const center=tri[0].clone().add(tri[1]).add(tri[2]).multiplyScalar(1/3);
   for(const v of tri)v.sub(center);
   const phi=i*2.4;
   shards.push({tri,center,age:0,dx:cos(phi)*2,dy:1.55+sin(phi*4),dz:sin(phi)*2})
  }
 }
 function attach(parent,shape,max,hp,y){
  const vertices=[],colors=[];
  const shell=shape==='shell',leaf=shape==='leaf';
  const rim=shell?[[0,0],[-.18,.24],[-.18,.37],[-.11,.41],[-.065,.39],[0,.46],[.065,.39],[.11,.41],[.18,.37],[.18,.24]]:
   leaf?[[0,0],[-.15,.18],[-.14,.36],[0,.56],[.14,.36],[.15,.18]]:
   [[0,0],[-.14,.19],[-.07,.2],[-.13,.3],[-.1,.46],[0,.63],[.12,.36],[.052,.32],[.14,.28],[.1,.13]];
  for(let i=0;i<max;i++){
   const side=max===2?(i?1:-1):[0,-1,1][i],a=side*(max===2?.37:.56);
   const point=(x,h,d=0)=>[side*.17+x*cos(a)+h*sin(a),h*cos(a)-x*sin(a),d];
   const color=new T.Color(!i?0xffbe28:shell?0x65efff:leaf?0x98ff54:0xbb9aff);
   for(let j=0;j<rim.length;j++){
    vertices.push(...point(...rim[j]),...point(...rim[(j+1)%rim.length]),...point(0,.22,.11));
    const shade=color.clone().multiplyScalar(j<rim.length/2?.55:1);
    colors.push(...shade.toArray(),...color.toArray(),1,.98,.85)
   }
  }
  const geo=new T.BufferGeometry(),stride=rim.length*3;
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const o=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  o.name='Kristallkam';o.position.y=y;o.userData.crest=shape;parent.add(o);
  let count=max;
  function set(value,hit=false){
   if(hit&&value<count)split(o,value*stride,count*stride);
   count=value;geo.setDrawRange(0,count*stride);o.visible=count>0;
   o.scale.setScalar(1)
  }
  set(hp);
  list.push({o,animate(t){
   if(count===1)o.scale.setScalar(1.09+.085*sin(t*5))
  }});
  return set
 }
 function faceCamera(){
  for(const {o} of list){
   if(!o.visible)continue;
   const parent=o.parent,v=parent.position;
   o.rotation.y=Math.atan2(camera.position.x-v.x,camera.position.z-v.z)-parent.rotation.y
  }
 }
 function clear(){shards.length=0;burst.visible=false;buffer.setDrawRange(0,0)}
 function update(dt,t){
  for(const crest of list)crest.animate(t);
  if(!shards.length){burst.visible=false;return}
  let k=0;
  for(let i=shards.length-1;i>=0;i--){
   const s=shards[i],a=Math.max(0,(s.age+=dt)-.09);
   if(a>=.28){shards.splice(i,1);continue}
   const size=(1-a/.28)**2,c=s.center;
   for(const v of s.tri)points.setXYZ(k++,c.x+a*s.dx+v.x*size,c.y+a*(s.dy-a*5)+v.y*size,c.z+a*s.dz+v.z*size)
  }
  buffer.setDrawRange(0,k);points.needsUpdate=true;burst.visible=k>0
 }
 return {attach,update,faceCamera,clear}
}
