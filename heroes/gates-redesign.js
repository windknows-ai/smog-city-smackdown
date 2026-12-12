'use strict';

/* Two physical windows leave a linked route. All production FX use released wire ids. */
const GATES_ART=(()=>{
 const names=['sender','receiver','crt','cartridge','drive','disk','capsule','cable','shards','lever','workroom'];
 const img=Object.fromEntries(names.map(k=>{const im=new Image();im.decoding='async';im.src='fx/gates-'+k+'.webp';return [k,im];}));
 const ready=()=>names.every(k=>img[k].naturalWidth>0);
 const mint='#a6ebc7', green='#60c994', amber='#ecc582', blue='#7aabff';
 const sat=x=>clamp(x,0,1),part=(x,l,r)=>sat((x-l)/(r-l)),smooth=x=>x*x*(3-2*x);
 const left=p=>p.face<0?-1:1;
 const steer=p=>Number(!!p.inp?.held.down)-Number(!!p.inp?.held.up);
 const xClamp=x=>clamp(x,40,W-40),yClamp=y=>clamp(y,GT+10,GB);
 const routeY=78,reach=300;
 const windowPair=p=>(G.hk||[]).filter(o=>o.kind==='window'&&o.by===p&&!o.dead&&(o.b===1||o.b===2));
 const emit=(p,kind,x,y,params)=>hkFx({kind,by:p,x,y,...params});
 function endpoint(p,x,y,life,lv,b){
  return emit(p,'window',xClamp(x),yClamp(y),{life,a:lv,b});
 }
 function transfer(o,out,q,shield,friendly){
  const face=q.face||1;
  const landed=friendly?out.x+face*30:out.x;
  emit(o.by,'window',o.x,o.y,{tg:q,b:3,a:face,px:landed,py:out.y,life:17,r:shield?1:0});
  q.x=landed;q.y=out.y;
 }
 function neighbour(p){
  if(!p.inp?.held.up||p.inp?.held.down)return null;
  const pair=windowPair(p);
  if(pair.length!==2)return null;
  const local=pair.sort((a,b)=>targetDistance(p,a)-targetDistance(p,b))[0];
  if(targetDistance(p,local)>105)return null;
  return {local,remote:pair[1]};
 }
 const regular=e=>!e.isP&&!hugeE(e)&&!e.mini&&!e.elite;
 function restrict(e,T,installer=false){
  if(e.isP){stunP(e,installer?T*2:T,true);return;}
  e.stun=Math.max(e.stun|0,T);e.rooted=Math.max(e.rooted|0,T);e.state='hurt';e.t=0;
  if(regular(e))e.skStunUntil=Math.max(e.skStunUntil||0,G.frame+T);
 }
 function attached(o){
  const q=o.tg;
  if(!live(q)){o.dead=true;return;}
  o.x=q.x;o.y=q.y;o.z=q.z||0;
 }
 const slots={
  gtwindow:{at:4,dur:14,fn:(p,lv)=>{
   const T=lv>=2?360:240;
   G.hk=(G.hk||[]).filter(o=>!(o.kind==='window'&&o.by===p));
   const A=endpoint(p,p.x,p.y,T,lv,1),B=endpoint(p,p.x+left(p)*reach,p.y+steer(p)*routeY,T,lv,2);
   A.px=B.x;A.py=B.y;B.px=A.x;B.py=A.y;
   const protectedOnce=new WeakSet(),sentOnce=new WeakSet();
   for(const [start,out] of [[A,B],[B,A]])start.tick=w=>{
    if(out.dead)return;
    for(const q of allies(w.by)){
     if(q.hp<=0||Math.abs(q.x-w.x)>=26||Math.abs(q.y-w.y)>=24||G.frame-(q.winF||-99)<=40)continue;
     q.winF=G.frame;
     q.ghosts?.push({x:q.x,y:q.y,z:q.z,face:q.face,life:12,lean:0,cyc:q.cyc});
     const fresh=q!==w.by&&!protectedOnce.has(q),willShield=fresh&&q.barrier<6;
     if(fresh){protectedOnce.add(q);supportBarrier(q,6);}
     transfer(w,out,q,willShield,true);
     q.inv=Math.max(q.inv,10);sfx('gt-through');
    }
    if(w.a>=3)for(const e of foes(w.by)){
     if(!live(e)||bossy(e)||hasWakeArmor(e)||sentOnce.has(e)||Math.abs(e.x-w.x)>=26||Math.abs(e.y-w.y)>=24||G.frame-(e.winF||-99)<=60)continue;
     sentOnce.add(e);e.winF=G.frame;transfer(w,out,e,false,false);
     if(e.isP)stunP(e,180,true);
     else{
      const duration=regular(e)?90:60;e.stun=Math.max(e.stun|0,duration);e.state='hurt';e.t=0;
      if(regular(e))e.skStunUntil=Math.max(e.skStunUntil||0,G.frame+duration);
     }
    }
   };
   sfx('gt-open');
  }},
  gtbsod:{at:8,dur:16,fn:(p,lv)=>{
   const route=neighbour(p),far=route?.remote;
   const x=far?xClamp(far.x+Math.sign(far.x-route.local.x)*100):p.x+left(p)*100,y=far?.y??p.y;
   const e=hkNear(p,x,y,420);
   if(route){
    emit(p,'bsod',route.local.x,route.local.y,{b:1,px:far.x,py:far.y,life:22});sfx('gt-link');
   }
   if(!e){sfx('gt-miss');hkPop(p,'NO TARGET',blue);return;}
   const list=[e];
   if(lv>=3){const t=hkNear(p,e.x,e.y,220,new Set([e]));if(t)list.push(t);}
   const T=lv>=2?240:180;
   for(const q of list){
    hkHit(p,q,{dmg:lv>=2?14:10,kb:0,stun:T,el:'nature'});restrict(q,T);
    emit(p,'bsod',q.x,q.y,{tg:q,z:q.z||0,px:far?.x??p.x,py:far?.y??p.y,life:q.isP?T/2:T,tick:attached});
   }
   sfx('gt-crash');
  }},
  gtvax:{at:4,dur:14,fn:(p,lv)=>{
   healP(p,lv>=2?20:15);
   const target=nearbyTeammate(p)||p;
   if(target!==p&&lv>=3)healP(target,20);
   grantTeamWard(target,'vaccineT',300,0);
   emit(p,'update',target.x,target.y,{tg:target,b:2,px:p.x,py:p.y,life:15,tick:attached});
   sfx('gt-vax');
  }},
  gtupdate:{at:10,dur:22,fn:(p,lv)=>{
   const T=lv>=3?150:120,d=lv>=3?30:lv>=2?24:18;
   for(const e of autoFoes(p)){
    restrict(e,T,true);
    emit(p,'update',e.x,e.y,{tg:e,z:e.z||0,life:T,tick:attached,end:o=>{
     if(!live(o.tg))return;
     hkHit(o.by,o.tg,{dmg:d,kb:6,knockdown:true,el:'nature',hs:3,shake:4});
     emit(o.by,'update',o.tg.x,o.tg.y,{tg:o.tg,b:1,z:o.tg.z||0,life:23});sfx('gt-install-done');
    }});
   }
   sfx('gt-install');
  }}
 };
 const rebootPoints=p=>{const endpoints=windowPair(p);return endpoints.length===2?endpoints:[p];};
 const rebootContains=(q,x,y)=>!(q.z>49)&&
   Math.hypot((q.x-x)/(REBOOT_R+fw(q)*.4),(q.y-y)/REBOOT_Y)<=1;
 const ult={pvpStage:{
  gatesUltTail:true,fireAt:42,recoveryAt:78,lockFrames:95,
  openingOrigin:(p,pose)=>({...pose,points:rebootPoints(p).map(q=>({x:q.x,y:q.y,b:q.b||0}))}),
  contains:(origin,q)=>origin.points.some(o=>rebootContains(q,o.x,o.y))
 },tick:(p,T,fire)=>{
  if(!fire)return;
  const stage=SRC?.stage?.profile.gatesUltTail?SRC.stage:null;
  const points=stage?.origin.points??rebootPoints(p),hit=new WeakSet();
  points.forEach((q,i)=>emit(p,'reboot',q.x,q.y,{r:REBOOT_R,a:T,b:q.b||0,life:79,pvpRound:G.pvp?.round,tick:o=>{
   const owner=o.by;
   if(!live(owner)||owner.cls!=='gates'){o.dead=true;return;}
   if(o.t!==REBOOT_FIRE)return;
   const valid=!stage||ultPoseTail('gatesUltTail')===stage;
   if(valid&&stage)for(const q of G.players)if(stage.anchors.has(q.uid))lockUltStagePose(q);
   if(valid)hkArea(owner,o.x,o.y,REBOOT_R,{dmg:32+10*(o.a-1),kb:5,stun:34,el:'nature',ult:true,noMeter:true},e=>{
    if(hit.has(e)||!rebootContains(e,o.x,o.y)||(stage&&e.netGone))return false;
    hit.add(e);
    if(!e.isP){e.shield=0;e.ward=0;if(e.elite){e.elite=false;e.dmgK=1;}if(e.affix)e.affix=[];}
    return true;
   },REBOOT_Y);
   if(stage&&i===points.length-1&&G.gatesUltTail===stage)G.gatesUltTail=null;
   sfx('gt-reset');
  }}));
  sfx('gt-arm');
 }};
 function fit(g,k,x,y,w,h,a=1,face=1,r=0){
  const im=img[k];if(!im?.naturalWidth||a<=0)return false;
  const s=Math.min(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*s,ih=im.naturalHeight*s;
  g.save();g.translate(x,y);if(face<0)g.scale(-1,1);if(r)g.rotate(r);g.globalAlpha*=a;
  g.drawImage(im,-iw/2,-ih/2,iw,ih);g.restore();return true;
 }
 function stage(g){g.beginPath();g.rect(0,GT,W,GB-GT);g.clip();}
 function pushLine(g,ps,col,w=1,a=1,dash=[]){
  if(!ps.length||a<=0)return;
  g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash);g.lineCap='round';
  g.beginPath();g.moveTo(...ps[0]);for(let i=1;i<ps.length;i++)g.lineTo(...ps[i]);g.stroke();g.restore();
 }
 function cord(g,x,y,X,Y,t,a=1){
  if(a<=0)return;
  const dx=X-x,dy=Y-y,ang=Math.atan2(dy,dx),length=Math.hypot(dx,dy);
  if(length<1)return;
  const pieces=Math.ceil(length/79);
  for(let i=0;i<pieces;i++){
   const s=(i+.5)/pieces;
   fit(g,'cable',x+dx*s,y+dy*s+2*Math.sin(s*Math.PI),length/pieces*1.23,18,a,1,ang);
  }
  const u=(t%38)/36,f=unitShard(u),px=lerp(x,X,sat(u)),py=lerp(y,Y,sat(u));
  fit(g,'shards',px,py,23,23,a*f,1,.21);
 }
 function unitShard(u){return sat(u*5)*sat((1-u)*5);}
 function pad(g,x,y,a=1){
  g.save();stage(g);
  pushLine(g,[[x-26,y-24],[x+26,y-24],[x+26,y+24],[x-26,y+24],[x-26,y-24]],mint,1.1,a,[7,4]);
  g.restore();
 }
 function windowGround(o){
  if(o.b===3)return;
  const a=artFade(o,4,16);
  pad(ctx,o.x,o.y,a*.57);
  if(o.b===1&&o.px!==undefined){ctx.save();stage(ctx);cord(ctx,o.x,o.y,o.px,o.py,o.t,a*.71);ctx.restore();}
 }
 function door(g,key,x,y,scale,a,d=1,t=0){
  const k=scale*.71;
  fit(g,key,x,y-scale*.44,k,scale,a,d,.014*Math.sin(t*.33));
  if(t>0){
   const f=.58+.35*Math.sin(t*.14);
   fit(g,'shards',x-d*scale*.24,y-scale*.56,scale*.19,scale*.21,f*a,d,.13*Math.sin(t*.21));
  }
 }
 function windowFront(o){
  const a=artFade(o,3,13);
  if(o.b===3){
   const t=sat(o.t/o.life),x=lerp(o.x,o.px,smooth(t)),y=lerp(o.y,o.py,smooth(t));
   fit(ctx,'shards',x,y-30-15*Math.sin(Math.PI*t),44+24*(1-t),53,a,1,t*.48);
   if(o.r)fit(ctx,'cartridge',o.px,o.py-54,32,39,a*.82);
   return;
  }
  const t=part(o.t,0,9),h=113*(.87+.13*t);
  door(ctx,o.b===2?'receiver':'sender',o.x,o.y,h,a,o.b===2?-1:1,o.t);
 }
 function crash(o){
  const a=artFade(o,4,18);
  if(o.b===1){
   cord(ctx,o.x,o.y-32,o.px,o.py-32,o.t*2,a*.84);
   return;
  }
  if(!o.tg)return;
  const q=o.tg,h=fh(q),x=q.x+33*left(q),y=q.y-q.z-h*.56,t=part(o.t,0,11);
  if(o.t<18&&o.px!==undefined&&Math.abs(o.x-o.px)>20){
   const u=smooth(part(o.t,0,11));
   fit(ctx,'shards',lerp(o.px,x,u),lerp(o.py-53,y,u),37,45,a*.8,1,u*.62);
  }
  fit(ctx,'crt',x,y,59,64,a*(.96-.15*t),left(q),.057*Math.sin(o.t*.56)*(1-t));
  if(o.t<10)fit(ctx,'shards',x+10,y-16,42,57,a*(1-t),1,.53);
 }
 function cartridge(o){
  const p=o.by;if(!p||p.hp<=0)return;
  const a=artFade(o,4,20),h=fh(p),f=easeWard(o.t),k=left(p);
  fit(ctx,'cartridge',p.x-k*(25+f*4),p.y-p.z-h*.64-8*(1-f),39-11*f,40-12*f,a*(.95-.20*f),k,.28-.18*f);
 }
 const easeWard=t=>smooth(part(t,8,31));
 function validateTray(g,x,y,t,a,d,large=false){
  const f=sat(t),w=large?114:72,h=large?78:57;
  fit(g,'drive',x,y,w,h,a,d,-.12+.13*f);
  const im=img.drive;
  if(!im?.naturalWidth)return;
  const u=smooth(part(f,.40,.88)),motion=large?37:19;
  // The little cartridge is a physically separate prop entering the actual tray.
  fit(g,'disk',x+d*((large?46:31)-motion*u),y-20+15*u,w*.58,h*.63,a*(1-.70*u),d,-.4+.39*u);
 }
 function update(o){
  const a=artFade(o,3,16),q=o.tg,x=q?.x??o.x,y=(q?.y??o.y)-(q?.z||0),d=q?left(q):1,h=q?fh(q):100;
  if(o.b===2){
   const u=smooth(part(o.t,0,13));
   fit(ctx,'cartridge',lerp(o.px,x-d*24,u),lerp(o.py-63,y-h*.62,u),41,49,a,1,-.41+.41*u);
   return;
  }
  if(o.b===1){
   const u=sat(o.t/o.life);
   fit(ctx,'shards',x,y-h*.52-24*u,88+20*u,78,a,1,-.31+1.38*u);return;
  }
  const f=sat(o.t/o.life), X=x+d*31,Y=y-h*.52;
  validateTray(ctx,X,Y,f,a,d);
  const bar=X-d*14;
  pushLine(ctx,[[bar-13,Y+14],[bar+13,Y+14]],'#15392d',4,a*.95);
  pushLine(ctx,[[bar-13,Y+14],[bar-13+26*f,Y+14]],mint,2,a*.92);
 }
 function restartGround(o){
  const active=o.t>=REBOOT_FIRE,a=artFade(o,5,16),r=o.r+(G.pvp?PT.w*.4:0),y=REBOOT_Y;
  ctx.save();stage(ctx);ctx.beginPath();ctx.ellipse(o.x,o.y,r,y,0,0,7);ctx.clip();
  for(let i=-2;i<=2;i++)fit(ctx,'cable',o.x+i*53,o.y+(i%2?11:-7),108,24,a*(active?.65:.37),1,.35+i*.13);
  ctx.restore();ctx.save();stage(ctx);
  ctx.globalAlpha*=a*(active?.80:.59);ctx.strokeStyle=active?amber:mint;ctx.lineWidth=1.3;ctx.setLineDash(active?[]:[10,6]);
  ctx.beginPath();ctx.ellipse(o.x,o.y,r,y,0,0,7);ctx.stroke();ctx.restore();
  // The stationary cabinet and breakup remain readable without painting over fighters.
  restartProp(o);
 }
 function restartProp(o){
  const active=o.t>=REBOOT_FIRE,a=artFade(o,5,16),t=part(o.t,0,REBOOT_FIRE),x=o.x,y=o.y;
  // Keep hardware and its breakup together beside a standalone self cast;
  // paired-window hardware stays with its own spatial anchor.
  const propX=o.b===0?x+(x>=160?-105:105):x;
  if(!active){
   fit(ctx,'capsule',propX,y-49,92+15*t,113+11*t,a,1,-.08+.085*t);
   pushLine(ctx,[[propX-17,y-39],[propX+17,y-39]],'#173b31',4,a*.88);
   pushLine(ctx,[[propX-17,y-39],[propX-17+34*t,y-39]],mint,2,a);
   return;
  }
  const u=part(o.t,REBOOT_FIRE,o.life);
  for(let i=0;i<5;i++){
   const f=(i-2)*(.4+u),yy=y-15-50*Math.sin(Math.PI*u)+i%2*13;
   fit(ctx,'shards',propX+f*53,yy,110-29*u,101-33*u,a*(.9-i*.095),i%2?-1:1,f*.48);
  }
 }
 function normalBody(g,p,idx,x,y,h,a=1,face=1){
  const im=SPRK.gates?.[idx]?.naturalWidth?SPRK.gates[idx]:SPR.gates;
  if(!im?.naturalWidth)return false;
  const w=h*im.naturalWidth/im.naturalHeight;
  g.save();g.translate(x,y);if(face<0)g.scale(-1,1);g.globalAlpha*=a;
  g.drawImage(im,-w*.46,-h,w,h);g.restore();return true;
 }
 const basicKeys={L1:'jab',L2:'bash',L3:'sweep',H:'heavy',HC:'heavy'};
 const basicMeta={jab:[.44,120],bash:[.47,118],sweep:[.48,117],heavy:[.47,113]};
 const basicImages={};let basicWarm;
 function warmBasics(){
  if(!basicWarm){
   for(const name of Object.keys(basicMeta)){
    const frame=new Image();frame.decoding='async';frame.src='spr/gates-basic-'+name+'.webp';basicImages[name]=frame;
   }
   basicWarm=Promise.allSettled(Object.values(basicImages).map(frame=>frame.decode()));
  }
  return basicWarm;
 }
 function basicKey(p){
  const key=p.state==='atk'&&!p.atk?.air?basicKeys[p.atk?.id]:null;
  return key&&basicImages[key]?.naturalWidth?key:null;
 }
 function basicPose(g,p,key){
  const t=p.t,{a0,a1}=p.atk;
  if((t<a0||t>a1+5)&&normalBody(g,p,t<a0?1:0,0,0,120))return true;
  const frame=basicImages[key],[anchor,h]=basicMeta[key],w=h*frame.naturalWidth/frame.naturalHeight;
  g.drawImage(frame,-anchor*w,-h,w,h);return true;
 }
 function basicTrail(g,p,key){
  const {a0,a1}=p.atk,t=p.t;
  if(key==='jab'||t<a0||t>a1+3)return;
  const fade=1-part(t,a0,a1+4),heavy=key==='heavy',wide=key==='sweep';
  fit(g,'shards',p.x+p.face*(heavy?54:48),p.y-p.z-(heavy?50:67),heavy?59:40,heavy?41:34,fade*.43,p.face,wide ? .26 : -.06);
 }
 function pose(p){
  if(!SPR.gates?.naturalWidth)return false;
  const t=p.t||0;
  if(p.state==='ult'){
   normalBody(ctx,p,t<42?1:2,0,0,122);
   fit(ctx,'lever',45,-53,85,67,part(t,3,17),1,-.17+t*.011);
   return true;
  }
  if(p.cast==='gtwindow'){
   normalBody(ctx,p,t<4?1:2,0,0,117);
   fit(ctx,'shards',42,-60-t*.84,49,48,.77,1,.11*t);
  }else if(p.cast==='gtbsod'){
   normalBody(ctx,p,t<8?1:2,0,0,121);
   fit(ctx,'crt',49,-59,71,74,part(t,0,6),1,.10-t*.011);
  }else if(p.cast==='gtvax'){
   normalBody(ctx,p,t<4?1:2,0,0,117);
   fit(ctx,'cartridge',40+t*.22,-54-12*Math.sin(Math.PI*sat(t/14)),53,58,.86,1,-.17+t*.036);
  }else if(p.cast==='gtupdate'){
   normalBody(ctx,p,t<9?1:2,0,0,121);
   // The actual tray is separate on the ground during the PvP prelude, not another item in his hand.
   if(!pvpCinematicView())validateTray(ctx,38,-38,part(t,0,19),.87,1);
  }else return false;
  return true;
 }
 function preview(g){
  for(const p of G.players){
   if(p.cls!=='gates'||p.cast!=='gtwindow'||p.state!=='cast'||p.t>=4||NET.role==='guest')continue;
   const X=xClamp(p.x+left(p)*reach),Y=yClamp(p.y+steer(p)*routeY),a=.39+p.t*.09;
   pad(g,p.x,p.y,a);pad(g,X,Y,a);
  }
 }
 function localF(p,c,g){
  const u=c.progress,d=left(p),x=p.x,y=p.y-(p.z||0),a=part(u,0,.13)*(1-part(u,.88,1));
  const k=smooth(part(u,.07,.48));
  validateTray(g,x+d*(39+27*k),y-32-10*k,u,a,d,true);
  if(u>.49){
   const f=part(u,.49,1);
   for(let i=0;i<4;i++)fit(g,'shards',x+d*(62+f*31+i*9),y-34-27*Math.sin(Math.PI*f)+i*5,26-2*i,30,a*(1-f*.45),d,u*1.05+i*.53);
  }
 }
 function cinema(p,c,g){
  if(c.slot!=='ult')return;
  const u=c.progress,a=part(u,0,.15)*(1-part(u,.9,1)),d=left(p);
  g.save();g.globalAlpha*=a;g.fillStyle='#132925';g.fillRect(0,0,960,540);
  const matte=img.workroom;
  if(matte.naturalWidth){
   const m=Math.max(960/matte.naturalWidth,540/matte.naturalHeight),w=matte.naturalWidth*m,h=matte.naturalHeight*m;
   g.drawImage(matte,(960-w)/2,(540-h)/2,w,h);
  }
  const paired=windowPair(p).length===2, L=paired?[239,713]:[681],go=smooth(part(u,.36,.80));
  if(paired)cord(g,239,409,713,409,u*74,.55+.32*go);
  for(const [i,x] of L.entries()){
   const lift=smooth(part(u,.20+i*.11,.54+i*.11)), flare=part(u,.43+i*.1,.86+i*.1);
   door(g,i?'receiver':'sender',x,427,207+57*lift,.74+.26*lift,i?-1:1,u*62);
   fit(g,'capsule',x,388-lift*43,155,184,.73+.21*lift,1,-.06+.09*go);
   for(let j=0;j<4;j++)fit(g,'shards',x+(j-1.5)*flare*44,362-87*Math.sin(flare*Math.PI)+j%3*16,59,73,flare*.65,1,flare*(.7+j));
  }
  normalBody(g,p,u<.46?1:2,paired?457:395,489,255,1,d);
  fit(g,'lever',(paired?494:436)+d*85,412-go*10,171,134,.96,d,-.36+go*.43);
  g.restore();
 }
 function cinemaSound(c){
  if(!AC)return;
  if(c.slot==='beam'){
   noise(.21,.21,1290,1.4,'bandpass',.1,.14,540);
   tone('triangle',174,100,.19,.18,.22,.11,.014);
   arp([494,666,830],.071,.15,.19,'sine',.40,.13);
   noise(.16,.22,2780,1.35,'bandpass',.57,.09,1135);
  }else{
   tone('triangle',93,132,.90,.19,.02,.25,.059);
   arp([243,324,480,486,648],.084,.22,.18,'sine',.43,.20);
   for(let i=0;i<3;i++)noise(.22,.25,1080+400*i,1.46,'bandpass',.51+.18*i,.12,510+410*i);
   tone('sine',161,71,.30,.19,1.18,.12,.030);
  }
 }
 const qText='Linked windows teleport allies. Hold Up or Down to bank the receiving end.',eText='Crash one foe. Near a window, hold Up to choose from beyond the opposite exit.';
 const qTip='Aim the receiving window with Up or Down; the inlet stays under your feet.';
 const eTip='Near either end, hold Up and use Blue Screen to target from the opposite exit.';
 const fTip='Forced Update locks its targets at release; damage only lands when the installation completes.';
 function install(){
  // Presentation is ready before the preview/boot callbacks; wire ids wait until all released installers.
  document.addEventListener('DOMContentLoaded',()=>{
   for(const [id] of CLASSES.gates.sk)if(!CST.includes(id))CST.push(id);
  },{once:true});
  HKD.window.foreground=windowFront;
  HERO_ACT_POSE.gates=pose;
  CINE_PROFILE.gates={beam:.88,ult:1.64};CINE_F_LOCAL.gates=localF;CINE_ART.gates=cinema;cinema.sound=cinemaSound;
  Object.assign(HERO_SFX,{
   'gt-frame-tap':()=>{noise(.051,.24,2630,1.44,'bandpass',0,.16,1170);tone('triangle',309,173,.09,.13,.013,.069);},
   'gt-frame-heavy':()=>{noise(.13,.28,979,1.1,'bandpass',0,.19,320);tone('triangle',138,52,.17,.19,.016,.155);},
   'gt-frame-guard':()=>{tone('triangle',395,238,.086,.18,0,.096);noise(.075,.22,2920,1.36,'bandpass',0,.14,1260);},
   'gt-through':()=>{noise(.125,.22,1160,1.28,'bandpass',0,.12,2210);tone('sine',227,750,.11,.17,.015,.072);},
   'gt-open':()=>{tone('triangle',186,290,.18,.17,0,.16);noise(.13,.14,1280,1.18,'bandpass',.033,.075,630);},
   'gt-link':()=>arp([494,740,867],.040,.11,.18,'triangle'),
   'gt-miss':()=>tone('triangle',295,170,.17,.16,0,.12),
   'gt-crash':()=>{noise(.20,.26,2250,1.45,'bandpass',0,.09,670);tone('square',187,87,.15,.075,.02,.10);},
   'gt-vax':()=>{noise(.09,.14,2900,1.41,'bandpass',0,.05,1110);arp([432,514,648],.044,.13,.15,'sine');},
   'gt-install':()=>{noise(.21,.22,980,1.32,'bandpass',.02,.09,410);tone('triangle',262,339,.16,.17,.027,.13);},
   'gt-install-done':()=>{noise(.17,.24,1660,1.27,'bandpass',0,.11,745);tone('triangle',185,84,.21,.14,.02,.10);},
   'gt-arm':()=>arp([220,294,330],.063,.20,.17,'triangle'),
   'gt-reset':()=>{noise(.27,.27,483,1.21,'bandpass',0,.15,1380);tone('triangle',127,75,.25,.19,.013,.14);}
  });
  for(const [en,cn] of [
   [qText,'相连的窗口传送友军。按住上或下可拨动接收端的落点。'],
   [eText,'使一名对手蓝屏。在一个窗口旁按住上，可从另一端外侧寻找目标。'],
   [qTip,'入口留在脚下；按上或下可偏转接收窗口。'],
   [eTip,'在任一窗口旁按住上释放蓝屏，就能从另一端寻找目标。'],
   [fTip,'强制更新释放时锁定范围内的目标，但安装完成时才造成伤害。']
  ]){I18N.s[en]=cn;I18N_LC.set(en.toLowerCase(),cn);}
 }
 return {ready,preview,slots,ult,windowGround,cartridge,crash,update,restartGround,install,qText,eText,qTip,eTip,fTip,warmBasics,basicKey,basicPose,basicTrail};
})();
