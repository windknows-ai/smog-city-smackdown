'use strict';
const NW_KOBE=(()=>{
 const active=globalThis.SMOG_PRIVATE_ROSTER_PORTS.includes(location.port)&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).get('newKits')==='private-eighteen-release';
 const id='kobe', keys=['nwKobeQ','nwKobeE','nwKobeR','nwKobeF'], names=['Pivot Probe','Fadeaway','Bank Shot','Buzzer Pull-up','The Last Possession'];
 const descriptions=['Plant your pivot foot, step to the selected side, then take a short shot.',
 'Lean back and shoot at mid-range; an opponent already tight to your body can smother the shot.',
 'Bank the ball off a fixed side-panel to reach its marked corner.',
 'Commit to a shooting spot, run and stop. The closer your stop is to that spot, the shorter the ball flight.',
 'Press I to mark a spot for four seconds, then move to it and press I again. The defense can contest either approach before the shot commits.'];
 const mem=new WeakMap(), art={}, round=()=>G.pvp?.round;
 const own=p=>active&&p?.cls===id;
 const m=p=>{let s=mem.get(p);if(!s||s.game!==G||s.round!==round()){s={game:G,round:round()};mem.set(p,s);}return s;};
 const aim=p=>(p.inp?.held?.down?1:0)-(p.inp?.held?.up?1:0);
 const pos=p=>({x:p.x,y:p.y,z:p.z||0,face:p.face===-1?-1:1});
 const at=(p,dx,dy=0)=>({x:clamp(p.x+p.face*dx,28,W-28),y:clamp(p.y+dy,GT,GB)});
 const box=(p,q,rx,ry)=>((p.x-q.x)/rx)**2+((p.y-q.y)/ry)**2<=1+1e-8;
 const skip=s=>own(s?.p)&&['beam','ult'].includes(s.slot);
 const foes=p=>G.pvp?G.players.filter(e=>!sameSide(p,e)&&live(e)&&!e.netGone):G.enemies.filter(live);
 const tally=e=>e.hp+(e.barrier||0)+(e.shield||0)+(e.tileHp||0);
 const modes={spot:1,contact:2,flight:3,foot:4};
 function fx(p,o){
   const source=o.origin||p, target=o.target;
   return hkFx({kind:'nw-kobe-shot',by:p,x:source.x,y:source.y,z:source.z||0,life:25,pvpRound:round(),...o,
      r:modes[o.mode],a:target?.x||0,b:target?.y||0,px:o.rx,py:o.ry,
      ...(o.mode==='flight'?{pts:[[o.arc,o.dur],...(o.bend?[[o.bend.x,o.bend.y]]:[])]}:{})});
 }
 const canWalk=p=>!pinned(p);
 function strike(p,e,amount,slot){
   const prev=tally(e),raw=G.pvp?amount/(PVP_DMG*pvpOutput(p)*(p.dmgK||1)):amount;
   hkHit(p,e,{id:slot==='ult'?'nwKobeI':p.cast,dmg:raw,kb:0,stun:slot==='ult'?16:8,hs:2,ult:slot==='ult'});
   if(tally(e)>=prev)return;
   fx(p,{x:e.x,y:e.y,z:e.z||0,mode:'contact',life:12});
   sfx(slot==='ult'?'kb-net-clutch':'kb-net');
   const s=m(p);
   if(slot==='short')s.near=G.frame+210;
   if(slot==='mid'&&s.near>G.frame&&!(s.reward>G.frame)){s.near=0;s.reward=G.frame+420;gainMeter(p,4,true);}
 }
 function travel(p,origin,target,dur,amount,slot,{rx=49,ry=29,bend=null,arc=54,maxZ=61}={}){
   sfx(bend?'kb-bank':'kb-flight');
   fx(p,{origin,target,bend,arc,rx,ry,mode:'flight',life:dur+12,tick(o){
     if(o.t!==dur)return;for(const e of foes(p))if((e.z||0)<maxZ&&box(e,target,rx,ry))strike(p,e,amount,slot);
   },dur});
 }
 function step(p,q,n,brake=false){if(!canWalk(p))return;const o=pos(p);
   fx(p,{mode:'foot',life:n+1,tick(f){if(p.state!=='cast'||!canWalk(p)||p.castF!==f.stamp){f.dead=true;return;}
    if(brake&&f.t>3&&(o.face===1?p.inp?.held?.left:p.inp?.held?.right)){f.dead=true;return;}
    const t=f.t/n;if(t>1)return;p.x=lerp(o.x,q.x,t);p.y=lerp(o.y,q.y,t);
   },stamp:p.castF});
 }
 function choose(p){const o=pos(p),side=aim(p)||1;return {base:o,spot:at(o,86,side*52),until:G.frame+240,side};}
 function geometry(p){
   const s=m(p).setup;if(!s||s.until<G.frame||!box(p,s.spot,43,40)||!canWalk(p)||p.z>25)return null;
   if(foes(p).some(e=>(e.z||0)<40&&box(e,s.spot,40,37)))return null;
   const o=pos(p),bank=(o.y-s.base.y)*s.side<26,close=box(o,s.spot,29,24),rx=bank?53:58,ry=bank?31:27;
   const target=at(o,bank?117:139,bank?-s.side*26:0);
   return {origin:o,target,rx,ry,bank,close,bend:bank?at(o,112,s.side*64):null};
 }
 const canCue=p=>!own(p)||p.ultCool<=1&&!!geometry(p);
 function input(p){
   if(!own(p)||p.buf.ult<=0||!ultCmdState(p))return;
   const s=m(p);
   if(s.setup?.until>=G.frame){if(!geometry(p))p.buf.ult=0;return;}
   p.buf.ult=0;
   if(!canWalk(p)||p.z>25||p.ultCool>0||p.meter<ultCost(1,p)||s.again>G.frame||(G.run&&!RUN?.ult))return;
   const setup=s.setup=choose(p); s.again=G.frame+300;
   fx(p,{mode:'spot',life:240,target:setup.spot,tick(f){if(s.setup!==setup||!live(p))f.dead=true;}});
 }
 function lock(p){
   if(!own(p)||!G.pvp)return;
   const g=geometry(p);if(!g)return;
   g.open=G.frame;g.locked=foes(p).filter(e=>(e.z||0)<68&&box(e,g.target,g.rx,g.ry)&&pvpHittable(e,true)).map(e=>({e,uid:e.uid,at:pos(e)}));
   m(p).shot=g;
 }
 function begin(p){
   if(!own(p))return;
   const s=m(p);
   if(!G.pvp)s.shot=geometry(p);
   else if(s.shot?.open!==G.frame-1&&s.shot?.open!==G.frame)lock(p);
   if(s.shot)s.shot.started=true;
   s.setup=null;
 }
 function freeze(p){
   if(!active||!G.pvp||!live(p)||p.netGone)return false;
   for(const owner of G.players){
     if(!own(owner)||!live(owner)||owner.netGone)continue;
     const g=m(owner).shot;if(!g||g.done||(!g.started?g.open+1!==G.frame:owner.state!=='ult'||owner.t>=23))continue;
     const entry=g.locked?.find(r=>r.e===p&&r.uid===p.uid);
     if(entry){Object.assign(p,{x:entry.at.x,y:entry.at.y,z:entry.at.z,vx:0,vy:0,vz:0});return true;}
   }
   return false;
 }
 function install(){
   if(!active)return;
   Object.assign(HERO_SFX,{
     'kb-sneaker':()=>{noise(.105,.18,2000,1.12,'bandpass');tone('triangle',608,391,.045,.13);},
     'kb-plant':()=>{tone('sine',156,61,.16,.24);noise(.12,.17,940,1.22,'bandpass',.006);},
     'kb-flight':()=>noise(.11,.16,2170,1.08,'bandpass'),
     'kb-bank':()=>{tone('triangle',110,50,.12,.23,.065);noise(.09,.17,1430,1.13,'bandpass',.06);},
     'kb-net':()=>noise(.14,.24,2470,.91,'bandpass'),
     'kb-net-clutch':()=>{noise(.23,.31,2350,1.1,'bandpass');tone('sine',100,44,.2,.24,.025);},
     'kb-buzzer':()=>{tone('triangle',490,299,.13,.19);tone('triangle',584,345,.1,.14,.14);},
     'kb-last':()=>{tone('sine',157,69,.17,.22);tone('triangle',698,465,.22,.19,.19);noise(.24,.14,2400,1.14,'bandpass',.32);},
   });
   HK[keys[0]]={at:4,dur:19,move:true,fn(p){const o=pos(p),side=aim(p)||1,q=at(o,38,side*28);step(p,q,7);
     travel(p,o,at({...q,face:o.face},37,side*6),12,8,'short',{rx:46,ry:30,arc:31});}};
   HK[keys[1]]={at:5,dur:23,fn(p){const o=pos(p),side=aim(p),q=at(o,-25),target=at(o,142,side*40);
     if(foes(p).some(e=>(e.z||0)<60&&box(e,o,37,23)))return;
     step(p,q,6);travel(p,{...q,z:o.z},target,16,10,'mid',{rx:51,ry:31,arc:84});}};
   // Proven Classic Solo moving-coverage correction, kept out of other modes.
   const classicSolo=()=>G.run&&!G.pvp&&!RUN?.co&&!window.DungeonWorld?.active()&&!window.SoloConnected?.active();
   HK[keys[2]]={at:4,dur:22,fn(p){const o=pos(p),side=aim(p)||1,solo=classicSolo();
     travel(p,o,at(o,G.pvp?111:100,-side*45),20,4,'mid',{bend:at(o,172,side*69),arc:64,rx:G.pvp||solo?58:47,ry:G.pvp?36:solo?47:29});}};
   HK[keys[3]]={at:3,dur:36,move:true,fn(p){const o=pos(p),side=aim(p),spot=at(o,102,side*44);
     const run=at(o,80,side*36),solo=classicSolo();step(p,run,12,true);
     fx(p,{mode:'spot',target:spot,life:35,tick(f){if(f.t!==13)return;if(!live(p)||p.state!=='cast'||p.castF!==f.stamp){f.dead=true;return;}
       const stop=pos(p),dist=Math.hypot(stop.x-spot.x,stop.y-spot.y);
       travel(p,stop,at(spotWithFace(spot,o.face),99,0),dist<=28?12:20,18,'mid',{rx:solo?68:53,ry:solo?52:33,arc:58});
     },stamp:p.castF});}};
   HULT[id]={tick(p){const s=m(p),g=s.shot;if(!g||!g.started)return;
    if(p.t===1)fx(p,{...g,mode:'flight',arc:g.bank?82:102,dur:22,life:35});
    if(p.t!==23||g.done)return;g.done=true;
    const eligible=G.pvp?(g.locked||[]).filter(r=>G.players.includes(r.e)&&r.e.uid===r.uid&&!r.e.netGone&&pvpHittable(r.e,true)).map(r=>r.e):foes(p).filter(e=>(e.z||0)<68&&box(e,g.target,g.rx,g.ry));
    for(const e of eligible)strike(p,e,g.close?35:30,'ult');
   }};
   hkHero(id,{ult:names[4],ud:descriptions[4],sig:{unit:100,name:'Complete Footwork',desc:'Land a short pivot shot, then a mid-range shot, to regain four energy once every seven seconds.',authoredCastPulse:()=>true},
    sk:keys.map((k,i)=>[k,names[i],[360,480,450,780][i]/CD_K,i===3?50:0,descriptions[i],'DAMAGE',['Authored shot.','Shot.','Shot.']])});
   CINE_PROFILE[id]={beam:.62,ult:1.20};
   CINE_F_LOCAL[id]=(p,cue)=>{
     const t=cue.reducedMotion?.78:cue.progress,d=p.face===-1?-1:1;
     // The brake pose has empty hands; paint one ball at the mirrored control hand,
     // never a second body or a separate untimed attacking projectile.
     if(t<.82){
       const bend=Math.sin(Math.PI*clamp((t-.07)/.75,0,1));
       paint('basketball',p.x+d*(32+5*bend),p.y-(p.z||0)-lerp(37,53,bend),21,21,-d*t*1.6,Math.min(1,t*5));
       return;
     }
     const u=clamp((t-.82)/.18,0,1);
     paint('basketball',p.x+d*lerp(24,61,u),p.y-(p.z||0)-lerp(76,104,u),22,22,u*3,Math.min(1,u*4));
   };
   // I stays on the private non-pausing native presentation channel. Its
   // visible ball is the real serialized high-arc shot, not a second cue ball.
   const film=()=>{};
   film.sound=cue=>{if(cue.slot==='beam')sfx('kb-buzzer');};
   CINE_ART[id]=film;
 }
 const spotWithFace=(p,face)=>({...p,face});
 const poseBySkill={nwKobeQ:'q',nwKobeE:'e',nwKobeR:'r',nwKobeF:'f_brake'};
 function images(){
   if(!active)return;
   for(const key of ['q','e','r','f_brake','f_release','i_gather','i_release','basketball','backboard','trail','impact','plaque']){
     const img=new Image();img.decoding='async';
     const group=['basketball','backboard','trail','impact','plaque'].includes(key);
     img.src=group?'fx/nw-kobe-'+key+'.webp':'spr/kobe_'+key+'.webp';art[key]=img;
   }
 }
 function paint(key,x,y,w,h=w,angle=0,opacity=1){
   const img=art[key];if(!img?.naturalWidth)return false;
   const crop={basketball:[66,63,237,247],backboard:[23,36,302,300],impact:[30,42,307,272],trail:[15,85,335,186],plaque:[15,124,328,94]}[key];
   const [sx,sy,sw,sh]=crop||[0,0,img.naturalWidth,img.naturalHeight];
   const s=Math.min(w/sw,h/sh),dw=s*sw,dh=s*sh;
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=opacity;ctx.drawImage(img,sx,sy,sw,sh,-dw/2,-dh/2,dw,dh);ctx.restore();return true;
 }
 function poseKey(p,cue){
   if(!own(p))return null;
   return cue&&cue.uid===p.uid?(cue.slot==='beam'?(cue.progress<.82?'f_brake':'f_release'):(cue.progress<.63?'i_gather':'i_release'))
      :p.state==='ult'?(p.t<11?'i_gather':'i_release')
      :p.state==='cast'?(p.cast===keys[3]&&p.t>=15?'f_release':poseBySkill[p.cast]):null;
 }
 const hasPose=(p,cue)=>!!art[poseKey(p,cue)]?.naturalWidth;
 function body(p,cue){
   const key=poseKey(p,cue),image=art[key];if(!key||!image?.naturalWidth)return false;
   const [pivot,scale]={q:[.626,1.07],e:[.397,1.03],r:[.287,.85],f_brake:[.339,.86],f_release:[.275,1.02],i_gather:[.438,1.09],i_release:[.257,1.16]}[key];
   const h=SPR_H*scale,w=h*image.naturalWidth/image.naturalHeight;
   ctx.drawImage(image,-w*pivot,-h*.990625,w,h);return true;
 }
 function world(o){
   if(o.r===1){vfxRangeOval(o.a,o.b,32,21,'#ffcf75',.63);return;}
   if(o.r===2){paint('impact',o.x,o.y-o.z-32,75,58,0,Math.max(0,1-o.t/o.life));return;}
   if(o.r!==3||!o.pts?.length)return;
   const a={x:o.x,y:o.y,z:o.z},b={x:o.a,y:o.b},c=o.pts[1]&&{x:o.pts[1][0],y:o.pts[1][1]};
   const [arc,dur]=o.pts[0],t=clamp(o.t/dur,0,1);
   if(t<1)vfxRangeOval(b.x,b.y,o.px,o.py,'#ffc674',.40);
   if(t>=1)return;
   const [left,right,u]=c?(t<.55?[a,c,t/.55]:[c,b,(t-.55)/.45]):[a,b,t];
   const x=lerp(left.x,right.x,u), y=lerp(left.y,right.y,u), z=lerp((left.z||0)+25,(right.z||0)+21,u)+4*arc*u*(1-u);
   if(c)paint('backboard',c.x,c.y-49,69,72,0,.92);
   if(dur===22||[12,20].includes(dur)&&[53,68].includes(o.px)){
     const angle=Math.atan2(right.y-left.y,right.x-left.x);
     ctx.save();ctx.translate(x,y-z);ctx.rotate(angle);paint('trail',-13,0,dur===22?73:60,dur===22?41:33,0,.95);ctx.restore();
   }else paint('basketball',x,y-z,24,24,t*10);
 }
 let lastScopedGame,lastScopedStamp;
 function title(p,cue){
   if(!own(p)||!cue)return false;
   if(cue.scoped&&cue.slot==='ult'){
     const stamp=cue.uid+':'+cue.frame;
     if(lastScopedGame!==G||lastScopedStamp!==stamp){
       lastScopedGame=G;lastScopedStamp=stamp;sfx('kb-last');
     }
   }
   if(!art.plaque?.naturalWidth)return false;
   const x=G.training?252:240,y=G.training?160:150;const f=Math.min(1,cue.progress*10,(1-cue.progress)*10),cx=x-(1-f)*30;
   if(f>0){paint('plaque',cx,y,cue.slot==='ult'?326:274,89,0,f);ctx.save();ctx.globalAlpha=f;ctx.font='800 22px system-ui';ctx.fillStyle='#fff4d5';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(L(names[cue.slot==='ult'?4:3]),cx,y,214);ctx.restore();}
   return true;
 }
 if(active){
   images();const zh=['转身试探','后仰跳投','擦板球','压哨急停','绝杀回合'];
   const desc=['以一只脚为轴，向所选一侧转身近投。','小幅后仰后投向中距离。对手已经贴身时可封堵这球。','把球打到侧面篮板，再反弹到标记的落点。','先选点再向前跑并急停。停得越接近目标点，球在空中飞得越快。','第一次按 I 标记投篮点，四秒内到达后再按 I 投篮。正式出手前，对手可封堵路线。'];
   (globalThis.SMOG_DEBUT ||= []).push({roster:[{id,name:'Kobe Bryant',zh:'科比',roleIndex:1,arch:'ninja',hp:100,dmg:1,armor:1,col:'#eec55c',title:'Footwork',field:'Basketball',el:'flow',bio:'Create a shot with a planted pivot, lean, and chosen angle.',look:{body:'#e3ac30',trim:'#442768',legs:'#25213f',hair:'#1e1915',skin:'#9a644b'}}],install,zhPairs:[['Kobe Bryant','科比'],['Complete Footwork','脚步成形'],['Land a short pivot shot, then a mid-range shot, to regain four energy once every seven seconds.','近投接中距离投篮，命中可回 4 能量，每 7 秒一次。'],...names.map((n,i)=>[n,zh[i]]),...descriptions.map((n,i)=>[n,desc[i]])]});
 }
 function basicSound(a){sfx(['H','HC','AS'].includes(a.id)?'kb-plant':'kb-sneaker');}
 function basicPaint(p){const a=p.atk;if(p.state!=='atk'||!a||p.t<a.a0||p.t>a.a1+3)return;
   const h=['H','HC','AS'].includes(a.id),t=(p.t-a.a0)/(a.a1-a.a0+4),d=p.face||1;
   paint('impact',p.x+d*((h?54:38)+t*9),p.y-p.z-(h?46:58),h?49:30,h?37:27,d*t*.26,Math.max(0,1-t)*.61);
 }
 const registerFx=()=>{if(active)hkKind('nw-kobe-shot',world,true);};
 return {active,registerFx,own,skip,canCue,input,lock,begin,freeze,body,hasPose,basicSound,basicPaint,title};
})();
