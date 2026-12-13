// One dynamic mesh for the entire flock. Local forward is +Z.
function createGulls(){
 const {sin,cos}=Math, verts=[], colors=[], tint=new THREE.Color();
 const white=0xfff9df, silver=0x9ebdd0, slate=0x263957;
 function triangle(a,b,c,color){
  tint.setHex(color);
  for(const v of [a,b,c]){verts.push(v);colors.push(tint.r,tint.g,tint.b)}
 }
 function quad(a,b,c,d,color){triangle(a,b,c,color);triangle(a,c,d,color)}
 // A tapered breast, neck, head and short golden bill.
 const hull=[[-.42,.022,.035,.04],[-.07,0,.135,.12],[.15,.016,.119,.114],
             [.26,.084,.093,.092],[.34,.075,.05,.045],[.475,.05,.003,.003]];
 let last;
 for(let j=0;j<hull.length;j++){
  const [z,y,w,h]=hull[j], row=[];
  for(let i=0;i<6;i++)row.push([w*cos(i*Math.PI/3),y+h*sin(i*Math.PI/3),z]);
  if(last)for(let i=0;i<6;i++){
   const k=(i+1)%6;
   quad(last[i],last[k],row[k],row[i],j===5?0xffaf21:j<3&&i<3?silver:white)
  }
  last=row
 }
 for(const s of [-1,1]){
  triangle([0,0,-.17],[.17*s,.04,-.54],[0,.055,-.5],white);
  triangle([s*.094,.08,.23],[s*.094,.137,.25],[s*.094,.094,.291],slate)
 }
 const fixed=verts.length;
 // Width, forward edge, trailing edge and colour of each wing panel.
 const panels=[[.05,.14,-.11,white],[.38,.18,-.16,white],[.6,.15,-.13,silver],
               [.86,.026,-.175,silver],[1.12,-.205,-.215,slate]];
 for(let i=1;i<panels.length;i++){
  const [x,f,b]=panels[i-1],[u,v,w,c]=panels[i];
  quad([x,0,f],[u,0,v],[u,0,w],[x,0,b],c)
 }
 const half=verts.length-fixed, stride=fixed+2*half, max=7;
 const points=new THREE.BufferAttribute(new Float32Array(max*stride*3),3).setUsage(THREE.DynamicDrawUsage);
 const shades=new Float32Array(points.array.length);
 for(let i=0;i<max;i++){
  shades.set(colors,i*stride*3);
  shades.set(colors.slice(fixed*3),(i*stride+fixed+half)*3)
 }
 const model=new THREE.BufferGeometry();
 model.setAttribute('position',points);
 model.setAttribute('color',new THREE.BufferAttribute(shades,3));
 const flock=new THREE.Mesh(model,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true,roughness:1}));
 flock.name='Vindö • fiskmåsar';flock.frustumCulled=false;scene.add(flock);
 const transform=new THREE.Matrix4(),rotation=new THREE.Euler(0,0,0,'YXZ'),v=new THREE.Vector3();
 function fly(seconds,quality){
  const count=quality===0?2:quality===2?7:4;
  model.setDrawRange(0,count*stride);
  for(let i=0;i<count;i++){
   const north=i%2===0,offset=i*1.72;
   const a=seconds*(north?.45:-.32)+offset+.52;
   const rx=(north?10:17)+i*.49,rz=(north?9:5)+i*.21;
   const x=rx*sin(a),z=(north?-25:12)+rz*cos(a);
   const phase=seconds*(12.8+i*.38)+offset;
   const effort=Math.max(0,Math.min(1,1.8*sin(seconds*1.32+offset)+.3));
   const y=(north?9:7.6)+.66*cos(2*a)+.24*sin(a*3+offset)-.045*effort*sin(phase);
   const yaw=Math.atan2(rx*cos(a),-rz*sin(a))+(north?0:Math.PI);
   rotation.set(.07*sin(2*a),yaw,north?.24:-.22);
   transform.makeRotationFromEuler(rotation).setPosition(x,y,z);
   // Wrist trails the shoulder on the upstroke. Longer glides between bursts.
   const arm=.19+effort*.66*sin(phase),tip=-.145+effort*.96*sin(phase-.73);
   const ca=cos(arm),sa=sin(arm),ct=cos(tip),st=sin(tip);
   for(let j=0;j<stride;j++){
    const [u,h,w]=verts[j>=fixed+half?j-half:j];
    if(j<fixed)v.set(u,h,w);
    else{
     const inner=Math.min(.48,u-.05),outer=Math.max(0,u-.53);
     v.set((j<fixed+half?1:-1)*(.05+inner*ca+outer*ct),.055+inner*sa+outer*st,w)
    }
    v.applyMatrix4(transform);points.setXYZ(i*stride+j,v.x,v.y,v.z)
   }
  }
  points.needsUpdate=true
 }
 fly(0,1);return fly
}
