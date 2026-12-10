/* Loopback-only reboot candidate for the newer two-device kit. */
const NW_IRON=(()=>{
 'use strict';
 const DEPTH_RATIO=1.44, F_RADIUS=26, F_IMPACT_TICK=15, F_BEAM_LIFE=34;
 function contains(a,b,q,r,zr){
  const dx=b.x-a.x,dy=(b.y-a.y)*DEPTH_RATIO, qy=(q.y-a.y)*DEPTH_RATIO,den=dx*dx+dy*dy;
  const f=Math.min(1,Math.max(0,den?((q.x-a.x)*dx+qy*dy)/den:0));
  return Math.hypot(q.x-a.x-dx*f,qy-dy*f)<=r &&
   Math.abs((q.z||0)-(a.z||0)-((b.z||0)-(a.z||0))*f)<=zr;
 }
 const key=q=>q.uid??q.id;
 const snapshot=(a,b,qs,r,zr)=>new Set(qs.filter(q=>contains(a,b,q,r,zr)).map(key));
 const canStrike=(ids,seen,q,a,b,r,zr)=>ids.has(key(q))&&!seen.has(key(q))&&contains(a,b,q,r,zr);
 if(typeof module==='object'&&module.exports) return module.exports={contains,snapshot,canStrike};
 const ID='ironman', active=location.port==='53967'&&['127.0.0.1','localhost'].includes(location.hostname)&&[ID,'captain-iron','captain-iron-strange','private-four','private-five','private-six','private-eight','private-ten','private-twelve','private-fourteen','private-sixteen','private-eighteen','private-twenty','private-twenty-one','private-twenty-three-mechanics'].includes(new URLSearchParams(location.search).get('newKits'));
 if(active)(globalThis.SMOG_DEBUT||=[]).push({roster:[{id:ID,name:'IRON MAN',zh:'钢铁侠',roleIndex:2,arch:'engineer',hp:105,dmg:1,armor:1.01,col:'#df7f55',
  title:'HOLD A CROSSFIRE',field:'Repulsor Relay',bio:'Set two short-lived devices, then fight around the line between them.',el:'energy',look:{body:'#772b28',trim:'#de994f',legs:'#642722'}}],install(){}});
 const K={q:'ironRelay',e:'ironAnchor',r:'ironPlate',f:'ironCross'};
 const vault=new WeakMap(), openingHolds=new WeakMap(), tags=new WeakMap();
 const own=p=>active&&p?.cls===ID;
 function state(p){
  let d=vault.get(p);
  if(!d||d.game!==G||d.round!==G.pvp?.round||d.uid!==p.uid) {
   d={game:G,round:G.pvp?.round,uid:p.uid,q:null,e:null,opening:null,bonus:-999};
   vault.set(p,d);
  }
  return d;
 }
 const valid=p=>own(p)&&live(p)&&G.players.includes(p);
 const allowed=(p,q)=>q!==p&&live(q)&&q.hp>0&&(!q.isP||(!q.elim&&!q.netGone&&!sameSide(p,q)));
 const targets=p=>((G.pvp?G.players:foes(p))).filter(q=>allowed(p,q));
 const point=p=>({x:p.x,y:p.y,z:p.z||0});
 const dir=p=>Math.sign(p.face)||1;
 const setpoint=(p,length,side=dir(p))=>({x:clamp(p.x+side*length,34,W-34),y:clamp(p.y,GT+2,GB-2),z:0});
 const amp=(v,lv)=>v*(lv>=2?1.12:1);
 const aim=(p,q)=>Math.sign(q.x-p.x)||dir(p);
 function strike(p,q,o,hit,push=2){
  const bef=q.hp,old=q.barrier||0;
  hkHit(p,q,{dmg:hit, kb:push,stun:12,el:'energy',...o},aim(p,q));
  return q.hp<bef-.001||(q.barrier||0)<old-.001;
 }
 function statusHit(p,q,a,d,blocked){
  if(!valid(p)||d<=.05||blocked||!a.iron||a.sig)return;
  let m=tags.get(q);if(!m)tags.set(q,m=new WeakMap());
  const last=m.get(p),s=state(p),source=a.iron;
  const follow=last?.game===G&&last.round===G.pvp?.round&&last.uid===p.uid&&last.source!==source&&G.frame-last.at<=240;
  if(follow&&G.frame-s.bonus>=420){s.bonus=G.frame;m.delete(p);gainMeter(p,4,true);}
  else if(source==='q'||source==='e')m.set(p,{at:G.frame,game:G,round:G.pvp?.round,uid:p.uid,source});
 }
 const wiring=r=>r&&!r.dead&&r.t<r.life&&G.hk.includes(r)?r:null;
 function drop(p,slot,location,level){
  const s=state(p),old=s[slot];
  if(old)old.dead=true;
  const o=hkFx({kind:'iron-device',by:p,...location,a:dir(p),b:slot==='q'?0:1,life:slot==='q'?438:522,
   pvpRound:G.pvp?.round,tick:v=>{if(!valid(p))v.dead=true;}});
  s[slot]=o;
  return o;
 }
 function q(p,lv){
  const a=point(p), b=setpoint(p,122);
  for(const e of targets(p))if(contains(a,b,e,22,27)) strike(p,e,{iron:'q'},amp(8,lv),6);
  drop(p,'q',b,lv);
  sfx('swing');
 }
 function e(p,lv){
  const a=setpoint(p,188), o=drop(p,'e',a,lv);
  for(const q of targets(p))if(contains(a,a,q,38,32)&&strike(p,q,{iron:'e'},amp(6.4,lv)))pinE(q,o,36,36);
  sfx('zap');
 }
 function r(p,lv){
  const s=state(p),nearest=[wiring(s.q),wiring(s.e)].filter(Boolean).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  p.barrier=Math.max(p.barrier||0,9);p.barrierT=Math.max(p.barrierT||0,156);
  if(nearest)Object.assign(nearest,setpoint(p,45,-dir(p)));
  const a=setpoint(p,56);
  for(const q of targets(p))if(contains(a,a,q,28,28)) strike(p,q,{iron:'r'},amp(3.2,lv));
  sfx('clang');
 }
 function endpoints(p){
  const s=state(p),q=wiring(s.q),e=wiring(s.e);
  if(q&&e)return [point(q),point(e)];
  if(q||e)return [point(p),point(q||e)];
  return null;
 }
 // Existing HK wire fields carry only display endpoints, never damage or authority.
 function beam(p,a,b,life,mode,tick){
  return hkFx({kind:'iron-line',by:p,x:a.x,y:a.y,z:a.z,r:b.x,a:b.y,b:b.z,n:mode,life,pvpRound:G.pvp?.round,tick});
 }
 const needsDevice=(p,k)=>own(p)&&(k==='beam'||k==='ult')&&!endpoints(p);
 function noDevice(p){popText(p.x,p.y-p.z-110,L('DEPLOY A RELAY FIRST'),'#ffe08a',15,35);sfx('warn');}
 function captureF(p,slot){if(own(p)&&slot==='beam')state(p).f=endpoints(p);}
 function f(p,lv){
  const s=state(p),path=s.f||endpoints(p);s.f=null;if(!path)return;
  const [a,b]=path;
  beam(p,a,b,F_BEAM_LIFE,0,o=>{
   if(!valid(p)){o.dead=true;return;}
   if(o.t!==F_IMPACT_TICK)return;
   for(const e of targets(p))if(contains(a,b,e,F_RADIUS,36))strike(p,e,{iron:'f',ironDash:true},amp(14.4,lv),5);
  });
  sfx('warn');
 }
 function start(p){
  if(!own(p))return;
  const line=endpoints(p),s=state(p);
  // For two devices, move the nearer endpoint; the far endpoint stays fixed.
  const a=line?.[0],b=line?.[1];
  if(!a||!b){s.opening=null;return;}
  const da=Math.hypot(a.x-p.x,a.y-p.y),db=Math.hypot(b.x-p.x,b.y-p.y);
  const from=da<=db?a:b, anchor=da<=db?b:a;
  const candidates=targets(p), ids=snapshot(from,anchor,candidates,30,45);
  const token={from,anchor,ids,game:G,p,until:G.frame+43,round:G.pvp?.round};
  s.opening=token;
  if(G.pvp)for(const q of candidates)if(ids.has(key(q))) {
   const prev=openingHolds.get(q);
   if(holding(q,prev))continue;
   openingHolds.set(q,{token,q:point(q),uy:q.uid});
   lock(q);
  }
 }
 function holding(q,h){return h&&h.uy===q.uid&&h.token.game===G&&G.pvp?.round===h.token.round&&G.frame<h.token.until&&valid(h.token.p)&&h.token.p.state==='ult';}
 function lock(q){
  if(!active||!G.pvp)return false;
  const h=openingHolds.get(q);if(!holding(q,h))return false;
  q.x=h.q.x;q.y=h.q.y;q.z=h.q.z;q.vx=0;q.vy=0;q.vz=0;
  return true;
 }
 function ult(p,T,fire){
  if(!fire)return;
  const s=state(p), k=s.opening;s.opening=null;
  if(!k)return;
  if(G.pvp)for(const e of targets(p))if(openingHolds.get(e)?.token===k)openingHolds.delete(e);
  const seen=new Set();
  const frameHit=(a,b)=>{for(const e of targets(p)){
   if(G.pvp?!canStrike(k.ids,seen,e,a,b,30,45):seen.has(key(e))||!contains(a,b,e,30,45))continue;
   if(G.pvp&&!pvpHittable(e,true))continue;
   seen.add(key(e));
   const raw=G.pvp?25.6/(PVP_DMG*pvpOutput(p)*Math.max(1,pvpDamageScale()*elMul(pvpElementOf(p),pvpElementOf(e)))):25.6;
   if(strike(p,e,{iron:'i',ironDash:true,ult:true,noMeter:true},raw,4))pinE(e,null,36,36);
  }};
  frameHit(k.from,k.anchor);
  beam(p,k.from,k.anchor,127,1,o=>{
   if(!valid(p)){o.dead=true;return;}
   const left=point(p);o.x=left.x;o.y=left.y;o.z=left.z;
   if(o.t%6===0)frameHit(left,k.anchor);
  });
 }
 const images={};
 if(active) for(const [k,src] of Object.entries({device:'fx/ironman-relay.webp',line:'fx/ironman-fireline.webp'})){
  const i=new Image();i.decoding='async';i.src=src;images[k]=i;
 }
 function drawDevice(o){
  const i=images.device;if(!i?.naturalWidth)return;
  const w=42,h=w*i.naturalHeight/i.naturalWidth,hover=Math.sin(o.t*.2)*3+(o.b?6:0);
  ctx.save();ctx.globalAlpha*=clamp((o.life-o.t)/12,0,1);ctx.drawImage(i,o.x-w/2,o.y-hover-h/2-12,w,h);ctx.restore();
 }
 function drawLine(o){
  const i=images.line;if(!i?.naturalWidth)return;
  const dy=o.a-o.b-(o.y-o.z),dx=o.r-o.x,w=Math.hypot(dx,dy),h=20;
  if(w<1)return;
  const warning=o.life===F_BEAM_LIFE&&o.t<F_IMPACT_TICK;
  if(warning){
   // Paint the existing fireline on the floor, in the same stretched depth space as the hit query.
   const floorDy=(o.a-o.y)*DEPTH_RATIO, floorLength=Math.hypot(dx,floorDy);
   if(floorLength>=1){
    ctx.save();ctx.translate(o.x,o.y);ctx.scale(1,1/DEPTH_RATIO);ctx.rotate(Math.atan2(floorDy,dx));
    ctx.globalAlpha*=.48;ctx.drawImage(i,0,-F_RADIUS,floorLength,2*F_RADIUS);ctx.restore();
   }
  }
  ctx.save();ctx.translate(o.x,o.y-o.z-17);ctx.rotate(Math.atan2(dy,dx));
  ctx.globalAlpha*=clamp((o.life-o.t)/10,0,1)*(warning?.44:1);ctx.drawImage(i,0,-h/2,w,h);ctx.restore();
 }
 function register(){
  if(!active)return;
  const desc=[
   'Knock back foes in a short repulsor lane and put a temporary device at the end.',
   'Place a second device farther out and bind foes hit on landing for 0.6 seconds.',
   'Gain 9 shield and drag the nearer device behind you.',
   'After a brief warning, strike once between two devices, or from you to one.',
   'Commit the opening firing line, then move one end while the opposite device stays fixed. Each eligible enemy can be struck only once.'
  ];
  hkHero(ID,{ult:'Veronica Takeover',ud:desc[4],sk:[
   [K.q,'Palm Repulsor',295,0,desc[0],'DAMAGE',['Relay and light shove','Stronger hit','Stronger hit']],
   [K.e,'Magnetic Anchor',385,0,desc[1],'CONTROL',['0.6 s bind','Stronger hit','Stronger hit']],
   [K.r,'Armor Close',455,0,desc[2],'SUPPORT',['9 shield','Stronger contact','Stronger contact']],
   [K.f,'Crossfire',590,50,desc[3],'DAMAGE',['One delayed line','Stronger hit','Stronger hit']]],
   sig:{name:'Device Handoff',unit:100,desc:'A successful device hit followed by a different skill gives 4 energy, once every 7 seconds.',hit:statusHit,reset:p=>vault.delete(p)}
  });
  HK[K.q]={at:5,dur:20,fn:q};
  HK[K.e]={at:8,dur:25,fn:e};
  HK[K.r]={at:6,dur:24,fn:r};
  HK[K.f]={at:10,dur:34,fn:f};
  HULT[ID]={tick:ult,impactFlash:()=>.07};
  CINE_PROFILE[ID]={beam:.45,ult:1.1};
  Object.assign(I18N.s,{'Palm Repulsor':'掌心斥力','Magnetic Anchor':'磁力锚','Armor Close':'装甲闭合','Crossfire':'交叉火网','Veronica Takeover':'维罗妮卡接管','Device Handoff':'装置交接','DEPLOY A RELAY FIRST':'先部署一台装置'});
 }
 function registerFx(){
  if(!active)return;
  hkKind('iron-device',drawDevice,false);hkKind('iron-line',drawLine,true);
 }
 return {active,own,register,registerFx,start,lock,captureF,needsDevice,noDevice,bypass:(p,a)=>own(p)&&a?.ironDash===true};
})();
