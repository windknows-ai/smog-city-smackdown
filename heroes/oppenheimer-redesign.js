'use strict';

/* A fictional observatory: light, stored motes and staged reveal. No real-world hardware. */
const OP_ART=(()=>{
 const keys=['thread','iris','post','veil','star','mote','journal','shutter','trail','observatory'];
 const images=Object.fromEntries(keys.map(k=>{const im=new Image();im.decoding='async';im.src='fx/oppenheimer-'+k+'.webp';return [k,im];}));
 const ready=()=>keys.every(k=>images[k].naturalWidth>0);
 const gold='#ffbf82',orange='#ea9b70', pale='#fff0bc', violet='#c3a1f3';
 const paint={thread:1,cell:2,veil:3,nova:4,stage:5,contact:6};
 const sig=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
 const t01=(n,a,b)=>sig((n-a)/(b-a));
 const ease=t=>t*t*(3-2*t);
 const dir=p=>p.face<0?-1:1;
 const aim=p=>Number(!!p.inp?.held.down)-Number(!!p.inp?.held.up);
 const ahead=(p,dx)=>clamp(p.x+dir(p)*dx,35,W-35);
 const emit=(p,x,y,opt)=>hkFx({kind:'new-star',by:p,x,y,...opt});
 function field(p,x,y,r,at,b,phase,dmg,extra){
  return emit(p,x,y,{r,a:at,b,z:phase,life:at+15,tick:o=>{
   if(!live(p)||o.t!==at)return;
   hkArea(p,x,y,r,{dmg,kb:3,stun:17,el:'energy',...extra},null,r*.54);
   sfx(b===paint.cell?'op-chime':b===paint.nova?'op-release':'op-rings',.86+phase*.03);
  }});
 }
 function thread(p,y,lv){
  const d=dir(p),vy=aim(p)*3.0,x=p.x+d*23;
  hkShot(p,'new-star',{x,y,z:29,r:33,a:d,b:paint.thread,px:x,py:y,vy,vx:d*(lv>=2?15:12),life:42,pierce:true,
   onHit:(o,e)=>{
    const before=e.hp,ward=e.barrier||0;
    hkHit(p,e,{dmg:15+(lv>=2?4:0),el:'energy',kb:3,stun:14,opMote:true});
    if(e.hp<before||(e.barrier||0)<ward){
     emit(p,e.x,e.y,{b:paint.contact,z:e.z||0,life:16,a:d});sfx('op-hit');
    }
   }});
 }
 const slots={
  opquark:{at:7,dur:20,fn:(p,lv)=>{
   thread(p,p.y,lv);if(lv===3)thread(p,clamp(p.y+64,GT,GB),lv);
   sfx('op-thread');
  }},
  oporbit:{at:8,dur:23,fn:(p,lv)=>{
   for(let i=0;i<(lv===3?4:3);i++)
    field(p,ahead(p,77+i*96),p.y,69,16+i*19,paint.cell,i,lv>=2?18:14,{opMote:true});
   sfx('op-plot');
  }},
  opveil:{at:6,dur:18,move:true,fn:(p,lv)=>{
   const x=p.x,y=p.y,r=lv===3?106:83;
   const ward=p.barrier||0,nextWard=Math.min(25,ward+4+lv*2);
   if(nextWard>ward){
    p.barrier=nextWard;p.barrierT=Math.max(p.barrierT||0,180);
    hkFx({kind:'new-screen',by:p,x:p.x,y:p.y,z:p.z,a:3,r:31,life:180,tick:o=>{
     o.x=p.x;o.y=p.y;o.z=p.z;if(!live(p)||p.barrier<=0)o.dead=true;
    }});
   }
   hkDash(p,ahead(p,-110),y);
   emit(p,x,y,{r,b:paint.veil,a:dir(p),life:129,tick:o=>{
    for(const e of foes(p))if(Math.hypot(e.x-x,(e.y-y)*1.85)<=r)pinE(e,o,90,90);
   }});
   sfx('op-veil');
  }},
  opnova:{at:9,dur:25,fn:(p,lv)=>{
   const m=p.scienceMotes||0;p.scienceMotes=0;
   field(p,ahead(p,148),p.y,lv>=2?166:142,34,paint.nova,m,25+m*(lv===3?7:5),{kb:7});
   sfx('op-commit');
  }}
 };
 const ult={pvpStage:{fireAt:9,recoveryAt:138,lockFrames:126,
  contains:(p,q)=>((q.x-ahead(p,150))/(199+fw(q)*.4))**2+((q.y-p.y)/(199*.54))**2<=1},tick(p,T,fire){
  if(!fire)return;
  const stage=p.ultTok?.stage,origin=stage?.origin||p,x=ahead(origin,150),y=origin.y;
  for(let i=0;i<3;i++){
   const beat=28+i*42;
   const ring=field(p,x,y,89+i*55,beat,paint.stage,i,22+T*4,{ult:true,kb:3+i*2,noMeter:true});
   if(!stage)continue;
   const native=ring.tick;
   ring.tick=o=>{
    if(o.t!==beat||G.ultStage!==stage)return;
    native(o);
    if(i===2)closeUltStage(p);
   };
  }
  sfx('op-open');
 }};
 const passive={
  authoredCastPulse:()=>true,
  reset:p=>{p.scienceMotes=0;},
  tick(p){if(p.scienceMotes>0)hkBadge(p,'new-motes',(o,q)=>{o.a=q.scienceMotes||0;});},
  hit(p,e,a,d,blocked){
   // The spell hit carries its origin even in PvE, where no per-cast PvP token is used.
   if(d>0&&!blocked&&a.opMote&&!a.sig)p.scienceMotes=Math.min(3,(p.scienceMotes||0)+1);
  }
 };
 function fit(g,k,x,y,w,h,a=1,face=1,r=0){
  const im=images[k];if(!im?.naturalWidth||a<=0)return false;
  const s=Math.min(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*s,ih=im.naturalHeight*s;
  g.save();g.translate(x,y);if(face<0)g.scale(-1,1);if(r)g.rotate(r);g.globalAlpha*=a;
  g.drawImage(im,-iw/2,-ih/2,iw,ih);g.restore();return true;
 }
 function stage(g){g.beginPath();g.rect(0,GT,W,GB-GT);g.clip();}
 function line(g,points,style,a=1,w=1.2,dash=[]){
  if(!points.length||a<=0)return;
  g.save();g.globalAlpha*=a;g.strokeStyle=style;g.lineWidth=w;g.setLineDash(dash);
  g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);
  g.stroke();g.restore();
 }
 function ring(g,x,y,rx,ry,a,col,fill=false){
  if(a<=0)return;
  g.save();stage(g);g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=1.2;g.setLineDash(fill?[]:[9,7]);
  g.beginPath();g.ellipse(x,y,Math.max(1,rx),Math.max(1,ry),0,0,7);g.stroke();g.restore();
 }
 function footprint(o){
  if(o.b===paint.thread||o.b===paint.contact)return;
  const a=artFade(o,3,12),c=o.b===paint.veil?violet:o.b===paint.stage?[orange,gold,pale][o.z|0]:gold;
  const activated=o.b!==paint.veil&&o.t>=o.a;
  const extent=o.r+(o.b===paint.veil?0:G.pvp?PT.w*.4:0);
  const y=o.r*(o.b===paint.veil?1/1.85:.54);
  ring(ctx,o.x,o.y,extent,y,a*(activated?.81:o.b===paint.veil?.49:.69),c,activated);
  ctx.save();stage(ctx);
  if(o.b===paint.veil){
   ctx.beginPath();ctx.ellipse(o.x,o.y,o.r,y,0,0,7);ctx.clip();
   fit(ctx,'veil',o.x,o.y,o.r*2,90,a*.66,o.a,.09*Math.sin(o.t*.039));
  }else if(o.b===paint.cell){
   fit(ctx,'trail',o.x,o.y+7,98,28,a*.37,1,.06*o.z);
  }else if(o.b===paint.nova){
   fit(ctx,'veil',o.x,o.y+2,161,69,a*.48);
  }else if(o.b===paint.stage){
   const f=t01(o.t,0,o.a);
   for(let j=0;j<5;j++){
    const phi=j*Math.PI*2/5+o.z*.22;
    fit(ctx,'mote',o.x+Math.cos(phi)*extent*.88,o.y+Math.sin(phi)*y*.88,24,30,a*(.36+.31*f),1,phi);
   }
  }
  ctx.restore();
 }
 function scatter(g,x,y,t,a,w=85){
  for(let i=0;i<7;i++){
   const phi=i*2.47+.31,dx=Math.cos(phi)*(12+t*w),dy=Math.sin(phi)*(10+t*33);
   fit(g,i%2?'trail':'mote',x+dx,y+dy-Math.sin(Math.PI*t)*39,43-2*i,41-2*i,a*(.83-i*.074),dx<0?-1:1,phi-t*1.36);
  }
 }
 function foreground(o){
  const a=artFade(o,2,12),x=o.x,y=o.y,tag=o.b,d=o.a<0?-1:1;
  if(tag===paint.thread){
   const dx=x-(o.px??x),dy=y-(o.py??y),r=Math.atan2(dy*d,Math.max(1,Math.abs(dx))),Y=y-o.z;
   fit(ctx,'thread',x-d*17,Y,95,48,a,d,r);
   fit(ctx,'mote',x+d*9,Y,27,25,a*.82,d,r);
   return;
  }
  if(tag===paint.contact){scatter(ctx,x,y-o.z-47,sig(o.t/o.life),a*.77,42);return;}
  if(tag===paint.veil){
   // Cloud stays in the retreat lane. Actual shield hardware is separately attached to caster.
   fit(ctx,'veil',x,y-21,105,57,a*.46,d,.11*Math.sin(o.t*.04));return;
  }
  const t=t01(o.t,0,o.a),lit=o.t>=o.a,tail=t01(o.t,o.a,o.life);
  if(tag===paint.cell){
   const lift=-27-13*t;
   fit(ctx,'post',x,y+lift,59+15*t,88+13*t,a*(lit?.92:.60+.36*t),1,.08*Math.sin(o.z+t*1.7));
   fit(ctx,'mote',x,y+lift-21,30+20*t,39+13*t,a*.88,1,t*.65);
   if(lit)scatter(ctx,x,y-26,tail,a*.85,69);
  }else if(tag===paint.nova){
   fit(ctx,'iris',x,y-38,91+23*t,105+21*t,a*(lit?.56:.87),1,.18*t);
   fit(ctx,'star',x,y-52,45+43*t,40+43*t,a,1,.15+t*.45);
   for(let i=0;i<o.z;i++){
    const u=t*.9+i*2.09;
    fit(ctx,'mote',x+Math.cos(u)*(51-35*t),y-53+Math.sin(u)*25,33,33,a*(.92-.37*tail),1,u);
   }
   if(lit)scatter(ctx,x,y-45,tail,a,o.r*.75);
  }else if(tag===paint.stage){
   // Only the next unresolved stage owns a large aperture on the actor layer.
   const remaining=(G.hk||[]).some(e=>e!==o&&e.by===o.by&&e.kind==='new-star'&&e.b===paint.stage&&e.x===x&&e.y===y&&!e.dead&&e.t<e.a&&e.a<o.a);
   if(remaining)return;
   const r=o.z|0,scale=60+19*r+28*t;
   fit(ctx,'shutter',x-scale*.65,y-53,scale*.72,102+14*r,a*.82,1,-.48+t*.65);
   fit(ctx,'shutter',x+scale*.65,y-53,scale*.72,102+14*r,a*.82,-1,.48-t*.65);
   fit(ctx,'star',x,y-69,scale,scale,a*(.58+.40*t),1,.43*t+r*.54);
   if(lit)scatter(ctx,x,y-52,tail,a*.98,o.r*.61);
  }
 }
 function shell(o){
  const p=o.by;if(!p||p.barrier<=0)return;
  const a=artFade(o,3,21),x=p.x+dir(p)*25,y=p.y-p.z-fh(p)*.58;
  fit(ctx,'iris',x,y,72,91,a*.88,dir(p),.24*Math.sin(o.t*.038));
 }
 function markers(o){
  const p=o.by,n=sig(o.a|0,0,3);
  if(!p||!n||p.hp<=0)return;
  const x=p.x-dir(p)*24,y=p.y-(p.z||0)-43;
  fit(ctx,'journal',x,y,37,42,.92,dir(p),.20);
  for(let i=0;i<n;i++){
   const t=-.8+i*.83+Math.sin(o.t*.023)*.16;
   fit(ctx,'mote',x+Math.cos(t+.4)*20,y-11+Math.sin(t)*23,23,23,.86,1,.50+t);
  }
 }
 function body(g,p,idx,x,y,h,a=1,face=1){
  const im=SPRK.oppenheimer?.[idx]?.naturalWidth?SPRK.oppenheimer[idx]:SPR.oppenheimer;
  if(!im?.naturalWidth)return false;
  const w=h*im.naturalWidth/im.naturalHeight;
  g.save();g.translate(x,y);if(face<0)g.scale(-1,1);g.globalAlpha*=a;
  g.drawImage(im,-w*.465,-h,w,h);g.restore();return true;
 }
 function pose(p){
  if(!SPR.oppenheimer?.naturalWidth)return false;
  const t=p.t||0;
  if(p.state==='ult'){
   body(ctx,p,t<39?1:2,0,0,120);
   fit(ctx,'mote',41,-61,43,49,t01(t,0,22)*.85,1,.26+t*.05);
  }else if(p.cast==='opquark'){
   body(ctx,p,t<7?1:2,0,0,121);
   fit(ctx,'thread',38+Math.max(0,t-7)*3,-60,67,36,t01(t,2,8)*.94,1,.12);
  }else if(p.cast==='oporbit'){
   body(ctx,p,t<8?1:2,0,0,120);
   fit(ctx,'journal',34,-54-18*Math.sin(satT(t)*2.6),48,60,t01(t,0,5),1,-.32+.05*t);
  }else if(p.cast==='opveil'){
   body(ctx,p,t<6?1:0,0,0,118);
   fit(ctx,'veil',-14,-54,97,80,.65,1,.62-t*.049);
  }else if(p.cast==='opnova'){
   body(ctx,p,t<8?1:2,0,0,121);
   if(!pvpCinematicView())fit(ctx,'star',43,-57,59,66,t01(t,0,9)*.83,1,t*.051);
  }else return false;
  return true;
 }
 const satT=t=>sig(t/22);
 function forewarn(g){
  for(const p of G.players){
   if(p.cls!=='oppenheimer'||p.state!=='cast')continue;
   if(p.cast==='oporbit'&&p.t<8){
    for(let i=0;i<(hkLv(p,'oporbit')>=3?4:3);i++)ring(g,ahead(p,77+i*96),p.y,69+(G.pvp?PT.w*.4:0),69*.54,.25+p.t*.026,gold);
   }
   if(p.cast==='opnova'&&p.t<9){
    const r=hkLv(p,'opnova')>=2?166:142;ring(g,ahead(p,148),p.y,r+(G.pvp?PT.w*.4:0),r*.54,.36,orange);
   }
  }
 }
 function localF(p,c,g){
  const u=c.progress,a=t01(u,0,.16)*(1-t01(u,.88,1)),d=dir(p),x=p.x,y=p.y-(p.z||0),m=ease(t01(u,.14,.76));
  // Keep the aperture alongside the caster at ground level; at the
  // street boundary the visual rolls inward instead of occluding the caster.
  const room=d>0?W-x:x,side=room>=120?d:-d;
  const xx=clamp(x+side*(80+16*m),43,W-43),yy=y-14-8*Math.sin(m*Math.PI);
  fit(g,'iris',xx,yy,78,85,a,d,-.38+.60*m);
  fit(g,'star',xx+d*11,yy-7,57+13*m,55+16*m,a*t01(u,.18,.52),d,.27+u*.57);
  const packet=(G.hk||[]).find(o=>o.kind==='new-motes'&&o.by===p);
  const stored=sig(p.scienceMotes??packet?.a??0,0,3);
  for(let i=0;i<stored;i++){
   const phi=-.9+i*1.83+u*3.18,r=52-41*m;
   fit(g,'mote',xx+Math.cos(phi)*r,yy+Math.sin(phi)*r*.62,43,41,a,d,phi*.39);
  }
  if(u>.47)scatter(g,xx,yy,t01(u,.47,.99),a*.56,40);
 }
 function cinema(p,c,g){
  if(c.slot!=='ult')return;
  const u=c.progress,a=t01(u,0,.15)*(1-t01(u,.91,1)),d=dir(p),cx=491+d*151,cy=270;
  g.save();g.globalAlpha*=a;
  g.fillStyle='#302747';g.fillRect(0,0,960,540);
  const b=images.observatory;
  if(b.naturalWidth){
   const k=Math.max(960/b.naturalWidth,540/b.naturalHeight),w=b.naturalWidth*k,h=b.naturalHeight*k;
   g.drawImage(b,(960-w)/2,(540-h)/2,w,h);
  }
  const f=ease(t01(u,.20,.81));
  for(let i=0;i<3;i++){
   const v=ease(t01(u,.16+i*.17,.47+i*.17)),r=119+54*i+46*v;
   fit(g,'shutter',cx-r,cy-17+12*i,145+i*15,249-i*14,.82-.14*i,1,-.36-v*.62-i*.13);
   fit(g,'shutter',cx+r,cy-17+12*i,145+i*15,249-i*14,.82-.14*i,-1,.36+v*.62+i*.13);
   for(let j=0;j<4;j++){
    const phi=j*Math.PI*.5+i*.73+v;
    fit(g,'mote',cx+Math.cos(phi)*r*.77,cy+Math.sin(phi)*r*.43,49,51,v*(.91-i*.13),1,phi*.81);
   }
  }
  fit(g,'star',cx,cy,107+81*f,93+89*f,.82+.17*f,1,.22+f*.48);
  body(g,p,u<.44?1:2,467-d*49,501,256,1,d);
  if(u>.34)scatter(g,cx,cy,f,a*1.18,129);
  g.restore();
 }
 function cinemaSound(c){
  if(!AC)return;
  if(c.slot==='beam'){
   tone('sine',216,145,.28,.17,.04,.13,.036);
   arp([322,407,553,788],.071,.15,.16,'triangle',.19,.13);
   noise(.18,.14,1920,1.14,'bandpass',.42,.13,800);
  }else{
   pad([165,220,329],1.42,.23,'sine',.16,.37,.18);
   arp([414,558,652,895,1017],.108,.29,.15,'triangle',.38,.22);
   for(let i=0;i<3;i++)noise(.19,.12,930+290*i,1.3,'bandpass',.35+.25*i,.10,1750);
  }
 }
 function install(){
  HKD['new-star'].draw=footprint;
  HKD['new-star'].foreground=foreground;
  const old=HKD['new-screen'].draw;HKD['new-screen'].draw=o=>o.a===3&&o.by?.cls==='oppenheimer'?shell(o):old(o);
  HKD['new-motes'].draw=markers;
  HERO_ACT_POSE.oppenheimer=pose;
  CINE_PROFILE.oppenheimer={beam:.89,ult:1.65};
  CINE_F_LOCAL.oppenheimer=localF;CINE_ART.oppenheimer=cinema;cinema.sound=cinemaSound;
  Object.assign(HERO_SFX,{
   'op-thread':()=>{noise(.16,.21,1850,1.45,'bandpass',0,.08,2730);tone('sine',541,756,.16,.11,.023,.092);},
   'op-hit':()=>tone('triangle',695,499,.11,.11,0,.07),
   'op-plot':()=>arp([355,482,624],.043,.13,.13,'sine'),
   'op-chime':()=>{tone('sine',412,716,.15,.15,0,.091); noise(.09,.11,1894,1.1,'bandpass',.01,.07,1180);},
   'op-veil':()=>{noise(.34,.21,1020,1.28,'bandpass',0,.15,2100);tone('triangle',191,442,.16,.12,.04,.081);},
   'op-commit':()=>pad([233,350,467],.41,.16,'triangle',.07,.14,.011),
   'op-release':()=>{noise(.29,.29,677,1.28,'bandpass',0,.10,1840);tone('sine',171,94,.24,.22,.011,.10,.034);},
   'op-open':()=>arp([255,321,397],.07,.16,.16,'sine'),
   'op-rings':()=>{tone('triangle',314,590,.22,.20,0,.12,.024);noise(.24,.20,870,1.17,'bandpass',.05,.08,1872);}
  });
 }
 const basics={},specs={L1:['jab',.48,117],L2:['sweep',.45,120],H:['heavy',.45,103],HC:['heavy',.45,103]};
 function warmBasics(){return ['jab','sweep','heavy'].map(k=>basics[k]||=sharedArt('spr/oppenheimer-'+k+'.webp')).every(im=>im.naturalWidth);}
 function basicFrame(p){
  const a=p.atk,b=specs[a?.id],im=b&&basics[b[0]];
  return p.state==='atk'&&im?.naturalWidth&&p.t>=a.a0&&p.t<=a.a1+3?[im,b[1],b[2]]:null;
 }
 return {basicFrame,warmBasics,slots,ult,passive,ready,forewarn,install};
})();
