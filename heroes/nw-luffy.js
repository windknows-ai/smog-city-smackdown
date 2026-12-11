'use strict';
const NW_LUFFY=(()=>{
 const local=['127.0.0.1','localhost'].includes(location.hostname), kit=new URLSearchParams(location.search).get('newKits');
 const integrated=local&&globalThis.SMOG_PRIVATE_ROSTER_PORTS.includes(location.port)&&kit==='private-eighteen-release', active=integrated;
 const id='luffy',keys=['nwLuffyQ','nwLuffyE','nwLuffyR','nwLuffyF'];
 const names=['Rubber Reach','Rebound Cannon','Rubber Balloon','Anchor Stamp','Boundman'];
 const desc=['Reach a chosen anchor and reel yourself toward it. Each target crossed can be hit once.',
 'Punch straight ahead and push enemies back. Actual recent knockback distance extends the next punch once.',
 'Inflate your torso, gain a 12 HP shield, and burst against nearby enemies.',
 'Tap F to hook a nearby landing point. Tap again to stomp there in place, or hold forward to drag your body to the point and land on it.',
 'Enter a four-second shielded form. Aim and tap I twice to bounce to new positions. Tap I again to commit a single directional landing punch.'];
 const cache=new WeakMap(), heard=new WeakMap(), art={}, round=()=>G.pvp?.round;
 const own=p=>active&&p?.cls===id;
 const s=p=>{let o=cache.get(p);if(o?.game!==G||o.round!==round()){o={game:G,round:round()};cache.set(p,o);}return o;};
 const pos=p=>({x:p.x,y:p.y,z:p.z||0,face:p.face===-1?-1:1});
 const getX=p=>(p.inp?.held?.right?1:0)-(p.inp?.held?.left?1:0);
 const getY=p=>(p.inp?.held?.down?1:0)-(p.inp?.held?.up?1:0);
 const at=(o,dx,dy=0)=>({x:clamp(o.x+dx*o.face,28,W-28),y:clamp(o.y+dy,GT,GB)});
 const box=(q,o,w,d)=>((q.x-o.x)/w)**2+((q.y-o.y)/d)**2<=1+1e-8;
 const gap=(p,a,b)=>{
    const x=b.x-a.x,y=(b.y-a.y)*1.55,gx=p.x-a.x,gy=(p.y-a.y)*1.55;
    const t=clamp((x*gx+y*gy)/Math.max(1,x*x+y*y),0,1);return Math.hypot(gx-t*x,gy-t*y);
 };
 const foes=p=>G.pvp?G.players.filter(e=>live(e)&&!e.netGone&&!sameSide(p,e)):G.enemies.filter(live);
 const eligible=p=>own(p)&&live(p)&&!p.netGone;
 const guarded=p=>!eligible(p)||pinned(p)||['down','held','qte','throw','rope','hurt'].includes(p.state);
 const modes={arm:1,rebound:2,balloon:3,anchor:4,stamp:5,bounce:6,punch:7,contact:8};
 function fx(p,mode,life,a,b,opts={}){
   return hkFx({kind:'nw-luffy-rubber',by:p,life,x:a.x,y:a.y,z:a.z||0,a:b?.x||0,b:b?.y||0,r:modes[mode],pvpRound:round(),...opts});
 }
 function strike(p,e,hp,opts={}){
    const real=G.pvp?hp/(PVP_DMG*pvpOutput(p)*(p.dmgK||1)):hp;
    const n=e.hp,barrier=e.barrier||0;
    hkHit(p,e,{id:p.state==='ult'?'nwLuffyI':p.cast,dmg:real,hs:2,stun:9,kb:0,...opts});
    if(e.hp<n||(e.barrier||0)<barrier)fx(p,'contact',15,pos(e));
 }
 const skip=s=>own(s?.p)&&['beam','ult'].includes(s.slot);
 let incoming=null;
 function projectile(target,settle){
   if(!eligible(target)||!flight||s(target).projectileTill>G.frame)return settle();
   const hp=target.hp,bar=target.barrier||0,prior=incoming,tx={p:target,applied:false};
   incoming=tx;
   try{return settle();}
   finally{
     incoming=prior;
     if(tx.applied&&(target.hp<hp||(target.barrier||0)<bar)){
        s(target).projectileTill=G.frame+480;fx(target,'contact',15,pos(target));
     }
   }
 }
 function cushion(p,dmg){
   if(!(dmg>0)||incoming?.p!==p)return dmg;
   incoming.applied=true;return dmg*.8;
 }
 let flight=null;
 function fly(p,tick){if(!active)return tick();const old=flight;flight=p;try{return tick();}finally{flight=old;}}
 function pick(p,dist,v){const o=pos(p),dir=getX(p)||o.face;return at({...o,face:dir},dist,getY(p)*v);}
 function tend(p){
    if(!own(p))return;
    const m=s(p),a=m.last;
    if(a&&p.state==='hurt'){
      const dx=p.x-a.x,dy=p.y-a.y;
      if(Math.hypot(dx,dy)>2)m.recoil={len:Math.min(66,(m.recoil?.until>G.frame?m.recoil.len:0)+Math.hypot(dx,dy)),until:G.frame+80};
    }
    m.last=pos(p);
    if(m.form&&(!eligible(p)||['down','held'].includes(p.state)||m.form.until<G.frame)){m.form=null;m.bounce=null;}
 }
 function travel(p,target,n,mode,option={}){
    const o=pos(p),stamp=p.castF;
    return fx(p,mode,n+1,o,target,{tick(f){
      if(guarded(p)||option.casting&&p.castF!==stamp||option.form&&s(p).form!==option.form){f.dead=true;return;}
      const t=clamp(f.t/n,0,1),prior=pos(p);
      Object.assign(p,{x:lerp(o.x,target.x,t),y:lerp(o.y,target.y,t),vx:0,vy:0});
      if(option.hop){p.z=Math.sin(Math.PI*t)*option.hop;p.vz=0;}
      option.sample?.(prior,pos(p));
      if(f.t===n)option.done?.();
    }});
 }
 function recall(p,k){
   const o=own(p)&&s(p).anchor;
   if(!own(p)||k!=='beam')return true;
   return o&&o.until>=G.frame&&!guarded(p);
 }
 const finalReady=p=>{const m=s(p);return eligible(p)&&m.form?.until>=G.frame&&m.form.hops>=2&&(!m.bounce||m.bounce.dead||m.bounce.t>=m.bounce.life-1)&&!guarded(p)&&p.z<31;};
 const price=(p,v)=>own(p)&&finalReady(p)?0:v;
 const canCue=p=>!own(p)||finalReady(p);
 function punch(p){const o=pos(p);return {o,z:Math.min(30,o.z),q:pick(p,114,47),rx:67,ry:35};}
 function lock(p){
    if(!own(p)||!G.pvp||!finalReady(p))return;
    const a=punch(p);a.open=G.frame;
    a.rows=foes(p).filter(q=>q.z<66&&box(q,a.q,a.rx,a.ry)&&pvpHittable(q,true)).map(q=>({q,uid:q.uid,at:pos(q)}));s(p).strike=a;
 }
 function begin(p){
   if(!own(p))return;const m=s(p);
   if(!G.pvp)m.strike=punch(p);
   else if(m.strike?.open!==G.frame-1&&m.strike?.open!==G.frame){
     const a=punch(p);a.open=G.frame;
     a.rows=foes(p).filter(q=>q.z<66&&box(q,a.q,a.rx,a.ry)&&pvpHittable(q,true)).map(q=>({q,uid:q.uid,at:pos(q)}));m.strike=a;
   }
   m.form=null;m.bounce=null;if(m.strike)m.strike.started=true;
 }
 function input(p){
   if(!own(p)||p.buf.ult<=0||!ultCmdState(p))return;
   const m=s(p);if(finalReady(p))return;
   p.buf.ult=0;
   if(guarded(p))return;
   if(!m.form){
      const cost=ultCost(1,p);
      if(p.ultCool>0||p.meter<cost||G.run&&!RUN?.ult)return;
      p.meter-=cost;p.ultCool=G.training?.noCooldown?0:360;supportBarrier(p,12);if(G.pvp)pst(p).casts[SLOTS.length]++;
      sfx('lu-form');m.form={until:G.frame+240,hops:0};const form=m.form;
      fx(p,'bounce',240,pos(p),null,{px:1,py:1,tick(f){if(m.form!==form||!eligible(p))f.dead=true;f.x=p.x;f.y=p.y;f.z=p.z||0;}});
      return;
   }
   if(m.form.hops>=2||m.bounce&&!m.bounce.dead&&m.bounce.t<m.bounce.life-1)return;
   if(m.form.until-G.frame<19)return;
   m.form.hops++;sfx('lu-bounce');
   m.bounce=travel(p,pick(p,116,63),18,'bounce',{hop:46,form:m.form});
 }
 function freeze(p){
   if(!active||!G.pvp||!live(p))return false;
   for(const owner of G.players){
      if(!ownedLiving(owner))continue;
      const a=s(owner).strike;if(!a||a.done||(!a.started?a.open+1!==G.frame:owner.state!=='ult'||owner.t>=20))continue;
      const entry=a.rows?.find(e=>e.q===p&&e.uid===p.uid);
      if(entry){Object.assign(p,{x:entry.at.x,y:entry.at.y,z:entry.at.z,vx:0,vy:0,vz:0});return true;}
   }
   return false;
 }
 const ownedLiving=eligible;
 function install(){
   HK[keys[0]]={at:4,dur:23,move:true,fn(p){
     const origin=pos(p),anchor=pick(p,142,49),hit=new Set();sfx('lu-reel');
     fx(p,'arm',28,origin,anchor);
     travel(p,anchor,13,'bounce',{casting:true,sample(a,b){for(const e of foes(p))if(!hit.has(e)&&e.z<62&&gap(e,a,b)<=40){hit.add(e);strike(p,e,5.6);}}});
   }};
   HK[keys[1]]={at:5,dur:20,fn(p){
     const m=s(p),o=pos(p),reach=132+(m.recoil?.until>=G.frame?m.recoil.len:0),q=at(o,reach,getY(p)*30);
     m.recoil=null;
     fx(p,'rebound',20,o,q,{px:reach,py:24,tick(f){if(f.t===8){sfx('lu-rebound');for(const e of foes(p))if(e.z<60&&gap(e,o,q)<=33)strike(p,e,7,{kb:10,stun:15});}}});
   }};
   HK[keys[2]]={at:4,dur:22,fn(p){
     supportBarrier(p,12);sfx('lu-inflate');
     const p0=pos(p);fx(p,'balloon',35,p0,null,{tick(f){f.x=p.x;f.y=p.y;f.z=p.z;if(f.t===4)for(const e of foes(p))if(e.z<61&&box(e,p0,61,37))strike(p,e,2.8);}});
   }};
   HK[keys[3]]={at:4,dur:16,fn(p){
     const m=s(p),q=pick(p,98,47),node={q,until:G.frame+83};
     m.anchor=node;sfx('lu-anchor');
     fx(p,'anchor',84,pos(p),q,{px:61,py:36,tick(f){if(m.anchor!==node||!eligible(p))f.dead=true;}});
   },recall(p){
      const m=s(p),node=m.anchor;if(!node)return false;m.anchor=null;
      const q=node.q,o=pos(p),pull=getX(p)===(Math.sign(q.x-p.x)||p.face)&&!guarded(p);
      if(pull)travel(p,q,11,'bounce',{casting:true});
      sfx(pull?'lu-reel':'lu-stamp-ready');
      fx(p,'stamp',28,o,q,{px:61,py:36,tick(f){if(f.t===(pull?13:9)){sfx('lu-stamp');for(const e of foes(p))if(e.z<65&&box(e,q,61,36))strike(p,e,12.6,{kb:7,stun:16});}}});
   },rk:1};
   HULT[id]={tick(p){const a=s(p).strike;if(!a?.started)return;
     if(p.t===1)fx(p,'punch',32,a.o,a.q,{px:a.rx,py:a.ry});
     if(p.t!==20||a.done)return;
     a.done=true;sfx('lu-finish');
     const targets=G.pvp?(a.rows||[]).filter(r=>G.players.includes(r.q)&&r.q.uid===r.uid&&!r.q.netGone&&pvpHittable(r.q,true)).map(r=>r.q):foes(p).filter(e=>e.z<66&&box(e,a.q,a.rx,a.ry));
     for(const q of targets)strike(p,q,23.8,{ult:true,kb:10,stun:23,knockdown:true});
   }};
   hkHero(id,{ult:names[4],ud:desc[4],sig:{unit:100,ownsShieldPaint:()=>!!art.balloon?.naturalWidth,paintWardFallback:shield,name:'Rubber Resilience',desc:'One incoming projectile deals 20% less damage, once every eight seconds.',authoredCastPulse:()=>true},
      sk:keys.map((k,i)=>[k,names[i],[420,510,660,840][i]/CD_K,i===3?50:0,desc[i],i===2?'DEFENSE':'DAMAGE',['Authored rubber action.','Rubber action.','Rubber action.']])});
   CINE_PROFILE[id]={beam:.62,ult:1.2};
   CINE_F_LOCAL[id]=(p,cue)=>{
      const t=cue.progress,d=p.face||1,y=p.y-(p.z||0),a=Math.min(1,.2+t*4)*(1-.27*t);
      draw('leg',p.x+d*(34+26*t),y-23,55+58*t,46,-.19*d,a,d);
      draw('bounce',p.x+d*14,y-13,73,32,0,.63*a,d);
   };
   CINE_ART[id]=(p,cue)=>{
      const t=cue.progress,d=p.face||1,y=p.y-(p.z||0),a=Math.min(1,.2+t*4)*(1-.23*t);
      draw('bounce',p.x-d*28,y-29,110+28*t,50,0,.72*a,d);
      if(t>=.55)draw('punch',p.x+d*(51+45*t),y-61,143+42*t,76,0,a,d);
   };
   CINE_ART[id].sound=cue=>{if(AC?.state==='running')sfxX(cue.slot==='beam'?'lu-cine-anchor':'lu-cine-bound',1);};
   Object.assign(HERO_SFX,{
      sk_nwLuffyQ:()=>tone('triangle',220,552,.14,.14,0,.10),
      sk_nwLuffyE:()=>tone('triangle',177,375,.17,.14,0,.08),
      sk_nwLuffyR:()=>tone('sine',142,284,.17,.14,0,.10),
      sk_nwLuffyF:()=>tone('triangle',550,237,.13,.13,0,.08),
      'lu-reel':()=>{tone('triangle',510,171,.18,.15,0,.10);noise(.12,.11,1600,1.2,'bandpass',.02,.10,710);},
      'lu-rebound':()=>{tone('triangle',270,92,.12,.20);noise(.08,.20,875,1.1,'bandpass');},
      'lu-inflate':()=>{tone('sine',140,430,.22,.17);noise(.16,.14,840,1.1,'bandpass',.02,.07,1600);},
      'lu-anchor':()=>{tone('triangle',345,190,.13,.15);tone('sine',125,81,.10,.16,.025);},
      'lu-stamp-ready':()=>tone('triangle',276,417,.10,.17),
      'lu-stamp':()=>{tone('sine',160,57,.16,.25);noise(.13,.21,810,.9,'bandpass',0,.16);},
      'lu-form':()=>{tone('triangle',109,408,.28,.18,0,.27);tone('sine',206,419,.24,.13,.035,.12);},
      'lu-bounce':()=>tone('triangle',480,130,.23,.17,0,.17),
      'lu-finish':()=>{tone('triangle',173,48,.22,.23,0,.16);noise(.18,.26,1270,.8,'bandpass',0,.17,560);},
      'lu-cine-anchor':()=>tone('triangle',370,188,.20,.14,0,.10),
      'lu-cine-bound':()=>{tone('sine',134,302,.31,.15,0,.16);tone('triangle',207,504,.23,.14,.13,.20);},
   });
 }
 const frames={};
 function loadMedia(){
   for(const k of ['q','e','r','f_gather','f_stamp','i_bounce','i_land','hook','knee','heavy']){
     const img=new Image();img.decoding='async';img.src='spr/luffy_'+k+'.webp';frames[k]=img;
   }
   for(const k of ['arm','leg','rebound','balloon','bounce','punch','impact','plaque']){
     const img=new Image();img.decoding='async';img.src='fx/nw-luffy-'+k+'.webp';art[k]=img;
   }
 }
 function shield(p){return draw('balloon',p.x-(p.face||1)*39,p.y-(p.z||0)-62,51,82,0,.51,p.face);}
 function immune(p){return own(p)&&p.state==='ult'&&draw('bounce',p.x,p.y-(p.z||0)-11,78,34,0,.5,p.face);}
 const optical={q:[.31,1.05],e:[.321,.86],r:[.485,.96],f_gather:[.402,1.01],f_stamp:[.24,.84],i_bounce:[.364,1.04],i_land:[.37,1.12],jab:[.46,1],hook:[.53,1],knee:[.45,1],heavy:[.44,1]};
 const crop={};
 function draw(k,x,y,w,h,angle=0,alpha=1,flip=1){
   const im=art[k];if(!im?.naturalWidth)return false;
   const [sx,sy,sw,sh]=crop[k]||[0,0,im.naturalWidth,im.naturalHeight],d=Math.min(w/sw,h/sh),dw=sw*d,dh=sh*d;
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(flip,1);ctx.globalAlpha*=alpha;
   ctx.drawImage(im,sx,sy,sw,sh,-dw/2,-dh/2,dw,dh);ctx.restore();
   return true;
 }
 function body(p,cue){
   if(!own(p))return false;
   const local=cue?.uid===p.uid?cue:null;
   let key=local?.slot==='beam'?'f_gather':local?.slot==='ult'&&p.state==='ult'?(local.progress<.34?'i_bounce':'i_land'):null;
   if(!key){
     if(p.state==='atk'&&p.atk&&!p.atk.air&&p.t>=p.atk.a0&&p.t<=p.atk.a1+8)
       key=({L1:'jab',L2:'hook',L3:'knee',H:'heavy',HC:'heavy'})[p.atk.id];
     else if(p.state==='ult')key='i_land';
     else if(p.state==='cast')key={nwLuffyQ:'q',nwLuffyE:'e',nwLuffyR:'r',nwLuffyF:'f_gather',recall:'f_stamp'}[p.cast];
     else if(!['down','held','out','hurt'].includes(p.state)&&G.hk?.some(o=>o.by?.uid===p.uid&&o.r===modes.bounce&&o.px===1))key='i_bounce';
   }
   const im=key==='jab'?SPRK[id]?.[2]:frames[key];if(!im?.naturalWidth)return false;
   const [ax,scale]=optical[key]||[.5,1];const h=SPR_H*scale,w=h*im.naturalWidth/im.naturalHeight;
   ctx.drawImage(im,-w*ax,-h*.990625,w,h);return true;
 }
 function world(o){
   const phase=clamp(o.t/o.life,0,1),fade=Math.min(1,3*(1-phase)),stage=o.by?.cls===id,actor=o.by;
   if(!stage)return;
   if(o.r===modes.anchor||o.r===modes.stamp||o.r===modes.punch)vfxRangeOval(o.a,o.b,o.px||44,o.py||29,'#ffb386',.43);
   if(o.r===modes.stamp){
     const f=Math.min(1,o.t/6),x=lerp(o.x,o.a,f),y=lerp(o.y,o.b,f);
     draw('bounce',x,y-15,89,35,0,.86*fade,actor.face);return;
   }
   if(o.r===modes.arm&&o.t>6)return;
   if(o.r===modes.arm||o.r===modes.rebound||o.r===modes.anchor||o.r===modes.punch){
     if(o.r===modes.anchor&&(o.t>8||actor.state==='cast'&&actor.cast!=='nwLuffyF'))return;
     const x=o.r===modes.arm?actor.x+(actor.face||1)*22:o.x,y=o.r===modes.arm?actor.y-(actor.z||0)-74:o.y-(o.z||0)-(o.r===modes.anchor?22:46),dX=o.a-x,dY=o.b-o.y+(o.r===modes.arm?-14:o.r===modes.anchor?18:19),theta=Math.atan2(dY,dX),d=Math.hypot(dX,dY);
     const extent=o.r===modes.anchor?Math.min(1,o.t/7):o.r===modes.arm?Math.min(1,o.t/6):o.r===modes.punch?Math.min(1,o.t/19):Math.min(1,o.t/9);
     const frac=extent*.50;
     const name={1:'arm',2:'rebound',4:'leg',7:'punch'}[o.r];
     draw(name,x+dX*frac,y+dY*frac,Math.max(15,d*extent),o.r===modes.punch?83:o.r===modes.rebound?60:42,theta,.82*fade);
   }else if(o.r===modes.balloon){
      draw('balloon',o.x+(actor.face||1)*36,o.y-o.z-64,92,108,0,.55*fade);
   }else if(o.r===modes.bounce){
     if(o.px===1){if(o.t<20||o.t%52<16)draw('bounce',o.x,o.y-o.z-30,117,51,0,.74*fade);}
     else{const x=lerp(o.x,o.a,phase),y=lerp(o.y,o.b,phase);
       draw('bounce',x,y-19,88,37,Math.atan2(o.b-o.y,o.a-o.x),.65*fade);}
   }else if(o.r===modes.contact)draw('impact',o.x,o.y-(o.z||0)-31,82,65,0,fade);
 }
 function title(p,cue){
   if(!own(p)||!cue||!art.plaque?.naturalWidth)return false;
   if(cue.scoped&&p.state==='ult'&&AC?.state==='running'){
     const key=cue.uid+':'+cue.frame;
     if(heard.get(G)!==key){heard.set(G,key);sfxX('lu-cine-bound',1);}
   }
   const x=G.training?252:240,y=G.training?160:150,f=clamp(Math.min(cue.progress*9,(1-cue.progress)*10),0,1),cx=x-(1-f)*24;
   if(f>0){draw('plaque',cx,y,cue.slot==='ult'?326:272,90,0,f);ctx.save();ctx.globalAlpha=f;ctx.font='800 22px system-ui';ctx.fillStyle='#fff2ca';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(L(names[cue.slot==='ult'?4:3]),cx,y,216);ctx.restore();}
   return true;
 }
 if(active){
   loadMedia();
   const zh=['橡胶拉手','橡胶反弹炮','橡胶气球','拔地盖章','四档弹跳人'];
   const zd=['瞄准锚点，伸手后拉过去，每名经过的敌人最多受伤一次。','沿当前朝向打出击退。借用刚刚被击退的距离，伸得更远。','鼓起身体并获得 12 点护盾，展开时打中近处敌人。','先挂住落点。再按 F 原地盖下；向锚点方向按住移动键则拉过去再盖下。','花费一次能量，获得护盾并保持四档四秒。再按 I 两次瞄准弹跳，最后再按 I 正式出拳。'];
   (globalThis.SMOG_DEBUT ||= []).push({roster:[{id,name:'Monkey D. Luffy',zh:'路飞',roleIndex:3,arch:'warrior',hp:132,dmg:1,armor:1,col:'#f1ae53',title:'Rubber Captain',field:'Pirate Adventurer',el:'flow',bio:'Pull around the frontline and spend elastic momentum on precise counterattacks.',look:{body:'#b84437',trim:'#e8b04a',legs:'#324967',hair:'#282323',skin:'#d49673'}}],install,zhPairs:[['Monkey D. Luffy','路飞'],['F: STAMP · HOLD FORWARD TO PULL','F 盖章 · 按住前进可拉过去'],['Rubber Resilience','橡胶韧性'],['One incoming projectile deals 20% less damage, once every eight seconds.','每 8 秒一次，使一发命中的飞行物少造成 20% 伤害。'],...names.map((n,i)=>[n,zh[i]]),...desc.map((n,i)=>[n,zd[i]])]});
 }
 const registerFx=()=>{if(active)hkKind('nw-luffy-rubber',world,true);};
 return {active,integrated,registerFx,own,skip,canCue,price,input,tend,recall,lock,begin,freeze,fly,projectile,cushion,immune,body,title};
})();
