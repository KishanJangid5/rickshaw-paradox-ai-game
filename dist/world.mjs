import * as THREE from './vendor/three.module.min.js';
import {GRID,LIMIT} from './engine.mjs';
const C={road:0x314951,side:0xb3b2a0,edge:0x989f92,mark:0xf5d99c,white:0xe0d9bc,dark:0x13252d,gold:0xffc64d,cyan:0x74f6e0};
const boxGeo=new THREE.BoxGeometry(1,1,1),cylGeo=new THREE.CylinderGeometry(1,1,1,12),coneGeo=new THREE.ConeGeometry(1,1,9),sphereGeo=new THREE.IcosahedronGeometry(1,1);
const mats=new Map();
function mat(color,rough=.83,metal=.02,em=0){let k=[color,rough,metal,em].join(',');if(!mats.has(k))mats.set(k,new THREE.MeshLambertMaterial({color,emissive:em?color:0x000000,emissiveIntensity:em}));return mats.get(k)}
const O=new THREE.Object3D();
function mulberry(a){return ()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const rnd=mulberry(27391),pick=a=>a[Math.floor(rnd()*a.length)],ran=(a,b)=>a+(b-a)*rnd();
class Builder{
 constructor(scene){this.scene=scene;this.batches=new Map()}
 mesh(geo,m,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0){
 let key=geo.uuid+m.uuid, b=this.batches.get(key);if(!b){b={geo,m,trans:[]};this.batches.set(key,b)}
 O.position.set(x,y,z);O.scale.set(sx,sy,sz);O.rotation.set(rx,ry,rz);O.updateMatrix();b.trans.push(O.matrix.clone())
 }
 box(x,y,z,sx,sy,sz,c,ry=0,em=0){this.mesh(boxGeo,mat(c,.82,.02,em),x,y,z,sx,sy,sz,ry)}
 cyl(x,y,z,sx,sy,sz,c,ry=0){this.mesh(cylGeo,mat(c),x,y,z,sx,sy,sz,ry)}
 sphere(x,y,z,sx,sy,sz,c){this.mesh(sphereGeo,mat(c),x,y,z,sx,sy,sz)}
 cone(x,y,z,sx,sy,sz,c){this.mesh(coneGeo,mat(c),x,y,z,sx,sy,sz)}
 finish(){for(const b of this.batches.values()){let im=new THREE.InstancedMesh(b.geo,b.m,b.trans.length);b.trans.forEach((m,i)=>im.setMatrixAt(i,m));im.instanceMatrix.needsUpdate=true;im.computeBoundingSphere();this.scene.add(im)}}
}
function mesh(geo,m,x,y,z,rx=0,ry=0,rz=0){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o}
function part(g,geo,m,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){const m0=mesh(geo,m,x,y,z,rx,ry,rz);m0.scale.set(sx,sy,sz);g.add(m0);return m0}
function sign(scene,text,x,y,z,w,color=0xffdf99,background=0x21404b){
 const cn=document.createElement('canvas');cn.width=256;cn.height=96;const ctx=cn.getContext('2d');ctx.fillStyle='#'+background.toString(16).padStart(6,'0');ctx.fillRect(0,0,256,96);ctx.strokeStyle='#efd28b';ctx.lineWidth=5;ctx.strokeRect(4,4,248,88);ctx.font='900 31px Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#'+color.toString(16).padStart(6,'0');ctx.fillText(text,128,50,232);const tex=new THREE.CanvasTexture(cn);tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide});scene.add(mesh(new THREE.PlaneGeometry(w,w*.375),m,x,y,z))
}
function tree(b,x,z,sz=1){b.cyl(x,.55*sz,z,.18*sz,1.1*sz,.18*sz,0x765d49);b.sphere(x,1.6*sz,z,.9*sz,1.05*sz,.85*sz,0x39836f);b.sphere(x-.24*sz,1.91*sz,z+.08*sz,.6*sz,.62*sz,.63*sz,0x71aa79)}
function streetLamp(b,x,z){b.cyl(x,1.27,z,.075,2.54,.075,0x203a41);b.box(x,2.56,z,.4,.08,.12,0x253a3e);b.box(x+.16,2.49,z,.35,.12,.3,0xffd98d,0,.9)}
function city(scene){
 const b=new Builder(scene);
 b.box(0,-.67,0,68,1.25,68,0x30454b);b.box(0,-.1,0,65,.22,65,C.road);
 // layered foundation and dark water ribbon
 b.box(0,-1.45,0,76,.22,76,0x17353f);
 b.box(0,-1.25,0,70,.16,70,0x43656a);
 for(let i=-2;i<=2;i++){
 const a=i*GRID;
 // raised outer road borders and fine road bands
 b.box(a,.017,0,5.6,.035,62,0x3d555d);
 b.box(0,.021,a,62,.035,5.6,0x3d555d);
 for(let j=-2;j<2;j++){
  let c=j*GRID+7;
  // single dashed line and side lane edge
  for(let k=-1;k<=1;k++){b.box(a,.052,c+k*1.9,.13,.018,.86,C.mark);b.box(c+k*1.9,.052,a,.86,.018,.13,C.mark)}
  for(const offset of [-2.65,2.65]){b.box(a+offset,.04,c,.08,.02,7.7,0x7f9190);b.box(c,.04,a+offset,7.7,.02,.08,0x7f9190)}
  if(rnd()<.85){b.box(a+.85,.044,c+ran(-2,2),1.35,.014,2.8,0x344a55,ran(-.15,.12));b.box(c+ran(-2,2),.044,a-.8,2.7,.014,1.1,0x344a55,ran(-.13,.13))}
 }
 }
 // intersections, zebra strips and painted junction rings
 for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){
  let px=x*GRID,pz=z*GRID;
  b.box(px,.054,pz,5.5,.015,5.5,0x3d555d);
  for(let k=-2;k<=2;k++){for(const side of [-1,1]){
   b.box(px+k*.73,.064,pz+side*3.55,.37,.015,.92,C.white);
   b.box(px+side*3.55,.064,pz+k*.73,.92,.015,.37,C.white);
  }}
  if((x+z)%2===0){b.box(px,.065,pz,1.05,.02,1.05,0x526f73,Math.PI/4)}
 }
 let colors=[0xe7b477,0xf1c69b,0xbad3cb,0xd87b71,0x8db6c1,0xe5a067,0xaccb9a,0xf3d7a4];
 let names=["CHAI","DAK GHAR","MASALA","LOTUS MART","GULMOHAR","BOOKS","METRO","CUTTING CHAI","PUNE CAFE","PARCELS","BANYAN","BAZAAR","TULSI","LASSI","MITHAI","RIVER STOP"];
 // Four-by-four handmade city blocks. Every building is procedural original geometry.
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const x=-21+i*14,z=-21+j*14,id=i*4+j,park=(id===5||id===10||id===14);
  b.box(x,.12,z,8.1,.24,8.1,C.side);
  b.box(x,.22,z,7.7,.16,7.7,park?0x7aa28d:0xc2beb0);
  // alternating cobbled path, curb cut.
  for(let k=-3;k<=3;k++){b.box(x+k*1.02,.31,z+3.58,.82,.035,.35,0xd9c8a5);b.box(x-3.58,.31,z+k*1.02,.35,.035,.82,0xd9c8a5)}
  if(park){
   b.box(x,.33,z,5.6,.11,5.6,0x7fac87);
   b.box(x,.40,z,5.6,.06,1.0,0xd9c8a1);b.box(x,.4,z,1.0,.06,5.6,0xd9c8a1);
   tree(b,x-1.8,z-1.8,1.2);tree(b,x+1.8,z+1.9,1.35);tree(b,x+1.9,z-1.8,1);
   b.cyl(x,.45,z,.8,.2,.8,0xd2c6a8);b.cyl(x,.6,z,.6,.18,.6,0x387d91);b.cyl(x,.85,z,.085,.7,.085,0xdce4cd);
   for(const q of [-1,1]){b.box(x+q*2.9,.58,z,.85,.16,.25,0x955f40);b.box(x+q*2.9,.47,z,.68,.25,.13,0x5b5550)}
  }else{
   // two tone shop house, terrace details
   const h=ran(2.4,5.0),w=ran(4.4,5.7),d=ran(4.1,5.3),bx=x+ran(-.45,.4),bz=z-.38;
   const wall=colors[id%colors.length],facade=colors[(id+3)%colors.length];
   b.box(bx,h/2+.29,bz,w,h,d,wall);b.box(bx,h+.34,bz,w+.35,.2,d+.35,0x586b68);
   b.box(bx,h+.48,bz,w+.22,.12,d+.22,0xe9be8c);
   b.box(bx,h+.74,bz-d*.43,w,.48,.17,0x577579);b.box(bx-w*.46,h+.74,bz,.17,.48,d,0x577579);b.box(bx+w*.46,h+.74,bz,.17,.48,d,0x577579);
   // coloured shop front, covered veranda and golden windows facing the camera
   b.box(bx,.94,bz+d/2+.03,w,.96,.10,facade);
   b.box(bx,1.02,bz+d/2+.09,w*.53,1.0,.11,0x253f48);
   b.box(bx-w*.32,.82,bz+d/2+.10,.82,.78,.11,0x4b777b);
   b.box(bx+w*.32,.82,bz+d/2+.10,.82,.78,.11,0x4b777b);
   b.box(bx,1.55,bz+d/2+.45,w+.32,.18,.95,id%2?0xd16c52:0x3b8d85);
   for(let k=0;k<5;k++){b.box(bx-w*.4+k*w*.2,1.66,bz+d/2+.45,w*.10,.035,1.0,0xf8d9ac)}
   for(let floor=0;floor<Math.max(1,Math.floor((h-1.6)/1.1));floor++){
    const y=2.05+floor*1.05;
    for(let k=-1;k<=1;k++){
     b.box(bx+k*w*.3,y,bz+d/2+.025,.72,.65,.07,0x33515b);
     b.box(bx+k*w*.3,y,bz+d/2+.075,.51,.44,.07,id%3?0xf8dca0:0x70a2b0,0,id%3?.24:0);
     b.box(bx+k*w*.3,y-.36,bz+d/2+.11,.9,.1,.22,0xe4b58c);
    }
    for(const k of [-1,1]){b.box(bx+w/2+.03,y,bz+k*d*.25,.065,.69,.72,0x355862);b.box(bx+w/2+.07,y,bz+k*d*.25,.05,.44,.5,0xc9d8cc)}
   }
   sign(scene,names[id],bx,1.85,bz+d/2+.10,w*.79,id%2?0xffdda8:0xfff1bf,id%2?0x7d443b:0x25515a);
   // rooftop water tank, solar panel or small terrace garden
   if(id%3===0){b.cyl(bx+.95,h+.94,bz-.84,.64,.92,.64,0x253c42);b.cyl(bx+.95,h+1.43,bz-.84,.68,.12,.68,0x1c323a);for(let k=0;k<3;k++)b.cyl(bx+.95,h+.65+k*.24,bz-.84,.66,.045,.66,0x516a6e)}
   else if(id%3===1){b.box(bx+.6,h+.7,bz-.7,2.0,.12,1.37,0x245968);for(let k=0;k<3;k++)b.box(bx-.02+k*.62,h+.78,bz-.7,.5,.03,1.17,0x498a9a)}
   else {b.box(bx+.9,h+.7,bz+.9,1.1,.4,.8,0xaa6f4c);b.sphere(bx+.9,h+1.1,bz+.9,.54,.46,.48,0x538d70)}
   if(id%2===0)tree(b,x-3.0,z+2.5,.78);
   // small bollards at sidewalk, roadside potted plants
   b.cyl(x+3.2,.40,z+3.05,.15,.33,.15,0x935e4a);b.sphere(x+3.2,.7,z+3.05,.27,.34,.28,0x497f65)
  }
  streetLamp(b,x-3.6,z-3.4);
  streetLamp(b,x+3.6,z+3.4);
 }
 // Outer landscaping with boundary poles, tiny bright banners
 for(let k=-3;k<=3;k++){
  tree(b,k*9.0,-32.2,.78);tree(b,k*9.0,32.2,.8);if(k!==0){tree(b,32.1,k*9,.85);tree(b,-32.1,k*9,.85)}
  b.box(k*9,.08,-34.3,2.8,.08,.4,0xd1aa6f);b.box(k*9,.08,34.3,2.8,.08,.4,0xd1aa6f);
 }
 b.finish();
 // Deliberately soft ambient contact shadows. Shadow texture is procedural.
}
function vehicle(ghost=false,id=0){
 const group=new THREE.Group();const gm=ghost?new THREE.MeshStandardMaterial({color:id%3===0?0xb0caff:0x78f6de,emissive:id%3===0?0x648cfc:0x41d9bc,emissiveIntensity:.8,transparent:true,opacity:.63,depthWrite:false,roughness:.45}):null;
 const m=(c,r=.7,me=.01,e=0)=>ghost?gm:mat(c,r,me,e);
 // front oriented toward +Z. Three-wheel silhouette.
 part(group,boxGeo,m(0x1e726a),0,.45,0,1.32,.64,2.18);
 part(group,boxGeo,m(0xf6bb3e),0,.82,.53,1.15,.48,1.14);
 part(group,boxGeo,m(0xffcf5f),0,1.78,-.34,1.52,.22,1.66);
 part(group,boxGeo,m(0x193c40),0,1.25,-.36,1.30,.84,1.37);
 // Green panels and gold pillars
 part(group,boxGeo,m(0x207b71),-.65,.92,-.38,.13,.61,1.45);
 part(group,boxGeo,m(0x207b71),.65,.92,-.38,.13,.61,1.45);
 for(const x of [-.62,.62]){part(group,boxGeo,m(0xfdbd38),x,1.38,.31,.115,.78,.13);part(group,boxGeo,m(0xfdbd38),x,1.39,-1.0,.10,.72,.10)}
 const glass=ghost?gm:new THREE.MeshStandardMaterial({color:0x8dd6de,roughness:.24,metalness:.1,transparent:true,opacity:.77});
 part(group,boxGeo,glass,0,1.32,.43,1.03,.63,.085,-.13);
 // luggage parcel on back roof, top stripe
 part(group,boxGeo,m(0xe9b470),0,1.96,-.69,.85,.27,.53);
 part(group,boxGeo,m(0xffe19b),0,2.10,-.68,.10,.03,.55);
 part(group,boxGeo,m(0xffdf7d),0,.77,1.12,.40,.23,.10,0,0,0);
 part(group,boxGeo,m(0xffecaa,.5,.1,.8),0,.86,1.20,.34,.18,.07);
 part(group,boxGeo,m(0xde5d51,.55,.05,.5),-.45,.64,-1.12,.21,.15,.08);
 part(group,boxGeo,m(0xde5d51,.55,.05,.5),.45,.64,-1.12,.21,.15,.08);
 for(const x of [-.72,.72]){
  part(group,cylGeo,m(0x172a31),x,.34,-.68,.35,.25,.35,0,0,Math.PI/2);
  part(group,cylGeo,m(0x889b97),x*1.16,.34,-.68,.16,.035,.16,0,0,Math.PI/2);
 }
 part(group,cylGeo,m(0x172a31),0,.31,.95,.32,.22,.32,0,0,Math.PI/2);
 part(group,boxGeo,m(0xffc64d),0,.65,1.03,.42,.23,.72);
 // luminous ring around ghosts, warm marker under player
 const ring=mesh(new THREE.TorusGeometry(1.38,.055,8,36),new THREE.MeshBasicMaterial({color:ghost?0x75fae3:0xffd36c,transparent:true,opacity:ghost?.5:.8,depthWrite:false}),0,.085,0,Math.PI/2);ring.scale.set(1,1.08,1);group.add(ring);
 const shadow=mesh(new THREE.CircleGeometry(1.5,28),new THREE.MeshBasicMaterial({color:ghost?0x74eac7:0x071722,transparent:true,opacity:ghost?.15:.32,depthWrite:false}),0,.077,0,-Math.PI/2);shadow.scale.set(.95,1.08,1);group.add(shadow);
 group.userData={gm,ring};return group
}
export class World{
 constructor(holder){
  this.holder=holder;this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0x1a3946);
  this.camera=new THREE.OrthographicCamera(-40,40,40,-40,.1,350);
  this.camera.position.set(0,105,55);this.camera.lookAt(0,0,0);
  const renderer=this.renderer=new THREE.WebGLRenderer({antialias:false,alpha:false,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.35));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.17;
  holder.appendChild(renderer.domElement);
  this.scene.add(new THREE.HemisphereLight(0xc2f5fe,0x8d6041,2.4));
  const sun=new THREE.DirectionalLight(0xffdda1,2.75);sun.position.set(-35,65,28);this.scene.add(sun);
  const fill=new THREE.DirectionalLight(0x83d7ed,.65);fill.position.set(25,35,-45);this.scene.add(fill);
  city(this.scene);
  this.player=vehicle();this.scene.add(this.player);
  this.ghostMeshes=new Map();this.trails=new Map();
  this.target=new THREE.Group();this.ring=mesh(new THREE.TorusGeometry(2.04,.115,12,54),new THREE.MeshBasicMaterial({color:0xffd672,transparent:true,opacity:.85,depthWrite:false}),0,.12,0,Math.PI/2);this.target.add(this.ring);
  this.marker=mesh(new THREE.CylinderGeometry(.95,1.65,4.8,24,1,true),new THREE.MeshBasicMaterial({color:0xffc952,transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false}),0,2.4,0);this.target.add(this.marker);
  this.markerHalo=mesh(new THREE.CircleGeometry(2.15,40),new THREE.MeshBasicMaterial({color:0xffc952,transparent:true,opacity:.18,depthWrite:false}),0,.082,0,-Math.PI/2);this.target.add(this.markerHalo);
  this.parcel=new THREE.Group();part(this.parcel,boxGeo,mat(0xffc65b,.68,.03,.3),0,0,0,.9,.78,.9);part(this.parcel,boxGeo,mat(0x925c32),0,.415,0,.17,.045,.93);part(this.parcel,boxGeo,mat(0x925c32),0,0,.463,.17,.79,.035);this.parcel.position.y=3.5;this.target.add(this.parcel);
  const pointer=mesh(new THREE.ConeGeometry(.26,.7,8),new THREE.MeshBasicMaterial({color:0xffda76}),0,4.65,0,Math.PI);this.target.add(pointer);
  this.scene.add(this.target);
  // Light rain: sparse translucent strokes in world space.
  this.rainCount=120;this.rainData=new Float32Array(this.rainCount*6);this.rainDrops=[];
  for(let i=0;i<this.rainCount;i++)this.rainDrops.push({x:ran(-35,35),z:ran(-35,35),y:ran(1,24),v:ran(8,16)});
  this.rainGeo=new THREE.BufferGeometry();this.rainGeo.setAttribute('position',new THREE.BufferAttribute(this.rainData,3));this.rain=new THREE.LineSegments(this.rainGeo,new THREE.LineBasicMaterial({color:0xb8e8f0,transparent:true,opacity:.14,depthWrite:false}));this.rain.frustumCulled=false;this.scene.add(this.rain);
  this.resize();this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(holder);
 }
 resize(){const w=Math.max(1,this.holder.clientWidth),h=Math.max(1,this.holder.clientHeight),touch=matchMedia('(pointer:coarse)').matches||w<=680;const top=touch?150:82,bottom=touch?145:52;
  const scale=Math.max(.75,Math.min((w-12)/74,(h-top-bottom)/64)),halfW=w/(2*scale),halfH=h/(2*scale),shift=(top-bottom)/(2*scale);
  this.camera.left=-halfW;this.camera.right=halfW;this.camera.top=halfH+shift;this.camera.bottom=-halfH+shift;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false)
 }
 reset(){for(const [,v] of this.ghostMeshes)this.scene.remove(v);for(const [,v]of this.trails){this.scene.remove(v);v.geometry.dispose();v.material.dispose()}this.ghostMeshes.clear();this.trails.clear();}
 update(game,dt,visualTime){
  let p=game.p;this.player.position.set(p.x,.04,p.z);this.player.rotation.y=p.angle;
  this.player.visible=!(game.inv>0&&Math.floor(game.inv*10)%2===0);
  const s=game.boost>0?1.08:1;this.player.scale.set(s,1,s);
  this.target.position.set(game.target.x,0,game.target.z);this.ring.scale.setScalar(1+.07*Math.sin(visualTime*5));this.parcel.position.y=3.3+.25*Math.sin(visualTime*3.2);this.parcel.rotation.y=visualTime*.8;this.markerHalo.material.opacity=.16+.07*Math.sin(visualTime*4);
  for(const g of game.ghosts){
   let v=this.ghostMeshes.get(g.id);if(!v){v=vehicle(true,g.id);this.ghostMeshes.set(g.id,v);this.scene.add(v);
    const pts=g.route.filter((_,i)=>i%3===0).map(v=>new THREE.Vector3(v.x,.086,v.z));if(pts.length>1){let ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x7eeddf,transparent:true,opacity:.25,depthWrite:false}));this.scene.add(ln);this.trails.set(g.id,ln)}
   }
   v.visible=g.active;v.position.set(g.x,.05,g.z);v.rotation.y=g.angle;if(v.userData.gm)v.userData.gm.opacity=.56*g.opacity;v.userData.ring.material.opacity=.55*g.opacity;
  }
  this.rainDrops.forEach((r,i)=>{r.y-=r.v*dt;r.x+=dt*.9;if(r.y<.3){r.y=ran(14,24);r.x=ran(-35,35);r.z=ran(-35,35)}let j=i*6;this.rainData[j]=r.x;this.rainData[j+1]=r.y;this.rainData[j+2]=r.z;this.rainData[j+3]=r.x-.12;this.rainData[j+4]=r.y+.65;this.rainData[j+5]=r.z+.1});this.rainGeo.attributes.position.needsUpdate=true;
  this.renderer.render(this.scene,this.camera)
 }
}
