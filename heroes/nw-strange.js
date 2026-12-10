/* Loopback-only candidate from the new roster brief; no borrowed character art. */
const NW_STRANGE=(()=>{
 'use strict';
 const ID='doctorstrange', active=typeof location!=='undefined'&&location.port==='53967'&&['127.0.0.1','localhost'].includes(location.hostname)&&['doctorstrange','captain-iron-strange','private-four','private-five','private-six','private-eight','private-ten','private-twelve','private-fourteen','private-sixteen','private-eighteen','private-twenty','private-twenty-one','private-twenty-three-mechanics'].includes(new URLSearchParams(location.search).get('newKits'));
 const dist=(a,b)=>Math.hypot(a.x-b.x,1.5*(a.y-b.y));
 const inside=(a,b,r,z=38)=>dist(a,b)<=r&&Math.abs((a.z||0)-(b.z||0))<=z;
 const pt=p=>({x:p.x,y:p.y,z:p.z||0});
 function lane(a,b,p,r,z=30){
  const x=b.x-a.x,y=1.5*(b.y-a.y),px=p.x-a.x,py=1.5*(p.y-a.y),v=x*x+y*y;
  const t=v?Math.max(0,Math.min(1,(x*px+y*py)/v)):0;
  return Math.hypot(px-x*t,py-y*t)<=r&&Math.abs((p.z||0)-(a.z||0)-((b.z||0)-(a.z||0))*t)<=z;
 }
 if(typeof module==='object'&&module.exports)return module.exports={inside,lane};
 if(active)(globalThis.SMOG_DEBUT||=[]).push({roster:[{id:ID,name:'DOCTOR STRANGE',zh:'奇异博士',roleIndex:2,arch:'control',hp:100,dmg:1,armor:1,col:'#53d3ae',title:'MIRROR SPACE',field:'Linked Gates',bio:'Place mirror gates to redirect your spell or provide an escape route.',el:'energy',look:{body:'#244660',trim:'#57d6a8',legs:'#2a2a43'}}],install(){}});
 const slots={q:'strangeGate',e:'strangeBind',r:'strangeRetreat',f:'strangeFold'}, states=new WeakMap(), holds=new WeakMap(), ported=new WeakMap(), tags=new WeakMap();
 const own=p=>active&&p?.cls===ID;
 const valid=p=>own(p)&&live(p)&&p.hp>0&&G.players.includes(p);
 const sign=p=>Math.sign(p.face)||1;
 const room=(p,x,y)=>({x:clamp(x,35,W-35),y:clamp(y,GT+8,GB-8),z:0});
 const go=(p,x,y)=>{Object.assign(p,room(p,x,y),{vx:0,vy:0,vz:0});};
 function kit(p){
  let s=states.get(p);
  if(!s||s.g!==G||s.round!==G.pvp?.round||s.uid!==p.uid){
   s={g:G,round:G.pvp?.round,uid:p.uid,ab:[],last:-999};states.set(p,s);
  }
  return s;
 }
 const available=o=>o&&!o.dead&&o.t<o.life&&G.hk.includes(o);
 const pair=p=>kit(p).ab.filter(available);
 const targets=p=>(G.pvp?G.players:G.enemies).filter(q=>live(q)&&q.hp>0&&q!==p&&!q.netGone&&!q.out&&(!q.isP||!sameSide(p,q)));
 const eligible=(q,dash)=>!q.isP||pvpHittable(q,dash);
 const rank=(n,lv)=>n*(lv>=2?1.12:1)*(lv>=3?1.08:1);
 function hit(p,q,n,source,dash=false,bound=false){
  if(!eligible(q,dash))return false;
  let actual=G.pvp?n/(PVP_DMG*pvpOutput(p)):n;
  // Preserve the engine's affinity and custom match rules, except I's submitted max.
  if(G.pvp&&source==='i')actual/=Math.max(1,pvpDamageScale()*elMul(pvpElementOf(p),pvpElementOf(q)));
  const hp=q.hp;
  hkHit(p,q,{dmg:actual,strange:source, strangeDash:dash, noMeter:source==='i',ult:source==='i', kb:0,stun:bound?12:7,hs:0,el:'energy'},Math.sign(q.x-p.x)||sign(p));
  return q.hp<hp-.02;
 }
 function portal(t,p,v,which,life=900,tick){
  return hkFx({kind:'strange-gate',by:p,...v,b:which,r:t,life,pvpRound:G.pvp?.round,tick:o=>{if(!valid(p))o.dead=true;else tick?.(o);}});
 }
 function deploy(p,v){
  const s=kit(p);s.ab=s.ab.filter(available);
  if(s.ab.length===2)s.ab.shift().dead=true;
  const gate=portal(0,p,v,s.ab.length,s.ab.length?690:900);
  s.ab.push(gate);return gate;
 }
 function q(p,lv){
  const a=pt(p),sy=(p.inp.held.down?1:0)-(p.inp.held.up?1:0);
  const b=deploy(p,room(p,p.x+sign(p)*107,p.y+sy*45));
  for(const foe of targets(p))if(lane(a,b,foe,22)&&hit(p,foe,rank(6.4,lv),'q')){
   foe.vx=clamp((b.x-foe.x)*.17,-5,5);foe.vy=clamp((b.y-foe.y)*.17,-3,3);
   tags.set(foe,{by:p,uid:p.uid,g:G,round:G.pvp?.round,at:G.frame});
  }
  sfx('swing');
 }
 function pathFx(p,a,b,n,life,tick){
  return hkFx({kind:'strange-lane',by:p,...pt(a),r:b.x,a:b.y,b:b.z,px:n,py:0,life,pvpRound:G.pvp?.round,tick});
 }
 function e(p,lv){
  const ab=pair(p), through=!!p.inp.held.up&&ab.length>0;
  const a=through?pt(ab[ab.length-1]):pt(p);
  const b=room(p,a.x+sign(p)*178,a.y);b.z=a.z;
  pathFx(p,a,b,1,20);
  for(const foe of targets(p))if(lane(a,b,foe,18)&&hit(p,foe,rank(8,lv),'e',false,true)){
   pinE(foe,null,39,39);
   const tag=tags.get(foe),s=kit(p);
   if(through&&tag?.by===p&&tag.uid===p.uid&&tag.g===G&&tag.round===G.pvp?.round&&G.frame-tag.at<=900&&G.frame-s.last>=480){
    gainMeter(p,4,true);s.last=G.frame;tags.delete(foe);
   }
  }
  sfx('zap');
 }
 function r(p,lv){
  const a=pt(p), ab=pair(p);
  p.barrier=Math.max(7,p.barrier||0);p.barrierT=Math.max(150,p.barrierT||0);
  if(ab.length){
   const nearest=ab.slice().sort((x,y)=>dist(a,x)-dist(a,y))[0];
   if(dist(a,nearest)<=185&&!G.dungeon){go(p,nearest.x,nearest.y);if(ab.length===1&&dist(a,nearest)>38)deploy(p,room(p,a.x,a.y));}
  }
  portal(1,p,a,1,20);
  for(const foe of targets(p))if(inside(a,foe,40,30))hit(p,foe,rank(3.2,lv),'r');
  sfx('clang');
 }
 function requiresPair(p,k){const ab=own(p)&&k==='beam'?pair(p):null;return ab&&!(ab.length===2&&dist(ab[0],ab[1])>28);}
 function warn(p){popText(p.x,p.y-p.z-110,L('SET TWO SEPARATE GATES FIRST'),'#ffe08a',14,35);sfx('warn');}
 function capture(p,k){if(own(p)&&k==='beam')kit(p).fold=pair(p).map(pt);}
 function f(p,lv){
  const s=kit(p),ab=s.fold||pair(p).map(pt);s.fold=null;
  if(ab.length!==2)return;
  const [a,b]=ab;
  pathFx(p,a,b,0,32,o=>{
   if(!valid(p)){o.dead=true;return;}
   if(o.t===14)for(const foe of targets(p))if(lane(a,b,foe,23,35))hit(p,foe,rank(14.4,lv),'f',true);
  });
  sfx('warn');
 }
 function lock(q){
  if(!active||!G.pvp)return false;
  const h=holds.get(q);
  if(!h||q.uid!==h.uid||h.k.g!==G||h.k.round!==G.pvp.round||!valid(h.k.by)||h.k.by.state!=='ult'||G.frame>h.k.expires)return false;
  Object.assign(q,h.p,{vx:0,vy:0,vz:0});return true;
 }
 const RADIUS=110;
 function opening(p){
  const mid=room(p,p.x+sign(p)*125,p.y), d=sign(p);
  const a=room(p,mid.x-d*45,mid.y),b=room(p,mid.x+d*143,mid.y);
  const k={mid,a,b,g:G,round:G.pvp?.round,uid:p.uid,by:p,ids:new Set(),at:G.frame};
  if(G.pvp)for(const q of targets(p))if(inside(mid,q,RADIUS))k.ids.add(q.uid);
  return k;
 }
 function preCine(p){if(own(p))kit(p).planned=opening(p);}
 function start(p){
  if(!own(p))return;
  const s=kit(p),k=s.planned?.at===G.frame-1?s.planned:opening(p);s.planned=null;
  s.open=k;k.expires=G.frame+43;
  if(G.pvp)for(const foe of targets(p))if(k.ids.has(foe.uid)){
   holds.set(foe,{k,p:pt(foe),uid:foe.uid});lock(foe);
  }
 }
 const recast=p=>own(p)&&available(kit(p).field);
 function reclose(p){if(recast(p)&&ultCmdState(p))kit(p).field.close=true;}
 function travelers(p,k){
  if(G.dungeon)return;
  for(const v of G.players){
   if(!live(v)||v.hp<=0||v.netGone||v.out||v.elim||v.z>8||!['idle','walk','dash'].includes(v.state)||pinned(v))continue;
   if(!v.inp?.held||!['left','right','up','down'].some(dir=>v.inp.held[dir]))continue;
   if(ported.get(v)?.g===G&&ported.get(v).until>G.frame)continue;
   const near=inside(k.a,v,22,12)?[k.a,k.b]:inside(k.b,v,22,12)?[k.b,k.a]:null;
   if(!near||dist(...near)<45)continue;
   go(v,near[1].x,near[1].y+24);
   ported.set(v,{g:G,until:G.frame+36});
  }
 }
 function ult(p,t,fire){
  if(!fire)return;
  const s=kit(p),k=s.open;
  s.open=null;
  if(!k)return;
  for(const q of targets(p))if(holds.get(q)?.k===k)holds.delete(q);
  const ext1=portal(2,p,k.a,0,282), ext2=portal(2,p,k.b,1,282);
  const o=portal(3,p,k.mid,0,282,v=>{
   if(v.close&&v.t>=40||v.t===v.life-1){
    for(const q of targets(p))if((!G.pvp||k.ids.has(q.uid))&&inside(k.mid,q,RADIUS)&&hit(p,q,25.6,'i',true,true))pinE(q,null,33,33);
    portal(4,p,k.mid,1,18);
    ext1.dead=ext2.dead=v.dead=true;s.field=null;sfx('zap');
   }else travelers(p,k);
  });
  s.field=o;
 }
 const pics={};
 function imageOf(k,url){const i=new Image();i.decoding='async';i.src=url;pics[k]=i;}
 if(active){imageOf('gate','fx/strange-doorway.webp');imageOf('lash','fx/strange-lash.webp');}
 function render(k,x,y,w,h,alpha=1,angle=0){
  const i=pics[k];if(!i?.naturalWidth)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=alpha;
  ctx.drawImage(i,-w*.5,-h*.5,w,h);ctx.restore();
 }
 function drawGate(o){
  const n=o.r||0, fade=clamp((o.life-o.t)/12,0,1)*clamp(o.t/7,0,1);
  if(n===3){
   ctx.save();ctx.globalAlpha*=.85*fade;ctx.strokeStyle='#85e8d1';ctx.setLineDash([6,9]);ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(o.x,o.y,RADIUS,RADIUS/1.5,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  }else if(n===4)render('gate',o.x,o.y-15,220,80,fade);
  else render('gate',o.x,o.y-o.z-(n===1?19:35),n===1?52:72,n===1?50:76,fade);
 }
 function drawLane(o){
  const dy=(o.a-o.b)-(o.y-o.z),dx=o.r-o.x,w=Math.hypot(dx,dy);
  if(w<1)return;
  if(o.px===0&&o.t<14){
   ctx.save();ctx.globalAlpha*=.7;ctx.strokeStyle='#b5fbed';ctx.setLineDash([5,7]);ctx.beginPath();ctx.moveTo(o.x,o.y-o.z-13);ctx.lineTo(o.r,o.a-o.b-13);ctx.stroke();ctx.restore();
  }else render('lash',o.x+dx/2,o.y-o.z+dy/2-14,w,o.px===1?28:39,clamp((o.life-o.t)/10,0,1),Math.atan2(dy,dx));
 }
 function register(){
  if(!active)return;
  const d=['Open a short forward gate, drawing a clean hit toward it. Hold Up or Down to select a side lane.',
   'Bind a foe for 0.65 seconds. Hold Up to cast from the newest gate.',
   'Gain 7 shield and step to a nearby gate. Mirror fragments hit at your old location. One nearby gate links back to the departure spot.',
   'Fold the line between two placed gates. A warning gives foes time to leave its true path.',
   'Open a finite mirror field with an exit both sides can use. Press I once to close it; only opening-eligible opponents still inside can be struck in PvP.'];
  hkHero(ID,{ult:'Mirror Endgame',ud:d[4],sk:[
   [slots.q,'Gate Pull',450,0,d[0],'CONTROL',['Gate and tug','Stronger hit','Stronger hit']],
   [slots.e,'Crimson Bind',540,0,d[1],'CONTROL',['0.65 s bind','Stronger hit','Stronger hit']],
   [slots.r,'Mirror Retreat',600,0,d[2],'MOVE',['7 shield','Stronger fragments','Stronger fragments']],
   [slots.f,'Folded Corner',840,50,d[3],'DAMAGE',['One delayed strike','Stronger hit','Stronger hit']]],
   sig:{name:'Spatial Memory',unit:140,desc:'Hit through a gate after pulling the same enemy to recover 4 energy (8 seconds between triggers).',reset:p=>states.delete(p)}});
  HK[slots.q]={at:6,dur:22,fn:q};HK[slots.e]={at:8,dur:24,fn:e};HK[slots.r]={at:6,dur:22,fn:r,move:true};HK[slots.f]={at:8,dur:26,fn:f};
  HULT[ID]={tick:ult,impactFlash:()=>.06};
  CINE_PROFILE[ID]={beam:.45,ult:.85};
  CINE_ART[ID]=(p,c)=>render('gate',p.x,p.y-86,124,127,Math.sin(Math.PI*c.progress));
  CINE_F_LOCAL[ID]=(p,c)=>render('gate',p.x,p.y-48,78,82,Math.sin(Math.PI*c.progress));
  Object.assign(I18N.s,{'Gate Pull':'开门牵引','Crimson Bind':'绯红束缚','Mirror Retreat':'镜面退避','Folded Corner':'折叠街角','Mirror Endgame':'镜像棋局','Spatial Memory':'空间记忆','SET TWO SEPARATE GATES FIRST':'请先设置两个不同位置的门'});
 }
 function registerFx(){
  if(!active)return;
  hkKind('strange-gate',drawGate,false);hkKind('strange-lane',drawLane,true);
 }
 return {active,own,register,registerFx,requiresPair,warn,capture,recast,reclose,preCine,start,lock,bypass:(p,a)=>own(p)&&a?.strangeDash===true};
})();
