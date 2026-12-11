/* Isolated topology prototype. Combat remains in index.html's native engine. */
(function(){
'use strict';
if(!SOLO_CONNECTED)return;
const R={
 start:{x:34,y:222,w:195,h:206,name:'入口',tone:'#7eac72'},
 yard:{x:294,y:217,w:280,h:218,name:'清扫大厅',tone:'#c38f62'},
 market:{x:318,y:76,w:231,h:106,name:'补给商店',tone:'#75bead'},
 boss:{x:642,y:218,w:281,h:217,name:'污染核心',tone:'#bc7184'}
};
const L={
 west:{x:229,y:281,w:65,h:72,name:'西廊'},
 north:{x:401,y:182,w:75,h:35,name:'北廊'},
 east:{x:574,y:281,w:68,h:72,name:'东廊'}
};
const inside=(r,x,y)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
function roomAt(x,y){return Object.keys(R).find(k=>inside(R[k],x,y))||'hall';}
let S=null,shop=null,front=null,controls=null;
const geo=Object.values(R).concat(Object.values(L));
function floor(x,y){return geo.some(r=>inside(r,x,y));}
function closed(){return S.phase==='yard'?[{x:292,y:281,w:14,h:72},{x:562,y:281,w:13,h:72},{x:401,y:214,w:75,h:15}]:S.phase==='boss'?[{x:640,y:281,w:14,h:72}]:!S.cleared?[{x:562,y:281,w:13,h:72},{x:401,y:214,w:75,h:15}]:[];}
function valid(x,y,r=9,box=null){
 if(!Number.isFinite(x)||!Number.isFinite(y))return false;
 const gates=closed(),d=r*Math.SQRT1_2;
 for(const [dx,dy] of [[0,0],[-r,0],[r,0],[0,-r],[0,r],[-d,-d],[-d,d],[d,-d],[d,d]]){
  const sx=x+dx,sy=y+dy;
  if(!floor(sx,sy)||box&&!inside(box,sx,sy)||gates.some(q=>inside(q,sx,sy)))return false;
 }
 return true;
}
function sweep(p,prior,r,box){
 const tx=p.x,ty=p.y,legal=(x,y)=>valid(x,y,r,box);
 let [x,y]=prior||[tx,ty];
 if(!legal(x,y)){
  const last=S.legal.get(p), anchor=box?[box.x+box.w*.5,box.y+box.h*.5]:[116,318];
  if(last&&legal(...last))[x,y]=last;else [x,y]=anchor;
 }
 const dst=Math.hypot(tx-x,ty-y);
 if(Number.isFinite(dst)&&dst>0){
  const k=Math.min(1,1500/dst),n=Math.ceil(dst*k/6),dx=(tx-x)*k/n,dy=(ty-y)*k/n;
  for(let i=0;i<n;i++){
   if(legal(x+dx,y+dy)){x+=dx;y+=dy;}
   else{
    let moved=false;
    if(dx&&legal(x+dx,y)){x+=dx;moved=true;}
    if(dy&&legal(x,y+dy)){y+=dy;moved=true;}
    if(!moved)break;
   }
   if(p.isP&&enter(x,y))break;
  }
 }
 if('vx' in p&&(!Number.isFinite(p.vx)||!Number.isFinite(tx)||Math.abs(x-tx)>.02))p.vx=0;
 if('vy' in p&&(!Number.isFinite(p.vy)||!Number.isFinite(ty)||Math.abs(y-ty)>.02))p.vy=0;
 if(!Number.isFinite(p.z)){p.z=0;if('vz' in p)p.vz=0;}
 p.x=x;p.y=y;S.legal.set(p,[x,y]);
}
function bound(p,prior){sweep(p,prior,9,R[S.phase]);}
function enemyBound(e,prior){if(R[S.phase])sweep(e,prior,Math.min(13,(e.T.w||24)*.33),R[S.phase]);}
function move(p,x,y){
 const prior=[p.x,p.y];p.x=x;p.y=y;
 if(p.isP)bound(p,prior);else enemyBound(p,prior);
}
function settle(){
 for(const o of [...G.players,...G.enemies]){
  const q=S.legal.get(o);if(!q||q[0]!==o.x||q[1]!==o.y||!Number.isFinite(o.z)){
   // The new spawn point is legitimate only inside its encounter box.
   const prior=q||[o.x,o.y];if(o.isP)bound(o,prior);else enemyBound(o,prior);
  }
 }
}
function enter(x,y){
 const key=roomAt(x,y);
 if(key!=='hall')S.vis.add(key);
 if(S.phase!=='idle')return false;
 if(!S.cleared&&key==='yard'&&x>329&&y>R.yard.y+25&&y<R.yard.y+R.yard.h-25){fight('yard');return true;}
 if(S.cleared&&!S.done&&key==='boss'&&x>674&&y>R.boss.y+25&&y<R.boss.y+R.boss.h-25){fight('boss');return true;}
 return false;
}
function nativeSpawn(type,x,y){const e=spawn(type);Object.assign(e,{x,y,cd:Math.max(38,e.cd)});return e;}
function fight(k){
 S.phase=k; S.phaseStart=G.frame;
 G.bhz=[];G.winT=0;G.between=0;
 if(k==='yard'){
  nativeSpawn('gob',430,335);nativeSpawn('bot',515,284);nativeSpawn('blob',507,382);
 }else{
  RUN.ult=true;
  nativeSpawn('golem',812,333);
 }
}
function tick(){
 const p=G.players[0];
 if(!p||p.hp<=0||G.state!=='play')return;
 const k=roomAt(p.x,p.y);enter(p.x,p.y);
 if(S.phase!=='idle'){
  settle();
  if(G.frame>S.phaseStart+3&&!G.enemies.some(e=>!e.dead&&!e.remove&&e.hp>0)){
   const phase=S.phase;S.phase='idle';
   S.cleared=true;
   if(phase==='yard'){S.credits+=12;sfx('clear');}
   else {S.done=true;sfx('win');}
  }
 }
 if(k==='market'&&hypDist(p.x-432,p.y-136)<30){if(!S.shopLatch&&!shop){S.shopLatch=true;openShop();}}else S.shopLatch=false;
}
function hypDist(a,b){return Math.hypot(a,b);}
function input(){const p=G.players[0];if(!p)return;p.buf.jump=0;delete p.inp.held.jump;}
function active(){return !!(S&&typeof G!=='undefined'&&G===S.game);}
function exit(){GT=335;GB=505;closeShop();controls?.remove();controls=null;S=null;}
function start(hero){
 closeShop();controls?.remove();controls=null;initAudio();MODE='solo';PVP=null;RUNON=true;LEVEL=0;
 GT=81;GB=454;
 RUN={v:1,hero,world:0,stage:0,loop:0,cr:0,gas:0,sk:{gale:1,root:1,vac:1,beam:1},ult:false,perks:[],hp:1,meter:125,seed:973911,rr:0,diff:DIFF};
 SOLO_CLS=hero;
 newGame('play');
 G.queue=[];G.wave=0;G.waveMax=0;G.props=[];G.banner=0;G.waves=[{name:'DUNGEON',spawns:[],max:1,d:0}];G.aq=100;G.aqFloor=100;G.truckT=99999;
 const p=G.players[0];p.x=116;p.y=318;p.vx=0;p.vy=0;
 S={game:G,phase:'idle',legal:new WeakMap([[p,[p.x,p.y]]]),phaseStart:0,cleared:false,done:false,credits:0,vis:new Set(['start']),shopLatch:false};
 if(front){front.remove();front=null;}
 mountControls();
}
function rect(r,fill){ctx.fillStyle=fill;ctx.fillRect(r.x,r.y,r.w,r.h);}
function stroke(r,col,w){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.strokeRect(r.x,r.y,r.w,r.h);}
function paint(){
 ctx.fillStyle='#0b1518';ctx.fillRect(-24,-24,W+48,H+48);
 ctx.save();ctx.beginPath();for(const r of geo)ctx.rect(r.x,r.y,r.w,r.h);ctx.clip();
 for(let y=66;y<445;y+=20)for(let x=27;x<925;x+=20){const k=((x*29+y*59)%31)/31;ctx.fillStyle='rgb('+Math.floor(46+k*12)+','+Math.floor(69+k*13)+','+Math.floor(72+k*15)+')';ctx.fillRect(x+1,y+1,19,19);}
 for(const [key,r] of Object.entries(R)){rect(r,r.tone+(S.vis.has(key)?'25':'11'));stroke({x:r.x+5,y:r.y+5,w:r.w-10,h:r.h-10},r.tone+'65',2);}
 ctx.restore();
 for(const r of [...Object.values(R),...Object.values(L)])stroke(r,'#567879',2);
 for(const e of [{x:229,y:281,w:65,h:72},{x:401,y:182,w:75,h:35},{x:574,y:281,w:68,h:72}]){
 const grad=ctx.createLinearGradient(e.x,e.y,e.x+e.w,e.y+e.h);grad.addColorStop(0,'#68918f');grad.addColorStop(1,'#3b585a');rect({x:e.x+2,y:e.y+2,w:e.w-4,h:e.h-4},grad);}
 for(const [k,r] of Object.entries(R))txt(r.name,r.x+r.w/2,r.y+26,16,850,S.vis.has(k)?'#e5eddf':r.tone,'center');
 rect({x:400,y:112,w:64,h:11},'#8dd3b0');txt('走近柜台',432,158,12,700,'#dcf3dd','center');
 for(const r of closed()){rect(r,'#582e36');stroke(r,'#f6a083',2);ctx.save();ctx.beginPath();ctx.rect(r.x,r.y,r.w,r.h);ctx.clip();for(let x=r.x-r.h;x<r.x+r.w;x+=10){ctx.strokeStyle='#ffad7f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,r.y+r.h);ctx.lineTo(x+r.h,r.y);ctx.stroke();}ctx.restore();}
}
function hud(){
 const p=G.players[0];if(!p)return;
 ctx.fillStyle='#13242be6';ctx.fillRect(14,10,256,69);stroke({x:14,y:10,w:256,h:69},'#61867e',1);
 txt(classOf(p).name,24,25,13,850,'#e8ffed','left');
 bar(23,32,200,13,p.hp/p.maxHp,'#b04e42','#ec876d','HP '+hpText(p.hp));
 drawHealthShield(p,23,28,200);meterBar(p,23,52,200,10);txt(S.credits+' CR',258,58,12,750,'#e9cf94','right');
 txt('地下净化站 / 连通地图',W-22,26,17,850,'#d6eddb','right');
 const note=S.done?'已清除污染核心':S.phase==='yard'?'清场解锁东廊和商店':S.phase==='boss'?'击败污染核心':S.cleared?'可回头购物，或穿过东廊':'从西廊进入清扫大厅';
 txt(note,W-22,47,12,650,'#aac5b7','right');
 if(!matchMedia('(pointer:coarse)').matches){drawSkillRow(p,370,493,37,5,true);txt('方向键 / WASD · J 普攻 · K 重击 · L 冲刺 · 无跳跃',W/2,480,12,700,'#bccbc1','center');}
 if(S.done||p.hp<=0){ctx.fillStyle='#111e23ec';ctx.fillRect(300,194,360,113);txt(S.done?'已通关':'撤离失败',480,229,24,850,'#e0f5c8','center');txt('右上角可重开',480,265,13,700,'#eee','center');}
}
let paused=null;
function closeShop(){if(!shop)return;shop.remove();shop=null;if(paused===G&&G.state==='pause')G.state='play';paused=null;}
function openShop(){
 paused=G;G.state='pause';shop=document.createElement('section');shop.id='nativeShop';shop.className='con-overlay';shop.innerHTML='<div><small>METRO / SUPPLY</small><h2>补给商店</h2><p id="nativeBalance"></p><button data-purchase="heal">急救包 · 6 币</button><button data-purchase="meter">备用电芯 · 4 币</button><button id="nativeLeave">返回地图</button></div>';document.body.append(shop);
 const p=G.players[0];const refresh=()=>{shop.querySelector('#nativeBalance').textContent=S.credits+' 币；只补状态，不改技能';shop.querySelector('[data-purchase=heal]').disabled=S.credits<6||p.hp>=p.maxHp;shop.querySelector('[data-purchase=meter]').disabled=S.credits<4||p.meter>=MAXM;};
 shop.querySelector('[data-purchase=heal]').onclick=()=>{if(S.credits>=6&&p.hp<p.maxHp){S.credits-=6;restoreHp(p,p.maxHp*.3);refresh();}};
 shop.querySelector('[data-purchase=meter]').onclick=()=>{if(S.credits>=4&&p.meter<MAXM){S.credits-=4;gainMeter(p,40,true);refresh();}};
 shop.querySelector('#nativeLeave').onclick=closeShop;refresh();
}
function mountControls(){
 controls=document.createElement('aside');controls.id='conControls';controls.innerHTML='<button id="conReset">重开</button><div class="con-mobile"><div id="conStick"><i></i></div><div id="conActions"></div></div>';document.body.append(controls);
 controls.querySelector('#conReset').onclick=()=>start(G.players[0].cls);
 const actions=controls.querySelector('#conActions');
 for(const [key,act] of [['J','light'],['K','heavy'],['L','dash'],['Q','gale'],['E','root'],['R','vac'],['F','beam'],['I','ult']]){
   const b=document.createElement('button');b.textContent=key;b.dataset.action=act;actions.append(b);
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);devPress(DEV.solo,act);};
   b.onpointerup=b.onpointercancel=()=>devRelease(DEV.solo,act);
 }
 const stick=controls.querySelector('#conStick'),dot=stick.firstChild;let id=null;
 function release(){for(const a of ['left','right','up','down'])devRelease(DEV.solo,a);dot.style.transform='';}
 function joy(e){if(e.pointerId!==id)return;const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const n=Math.max(r.width*.34,hypDist(x,y));dot.style.transform='translate('+x/n*14+'px,'+y/n*14+'px)';for(const [k,p] of [['left',x<-8],['right',x>8],['up',y<-8],['down',y>8]])DEV.solo.held[k]=p;}
 stick.onpointerdown=e=>{id=e.pointerId;stick.setPointerCapture(id);joy(e);};stick.onpointermove=joy;stick.onpointerup=stick.onpointercancel=()=>{id=null;release();};
}
function boot(){
 const st=document.createElement('style');st.textContent='.con-overlay{position:fixed;inset:0;z-index:2147480000;background:#09171bec;display:grid;place-items:center;font:600 15px system-ui;color:#e6f4ec;padding:14px;text-align:center}.con-overlay>div{max-width:660px}.con-overlay h2{font-size:clamp(24px,5vw,48px);margin:5px}.con-overlay small{color:#9ae2bb;font:700 12px monospace;letter-spacing:.15em}.con-overlay button,#conControls button{border:1px solid #7aaf9f;border-radius:6px;background:#193437;color:#f3faff;padding:8px 14px;margin:3px;cursor:pointer}.con-overlay button:disabled{opacity:.45}.con-heroes{display:flex;justify-content:center;gap:12px}.con-heroes button{min-width:140px;display:grid;justify-items:center;gap:4px;overflow:hidden}.con-heroes img{width:min(27vw,150px);height:clamp(75px,26vh,190px);object-fit:cover;object-position:50% 26%;border-radius:5px}#conControls{position:fixed;inset:0;z-index:500;pointer-events:none}#conControls button,#conStick{pointer-events:auto;touch-action:none}#conReset{position:absolute;left:50%;top:3%;transform:translateX(-50%)}.con-mobile{display:none}@media(pointer:coarse){.con-mobile{display:block}#conStick{position:absolute;bottom:8%;left:5%;width:67px;aspect-ratio:1;border-radius:100%;border:1px solid #a2c6bb;background:#17262b9d;display:grid;place-items:center}#conStick i{width:23px;aspect-ratio:1;border-radius:100%;background:#b9ece5;pointer-events:none}#conActions{position:absolute;right:3%;bottom:8%;display:grid;grid-template-columns:repeat(4,1fr)}#conActions button{padding:7px 10px}}';
 document.head.append(st);front=document.createElement('section');front.className='con-overlay';front.innerHTML='<div><small>SMOG CITY SMACKDOWN / SOLO PROTOTYPE</small><h2>地下净化站</h2><p>旧版原招式 · 无跳跃 · 一整张连通地图</p><div class="con-heroes"><button data-native-hero="wukong"><img src="art/wukong.webp" alt="">孙悟空</button><button data-native-hero="tesla"><img src="art/tesla.webp" alt="">特斯拉</button></div></div>';document.body.append(front);
 for(const b of front.querySelectorAll('[data-native-hero]'))b.onclick=()=>start(b.dataset.nativeHero);
}
window.ConnectedSolo={active,exit,input,bound,enemyBound,move,settle,tick,paint,hud,snapshot(){const p=G?.players?.[0];return S?{room:roomAt(p.x,p.y),x:p.x,y:p.y,z:p.z,hero:p.cls,phase:S.phase,done:S.done,cleared:S.cleared,credits:S.credits,shop:!!shop,ult:RUN.ult,vis:[...S.vis],state:p.state,cd:{...p.cds}}:null;}};
document.addEventListener('DOMContentLoaded',boot,{once:true});
})();

