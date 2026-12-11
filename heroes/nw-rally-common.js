'use strict';
// First authored pair: localhost allow-list only; no roster or wire changes outside this opt-in.
const CANDIDATE_RALLY=(()=>{
 const active=globalThis.SMOG_PRIVATE_ROSTER_PORTS.includes(location.port)&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).get('newKits')==='private-eighteen-release';
 const cards={}, state=new WeakMap(), boost=new WeakMap(), locks=new WeakMap();
 const pos=p=>({x:p.x,y:p.y,z:p.z||0,face:p.face<0?-1:1});
 const bound=(p,dx,dy=0)=>({x:clamp(p.x+(p.face||1)*dx,28,W-28),y:clamp(p.y+dy,GT,GB),z:0});
 const axis=p=>(p.inp?.held?.down?1:0)-(p.inp?.held?.up?1:0);
 const ellipse=(e,p,rx,ry)=>((e.x-p.x)/rx)**2+((e.y-p.y)/ry)**2<=1+1e-8;
 const memory=p=>{
   let s=state.get(p);const round=G.pvp?.round;
   if(s?.game!==G||s.round!==round){s={game:G,round};state.set(p,s);}
   return s;
 };
 const idOf=p=>active&&!!cards[p?.cls];
 const canSkip=s=>idOf(s?.p)&&(s.slot==='beam'||(s.slot==='ult'&&s.p.cls==='lindan'));
 const foesOf=(p,advanced=false)=>G.pvp?G.players.filter(e=>e!==p&&!sameSide(p,e)&&live(e)&&!e.netGone&&pvpHittable(e,advanced)):G.enemies.filter(live);
 const friends=p=>allies(p).filter(q=>q!==p&&q.hp>0&&!q.elim&&!q.out&&!q.netGone);
 const crit=(a,e)=>e.hp+(e.barrier||0)+(e.shield||0)+(e.tileHp||0);
 const timed=(p,life,cb,v={})=>hkFx({kind:'nw-rally-shuttle',by:p,x:p.x,y:p.y,life,pvpRound:G.pvp?.round,...v,tick:cb});
 const rows=(p,amount,test,{advanced=false,...extra}={})=>{
   const raw=G.pvp?amount/(PVP_DMG*pvpOutput(p)*(p.dmgK||1)):amount;
   const out=[];
   for(const e of foesOf(p,advanced)){
     if(!test(e))continue;
     const old=crit(p,e);
     hkHit(p,e,{id:p.state==='ult'?'nwRallyUlt':p.cast,dmg:raw,kb:0,stun:10,hs:2,...extra});
     if(crit(p,e)<old){out.push(e);timed(p,15,null,{x:e.x,y:e.y,z:e.z||0,r:9});}
   }
   return out;
 };
 const heal=(t,n)=>restoreHp(t,n/HEAL_BOOST);
 const poses={};
 function usePoses(id,entries,key){
   const rows={};
   for(const [name,path,anchor=.5,size=1] of entries){
     const img=new Image();img.decoding='async';img.src=path;rows[name]={img,anchor,size};
   }
   poses[id]={rows,key};
 }
 function body(p,cue){
   if(!idOf(p)) return false;
   const a=poses[p.cls];if(!a)return false;
   const key=a.key(p,cue?.uid===p.uid?cue:null);
   const row=a.rows[key];if(!row?.img.naturalWidth)return false;
   const h=SPR_H*row.size,w=h*row.img.naturalWidth/row.img.naturalHeight;
   ctx.drawImage(row.img,-w*row.anchor,-h*.990625,w,h);return true;
 }
 function register(id,kit){if(active)cards[id]=kit;}
 function registerFx(){if(!active)return;
   hkKind('nw-rally-shuttle',o=>{
     // Functional range display stays separate from the painted shuttle and contact animation.
     const follow=[0,1,4,6,7].includes(o.r), t=Math.max(0,Math.min(1,o.t/Math.max(1,o.life)));
     const lee=o.by?.cls==='leechongwei', guide=lee?o.pts?.[0]:null;
     if(follow&&(!lee||guide?.[0]>0)&&Number.isFinite(o.a)&&Number.isFinite(o.b)){
       const ry=guide?.[1]??(o.z||((o.r===4)?39:32)),rx=guide?.[0]??(o.px||(o.r===7?63:o.r===4?60:47));
       vfxRangeOval(o.a,o.b,rx,ry,o.by?.cls==='lindan'?'#e7ac6e':'#82d5cd',Math.max(.12,.55*(1-t)));
     }
     if(o.r===2&&Number.isFinite(o.a)&&Number.isFinite(o.b))vfxRangeOval(o.a,o.b,guide?.[0]??34,guide?.[1]??24,'#ade8e0',.43);
     RALLY_ART.world(o);
   },false);
 }
 function install(){if(active)for(const entry of Object.values(cards))entry.install();}
 function pass(p,target){boost.set(target,{source:p,game:G,round:G.pvp?.round,until:G.frame+300,used:null});}
 function passToken(by,a){
   if(!by||!a||a.sig||a.reflected||ATK[a.id])return null;
   if(SRC?.p===by&&SRC.cast)return SRC;
   if(SRC?.p===by&&SRC.slot==='ult')return SRC;
   // PvE uses the attack source's real cast stamp, including a delayed projectile.
   return typeof by.castF==='number' ? (by.state==='ult'?'u:'+by.ultCool:'s:'+by.castF) : null;
 }
 function passDamage(by,a,blocked){
   if(!active||blocked)return 1;
   const r=boost.get(by), tok=passToken(by,a);
   if(!r||r.game!==G||r.round!==G.pvp?.round||r.until<=G.frame||!tok||(r.used!==null&&r.used!==tok))return 1;
   return 1.12;
 }
 function passContact(by,a,d,blocked){
   if(d<=0||blocked||passDamage(by,a,blocked)===1)return;
   const r=boost.get(by); if(r.used===null)r.used=passToken(by,a);
 }
 function prepInput(p){
   if(!idOf(p)||p.cls!=='lindan'||p.buf.ult<=0||!ultCmdState(p)||p.meter<ultCost(1,p)||(G.run&&!RUN?.ult))return;
   const m=memory(p);
   if(m.prep?.until>=G.frame)return;
   m.prep={origin:pos(p),opened:G.frame,until:G.frame+54,aim:axis(p)};
   p.buf.ult=0;
   timed(p,54,null,{a:p.x+(p.face||1)*32,b:p.y,r:8});
 }
 function canCue(p){return !idOf(p)||p.cls!=='lindan'||memory(p).prep?.until>=G.frame;}
 function sample(p){
   const m=memory(p),o=pos(p),elapsed=G.frame-(m.prep?.opened??G.frame),aim=axis(p)||m.prep?.aim||0;
   const choice=elapsed<16?0:elapsed<33?1:2;
   const mid=bound(o,[151,131,72][choice],aim*[25,43,64][choice]),rx=[67,63,45][choice],ry=[24,40,37][choice];
   const inBox=e=>(e.z||0)<66&&ellipse(e,mid,rx,ry);
   return {o,mid,rx,ry,choice,inBox};
 }
 function lock(p,cue){
   if(!idOf(p)||p.cls!=='lindan'||!G.pvp||cue?.slot!=='ult')return;
   const s=sample(p);
   locks.set(p,{...s,game:G,round:G.pvp.round,frame:G.frame,ready:true,done:false,targets:foesOf(p,true).filter(s.inBox).map(e=>({e,uid:e.uid,at:pos(e)}))});
 }
 function begin(p){
   if(!idOf(p))return;
   if(p.cls==='lindan'){
     if(!G.pvp){locks.set(p,{...sample(p),game:G});}
     else if(!locks.get(p)?.ready){lock(p,{slot:'ult'});}
     const m=locks.get(p);
     if(m){m.ready=false;m.started=true;}
     memory(p).prep=null;
   }
 }
 function freeze(p){
   if(!active||!G.pvp||!live(p)||p.netGone)return false;
   for(const a of G.players){
     if(a.cls!=='lindan'||!live(a)||a.netGone)continue;
     const m=locks.get(a);
     if(m?.game!==G||m.round!==G.pvp.round||m.done)continue;
     if(m.started?(a.state!=='ult'||a.t>=23):(!m.ready||m.frame+1!==G.frame))continue;
     const r=m.targets.find(x=>x.e===p&&x.uid===p.uid);
     if(r){Object.assign(p,{x:r.at.x,y:r.at.y,z:r.at.z,vx:0,vy:0,vz:0});return true;}
   }
   return false;
 }
 function recallAllowed(p,k){
   if(!idOf(p)||p.cls!=='leechongwei'||k!=='beam')return true;
   const m=memory(p).returnMark;
   return !!m&&G.frame>=m.arrive&&G.frame<=m.until&&ellipse(p,m.q,40,32);
 }
 const getLock=p=>locks.get(p);
 function finish(p){const m=locks.get(p);if(m)m.done=true;}
 function stageTargets(p,m){
   if(!G.pvp)return foesOf(p).filter(m.inBox);
   return m.targets.filter(r=>r.e.uid===r.uid&&G.players.includes(r.e)&&live(r.e)&&!r.e.netGone&&pvpHittable(r.e,true))
     .map(r=>{Object.assign(r.e,{x:r.at.x,y:r.at.y,z:r.at.z});return r.e;});
 }
 return {active,idOf,body,usePoses,canSkip,install,registerFx,register,memory,pos,bound,axis,ellipse,foesOf,friends,timed,rows,heal,pass,passDamage,passContact,prepInput,canCue,recallAllowed,lock,begin,freeze,getLock,finish,stageTargets};
})();
