
/* Private brief-based kit. All persistent combat data is owned by this module. */
const NW_CAP=(()=>{
 'use strict';
 const ID='captain', active=location.port==='53967'&&(location.hostname==='127.0.0.1'||location.hostname==='localhost')&&
  ['captain','captain-iron','captain-iron-strange','private-four','private-five','private-six','private-eight','private-ten','private-twelve','private-fourteen','private-sixteen','private-eighteen','private-twenty','private-twenty-one','private-twenty-three-mechanics'].includes(new URLSearchParams(location.search).get('newKits'));
 const roster={id:ID,name:'CAPTAIN AMERICA',zh:'美国队长',roleIndex:0,arch:'warrior',hp:116,dmg:.99,armor:.91,col:'#729fea',
  title:'HOLD THE LINE',field:'Team Cover / Vibranium',bio:'Throw the shield out to take space, then bring it back to protect an ally.',
  el:'steel',look:{body:'#244878',trim:'#b63438',legs:'#253954',weapon:'shield',boot:'#563135',eye:'#26324a'}};
 if(active)(globalThis.SMOG_DEBUT||=[]).push({roster:[roster],install(){}});
 const K={q:'capreturn',e:'capcover',r:'capguard',f:'capcounter'}, poolMax=24;
 const Q=6.5,E=5.2,R=2.6,F=11.7;
 const vault=new WeakMap(),grants=new WeakMap(),buffs=new WeakMap();
 const own=p=>active&&p?.cls===ID;
 function data(p){
  let d=vault.get(p);
  if(!d||d.game!==G||d.round!==G.pvp?.round||d.uid!==p.uid){
   d={game:G,round:G.pvp?.round,uid:p.uid,q:null,e:null,i:null,passive:-999,eligible:null};
   vault.set(p,d);
  }
  return d;
 }
 const valid=(p,q)=>live(p)&&p.hp>0&&live(q)&&q.hp>0&&G.players.includes(p)&&G.players.includes(q)&&(q===p||!G.pvp||sameSide(p,q));
 function co(p){return allies(p).filter(q=>q!==p&&valid(p,q));}
 const h=(p,q)=>Math.abs(p.z-q.z);
 const candidate=(p,q)=>q!==p&&live(q)&&(!q.isP||!sameSide(p,q))&&(!q.isP||!q.elim);
 const targets=(p,bypass=false)=>(G.pvp? (bypass?G.players.filter(q=>candidate(p,q)):foes(p)) : foes(p)).filter(q=>candidate(p,q));
 function line(x,y,tx,ty,q,zY=34,zZ=56){
  const dx=tx-x,dy=(ty-y)*1.42,l=dx*dx+dy*dy;
  const f=clamp(((q.x-x)*dx+(q.y-y)*1.42*dy)/(l||1),0,1);
  return Math.hypot(q.x-(x+(tx-x)*f),(q.y-(y+(ty-y)*f))*1.42)<=zY&&q.z<=zZ;
 }
 const motion=(o,x,y)=>{o.px=o.x;o.py=o.y;o.x=x;o.y=y;};
 const impact=(p,x,y,face,life=18)=>hkFx({kind:'cap-sweep',by:p,x,y,z:28,a:face,b:0,life,pvpRound:G.pvp?.round});
 function passive(p,q,damage){
  if(!valid(p,q)||p===q||damage<=0)return;
  const d=data(p);
  if(G.frame-d.passive<360)return;
  d.passive=G.frame;gainMeter(p,3,true);
 }
 function shield(p,q,amount,life=150){
  if(!valid(p,q))return;
  const old=q.barrier||0,delta=Math.max(0,amount-old);
  if(delta<=0)return;
  q.barrier=Math.max(old,amount);q.barrierT=Math.max(q.barrierT||0,life);
  grants.set(q,{game:G,round:G.pvp?.round,p,left:delta,until:G.frame+life});
  hkFx({kind:'cap-defence',by:p,x:q.x,y:q.y,z:q.z,a:p.face,b:amount,life:16,pvpRound:G.pvp?.round});
 }
 function shieldAbsorbed(q,amount){
  if(!active)return;
  const g=grants.get(q);
  if(!g||g.game!==G||g.round!==G.pvp?.round||g.until<=G.frame||!valid(g.p,q))return;
  g.left-=amount;if(g.left<=.01)grants.delete(q);passive(g.p,q,amount);
 }
 function activeBuff(by){
  if(!active||!by)return null;
  const b=buffs.get(by);
  return b&&b.game===G&&b.round===G.pvp?.round&&b.until>G.frame&&valid(b.p,by)?b:null;
 }
 const slotOK=(by,a)=>SRC?.p===by&&SLOTS.includes(SRC.slot)&&!(a.ult||a.reflected||a.toss||a.sig||ATK[a.id]);
 function boost(by,a,blocked){return !blocked&&activeBuff(by)&&slotOK(by,a)?1.12:1;}
 function consume(by,a,amount,blocked){if(amount>.05&&!blocked&&activeBuff(by)&&slotOK(by,a))buffs.delete(by);}
 function setBuff(p,q){
  if(!activeBuff(q))buffs.set(q,{p,game:G,round:G.pvp?.round,until:G.frame+300});
 }
 function defend(q,dmg,dir){
  if(!active||!(dmg>0))return dmg;
  if(own(q)){
   const cover=data(q).e;
   if(cover&&cover.until>G.frame&&dir===-cover.face)dmg*=.6;
  }
  for(const p of allies(q)){
   if(!own(p)||!valid(p,q))continue;
   const o=data(p).i;
   if(!o||o.dead||o.t>=o.life||o.b<=0||dir!==-o.a||h(p,q)>38)continue;
   const team=co(p);
   const along=(p.x-q.x)*o.a;
   if(q===p?team.length!==0:along<=0||along>156||Math.abs(p.y-q.y)>57)continue;
   const a=Math.min(dmg,o.b);o.b-=a;passive(p,q,a);
   if(a>.05)impact(p,q.x,q.y,-dir,12);
   return dmg-a;
  }
  return dmg;
 }
 const ward=active?new Image():null;
 if(ward){ward.decoding='async';ward.src='fx/captain-team-ward.webp';}
 const visual=(o,key)=>{
  const op=Math.min(1, (o.life-o.t)/9+.12);
  if(key==='defence'&&ward?.naturalWidth){
   const team=o.life>=200;
   if(team&&o.b<=0)return;
   const face=o.a||1,size=team?104:o.life>=25?76:58;
   const approach=clamp(o.t/5,.3,1),height=size*(.88+approach*.12);
   const width=height*ward.naturalWidth/ward.naturalHeight;
   ctx.save();
   ctx.translate(o.x+face*(team?14:7),o.y-o.z-(team?50:38));
   if(face<0)ctx.scale(-1,1);
   const integrity=team?clamp(o.b/poolMax,0,1):1;
   ctx.globalAlpha*=op*approach*(.36+.4*integrity);
   ctx.drawImage(ward,-width/2,-height/2,width,height);
   ctx.restore();
   return;
  }
  // Remaining Q/F/release marker and failed-load fallback are only diagnostics.
  if(key==='shield')drawIco('star',o.x,o.y-o.z-44,43,((o.b===-1)?-o.t:o.t)*.17,o.a||1,op);
  else drawIco('star',o.x,o.y-o.z-28,key==='defence'?41:54,key==='sweep'?o.a*.32:0,o.a||1,op*.8);
 };
 function validQ(p){const o=data(p).q;return o&&!o.dead&&o.t<o.life&&G.hk.includes(o)?o:null;}
 function qCast(p,lv){
  const d=data(p),old=validQ(p),x=p.x+p.face*22,y=p.y;
  if(old)old.dead=true;
  d.q=hkFx({kind:'cap-shield',by:p,x,y,z:32,a:p.face,b:1,life:68,seen:new Set(),graze:new Set(),pvpRound:G.pvp?.round,
   tick:o=>{
    if(!live(p)||p.hp<=0){o.dead=true;return;}
    const ox=o.x,oy=o.y;
    if(o.t<=15){motion(o,clamp(o.x+o.a*15,24,W-24),o.y);}
    else{
     const dx=p.x-o.x,dy=p.y-o.y,len=Math.hypot(dx,dy);
     o.b=-1;if(len<=18){motion(o,p.x,p.y);o.dead=true;}
     else motion(o,o.x+dx/len*18,o.y+dy/len*18);
     for(const q of co(p))if(!o.graze.has(q)&&line(ox,oy,o.x,o.y,q,23)){
      o.graze.add(q);shield(p,q,7,150);
     }
    }
    for(const q of targets(p))if(!o.seen.has(q)&&line(ox,oy,o.x,o.y,q,24)){
     o.seen.add(q);hkHit(p,q,{dmg:Q*(lv>=2?1.12:1),kb:3,stun:13,el:'steel'},Math.sign(o.x-ox)||o.a);
    }
   }});
  sfx('swing');
 }
 function eCast(p,lv){
  data(p).e={face:p.face,until:G.frame+31,origin:p.x,hit:new Set(),help:new Set(),lv};
 }
 function eTick(p,t){
  const o=data(p).e;if(!o||t<6||t>17)return;
  if(!pinned(p))p.vx=o.face*5.5;
  const x=p.x+p.face*22,y=p.y;
  if(t%4===2)hkFx({kind:'cap-defence',by:p,x,y,z:p.z,a:o.face,b:1,life:9,pvpRound:G.pvp?.round});
  for(const q of co(p)){
   const along=(p.x-q.x)*o.face;
   if(along>=0&&along<130&&Math.abs(q.y-y)<48&&h(p,q)<30&&!o.help.has(q)){o.help.add(q);setBuff(p,q);}
  }
  for(const q of targets(p))if(!o.hit.has(q)&&line(x,y,x+o.face*44,y,q,23)){
   o.hit.add(q);hkHit(p,q,{dmg:E*(o.lv>=2?1.12:1),kb:3,stun:13,el:'steel'},o.face);
  }
 }
 function rCast(p,lv){
  const team=co(p).filter(q=>distance(p,q)<192).sort((a,b)=>distance(p,a)-distance(p,b)||a.idx-b.idx);
  const q=team[0]||p;
  shield(p,q,12,180);
  const x=q.x+p.face*36,y=q.y;
  hkFx({kind:'cap-defence',by:p,x,y,z:q.z,a:p.face,b:12,life:35,pvpRound:G.pvp?.round});
  for(const e of targets(p))if(line(x,y,x+p.face*38,y,e,26))hkHit(p,e,{dmg:R*(lv>=2?1.12:1),stun:10,el:'steel'},p.face);
 }
 const distance=(p,q)=>Math.hypot(p.x-q.x,(p.y-q.y)*1.45);
 function bypass(p,a){return own(p)&&a?.capDash===true;}
 function captureF(p,id){
  if(!own(p)||id!==K.f)return;
  const q=validQ(p),face=p.face,x=q?.x??p.x+face*18,y=q?.y??p.y;
  const dx=q?p.x-x:face*194,dy=q?p.y-y:0,d=Math.max(1,Math.hypot(dx,dy)),ux=d>=10?dx/d:face,uy=d>=10?dy/d:0;
  const reach=q?Math.min(205,Math.max(92,d*.76)):194;
  data(p).f={x,y,tx:clamp(x+ux*reach,20,W-20),ty:clamp(y+uy*reach,GT,GB),side:!!q,face:Math.sign(ux)||face};
 }
 function fCast(p,lv){
  const d=data(p);if(!d.f)captureF(p,K.f);
  const {x,y,tx,ty,side,face}=d.f;d.f=null;
  const from=impact(p,x,y,face,19);from.b=side?31:30;
  impact(p,tx,ty,face,20);
  for(const e of targets(p,true))if(line(x,y,tx,ty,e,side?27:32))hkHit(p,e,{dmg:F*(lv>=2?1.12:1),kb:6,stun:22,el:'steel',capDash:true},face);
 }
 function onStart(p){
  if(!own(p))return;
  const face=p.inp.held.left&&!p.inp.held.right?-1:p.inp.held.right&&!p.inp.held.left?1:p.face;
  const x=p.x,y=p.y;
  data(p).eligible={face,ids:new Set(targets(p,true).filter(q=>line(x,y,x+face*275,y,q,44)).map(q=>q.uid??q.id))};
  p.face=face;
 }
 function ult(p,T,fire){
  if(!fire)return;
  const d=data(p),start=d.eligible||{face:p.face,ids:new Set()};
  d.eligible=null;
  d.i=hkFx({kind:'cap-defence',by:p,x:p.x,y:p.y+3,z:p.z,a:start.face,b:poolMax,life:210,ids:start.ids,
   pvpRound:G.pvp?.round,tick:o=>{if(!live(p)||p.hp<=0){o.dead=true;return;}o.x=p.x+o.a*22;o.y=p.y;o.z=p.z;}});
  // Defense persists as a separate finite actor; the native caster is mobile again.
  p.state='idle';p.t=0;p.inv=0;
 }
 function releasing(p){const o=own(p)&&data(p).i;return !!(o&&!o.dead&&o.t<o.life&&G.hk.includes(o));}
 function releaseInput(p){
  if(!releasing(p))return false;
  const o=data(p).i;o.dead=true;
  const remaining=o.b; o.b=0;
  if(remaining<=.05)return true;
  const x=p.x,y=p.y,face=o.a,reach=275;
  const q=hkFx({kind:'cap-sweep',by:p,x,y,z:32,a:face,b:0,life:16,pvpRound:G.pvp?.round,
   seen:new Set(),tick:v=>{
    if(!live(p)||p.hp<=0){v.dead=true;return;}
    const ox=v.x;v.x=clamp(x+face*reach*(v.t/16),20,W-20);
    for(const e of targets(p,true))if((!G.pvp||o.ids.has(e.uid??e.id))&&!v.seen.has(e)&&line(ox,y,v.x,y,e,35)){
     v.seen.add(e);
     // Base support role/arena scaling remains active; high match/element multipliers
     // still can't turn the 18-point proposal into a larger damage event.
     const neutral=18*remaining/poolMax;
     const raw=G.pvp?neutral/(PVP_DMG*pvpOutput(p)*Math.max(1,pvpDamageScale()*elMul(pvpElementOf(p),pvpElementOf(e)))):neutral;
     hkHit(p,e,{dmg:raw,kb:7,stun:23,ult:true,el:'steel',noMeter:true,capDash:true},face);
    }
   }});
  // Reuse the original I damage budget on delayed attacks; never a fresh source.
  q._src=o._src||p.ultTok;
  return true;
 }
 function register(){
  if(!active)return;
  const desc=[
   'Launch the shield; its return homes to you and grazes each nearby ally for 7 shield.',
   'Advance behind front-facing cover. Allies behind gain 12% on their next successful skill hit.',
   'Set cover in front of the nearest ally and grant 12 shield (self if solo).',
   'With shield thrown, strike from its return angle. Otherwise drive a frontal shield lane.',
   'A moving defensive line shares 24 protection. Press I again to release what remains as an up-to-18 neutral PvP shield wave.'
  ];
  hkHero(ID,{ult:'Hold This Line',ud:desc[4],sk:[
   [K.q,'Vibranium Return',323,0,desc[0],'DAMAGE',['7 shield on return','Stronger hit','Stronger hit']],
   [K.e,'Follow My Lead',415,0,desc[1],'SUPPORT',['+12% next skill','Stronger contact','Stronger contact']],
   [K.r,'Get Behind Me',485,0,desc[2],'SUPPORT',['12 shield','Stronger contact','Stronger contact']],
   [K.f,'Shield Counter',600,50,desc[3],'DAMAGE',['Two conditional lanes','Stronger hit','Stronger hit']]],
   sig:{name:'Mutual Cover',unit:135,desc:'Gain 3 energy when an ally shield you provided absorbs damage (once every 6 seconds).',
    reset:p=>{vault.delete(p);buffs.delete(p);grants.delete(p);}}
  });
  HK[K.q]={at:6,dur:22,fn:qCast};
  HK[K.e]={at:6,dur:28,move:true,fn:eCast,tick:eTick};
  HK[K.r]={at:7,dur:21,fn:rCast};
  HK[K.f]={at:12,dur:31,fn:fCast};
  HULT[ID]={tick:ult,impactFlash:()=>.09};
  CINE_PROFILE[ID]={beam:.56,ult:1.18};
  Object.assign(I18N.s,{'Vibranium Return':'振金回旋','Follow My Lead':'跟我上','Get Behind Me':'到我身后','Shield Counter':'借盾反打','Hold This Line':'守住这条线','Mutual Cover':'互相掩护'});
 }
 function registerFx(){
  if(!active)return;
  for(const [kind,key] of [['cap-shield','shield'],['cap-defence','defence'],['cap-sweep','sweep']])hkKind(kind,o=>visual(o,key),true);
 }
 return {active,own,register,registerFx,onStart,captureF,releasing,releaseInput,bypass,defend,shieldAbsorbed,boost,consume,hasBonus:by=>!!activeBuff(by)};
})();
