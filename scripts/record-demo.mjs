import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {Game,GRID} from '../dist/engine.mjs';
import {citySVG,dynamicSVG,svgStart} from '../dist/fallback.mjs';
const require=createRequire(import.meta.url),sharp=require('sharp');
const rng=(()=>{let n=4171;return ()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}})();
const game=new Game(rng);
const fps=20, width=1000,height=700;
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
const text=(x,y,t,s=14,c='#f4f7fa',weight=700,extra='')=>`<text x="${x}" y="${y}" fill="${c}" font-family="DejaVu Sans, sans-serif" font-size="${s}" font-weight="${weight}" ${extra}>${escape(t)}</text>`;
const rect=(x,y,w,h,c,r=10,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}"/>`;
const gold='#ffca54',cyan='#6dffdc',dark='#0d1d2b',muted='#b7c5cf';
const pad=x=>String(x).padStart(4,'0');
const base=await sharp(Buffer.from(svgStart+citySVG+'</svg>')).ensureAlpha().raw().toBuffer();
function hud(game,notice='',label=''){
 const title=text(18,27,'MONSOON CITY ARCADE',10,'#83b7bf',800)+text(18,53,'RICKSHAW PARADOX',17,gold,900);
 let s=rect(0,0,1000,76,'#0b1825',0)+title;
 const metrics=[[320,'TIME LEFT',game.t.toFixed(1)+'s',gold],[444,'SCORE',pad(game.score),'#fff'],[568,'DELIVERIES',game.deliveries,'#fff'],[692,'ECHOES',game.ghosts.length,cyan]];
 for(const [x,k,v,col] of metrics){s+=rect(x,8,115,60,dark,10,'#45606b')+text(x+10,25,k,10,muted,800)+text(x+10,53,v,25,col,900)}
 s+=rect(330,61,95*game.t/60,3,gold,2)+text(824,23,'GAMEPLAY DEMO',11,cyan,800)+text(824,43,'Automated run',12,muted);
 s+=rect(17,88,203,64,'#112735',10,'#93794e')+text(29,106,'DELIVER TO',10,gold)+text(29,127,game.target.name,14,'#fff',800);
 const dx=game.target.x-game.p.x,dz=game.target.z-game.p.z,dir=Math.abs(dx)>=Math.abs(dz)?dx>=0?'RIGHT':'LEFT':dz>=0?'DOWN':'UP';
 s+=text(29,143,dir+'  •  '+Math.max(1,Math.round(Math.hypot(dx,dz)/GRID))+' BLOCKS',10,muted);
 s+=rect(0,666,1000,34,'#0b1825',0)+text(16,688,'W A S D  /  ARROWS    STEER       SPACE    BOOST',11,muted)+text(398,688,'● YOU',11,gold)+text(473,688,'● ECHOES',11,cyan)+text(571,688,'◆ BEACON',11,gold)+text(761,688,game.cooldown>0?'BOOST '+game.cooldown.toFixed(1)+'s':'BOOST READY',11,cyan)+rect(865,680,118,5,'#344b55',3)+rect(865,680,118*Math.max(0,1-game.cooldown/6),5,cyan,3);
 if(notice)s+=rect(290,93,420,36,'#122735',18,'#517479')+text(500,117,notice,17,notice.startsWith('PARADOX')?'#ff7570':gold,900,'text-anchor="middle"');
 if(label)s+=rect(237,612,526,34,'#10212f',12,'#435e68')+text(500,634,label,14,'#f5e6bd',700,'text-anchor="middle"');
 return s;
}
function panel(game,end=false){
 let s=rect(0,0,1000,700,'#0a1721aa',0)+rect(65,120,510,438,'#0e2232',24,'#46606a')+rect(89,142,207,25,'#153c42',12)+text(103,160,end?'RUN COMPLETE':'ORIGINAL ARCADE / 60s',12,cyan,900);
 if(!end){s+=text(91,233,'RICKSHAW',59,'#f5f7fb',900)+text(91,293,'PARADOX.',59,gold,900)+text(95,328,'THE CITY REMEMBERS YOUR ROUTE.',14,'#a9bec6',800)+text(95,368,'Deliver parcels. Your previous routes',17,muted)+text(95,391,'return as ghost rickshaws. Outdrive yourself!',17,muted)+text(95,440,'01 DELIVER    02 CREATE ECHO    03 SURVIVE',13,cyan,900)+rect(95,470,445,53,gold,10)+text(317,503,'START 60-SECOND RUN',19,'#182633',900,'text-anchor="middle"');}
 else{s+=text(93,230,game.deliveries>=5?'PARADOX PRO.':'NICE RUN.',46,gold,900)+text(95,270,'Every route returned. Can you do better?',16,muted)+text(95,313,'FINAL SCORE',12,muted,900)+text(95,382,pad(game.score),69,cyan,900)+text(95,426,game.deliveries+' PARCELS    '+game.ghosts.length+' ECHOES    '+game.crashes+' CRASHES',14,'#f5e3b7',900)+rect(95,470,445,53,gold,10)+text(317,503,'PLAY AGAIN',19,'#182633',900,'text-anchor="middle"');}
 return s
}
const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size','1000x700','-framerate',String(fps),'-i','-','-c:v','libx264','-preset','veryfast','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart','dist/rickshaw-paradox-demo.mp4'],{stdio:['pipe','inherit','inherit']});
async function frame(t,overlay=''){const svg=Buffer.from(svgStart+dynamicSVG(game,t)+overlay+'</svg>');const buf=await sharp(base,{raw:{width,height,channels:4}}).composite([{input:svg,top:0,left:0}]).raw().toBuffer(); if(!ff.stdin.write(buf))await once(ff.stdin,'drain')}
for(let i=0;i<40;i++)await frame(i/fps,hud(game)+panel(game));
game.start();
let msg='',msgUntil=0,prevTarget=null;
function drive(){
 const q=game.p,tx=game.target.x,tz=game.target.z,dx=tx-q.x,dz=tz-q.z,eps=.14;
 // If travelling on an axis, only turn at the desired grid crossing. If the
 // delivery is ahead on the same street, continue. From any grid crossing
 // choose the shortest Manhattan path.
 const xGrid=Math.abs(q.x-Math.round(q.x/GRID)*GRID)<eps,zGrid=Math.abs(q.z-Math.round(q.z/GRID)*GRID)<eps;
 let d=null;
 if(!q.dir || (xGrid&&zGrid)){
  d=Math.abs(dx)>1.2?(dx>0?'E':'W'):Math.abs(dz)>1.2?(dz>0?'S':'N'):null;
 } else if(q.dir[0]){
  if(Math.abs(dx)<1.0 && Math.abs(dz)>1.2) d=dz>0?'S':'N';
  else if(Math.sign(dx)!==Math.sign(q.dir[0]) && Math.abs(dx)>1.2)d=dx>0?'E':'W';
 } else if(q.dir[1]){
  if(Math.abs(dz)<1.0 && Math.abs(dx)>1.2)d=dx>0?'E':'W';
  else if(Math.sign(dz)!==Math.sign(q.dir[1]) && Math.abs(dz)>1.2)d=dz>0?'S':'N';
 }
 if(d)game.steer(d);
 if(game.cooldown<.001&&Math.hypot(dx,dz)>10)game.activateBoost();
}
let frames=0;
while(game.status==='playing'){
 for(let k=0;k<3;k++){drive();game.step(1/(fps*3))}
 for(const e of game.drain()){
  if(e.type==='deliver'){msg='+'+e.points+'  /  ECHO '+game.ghosts.length+' CREATED';msgUntil=game.elapsed+1.6}
  if(e.type==='crash'){msg='PARADOX CRASH!  -5 SECONDS';msgUntil=game.elapsed+1.7}
  if(e.type==='boost'&&game.elapsed>2){msg='TURBO BOOST';msgUntil=game.elapsed+.8}
 }
 let label=game.elapsed<3?'Reach the gold beacon to deliver the parcel.':game.deliveries===1?'The first ghost replays exactly where you drove.':game.crashes?'Echo collisions cost five seconds. Keep moving!':game.deliveries>3?'Chain deliveries and dodge your own echoes.':'Each delivery creates a new looping echo.';
 await frame(game.elapsed,hud(game,game.elapsed<msgUntil?msg:'',label));
 if(++frames%100===0)console.log(frames,'frames',game.score,game.t.toFixed(1));
 if(frames>fps*62)break;
}
for(let i=0;i<60;i++)await frame(game.elapsed+i/fps,hud(game)+panel(game,true));
ff.stdin.end();const [code]=await once(ff,'close');if(code!==0)throw Error('ffmpeg '+code);
console.log(JSON.stringify({duration:(frames+100)/fps,score:game.score,deliveries:game.deliveries,echoes:game.ghosts.length,crashes:game.crashes}));
