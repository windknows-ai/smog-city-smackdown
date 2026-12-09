/* Isolated Solo floor: native actors, native skills, independent map and run state. */
(function(){
'use strict';
if(!SOLO_DUNGEON)return;
const A=window.DungeonMap, V=window.DungeonScene;
const RANKS=['gale','root','vac','beam'];
const encounters={
 'fight-a':[['gob','bot'],['gob','blob']],
 'fight-b':[['bot','brute'],['gob','gob']],
 'fight-c':[['gob','bomber','bot']],
 elite:[['bot','gob'],['brute','bot']],
 boss:[['golem']]
};
const labels={start:'检修入口','fight-a':'废气回收间','fight-b':'净化泵房','fight-c':'污染实验室',shop:'维修商店',chest:'封存仓库',elite:'高压反应室',boss:'污染核心',exit:'升降梯'};
let S=null, overlay=null, shell=null;
function active(){return !!(S&&typeof G!=='undefined'&&G===S.game);}
function scope(){W=S.map.w;GT=0;GB=S.map.h;}
function unscope(){W=960;GT=335;GB=505;}
const center=r=>[r.x+r.w/2,r.y+r.h/2];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function at(o){return A.roomAt(S.map,o.x,o.y);}
function room(id){return S.map.rooms.find(r=>r.id===id);}
function enemies(){return G.enemies.filter(x=>x.hp>0&&!x.dead&&!x.remove);}
function obstructions(){return S.props.filter(p=>!p.broken&&p.kind!=='portal');}
function entryDoors(){return S.map.corridors.flatMap(c=>c.doors);}
function locked(){return S.closed;}
function bodyOK(x,y,r){return A.canStand(S.map,x,y,r,locked(),obstructions());}
function slide(o,prev,r,bounds){
 const [ox,oy]=prev,tx=o.x,ty=o.y,n=Math.max(1,Math.ceil(Math.hypot(tx-ox,ty-oy)/6));let x=ox,y=oy;
 const allow=(a,b)=> (!bounds||a>=bounds.x+r&&b>=bounds.y+r&&a<=bounds.x+bounds.w-r&&b<=bounds.y+bounds.h-r)&&bodyOK(a,b,r);
 if(!allow(x,y)){if(allow(tx,ty))return;o.x=x;o.y=y;return;}
 for(let j=0;j<n;j++){const dx=(tx-ox)/n,dy=(ty-oy)/n;if(allow(x+dx,y+dy)){x+=dx;y+=dy;}else{if(allow(x+dx,y))x+=dx;if(allow(x,y+dy))y+=dy;}}
 if(Math.abs(o.x-x)>.1)o.vx=0;if('vy' in o&&Math.abs(o.y-y)>.1)o.vy=0;o.x=x;o.y=y;
}
function bound(p,prev){slide(p,prev,11,null);}
function enemyBound(e,prev){
 const r=room(e._dungeonRoom||S.fighting);if(!r)return;
 if(!e._dungeonRoom)e._dungeonRoom=r.id;
 slide(e,prev,Math.min(16,(e.T.w||24)*.35),r);
 if(!e.dead&&e.state==='move'&&Math.hypot(e.x-prev[0],e.y-prev[1])<.2){
  // Choose a short side step around a blocking object; otherwise leave native approach unchanged.
  const p=G.players[0],a=Math.atan2(p.y-e.y,p.x-e.x);const order=(e.id%2)?[1,-1]:[-1,1];
  for(const side of order){const t=a+side*1.13,x=e.x+Math.cos(t)*2.0,y=e.y+Math.sin(t)*2.0;
   if(x>r.x+17&&y>r.y+17&&x<r.x+r.w-17&&y<r.y+r.h-17&&bodyOK(x,y,13)){e.x=x;e.y=y;break;}}
 }
}
function blockShot(x,y,tx,ty){
 const steps=Math.max(1,Math.ceil(Math.hypot(tx-x,ty-y)/7));
 for(let n=1;n<=steps;n++){const a=x+(tx-x)*n/steps,b=y+(ty-y)*n/steps;if(!bodyOK(a,b,2))return true;}
 return false;
}
function blockHit(e,a){const p=a?.by||ME;if(!p||!G.players.includes(p)||!e._dungeonRoom)return false;return at(p)?.id!==e._dungeonRoom;}
function loot(e,v){const r=room(e._dungeonRoom||S.fighting)||at(e);if(!r)return false;const x=clamp(e.x,r.x+18,r.x+r.w-18),y=clamp(e.y,r.y+18,r.y+r.h-18);S.drops.push({x,y,v});return true;}
function seedSelected(){const q=new URLSearchParams(location.search).get('seed');return q&&/^\d+$/.test(q)?Number(q):q||Math.floor(Math.random()*4294967295);}
function resetFloor(seed,carry){
 const p=G.players[0];S.map=A.make(seed);S.rooms=Object.fromEntries(S.map.rooms.map(r=>[r.id,{visited:r.id==='start',clear:false}]));
 S.props=S.map.rooms.flatMap(r=>r.props.map(o=>({...o,id:r.id+':'+o.kind+':'+o.x,room:r.id,hp:o.kind==='crate'?2:Infinity})));
 S.drops=[];S.waves=[];S.spawnAt=0;S.fighting=null;S.done=false;S.interact=false;S.shopItems=null;
 G.enemies=[];G.boss=null;G.queue=[];G.proj=[];G.roots=[];G.hk=[];G.zones=[];G.bhz=[];G.parts=[];G.texts=[];G.props=[];G.mols=[];G.pickups=[];G.winT=0;G.between=0;G.tstop=0;G.banner=0;G.aq=G.aqFloor=100;G.truckT=9999999;
 const [x,y]=center(room('start'));Object.assign(p,{x,y,z:0,vx:0,vy:0,vz:0,state:'idle',t:0,face:1});if(carry){RUN.ult=true;G.state='play';}
 S.cam={x:x-480,y:y-270,at:performance.now()};refreshDoors();say(carry?'进入下一层试跑':'沿走廊探索；小地图只记走过的房间');
}
function begin(hero){
 initAudio();MODE='solo';PVP=null;RUNON=true;LEVEL=0;SOLO_CLS=hero;
 RUN={v:1,hero,world:0,stage:0,loop:0,cr:0,gas:0,sk:Object.fromEntries(RANKS.map(k=>[k,1])),ult:false,perks:[],hp:1,meter:125,seed:93711,rr:0,diff:DIFF};
 newGame('play');
 G.wave=0;G.waves=[{name:'DUNGEON',spawns:[],max:1,d:0}];if(overlay){overlay.remove();overlay=null;}if(shell){shell.remove();shell=null;}
 S={game:G,map:null,floor:1,seed:seedSelected(),current:'start',msg:'',until:0};
 resetFloor(S.seed,false);mount();
}
function exit(){if(shell)shell.remove();shell=null;if(overlay)overlay.remove();overlay=null;S=null;unscope();}
function refreshDoors(){
 S.closed=entryDoors().filter(d=>d.room===S.fighting||d.room==='exit'&&!S.rooms.boss.clear);
 const set=new Set(S.closed);if(!S.gates)S.gates=new Map();
 const updated=new Map();for(const d of entryDoors())updated.set(d,{open:!set.has(d),amt:S.gates.get(d)?.amt??(!set.has(d)?0:1)});S.gates=updated;
}
function say(msg){S.msg=msg;S.until=G.frame+125;}
function spawnWave(){
 const r=room(S.fighting);const wave=S.waves.shift()||[];const [cx,cy]=center(r);
 wave.forEach((type,j)=>{const e=spawn(type);let q={x:cx+(j%2?-1:1)*(105+j*42),y:cy+(j%3-1)*95};
  if(distance(G.players[0],q)<128||!bodyOK(q.x,q.y,17))q={x:cx-95+j*95,y:cy+110};
  Object.assign(e,{x:clamp(q.x,r.x+34,r.x+r.w-34),y:clamp(q.y,r.y+32,r.y+r.h-32),_dungeonRoom:r.id,cd:Math.max(e.cd,35),elite:r.type==='elite'||e.elite});
 });
 S.spawnAt=0;
}
function trigger(r){S.fighting=r.id;S.waves=encounters[r.id].map(a=>a.slice());RUN.ult=RUN.ult||r.type==='boss';refreshDoors();say(r.type==='boss'?'污染核心启动 · I 已解锁':'入口封闭 · 清理房内敌人');sfx('warn');S.spawnAt=G.frame+22;}
function safeEntry(r,p){return p.x-r.x>46&&r.x+r.w-p.x>46&&p.y-r.y>46&&r.y+r.h-p.y>46;}
function input(){const p=G.players[0];if(!p)return;p.buf.jump=0;delete p.inp.held.jump;
 if(p.buf.light>0||p.buf.heavy>0){
  const obj=S.props.find(o=>o.kind==='crate'&&!o.broken&&distance(p,o)<60&&Math.sign(o.x-p.x)===p.face);
  if(obj&&G.frame-(obj.last||-999)>24){obj.last=G.frame;obj.hp-=p.buf.heavy>0?2:1;if(obj.hp<=0){obj.broken=true;S.drops.push({x:obj.x,y:obj.y,v:2});sfx('break');}}
 }
}
function takeShop(i,p){
 const item=S.shopItems[i];if(item.sold||RUN.cr<item.price){say('余额不足或商品已售出');return;}
 if(item.k==='heal'&&p.hp>=p.maxHp||item.k==='energy'&&p.meter>=MAXM){say('当前已满');return;}
 shopBuy(i,p);say(item.k==='heal'?'已使用急救包':'已使用能量电芯');
}
function shopStand(r,p){
 if(!S.shopItems){S.shopItems=shopItems(p).filter(it=>it.k==='heal'||it.k==='energy');G.shop={items:S.shopItems,sel:0};}
 const counter=S.props.find(o=>o.room===r.id&&o.kind==='counter');
 return S.shopItems.map((it,i)=>({x:counter.x+(i===0?-95:95),y:counter.y+72,it,i}));}
function interactables(r,p){
 if(!r)return [];
 if(r.type==='shop')return shopStand(r,p).filter(o=>!o.it.sold).map(o=>({...o,name:(o.it.k==='heal'?'急救包':'能量电芯')+' · '+o.it.price+' CR',do:()=>takeShop(o.i,p)}));
 if(r.type==='chest'&&!S.rooms[r.id].clear){const o=S.props.find(o=>o.room===r.id&&o.kind==='chest');return [{...o,name:'开启封存宝箱',do(){S.rooms[r.id].clear=true;for(let i=0;i<4;i++)S.drops.push({x:o.x+(i-1.5)*21,y:o.y+59,v:5});sfx('perk');say('宝箱已开启 · 拾取掉落');}}];}
 if(r.type==='exit'&&S.rooms.boss.clear){const o=S.props.find(o=>o.room===r.id&&o.kind==='portal');return [{...o,name:'启动升降梯 · 通关',do:finish}];}
 return [];
}
function finish(){if(S.done)return;S.done=true;G.state='pause';showEnd();}
function tick(){
 const p=G.players[0];if(!p||p.hp<=0||G.state!=='play')return;
 const r=at(p);S.current=r?.id??'corridor';
 if(r){S.rooms[r.id].visited=true;if(!S.fighting&&!S.rooms[r.id].clear&&encounters[r.id]&&safeEntry(r,p))trigger(r);}
 if(S.fighting){
  const target=room(S.fighting);
  if(S.spawnAt&&G.frame>=S.spawnAt)spawnWave();
  if(!S.spawnAt&&!G.enemies.some(e=>!e.remove)){
   if(S.waves.length){say('下一波来袭');S.spawnAt=G.frame+35;}
   else{S.rooms[target.id].clear=true;S.fighting=null;const [x,y]=center(target);S.drops.push({x,y,v:10});G.boss=null;G.bhz=[];sfx('clear');say(target.type==='boss'?'核心已清除 · 升降梯开放':'净化完成 · 门已开启');refreshDoors();}
  }
 }
 for(const e of G.enemies){if(!e._dungeonRoom&&S.fighting){const q=room(S.fighting);e._dungeonRoom=q.id;e.x=clamp(e.x,q.x+21,q.x+q.w-21);e.y=clamp(e.y,q.y+21,q.y+q.h-21);}}
 S.drops=S.drops.filter(d=>{if(distance(d,p)>32)return true;RUN.cr+=d.v;sfx('pickup');return false;});
 const nearest=interactables(r,p).sort((a,b)=>distance(a,p)-distance(b,p))[0];S.prompt=nearest&&distance(nearest,p)<86?nearest:null;
 if(S.interact){S.interact=false;S.prompt?.do();}
}
function snapshot(){const p=G.players[0];return active()?{x:p.x,y:p.y,z:p.z,hero:p.cls,floor:S.floor,current:S.current,seed:S.map.seed,w:S.map.w,h:S.map.h,visited:Object.keys(S.rooms).filter(k=>S.rooms[k].visited),cleared:Object.keys(S.rooms).filter(k=>S.rooms[k].clear),fighting:S.fighting,doors:S.closed.length,cam:{x:S.cam.x,y:S.cam.y},credits:RUN.cr,ult:RUN.ult,done:S.done,enemy:enemies().length,cd:{...p.cds},prompt:S.prompt?.name??'',state:G.state}:null;}
function paint(){
 scope();const p=G.players[0],now=performance.now(),dt=Math.min(.05,(now-S.cam.at)/1000),alpha=1-Math.exp(-dt*10);S.cam.at=now;
 S.cam.x+=(clamp(p.x-480,0,S.map.w-960)-S.cam.x)*alpha;S.cam.y+=(clamp(p.y-280,0,S.map.h-540)-S.cam.y)*alpha;
 ctx.fillStyle='#0a1116';ctx.fillRect(-26,-26,1012,592);ctx.translate(-S.cam.x,-S.cam.y);
 V.paint(ctx,S,labels);
}
function unpaint(){unscope();}
function depth(ents){V.depth(ctx,S,ents);}
function hud(){
 const p=G.players[0];V.hud(ctx,S,labels,p);
 if(!matchMedia('(pointer:coarse)').matches){
  drawSkillRow(p,308,491,38,5,true);
  for(const [i,k] of RANKS.entries()){const cost=classOf(p).sk[i][3]||0;const left=p.cds[k]||0;txt(left>0?(left/60).toFixed(1)+'s':cost+' EN',327+43*i,536,8,700,'#c4dfd5','center');}
 }
 if(shell&&G.frame%7===0){
  for(const [i,k] of RANKS.entries()){const btn=shell.querySelector('[data-action='+k+']');if(btn){const n=p.cds[k]||0;btn.dataset.sub=n>0?(n/60).toFixed(1)+'s':(classOf(p).sk[i][3]||0)+' EN';}}
  const ult=shell.querySelector('[data-action=ult]');if(ult)ult.dataset.sub=RUN.ult?ultCost(1,p)+' EN':'锁定';
 }
 if(G.state==='over'&&!overlay)showEnd(true);
}
function showEnd(failed=false){
 overlay=document.createElement('section');overlay.className='dng-overlay';overlay.innerHTML='<article><small>METRO UNDERWORLD</small><h2>'+ (failed?'撤离失败':'本层净化完成')+'</h2><p>探索 '+Object.values(S.rooms).filter(r=>r.visited).length+' / '+S.map.rooms.length+' 间 · '+RUN.cr+' CR</p><button id="dngAgain">重新开始</button>'+(failed?'':'<button id="dngNext">乘升降梯 · 下一层试跑</button>')+'</article>';
 document.body.append(overlay);overlay.querySelector('#dngAgain').onclick=()=>begin(G.players[0].cls);
 if(!failed)overlay.querySelector('#dngNext').onclick=()=>{overlay.remove();overlay=null;S.floor++;S.seed=(S.map.seed+9973)>>>0;S.current='start';resetFloor(S.seed,true);};
}
function mount(){
 shell=document.createElement('aside');shell.id='dngControls';shell.innerHTML='<button id="dngReset">重开</button><div class="dng-mobile"><div id="dngStick"><i></i></div><div id="dngActions"></div></div>';
 document.body.append(shell);shell.querySelector('#dngReset').onclick=()=>begin(G.players[0].cls);
 for(const [key,act] of [['J','light'],['K','heavy'],['L','dash'],['交互',null],['Q','gale'],['E','root'],['R','vac'],['F','beam'],['I','ult']]){
  const b=document.createElement('button');b.textContent=key;b.dataset.action=act||'interact';shell.querySelector('#dngActions').append(b);
  b.onpointerdown=e=>{e.preventDefault();if(!act){S.interact=true;return;}b.setPointerCapture(e.pointerId);devPress(DEV.solo,act);};b.onpointerup=b.onpointercancel=()=>{if(act)devRelease(DEV.solo,act);};
 }
 const stick=shell.querySelector('#dngStick'),dot=stick.firstChild;let id=null;
 function joy(e){if(e.pointerId!==id)return;const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width*.5,y=e.clientY-r.top-r.height*.5,n=Math.max(r.width*.35,Math.hypot(x,y));dot.style.transform='translate('+x/n*14+'px,'+y/n*14+'px)';for(const [k,q] of [['left',x<-8],['right',x>8],['up',y<-8],['down',y>8]])DEV.solo.held[k]=q;}
 stick.onpointerdown=e=>{id=e.pointerId;stick.setPointerCapture(id);joy(e);};stick.onpointermove=joy;stick.onpointerup=stick.onpointercancel=()=>{id=null;for(const k of ['left','right','up','down'])devRelease(DEV.solo,k);dot.style.transform='';};
}
function boot(){
 const css=document.createElement('link');css.rel='stylesheet';css.href='dungeon-world/ui.css';document.head.append(css);
 overlay=document.createElement('section');overlay.className='dng-overlay';
 overlay.innerHTML='<article><small>SMOG CITY SMACKDOWN / SOLO</small><h2>地下净化站</h2><p>沿连续走廊探索。保留原版招式，无普通跳跃。</p><div class="dngHeroes"><button data-dungeon-hero="wukong"><img src="art/wukong.webp" alt="">孙悟空</button><button data-dungeon-hero="tesla"><img src="art/tesla.webp" alt="">特斯拉</button></div><p id="dngLoading">准备场景素材…</p></article>';
 document.body.append(overlay);const choices=[...overlay.querySelectorAll('[data-dungeon-hero]')];for(const b of choices){b.disabled=true;b.onclick=()=>begin(b.dataset.dungeonHero);}
 V.ready.then(()=>{for(const b of choices)b.disabled=false;document.querySelector('#dngLoading')?.remove();}).catch(()=>{const t=document.querySelector('#dngLoading');if(t)t.textContent='场景资源没加载完，请刷新。';});
}
addEventListener('keydown',e=>{if(active()&&!e.repeat&&e.code==='KeyX')S.interact=true;});
window.DungeonWorld=Object.freeze({active,scope,unscope,input,bound,enemyBound,blockShot,blockHit,loot,exit,paint,unpaint,depth,hud,tick,snapshot});
document.addEventListener('DOMContentLoaded',boot,{once:true});
})();
