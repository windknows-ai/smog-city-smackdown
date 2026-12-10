const NW_SAITAMA=(()=>{
'use strict';
const active=location.port==='53967'&&['127.0.0.1','localhost'].includes(location.hostname)&&['private-sixteen','private-eighteen','private-twenty','private-twenty-one','private-twenty-three-mechanics'].includes(new URLSearchParams(location.search).get('newKits'));
const own=p=>active&&p?.cls==='saitama';
let registerFx=()=>{};
if(!active)return {active,own,registerFx};
const kits={
 saitama:{
  name:'SAITAMA',zh:'琦玉',ult:'Seriously, One Punch',uZh:'认真一拳',el:'steel',col:'#f0d36f',hp:106,
  desc:'Tap to commit the wide close punch. Hold I to trade startup and width for a much longer, narrow punch.',
  q:['saOne','Normal Punch','普通一拳',360,10,'DAMAGE','Very fast, short-range jab.'],
  e:['saRush','Consecutive Normal Punches','连续普通拳',480,8,'DAMAGE','Walk short or long between three punches; only actual contact uses their shared budget.'],
  r:['saSide','One Step Aside','跨一步',510,4,'MOVE','Step away. A short scrape hits close enemies without giving you immunity.'],
  f:['saAir','Air Punch','空气拳',810,18,'DAMAGE','A wide close fist and a narrow wind end share one same-cast hit.']}
};
const roster=Object.entries(kits).map(([id,k])=>({id,name:k.name,zh:k.zh,title:'Just One Punch',
  col:k.col,hp:k.hp,style:'fist',el:k.el,arch:'ninja',roleIndex:1,dmg:1,armor:1,utility:'vac',field:'Smog City Arena',bio:k.desc}));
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
 const bodyMeta={"w":[0.645,0.990625],"q":[0.549,0.990625],"e":[0.355,0.990625],"e_alt":[0.559,0.990625],"r":[0.74,0.990625],"f":[0.55,0.990625],"i_gather":[0.572,0.990625],"i_near":[0.605,0.990625],"i_long":[0.633,0.990625]};
 const saitamaBody=Object.fromEntries(Object.entries(bodyMeta).map(([key,anchor])=>{
   const im=new Image();
   im.decoding='async';im.src='spr/saitama_'+key+'.webp';
   return [key,{im,anchor}];
 }));
 function saPose(key){
   const frame=saitamaBody[key],im=frame?.im;
   if(!im?.complete||!im.naturalWidth)return false;
   const H=SPR_H,W=im.width*H/im.height;
   ctx.drawImage(im,-W*frame.anchor[0],-H*frame.anchor[1],W,H);return true;
 }
 // Alpha >12 measured on original WebPs (x0,y0,x1,y1), not square-canvas ratios.
 const saInk=Object.fromEntries(Object.entries({
   jab:[71,137,283,251],combo:[49,128,305,259],pivot:[17,125,318,241],
   air:[26,53,321,270],impact:[16,44,332,300],long:[13,133,345,228],plaque:[11,134,333,211]
 }).map(([key,[x,y,r,b]])=>{
   const im=new Image();im.decoding='async';im.src='fx/saitama-'+key+'.webp';
   return [key,{im,x,y,w:r-x,h:b-y}];
 }));
 function saPaint(c,key,x,y,w,h,alpha,face=1){
   const ink=saInk[key],im=ink?.im;
   if(!im?.complete||!im.naturalWidth||alpha<=0)return false;
   const sc=Math.min(w/ink.w,h/ink.h),iw=ink.w*sc,ih=ink.h*sc;
   c.save();c.globalAlpha*=alpha;c.translate(x,y);c.scale(face,1);
   c.drawImage(im,ink.x,ink.y,ink.w,ink.h,-iw/2,-ih/2,iw,ih);c.restore();
   return true;
 }
 const saContact={5:'jab',6:'combo',7:'pivot',8:'air',9:'impact',10:'long'};
 function effect(p,n,x,y,d,life,w=84,h=66,extra={}){
   return hkFx({kind:'fists-txt',by:p,x,y,r:n,a:d,px:w,py:h,life,...extra});
 }
 registerFx=()=>hkKind('fists-txt',o=>{
   if(o.r===3){
     if(!G.pvp)return;const K=kits[o.by.cls];
     MOVE_TITLE_ART.paint(ctx,o.by.cls,L(K.ult),{slot:'ult',progress:clamp(o.t/o.life,0,1),reducedMotion:CINE_MOTION.matches},{training:!!G.training,players:G.players.length,zh:LANG==='zh'});
   }else if(o.by.cls==='saitama'&&saContact[o.r]){
     const t=clamp(o.t/o.life,0,1),g=o.r>=9?clamp((o.t-2)/4,0,1):clamp((o.t+1)/3,0,1);
     const a=g*Math.min(1,(o.life-o.t)/7),sc=.74+.26*clamp(t*4,0,1);
     const drift=o.r===8?18:o.r===10?20:o.r===7?-10:6;
     saPaint(ctx,saContact[o.r],o.x+o.a*drift*t,o.y-(o.r===7?7:o.r===8?66:o.r>=9?62:55),o.px*sc,o.py*sc,a,o.a);
   }
 },true);
 const probe=(p,len,lane,damage,{y=p.y,x=p.x,d=p.face,lo=-9,...atk}={})=>
   attacks(p,e=>within(p,e,x,y,d,lo,len,lane),damage,d,atk);
 HK.saOne={at:3,dur:14,fn:p=>{
   p.face=direction(p);probe(p,72,34,10,{kb:3});effect(p,5,p.x+p.face*56,p.y,p.face,17,68,39);sfx('hit');
 }};
 HK.saRush={at:2,dur:25,move:true,fn:p=>{
   p.saStep={d:direction(p),dist:held(p,'right')||held(p,'left')?6:2};
   p.face=p.saStep.d;
 },tick:(p,t)=>{
   if(!p.saStep)return;
   if(t>=3&&t<=15&&t%2===1&&!pinned(p))p.x=clip(p.x+p.saStep.d*p.saStep.dist,30,W-30);
   const hit=[6,11,17].indexOf(t);
   if(hit<0)return;
   probe(p,70,33,[2,3,3][hit],{chip:hit<2,kb:hit<2?0:4,hs:1,noMeter:hit<2});
   effect(p,6,p.x+p.face*62,p.y+(hit-1)*5,p.face,14,76,48,{b:hit%2});sfx('hit');
 }};
 HK.saSide={at:3,dur:16,move:true,fn:p=>{
   if(!pinned(p))p.y=clip(p.y+side(p)*30,GT,GB);
   probe(p,63,36,4,{lo:-24,kb:2});effect(p,7,p.x+p.face*18,p.y,p.face,16,80,32);sfx('swing');
 }};
 HK.saAir={at:5,dur:20,fn:p=>{
   p.face=direction(p);
   const proof=AUTHORS_COMBAT.issue(p,SRC,'beam','saAir');
   attacks(p,e=>within(p,e,p.x,p.y,p.face,-8,88,46)||within(p,e,p.x,p.y,p.face,70,177,28),18,p.face,{kb:8,stun:18,authoredContact:proof});
   effect(p,8,p.x+p.face*91,p.y,p.face,23,175,88);sfx('heavy');
 }};
 function commit(p,stance,power,long=false){
   const d=direction(p),x=p.x,y=p.y;
   const range=long?251:115,band=long?23:68;
   const contains=q=>within(p,q,x,y,d,0,range,band);
   const reserve=G.pvp?AUTHORS_COMBAT.capture(p,stance.src,contains,9):null;
   if(G.pvp&&!reserve)return false;
   p.face=d;
   srcRun(stance.src,()=>{
     effect(p,3,x,y,d,36,0,0,{b:long?9:8});
     effect(p,long?10:9,x+d*range*.63,y,d,16,range,band*1.6,{tick:o=>{
       if(reserve&&!AUTHORS_COMBAT.active(p,reserve.proof)){o.dead=true;return;}
       if(o.t===5){
         attacks(p,contains,power,d,{ult:true,noMeter:true,kb:8,stun:21,authoredContact:reserve?.proof},reserve?.targets);
         if(!G.pvp&&long)G.mols=G.mols.filter(m=>!within(p,{...m,hp:1,z:0},x,y,d,0,range,band));
       }
       if(o.t===8&&reserve)AUTHORS_COMBAT.close(p);
     }});
   });
   p.fistStance=null;sfx('heavy');return true;
 }
 for(const [id,K] of Object.entries(kits)){
   AUTHORS_COMBAT.register(id,{beam:K.f[0],ult:'fist-finish',fixedUlt:true,
     canIntro:p=>!p.fistStance});
   HULT[id]={tick(p){
      if(p.t===3){
        const life=47;
        p.fistStance={start:G.frame,until:G.frame+life,src:p.ultTok,eligible:false,
          fx:effect(p,4,p.x,p.y,p.face,life,0,0)};
      }
      if(p.t===12){p.state='idle';p.t=0;p.buf.ult=0;}
   }};
   const mark={frame:'blade',motion:'dash',ink:'#f1d367',en:'ONE PUNCH',zh:'一拳',path:'M3 14h7l4-9 7 1 7 7v8l-5 6H11L5 22zM9 16h12M12 22h9'};
   MOVE_TITLE_ART.profiles[id]={...mark,mark:new Path2D(mark.path),paintPlate(c,w,h){
      return saPaint(c,'plaque',w/2,h/2,w+18,h+10,1);
   }};
   const pose=p=>G.hk?.find(o=>o.by===p&&o.kind==='fists-txt'&&o.r===3&&o.t>=0&&o.t<(o.b||8));
   const gathering=p=>G.hk?.some(o=>o.by===p&&o.kind==='fists-txt'&&o.r===4&&!o.dead&&o.t<o.life);
   // A short jab can finish between renders or snapshots. Its already-replicated
   // contact effect carries the same actor and heading; never change the cast.
   const jabPainted=new WeakSet();
   const jabContact=p=>G.hk?.find(o=>o.by===p&&o.kind==='fists-txt'&&o.r===5&&!o.dead&&o.t<o.life);
   const jabAfterRenderGap=p=>{
      if(p.state!=='idle'||p.cast!==K.q[0])return null;
      const o=jabContact(p);
      return o&&o.a===p.face&&!jabPainted.has(o)&&Math.abs(p.x+o.a*56-o.x)<16&&Math.abs(p.y-o.y)<12?o:null;
   };

   const sig={
      unit:100,pips:1,
      name:'Something Interesting',
      desc:'Basic contact then a genuine wind-end F hit grants 4 energy, every 7 seconds.',
      reset:p=>{p.fistStance=null;p.saStep=null;p.fistNext=0;p.saBasic=null;},
      fieldPose:p=>pose(p)||p.fistStance||gathering(p)||jabAfterRenderGap(p)||(p.uid!=null&&pvpCinematicView()?.uid===p.uid),
      hit:(p,e,a,damage,blocked)=>{
        if(!(damage>0)||blocked)return;
        if(ATK[a.id])p.saBasic={target:e,until:G.frame+190};
        else if(SRC?.cast==='saAir'&&p.saBasic?.target===e&&p.saBasic.until>G.frame&&Math.abs(e.x-p.x)>88&&G.frame>=p.fistNext){
          p.saBasic=null;p.fistNext=G.frame+420;gainMeter(p,4,true);
        }
      },
      tick:p=>{
        const s=p.fistStance;p.sigS=Number(!!s?.eligible);
        if(!s)return;
        if(!live(p)||p.netGone||p.ultTok!==s.src){p.fistStance=null;s.fx.dead=true;return;}
        if(p.state==='ult')return;
          p.buf.ult=0;
          const long=G.frame-s.start>=39;
          if((long||!held(p,'ult')||s.until<=G.frame)&&ultCmdState(p)&&commit(p,s,35,long))s.fx.dead=true;
          else if(s.until<=G.frame){p.fistStance=null;s.fx.dead=true;}
      }
   };
   hkHero(id,{ult:K.ult,ud:K.desc,sig,sk:['q','e','r','f'].map((slot,i)=>{
      const [key,n,cn,cd,dmg,type,desc]=K[slot];return [key,n,Math.round(cd/1.3),i===3?50:0,desc,type,[desc,desc,desc]];
   })});
   HERO_ACT_POSE[id]=p=>{
      const strike=pose(p),cue=pvpCinematicView();
      if(strike)return saPose(strike.b===9?'i_long':'i_near');
      if(p.fistStance||p.state==='ult'||gathering(p))return saPose('i_gather');
      if(cue&&cue.uid===p.uid&&cue.slot==='beam')return saPose(cue.progress<.61?'w':'f');
      const lateJab=jabAfterRenderGap(p);
      if(lateJab&&saPose('q')){jabPainted.add(lateJab);return true;}
      if(p.state==='cast'&&p.cast===K.q[0]){
         const painted=saPose('q'),contact=painted&&jabContact(p);
         if(contact)jabPainted.add(contact);
         return painted;
      }
      const key=({saRush:Math.floor(p.t/5)%2?'e_alt':'e',saSide:'r',saAir:p.t<5?'w':'f'})[p.cast];
      return saPose(key);
   };
   CINE_PROFILE[id]={beam:.62,ult:0};
   CINE_F_LOCAL[id]=(p,c)=>{
      const t=c.progress,a=Math.sin(Math.PI*t);
      saPaint(ctx,'air',p.x+p.face*(28+t*34),p.y-(p.z||0)-58,36+t*56,38+t*11,.76*a,p.face);
   };
   CINE_ART[id]=CINE_F_LOCAL[id];
 }
}
const zhPairs=Object.values(kits).flatMap(k=>[[k.ult,k.uZh],...['q','e','r','f'].map(slot=>[k[slot][1],k[slot][2]])]);
(globalThis.SMOG_DEBUT||=[]).push({roster,install,zhPairs});
return {active,own,registerFx:()=>registerFx()};
})();
