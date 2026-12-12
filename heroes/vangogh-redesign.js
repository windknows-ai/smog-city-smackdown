'use strict';

/* Van Gogh's brushwork: on-the-ground footprints are separate from oil-painted props.
   Existing swirl/crows/sflower/seed/night/vortex wire IDs carry the authored phases. */
const VG_ART=(()=>{
 const files=['crow-flat','crow-rise','wheat','flower','bloom','ribbon','brush','spiral','star','blue-hour'];
 const images=Object.fromEntries(files.map(k=>{const img=new Image();img.decoding='async';img.src='fx/vangogh-'+k+'.webp';return [k,img];}));
 const ready=()=>files.every(k=>images[k].naturalWidth>0),cl=(t,a=0,b=1)=>Math.max(a,Math.min(b,t));
 const unit=(t,a,b)=>cl((t-a)/(b-a)),ease=t=>t*t*(3-2*t);
 const amber='#e9b472',ivory='#ffe9a6',azure='#97baf8',mint='#81e0ea',dusk='#243a73';
 const d=p=>p.face<0?-1:1;
 const pilot=p=>Number(!!p.inp?.held.down)-Number(!!p.inp?.held.up);
 const arc=(e,x,y,m=1.8)=>Math.hypot(e.x-x,(e.y-y)*m);
 const fx=(by,kind,x,y,opt={})=>hkFx({kind,by,x,y,...opt});
 const flowerRange=320,flightHalf=60,R_RANGE=160,PAINT_RANGE=230,U_HALF=48;
 const bend=(o,u)=>cl(o.y+o.z*u-Math.sin(Math.PI*u)*23,GT,GB);
 function insideRibbon(o,e){
  if(!inAutoRange(e,o.x,o.y))return false;
  const x=(e.x-o.x)*o.a;
  return x>=0&&x<=o.r&&Math.abs(e.y-bend(o,cl(x/o.r)))<U_HALF;
 }
 function placeNight(p){
  const aim=pilot(p);
  if(!aim)return p;
  return (G.hk||[]).filter(o=>o.kind==='swirl'&&o.by===p&&!o.dead&&aim*(o.y-p.y)>12&&arc(o,p.x,p.y,1.6)<PAINT_RANGE)
   .sort((a,b)=>arc(a,p.x,p.y,1.6)-arc(b,p.x,p.y,1.6))[0]||p;
 }
 const sunWidth=dx=>44+dx*.12;
 function forward(o,e){
  const dx=(e.x-o.x)*o.a;
  return dx>0&&dx<flowerRange&&Math.abs(e.y-o.y)<sunWidth(dx)&&targetDistance(o,e)<flowerRange;
 }
 function flower(p,x,y,lv){
  fx(p,'sflower',cl(x,30,W-30),cl(y,GT+10,GB),{a:d(p),b:lv,life:lv>=2?480:360,tick:o=>{
   if(o.t%30!==15)return;
   const e=autoFoes(o.by,o.x,o.y).filter(e=>forward(o,e)).sort((a,b)=>targetDistance(o,a)-targetDistance(o,b))[0];
   if(!e)return;
   const distance=(e.x-o.x)*o.a;
   hkShot(o.by,'seed',{x:o.x,y:o.y,z:56,vx:o.a*10,vy:(e.y-o.y)/Math.max(1,distance/10),a:o.a,life:40,
     onHit:(q,t)=>hkHit(q.by,t,{dmg:o.b>=2?5:4,kb:2,stun:10,el:'nature',hs:0,shake:0})});
   sfx('vg-seed');
  }});
 }
 const kit={heal:true,ult:'THE STARRY NIGHT',ud:'Paint a fixed ribbon ahead. Hold Up or Down to bend it. Only foes still inside are struck. Recover health.',
  sig:{name:'Swirling Strokes',desc:'Basic hits leave up to six painted strokes that draw nearby foes toward their centres and deal damage over time.',
   authoredCastPulse:()=>true,
   hit:(p,e,a)=>{
    if(!ATK[a.id]||G.frame-(p.swirlF||-99)<20)return;
    p.swirlF=G.frame;
    const strokes=(G.hk||[]).filter(o=>o.kind==='swirl'&&o.by===p&&!o.dead);
    if(strokes.length>=6)strokes[0].dead=true;
    fx(p,'swirl',e.x,e.y,{r:55,life:240,a:d(p),tick:o=>{
     for(const t of foes(o.by))if(live(t)&&!bossy(t)&&arc(t,o.x,o.y)<o.r){
      if(!hasWakeArmor(t)){t.x=lerp(t.x,o.x,.03);t.y=lerp(t.y,o.y,.03);}
      if(o.t%30===0)hkHit(o.by,t,{dmg:1,kb:0,stun:6,el:'nature',sig:true,noMeter:true,hs:0,shake:0});
     }
    }});
   }},
  sk:[
   ['vgcrows','Wheatfield with Crows',300,0,'Cross the wheatfield as crows. Hold Up or Down to fly diagonally.','MOVE',
    ['Fly 260 horizontally; invulnerable; hit the flown strip for 6 base damage','Travel 340 and deal 8','The flock pecks foes near your landing spot three times']],
   ['vgsun','Sunflowers',360,0,'Shield a nearby teammate and plant a sunflower that only shoots forward.','DAMAGE',
    ['8 HP teammate shield for 3 s; plant fires for 4 base damage every half second','Flower lives 8 s and fires for 5 damage','Plant two']],
   ['vgnight','Starry Night',540,0,'Paint a fixed healing sky. Hold Up or Down to hang it on one of your nearby strokes.','HEAL',
    ['5 s: heal allies in the painted area for 1.3 HP every half second','Heal 1.95 HP every half second','On first entry, root ordinary foes for 1.5 s; bosses resist.']],
   ['vgvortex','The Vortex',420,50,'Paint a fixed whirl with a pull fringe, damaging core and final burst.','DAMAGE',
    ['Pull for 1.5 s; 3 base damage every quarter second in the core; final burst for 16','Final burst for 22','Wider pull fringe']]],
  tips:['Bank the crow flight diagonally to cross an unsafe lane.','Plant a sunflower facing the lane you want to cover.','Hang the healing sky on a brush stroke left by a basic hit to support an ally at a distance.']};
 const rPvp='For 5 s, heal allies inside for 0.52 HP every half second. Hold Up or Down to anchor it to your nearby stroke.';
 const casts={
  vgcrows:{at:2,dur:22,move:true,fn:(p,lv)=>{
   const x=p.x,y=p.y,z=p.z,dir=d(p),dx=lv>=2?340:260;
   p.inv=Math.max(p.inv,24);
   hkDash(p,x+dir*dx,y+pilot(p)*83);
   const x1=p.x,y1=p.y,dist=x1-x;
   for(const e of foes(p)){
    if(!live(e)||(e.x-x)*(e.x-x1)>0)continue;
    const ay=lerp(y,y1,dist?cl((e.x-x)/dist):0);
    if(Math.abs(e.y-ay)<flightHalf)hkHit(p,e,{dmg:lv>=2?8:6,kb:3,stun:20,el:'nature'});
   }
   fx(p,'crows',x,y,{a:x1,b:lv,py:y1,px:x1,r:flightHalf,z,life:lv>=3?90:24,tick:o=>{
    if(o.b<3||o.t<=20||o.t%20)return;
    for(const e of foes(o.by))if(live(e)&&arc(e,o.a,o.py)<110)hkHit(o.by,e,{dmg:4,kb:0,stun:12,el:'nature',hs:0,shake:0});
   }});
   sfx('vg-wing');
  }},
  vgsun:{at:8,dur:18,fn:(p,lv)=>{
   const q=nearbyTeammate(p);
   if(q&&q.barrier<8){
    supportBarrier(q,8);
    fx(p,'seed',q.x,q.y,{tg:q,a:d(p),b:2,life:180,tick:o=>{if(q.hp<=0||q.barrier<=0||q.barrierT<=0)o.dead=true;}});
   }
   flower(p,p.x+d(p)*70,p.y-(lv>=3?40:0),lv);
   if(lv>=3)flower(p,p.x+d(p)*70,p.y+40,lv);
   sfx('vg-plant');
  }},
  vgnight:{at:6,dur:16,fn:(p,lv)=>{
   const a=placeNight(p);
   fx(p,'night',a.x,a.y,{r:R_RANGE,a:lv,px:p.x,py:p.y,life:300,tick:o=>{
    let caught=false;
    if(o.a>=3)for(const e of foes(o.by))if(live(e)&&arc(e,o.x,o.y)<o.r&&pinE(e,o,90,90))caught=true;
    if(caught)sfx('vg-root');
    if(o.t%30)return;
    for(const q of allies(o.by))if(q.hp>0&&arc(q,o.x,o.y)<o.r)healP(q,o.a>=2?3:2,o);
   }});
   sfx('vg-lay');
  }},
  vgvortex:{at:10,dur:24,fn:(p,lv)=>{
   const x=vortexX(p),r=lv>=3?320:220;
   fx(p,'vortex',x,p.y,{r,a:lv,life:90,px:p.x,py:p.y,tick:o=>{
    for(const e of foes(o.by))if(live(e)&&!bossy(e)&&!hasWakeArmor(e)&&arc(e,o.x,o.y,1.6)<o.r){
     e.x=lerp(e.x,o.x,e.isP?.05:.08);e.y=lerp(e.y,o.y,e.isP?.05:.08);
     if(!e.isP)e.stun=Math.max(e.stun|0,6);
    }
    if(o.t%15===0)for(const e of foes(o.by))if(live(e)&&arc(e,o.x,o.y)<90)
     hkHit(o.by,e,{dmg:3,kb:0,stun:10,el:'nature',hs:0,shake:0});
   },end:o=>{
    for(const e of foes(o.by))if(live(e)&&arc(e,o.x,o.y)<120)
     hkHit(o.by,e,{dmg:o.a>=2?22:16,kb:12,knockdown:true,el:'nature',hs:5,shake:6});
    fx(o.by,'vortex',o.x,o.y,{b:1,r:120,life:26});sfx('vg-splash');
   }});
   sfx('vg-stir');
  }}
 };
 const ultRibbon=(origin,aim)=>{
  const a=d(origin),r=Math.max(1,Math.min(AUTO_TARGET_RANGE,a>0?W-origin.x:origin.x));
  return {x:origin.x,y:origin.y,a,r,z:aim*111};
 };
 const ult={pvpStage:{fireAt:42,recoveryAt:78,lockFrames:79,
  openingOrigin:(p,pose)=>({...pose,ribbon:ultRibbon(pose,pilot(p))}),
  contains:(origin,q)=>insideRibbon(origin.ribbon,q)
 },tick:(p,T,fire)=>{
  const stage=G.pvp?p.ultTok?.stage:null;
  if(p.t===1||!p.vgRibbon){
   const {x,y,a,r,z}=stage?.origin.ribbon||ultRibbon(p,pilot(p));
   p.vgRibbon=fx(p,'night',x,y,{a,b:2,r,z,life:ultDur(p)+14});
  }
  const o=p.vgRibbon;
  if(fire){healP(p,p.maxHp*.4);sfx('vg-resolve');}
  if(p.t>20&&p.t%6===0){
   const e=autoPick(autoFoes(p,o.x,o.y).filter(e=>insideRibbon(o,e)));
   if(e){
    hkHit(p,e,{dmg:5+2*(T-1),kb:2,stun:16,ult:true,noMeter:true,el:'nature',hs:1,shake:2});
    fx(p,'night',e.x,e.y,{b:3,z:e.z||0,life:14,r:p.t%18});sfx('vg-star');
   }
  }
  // Final original stroke lands before the caster recovers on this same frame.
  if(stage&&p.t===78)closeUltStage(p);
 }};
 function fit(g,k,x,y,w,h,a=1,face=1,rot=0){
  const im=images[k];
  if(!im?.naturalWidth||a<=0)return false;
  const s=Math.min(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*s,ih=im.naturalHeight*s;
  g.save();g.translate(x,y);if(face<0)g.scale(-1,1);if(rot)g.rotate(rot);g.globalAlpha*=a;
  g.drawImage(im,-iw/2,-ih/2,iw,ih);g.restore();return true;
 }
 function street(g){g.beginPath();g.rect(0,GT,W,GB-GT);g.clip();}
 function footprint(g,x,y,r,ratio,a,c){
  if(a<=0)return;
  g.save();street(g);g.globalAlpha*=a;g.lineWidth=1.2;g.setLineDash([8,7]);g.strokeStyle=c;
  g.beginPath();g.ellipse(x,y,r,r/ratio,0,0,7);g.stroke();g.restore();
 }
 function stripe(g,o,a,color,half,yOf){
  if(a<=0||!o.r)return;
  g.save();street(g);g.globalAlpha*=a;g.lineWidth=1.25;g.setLineDash([8,6]);g.strokeStyle=color;
  for(const s of [-1,1]){
   g.beginPath();
   for(let i=0;i<=18;i++){
    const u=i/18,dx=u*o.r,X=o.x+o.a*dx,Y=yOf(o,u)+s*(typeof half==='function'?half(dx):half);
    if(i)g.lineTo(X,Y);else g.moveTo(X,Y);
   }g.stroke();
  }g.restore();
 }
 function swamp(o){
  const a=artFade(o,5,26),x=o.x,y=o.y;
  ctx.save();street(ctx);ctx.beginPath();ctx.ellipse(x,y,o.r,o.r/1.8,0,0,7);ctx.clip();
  fit(ctx,'spiral',x,y,o.r*1.89,61,a*.68,o.a||1,o.t*.014);
  ctx.restore();
  footprint(ctx,x,y,o.r,1.8,a*.22,azure);
 }
 function groundCrows(o){
  const a=artFade(o,2,20),y1=o.py??o.y,xx=o.px??o.a;
  ctx.save();street(ctx);
  for(let i=0;i<4;i++){
   const f=(i+.5)/4;
   fit(ctx,'wheat',lerp(o.x,xx,f),lerp(o.y,y1,f)+6,96,27,a*.74,xx<o.x?-1:1,(y1-o.y)/(xx-o.x||1)*.46);
  }
  ctx.restore();
  stripe(ctx,{x:o.x,y:o.y,r:Math.abs(xx-o.x),a:xx<o.x?-1:1},a*.49,amber,flightHalf,(_,u)=>lerp(o.y,y1,u));
  if(o.b>=3&&o.t>=18)footprint(ctx,xx,y1,110,1.8,a*.45,amber);
 }
 function frontCrows(o){
  const a=artFade(o,2,16),y1=o.py??o.y,xx=o.px??o.a,face=xx<o.x?-1:1;
  for(let i=0;i<8;i++){
   const f=cl((o.t-i*1.38)/14),orbit=o.t>19&&o.b>=3,s=i*.71+o.t*.14;
   if(f<=0&&!orbit)continue;
   const x=orbit?xx+Math.cos(s)*62:lerp(o.x,xx,ease(f));
   const y=orbit?y1-36-i*5+Math.sin(s)*19:lerp(o.y,y1,ease(f))-24-60*Math.sin(f*Math.PI)-i*5;
   fit(ctx,i%2===Math.floor(o.t/3)%2?'crow-rise':'crow-flat',x,y-(o.z||0)*(1-f),43-i%3*4,39-i%3*3,a*(.98-i*.047),face,.1*Math.sin(s));
  }
 }
 function roots(o){
  const a=artFade(o,6,21),x=o.x,y=o.y;
  fit(ctx,'wheat',x,y+2,59,19,a*.70,o.a);
  stripe(ctx,{x,y,r:Math.min(flowerRange,o.a>0?W-x:x),a:o.a},a*.38,amber,dx=>Math.min(sunWidth(dx),Math.sqrt(Math.max(0,flowerRange**2-dx**2))/1.6),p=>p.y);
 }
 function bloom(o){
  const a=artFade(o,6,25),s=ease(cl((o.t+3)/19)),beat=o.t%30,shake=beat>=15&&beat<21?Math.sin((beat-15)*.53)*.15:0;
  fit(ctx,'flower',o.x,o.y-35*s,65*s,97*s,a,o.a,Math.sin(o.t*.045)*.07+shake);
 }
 function seed(o){
  const a=artFade(o,2,7);
  if(o.b===2){
   if(o.tg?.barrier>0)fit(ctx,'bloom',o.tg.x+d(o.tg)*23,o.tg.y-o.tg.z-51,42,41,a*.82,d(o.tg),.32);
   return;
  }
  fit(ctx,'bloom',o.x,o.y-o.z,19,15,a,o.a,.13*o.t);
 }
 function night(o){
  if(o.b===2){projectRibbon(o);return;}
  if(o.b===3)return;
  const a=artFade(o,6,25),pulse=.70+.14*Math.sin(o.t*.15);
  ctx.save();street(ctx);ctx.beginPath();ctx.ellipse(o.x,o.y,o.r,o.r/1.8,0,0,7);ctx.clip();
  fit(ctx,'ribbon',o.x,o.y,o.r*1.99,148,a*pulse,1,Math.sin(o.t*.024)*.07);
  ctx.restore();
  footprint(ctx,o.x,o.y,o.r,1.8,a*.53,mint);
  if(o.t<20&&o.px!==undefined&&Math.abs(o.x-o.px)>15)fit(ctx,'brush',lerp(o.px,o.x,ease(o.t/20)),lerp(o.py,o.y,ease(o.t/20))-14,69,30,a*.60,o.x<o.px?-1:1,.22);
 }
 function skyFront(o){
  if(o.b===3){
   const t=cl(o.t/o.life),a=artFade(o,1,10);
   fit(ctx,'star',o.x+35*(1-t),o.y-o.z-62-(1-t)*91,53,55,a,1,t*.8);
  }else if(!o.b){
   // Three short glints at shoulder height, not an opaque theater screen behind the body.
   const a=artFade(o,18,30);
   for(let i=0;i<3;i++){
    const phi=o.t*.035+i*2.2;
    fit(ctx,'star',o.x+Math.cos(phi)*o.r*.67,o.y-27-15*i+Math.sin(phi)*9,25,27,a*(.42-i*.07),1,phi*.17);
   }
  }
 }
 function projectRibbon(o){
  const a=artFade(o,8,20);if(a<=0||o.r<5)return;
  const x0=o.x,y0=o.y;
  ctx.save();street(ctx);
  ctx.beginPath();ctx.ellipse(x0,y0,AUTO_TARGET_RANGE,AUTO_TARGET_RANGE/1.6,0,0,7);ctx.clip();
  ctx.beginPath();
  for(const s of [-1,1])for(let k=0;k<=25;k++){
   const u=s<0?k/25:1-k/25,x=x0+o.a*o.r*u,y=bend(o,u)+s*U_HALF;
   if(k===0&&s<0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  ctx.closePath();ctx.clip();
  for(let j=0;j<4;j++){
   const u=(j+.5)/4,x=x0+o.a*o.r*u,y=bend(o,u);
   fit(ctx,'ribbon',x,y,215,83,a*(o.t<20?.51:.72),o.a,o.z/o.r*.63);
  }
  for(let j=0;j<6;j++){
   const u=(j+.52)/6,x=x0+o.a*o.r*u,y=bend(o,u);
   fit(ctx,'star',x,y-4,28,25,a*(.48+.20*Math.sin(o.t*.16-j)),o.a,.19*j);
  }
  ctx.restore();
  ctx.save();ctx.beginPath();ctx.ellipse(x0,y0,AUTO_TARGET_RANGE,AUTO_TARGET_RANGE/1.6,0,0,7);ctx.clip();
  stripe(ctx,o,a*.66,ivory,U_HALF,bend);
  ctx.restore();
 }
 function vortexX(p){return cl(p.x+d(p)*180,80,W-80);}
 function vortexGround(o){
  const a=artFade(o,2,10),f=cl(o.t/o.life);
  if(o.b){
   footprint(ctx,o.x,o.y,120,1.8,a*.64,amber);
   fit(ctx,'spiral',o.x,o.y-32,110+f*115,94+f*44,a*.86,1,f*1.3);
   return;
  }
  footprint(ctx,o.x,o.y,o.r,1.6,a*.60,azure);
  footprint(ctx,o.x,o.y,90,1.8,a*.64,o.t%15>=11?ivory:mint);
  if(o.life-o.t<=20)footprint(ctx,o.x,o.y,120,1.8,a*.75,amber);
  ctx.save();street(ctx);
  fit(ctx,'ribbon',o.x,o.y+7,o.r*1.80,100,a*.54,1,Math.sin(o.t*.035)*.09);
  ctx.restore();
  // The main painted vortex stays fully painted, but is behind the victim
  // so the attack never hides their pose, head, or important state reads.
  const lift=16*Math.sin(Math.PI*f);
  fit(ctx,'spiral',o.x,o.y-36-lift,147,115,a*.83,1,o.t*.031);
 }
 function vortexFront(o){
  const a=artFade(o,2,10),f=cl(o.t/o.life);
  if(o.b){
   for(let i=0;i<8;i++){
    const phi=(i*1.92+f*.65),dx=Math.cos(phi)*(11+f*92),dy=Math.sin(phi)*28*f;
    fit(ctx,'star',o.x+dx,o.y-23+dy-46*Math.sin(Math.PI*f),38-i,39-i,a*.68,1,phi*.24);
   }
   return;
  }

  for(let i=0;i<4;i++){
   const phi=o.t*.075+i*1.57,spread=55+9*(i%2);
   fit(ctx,'star',o.x+Math.cos(phi)*spread,o.y-45+Math.sin(phi)*38,24,25,a*.62,1,phi*.24);
  }
 }
 function body(g,p,idx,x,y,h,a=1,face=1){
  const im=SPRK.vangogh?.[idx]?.naturalWidth?SPRK.vangogh[idx]:SPR.vangogh;
  if(!im?.naturalWidth)return false;
  const w=h*im.naturalWidth/im.naturalHeight;
  g.save();g.translate(x,y);if(face<0)g.scale(-1,1);g.globalAlpha*=a;
  g.drawImage(im,-w*.46,-h,w,h);g.restore();return true;
 }
 function pose(p){
  if(!SPR.vangogh?.naturalWidth)return false;
  const t=p.t||0;
  if(p.state==='ult'){
   body(ctx,p,t<42?1:2,0,0,120,1);
   fit(ctx,'star',57+12*Math.sin(t*.058),-91+7*Math.cos(t*.047),27,27,unit(t,2,14)*.79,1,t*.028);
  }else if(p.cast==='vgcrows'){
   body(ctx,p,t<6?1:2,0,0,119,1);
   if(t>=2&&t<20)fit(ctx,t<11?'crow-rise':'crow-flat',39,-52,62,59,artFade({t,life:22},2,5),1,t*.044);
  }else if(p.cast==='vgsun'){
   body(ctx,p,t<8?1:2,0,0,116,1);
   fit(ctx,'flower',31,-54+(t>8?10:0),54,66,1,1,-.17-t*.014);
  }else if(p.cast==='vgnight'){
   body(ctx,p,t<6?1:2,0,0,118,1);
   fit(ctx,'star',53+7*t/16,-91,23,25,.54,1,t*.049);
  }else if(p.cast==='vgvortex'){
   body(ctx,p,t<8?1:2,0,0,120,1);
   fit(ctx,'ribbon',53+t*.9,-86+9*Math.sin(t*.12),51,34,unit(t,1,10)*.76,1,.06);
  }else return false;
  return true;
 }
 function windup(g){
  for(const p of G.players){
   if(p.cls!=='vangogh'||p.state!=='cast')continue;
   if(p.cast==='vgcrows'&&p.t<2){
    const x=cl(p.x+d(p)*(hkLv(p,'vgcrows')>=2?340:260),30,W-30),y=cl(p.y+83*pilot(p),GT,GB);
    stripe(g,{x:p.x,y:p.y,a:d(p),r:Math.abs(x-p.x)},.50,amber,flightHalf,(o,u)=>lerp(o.y,y,u));
   }
   if(p.cast==='vgnight'&&p.t<6){
    // Guests do not have the other side's raw controls; authored anchor is replicated on release.
    if(NET.role==='guest'&&p!==ME)continue;
    const o=placeNight(p);footprint(g,o.x,o.y,R_RANGE,1.8,.4,mint);
   }
   if(p.cast==='vgvortex'&&p.t<10)footprint(g,vortexX(p),p.y,hkLv(p,'vgvortex')>=3?320:220,1.6,.46,azure);
  }
 }
 function filmF(p,c,g){
  const u=c.progress, x=p.x,y=p.y-(p.z||0),face=d(p),a=unit(u,0,.14)*(1-unit(u,.88,1));
  const sweep=ease(unit(u,.15,.70));
  // The body sprite already holds a brush. Animate only its paint; drawing another
  // prop through the wrist here would give him a second brush in the same hand.
  const rise=unit(u,0,.26);
  fit(g,'star',x+face*(32+31*rise),y-105+19*rise,28,28,a*.74,face,u*.87);
  if(sweep>0)fit(g,'ribbon',x+face*(56+63*sweep),y-70+27*sweep,168,86,a*sweep,face,-.30+.43*sweep);
  if(u>.35){
   const f=ease(unit(u,.35,.87)),cx=x+face*(65+64*f),cy=y-45-14*f;
   fit(g,'spiral',cx,cy,113,95,a*f,face,u*2.26);
   for(let i=0;i<4;i++)fit(g,'star',cx+Math.cos(u*5+i*1.57)*34,cy+Math.sin(u*5+i*1.57)*29,25,25,a*f*.71,face,u*4+i);
  }
 }
 function filmU(p,c,g){
  if(c.slot!=='ult')return;
  const u=c.progress,fade=unit(u,0,.16)*(1-unit(u,.9,1)),face=d(p);
  g.save();g.globalAlpha*=fade;
  g.fillStyle='#202e5d';g.fillRect(0,0,960,540);
  const matte=images['blue-hour'];
  if(matte.naturalWidth){
   const m=Math.max(960/matte.naturalWidth,540/matte.naturalHeight),w=matte.naturalWidth*m,h=matte.naturalHeight*m;
   g.drawImage(matte,(960-w)/2,(540-h)/2,w,h);
  }
  const tip=ease(unit(u,.17,.75)),x0=480-face*230,high=250;
  for(let i=0;i<9;i++){
   const q=i/9;if(q>tip)continue;
   const lean=Math.sin(q*3.85+.35),spread=unit(tip,q,q+.16);
   fit(g,'ribbon',x0+face*(137+q*625),high-159*lean,241,108,.69*spread,face,-.28+.65*q);
   if(i%2===0)fit(g,'star',x0+face*(126+q*640),high-156*lean,87,88,spread*.83,1,.2+tip*.84+i*.34);
  }
  const bx=505+face*23,by=487;
  body(g,p,u<.43?1:2,bx,by,261,1,face);
  fit(g,'star',bx+face*(133+34*tip),by-190-32*(1-tip),59,55,unit(tip,0,.35)*.81,face,.38+tip*.52);
  for(let i=0;i<6;i++){
   const s=unit(u,.5+i*.033,.93);
   if(s>0)fit(g,'star',bx+face*(75+i*46+36*s),by-209-i*20-49*s,45+i%2*10,47+i%2*10,
      unit(s,0,.25)*(.85-.42*s),1,.22+s*.96);
  }
  g.restore();
 }
 function cinemaSound(c){
  if(!AC)return;
  if(c.slot==='beam'){
   noise(.37,.28,1330,1.2,'bandpass',.06,.17,591);
   tone('sine',150,83,.26,.22,.12,.12,.035);
   arp([440,666,987,780],.075,.16,.14,'triangle',.24,.15);
  }else{
   pad([185,277,370],1.34,.19,'sine',.15,.36,.17);
   noise(.59,.18,2050,.93,'bandpass',.22,.15,650);
   arp([370,494,659,987,1175],.089,.32,.15,'triangle',.47,.21);
   tone('sine',176,120,.46,.17,1.05,.15,.08);
  }
 }
 function install(){
  document.addEventListener('DOMContentLoaded',()=>{
    for(const [id] of CLASSES.vangogh.sk)if(!CST.includes(id))CST.push(id);
  },{once:true});
  HKD.crows.foreground=frontCrows;HKD.sflower.foreground=bloom;
  HKD.night.foreground=skyFront;HKD.vortex.foreground=vortexFront;
  HERO_ACT_POSE.vangogh=pose;
  CINE_PROFILE.vangogh={beam:.87,ult:1.63};
  CINE_F_LOCAL.vangogh=filmF;CINE_ART.vangogh=filmU;filmU.sound=cinemaSound;
  Object.assign(HERO_SFX,{
   'vg-wing':()=>{noise(.24,.25,1810,1.26,'bandpass',0,.12,780);noise(.13,.22,3480,2.0,'bandpass',.09,.06,1820);},
   'vg-plant':()=>{noise(.16,.17,1020,1.2,'bandpass',0,.12,375);tone('triangle',292,451,.18,.12,.05,.09);},
   'vg-seed':()=>tone('triangle',577,198,.12,.12,0,.10,.027),
   'vg-lay':()=>{noise(.19,.14,1480,1.37,'bandpass',0,.13,951);arp([391,523,698],.038,.15,.13,'sine');},
   'vg-root':()=>{tone('sine',303,156,.16,.12,0,.16);noise(.095,.14,1250,1.2,'bandpass',.018,.095,570);},
   'vg-stir':()=>{noise(.42,.24,965,1.2,'bandpass',0,.11,295);tone('sine',196,76,.39,.14,.02,.10,.024);},
   'vg-splash':()=>{noise(.21,.31,1760,1.07,'bandpass',0,.14,422);tone('triangle',253,109,.20,.16,.02,.10,.032);},
   'vg-star':()=>tone('sine',908,502,.13,.11,0,.09,.012),
   'vg-resolve':()=>arp([262,330,494],.049,.16,.12,'sine')
  });
  for(const [en,cn] of [
   [kit.ud,'在前方画出固定星带，按住上或下可转弯。只击中仍在星带中的敌人，并恢复自身生命。'],
   [kit.sig.desc,'普攻命中时最多留下六道笔触，吸引附近敌人向中心移动并造成持续伤害。'],
   [kit.sk[0][4],'化作乌鸦掠过麦田；按住上或下可斜飞。'],
   [kit.sk[1][4],'给附近队友护盾，种下一株只向正面射击的向日葵。'],
   [kit.sk[2][4],'在脚下画出固定的治疗星空。按住上或下可挂到相应方向靠近你的笔触上。'],
   [kit.sk[3][4],'画出固定的油彩漩涡：外缘吸附、内核持续伤害，最后爆发。'],
   [kit.sk[0][6][0],'水平飞行 260，途中无敌；对飞过的区域造成 6 点基础伤害'],
   [kit.sk[0][6][1],'水平飞行 340，伤害提高到 8'],[kit.sk[0][6][2],'乌鸦在落点附近额外啄击三次'],
   [kit.sk[1][6][0],'给予队友 8 点护盾，持续 3 秒；向日葵每半秒射出 4 点基础伤害的种子'],
   [kit.sk[1][6][1],'向日葵持续 8 秒，伤害提高到 5'],[kit.sk[1][6][2],'种两株向日葵'],
   [kit.sk[2][6][0],'持续 5 秒，范围内队友每半秒恢复 1.3 生命'],
   [kit.sk[2][6][1],'每半秒回复 1.95 生命'],[kit.sk[2][6][2],'普通敌人首次踏入时定身 1.5 秒，首领有抗性'],
   [kit.sk[3][6][0],'吸附 1.5 秒；内核每四分之一秒造成 3 点基础伤害；最后爆发 16 点'],
   [kit.sk[3][6][1],'最终爆发提高到 22 点'],[kit.sk[3][6][2],'扩大吸附外缘'],
   [kit.tips[0],'让乌鸦斜飞，穿过危险那一侧。'],[kit.tips[1],'让向日葵朝向你想封锁的路线。'],
   [kit.tips[2],'把治疗星空挂在普通攻击留下的笔触上，可以远程支援队友。'],
   [rPvp,'范围内友方每半秒恢复 0.52 生命，持续 5 秒；按住上或下可挂到你对应方向附近的笔触。']
  ]){I18N.s[en]=cn;I18N_LC.set(en.toLowerCase(),cn);}
 }
 const basics={},specs={L1:['jab',.37,115],L2:['sweep',.43,124],H:['heavy',.42,100],HC:['heavy',.42,100]};
 function warmBasics(){return ['jab','sweep','heavy'].map(k=>basics[k]||=sharedArt('spr/vangogh-'+k+'.webp')).every(im=>im.naturalWidth);}
 function basicFrame(p){
  const a=p.atk,b=specs[a?.id],im=b&&basics[b[0]];
  return p.state==='atk'&&im?.naturalWidth&&p.t>=a.a0&&p.t<=a.a1+3?[im,b[1],b[2]]:null;
 }
 return {basicFrame,warmBasics,ready,kit,casts,ult,install,windup,rPvp,swamp,groundCrows,roots,seed,night,vortexGround};
})();
