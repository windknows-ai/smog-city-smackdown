'use strict';
// Mechanics-only reboot. The historical prototype art is deliberately not referenced.
const NW_TYSON=(()=>{
 const active=location.port==='53967'&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).get('newKits')==='private-twenty-three-mechanics';
 const id='tyson',own=p=>active&&p?.cls===id;
 let registerFx=()=>{};
 if(!active)return {active,own,registerFx};
 const kits={tyson:{
  name:'MIKE TYSON',zh:'泰森',ult:'You Throw First',uZh:'等你先出拳',el:'steel',col:'#de9a65',hp:120,
  desc:'Read a close, clean melee hit for up to 1.2 seconds, then confirm the counter. If nobody bites, confirm the weaker short punch.',
  q:['txHook','Slip and Left Hook','摇闪左勾',360,8,'MOVE','Slip briefly to the side, then hook from close range.'],
  e:['txSwing','Inside Swing','贴身摆拳',420,10,'DAMAGE','Swing from the side you choose. Short reach: back away to make it miss.'],
  r:['txBody','Body Probe','攻身试探',450,6,'DAMAGE','Tap the body. A held guard flashes clearly and absorbs most damage.'],
  f:['txShift','Weight Transfer','重心转移',720,16,'DAMAGE','Choose the shoulder before release to change the punch lane.']},};
 const K=kits.tyson;
 const roster=[{id,name:K.name,zh:K.zh,title:'Close-Range Read',col:K.col,hp:K.hp,style:'fist',el:K.el,arch:'warrior',roleIndex:1,dmg:1,armor:1,utility:'vac',field:'Smog City Arena',bio:K.desc}];
 function install(){
 const held=(p,k)=>!!p.inp?.held?.[k], clip=(x,lo,hi)=>clamp(x,lo,hi);
 const side=p=>held(p,'up')?-1:held(p,'down')?1:p.y>(GT+GB)/2?-1:1;
 const direction=p=>held(p,'left')?-1:held(p,'right')?1:p.face;
 const within=(p,e,x,y,d,lo,hi,lane,z=51)=>live(e)&&(e.z||0)<z&&(e.x-x)*d>=lo&&(e.x-x)*d<=hi&&Math.abs(e.y-y)<=lane;
 const opponent=(p,proof,map)=>!G.pvp?foes(p):map?[...map.keys()].filter(e=>{
   AUTHORS_COMBAT.freeze(e);return !e.netGone&&pvpHittable(e,true);
 }):proof?G.players.filter(e=>e!==p&&!sameSide(p,e)&&!e.netGone&&pvpHittable(e,true)):foes(p);
 function apply(p,e,n,d,a={}){
   const hp=pvpHealth(e);
   hkHit(p,e,{dmg:n/(G.pvp?.6:1),el:'steel',kb:2,stun:11,...a},d);
   if(a.ult&&a.authoredContact)AUTHORS_COMBAT.remember(p,e,a.authoredContact);
   return pvpHealth(e)<hp;
 }
 const attacks=(p,test,n,d,extra={},map)=>opponent(p,extra.authoredContact,map).filter(q=>test(q)&&apply(p,q,n,d,extra));
 function effect(p,n,x,y,d,life,w=84,h=66,extra={}){
   return hkFx({kind:'tyson-txt',by:p,x,y,r:n,a:d,px:w,py:h,life,...extra});
 }
 registerFx=()=>hkKind('tyson-txt',o=>{
   if(o.r===3&&G.pvp)MOVE_TITLE_ART.paint(ctx,id,L(K.ult),{slot:'ult',progress:clamp(o.t/o.life,0,1),reducedMotion:CINE_MOTION.matches},{training:!!G.training,players:G.players.length,zh:LANG==='zh'});
 },true);
 const probe=(p,len,lane,damage,{y=p.y,x=p.x,d=p.face,lo=-9,...atk}={})=>
   attacks(p,e=>within(p,e,x,y,d,lo,len,lane),damage,d,atk);
 HK.txHook={at:2,dur:18,move:true,fn:p=>{
   const s=side(p);p.txStep={until:G.frame+9,dx:direction(p),dy:s};
   p.inv=Math.max(p.inv||0,9);p.face=p.txStep.dx;
 },tick:(p,t)=>{
   if(t>=2&&t<=6&&!pinned(p))p.y=clip(p.y+(p.txStep?.dy||0)*4,GT,GB);
   if(t===12){probe(p,70,36,8);effect(p,0,p.x+p.face*38,p.y,p.face,20);sfx('hit');}
 }};
 HK.txSwing={at:6,dur:18,fn:p=>{
   p.face=direction(p);const y=clip(p.y+side(p)*14,GT,GB);
   probe(p,81,34,10,{y,kb:4,stun:16});effect(p,0,p.x+p.face*46,y,p.face,20);sfx('heavy');
 }};
 HK.txBody={at:5,dur:16,fn:p=>{
   p.face=direction(p);const contacted=probe(p,64,31,6,{kb:1,stun:9});
   if(contacted.length)p.txTag={target:contacted[0],until:G.frame+150};
   effect(p,0,p.x+p.face*35,p.y,p.face,16,63,49);sfx('hit');
 }};
 HK.txShift={at:3,dur:20,fn:p=>{
   p.txAim={d:direction(p),y:clip(p.y+side(p)*26,GT,GB),proof:AUTHORS_COMBAT.issue(p,SRC,'beam','txShift')};
   p.face=p.txAim.d;
 },tick:(p,t)=>{
   if(t!==8||!p.txAim)return;
   const a=p.txAim;p.txAim=null;
   probe(p,117,48,16,{d:a.d,y:a.y,kb:6,stun:22,authoredContact:a.proof});
   effect(p,0,p.x+a.d*70,a.y,a.d,22,130,72);sfx('heavy');
 }};
 function commit(p,stance,power){
   const d=direction(p),x=p.x,y=p.y;
   const range=power>=34?88:69,band=35;
   const contains=q=>within(p,q,x,y,d,0,range,band);
   const reserve=G.pvp?AUTHORS_COMBAT.capture(p,stance.src,contains,9):null;
   if(G.pvp&&!reserve)return false;
   p.face=d;
   srcRun(stance.src,()=>{
     effect(p,3,x,y,d,36,0,0,{b:8});
     effect(p,0,x+d*(range*.49),y,d,16,range,band*1.6,{tick:o=>{
       if(reserve&&!AUTHORS_COMBAT.active(p,reserve.proof)){o.dead=true;return;}
       if(o.t===5){
         attacks(p,contains,power,d,{ult:true,noMeter:true,kb:8,stun:21,authoredContact:reserve?.proof},reserve?.targets);
       }
       if(o.t===8&&reserve)AUTHORS_COMBAT.close(p);
     }});
   });
   p.fistStance=null;sfx('heavy');return true;
 }
   AUTHORS_COMBAT.register(id,{beam:K.f[0],ult:'fist-finish',fixedUlt:true,pveSource:true,canIntro:p=>!p.fistStance});
   HULT[id]={tick(p){
      if(p.t===3){
        const life=72;
        p.fistStance={start:G.frame,until:G.frame+life,src:p.ultTok,eligible:false,fx:effect(p,4,p.x,p.y,p.face,life,0,0)};
      }
      if(p.t===12){p.state='idle';p.t=0;p.buf.ult=0;}
   }};
   const mark={frame:'arena',motion:'slam',ink:'#e3a365',en:'THE COUNTER',zh:'拳台反击',path:'M4 22l3-12 4-4 4 2 5-3 5 4 4 12-4 7H8zM8 23h17'};
   MOVE_TITLE_ART.profiles[id]={...mark,mark:new Path2D(mark.path)};
   const sig={
      unit:100,pips:1,name:'Body to Head',
      desc:'A non-probe close strike after a confirmed body probe grants 3 energy, every 5 seconds.',
      reset:p=>{p.fistStance=null;p.txTag=null;p.txAim=null;p.fistNext=0;},
      hit:(p,e,a,damage,blocked)=>{
        if(!(damage>0)||blocked)return;
        if(p.txTag?.target===e&&p.txTag.until>G.frame&&SRC?.cast!=='txBody'&&Math.hypot(e.x-p.x,e.y-p.y)<92&&G.frame>=p.fistNext){
          p.txTag=null;p.fistNext=G.frame+300;gainMeter(p,3,true);
        }
      },
      hurt:(p,d,by,a)=>{
        const f=p.fistStance;
        if(f&&f.until>G.frame&&by&&d>0&&!a?.ult&&!a?.reflected&&!a?.authoredProjectile&&
           (G.pvp?!!ATK[a?.id]:by===G.hurtBy)&&Math.hypot(by.x-p.x,by.y-p.y)<=76)f.eligible=true;
        return d;
      },
      tick:p=>{
        const s=p.fistStance;p.sigS=Number(!!s?.eligible);
        if(!s)return;
        if(!live(p)||p.netGone||p.ultTok!==s.src){p.fistStance=null;s.fx.dead=true;return;}
        if(p.state==='ult')return;
        const confirm=p.buf.ult>0||(s.eligible&&p.buf.light>0);
        if(p.buf.ult>0)p.buf.ult=0;
        if(confirm&&ultCmdState(p)){p.buf.light=0;if(commit(p,s,s.eligible?34:18))s.fx.dead=true;}
        if(s.until<=G.frame){p.fistStance=null;s.fx.dead=true;}
      }
   };
   hkHero(id,{ult:K.ult,ud:K.desc,sig,sk:['q','e','r','f'].map((slot,i)=>{
      const [key,n,cn,cd,dmg,type,desc]=K[slot];return [key,n,Math.round(cd/1.3),i===3?50:0,desc,type,[desc,desc,desc]];
   })});
   CINE_PROFILE[id]={beam:.62,ult:0};
   CINE_ART[id]=CINE_F_LOCAL[id]=()=>{};
 }
 const zhPairs=[[K.ult,K.uZh],...['q','e','r','f'].map(slot=>[K[slot][1],K[slot][2]])];
 (globalThis.SMOG_DEBUT||=[]).push({roster,install,zhPairs});
 return {active,own,registerFx:()=>registerFx()};
})();
