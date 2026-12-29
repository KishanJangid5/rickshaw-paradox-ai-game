import {GRID} from './engine.mjs';
const ox=500,oy=375,sx=11.5,sy=7.4;
const p=(x,z)=>[ox+x*sx,oy+z*sy];
const n=x=>Number(x.toFixed(2));const pair=(x,y)=>n(x)+','+n(y);
const poly=(points,fill,extra='')=>`<polygon points="${points.map(a=>pair(...a)).join(' ')}" fill="${fill}" ${extra}/>`;
const rect=(x,y,w,h,f,extra='')=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" ${extra}/>`;
const circ=(x,y,r,f,extra='')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${extra}/>`;
const line=(x,y,x2,y2,c,w,extra='')=>`<path d="M${pair(x,y)}L${pair(x2,y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const txt=(x,y,label,size=12,c='#f5dfac',extra='')=>`<text x="${n(x)}" y="${n(y)}" text-anchor="middle" fill="${c}" font-family="Arial,sans-serif" font-size="${size}" font-weight="700" ${extra}>${label}</text>`;
function box(x,y,w,d,h,col,face,side){const dx=h*.42,dy=-h;return poly([[x,y],[x+w,y],[x+w+dx,y+dy],[x+dx,y+dy]],col)+poly([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],face)+poly([[x+w,y],[x+w+dx,y+dy],[x+w+dx,y+dy+d],[x+w,y+d]],side)}
function tree(x,y){return circ(x+2,y+4,10,'#102f34','opacity=".44"')+rect(x-2,y-8,4,13,'#986c4b')+circ(x,y-12,11,'#427c69')+circ(x-4,y-15,7,'#78ad81')+circ(x+5,y-11,6,'#619784')}
function lamp(x,y){return circ(x,y,8,'#ffce75','opacity=".11"')+line(x,y,x,y-12,'#152e39',2)+circ(x,y-12,2.5,'#ffdb89')}
const names=['CHAI','DAK GHAR','MASALA','LOTUS MART','GULMOHAR','PARK','METRO','PUNE CAFE','PARCELS','BANYAN','PARK','BAZAAR','TULSI','LASSI','PARK','RIVER STOP'];
const palette=[['#c98b58','#bc7955','#8b5145'],['#d5be87','#bf9f6e','#9c7251'],['#94afab','#789e9b','#476d72'],['#d99486','#b97068','#88595a'],['#8cbbc0','#588c95','#40666e'],['#b8c996','#849c6d','#607d71']];
let base='<defs><radialGradient id="a"><stop stop-color="#426b71"/><stop offset="1" stop-color="#142739"/></radialGradient><pattern id="water" patternUnits="userSpaceOnUse" width="34" height="21"><path d="M0 10h22M14 19h14" stroke="#78c5c9" opacity=".13"/></pattern></defs>'+rect(0,0,1000,700,'url(#a)');
base+=rect(99,118,802,516,'#142e3a','rx="21"')+rect(109,126,782,500,'url(#water)','rx="18"')+rect(125,137,750,482,'#1c3a45','rx="12"')+rect(133,141,734,467,'#37525a','rx="9"');
for(let i=-2;i<=2;i++){
 let [x,y]=p(i*GRID,i*GRID);base+=rect(x-33,141,66,467,'#40595e')+rect(133,y-22,734,44,'#40595e');
 for(let j=-2;j<2;j++){let [u,v]=p(j*GRID+7,j*GRID+7);base+=line(x,v-16,x,v+16,'#e3bf79',1.6,'stroke-dasharray="7 8" opacity=".85"')+line(u-24,y,u+24,y,'#e3bf79',1.6,'stroke-dasharray="7 8" opacity=".85"')}
}
for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const [x,y]=p(i*GRID,j*GRID);base+=rect(x-32,y-22,64,44,'#40595e');for(let k=-2;k<=2;k++){base+=rect(x+k*6-1.5,y-29,3,7,'#d7cfb0')+rect(x+k*6-1.5,y+22,3,7,'#d7cfb0');base+=rect(x-40,y+k*4.2,7,2,'#d7cfb0')+rect(x+33,y+k*4.2,7,2,'#d7cfb0')}}
for(let j=0;j<4;j++)for(let i=0;i<4;i++){
 const id=j*4+i,[cx,cy]=p(-21+i*14,-21+j*14),x=cx-48,y=cy-30,park=[5,10,14].includes(id),c=palette[id%palette.length];
 base+=rect(x+3,y+4,96,62,'#20363a','rx="4"')+rect(x,y,96,60,'#bbb9a0','rx="3"')+rect(x+3,y+3,90,54,park?'#638b78':'#a8ad99','rx="2"');
 if(park){base+=rect(x+7,y+7,82,46,'#77a28a','rx="3"')+rect(cx-4,y+5,8,50,'#d5c3a0')+rect(x+6,cy-3,84,7,'#d5c3a0')+circ(cx,cy,9,'#c4ccb1')+circ(cx,cy,6,'#3d8394')+tree(x+14,y+17)+tree(x+75,y+20)+tree(x+73,y+46)+tree(x+17,y+47)}
 else {let w=62+id%3*5,d=31+id%2*3,h=14+id%4*5,bx=cx-w/2-4,by=cy-d/2+3;
 base+=rect(bx+7,by+5,w+7,d+5,'#273c3d','opacity=".52"')+box(bx,by,w,d,h,c[0],c[1],c[2]);
 base+=line(bx+h*.42,by-h,bx+w+h*.42,by-h,'#e8d4ae',2.2)+line(bx+h*.42,by-h,bx,by,'#e8d4ae',2.2);
 for(let k=0;k<3;k++){const xx=bx+7+k*w/3;base+=rect(xx,by+5,w/3-7,8,'#314f58','rx="1"')+rect(xx+2,by+7,w/3-11,4,id%3?'#f5d698':'#89b4bb')}
 base+=rect(bx,by+d-11,w,12,'#274b53')+txt(cx-4,by+d-2,names[id],7,'#f9db9b');
 for(let k=0;k<6;k++)base+=rect(bx+k*w/6,by+d,w/6-1,4,id%2?'#c86c51':'#3b998b')+rect(bx+k*w/6+3,by+d,2,4,'#f2d5ac');
 base+=rect(bx+w*.5+h*.42,by-h+5,13,6,'#456777','rx="1"')+rect(bx+w*.5+h*.42+1,by-h+6,11,3,'#79afb9')+tree(x+9,y+48)
 }
 base+=lamp(x+90,y+53)+lamp(x+4,y+7);
}
base+=txt(500,649,'MONSOON CITY  /  PARCEL DISTRICT',11,'#82acb0','letter-spacing="3"');
export const citySVG=base;
function car(o,ghost,boost=false){const [x,y]=p(o.x,o.z);const angle=Math.atan2(Math.sin(o.angle)*sx,Math.cos(o.angle)*sy)*180/Math.PI;const yellow=ghost?'#69f9e0':'#ffd15e',body=ghost?'#347f88':'#cc8a31';return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(-angle)})" opacity="${ghost?Math.max(.16,o.opacity).toFixed(2):1}">`+circ(0,0,11,ghost?'#69f9e0':'#ffcb52','opacity=".14"')+rect(-7,-9,14,21,'#102c37','rx="4" opacity=".6"')+rect(-8,-4,3,7,'#1b2730','rx="1"')+rect(5,-4,3,7,'#1b2730','rx="1"')+rect(-2,9,4,4,'#1b2730','rx="1"')+rect(-6,-8,12,18,body,'rx="3" stroke="'+yellow+'" stroke-width="1.3"')+rect(-5,-7,10,9,yellow,'rx="2"')+rect(-4,3,8,5,'#244d59','rx="1"')+circ(0,10,1.5,'#fff0b0')+(boost?line(-2,-10,-3,-22,'#63ffda',2.7)+line(2,-10,3,-22,'#fff3a2',2):'')+'</g>'}
export function dynamicSVG(game,t=0){
 let [gx,gy]=p(game.target.x,game.target.z),s='';
 for(let g of game.ghosts){if(g.active){const points=g.route.filter((o,i)=>i%7===0||i===g.route.length-1).map(o=>pair(...p(o.x,o.z))).join(' ');s+=`<polyline points="${points}" fill="none" stroke="#66eedd" stroke-width="2" stroke-dasharray="3 7" opacity=".40"/>`}}
 s+=circ(gx,gy,17+3*Math.sin(t*3),'none','stroke="#ffcc62" stroke-width="2.5" opacity=".8"')+circ(gx,gy,11,'#f9c957','opacity=".21"')+line(gx,gy,gx,gy-29,'#f9ce72',2,'opacity=".85"')+poly([[gx,gy-38],[gx+7,gy-29],[gx,gy-20],[gx-7,gy-29]],'#ffd66a','stroke="#fff1b2" stroke-width="1.6"');
 for(let g of game.ghosts)if(g.active)s+=car(g,true);
 if(!game.inv||Math.floor(t*8)%2)s+=car(game.p,false,game.boost>0);
 return s;
}
export const svgStart='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700" width="1000" height="700">';
export class FallbackWorld{
 constructor(host){host.innerHTML=svgStart+citySVG+'<g id="moving"></g></svg>';const svg=host.querySelector('svg');svg.style.cssText='width:100%;height:100%;display:block;';this.moving=host.querySelector('#moving')}
 reset(){}
 update(game,dt,t){this.moving.innerHTML=dynamicSVG(game,t)}
}
