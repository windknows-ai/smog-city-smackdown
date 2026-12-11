'use strict';
(()=>{
 const C=CANDIDATE_RALLY;if(!C.active)return;
 const id='leechongwei', names=['Low Lift','Baseline Clear','Recovery Sidestep','Return This Rally'], keys=['nwLeeQ','nwLeeE','nwLeeR','nwLeeF'];
 const roster=[{id,name:'Lee Chong Wei',zh:'李宗伟',roleIndex:0,arch:'healer',hp:100,dmg:1,armor:1,col:'#73ded0',title:'Keep the Rally Alive',field:'Badminton',el:'flow',
   bio:'A recovery specialist who turns lost angles into real team support, not a second smash-focused striker.',look:{body:'#1d5b5c',trim:'#f4c671',legs:'#24293a',hair:'#211d17',skin:'#e4b274'}}];
 const desc=[
   'Lift a low shuttle and heal the lowest-HP teammate by the landing point.',
   'Send a deep clear. A teammate who crosses its landing point gains 12% on their next skill hit.',
   'Move to the side of a nearby teammate, make a return shot, and give that teammate eight shield. Their position never changes. In solo, shift into open court and guard yourself.',
   'Heal a teammate at the first landing. Get to that mark within three seconds and press F again to send the damaging return. No ally is repositioned. In solo, completing the return heals you instead.'
 ];
 function install(){
   const {memory,bound,axis,timed,rows,ellipse,friends}=C;
   const solo=p=>friends(p).length===0;
   const beneficiaries=p=>{const q=friends(p);return q.length?q:[p];};
   const friendly=(p,o,rx=66,ry=46,allowSelf=true)=>{
     return (allowSelf?beneficiaries(p):friends(p)).filter(q=>ellipse(q,o,rx,ry)).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp||a.idx-b.idx)[0];
   };
   function cure(p,q,n){
     if(!q)return 0;
     const m=memory(p),value=C.heal(q,n);
     if(value>0&&m.trail&&Math.abs(p.y-m.trail.y)>=42&&!(m.reward>G.frame)){
       gainMeter(p,4,true);m.reward=G.frame+480;m.trail={y:p.y};
     }
     if(value>0)timed(p,16,null,{x:q.x,y:q.y,z:q.z||0,r:9});
     return value;
   }
   function shot(p,q,r,at,fn,life=at+10){
     return timed(p,life,o=>{if(o.t===at)fn(o);},{a:q.x,b:q.y,r,px:r===4?68:undefined,z:r===4?35:0});
   }
   HK[keys[0]]={at:4,dur:17,fn(p,l){
     const q=bound(p,61,axis(p)*19);
     shot(p,q,1,11,()=>{rows(p,5.2+(l-1)*.6,e=>(e.z||0)<50&&ellipse(e,q,54,37));cure(p,friendly(p,q),4.5);});
   }};
   HK[keys[1]]={at:5,dur:19,fn(p,l){
     const q=bound(p,176,axis(p)*52);
     shot(p,q,1,18,()=>rows(p,5.2+(l-1)*.6,e=>(e.z||0)<65&&ellipse(e,q,61,41)));
     timed(p,140,o=>{
       if(o.t<18||o.done)return;
       o.previous??=new Map();
       for(const target of beneficiaries(p)){
         const inside=ellipse(target,q,34,25), prior=o.previous.get(target);
         o.previous.set(target,inside);
         if(prior===false&&inside){C.pass(p,target);o.done=true;o.dead=true;return;}
       }
     },{x:q.x,y:q.y,a:q.x,b:q.y,r:2});
   }};
   HK[keys[2]]={at:5,dur:19,ground:true,move:true,fn(p,l){
     const q=friendly(p,p,210,112,false);
     if(!q&&!solo(p))return;
     const side=q?bound(q,-34,(axis(p)||1)*30):bound(p,-30,(axis(p)||1)*54);
     const own=C.pos(p);
     hkDash(p,side.x,side.y);
     if(Math.abs(p.x-side.x)>1||Math.abs(p.y-side.y)>1)return;
     const body=q||p; body.barrier=Math.max(body.barrier||0,8);body.barrierT=Math.max(body.barrierT||0,92);
     const landing=bound(p,53,-(axis(p)||1)*27);
     shot(p,landing,0,9,()=>rows(p,5.2+(l-1)*.6,e=>(e.z||0)<56&&ellipse(e,landing,55,37)));
     // Traveling / swapping never changes the teammate's position.
     if(Math.abs(own.y-p.y)>=42)memory(p).trail={y:own.y};
   }};
   HK[keys[3]]={at:4,dur:18,fn(p,l){
     const m=memory(p),q=bound(p,101,axis(p)*54);
     m.returnMark={q,arrive:G.frame+12,until:G.frame+192};
     shot(p,q,1,12,()=>cure(p,friendly(p,q,66,46,false),5),30);
     // The original recast hook reuses the original F cast token and its per-target cap.
     timed(p,193,o=>{if(m.returnMark?.q!==q){o.dead=true;return;}
       if(o.t>=12&&G.frame<=m.returnMark.until&&p.recall?.k==='beam')p.recall.t=Math.max(p.recall.t,G.frame-175);
     },{x:q.x,y:q.y,a:q.x,b:q.y,r:2});
   },recall(p,l){
     const m=memory(p),s=m.returnMark;
     if(!s||G.frame<s.arrive||G.frame>s.until||!ellipse(p,s.q,40,32)){
       // Generic recast is consumed after this callback; a bad approach does not reposition or cause damage.
       m.returnMark=null;return;
     }
     m.returnMark=null;
     if(solo(p))cure(p,p,5);
     const q=bound(p,102,axis(p)*44);
     shot(p,q,4,11,()=>rows(p,10.4+(l-1),e=>(e.z||0)<55&&ellipse(e,q,68,35),{advanced:true,kb:4,stun:12}));
   },rk:1};
   function watch(p,o,m){
     const s=m.rescue;if(!s||s.done){o.dead=true;return;}
     if(s.candidate&&G.frame>s.deadline){s.done=true;return;}
     for(const q of beneficiaries(p)){
       const hp=s.prev.get(q)??q.hp;s.prev.set(q,q.hp);
       if(!s.candidate&&G.frame<=s.until&&ellipse(q,p,197,110)&&hp>=q.maxHp*.30&&q.hp<q.maxHp*.30&&q.hp>0&&hp>q.hp){
         s.candidate=q;s.marker=C.pos(q);s.deadline=G.frame+90;
       }
     }
   }
   function assist(p){
     const m=memory(p),s=m.rescue,q=s?.candidate;
     if(q===p&&!s.done&&!ellipse(p,s.marker,47,36))s.left=true;
     if(!q||s.done||G.frame>s.deadline||p.buf.ult<=0||p.hp<=0||!ultCmdState(p))return;
     if(q===p){
       // In a duel, walk away from the hit mark, then return and confirm. No automatic or fatal save.
       if(!ellipse(p,s.marker,47,36))s.left=true;
       p.buf.ult=0;
       if(!s.left||!ellipse(p,s.marker,33,24))return;
       s.done=true;
       shot(p,s.marker,6,13,()=>{if(p.hp>0&&ellipse(p,s.marker,40,31))cure(p,p,12);});
       return;
     }
     p.buf.ult=0;s.done=true;
     const o=C.pos(p),face=p.face||1,dy=axis(p)*42,landing=bound(o,178,dy);
     // One directed rescue attempt; check the live ally position at impact, not an auto-target.
     shot(p,landing,6,13,()=>{
       const dx=(q.x-o.x)*face;
       if(q.hp>0&&friends(p).includes(q)&&dx>=22&&dx<=192&&Math.abs(q.y-(o.y+dy*dx/178))<=34&&(q.z||0)<58)cure(p,q,12);
     });
   }
   // Watching for a rescue is not an offensive Ultimate; don't mint PvP immunity on exit.
   HULT[id]={noPvpExitInvGrant:true,tick(p){
     if(p.t!==1)return;
     const m=memory(p),s=m.rescue={until:G.frame+240,prev:new Map(beneficiaries(p).map(q=>[q,q.hp])),done:false};
     timed(p,332,o=>watch(p,o,m),{a:p.x,b:p.y,r:5});
   }};
   hkHero(id,{ult:'This Rally Is Still Alive',ud:'Watch nearby allies for four seconds. When a nonlethal hit puts an ally below 30%, aim and press I again within 1.5 seconds. Your return heals only if it actually reaches them. In solo, leave your hit mark, return to it, and confirm I before the window closes.',
     sig:{unit:100,name:'Running Recovery',desc:'Change depth before healing an ally to regain four energy, at most once every eight seconds.',
       authoredCastPulse:()=>true,tick(p){const m=memory(p);m.trail??={y:p.y};assist(p);}},
     sk:keys.map((k,i)=>[k,names[i],[6.5,8.5,10.5,13][i]*60/CD_K,i===3?50:0,desc[i],i===2?'MOVE':'SUPPORT',['Authored recovery shot.','Stronger hit.','Stronger hit.']])
   });
   C.usePoses(id,[
     ['q','spr/leechongwei_q.webp',.255,.76],['e','spr/leechongwei_e.webp',.570,1.23],['r','spr/leechongwei_r.webp',.608,.88],
     ['fLift','spr/leechongwei_f_lift.webp',.514,.78],['fReturn','spr/leechongwei_f_return.webp',.483,1.09],['i','spr/leechongwei_i.webp',.587,.86]
   ],(p,cue)=>{
      if(cue?.slot==='beam')return 'fLift';
      if(p.state==='ult'||(p.state==='idle'&&G.hk?.some(o=>o.by===p&&o.kind==='nw-rally-shuttle'&&o.r===6&&o.t<14)))return 'i';
      if(p.state!=='cast')return null;
      return {nwLeeQ:'q',nwLeeE:'e',nwLeeR:'r',nwLeeF:'fLift',recall:'fReturn'}[p.cast];
   });
   CINE_PROFILE[id]={beam:.57};CINE_ART[id]=RALLY_ART.cue;CINE_F_LOCAL[id]=RALLY_ART.cue;
 }
 C.register(id,{install});
 (globalThis.SMOG_DEBUT ||= []).push({roster,zhPairs:[['Lee Chong Wei','李宗伟'],['This Rally Is Still Alive','这一球还活着'],['Running Recovery','跑着救球'],...names.map((n,i)=>[n,['低位挑球','拉开底线','救球横移','接回这一拍'][i]]),
   ...desc.map((en,i)=>[en,['挑低球，恢复落点旁血量比例最低的队友。','向后场吊球；走过落点的队友下一次技能伤害提高 12%。','移到附近队友侧边回球并给他 8 点护盾，不移动队友。单人时向空处横移并自己获得护盾。','第一落点为附近队友回血。三秒内自己到落点再按 F，回球才造成伤害；单人时完成回球会为自己回血。'][i]]),
   ['Change depth before healing an ally to regain four energy, at most once every eight seconds.','换线后治疗成功回 4 能量，每 8 秒一次。'],
   ['Watch nearby allies for four seconds. When a nonlethal hit puts an ally below 30%, aim and press I again within 1.5 seconds. Your return heals only if it actually reaches them. In solo, leave your hit mark, return to it, and confirm I before the window closes.','四秒内观察附近队友：队友因非致死伤害跌破 30% 血量后，1.5 秒内瞄准并再次按 I，回球命中队友才治疗。单人时发生相同阈值后须离开受击点，再返回并确认 I。']]});
})();
