'use strict';
const NW_THOR=(()=>{
 const active=globalThis.SMOG_PRIVATE_ROSTER_PORTS.includes(location.port)&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).get('newKits')==='private-eighteen-release';
 const id='thor',keys=['nwThorQ','nwThorE','nwThorR','nwThorF'];
 const names=['Mjolnir','Step to the Hammer','Hammer Guard','Storm Return','Thunder-Forged Armor'];
 const desc=['Throw the hammer; it stays at its landing spot. Tap Q again while it is planted to recall it.',
 'Hop toward the planted hammer and take a 6 HP shield when landing. From your hand this is a shorter hop.',
 'Gain a 12 HP shield and strike locally from the planted hammer, or just in front of you if it is held.',
 'Slam ahead with a held hammer. Recall a planted hammer and hit targets along the return lane.',
 'Pay once for a 26 HP thunder shield. Only damage absorbed by this specific shield charges the hammer. Tap I again to spend the stored lightning; timer expiry or full absorption also releases.'];
 const memory=new WeakMap(),pending=new Set(),round=()=>G.pvp?.round;
 const own=p=>active&&p?.cls===id;
 const alive=p=>p&&live(p)&&!p.netGone&&!p.elim&&!p.out;
 const m=p=>{let s=memory.get(p);if(s?.G!==G||s.round!==round()){s={G,round:round()};memory.set(p,s);}return s;};
 const pos=p=>({x:p.x,y:p.y,z:p.z||0,face:p.face===-1?-1:1});
 const axis=p=>(p.inp?.held?.down?1:0)-(p.inp?.held?.up?1:0);
 const shift=(p,d,dy=0)=>({x:clamp(p.x+d*p.face,28,W-28),y:clamp(p.y+dy,GT,GB)});
 const box=(p,o,x,y)=>((p.x-o.x)/x)**2+((p.y-o.y)/y)**2<=1+1e-8;
 const foes=p=>G.pvp?G.players.filter(e=>alive(e)&&!sameSide(p,e)):G.enemies.filter(alive);
 const flags={throw:1,planted:2,return:3,hop:4,guard:5,slam:6,reserve:7,release:8,contact:9};
 const skip=s=>own(s?.p)&&['beam','ult'].includes(s.slot);
 // Different clients share these already-snapshotted FX rows; draw from
 // their owner/state/time instead of reading the host-only hammer WeakMap.
 const art={};
 if(active)for(const [key,path] of Object.entries({away:'spr/thor-away.webp',hammer:'fx/thor-hammer.webp',guard:'fx/thor-thunder-guard.webp',surge:'fx/thor-thunder-release.webp'})){
   const im=new Image();im.decoding='async';im.src=path;art[key]=im;
 }
 const ready=im=>!!im?.naturalWidth;
 const reviewParams=new URLSearchParams(location.search);
 const review=active&&reviewParams.get('new18ArtReview')==='1';
 const authoredDefault=active&&reviewParams.get('new18ArtControl')!=='1';
 const artFlag=flag=>review&&reviewParams.get(flag)==='1'||authoredDefault;
 const cueArt=(key,src)=>Object.defineProperty(art,key,{get:()=>sharedArt(src)});
 const hopDraft=()=>artFlag('thorHopReview');
 if(active)for(const [key,file] of [['launch','thor-e-launch-review.webp'],['hop','thor-air-hop-review.webp'],['land','thor-e-land-review.webp']]){
   cueArt(key,'spr/'+file);
 }
 const ultimateDraft=()=>artFlag('thorUltimateReview');
 const gaitDraft=()=>artFlag('thorGaitReview');
 for(const [enabled,key,file] of [[active,'thunder','thor-i-thunder-review.webp'],[active,'gait','thor-gait-review.webp']]){
   if(!enabled)continue;
   cueArt(key,'spr/'+file);
 }
 const thunderCells={reserve:[0,0,620,578,341,568],bare:[620,0,641,578,337,568],charge:[0,578,624,663,333,640],burst:[550,578,711,663,400,634]};
 const gaitCells={holdA:[0,0,594,640,322,633],holdB:[594,0,605,640,332,631],bareA:[0,640,594,672,332,647],bareB:[594,640,605,672,337,649]};
 function lateDraft(p,g,h){
   const calm=p.state==='idle'&&p.z<1&&Math.hypot(p.vx||0,p.vy||0)<.4;
   let pose,cell,key,bob=0;
   if(calm&&ultimateDraft()&&ready(art.thunder)){
     const row=G.hk?.find(o=>o.kind==='nw-thor-hammer'&&o.by?.uid===p.uid&&!o.dead&&(o.r===flags.release||o.r===flags.reserve));
     if(row?.r===flags.release&&Math.hypot(p.x-row.x,p.y-row.y)<.75&&row.t<28){
       if(!G.hk?.some(o=>airAway(o,p)))pose=row.t<20?'charge':'burst';
     }else if(row?.r===flags.reserve&&row.t<15){
       pose=G.hk?.some(o=>airAway(o,p))?'bare':'reserve';
     }
     if(pose){key='thunder';cell=thunderCells[pose];}
   }
   if(!cell&&gaitDraft()&&ready(art.gait)&&p.state==='walk'&&p.z<1&&!p.running){
     const stride=Math.sin(p.cyc||0),lead=stride>=0?'A':'B';
     const away=G.hk?.some(o=>airAway(o,p));
     cell=gaitCells[(away?'bare':'hold')+lead];key='gait';bob=-1.6*Math.abs(stride);
   }
   if(!cell)return false;
   const [x,y,w,k,ax,foot]=cell,s=h/(key==='gait'?625:565);
   const dx=-ax*s,dy=-foot*s+bob;
   // The compact lower atlas row interleaves cape and boot padding.
   // Keep every authored pixel belonging to the current figure, not its neighbor.
   if(pose==='charge'||pose==='burst'){
     const n=pose==='charge',v=502*s;
     g.save();g.beginPath();
     g.rect(dx,dy,(n?550:w)*s,v);
     g.rect(dx+(n?0:74)*s,dy+v,(n?w:w-74)*s,k*s-v);
     g.clip();g.drawImage(art[key],x,y,w,k,dx,dy,w*s,k*s);g.restore();
   }else g.drawImage(art[key],x,y,w,k,dx,dy,w*s,k*s);
   return true;
 }
 const supportDraft=()=>artFlag('thorSupportReview');
 if(active){
   cueArt('support','spr/thor-er-support-review.webp');
 }
 const supportCells={ready:[0,0,580,620,308,609],apex:[580,0,663,620,378,547],land:[0,624,580,615,310,609],guard:[580,624,663,615,375,608]};
 function supportPose(p,g,h){
   if(!supportDraft()||!ready(art.support)||p.state!=='cast')return false;
   const away=G.hk?.find(o=>airAway(o,p));
   let pose,dx;
   if(p.cast===keys[1]&&!away){
     const row=G.hk?.find(o=>o.kind==='nw-thor-hammer'&&o.by?.uid===p.uid&&!o.dead&&o.r===flags.hop&&o.px===50);
     if(row&&row.t>=12&&row.t<=18&&p.z<1)pose='land';
     else if(row&&p.z>9&&row.t<12)pose='apex';
     else if(p.t<=HK[keys[1]].at+1&&p.z<9)pose='ready';
   }else if(p.cast===keys[2]&&away?.r===flags.planted&&p.z<1&&p.t<15){
     pose='guard';dx=away.x-p.x;
   }
   if(!pose)return false;
   const [x,y,w,k,ax,foot]=supportCells[pose],s=h/560;
   g.save();if(dx&&Math.sign(dx)!==p.face)g.scale(-1,1);
   g.drawImage(art.support,x,y,w,k,-ax*s,-foot*s,w*s,k*s);
   g.restore();return true;
 }
 const throwDraft=()=>artFlag('thorThrowReview');
 if(active){
   cueArt('throw','spr/thor-q-throw-review.webp');
 }
 const throwCells={wind:[0,0,615,590,342,573],release:[615,0,635,590,330,570],wait:[0,600,615,636,344,623],caught:[615,600,635,636,372,622]};
 function throwPose(p,g,h){
   if(!throwDraft()||!ready(art.throw)||p.z>=1)return false;
   let pose,dx;
   if(p.state==='cast'&&p.cast===keys[0]){
     if(p.t<HK[keys[0]].at)pose='wind';
     else if(p.t<=HK[keys[0]].at+11)pose='release';
   }else if(p.cast==='recall'){
     const row=G.hk?.find(o=>o.kind==='nw-thor-hammer'&&o.by?.uid===p.uid&&!o.dead&&o.r===flags.return&&o.py===14&&o.px===0);
     if(row&&(p.state==='cast'||p.state==='idle'&&Math.hypot(p.x-row.a,p.y-row.b)<.75&&Math.hypot(p.vx||0,p.vy||0)<.4)){
       pose=row.t<14?'wait':'caught';dx=row.x-row.a;
     }
   }
   if(!pose)return false;
   const [x,y,w,k,ax,foot]=throwCells[pose],s=h/565;
   g.save();
   if(dx&&Math.sign(dx)!==p.face)g.scale(-1,1);
   g.drawImage(art.throw,x,y,w,k,-ax*s,-foot*s,w*s,k*s);
   g.restore();
   return true;
 }
 const stormDraft=()=>artFlag('thorStormReview');
 if(active){
   cueArt('storm','spr/thor-f-storm-review.webp');
 }
 // x/y source cell followed by foot/hip anchor within that cell. All phases
 // use one scale; the lower profile at impact is not stretched to idle height.
 const stormCells={wind:[0,0,351,605],slam:[632,0,337,605],call:[0,624,328,609],catch:[632,624,340,609]};
 function stormPose(p,g,h){
   if(!stormDraft()||!ready(art.storm)||p.cast!==keys[3])return false;
   const row=G.hk?.find(o=>o.kind==='nw-thor-hammer'&&o.by?.uid===p.uid&&!o.dead&&
     (o.r===flags.slam||(o.r===flags.return&&o.py===18)));
   // The shortened F cast ends before delayed impact/catch. Follow the FX only while
   // Thor is still stationary at the original anchor; a new action always wins.
   const idle=p.state==='idle'&&row&&Math.hypot(p.vx||0,p.vy||0)<.4&&p.z<1&&
     Math.hypot(p.x-(row.r===flags.slam?row.x:row.a),p.y-(row.r===flags.slam?row.y:row.b))<.75;
   if(p.state!=='cast'&&!idle)return false;
   let pose,dx;
   if(row?.r===flags.slam&&row.t>=10&&row.t<=17)pose='slam';
   else if(row?.r===flags.slam&&row.t<10)pose='wind';
   else if(row?.r===flags.return&&row.t<18){pose=row.t<10?'call':'catch';dx=row.x-row.a;}
   else if(p.state==='cast'&&p.t<HK[keys[3]].at){
     const prop=G.hk?.find(o=>airAway(o,p));
     if(prop?.r===flags.planted){pose='call';dx=prop.x-p.x;}
     else if(!prop)pose='wind';
   }
   if(!pose)return false;
   const [x,y,ax,foot]=stormCells[pose],s=h/596;
   g.save();
   if(dx&&Math.sign(dx)!==p.face)g.scale(-1,1);
   g.drawImage(art.storm,x,y,622,620,-ax*s,-foot*s,622*s,620*s);
   g.restore();
   return true;
 }
 function basicPose(p,g,h){
   if(!stormDraft()||!ready(art.storm)||p.state!=='atk'||p.z>=1||p.atk?.air)return false;
   const a=p.atk;
   if(!['L1','L2','L3','H','HC','SL','DA'].includes(a?.id))return false;
   const away=G.hk?.some(o=>airAway(o,p));
   const striking=p.t>=a.a0&&p.t<=a.a1;
   // Both unarmed cells come from the same cape/foot anchored sheet.
   let pose=away?(striking?'catch':'call'):(striking?'slam':'wind');
   if(!away&&a.id==='L2'&&!striking&&p.t>a.a1)pose='catch';
   const [x,y,ax,foot]=stormCells[pose],s=h/596;
   g.drawImage(art.storm,x,y,622,620,-ax*s,-foot*s,622*s,620*s);
   return true;
 }
 function bodyDraft(p,g,h){
   if(!own(p))return false;
   if(basicPose(p,g,h)||supportPose(p,g,h)||throwPose(p,g,h)||stormPose(p,g,h)||lateDraft(p,g,h))return true;
   if(hopDraft()&&p.state==='cast'&&p.cast===keys[1]&&G.hk?.some(o=>airAway(o,p))){
     const landing=p.z<1&&G.hk.some(o=>o.kind==='nw-thor-hammer'&&o.r===flags.hop&&o.px===50&&o.by?.uid===p.uid&&!o.dead&&o.t>=13&&o.t<19);
     const im=landing?art.land:p.z>18?art.hop:p.z<1&&p.t<HK[keys[1]].at?art.launch:null;
     // Art-only empty-handed phases: the existing world prop controls the hammer.
     if(ready(im)){const w=h*408/366;g.drawImage(im,-w/2,-h,w,h);return true;}
   }
   return false;
 }
 const airAway=(o,p)=>o.kind==='nw-thor-hammer'&&o.by?.idx===p.idx&&o.by?.uid===p.uid&&!o.dead&&o.t<o.life&&(
   (o.r===flags.throw&&o.t<(o.py||18))||o.r===flags.planted||(o.r===flags.return&&o.t<(o.py||14)));
 const stance=(p,held)=>own(p)&&ready(art.away)&&G.hk?.some(o=>airAway(o,p))?art.away:held;
 function paint(key,x,y,height,angle=0,face=1,alpha=1){
   const im=art[key];if(!ready(im)||!(alpha>0))return false;
   const w=height*im.naturalWidth/im.naturalHeight;
   ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.rotate(angle);ctx.scale(face,1);
   ctx.drawImage(im,-w/2,-height/2,w,height);ctx.restore();return true;
 }
 function fx(p,mode,life,o,q,opts={}){
   const cue=mode==='return'&&opts.py===18?'f':{throw:'q',hop:'e',guard:'r',slam:'f',release:'i'}[mode];
   if(cue)sfx('thor-skill-'+cue);
   return hkFx({kind:'nw-thor-hammer',by:p,r:flags[mode],x:o.x,y:o.y,z:o.z||0,a:q?.x||0,b:q?.y||0,life,pvpRound:round(),...opts});
 }
 function line(q,a,b){
   const x=q.x-a.x,y=(q.y-a.y)*1.55,dx=b.x-a.x,dy=(b.y-a.y)*1.55;
   const t=clamp((x*dx+y*dy)/Math.max(1,dx*dx+dy*dy),0,1);return {t,d:Math.hypot(x-dx*t,y-dy*t)};
 }
 function power(q){return q.hp+(q.barrier||0)+(q.shield||0)+(q.tileHp||0)+reserve(q);}
 function apply(p,q,d,opts={}){
   const prev=power(q),raw=G.pvp?d/(PVP_DMG*pvpOutput(p)*(p.dmgK||1)):d;
   hkHit(p,q,{id:opts.ult?'nwThorI':p.cast,dmg:raw,kb:0,stun:9,hs:2,...opts});
   if(power(q)>=prev)return false;fx(p,'contact',15,pos(q));return true;
 }
 function planted(p){const a=m(p).hammer;return a&&!a.dead&&a.t<a.life?a:null;}
 function validRecall(p,k){return !own(p)||k!=='gale'||!!planted(p);}
 function grab(p,h){h.dead=true;const s=m(p);s.hammer=null;s.grab=G.frame+120;}
 function wardPassive(p){const s=m(p);if(s.grab>G.frame&&!(s.passive>G.frame)){s.passive=G.frame+480;s.grab=0;supportBarrier(p,(p.barrier||0)+5);}}
 function strikeLane(p,a,b,power,mode,life,width,extra={}){
    const hit=new Set();
    return fx(p,mode,life+10,a,b,{px:width,py:life,tick(o){
      if(o.t>life)return;
      if(!alive(p)){o.dead=true;return;}
      for(const q of foes(p)){
        if(q.z>68||hit.has(q))continue;
        const proj=line(q,a,b);
        if(proj.d<=width&&Math.abs(proj.t-o.t/life)<=.15&&apply(p,q,power,extra))hit.add(q);
      }
    }});
 }
 function reserve(p){
   if(!own(p))return 0;
   if(NET.role==='guest'&&G.pvp)return G.hk?.find(o=>o.kind==='nw-thor-hammer'&&o.r===flags.reserve&&o.by?.uid===p.uid)?.px||0;
   const h=m(p).reserve;return h?.until>=G.frame?h.left:0;
 }
 const cap=26;
 function absorb(p,dmg){
   if(!own(p)||!(dmg>0))return dmg;
   const h=m(p).reserve;if(!h||h.left<=0||h.until<G.frame)return dmg;
   const n=Math.min(h.left,dmg);h.left-=n;h.stock+=n;
   if(h.left<=1e-7)h.broken=true;
   h.o.px=h.left;h.o.py=h.stock;
   return Math.max(0,dmg-n);
 }
 function queued(){
   const out=[];
   for(const r of pending)if(r.G===G&&r.round===round()&&alive(r.p))out.push(r);else pending.delete(r);
   return out;
 }
 function release(p,h){
   if(!h||h.done)return;
   h.done=true;h.o.dead=true;m(p).reserve=null;
   if(h.stock<=.05||!alive(p))return;
   const armed=planted(p);if(armed)grab(p,armed);
   const o=pos(p),q=shift(o,69,axis(p)*36),amount=23.8*h.stock/cap;
   const within=e=>e.z<75&&box(e,q,104,48);
   const row={G,round:round(),p,wait:!!G.pvp,frames:0,amount,rows:G.pvp?foes(p).filter(e=>within(e)&&pvpHittable(e,true)).map(e=>({e,uid:e.uid,at:pos(e)})):[]};
   if(G.pvp)pending.add(row);
   fx(p,'release',47,o,q,{_src:mkSrc(p,'ult'),px:104,py:48,tick(f){
      if(!alive(p)){pending.delete(row);f.dead=true;return;}
      if(row.wait){f.t=Math.max(0,f.t-1);return;}
      if(++row.frames!==20)return;
      const targets=G.pvp?row.rows.filter(v=>alive(v.e)&&G.players.includes(v.e)&&v.e.uid===v.uid&&pvpHittable(v.e,true)).map(v=>v.e):foes(p).filter(within);
      for(const e of targets)apply(p,e,amount,{ult:true,kb:8,stun:23});
      pending.delete(row);
   }});
 }
 function input(p){
   if(!own(p)||!alive(p))return;
   const s=m(p),h=s.reserve;
   if(h&&(h.until<G.frame||h.broken)){
      release(p,h);p.buf.ult=0;
   }
   if(p.buf.ult<=0||!ultCmdState(p))return;
   p.buf.ult=0;
   if(s.reserve){release(p,s.reserve);return;}
   const cost=ultCost(1,p);
   if(p.ultCool>0||p.meter<cost||G.run&&!RUN?.ult)return;
   p.meter-=cost;p.ultCool=G.training?.noCooldown?0:360;if(G.pvp)pst(p).casts[SLOTS.length]++;
   const v=s.reserve={until:G.frame+156,left:cap,stock:0,broken:false};
   v.o=fx(p,'reserve',157,pos(p),null,{px:cap,py:0,tick(o){if(s.reserve!==v||!alive(p)){o.dead=true;return;}o.x=p.x;o.y=p.y;o.z=p.z||0;}});
 }
 function launch(){
   if(!active||!G.pvp||G.cine)return;
   const rows=queued();if(rows.some(r=>!r.wait))return;
   const r=rows.find(r=>r.wait);if(!r)return;
   r.wait=false;const p=r.p;
   new18UltCueMark(p);
 }
 function freeze(e){
   if(!active||!G.pvp)return false;
   for(const r of queued()){
     const t=r.rows.find(v=>v.e===e&&v.uid===e.uid);
     if(t){Object.assign(e,{x:t.at.x,y:t.at.y,z:t.at.z,vx:0,vy:0,vz:0});return true;}
   }
   return false;
 }
 const after=e=>{if(pending.size)freeze(e);};
 function install(){
   HK[keys[0]]={at:5,dur:21,fn(p){
     if(planted(p))return;
     const o=pos(p),q=shift(o,135,axis(p)*48),life=18;
     strikeLane(p,o,q,5.6,'throw',life,29);
     fx(p,'planted',180,q,null,{tick(f){if(f.t<life)return;if(!alive(p)){f.dead=true;return;}if(f.t===life)m(p).hammer=f;},px:life,py:0});
   },recall(p){const h=planted(p);if(h){const o=pos(p);fx(p,'return',18,{x:h.x,y:h.y},o,{px:0,py:14,tick(f){if(f.t===14&&alive(p))grab(p,h);}});h.dead=true;m(p).hammer=null;}},rk:1};
   HK[keys[1]]={at:4,dur:22,move:true,fn(p){
      const h=planted(p),o=pos(p),q=h?{x:o.x+clamp(h.x-o.x,-140,140),y:o.y+clamp(h.y-o.y,-75,75)}:shift(o,60,axis(p)*29);
      fx(p,'hop',23,o,q,{px:50,py:35,tick(f){
        if(!alive(p)||pinned(p)||p.state!=='cast'||p.cast!==keys[1]){f.dead=true;return;}
        const t=clamp(f.t/12,0,1);
        if(f.t<=12)Object.assign(p,{x:lerp(o.x,q.x,t),y:lerp(o.y,q.y,t),z:Math.sin(Math.PI*t)*38,vx:0,vy:0,vz:0});
        if(f.t===12){supportBarrier(p,6);for(const e of foes(p))if(e.z<64&&box(e,q,52,36))apply(p,e,5.6);}
      }});
   }};
   HK[keys[2]]={at:5,dur:23,fn(p){
     const h=planted(p),a=h?{x:h.x,y:h.y}:shift(pos(p),29);
     supportBarrier(p,12);fx(p,'guard',20,a,null);
     for(const e of foes(p))if(e.z<59&&box(e,a,55,36)&&apply(p,e,5.6,{kb:5,stun:13})&&!h)wardPassive(p);
   }};
   HK[keys[3]]={at:5,dur:25,fn(p){
     const h=planted(p),o=pos(p);
     if(h){
       const a={x:h.x,y:h.y};strikeLane(p,a,o,11.2,'return',18,31,{kb:5,stun:15});
       fx(p,'hop',20,o,null,{tick(f){if(f.t===18&&alive(p))grab(p,h);}});
       h.dead=true;m(p).hammer=null;
     }else{
       const q=shift(o,89,axis(p)*26);
       fx(p,'slam',27,o,q,{px:65,py:38,tick(f){if(f.t===11)for(const e of foes(p))if(e.z<64&&box(e,q,65,38)&&apply(p,e,11.2,{kb:7,stun:17}))wardPassive(p);}});
     }
   }};
   hkHero(id,{ult:names[4],ud:desc[4],sig:{unit:100,name:'Catch it Cleanly',desc:'Catch the hammer, then land a nearby hammer strike within two seconds for a 5 HP shield, once every eight seconds.',authoredCastPulse:()=>true,
       hit(p,e,a,d,blocked){if(d>0&&!blocked&&ATK[a.id]&&!planted(p)&&box(e,p,75,43))wardPassive(p);}},
      sk:keys.map((k,i)=>[k,names[i],[420,510,630,840][i]/CD_K,i===3?50:0,desc[i],i===1||i===2?'DEFENSE':'DAMAGE',['Authored hammer action.','Hammer action.','Hammer action.']])});
   CINE_PROFILE[id]={beam:.62};CINE_ART[id]=CINE_F_LOCAL[id]=()=>{};
 }
 function world(o){
   if(o.r===flags.guard||o.r===flags.slam||o.r===flags.release)vfxRangeOval(o.r===flags.guard?o.x:o.a,o.r===flags.guard?o.y:o.b,o.px||55,o.py||36,'#e4be88',.43);
   const p=o.by;
   if(o.r===flags.planted&&o.t>=o.px){
     vfxRangeOval(o.x,o.y,18,12,'#e4be88',.55);
     paint('hammer',o.x,o.y-20,43,-.48,1,artFade(o,1,10));
   }
   if(o.r===flags.throw&&o.t<(o.py||18)){
     const u=clamp(o.t/(o.py||18),0,1),d=Math.sign(o.a-o.x)||p?.face||1;
     paint('hammer',lerp(o.x-34*d,o.a,u),lerp(o.y-o.z-91,o.b-20,u)-29*Math.sin(Math.PI*u),44,d*(.30+u*6.7),d);
   }
   if(o.r===flags.return&&o.t<(o.py||14)){
     const u=clamp(o.t/(o.py||14),0,1),d=p?.face||1;
     const x=lerp(o.x,o.a-34*d,u),y=lerp(o.y-20,o.b-(p?.z||0)-91,u)-20*Math.sin(Math.PI*u);
     if(o.px>0)paint('surge',x-24*Math.sign(o.a-o.x||d),y,23,0,Math.sign(o.a-o.x||d),Math.sin(Math.PI*u)*.74);
     paint('hammer',x,y,44,d*(-.25-u*6.5),d);
   }
   if(o.r===flags.hop&&o.px&&o.t>=12){
     paint('guard',o.a+19*(p?.face||1),o.b-47,78,.04,p?.face||1,clamp((o.life-o.t)/13,0,1)*.62);
   }
   if(o.r===flags.guard)paint('guard',o.x,o.y-36,76,-.47,p?.face||1,artFade(o,2,11)*.78);
   if(o.r===flags.slam||o.r===flags.release){
     const release=o.r===flags.release,t=o.t,at=release?20:11,d=Math.sign(o.a-o.x)||p?.face||1;
     const u=clamp((t-at+3)/Math.max(1,o.life-at+3),0,1);
     if(t>=at-3)paint('surge',o.a,o.b-15,(release?63:43)*(0.55+u*.58),0,d,1-u);
     else if(!release)paint('guard',o.a-d*15,o.b-21,54,.45*d,d,(t/at)*.62);
   }
   if(o.r===flags.reserve){
      const stock=clamp((o.py||0)/cap,0,1),y=o.y-(o.z||0),d=p?.face||1;
      paint('guard',o.x+21*d,y-65,94+12*stock,-.07*d,d,artFade(o,2,9)*(.50+.29*stock));
      const text=LANG==='zh'?('蓄雷 '+Math.round(o.py||0)+' / 26'):('THUNDER '+Math.round(o.py||0)+' / 26');
      txt(text,o.x,o.y-(o.z||0)-168,15,850,'#c3e6fb','center');
   }
 }
 if(active){
   const zh=['妙尔尼尔','雷步赴锤','持锤守阵','风暴回手','雷霆铸甲'];
   (globalThis.SMOG_DEBUT||=[]).push({roster:[{id,name:'Thor',zh:'雷神索尔',roleIndex:3,arch:'warrior',hp:130,dmg:1,armor:1,col:'#a9cce4',title:'Hammer Guardian',field:'Mythic Guardian',el:'energy',bio:'Place and recover a mythic hammer, then convert real block damage into a finite counterattack.',look:{body:'#4c5971',trim:'#cccdd3',legs:'#272d3f',hair:'#b18c51',skin:'#cf9873'}}],install,zhPairs:[['Thor','雷神索尔'],['Catch it Cleanly','把锤接稳'],
     ['Catch the hammer, then land a nearby hammer strike within two seconds for a 5 HP shield, once every eight seconds.','接回锤后两秒内用近身锤击命中，可获得 5 点护盾，每 8 秒一次。'],
     ...desc.map((d,i)=>[d,['投出锤子，停在落点；落地后再按 Q 回收。','向锤短跃，落地获得 6 点护盾；锤在手时只短跃一小段。','获得 12 点护盾。锤已落在场上时从锤所在位置攻击。','锤在手时向前轰击，锤已落地则沿回收线攻击。','消耗一次能量，获得 26 点独立护盾。只有这层盾实际吸收的伤害可蓄雷；再按 I、盾耗尽或到期时释放。'][i]]),...names.map((n,i)=>[n,zh[i]])]});
 }
 return {active,own,registerFx:()=>hkKind('nw-thor-hammer',world,true),validRecall,skip,input,launch,freeze,after,reserve,absorb,stance,bodyDraft};
})();
