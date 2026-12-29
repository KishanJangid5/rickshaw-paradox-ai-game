// Pure deterministic gameplay engine. World positions are multiples of GRID for intersections.
export const GRID=14, LIMIT=28, DUR=60;
export const DIR={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]};
const same=(a,b)=>!!a&&!!b&&a[0]===b[0]&&a[1]===b[1];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
export const angleOf=d=>d?Math.atan2(d[0],d[1]):Math.PI/2;
export const DESTINATIONS=["CHAI CORNER","CITY POST","SPICE BAZAAR","METRO GATE","RAINY PLAZA","MONSOON MART","GULMOHAR CAFE","CLOCK TOWER","OLD BOOKSHOP","LOTUS MARKET","STATION EAST","TULSI CHOWK","BANYAN SQUARE","SUNSET POINT","PARCEL DEPOT","RIVER ROAD"];
export class Game {
 constructor(rng=Math.random){this.rng=rng;this.reset()}
 reset(){this.t=DUR;this.elapsed=0;this.score=0;this.deliveries=0;this.crashes=0;this.combo=0;this.maxCombo=0;this.p={x:0,z:0,dir:null,wanted:null,angle:Math.PI/2};this.ghosts=[];this.inv=0;this.boost=0;this.cooldown=0;this.route=[{t:0,x:0,z:0,angle:this.p.angle}];this.legStart=0;this.sampleClock=0;this.status="ready";this.events=[];this.target=this.nextTarget(true);return this}
 start(){this.status="playing"}
 steer(d){if(DIR[d])this.p.wanted=DIR[d];else if(Array.isArray(d)&&Object.values(DIR).some(k=>same(k,d)))this.p.wanted=d}
 activateBoost(){if(this.status==="playing"&&this.cooldown<=0){this.boost=1.65;this.cooldown=6;this.events.push({type:"boost"});return true}return false}
 nextTarget(first=false){
  const px=Math.round(this.p.x/GRID),pz=Math.round(this.p.z/GRID),opts=[];
  for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){let md=Math.abs(x-px)+Math.abs(z-pz);if(md>0&&md<=(first?1:Math.min(3,1+Math.floor(this.deliveries/3))))opts.push({x:x*GRID,z:z*GRID,name:DESTINATIONS[((x+2)*5+(z+2)+this.deliveries)%DESTINATIONS.length]})}
  const o=opts[Math.floor(this.rng()*opts.length)]||{x:0,z:0,name:"DAK DEPOT"};return o;
 }
 valid(d,x,z){return !!d&&!(x<=-LIMIT+1e-5&&d[0]<0||x>=LIMIT-1e-5&&d[0]>0||z<=-LIMIT+1e-5&&d[1]<0||z>=LIMIT-1e-5&&d[1]>0)}
 move(dt){
  const p=this.p,step=(this.boost>0?12.8:8.4)*dt;let d=p.dir,w=p.wanted;
  if(!d){if(w&&this.valid(w,p.x,p.z)){p.dir=d=w;p.wanted=null}else return}
  if(w&&same(w,[-d[0],-d[1]])){p.dir=d=w;p.wanted=null;w=null}
  if(w&&same(w,d)){p.wanted=null;w=null}
  const axis=d[0]?"x":"z", other=axis==="x"?"z":"x",sign=d[0]||d[1],cur=p[axis],np=clamp(cur+sign*step,-LIMIT,LIMIT);
  let nearest=Math.round(cur/GRID)*GRID;
  // Turns happen only at intersections, with a small snap window and buffered input.
  if(w&&!same(w,d)){
   let cross=Math.abs(nearest-cur)<=.20?nearest:(sign>0?Math.ceil(cur/GRID)*GRID:Math.floor(cur/GRID)*GRID);
   if((sign>0?cross>=cur-.2&&cross<=np+.02:cross<=cur+.2&&cross>=np-.02)&&Math.abs(cross)<=LIMIT){
    let x=axis==="x"?cross:p.x,z=axis==="z"?cross:p.z;
    if(this.valid(w,x,z)){p[axis]=cross;p[other]=Math.round(p[other]/GRID)*GRID;p.dir=w;p.wanted=null;p.angle=angleOf(w);return}
   }
  }
  p[axis]=np;
  if(Math.abs(np)>=LIMIT-.001&&!this.valid(d,p.x,p.z)){p[axis]=Math.sign(np)*LIMIT;p.dir=null}
  p.angle=angleOf(d);
 }
 snapshot(){return{t:this.elapsed-this.legStart,x:this.p.x,z:this.p.z,angle:this.p.angle}}
 finishDelivery(){
  this.route.push(this.snapshot());
  this.deliveries++;this.combo++;this.maxCombo=Math.max(this.maxCombo,this.combo);
  let points=100+20*(this.combo-1);this.score+=points;
  const duration=this.route[this.route.length-1].t;
  if(duration>.25&&this.route.length>2){this.ghosts.push({id:this.deliveries,route:this.route.slice(),duration,spawn:this.elapsed+.9,period:duration+1.35,x:this.route[0].x,z:this.route[0].z,angle:this.route[0].angle,active:false,opacity:0});}
  this.legStart=this.elapsed;this.route=[{t:0,x:this.p.x,z:this.p.z,angle:this.p.angle}];this.sampleClock=0;this.target=this.nextTarget();
  this.events.push({type:"deliver",points,combo:this.combo});
 }
 updateGhosts(){
  for(const g of this.ghosts){
   const age=this.elapsed-g.spawn;if(age<0){g.active=false;g.opacity=0;continue}
   const cycle=age%g.period;if(cycle>g.duration){g.active=false;g.opacity=0;continue}
   g.active=true;g.opacity=Math.min(1,cycle/.35,(g.duration-cycle)/.28+.06);
   let i=Math.min(g.route.length-2,Math.floor(cycle/.095));if(i<0)i=0;
   while(i>0&&g.route[i].t>cycle)i--;while(i<g.route.length-2&&g.route[i+1].t<cycle)i++;
   const a=g.route[i],b=g.route[i+1],f=clamp((cycle-a.t)/Math.max(.0001,b.t-a.t),0,1);
   g.x=a.x+(b.x-a.x)*f;g.z=a.z+(b.z-a.z)*f;g.angle=f<.5?a.angle:b.angle;
  }
 }
 step(dt){
  if(this.status!=="playing")return;dt=clamp(dt,0,.08);this.elapsed+=dt;this.t=Math.max(0,this.t-dt);
  this.inv=Math.max(0,this.inv-dt);this.boost=Math.max(0,this.boost-dt);this.cooldown=Math.max(0,this.cooldown-dt);
  this.move(dt);this.sampleClock+=dt;
  if(this.sampleClock>=.09){this.route.push(this.snapshot());this.sampleClock=0}
  this.updateGhosts();
  if(this.inv<=0&&this.ghosts.some(g=>g.active&&g.opacity>.35&&distance(g,this.p)<1.55)){
   this.t=Math.max(0,this.t-5);this.crashes++;this.combo=0;this.inv=1.8;this.events.push({type:"crash"});
  }
  if(this.t>0&&distance(this.p,this.target)<1.32)this.finishDelivery();
  if(this.t<=0){this.status="ended";this.events.push({type:"end"})}
 }
 drain(){const e=this.events;this.events=[];return e}
}
