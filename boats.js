// Two clinker-built boats. One vertex-coloured mesh per hull, rig and sails.
function createBoats(){
 const M = new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
 function build(x,z,yaw,accent){
  const vertices=[],colors=[];
  const timber=0x9c5630,oak=0xd2904c,cream=0xffefca,navy=0x183952;
  function tri(a,b,c,tint){
   vertices.push(...a,...b,...c);
   const v=new THREE.Color(tint);
   for(let j=0;j<3;j++)colors.push(v.r,v.g,v.b);
  }
  function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
  // Swept stem and stern, broad amidships.
  const stations=[[-2.65,.025],[-2,.65],[-1,.91],[0,.94],[1,.8],[2,.45],[2.65,.015]];
  const bands=[[-.42,.27,navy],[.12,.73,0x793d29],[.3,.86,timber],[.48,.93,oak],[.62,1,accent],[.8,1.02,cream],[.88,1.02,oak]];
  function edge(i,j,s){
   const [u,w]=stations[i],[v,r]=bands[j];
   return [u*(.87+.15*v),v+.032*u*u,s*w*r];
  }
  for(let i=0;i<stations.length-1;i++){
   for(const s of [-1,1])for(let j=0;j<bands.length-1;j++)
    quad(edge(i,j,s),edge(i+1,j,s),edge(i+1,j+1,s),edge(i,j+1,s),bands[j][2]);
   quad(edge(i,6,1),edge(i+1,6,1),edge(i+1,6,-1),edge(i,6,-1),i%2?oak:timber);
  }
  function spar(ax,ay,bx,by,r,tint){
   const pt=(u,v,k)=>[u-r*Math.sin(k)*Math.sign(by-ay),v+r*Math.sin(k)*Math.sign(bx-ax),r*Math.cos(k)];
   for(let i=0;i<6;i++){
    let a=i*Math.PI/3,b=(i+1)*Math.PI/3;
    quad(pt(ax,ay,a),pt(ax,ay,b),pt(bx,by,b),pt(bx,by,a),tint)
   }
  }
  spar(.34,.8,.34,6.52,.075,timber);
  spar(-2.28,1.65,.39,1.65,.055,navy);
  function sail(start,end,base,height,jib){
   const pt=(u,v)=>[start+(end-start)*u*(1-v),base+height*v,.44*Math.sin(u*Math.PI)*(1-v)];
   for(let j=0;j<8;j++)for(let i=0;i<5;i++){
    const a=i/5,b=(i+1)/5,c=j/8,d=(j+1)/8;
    const tint=jib?(j===1?accent:cream):j===1||j===6?accent:j%2?cream:0xffe6b7;
    quad(pt(a,c),pt(b,c),pt(b,d),pt(a,d),tint);
   }
  }
  sail(.23,-2.2,1.7,4.27,false);
  sail(.49,2.52,1.44,4.07,true);
  tri([.34,6.5,0],[.34,6.04,0],[-1,6.35,.17],accent);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const hull=new THREE.Mesh(g,M);hull.position.set(x,-.67,z);hull.rotation.order='YXZ';hull.rotation.y=yaw;
  scene.add(hull);return hull
 }
 const red=build(6,-35,-.28,0xe83936),blue=build(-36,10,1.3,0x197cba);
 function rock(h,t,yaw){
  h.position.y=-.67+.095*Math.sin(t*1.6)+.035*Math.sin(t*3.1);
  h.rotation.set(.105*Math.sin(t*1.21),yaw+.08*Math.sin(t*.38),.044*Math.cos(t*1.56),'YXZ')
 }
 return function animateBoats(seconds,quality){
  rock(red,seconds,-.28);rock(blue,seconds+3.1,1.3)
 }
}
