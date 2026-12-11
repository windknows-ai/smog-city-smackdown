'use strict';
const NW_GIL=(()=>{
 const active=globalThis.SMOG_PRIVATE_ROSTER_PORTS.includes(location.port)&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).get('newKits')==='private-eighteen-release';
 const id='gilgamesh',keys=['nwGilQ','nwGilE','nwGilR','nwGilF'];
 const names=['Open the Treasury','Flank Spear','Golden Armor','Early Recall','Return to the Treasury'];
 const descriptions=['Launch a sword down a straight lane. The sword remains where it lands.',
 'Throw a spear into the chosen side lane. Its angle creates a different recall path.',
 'Send out a close armor shock and gain an 8 HP shield.',
 'Recall the farthest landed weapon. Enemies still on the return path can be struck.',
 'Recall all weapons to your current position. Each crossed lane hits the target once; intersecting lanes deliver the strongest blow. An empty field summons a weaker temporary sword.'];
 const state=new WeakMap(),art={},poses={},round=()=>G.pvp?.round;
 const own=p=>active&&p?.cls===id;
 const ok=p=>p&&live(p)&&!p.netGone&&!p.out&&!p.elim;
 const m=p=>{let s=state.get(p);if(s?.G!==G||s.round!==round()){s={G,round:round(),arms:{}};state.set(p,s);}return s;};
 const pos=p=>({x:p.x,y:p.y,z:p.z||0,face:p.face===-1?-1:1});
 const at=(p,dx,dy=0)=>({x:clamp(p.x+dx*p.face,28,W-28),y:clamp(p.y+dy,GT,GB)});
 const axis=p=>(p.inp?.held?.down?1:0)-(p.inp?.held?.up?1:0);
 const oval=(p,o,w,h)=>((p.x-o.x)/w)**2+((p.y-o.y)/h)**2<=1+1e-8;
 function nearest(q,a,b){
   const x=q.x-a.x,y=(q.y-a.y)*1.58,dx=b.x-a.x,dy=(b.y-a.y)*1.58;
   const t=clamp((x*dx+y*dy)/Math.max(1,dx*dx+dy*dy),0,1);
   return {t,d:Math.hypot(x-dx*t,y-dy*t)};
 }
 const foes=p=>G.pvp?G.players.filter(e=>ok(e)&&!sameSide(p,e)):G.enemies.filter(ok);
 const pool=p=>Object.values(m(p).arms).filter(a=>!a.dead&&a.t<a.life);
 const canF=p=>!own(p)||pool(p).length>0;
 const skip=s=>own(s?.p)&&['beam','ult'].includes(s.slot);
 const flags={sword:1,spear:2,swordHeld:3,spearHeld:4,ward:5,recallSword:6,recallSpear:7,ultSword:8,ultSpear:9,contact:10};
 function effect(p,mode,o,q,life,more={}){
   return hkFx({kind:'nw-gil-treasury',by:p,r:flags[mode],x:o.x,y:o.y,z:o.z||0,a:q?.x||0,b:q?.y||0,life,pvpRound:round(),...more});
 }
 function tryHit(p,q,hp,opt={}){
   const before=q.hp+(q.barrier||0)+(q.shield||0)+(q.tileHp||0);
   const val=G.pvp?hp/(PVP_DMG*pvpOutput(p)*(p.dmgK||1)):hp;
   hkHit(p,q,{id:opt.ult?'nwGilI':p.cast,dmg:val,kb:0,hs:2,stun:9,...opt});
   if(q.hp+(q.barrier||0)+(q.shield||0)+(q.tileHp||0)>=before)return false;
   effect(p,'contact',pos(q),null,15);
   return true;
 }
 function reward(p){const s=m(p);if(!(s.reward>G.frame)){s.reward=G.frame+480;gainMeter(p,5,true);}}
 function send(p,kind,power,dur,origin,target){
   const hit=new Set();
   effect(p,kind,origin,target,dur+1,{px:27,py:dur,tick(f){
      if(!ok(p)){f.dead=true;return;}
      const t=clamp(f.t/dur,0,1);
      for(const q of foes(p)){
        if(hit.has(q)||q.z>65)continue;
        const c=nearest(q,origin,target);
        if(c.d<=27&&Math.abs(c.t-t)<=.15){if(tryHit(p,q,power))hit.add(q);}
      }
      if(f.t===dur){
        const s=m(p),old=s.arms[kind];if(old)old.dead=true;
        const k=kind==='sword'?'swordHeld':'spearHeld';
        s.arms[kind]=effect(p,k,target,null,400,{tick(o){if(!ok(p))o.dead=true;}});
      }
   }});
 }
 function weapon(a){return a.r===flags.swordHeld?'sword':'spear';}
 function consume(p,arms){
   const r=m(p);
   for(const a of arms){const kind=weapon(a);if(r.arms[kind]===a)delete r.arms[kind];a.dead=true;}
 }
 function acceptF(p,k){if(own(p)&&k==='beam')m(p).fReady={cast:p.castF,arms:pool(p)};}
 function choose(p){
   const arms=pool(p),to=pos(p),sources=arms.map(a=>({a,kind:weapon(a),x:a.x,y:a.y}));
   if(!arms.length){const q=at(to,148,axis(p)*42);sources.push({...q,kind:'sword',a:null});}
   const width=arms.length>1?35:29;
   const count=e=>e.z<73?sources.filter(a=>nearest(e,a,to).d<=width).length:0;
   return {arms,to,sources,width,count,power:e=>arms.length?(count(e)>=2?35:29):21,within:e=>count(e)>0};
 }
 function lock(p){if(!own(p)||!G.pvp)return;const l=choose(p);l.frame=G.frame;l.targets=foes(p).filter(e=>l.within(e)&&pvpHittable(e,true)).map(e=>({e,uid:e.uid,at:pos(e),hp:l.power(e)}));m(p).shot=l;}
 function begin(p){
   if(!own(p))return;
   const s=m(p);if(!G.pvp)s.shot=choose(p);else if(s.shot?.frame!==G.frame-1&&s.shot?.frame!==G.frame)lock(p);
   const l=s.shot;l.started=true;consume(p,l.arms);
 }
 function freeze(q){
   if(!active||!G.pvp||!ok(q))return false;
   for(const p of G.players){
     if(!own(p)||!ok(p))continue;
     const l=m(p).shot;if(!l||l.done||(!l.started?l.frame+1!==G.frame:p.state!=='ult'||p.t>=22))continue;
     const t=l.targets?.find(v=>v.e===q&&v.uid===q.uid);
     if(t){Object.assign(q,{x:t.at.x,y:t.at.y,z:t.at.z,vx:0,vy:0,vz:0});return true;}
   }
   return false;
 }
 function install(){
   HK[keys[0]]={at:4,dur:22,fn(p){const o=pos(p);send(p,'sword',8,19,o,at(o,177,axis(p)*22));}};
   HK[keys[1]]={at:6,dur:25,fn(p){const o=pos(p);send(p,'spear',10,24,o,at(o,142,(axis(p)||1)*70));}};
   HK[keys[2]]={at:5,dur:22,fn(p){
     supportBarrier(p,8);const o=pos(p);effect(p,'ward',o,null,22);
     for(const q of foes(p))if(q.z<59&&oval(q,o,53,34))tryHit(p,q,4,{kb:5,stun:11});
   }};
   HK[keys[3]]={at:5,dur:23,fn(p){
     const o=pos(p),s=m(p),liveArms=pool(p),pending=s.fReady;
     delete s.fReady;
     // Honor an already paid recall when its planted weapon expires during its five-frame release.
     // A replacement weapon keeps its existing precedence; an expired unreserved weapon is not valid.
     const arms=[...new Set([...liveArms,...(pending?.cast===p.castF?pending.arms.filter(a=>s.arms[weapon(a)]===a):[])])];
     const a=arms.sort((u,v)=>Math.hypot(v.x-o.x,v.y-o.y)-Math.hypot(u.x-o.x,u.y-o.y))[0];
     if(!a)return;
     const both=liveArms.some(v=>v!==a),kind=weapon(a),from={x:a.x,y:a.y},hit=new Set();
     effect(p,kind==='sword'?'recallSword':'recallSpear',from,o,35,{px:29,py:22,tick(f){
       if(!ok(p)){f.dead=true;return;}
       if(f.t>22)return;const t=f.t/22;
       for(const e of foes(p)){
          if(hit.has(e)||e.z>67)continue;
          const c=nearest(e,from,o);
          if(c.d<=29&&Math.abs(c.t-t)<=.14&&tryHit(p,e,18,{kb:5,stun:16})){hit.add(e);if(both)reward(p);}
       }
     }});
     consume(p,[a]);
   }};
   HULT[id]={tick(p){
     const l=m(p).shot;if(!l?.started)return;
     if(p.t===1)sfx('gil-i-gate');
     if(p.t===1)for(const a of l.sources)effect(p,a.kind==='sword'?'ultSword':'ultSpear',a,l.to,35,{px:l.width,py:22});
     if(p.t!==22||l.done)return;l.done=true;
     const targets=G.pvp?(l.targets||[]).filter(q=>ok(q.e)&&q.e.uid===q.uid&&G.players.includes(q.e)&&pvpHittable(q.e,true)):foes(p).filter(l.within).map(e=>({e,hp:l.power(e)}));
     for(const {e:q,hp} of targets)if(tryHit(p,q,hp,{ult:true,kb:9,stun:20,knockdown:true})&&l.arms.length>1)reward(p);
   }};
   hkHero(id,{ult:names[4],ud:descriptions[4],sig:{unit:100,ownsShieldPaint:()=>!!art.armor?.naturalWidth,paintWardFallback:p=>icon('armor',p.x-(p.face||1)*39,p.y-p.z-61,42,89,.06,.58,p.face),name:'King of Weapons',desc:'Recall a hit with two different weapons present to restore five energy, once every eight seconds.',authoredCastPulse:()=>true},
       sk:keys.map((k,i)=>[k,names[i],[390,510,600,840][i]/CD_K,i===3?50:0,descriptions[i],i===2?'DEFENSE':'DAMAGE',['Authored treasury weapon.','Treasury weapon.','Treasury weapon.']])});
   Object.assign(HERO_SFX,{
     sk_nwGilQ:()=>{tone('triangle',600,410,.13,.14);noise(.155,.21,1900,1.26,'bandpass',.019,.098,2450);},
     sk_nwGilE:()=>{tone('triangle',330,630,.15,.15);noise(.18,.20,1110,1.4,'bandpass',.007,.085,1760);},
     sk_nwGilR:()=>{tone('sine',229,121,.20,.22);tone('triangle',546,418,.135,.087,.024,.13);},
     sk_nwGilF:()=>{tone('triangle',515,330,.21,.17);noise(.14,.21,1430,1.19,'bandpass',.05,.095,2010);},
     'gil-i-gate':()=>{pad([104,147,206,312],.42,.105,'triangle',0,.22);arp([392,523,659],.058,.16,.15,'triangle',.062,.19);},
     'gil-basic-flick':()=>{noise(.09,.19,2410,1.17,'bandpass',0,.063,1090);tone('triangle',249,159,.10,.115,.018,.057);},
     'gil-basic-sweep':()=>{noise(.18,.25,1050,1.05,'bandpass',0,.083,419);tone('sine',226,97,.16,.131,.024,.075);},
     'gil-basic-hit':()=>{tone('triangle',412,257,.107,.15);noise(.1,.21,1330,1.15,'bandpass',.003,.066,440);},
     'gil-basic-heavy':()=>{tone('sine',166,58,.21,.25);noise(.15,.22,1398,1.13,'bandpass',.01,.089,347);},
     'gil-basic-guard':()=>{tone('triangle',833,596,.122,.13);tone('triangle',1221,727,.114,.09,.023);},
     'gil-basic-shield':()=>{tone('sine',422,206,.15,.14);noise(.13,.15,1120,1.14,'bandpass',.013,.05,577);},
   });
   CINE_PROFILE[id]={beam:.63,ult:1.27};
   CINE_F_LOCAL[id]=CINE_ART[id]=(p,c)=>{
     const f=clamp(Math.min(c.progress*7,7*(1-c.progress)),0,1),ult=c.slot==='ult',dir=p.face===-1?-1:1;
     const y=p.y-p.z-48;
     if(ult){
       icon('gate',p.x-dir*88,y+3,126,128,-dir*.12,.90*f,dir);
       for(const o of G.hk||[])if(o.by?.uid===p.uid&&[3,4].includes(o.r))icon(weapon(o),o.x,o.y-24,76,32,-1.15,.83*f);
     }else icon('recall',p.x+dir*14,y+17,91,65,-dir*.19,.86*f,dir);
   };
 }
 const shape={q:[.562,.95],e:[.557,1],r:[.501,.86],f:[.516,.94],i:[.555,1.03]};
 function load(){
   for(const k of ['sword','spear','gate','armor','recall','impact','plaque']){const im=new Image();im.decoding='async';im.src='fx/nw-gil-'+k+'.webp';art[k]=im;}
   for(const k of ['q','e','r','f','i']){const im=new Image();im.decoding='async';im.src='spr/gilgamesh_'+k+'.webp';poses[k]=im;}
 }
 const basicArt={},weights={'light-wind':[.64,.987],'light-hit':[.55,.992],'heavy-wind':[.756,1],'heavy-hit':[.474,1]};
 function prewarmBasics(){
   if(!active)return;
   for(const k of Object.keys(weights))if(!basicArt[k]){const im=basicArt[k]=new Image(),name={'heavy-wind':'gilgamesh_k1','heavy-hit':'gilgamesh_h'}[k]||'gilgamesh-'+k;
     im.src='spr/'+name+'.webp';
   }
 }
 function basicFrame(p,ghost=false){
   if(ghost||!own(p)||p.state!=='atk'||p.atk?.air||!['L1','L2','L3','L4','H','HC'].includes(p.atk?.id)||p.t>p.atk.a1+4)return null;
   prewarmBasics();
   const k=(p.atk.id[0]==='H'?'heavy-':'light-')+(p.t>=p.atk.a0?'hit':'wind'),im=basicArt[k];
   return im?.naturalWidth?{im,pivot:weights[k][0],height:weights[k][1]}:null;
 }
 const crop={};
 function icon(k,x,y,w,h,angle=0,alpha=1,face=1){
   const im=art[k];if(!im?.naturalWidth)return false;
   const [sx,sy,sw,sh]=crop[k]||[0,0,im.naturalWidth,im.naturalHeight],d=Math.min(w/sw,h/sh),dw=sw*d,dh=sh*d;
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(face,1);ctx.globalAlpha*=alpha;
   ctx.drawImage(im,sx,sy,sw,sh,-dw/2,-dh/2,dw,dh);ctx.restore();return true;
 }
 function body(p,cue){
   if(!own(p))return false;
   const c=cue?.uid===p.uid?cue:null;
   const key=c?.slot==='ult'?'i':c?.slot==='beam'?'f':p.state==='ult'?'i':p.state==='cast'?{nwGilQ:'q',nwGilE:'e',nwGilR:'r',nwGilF:'f'}[p.cast]:null;
   const im=poses[key];if(!im?.naturalWidth)return false;
   const [px,scale]=shape[key]||[.5,1],h=SPR_H*scale,w=h*im.naturalWidth/im.naturalHeight;
   ctx.drawImage(im,-w*px,-h*.990625,w,h);return true;
 }
 function immune(p){return own(p)&&p.state==='ult'&&icon('recall',p.x,p.y-p.z-14,86,36,0,.38,p.face);}
 function title(p,cue){
   if(!own(p)||!cue||!art.plaque?.naturalWidth)return false;
   const f=clamp(Math.min(cue.progress*8,(1-cue.progress)*10),0,1),x=(G.training?252:240)-(1-f)*26,y=G.training?160:150;
   if(f>0){
     icon('plaque',x,y,cue.slot==='ult'?327:272,86,0,f);
     ctx.save();ctx.globalAlpha=f;ctx.font='800 22px system-ui';ctx.fillStyle='#ffedbd';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(L(names[cue.slot==='ult'?4:3]),x,y,214);ctx.restore();
   }
   return true;
 }
 function intro(c){
   if(!c?.scoped||c.slot!=='ult')return;
   const p=G.players.find(a=>a.uid===c.uid);
   if(!own(p))return;
   const t=c.progress,dir=p.face===-1?-1:1;
   const a=clamp(Math.min(t*10,(.68-t)*5),0,1);
   if(a>0)icon('gate',p.x-dir*(70+t*25),p.y-p.z-44,116+14*t,120,-dir*.08,.72*a,dir);
 }
 function guide(o){
   const r=o.px||([1,2].includes(o.r)?27:29);
   const dx=o.a-o.x,dy=(o.b-o.y)*1.58,L=Math.hypot(dx,dy);
   if(L<1e-6)return;
   ctx.save();ctx.translate(o.x,o.y);ctx.scale(1,1/1.58);ctx.rotate(Math.atan2(dy,dx));ctx.globalAlpha*=.46;
   ctx.beginPath();ctx.roundRect(-r,-r,L+2*r,2*r,r);
   ctx.setLineDash([7,5]);ctx.strokeStyle='#efbc7a';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
 }
 function world(o){
   const f=clamp(o.t/o.life,0,1),fade=Math.min(1,4*(1-f)),r=o.r;
   if([1,2,6,7,8,9].includes(r)){
      const angle=Math.atan2(o.b-o.y,o.a-o.x),ult=r>=8;
      const returning=r>=6,t=clamp(o.t/Math.max(1,o.py),0,1),x=lerp(o.x,o.a,t),y=lerp(o.y,o.b,t)-(returning?lerp(34,77,t):lerp(r===1?86:92,34,t))-7*Math.sin(t*Math.PI);
      const which=r===1||r===6||r===8?'sword':'spear',w=which==='sword'?84:103;
      if(t<1)guide(o);
      if(returning&&t<1)icon('recall',x-22*Math.cos(angle),y-1,ult?102:73,44,angle,.73*fade);
      if(t<1)icon(which,x,y,w,30,angle,.95*fade);
      if(ult&&o.t<(r===8?18:15))icon('gate',o.x+(r===8?22:-13),o.y-46,72,93,r===8?.12:-.12,.76*Math.min(1,o.t/5)*fade);
   }else if(r===3||r===4){
      const key=r===3?'sword':'spear',angle=r===3?1.11:1.22;
      icon(key,o.x,o.y-30,key==='sword'?81:104,36,angle,.95*fade);
   }else if(r===5){
      const p=o.by;if(p)icon('armor',p.x+(p.face||1)*27,p.y-p.z-64,62,86,.08,.81*fade,p.face);
   }else if(r===10)icon('impact',o.x,o.y-o.z-38,82,72,.16,fade);
 }
 if(active){
   load();
   const zh=['王库开门','侧翼投枪','黄金护甲','提前回收','王库归位'];
   const zd=['沿直线射剑，剑停在落点。','投枪到选择的侧翼，形成不同的回收轨迹。','打出近身装甲冲击并获得 8 点护盾。','把最远已落地的兵器召回，穿过的敌人可以受伤。','把兵器收回现在站的位置。每个目标只结算一次；回收线交叉时最强。空场会临时召唤较弱的一把剑。'];
   (globalThis.SMOG_DEBUT||=[]).push({roster:[{id,name:'Gilgamesh',zh:'吉尔伽美什',roleIndex:1,arch:'mage',hp:101,dmg:1,armor:1,col:'#ecb74c',title:'King of the Treasury',field:'Mythic King',el:'steel',bio:'Place royal weapons in unlike lanes and turn their recall geometry into one deliberate strike.',look:{body:'#9f6328',trim:'#edc86d',legs:'#412523',hair:'#bd8333',skin:'#d69e72'}}],install,zhPairs:[['Gilgamesh','吉尔伽美什'],['PLANT A WEAPON FIRST','先放下一把兵器'],['King of Weapons','兵器之王'],['Recall a hit with two different weapons present to restore five energy, once every eight seconds.','场上同时有两种兵器时回收命中可回 5 能量，每 8 秒一次。'],...names.map((n,i)=>[n,zh[i]]),...descriptions.map((n,i)=>[n,zd[i]])]});
 }
 const registerFx=()=>{if(active)hkKind('nw-gil-treasury',world,true);};
 return {active,registerFx,own,canF,acceptF,skip,lock,begin,freeze,body,title,immune,intro,basicFrame,prewarmBasics};
})();
