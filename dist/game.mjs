import {Game,GRID} from './engine.mjs';
import {World} from './world.mjs';
import {FallbackWorld} from './fallback.mjs';
const $=id=>document.getElementById(id);
const game=new Game();let world;
try{world=new World($('world'))}catch(e){console.warn('WebGL unavailable; using lightweight city view',e);world=new FallbackWorld($('world'))}
let mode='menu', countdown=0, previous=performance.now(),visual=0,lastRender=0,lastHud=0,noticeTimer, muted=false, best=0,audioCtx;
try{best=Number(localStorage.getItem('rickshaw-paradox-best-v1'))||0;muted=localStorage.getItem('rickshaw-paradox-muted')==='1'}catch{}
$('startBest').textContent=best;
const els={time:$('time'),score:$('score'),deliveries:$('deliveries'),echoCount:$('echoCount'),combo:$('combo'),timebar:$('timebar'),boostbar:$('boostbar'),targetName:$('targetName'),targetDirection:$('targetDirection'),targetArrow:$('targetArrow')};
function show(id,v){$(id).classList.toggle('hidden',!v)}
function sound(type){
 if(muted||!audioCtx||audioCtx.state!=='running')return;
 try{
 const start=audioCtx.currentTime,o=audioCtx.createOscillator(),a=audioCtx.createGain();o.connect(a);a.connect(audioCtx.destination);
 const def={deliver:[620,980,.16,'sine',.085],crash:[180,58,.24,'triangle',.12],boost:[180,450,.23,'sawtooth',.034],count:[380,460,.08,'sine',.045],go:[440,780,.15,'triangle',.065],end:[220,100,.32,'triangle',.06]}[type]||[320,280,.09,'sine',.035];
 o.type=def[3];o.frequency.setValueAtTime(def[0],start);o.frequency.exponentialRampToValueAtTime(def[1],start+def[2]);a.gain.setValueAtTime(.0001,start);a.gain.exponentialRampToValueAtTime(def[4],start+.015);a.gain.exponentialRampToValueAtTime(.0001,start+def[2]);o.start(start);o.stop(start+def[2]+.02);
 }catch{}
}
function unlockSound(){if(!audioCtx){try{const A=window.AudioContext||window.webkitAudioContext;if(A)audioCtx=new A()}catch{}}if(audioCtx?.state==='suspended')audioCtx.resume().catch(()=>{})}
function changeSound(){muted=!muted;try{localStorage.setItem('rickshaw-paradox-muted',muted?'1':'0')}catch{};renderSound();if(!muted){unlockSound();sound('go')}}
function renderSound(){$('sound').setAttribute('aria-pressed',!muted);$('sound').innerHTML=(muted?'◖ <span class="hide-on-mobile">MUTED</span>':'♫ <span class="hide-on-mobile">SOUND</span>');$('sound').title=muted?'Unmute sound':'Mute sound'}
renderSound();
function textNotice(text,hit=false,ms=1000){const el=$('notice');el.textContent=text;el.classList.toggle('hit',hit);el.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('show'),ms)}
function renderUI(){
 els.time.innerHTML=game.t.toFixed(1)+'<span>s</span>';
 els.timebar.style.width=(100*game.t/60)+'%';$('timerCard').classList.toggle('danger',game.t<=10);
 els.score.textContent=String(game.score).padStart(4,'0');els.deliveries.innerHTML=game.deliveries+'<span> / ∞</span>';
 els.echoCount.textContent=game.ghosts.length+' ECHO'+(game.ghosts.length===1?'':'ES');
 els.combo.textContent='COMBO ×'+Math.max(1,game.combo);
 els.targetName.textContent=game.target.name;
 const dx=game.target.x-game.p.x,dz=game.target.z-game.p.z;
 const a=Math.abs(dx),b=Math.abs(dz);
 let direction;
 if(a<1.4&&b<1.4)direction='ARRIVING!';
 else if(a>=b)direction=dx>0?'GO RIGHT':'GO LEFT';
 else direction=dz>0?'GO DOWN':'GO UP';
 els.targetDirection.textContent=direction+' · '+Math.max(1,Math.round(Math.hypot(dx,dz)/GRID))+' BLOCK'+(Math.round(Math.hypot(dx,dz)/GRID)===1?'':'S');
 els.targetArrow.textContent=a>=b?(dx>=0?'→':'←'):(dz>=0?'↓':'↑');
 els.boostbar.style.width=(100*Math.max(0,1-game.cooldown/6))+'%';
 $('boostStatus').querySelector('b').textContent=game.boost>0?'BOOST ACTIVE':game.cooldown>0?'BOOST '+game.cooldown.toFixed(1)+'s':'BOOST READY';
 $('mobileBoost').style.opacity=game.cooldown>0&&game.boost<=0?.47:1;
}
function startRun(){
 unlockSound();game.reset();world.reset();mode='count';countdown=3;show('startScreen',false);show('endScreen',false);show('pauseScreen',false);show('targetCard',true);show('countdown',true);$('countdown').textContent='3';$('notice').classList.remove('show');renderUI();sound('count');previous=performance.now()
}
function pauseRun(){if(mode==='playing'){mode='paused';game.status='paused';show('pauseScreen',true);show('countdown',false)}else if(mode==='paused'){resumeRun()}else if(mode==='count'){mode='paused-count';show('pauseScreen',true)}else if(mode==='paused-count'){resumeRun()}}
function resumeRun(){show('pauseScreen',false);if(mode==='paused-count'){mode='count'}else{mode='playing';game.status='playing'}previous=performance.now();unlockSound()}
function endRun(){
 mode='end';show('targetCard',false);show('endScreen',true);$('notice').classList.remove('show');
 const newBest=game.score>best;if(newBest){best=game.score;try{localStorage.setItem('rickshaw-paradox-best-v1',String(best))}catch{}}
 $('endBadge').textContent=newBest?'NEW PERSONAL BEST!':'RUN COMPLETE';
 $('endTitle').textContent=game.deliveries>=9?'ECHO MASTER.':game.deliveries>=5?'PARADOX PRO.':game.deliveries>=2?'NICE RUN.':"TIME'S UP.";
 $('endLine').textContent=game.deliveries===0?'Reach the golden beacon to make your first echo.':'Every route returned. Can you do even better?';
 $('finalScore').textContent=String(game.score).padStart(4,'0');$('newBest').textContent='PERSONAL BEST: '+best;$('startBest').textContent=best;
 $('finalDeliveries').textContent=game.deliveries;$('finalEchoes').textContent=game.ghosts.length;$('finalCrashes').textContent=game.crashes;sound('end')
}
function steer(dir){if(mode==='playing'||mode==='count'){game.steer(dir);document.querySelectorAll('[data-dir]').forEach(b=>b.classList.toggle('active',b.dataset.dir===dir))}}
function boost(){if(mode==='playing'&&game.activateBoost())textNotice('⚡ TURBO BOOST',false,700)}
$('start').onclick=startRun;$('replay').onclick=startRun;$('pause').onclick=pauseRun;$('resume').onclick=resumeRun;$('restartFromPause').onclick=startRun;$('sound').onclick=changeSound;$('mobileBoost').onclick=boost;
$('copyScore').onclick=async()=>{let txt='I scored '+game.score+' in Rickshaw Paradox! '+game.deliveries+' deliveries, '+game.crashes+' crashes. Play: '+location.origin+location.pathname;try{await navigator.clipboard.writeText(txt);$('copyScore').textContent='SCORE COPIED!'}catch{const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch{}ta.remove();$('copyScore').textContent=ok?'SCORE COPIED!':'COULD NOT COPY'}setTimeout(()=>$('copyScore').textContent='COPY SCORE',1500)};
const keys={ArrowUp:'N',w:'N',W:'N',ArrowDown:'S',s:'S',S:'S',ArrowLeft:'W',a:'W',A:'W',ArrowRight:'E',d:'E',D:'E'};
window.addEventListener('keydown',e=>{
 if(keys[e.key]){e.preventDefault();steer(keys[e.key]);return}
 if(e.code==='Space'&&mode==='playing'){e.preventDefault();if(!e.repeat)boost();return}
 if((e.key==='Escape'||e.key==='p'||e.key==='P')&&!e.repeat){e.preventDefault();pauseRun();return}
 if(e.key==='Enter'&&!e.repeat&&(mode==='menu'||mode==='end')){e.preventDefault();startRun()}
});
document.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();steer(b.dataset.dir)}));
let pointer=null;$('world').addEventListener('pointerdown',e=>{if(mode==='playing'||mode==='count'){pointer={x:e.clientX,y:e.clientY,id:e.pointerId};$('world').setPointerCapture?.(e.pointerId)}});
$('world').addEventListener('pointermove',e=>{if(pointer?.id!==e.pointerId)return;let x=e.clientX-pointer.x,y=e.clientY-pointer.y;if(Math.max(Math.abs(x),Math.abs(y))>18){steer(Math.abs(x)>Math.abs(y)?x>0?'E':'W':y>0?'S':'N');pointer.x=e.clientX;pointer.y=e.clientY}});
['pointerup','pointercancel'].forEach(v=>$('world').addEventListener(v,()=>pointer=null));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(mode==='playing'||mode==='count'))pauseRun()});
function frame(now){
 const dt=Math.min(.25,Math.max(0,(now-previous)/1000));previous=now;visual+=dt;
 if(mode==='count'){
  const before=Math.ceil(countdown);countdown-=dt;
  if(countdown<=0){mode='playing';game.start();show('countdown',false);sound('go');textNotice('GO! FIND THE GOLD BEACON',false,1550)}
  else if(Math.ceil(countdown)!==before){$('countdown').textContent=Math.ceil(countdown);sound('count')}
 }else if(mode==='playing'){
  // Fixed small substeps keep intersections and collisions responsive.
  let remaining=dt;while(remaining>0&&game.status==='playing'){const step=Math.min(.0167,remaining);game.step(step);remaining-=step}
  for(const event of game.drain()){
   if(event.type==='deliver'){sound('deliver');textNotice('+'+event.points+' · ECHO '+game.ghosts.length+' CREATED',false,1300)}
   if(event.type==='crash'){sound('crash');textNotice('PARADOX CRASH! −5 SECONDS',true,1400)}
   if(event.type==='boost')sound('boost');
   if(event.type==='end')endRun()
  }
  if(now-lastHud>85){renderUI();lastHud=now}
 }
 const interval=mode==='playing'||mode==='count'?25:65;
 if(now-lastRender>=interval){world.update(game,Math.min(.1,(now-lastRender)/1000),visual);lastRender=now}
 requestAnimationFrame(frame)
}
renderUI();requestAnimationFrame(frame);
