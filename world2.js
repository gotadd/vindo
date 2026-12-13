const T=THREE,$=id=>document.getElementById(id),scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,135),renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true}),{sin,cos,PI,hypot}=Math;
const islands=[[0,0,9,'Vindhamn'],[-23,0,8,'Klangholmen'],[23,0,8,'Puffskäret'],[0,-24,8,'Fyrön'],[-23,-24,8,'Fågelskär'],[23,-24,8,'Soludden'],[-23,24,8,'Vindvalven'],[0,24,8,'Kronön'],[23,24,8,'Stjärnholmen']];
let seed=772,rand=()=>((seed=seed*16807%2147483647)/2147483647);
function group(parent=scene,x=0,y=0,z=0){let a=new T.Group();parent.add(a);a.position.set(x,y,z);return a}
const mats={},geos={},fixed=group(),occlude=[],solid=[];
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
scene.background=new T.Color(0xffefd0);scene.fog=new T.FogExp2(0xfff1d8,.016);
scene.add(new T.HemisphereLight(0xfffaff,0xb6d5f7,1.67));let sun=new T.DirectionalLight(0xffe6bc,2.2);sun.position.set(-25,40,18);scene.add(sun);
const sky=new T.Mesh(new T.SphereGeometry(110,32,20),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;
void main(){
 vec3 n=normalize(v);
 float h=max(n.y,0.);
 vec3 horizon=vec3(1.,.945,.84);
 vec3 c=mix(horizon,vec3(.39,.818,.98),smoothstep(-.025,.205,h));
 c=mix(c,vec3(.086,.395,.834),smoothstep(.06,.78,h));
 vec3 sunDir=normalize(vec3(-.48,.22,-1.));
 float d=length(n-sunDir);
 c=mix(c,vec3(1.,.817,.57),.48*(1.-smoothstep(.0,.68,d)));
 c+=vec3(.42,.34,.19)*(.007/(.007+d*d));
 c=mix(c,vec3(1.,1.,.924),1.-smoothstep(.043,.046,d));
 gl_FragColor=vec4(c,1.);
}`}));scene.add(sky)
const time={value:0},sea=new T.Mesh(new T.PlaneGeometry(230,230),new T.ShaderMaterial({uniforms:{t:time},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec2 p;
uniform float t;
void main(){
 // The grid has one slightly wider island at its centre.
 vec2 cell=vec2(23.,24.);
 vec2 centre=clamp(floor(p/cell+.5),-1.,1.)*cell;
 float coast=min(length(p)-9.,length(p-centre)-8.);
 vec3 eye=cameraPosition-vec3(p.x,-.67,-p.y);
 float range=length(eye);
 vec3 view=eye/max(.01,range);
 float detail=1.-smoothstep(10.,34.,range);
 vec2 swell=sin(vec2(dot(p,vec2(.63,.39)),dot(p,vec2(-.42,.97)))+vec2(.84,-.73)*t);
 vec2 ripples=sin(vec2(p.x*1.63+p.y*.85,p.y*5.79-p.x*.83)+swell.yx*1.9+vec2(.9,-1.58)*t);
 float wave=swell.x+.58*swell.y;
 float shine=ripples.y+.62*ripples.x+.32*wave;
 float depth=coast+.29*wave+.105*shine;
 vec3 water=mix(vec3(.39,.938,.833),vec3(.025,.743,.789),smoothstep(.5,4.2,depth));
 water=mix(water,vec3(.027,.391,.723),smoothstep(2.,13.,depth));
 water+=.019*wave+.013*shine*detail;
 // Thin breaking crests with a quieter intermittent second line.
 float front=coast-1.18-.24*sin(t*1.38+wave)-.115*wave-.11*shine;
 float foam=1.-smoothstep(.045,.215,abs(front));
 foam+=.47*(1.-smoothstep(.02,.105,abs(front-.58)))*smoothstep(.0,1.3,shine);
 water=mix(water,vec3(.94,1.,.97),.88*foam);
 float facing=dot(view.xz,normalize(vec2(.48,1.)));
 float glint=smoothstep(.72,.99,facing+.056*ripples.x);
 float fleck=smoothstep(1.63-.66*glint,2.1-.58*glint,shine);
 water=mix(water,vec3(1.,.989,.866),fleck*(.76*detail+.19));
 water+=vec3(.22,.15,.08)*glint;
 float haze=max(smoothstep(34.,82.,range),.47*(1.-smoothstep(.035,.22,view.y)));
 gl_FragColor=vec4(mix(water,vec3(.966,.952,.888),haze),1.);
}`}));
sea.rotation.x=-PI/2;sea.position.y=-.67;scene.add(sea)
const wood=0x8c503a,ink=0x233555,gold=0xffad27,red=0xe34138,cream=0xffefc6,teal=0x04caba;
function tree(x,z,s,pink){
 let p=group(scene,x,0,z);cyl(p,wood,0,1.2,0,.14,.32,2.5,8);
 if(pink){for(let j=0;j<7;j++){let a=j*2.4;ball(p,[0xfe879a,0xffb392,0xff657d][j%3],cos(a)*.94,2.5+j*.23,sin(a)*.94,1.22,1,1.24)}}else for(let j=0;j<4;j++)cyl(p,[0x126353,0x138061,0x209864,0x60b845][j],0,1.75+j*.79,0,.08,1.44-j*.23,2,9).rotation.y=j;
 batch(p);p.scale.setScalar(s);occlude.push(p);solid.push([x,z,.5]);shade(scene,x+.25,z,1.44*s)
}
const foliage=[group(),group(),group()];
for(let [x,z,r] of islands){
 cyl(fixed,0xf5c775,x,-.62,z,r,r+.75,1.22,64);cyl(fixed,z===24?(x===0?0xe19055:x<0?0x84cdac:0x9ca4ee):z<0&&x!==0?(x>0?0xe4c969:0x72bc78):0x91c94c,x,-.06,z,r-1.17,r-.65,.12,48);
 for(let i=0;i<64;i++){let a=i*2.4,b=r-.5-rand()*.25;ball(fixed,0xffda8c,x+b*cos(a),-.4,z+b*sin(a),.9,.38,.9,0)}
 for(let i=0;i<270;i++){let a=rand()*6.28,b=rand()*(r-1.6),u=b*cos(a),v=b*sin(a);
 if(Math.abs(u)<1.6||Math.abs(v)<1.5)continue;
 for(let j=-1;j<2;j++)cyl(foliage[i%3],i%2?0x61b537:0xc2dc45,x+u+j*.08,.14,z+v,.001,.064,.24+rand()*.19,4).rotation.z=-j*.44;
 if(i%3==0)ball(foliage[i%3],[cream,gold,0xf16a72][i%7%3],x+u,.31,z+v,.115,.1,.115,0)}
 for(let i=0;i<8;i++){let a=.51+i*PI/4,b=r-2.25;let clearing=x===0&&z===-24&&sin(a)>.8;tree(clearing?Math.sign(cos(a))*4.3:x+b*cos(a),clearing?-19.1:z+b*sin(a),.72+rand()*.51,i%3===0)}
 for(let i=0;i<14;i++){let a=.58+i*2.4;if(Math.min(Math.abs(sin(a)),Math.abs(cos(a)))<.24)continue;let u=x+r*cos(a),v=z+r*sin(a);ball(fixed,i%2?0x819398:0x526581,u,-.25,v,1.1,.5+rand(),1.1);solid.push([u,v,1])}
}
foliage.forEach(batch);
for(let axis of [0,1])for(let row of [-1,0,1])for(let side of [-1,1]){
 let p=group(fixed,axis?0:row*23,0,axis?row*24:0);p.rotation.y=axis?side*PI/2:side<0?0:PI;
 for(let j=0;j<=18;j++){let z=-7.45-j*.5;box(p,j%2?0xc38652:0xde9d60,0,-.077,z,3.18,.18,.476);
 if(j%4===0)for(let k of [-1.52,1.52]){cyl(p,wood,k,-.21,z,.113,.14,1.85);cyl(p,cream,k,.55,z,.13,.13,.13);if(j<16)box(p,wood,k,.44,z-1,.085,.09,2)}}
}
for(let i=0;i<44;i++){let a=rand()*6.28,d=49+rand()*29,x=d*cos(a),z=d*sin(a),h=2+rand()*12; cyl(fixed,0x526787,x,h*.34-1,z,2,5,h,7);ball(fixed,0x309575,x,h*.84-1,z,3,1.4,3);
 for(let j=0;j<4;j++)ball(fixed,0xfffbef,x+j*2.4,14+i%6*2,z,4,1+rand()*2.2,3)}
