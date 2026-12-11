'use strict';
const NW_LAO=(()=>{
 const active=globalThis.SMOG_PRIVATE_ROSTER_PORTS.includes(location.port)&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).get('newKits')==='private-eighteen-release';
 const id='laojun',keys=['nwLaoQ','nwLaoE','nwLaoR','nwLaoF'];
 const names=['Solar Pill','Lunar Pill','Taiji Fire Shift','Open the Kiln','Violet-Gold Furnace'];
 const description=['Send a solar draft through enemies, heal nearby teammates for five HP, and record a solar dose.',
  'Let lunar steam burst nearby, give nearby teammates seven HP shield, and record a lunar dose.',
  'Flip the latest dose. Cleanse a rooted teammate or, if no nearby teammate is rooted, shield one for five HP.',
  'Open the kiln along a lane. Solar heals teammates six HP, lunar shields six, and mixed gives three of each.',
  'The last two doses select a live furnace: solar heals allies over time, lunar shields and can move once (both work on you when alone), and mixed lets each friendly player deliberately enter to pick up one small damage-boosting pill and a little healing.'];
 const memory=new WeakMap(),buffs=new WeakMap(),round=()=>G.pvp?.round;
 const own=p=>active&&p?.cls===id;
 const fresh=r=>r?.G===G&&r.round===round();
 const alive=p=>p&&live(p)&&!p.netGone&&!p.elim&&!p.out;
 const m=p=>{let s=memory.get(p);if(!fresh(s)){s={G,round:round(),doses:[],help:0,gas:0};memory.set(p,s);}return s;};
 const axis=p=>(p.inp?.held?.down?1:0)-(p.inp?.held?.up?1:0);
 const pos=p=>({x:p.x,y:p.y,z:p.z||0,face:p.face===-1?-1:1});
 const at=(p,dx,dy=0)=>({x:clamp(p.x+p.face*dx,28,W-28),y:clamp(p.y+dy,GT,GB)});
 const oval=(p,o,w,h)=>((p.x-o.x)/w)**2+((p.y-o.y)/h)**2<=1+1e-8;
 function line(q,a,b){const x=q.x-a.x,y=(q.y-a.y)*1.55,dx=b.x-a.x,dy=(b.y-a.y)*1.55,t=clamp((x*dx+y*dy)/Math.max(1,dx*dx+dy*dy),0,1);return Math.hypot(x-dx*t,y-dy*t);}
 const foes=p=>G.pvp?G.players.filter(q=>alive(q)&&!sameSide(p,q)):G.enemies.filter(alive);
 const team=(p,self=false)=>allies(p).filter(q=>alive(q)&&(self||q!==p));
 const flags={solar:1,lunar:2,shift:3,beam:4,solarKiln:5,lunarKiln:6,mixedKiln:7,contact:8,recipe:9,bonus:10};
 const FX={},poses={};
 function fx(p,k,o,q,life,aux={}){
   const cue={solar:'q',lunar:'e',shift:'r',beam:'f',solarKiln:'i',lunarKiln:'i',mixedKiln:'i'}[k];
   if(cue)sfx('laojun-skill-'+cue);
   return hkFx({kind:['contact','recipe','bonus'].includes(k)?'nw-lao-front':'nw-lao-furnace',by:p,r:flags[k],x:o.x,y:o.y,z:o.z||0,a:q?.x||0,b:q?.y||0,life,pvpRound:round(),...aux});
 }
 const hit=(p,e,power,aux={})=>{
   const raw=G.pvp?power/(PVP_DMG*pvpOutput(p)*(p.dmgK||1)):power;
   const before=e.hp+(e.barrier||0)+(e.shield||0)+(e.tileHp||0);
   hkHit(p,e,{id:p.cast,dmg:raw,kb:0,stun:8,hs:2,...aux});
   const landed=e.hp+(e.barrier||0)+(e.shield||0)+(e.tileHp||0)<before;
   if(landed)fx(p,'contact',pos(e),null,15);
   return landed;
 };
 const solo=p=>team(p).length===0;
 const kilnFriends=(p,o)=>friendsIn(p,o,59,38,solo(p));
 const heal=(q,h)=>restoreHp(q,h/HEAL_BOOST);
 function shield(q,v){const before=q.barrier||0;supportBarrier(q,v);return (q.barrier||0)>before;}
 function friendsIn(p,o,rx,ry,self=false){return team(p,self).filter(q=>q.z<42&&oval(q,o,rx,ry));}
 const type=s=>s.doses.length? (s.doses.length===2&&s.doses[0]!==s.doses[1]?3:s.doses.at(-1)):0;
 function add(s,dose){s.doses=[...s.doses.slice(-1),dose];}
 function ensureRecipe(p,s){
   if(s.note&&!s.note.dead)return;
   s.note=fx(p,'recipe',pos(p),null,840,{px:0,py:0,tick(o){
     if(!alive(p)||!s.doses.length){o.dead=true;return;}
     o.t=1;o.x=p.x;o.y=p.y;o.z=p.z||0;o.px=s.doses[0]||0;o.py=s.doses[1]||0;o.a=(s.help===3||s.gas>0)?1:0;
   }});
 }
 function consume(s){
   if(s.help===3){s.help=0;return true;}
   if(s.gas>0){s.gas=0;return true;}
   return false;
 }
 function fireBonus(p,s,friends){
   const healable=friends.filter(q=>q.hp<q.maxHp-1e-5);
   if(healable.length&&(s.help===3||s.gas>0)){
     consume(s);for(const q of healable)if(heal(q,2)>0)fx(p,'bonus',pos(q),null,17);
   }
 }
 function purified(p){if(own(p)&&!G.pvp&&alive(p))m(p).gas=1;}
 function boost(p,a,blocked){
   const b=buffs.get(p);
   return active&&fresh(b)&&b.until>G.frame&&!a?.sig&&!a?.reflected&&!blocked&&b.available?1.10:1;
 }
 function boosted(p,a,d,blocked){
   if(d<=0||boost(p,a,blocked)===1)return;
   const b=buffs.get(p);b.available=false;b.o.dead=true;
 }
 const skip=s=>own(s?.p)&&s.slot==='beam';
 const readyF=p=>!own(p)||m(p).doses.length>0;
 function input(p){
   if(!own(p))return;
   if(!alive(p)){
      const r=memory.get(p);
      if(fresh(r)){if(r.note)r.note.dead=true;if(r.kiln)r.kiln.o.dead=true;memory.delete(p);}
      return;
   }
   if(p.buf.ult<=0||!ultCmdState(p))return;
   p.buf.ult=0;
   const s=m(p),k=s.kiln;
   if(k&&!k.o.dead&&k.o.t<k.o.life&&k.kind===2&&!k.moved){
      if(pinned(p))return;
      const q=at(pos(p),120,axis(p)*44);
      if(oval(q,k.o,28,20))return;
      k.o.x=q.x;k.o.y=q.y;k.moved=true;
      return;
   }
   const cost=ultCost(1,p);
   if(p.ultCool>0||p.meter<cost||G.run&&!RUN?.ult)return;
   if(s.doses.length<2){popText(p.x,p.y-p.z-112,'NEED TWO DOSES','#ffe1a8',13,26);return;}
   p.meter-=cost;p.ultCool=G.training?.noCooldown?0:360;
   if(G.pvp)pst(p).casts[SLOTS.length]++;
   if(k)k.o.dead=true;
   const kind=type(s),o=at(pos(p),92,axis(p)*31),missed=new WeakSet(team(p,true).filter(q=>!oval(q,o,58,39)));
   const k0={kind,placed:G.frame,moved:false,pills:new WeakSet(),missed,shielded:new WeakSet(),bonus:s.help===3||s.gas>0};
   s.doses=[];if(s.note){s.note.dead=true;s.note=null;}
   if(k0.bonus)consume(s);
   const key=kind===1?'solarKiln':kind===2?'lunarKiln':'mixedKiln';
   k0.o=fx(p,key,o,null,212,{px:59,py:38,tick(f){
      if(!alive(p)||s.kiln!==k0){f.dead=true;return;}
      if(f.t<15)return;
      const z={x:f.x,y:f.y};
      if(kind===1){
        if([22,75,128,181].includes(f.t))for(const q of kilnFriends(p,z))heal(q,2.4);
      }else if(kind===2){
        for(const q of kilnFriends(p,z))if(!k0.shielded.has(q)&&shield(q,8))k0.shielded.add(q);
      }else{
        for(const q of team(p,true)){
          if(!oval(q,z,59,38)||q.z>38){k0.missed.add(q);continue;}
          if(!k0.missed.has(q)||k0.pills.has(q))continue;
          k0.pills.add(q);heal(q,3);
          const old=buffs.get(q);if(old?.o&&!old.o.dead)old.o.dead=true;
          const b={G,round:round(),until:G.frame+300,available:true};
          b.o=fx(p,'bonus',pos(q),null,300,{tg:q,tick(f){if(!alive(q)||!b.available){f.dead=true;return;}f.x=q.x;f.y=q.y;f.z=q.z||0;}});
          buffs.set(q,b);
        }
      }
      if(k0.bonus){
        const q=kilnFriends(p,z).filter(q=>q.hp<q.maxHp-1e-5);
        if(q.length){k0.bonus=false;for(const a of q)if(heal(a,2)>0)fx(p,'bonus',pos(a),null,17);}
      }
   }});
   s.kiln=k0;
 }
 function install(){
   HK[keys[0]]={at:5,dur:20,fn(p){
     const s=m(p),o=pos(p),q=at(o,126,axis(p)*31);add(s,1);ensureRecipe(p,s);
     fx(p,'solar',o,q,26,{px:31,py:15,tick(f){
       if(f.t!==9)return;
       for(const e of foes(p))if(e.z<67&&line(e,o,q)<=31&&hit(p,e,6.5)&&solo(p))s.help|=1;
       for(const a of friendsIn(p,o,138,74))if(heal(a,5)>0){s.help|=1;fx(p,'bonus',pos(a),null,15);}
     }});
   }};
   HK[keys[1]]={at:5,dur:22,fn(p){
     const s=m(p),o=pos(p),q=at(o,42,axis(p)*23);add(s,2);ensureRecipe(p,s);
     fx(p,'lunar',o,q,24,{px:62,py:38,tick(f){
       if(f.t!==7)return;
       for(const e of foes(p))if(e.z<64&&oval(e,q,62,38)&&hit(p,e,5.2)&&solo(p))s.help|=2;
       for(const a of friendsIn(p,o,136,71))if(shield(a,7))s.help|=2;
     }});
   }};
   HK[keys[2]]={at:5,dur:20,fn(p){
     const s=m(p),o=pos(p);
     if(s.doses.length)s.doses[s.doses.length-1]=3-s.doses.at(-1);
     const opts=friendsIn(p,o,145,81),rooted=opts.find(q=>q.pinUntil>G.frame||q.rooted>0),q=rooted||opts.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
     if(rooted){q.pinUntil=0;q.rooted=0;}else if(q)shield(q,5);
     fx(p,'shift',o,q&&pos(q),24,{px:type(s),py:1});
     for(const e of foes(p))if(e.z<58&&oval(e,o,63,42))hit(p,e,2.6);
   }};
   HK[keys[3]]={at:4,dur:26,fn(p){
     const s=m(p),o=pos(p),q=at(o,181,axis(p)*43),kind=type(s),seen=new WeakSet();let bonus=false;
     if(!kind)return;
     fx(p,'beam',o,q,35,{px:kind,py:32,tick(f){
       if(f.t===14)for(const e of foes(p))if(e.z<68&&line(e,o,q)<=32)hit(p,e,11.7,{stun:15,kb:6});
       if(f.t<11||f.t>28)return;
       const friends=team(p,solo(p)).filter(q0=>q0.z<46&&line(q0,o,q)<=32);
       for(const a of friends){
         if(seen.has(a))continue;
         seen.add(a);
         if(kind&1)heal(a,kind===3?3:6);
         if(kind&2)shield(a,kind===3?3:6);
       }
       if(!bonus&&friends.some(q=>q.hp<q.maxHp)&&(s.help===3||s.gas>0)){bonus=true;fireBonus(p,s,friends);}
     }});
   }};
   hkHero(id,{ult:names[4],ud:description[4],sig:{unit:100,name:'Refine the Smog',desc:'Healing and shielding allies, or landing both dose attacks when alone, grants an extra small heal to a later furnace. Native PvE smog collection can add heat.',authoredCastPulse:()=>true},
      sk:keys.map((k,i)=>[k,names[i],[420,540,660,840][i]/CD_K,i===3?50:0,description[i],'SUPPORT',['Authored furnace ability.','Furnace ability.','Furnace ability.']])});

   CINE_PROFILE[id]={beam:.62};
   CINE_ART[id]=CINE_F_LOCAL[id]=(p,cue)=>{
      const f=clamp(Math.min(cue.progress*7,7*(1-cue.progress)),0,1),dir=p.face===-1?-1:1,y=p.y-p.z;
      const ingredients=G.hk?.find(q=>q.kind==='nw-lao-front'&&q.by?.uid===p.uid&&q.r===flags.recipe);
      const k=ingredients?.py&&ingredients?.px!==ingredients?.py?'mixed':ingredients?.px===2?'lunar':'solar';
      draw('furnace',p.x+dir*56,y-35,76,93,.06*dir,.93*f,dir);
      draw(k,p.x+dir*(66+cue.progress*32),y-73-cue.progress*29,74,55,.15*dir,.87*f,dir);
   };
 }
 const crop={}, optical={"ready":[0.533,1],"q":[0.557,1.01],"e":[0.518,0.98],"r":[0.49,0.89],"f":[0.477,1.01],"i":[0.514,1.04]};
 function load(){
   for(const k of ['furnace','solar','lunar','mixed','breath','impact','plaque']){const im=new Image();im.decoding='async';im.src='fx/nw-lao-'+k+'.webp';FX[k]=im;}
   for(const k of ['q','e','r','f','i','ready']){const im=new Image();im.decoding='async';im.src=k==='ready'?'spr/laojun_w.webp':'spr/laojun_'+k+'.webp';poses[k]=im;}
 }
 function draw(k,x,y,w,h,ang=0,alpha=1,dir=1){
   const im=FX[k];if(!im?.naturalWidth)return false;
   const [sx,sy,sw,sh]=crop[k]||[0,0,im.naturalWidth,im.naturalHeight],r=Math.min(w/sw,h/sh),dw=sw*r,dh=sh*r;
   ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(dir||1,1);ctx.globalAlpha*=alpha;
   ctx.drawImage(im,sx,sy,sw,sh,-dw/2,-dh/2,dw,dh);ctx.restore();return true;
 }
 const sty=n=>n===1?'solar':n===2?'lunar':'mixed';
 function world(o){
   const f=clamp(o.t/o.life,0,1),fade=Math.min(1,5*(1-f)),r=o.r,dir=o.by?.face===-1?-1:1;
   if(r===flags.solar){
      const t=clamp(o.t/11,0,1),x=lerp(o.x,o.a,t),y=lerp(o.y,o.b,t)-lerp(73,32,t)-24*Math.sin(Math.PI*t);
      draw('solar',x,y,98,48,.25*t,.92*fade,dir);
   }else if(r===flags.lunar){
      vfxRangeOval(o.a,o.b,62,38,'#d1d7f4',.37*fade);
      const t=clamp(o.t/8,0,1),x=lerp(o.x,o.a,t);
      draw('lunar',x,o.b-32-14*t,96,67,-.15*dir,.85*fade,dir);
   }else if(r===flags.shift){
      const x=o.a||o.x,y=o.b||o.y,t=clamp(o.t/13,0,1);
      draw('mixed',lerp(o.x,x,t),lerp(o.y,y,t)-49-20*Math.sin(t*Math.PI),75,71,t*Math.PI*.7,.90*fade,dir);
   }else if(r===flags.beam){
      const x=(o.x+o.a)*.5,y=(o.y+o.b)*.5,dist=Math.hypot(o.a-o.x,o.b-o.y),angle=Math.atan2(o.b-o.y,o.a-o.x);
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);vfxRangeOval(0,0,dist*.5+14,20,'#efcc90',.41*fade);ctx.restore();
      const t=clamp(o.t/16,0,1);
      draw('furnace',o.x+dir*29,o.y-33,79,90,.04*dir,.87*fade,dir);
      draw('breath',lerp(o.x,o.a,t),lerp(o.y,o.b,t)-37,120,66,angle,.79*fade);
      draw(sty(o.px),lerp(o.x,o.a,t),lerp(o.y,o.b,t)-53,83,57,angle,.91*fade);
   }else if(r>=flags.solarKiln&&r<=flags.mixedKiln){
      const type=r-4,t=clamp(o.t/15,0,1),pulse=(o.t%52)/52,phase=o.t/14;
      vfxRangeOval(o.x,o.y,59,38,'#e9ca84',.40*fade);
      draw('furnace',o.x,o.y-43-4*(1-t),112*t,108*t,.025*Math.sin(phase),.98*fade,dir);
      if(type===1){
         draw('solar',o.x+Math.sin(phase)*28,o.y-80-pulse*38,77,56,pulse*.5,fade*(1-pulse*.74));
         draw('breath',o.x-21,o.y-68-pulse*20,92,53,-.33,.51*fade*(1-pulse*.53));
      }else if(type===2){
         draw('lunar',o.x+36*(1-pulse),o.y-66-pulse*30,74,61,-pulse*.8,.83*fade);
         draw('lunar',o.x-33*(1-pulse),o.y-66-pulse*22,74,61,pulse*.8,.53*fade,-1);
      }else{
         draw('mixed',o.x+18*Math.sin(phase),o.y-81-14*Math.sin(phase),68,64,phase*.18,.92*fade);
         draw('solar',o.x+44*Math.cos(phase),o.y-42+8*Math.sin(phase),41,33,phase*.25,.72*fade);
         draw('lunar',o.x-44*Math.cos(phase),o.y-42-8*Math.sin(phase),41,33,-phase*.25,.72*fade);
      }
   }else if(r===flags.contact)draw('impact',o.x,o.y-o.z-42,81,69,.13,.86*fade,dir);
   else if(r===flags.recipe){
      const y=Math.max(105,o.y-o.z-181),start=o.x-(o.py?19:0);
      if(o.px)draw(sty(o.px),start,y,36,30,0,.83);
      if(o.py)draw(sty(o.py),o.x+19,y,36,30,0,.83);
      if(o.a)draw('mixed',o.x+44,y+4,23,19,0,.71);
   }else if(r===flags.bonus){
      const small=o.life>30;
      draw('mixed',o.x+(small?34:0),o.y-o.z-(small?92:47),small?33:68,small?30:58,.16,fade*(small?.71:.9));
   }
 }
 function body(p,cue){
   if(!own(p))return false;
   const c=cue?.uid===p.uid?cue:null;
   let k=c?.slot==='beam'?'f':p.state==='cast'?{nwLaoQ:'q',nwLaoE:'e',nwLaoR:'r',nwLaoF:'f'}[p.cast]:null;
   let opening;
   if(!k&&['idle','walk'].includes(p.state)){
      opening=G.hk?.find(o=>p.uid!=null&&o.kind==='nw-lao-furnace'&&o.by?.uid===p.uid&&o.r>=5&&o.r<=7&&o.t<16);
      if(opening)k='i';
   }
   const im=poses[k];if(!im?.naturalWidth)return false;
   const duration={q:20,e:22,r:20,f:26,i:16}[k],t=clamp(c?.slot==='beam'?c.progress:(opening?.t||p.t)/duration,0,1);
   const blend=clamp(Math.min(t*7,(1-t)*6),0,1);
   function paint(name,alpha,angle){
      const row=poses[name];if(!row?.naturalWidth||alpha<=0)return;
      const [ax,v]=optical[name]||[.5,1],h=SPR_H*v,w=h*row.naturalWidth/row.naturalHeight;
      ctx.save();ctx.rotate(angle);ctx.globalAlpha*=alpha;
      ctx.drawImage(row,-w*ax,-h*.988,w,h);ctx.restore();
   }
   if(blend<1)paint('ready',1-blend,-.035*Math.sin(Math.PI*t));
   paint(k,blend,(k==='r'?.10:k==='f'?.038:.046)*Math.sin(Math.PI*t));
   return true;
 }
 function title(p,cue){
   if(!own(p)||cue?.slot!=='beam'||!FX.plaque?.naturalWidth)return false;
   const f=clamp(Math.min(cue.progress*8,(1-cue.progress)*10),0,1),x=(G.training?252:240)-(1-f)*26,y=G.training?160:150;
   if(f>0){
     draw('plaque',x,y,290,85,0,f);
     ctx.save();ctx.globalAlpha=f;ctx.font='800 22px system-ui';ctx.fillStyle='#fff1ba';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(L(names[3]),x,y,214);ctx.restore();
   }
   return true;
 }
 if(active){
   load();
   const zh=['阳丹','阴丹','太极换火','开炉验丹','紫金炉开'];
   const zd=["丹气掠过敌人，为附近队友回复 5 点生命，记一份阳。","近处炉气伤害敌人，为附近队友提供 7 点护盾，记一份阴。","切换最后一份丹方；解除附近一名队友的禁锢，否则补 5 点护盾。","阳配方给路上的队友回 6，阴配方给 6 护盾，混合各给 3。","读取最近两份丹方：双阳持续治疗队友，双阴护盾炉可移位一次，混合炉每位友方主动领取一次增伤丹并回复少量生命。；没有队友时，阳炉治疗自己，阴炉也可以给自己加护盾。"];
   (globalThis.SMOG_DEBUT||=[]).push({roster:[{id,name:'Taishang Laojun',zh:'太上老君',roleIndex:0,arch:'healer',hp:106,dmg:1,armor:1,col:'#cfaa72',title:'Keeper of the Furnace',field:'Mythic Alchemist',el:'nature',bio:'An arena alchemist who chooses one of three furnaces by brewing different doses for teammates.',look:{body:'#80746e',trim:'#d6b58a',legs:'#55475d',hair:'#ded4c8',skin:'#c69778'}}],install,zhPairs:[['Taishang Laojun','太上老君'],['NEED TWO DOSES','先配两份丹'],['Refine the Smog','烟化丹气'],["Healing and shielding allies, or landing both dose attacks when alone, grants an extra small heal to a later furnace. Native PvE smog collection can add heat.",'为队友治疗并加护盾，或独自战斗时用两种丹攻击命中，都能为下一炉增加少量治疗；PvE 收集污染也能充能。'],...names.map((n,i)=>[n,zh[i]]),...description.map((n,i)=>[n,zd[i]])]});
 }
 return {active,own,registerFx:()=>{hkKind('nw-lao-furnace',world,false);hkKind('nw-lao-front',world,true);},readyF,skip,input,purified,boost,boosted,body,title};
})();
