/* Loopback-only candidate; no licensed portrait or combat-body substitute. */
const NW_HARRY=(()=>{
 'use strict';
 const ID='harrypotter', active=location.port==='53967'&&['localhost','127.0.0.1'].includes(location.hostname)&&[ID,'private-four','private-five','private-six','private-eight','private-ten','private-twelve','private-fourteen','private-sixteen','private-eighteen','private-twenty','private-twenty-one','private-twenty-three-mechanics'].includes(new URLSearchParams(location.search).get('newKits'));
 if(active)(globalThis.SMOG_DEBUT||=[]).push({roster:[{id:ID,name:'HARRY POTTER',zh:'哈利·波特',roleIndex:2,arch:'control',hp:100,dmg:1,armor:1,col:'#b395ef',
  title:'READ THE NEXT SPELL',field:'Counter Casting',bio:'Read the first blockable small bolt and choose where to return a spell.',el:'energy',look:{body:'#303052',trim:'#bb8df8',legs:'#302a43'}}],install(){}});
 const slots={q:'hpDisarm',e:'hpPetrify',r:'hpWard',f:'hpStag'};
 const states=new WeakMap(),disarms=new WeakMap(), own=p=>active&&p?.cls===ID;
 const alive=p=>own(p)&&live(p)&&p.hp>0&&G.players.includes(p);
 const point=p=>({x:p.x,y:p.y,z:p.z||0});
 const sign=p=>Math.sign(p.face)||1;
 const targets=p=>(G.pvp?G.players:G.enemies).filter(q=>q!==p&&live(q)&&q.hp>0&&!q.netGone&&!q.out&&!q.elim&&(!q.isP||!sameSide(p,q)));
 const radius=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*1.5);
 function state(p){
  let s=states.get(p);if(!s||s.g!==G||s.uid!==p.uid||s.round!==G.pvp?.round){
   s={g:G,uid:p.uid,round:G.pvp?.round,last:-999};states.set(p,s);
  }return s;
 }
 const on=o=>o&&!o.dead&&o.t<o.life&&G.hk.includes(o);
 function direction(p){
  const h=p.inp.held;let x=(h.right?1:0)-(h.left?1:0),y=(h.down?1:0)-(h.up?1:0);
  if(!x&&!y)x=sign(p);
  const d=Math.hypot(x,y);return [x/d,y/d];
 }
 function extend(a,d,r){return {x:clamp(a.x+d[0]*r,33,W-33),y:clamp(a.y+d[1]*r/1.5,GT+8,GB-8),z:a.z};}
 const grow=(x,lv)=>x*(lv>=2?1.12:1)*(lv>=3?1.08:1);
 function attack(p,q,d,kind,dash=false){
  if(q.isP&&!pvpHittable(q,dash))return false;
  const dir=Math.sign(q.x-p.x)||sign(p),blocked=q.isP&&q.guard>0&&dir===-q.face;
  let hit=G.pvp?d/(PVP_DMG*pvpOutput(p)):d;
  if(G.pvp&&kind===3)hit/=Math.max(1,pvpDamageScale()*elMul(pvpElementOf(p),pvpElementOf(q)));
  const hp=q.hp;
  hkHit(p,q,{dmg:hit,harryDash:dash,ult:kind===3,noMeter:kind===3,hs:0,kb:2,stun:10,el:'energy'},dir);
  return !blocked&&q.hp<hp-.02;
 }
 function disarm(p,q,frames=39){
  if(q.isP)disarms.set(q,{g:G,round:G.pvp?.round,uid:q.uid,until:G.frame+frames});
  else if(!bossy(q))q.cd=Math.max(q.cd||0,frames);
  popText(q.x,q.y-q.z-95,L('DISARMED'),'#d5adff',13,28);
 }
 function forbidBasic(p,k){
  if(!active||(k!=='light'&&k!=='heavy'))return false;
  const a=disarms.get(p);return a?.g===G&&a.round===G.pvp?.round&&a.uid===p.uid&&a.until>G.frame;
 }
 // HK transport supports endpoints r/a/b and variant px; these are visual only.
 function prop(p,a,b,mode,life,tick,src=SRC){
  return hkFx({kind:'harry-magic',by:p,...a,r:b.x,a:b.y,b:b.z,px:mode,py:0,life,tick,_src:src,pvpRound:G.pvp?.round});
 }
 function bolt(p,aim,origin,damage,kind,src,allowed){
  const end=extend(origin,aim,kind===3?232:220), seen=new Set(), span=Math.max(1,radius(origin,end)), fly=Math.max(8,Math.ceil(span/13));
  return prop(p,origin,end,0,fly+1,o=>{
   if(!alive(p)){o.dead=true;return;}
   const phase=Math.min(1,o.t/fly), at={x:lerp(origin.x,end.x,phase),y:lerp(origin.y,end.y,phase),z:origin.z};
   const q=targets(p).filter(q=>!seen.has(q)&&(!allowed||allowed.has(q.uid))&&radius(q,at)<=24&&Math.abs((q.z||0)-at.z)<=31&&(!q.isP||pvpHittable(q,kind===3))).sort((u,v)=>radius(u,at)-radius(v,at)||u.idx-v.idx)[0];
   if(!q)return;
   if(attack(p,q,damage,kind,kind===3)){
    if(kind===0||kind===3)disarm(p,q,kind===3?27:39);
    if(kind===1)pinE(q,null,39,39);
   }
   o.dead=true;
  },src);
 }
 function q(p,lv){bolt(p,direction(p),point(p),grow(6.4,lv),0,SRC);sfx('zap');}
 function e(p,lv){bolt(p,direction(p),point(p),grow(6.4,lv),1,SRC);sfx('zap');}
 function r(p,lv){
  const s=state(p),a=point(p);
  if(on(s.guard))s.guard.dead=true;
  s.rReady=0;s.rSrc=SRC;s.rDamage=grow(6.4,lv);
  s.guard=prop(p,a,a,1,78,o=>{
   if(!alive(p)){o.dead=true;return;}Object.assign(o,point(p),{r:p.x,a:p.y,b:p.z||0});
  });
  sfx('clang');
 }
 function f(p,lv){
  const s=state(p),a=extend(point(p),direction(p),62);
  s.fSrc=SRC;s.fDamage=grow(12.8,lv);s.fStart=prop(p,a,a,1,144);
  sfx('warn');
 }
 function canContinue(p,k){
  if(!own(p))return false;
  const s=state(p);
  return k==='beam'?on(s.fStart):k==='vac'?s.rReady>G.frame:k==='ult'?on(s.iField):false;
 }
 function continueCast(p,k){
  if(!canContinue(p,k))return false;
  const s=state(p),d=direction(p);
  if(k==='vac'){
   s.rReady=0;bolt(p,d,point(p),s.rDamage,2,s.rSrc);sfx('zap');return true;
  }
  if(k==='ult'){
   const obj=s.iField,a=point(p);obj.dead=true;
   bolt(p,d,a,s.iLoaded?25.6:13,3,obj._src,s.iOpen.ids);sfx('zap');return true;
  }
  const a=point(s.fStart),b=extend(a,d,214);s.fStart.dead=true;
  const seen=new Set(),mols=new WeakSet(),damage=s.fDamage;
  prop(p,a,b,2,41,o=>{
   if(!alive(p)){o.dead=true;return;}
   if(o.t<10)return;
   const n=Math.min((o.t-10)/24,1),v={x:lerp(a.x,b.x,n),y:lerp(a.y,b.y,n),z:a.z};
   for(const foe of targets(p))if(!seen.has(foe)&&radius(foe,v)<=37&&Math.abs((foe.z||0)-v.z)<=36&&(!foe.isP||pvpHittable(foe,true))){
    seen.add(foe);attack(p,foe,damage,2,true);
   }
   if(!G.pvp)for(const m of G.mols||[])if(!m.dead&&!mols.has(m)&&radius(m,{x:v.x,y:v.y-v.z-20})<=38){mols.add(m);m.dead=true;}
  },s.fSrc);sfx('warn');return true;
 }
 function opening(p){
  const a=point(p),ids=G.pvp?new Set(targets(p).filter(q=>radius(a,q)<=232&&Math.abs((q.z||0)-a.z)<=37).map(q=>q.uid)):null;
  return {ids,at:G.frame};
 }
 function pre(p){if(own(p))state(p).iPre=opening(p);}
 function start(p){
  if(!own(p))return;
  const s=state(p);s.iOpen=s.iPre?.at===G.frame-1?s.iPre:opening(p);s.iPre=null;
  // Open as the cinematic releases, not after a second 42-frame wait.
  const a=point(p);s.iLoaded=false;
  s.iField=prop(p,a,a,3,160,o=>{
   if(!alive(p)){o.dead=true;return;}Object.assign(o,point(p),{r:p.x,a:p.y,b:p.z||0});
  },p.ultTok);
 }
 function intercept(pr){
  if(!active||pr.life<=0||pr.unblockable||pr.pierce||pr.boom)return false;
  const small=pr.owner==='enemy'?pr.kind==='smog':pr.owner==='player'&&(pr.kind==='shot'||pr.light)&&((pr.r||0)<=19);
  if(!small||!pr.vx||pr.atk?.ult)return false;
  for(const p of G.players){
   if(!alive(p)||p===pr.by||(pr.by&&sameSide(p,pr.by)))continue;
   if(pr.owner==='player'&&(!G.pvp||!pr.by?.isP))continue;
   if(['down','held','hurt','qte'].includes(p.state)||Math.abs(pr.y-p.y)>22||Math.abs(pr.z-(p.z+38))>35)continue;
   const rx=pr.x-p.x, next=rx+pr.vx;
   if(Math.sign(pr.vx)===sign(p)||Math.min(Math.abs(rx),Math.abs(next))>34&&rx*next>0||rx*sign(p)<-6)continue;
   const s=state(p),i=on(s.iField)&&!s.iLoaded,r=on(s.guard);
   if(!i&&!r)continue;
   if(i)s.iLoaded=true;
   else{s.guard.dead=true;s.rReady=G.frame+96;}
   if(G.frame-s.last>=360){s.last=G.frame;gainMeter(p,4,true);}
   const a=point(p);prop(p,a,a,4,18);sfx('clang');pr.life=0;return true;
  }return false;
 }
 const imgs={};
 if(active)for(const [k,url] of Object.entries({stag:'fx/harry-silver-stag.webp',orb:'fx/harry-comet.webp'})){
  const i=new Image();i.decoding='async';i.src=url;imgs[k]=i;
 }
 function paint(k,x,y,w,a=1,flip=false){
  const i=imgs[k];if(!i?.naturalWidth)return;
  const h=w*i.naturalHeight/i.naturalWidth;
  ctx.save();ctx.translate(x,y);ctx.scale(flip?-1:1,1);ctx.globalAlpha*=a;ctx.drawImage(i,-w/2,-h/2,w,h);ctx.restore();
 }
 function draw(o){
  const mode=o.px||0,fade=Math.min(1,(o.life-o.t)/8);
  if(mode===0){const f=Math.min(1,o.t/(o.life-1));paint('orb',lerp(o.x,o.r,f),lerp(o.y-o.z,o.a-o.b,f)-40,70,fade,o.r<o.x);}
  else if(mode===2){
   if(o.t<10){
    ctx.save();ctx.globalAlpha*=.65;ctx.strokeStyle='#c3e9ff';ctx.setLineDash([6,8]);ctx.beginPath();ctx.moveTo(o.x,o.y-o.z);ctx.lineTo(o.r,o.a-o.b);ctx.stroke();ctx.restore();
   }else{const f=Math.min((o.t-10)/24,1);paint('stag',lerp(o.x,o.r,f),lerp(o.y-o.z,o.a-o.b,f)-40,109,fade,o.r<o.x);}
  }else paint('orb',o.x+(mode===1?8:0),o.y-o.z-40,mode===4?117:mode===3?74:50,fade*(mode===1?.62:.87));
 }
 function register(){
  if(!active)return;
  const d=['Disarm the first enemy touched by a directional spell for 0.65 seconds.',
   'Bind the first enemy caught by a direction-fixed bolt for 0.65 seconds.',
   'Catch one small frontal enemy projectile. Press R again to aim and return a short counter-bolt.',
   'Mark a starting point, then hold a direction and press F again to send a silver stag along that path. Clears light smog in PvE.',
   'Catch one frontal enemy spell, then press I again in a direction to return it. Without a catch, a weaker active echo is still available.'];
  hkHero(ID,{ult:'Duel Echo',ud:d[4],sk:[
   [slots.q,'Disarming Charm',390,0,d[0],'CONTROL',['0.65 s disarm','Stronger hit','Stronger hit']],
   [slots.e,'Petrify',540,0,d[1],'CONTROL',['0.65 s bind','Stronger hit','Stronger hit']],
   [slots.r,'Ward Charm',600,0,d[2],'SUPPORT',['Catch one small bolt','Stronger counter','Stronger counter']],
   [slots.f,'Silver Stag',780,50,d[3],'DAMAGE',['Second press chooses the line','Stronger hit','Stronger hit']]],
   sig:{name:'Quick Counter',unit:130,desc:'Recover 4 energy after blocking a projectile, once every 6 seconds.',reset:p=>states.delete(p)}});
  HK[slots.q]={at:6,dur:19,fn:q};HK[slots.e]={at:7,dur:22,fn:e};HK[slots.r]={at:4,dur:19,fn:r};HK[slots.f]={at:7,dur:23,fn:f};
  HULT[ID]={tick:()=>{},impactFlash:()=>.045}; CINE_PROFILE[ID]={beam:.43,ult:.85};
  CINE_ART[ID]=(p,c)=>paint('orb',p.x,p.y-71,133,Math.sin(Math.PI*c.progress));
  CINE_F_LOCAL[ID]=(p,c)=>paint('stag',p.x+sign(p)*42,p.y-62,107,Math.sin(Math.PI*c.progress),sign(p)<0);
  Object.assign(I18N.s,{'Disarming Charm':'除你武器','Petrify':'石化咒','Ward Charm':'铁甲咒','Silver Stag':'守护神引路','Duel Echo':'决斗回响','Quick Counter':'临场反制','DISARMED':'缴械'});
 }
 function registerFx(){
  if(!active)return;
  hkKind('harry-magic',draw,true);
 }
 return {active,own,register,registerFx,pre,start,intercept,forbidBasic,canContinue,continueCast,bypass:(p,a)=>own(p)&&a?.harryDash===true};
})();
