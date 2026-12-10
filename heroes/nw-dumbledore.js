/* Loopback-only original-51 candidate from the later roster brief. */
const NW_DUMBLE=(()=>{
 'use strict';
 const ID='dumbledore', active=location.port==='53967'&&['localhost','127.0.0.1'].includes(location.hostname)&&[ID,'private-five','private-six','private-eight','private-ten','private-twelve','private-fourteen','private-sixteen','private-eighteen','private-twenty','private-twenty-one','private-twenty-three-mechanics'].includes(new URLSearchParams(location.search).get('newKits'));
 if(active)(globalThis.SMOG_DEBUT||=[]).push({roster:[{id:ID,name:'DUMBLEDORE',zh:'邓布利多',roleIndex:0,arch:'healer',hp:105,dmg:1,armor:1,col:'#ffc483',
  title:'LEAVE A WAY HOME',field:'Phoenix Retreat',bio:'Prepare places to retreat, protect and rally the squad.',el:'energy',look:{body:'#56354d',trim:'#e8af75',legs:'#332537'}}],install(){}});
 const slots={q:'ddFeather',e:'ddHearth',r:'ddCover',f:'ddFlyby'};
 const states=new WeakMap(),warded=new WeakMap();
 const own=p=>active&&p?.cls===ID;
 const liveP=p=>live(p)&&p.hp>0&&!p.out&&!p.netGone&&!p.elim&&G.players.includes(p);
 const valid=p=>own(p)&&liveP(p);
 const face=p=>Math.sign(p.face)||1;
 const pt=p=>({x:p.x,y:p.y,z:p.z||0});
 const distance=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*1.5);
 const inRange=(a,b,r,z=35)=>distance(a,b)<=r&&Math.abs((a.z||0)-(b.z||0))<=z;
 const group=p=>allies(p).filter(liveP);
 const friends=p=>{const a=group(p).filter(q=>q!==p);return a.length?a:[p];};
 const hurtFirst=(p,where,r)=>friends(p).filter(q=>inRange(where,q,r)).sort((u,v)=>u.hp/u.maxHp-v.hp/v.maxHp||u.idx-v.idx)[0];
 const foesOf=p=>(G.pvp?G.players:G.enemies).filter(q=>live(q)&&q!==p&&q.hp>0&&!q.out&&!q.netGone&&!q.elim&&(!q.isP||!sameSide(p,q)));
 function direction(p){
  const h=p.inp.held;let x=(h.right?1:0)-(h.left?1:0),y=(h.down?1:0)-(h.up?1:0);
  if(!x&&!y)x=face(p);const d=Math.hypot(x,y);return [x/d,y/d];
 }
 const at=(a,d,r)=>({x:clamp(a.x+d[0]*r,34,W-34),y:clamp(a.y+d[1]*r/1.5,GT+9,GB-9),z:0});
 const go=(p,a)=>{Object.assign(p,pt(a),{vx:0,vy:0,vz:0,okX:a.x,okY:a.y});};
 const on=v=>v&&!v.dead&&v.t<v.life&&G.hk.includes(v);
 function kit(p){
  let s=states.get(p);if(!s||s.uid!==p.uid||s.g!==G||s.round!==G.pvp?.round){
   s={uid:p.uid,g:G,round:G.pvp?.round,points:[],last:-999};states.set(p,s);
  }return s;
 }
 const points=p=>kit(p).points.filter(on);
 function choose(p,dir,near=Infinity){
  const origin=pt(p),pool=points(p).filter(o=>distance(o,origin)<=near);
  const along=o=>(o.x-origin.x)*dir[0]+1.5*(o.y-origin.y)*dir[1];
  const directional=pool.filter(o=>along(o)>9);return (directional.length?directional:pool).sort((a,b)=>distance(origin,a)-distance(origin,b))[0];
 }
 const grow=(n,l)=>n*(l>=2?1.12:1)*(l>=3?1.08:1);
 function strike(p,q,n,dash=false){
  if(q.isP&&!pvpHittable(q,dash))return false;
  const hp=q.hp;hkHit(p,q,{dmg:G.pvp?n/(PVP_DMG*pvpOutput(p)):n,dumbleDash:dash,kb:2,stun:8,hs:0,el:'energy'},Math.sign(q.x-p.x)||face(p));return q.hp<hp-.02;
 }
 function heal(p,n){return restoreHp(p,n);}
 function shield(p,n){p.barrier=Math.max(n,p.barrier||0);p.barrierT=Math.max(150,p.barrierT||0);}
 function defense(q,d){
  if(!active)return d;
  const t=warded.get(q);
  return t&&t.g===G&&t.uid===q.uid&&t.round===G.pvp?.round&&G.frame<t.until&&liveP(q)?d*.75:d;
 }
 function fx(p,a,b,m,life,step){
  return hkFx({kind:'dd-phoenix',by:p,...pt(a),r:b.x,a:b.y,b:b.z||0,px:m,py:0,life,pvpRound:G.pvp?.round,tick:o=>{if(!valid(p))o.dead=true;else step?.(o);}});
 }
 const moving=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t)});
 function q(p,lv){
  const a=pt(p),b=at(a,direction(p),178), reached=new Set(),friendsSeen=new Set();
  const h=p=>inRange(a,p,92)&&p.hp<p.maxHp;
  let friend=friends(p).filter(h).sort((u,v)=>u.hp/u.maxHp-v.hp/v.maxHp||u.idx-v.idx)[0];
  fx(p,a,b,0,23,o=>{
   const m=moving(a,b,Math.min(o.t/19,1));
   if(friend&&liveP(friend)&&inRange(m,friend,34)&&!friendsSeen.has(friend)){heal(friend,5);friendsSeen.add(friend);}
   for(const u of foesOf(p))if(!reached.size&&inRange(m,u,25)&&(!u.isP||pvpHittable(u))){reached.add(u);strike(p,u,grow(5.2,lv));}
  });sfx('swing');
 }
 function e(p,lv){
  const s=kit(p);s.points=points(p);if(s.points.length===2)s.points.shift().dead=true;
  const a=at(pt(p),direction(p),112),friendSeen=new Set(),foeSeen=new Set();
  const o=fx(p,a,a,1,804,z=>{
   for(const v of friends(p))if(inRange(a,v,35,24)&&!friendSeen.has(v)){
    friendSeen.add(v);shield(v,8);
    if(v!==p&&z.t>=120&&G.frame-s.last>=480){gainMeter(p,4,true);s.last=G.frame;}
   }
   for(const v of foesOf(p))if(inRange(a,v,35,24)&&!foeSeen.has(v)&&(!v.isP||pvpHittable(v))){
    foeSeen.add(v);strike(p,v,grow(6.5,lv));
   }
  });s.points.push(o);sfx('clang');
 }
 function noPoint(p,k){
  if(!own(p))return false;
  if(k==='vac')return !choose(p,direction(p),205)||!!G.dungeon;
  if(k==='beam')return !points(p).length;
  return false;
 }
 function warn(p){popText(p.x,p.y-p.z-110,L('SET A REACHABLE HEARTH FIRST'),'#ffe08a',14,35);}
 function capture(p,k){
  if(!own(p))return;const s=kit(p);
  if(k==='vac')s.retreat=choose(p,direction(p),205);
  if(k==='beam')s.fly=points(p).slice().sort((a,b)=>distance(p,a)-distance(p,b))[0];
 }
 function r(p,lv){
  const s=kit(p),gate=s.retreat;s.retreat=null;
  if(!on(gate)||G.dungeon||distance(p,gate)>205)return;
  const from=pt(p),to=pt(gate);
  for(const foe of foesOf(p))if(inRange(from,foe,43,26))strike(p,foe,grow(2.6,lv));
  go(p,to);const v=hurtFirst(p,to,70);
  if(v)warded.set(v,{g:G,round:G.pvp?.round,uid:v.uid,until:G.frame+90});
  fx(p,from,to,2,21);sfx('zap');
 }
 function f(p,lv){
  const s=kit(p),gate=s.fly;s.fly=null;
  if(!on(gate))return;
  const a=pt(p),b=pt(gate), hit=new Set(),helped=new Set();
  if(distance(a,b)<20)return;
  fx(p,a,b,3,44,o=>{
   if(o.t<11)return;
   const v=moving(a,b,Math.min(1,(o.t-11)/25));
   for(const foe of foesOf(p))if(!hit.has(foe)&&inRange(v,foe,34)&&(!foe.isP||pvpHittable(foe,true))){hit.add(foe);strike(p,foe,grow(11.7,lv),true);}
   for(const ally of friends(p))if(!helped.has(ally)&&inRange(v,ally,38)){helped.add(ally);heal(ally,7);}
   if(!G.pvp)for(const m of G.mols||[])if(!m.dead&&distance({x:v.x,y:v.y-v.z-25},m)<=40)m.dead=true;
  });sfx('warn');
 }
 function mapping(p){
  const origin=pt(p),dir=direction(p),front=at(origin,dir,98);
  const pos=choose(p,[-dir[0],-dir[1]],180),candidate=pos&&inRange(pos,front,40)?null:pos;
  const safe=candidate?pt(candidate):at(origin,[-dir[0],-dir[1]],146);
  return {origin,front,safe,at:G.frame};
 }
 function pre(p){if(own(p))kit(p).opening=mapping(p);}
 function start(p){
  if(!own(p)||G.dungeon)return;
  const s=kit(p),plan=s.opening?.at===G.frame-1?s.opening:mapping(p);s.opening=null;
  if(distance(plan.front,plan.safe)<70)return;
  const used=new Set(),exit=fx(p,plan.safe,plan.safe,5,240);
  fx(p,plan.front,plan.safe,4,240,t=>{
   if(!on(exit))return;
   for(const q of friends(p)){
    if(used.has(q.uid)||q.state!=='dash'||q.t>14||q.z>=12||!inRange(plan.front,q,32,14))continue;
    const dx=plan.front.x-(q.x-(q.vx||0)),dy=plan.front.y-(q.y-(q.vy||0));
    if(dx*(q.vx||0)+dy*(q.vy||0)<-.1)continue;
    used.add(q.uid);go(q,plan.safe);q.state='idle';q.t=0;
    heal(q,8);shield(q,10);fx(p,plan.safe,plan.safe,2,18);sfx('heal');
   }
  });
 }
 const imgs={};
 if(active)for(const [k,url] of Object.entries({bird:'fx/dd-firebird.webp',gate:'fx/dd-hearth.webp'})){
  const i=new Image();i.decoding='async';i.src=url;imgs[k]=i;
 }
 function paint(k,x,y,w,a=1,flip=false){
  const i=imgs[k];if(!i?.naturalWidth)return;const h=w*i.naturalHeight/i.naturalWidth;
  ctx.save();ctx.translate(x,y);ctx.scale(flip?-1:1,1);ctx.globalAlpha*=a;ctx.drawImage(i,-w/2,-h/2,w,h);ctx.restore();
 }
 function draw(o){
  const m=o.px||0,fade=Math.min(1,o.t/5,(o.life-o.t)/9),a={x:o.x,y:o.y,z:o.z}, b={x:o.r,y:o.a,z:o.b};
  if(m===1||m>=4){paint('gate',a.x,a.y-a.z-34,m===1?58:91,fade*(m===5?.66:1));return;}
  if(m===3&&o.t<11){
   ctx.save();ctx.globalAlpha*=.66;ctx.strokeStyle='#ffe7b6';ctx.setLineDash([5,8]);ctx.beginPath();ctx.moveTo(a.x,a.y-a.z);ctx.lineTo(b.x,b.y-b.z);ctx.stroke();ctx.restore();return;
  }
  const f=m===3?clamp((o.t-11)/25,0,1):clamp(o.t/19,0,1),z=moving(a,b,f);
  paint('bird',z.x,z.y-z.z-39,m===3?127:m===2?61:73,fade,b.x<a.x);
 }
 function register(){
  if(!active)return;
  const d=['Send a fire feather along a short path; it can heal the lowest-health nearby ally caught on that route.',
   'Place a visible hearth. An ally entering gains 8 shield once; an enemy entering takes damage once.',
   'Blink to a reachable hearth, leaving fire at departure. Grant 25% damage reduction for 1.5 s to the lowest-health ally near arrival.',
   'Send a healing firebird down the fixed line to the nearer hearth. Enemies on the route take one hit; PvE smoke on the path is cleared.',
   'Open a visible entrance and a committed retreat destination. A teammate who opts in by dashing toward the entrance can retreat once, gaining healing and shield.'];
  hkHero(ID,{ult:'Phoenix Evacuation',ud:d[4],sk:[
   [slots.q,'Fire Feather',450,0,d[0],'SUPPORT',['5 healing','Stronger feather','Stronger feather']],
   [slots.e,'Hearth Ward',570,0,d[1],'SUPPORT',['8 shield','Stronger enemy hit','Stronger enemy hit']],
   [slots.r,'Headmaster Cover',660,0,d[2],'MOVE',['25% resistance for 1.5 s','Stronger fire','Stronger fire']],
   [slots.f,'Phoenix Flyby',840,50,d[3],'SUPPORT',['7 healing','Stronger firebird','Stronger firebird']]],
   sig:{name:'Planning Ahead',unit:140,desc:'An ally using a hearth older than two seconds grants 4 energy, once every eight seconds.',reset:p=>states.delete(p)}});
  HK[slots.q]={at:6,dur:22,fn:q};HK[slots.e]={at:7,dur:24,fn:e};HK[slots.r]={at:6,dur:22,fn:r,move:true};HK[slots.f]={at:8,dur:27,fn:f};
  HULT[ID]={tick:()=>{},impactFlash:()=>.05}; CINE_PROFILE[ID]={beam:.45,ult:.9};
  CINE_ART[ID]=(p,c)=>paint('bird',p.x,p.y-83,149,Math.sin(Math.PI*c.progress),p.face<0);
  CINE_F_LOCAL[ID]=(p,c)=>paint('bird',p.x+face(p)*35,p.y-42,101,Math.sin(Math.PI*c.progress),p.face<0);
  Object.assign(I18N.s,{'Fire Feather':'凤凰羽焰','Hearth Ward':'炉边护阵','Headmaster Cover':'校长的掩护','Phoenix Flyby':'福克斯送行','Phoenix Evacuation':'凤凰撤离','Planning Ahead':'未雨绸缪','SET A REACHABLE HEARTH FIRST':'请先放下可达的护点'});
 }
 function registerFx(){
  if(!active)return;
  hkKind('dd-phoenix',draw,false);
 }
 return {active,own,register,registerFx,pre,start,noPoint,warn,capture,defense,bypass:(p,a)=>own(p)&&a?.dumbleDash===true};
})();