const tower=group(scene,0,0,-26);occlude.push(tower);solid.push([0,-26,2]);
for(let i=0;i<5;i++)cyl(tower,i%2?red:cream,0,.9+i*1.8,0,1.84-i*.17,2.01-i*.17,1.8,24);
for(let y of [2.8,5.8,8.85]){cyl(tower,ink,0,y,0,2.22-y*.09,2.22-y*.09,.2,24);for(let j=0;j<8;j++)ball(tower,ink,sin(j*PI/4)*(2.06-y*.095),y-.88,cos(j*PI/4)*(2.06-y*.095),.28,.45,.28)}
cyl(tower,ink,0,9.12,0,1.94,1.94,.27,24);
for(let j=0;j<12;j++){let a=j*PI/6;cyl(tower,ink,1.2*cos(a),10.18,1.2*sin(a),.055,.055,2)}
cyl(tower,red,0,11.86,0,.14,1.85,1.67,16);ball(tower,gold,0,12.88,0,.29);batch(tower);
const beacon=ball(scene,new T.MeshBasicMaterial({color:0x396083}),0,10.2,-26,1);
const beam=group(scene,0,10.2,-26);cyl(beam,new T.MeshBasicMaterial({color:0xfff397,transparent:true,opacity:.26,depthWrite:false}),0,0,24,4,.4,48).rotation.x=PI/2;
function marker(x,z){let p=group(scene,x,0,z);cyl(p,ink,0,.22,0,.49,.66,.44);cyl(p,gold,0,.47,0,.49,.49,.09);batch(p);return ball(scene,new T.MeshStandardMaterial({color:0x677694}),x,1.38,z,.48,.86,.48,0)}
let gems=[marker(-23,-3),marker(23,-3),marker(0,-4)];
let plate=cyl(scene,ink,3,.04,0,1,1,.08,32);cyl(fixed,gold,3,.012,0,1.17,1.17,.02,32)
let bells=[2,1,3].map((n,i)=>{let x=-26+i*3;let b=cyl(scene,ink,x,.74,0,.61,.8,1.48,7);for(let j=0;j<n;j++)cyl(fixed,gold,x,1.28-j*.33,0,.7+j*.04,.7+j*.04,.135,7);solid.push([x,0,1]);return b})
gems.push(marker(-23,-27.9),marker(23,-24),marker(-27,24),marker(0,20),marker(23,20));
batch(fixed);
function hero(){
 let p=group(),body=group(p),legs=[];
 for(let i of [-1,1]){let l=group(p,i*.159,.54,0);legs.push(l);cyl(l,ink,0,-.19,0,.133,.11,.39);ball(l,wood,0,-.41,.039,.155,.14,.23);batch(l);
 ball(body,0x157c98,i*.36,.82,0,.145,.27,.15);ball(body,0xffbd81,i*.37,.61,.046,.128)}
 cyl(body,0x137ba3,0,.8,0,.25,.39,.69);cyl(body,gold,0,.51,0,.39,.4,.077);
 ball(body,0xffbd87,0,1.46,0,.438,.46,.437,2);ball(body,0x422936,0,1.49,-.13,.478,.48,.401);
 for(let i of [-1,1]){ball(body,ink,i*.154,1.455,.398,.045,.076,.036);ball(body,0x623029,i*.384,1.57,.14,.107,.194,.13)}
 ball(body,red,0,1.13,0,.43,.141,.403);box(body,red,.2,.91,-.45,.19,.56,.05).rotation.z=.34;
 ball(body,gold,0,1.84,-.054,.49,.39,.49);cyl(body,0xf4851b,0,1.756,0,.516,.522,.163,24);ball(body,cream,0,2.24,-.08,.14);
 box(body,wood,0,.815,-.333,.5,.5,.25);box(body,0xd38739,0,.94,-.465,.51,.22,.07);box(body,gold,0,.87,-.511,.114,.135,.04);batch(body);return {p,body,legs}
}
