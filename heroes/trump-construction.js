/* Trump's fictional construction kit: a guided route, returning tool, barrier, target stamp and fixed site. */
const TRUMP_VIS=(()=>{
 const images=Object.fromEntries(['ready','push','throw','brace','stamp-pose','foreman','wall','tower','debris','gavel','stamp','contract','control'].map(k=>{
   const i=new Image();i.decoding='async';i.src='fx/trump-'+k+'.webp';return [k,i];
 }));
 // Dedicated body silhouettes. Gameplay reach and animation event frames stay original.
 const basics={
   'gavel-ready':[.52,1.02],'gavel-jab':[.39,1.00],'gavel-backhand':[.55,.93],
   'gavel-charge':[.54,1.27],'gavel-slam':[.40,.92],'gavel-recover':[.51,1.01]
 };
 function basicKey(p){
   if(p.state==='charge')return 'gavel-charge';
   const a=p.atk;
   if(p.state!=='atk'||!a||!['L1','L2','L3','L4','H','HC','SL'].includes(a.id))return null;
   const heavy=['H','HC','SL'].includes(a.id);
   return p.t<a.a0?(heavy?'gavel-charge':a.id==='L2'?'gavel-backhand':'gavel-ready'):
     p.t<=a.a1+2?(heavy?'gavel-slam':'gavel-jab'):'gavel-recover';
 }
 let basicImages;
 function warmBasics(){ return basicImages ||= Object.fromEntries(Object.keys(basics).map(k=>[k,sharedArt('fx/trump-'+k+'.webp')])); }
 function basicFrame(p){
   const key=basicKey(p);if(!key)return null;
   const im=warmBasics()[key];
   if(!im.naturalWidth)return null;
   const [pivot,scale]=basics[key];
   return {key,im,pivot,scale};
 }
 const profile={beam:.72,ult:1.66},Q_X=40,Q_Y=40,E_Y=40,PULL_X=260,PULL_Y=90,WALL_EDGE=46,U_NEAR=220,U_WALL_X=70,U_WALL_Y=110;
 const sat=v=>Math.max(0,Math.min(1,v));
 const ease=v=>{const t=sat(v);return t*t*(3-2*t);};
 const gavelContact=(o,e)=>Math.abs(e.x-o.x)<fw(e)*.5+14&&Math.abs(e.y-o.y)<E_Y&&Math.abs((e.z||0)+fh(e)*.5-o.z)<fh(e)*.5+14;
 const vital=e=>(e.hp||0)+(e.barrier||0)+(e.tileHp||0)+(e.shield||0)+(e.ward||0);
 const fx=(p,r,x,y,life,data={})=>hkFx({kind:'tr-gesture',by:p,x,y,z:p.z,a:p.face,r,life,pvpRound:G.pvp?.round,...data});
 function paint(g,k,x,y,w,h,a=1,d=1,rot=0,crop=false){
   const i=images[k];if(!i?.complete||!i.naturalWidth||a<=0)return false;
   const s=crop?Math.max(w/i.naturalWidth,h/i.naturalHeight):Math.min(w/i.naturalWidth,h/i.naturalHeight),ww=i.naturalWidth*s,hh=i.naturalHeight*s;
   g.save();g.globalAlpha*=a;g.translate(x,y);g.scale(d,1);if(rot)g.rotate(rot);
   g.drawImage(i,-ww/2,-hh/2,ww,hh);g.restore();return true;
 }
 function figure(g,k,x,y,h,d=1,shear=0){
   const i=images[k];if(!i?.complete||!i.naturalWidth)return false;
   const w=i.naturalWidth*h/i.naturalHeight,ax={ready:.50,push:.48,throw:.44,brace:.47,'stamp-pose':.46,foreman:.44}[k];
   g.save();g.translate(x,y);g.scale(d,1);if(shear)g.transform(1,0,shear,1,0,0);
   g.drawImage(i,-w*ax,-h,w,h);g.restore();return true;
 }
 function poseKey(p){
   if(p.state==='ult')return p.t<16?'ready':p.t<68?'foreman':'ready';
   if(p.state!=='cast')return null;
   switch(p.cast){
     case 'trbull':return 'push';
     case 'trgavel':return p.t<4?'ready':p.t<15?'throw':'ready';
     case 'trwall':return p.t<4?'ready':p.t<17?'brace':'ready';
     case 'trfired':return p.t<3?'ready':p.t<16?'stamp-pose':'ready';
   }
   return null;
 }
 function pose(g,p){
   const basic=basicFrame(p);
   if(basic){
     const h=SPR_H*basic.scale,w=basic.im.naturalWidth*h/basic.im.naturalHeight;
     g.drawImage(basic.im,-w*basic.pivot,-h,w,h);return true;
   }
   const k=poseKey(p);if(!k)return false;
   const n=p.t||0;
   return figure(g,k,0,1+Math.sin(n*.33)*(k==='push'?2:.7),SPR_H*(k==='push'?.91:k==='brace'?.94:1),1,k==='push'?.08+Math.sin(n*.36)*.025:0);
 }
 function ground(g,l,r,top,bot,a,d=1,blue=false){
   if(a<=0||r<=l||bot<=top)return;
   const w=r-l,h=bot-top,x=(l+r)/2,y=(top+bot)/2;
   g.save();g.beginPath();g.rect(l,top,w,h);g.clip();
   // Keep the exact dashed footprint distinct from feathered painted debris.
   const grade=g.createLinearGradient(l,top,r,top);
   const clr=blue?'rgba(109,168,187,':'rgba(235,165,70,';
   grade.addColorStop(0,'transparent');grade.addColorStop(.045,clr+'.23)');
   grade.addColorStop(.48,clr+'.30)');grade.addColorStop(.955,clr+'.23)');
   grade.addColorStop(1,'transparent');
   g.globalAlpha*=a;g.fillStyle=grade;g.fillRect(l,top,w,h);
   for(let i=0;i<3;i++){
     paint(g,blue?'contract':'debris',x+d*(i-1)*w*.035,top+(i+.53)*h/3,w*.82,h/3*.93,i===1?.48:.35,d);
   }
   g.restore();
 }
 function pre(g,p){
   if(p.state!=='cast'||p.cast!=='trbull'||p.t>(hkLv(p,'trbull')>=3?30:20))return;
   const targetHalf=G.pvp?PT.w*.5:0,lane=Q_X+targetHalf,x=p.x+(p.face||1)*lane,l=Math.min(x,p.x),r=Math.max(x,p.x);
   const top=Math.max(GT,p.y-Q_Y),bot=Math.min(GB,p.y+Q_Y);
   ground(g,l,r,top,bot,.54,p.face);
   vfxRangeRect(l,r,top,bot,'#f2cc91',.56);
 }
 function gavel(g,o){
   const d=Math.sign(o.a)||1,returns=o.t>=24,a=artFade(o,1,8),y=o.y-o.z,k=o.t*(returns?.36:.25)*d;
   paint(g,'debris',o.x-d*(returns?24:16),y+4,returns?114:94,24,a*(returns?.52:.64),d,returns?-.16:.07);
   paint(g,'gavel',o.x,y,82,42,a,d,k);
 }
 function wall(g,o,top){
   const a=artFade(o,9,15),d=o.b||1,h=132*ease((o.t+1)/11),l=Math.max(0,o.x-PULL_X),r=Math.min(W,o.x+PULL_X);
   if(top){paint(g,'wall',o.x,o.y-h*.47,135,Math.min(126,h),a,d);return;}
   const t=Math.max(GT,o.y-PULL_Y),b=Math.min(GB,o.y+PULL_Y);
   ground(g,l,r,t,b,a*.32,d,true);
   vfxRangeRect(l,r,t,b,'#a9c6cc',a*.44);
   ground(g,o.x-WALL_EDGE,o.x+WALL_EDGE,t,b,a*.74,d);
   vfxRangeRect(o.x-WALL_EDGE,o.x+WALL_EDGE,t,b,'#ebc386',a*.58);
   if(o.a>=3&&o.t>o.life-26)vfxRangeOval(o.x,o.y,140+(G.pvp?PT.w*.4:0),63,'#ffbe7e',a*.57);
 }
 function mark(g,o){
   const e=o.tg;if(!e||!live(e))return;
   const a=artFade(o,4,2),u=sat(o.t/o.life),x=e.x+(o.by?.face||1)*28,y=e.y-e.z-fh(e)*.36;
   paint(g,'contract',x,y,57,41,a*.84,1,-.24);
   paint(g,'stamp',x+5,y-13-13*(1-u),38,30,a*.94,1,-.25+(1-u)*.16);
   g.save();g.globalAlpha*=a;
   g.fillStyle='#291d20';g.fillRect(x-18,y+19,36,4);
   g.fillStyle=u>.77?'#ffb981':'#ee7e70';g.fillRect(x-17,y+20,34*(1-u),2);
   g.restore();
 }
 function towerGround(g,o){
   const a=artFade(o,5,20),x=o.x,y=o.y,r=AUTO_TARGET_RANGE,ry=r/1.6;
   if(o.t<=40){
     // Both bands exist only in the active auto-target ellipse. Keep near material under bodies.
     g.save();g.beginPath();g.ellipse(x,y,r,ry,0,0,Math.PI*2);g.clip();
     ground(g,Math.max(0,x-r),Math.min(W,x+r),GT,GB,a*.20,1,true);
     ground(g,Math.max(0,x-U_NEAR),Math.min(W,x+U_NEAR),GT,GB,a*.58,1);
     vfxRangeRect(x-U_NEAR,x+U_NEAR,GT,GB,'#ffcf93',a*.72);
     g.restore();
     vfxRangeOval(x,y,r,ry,'#b7cbce',a*.47);
   }else{
     const t=Math.max(GT,o.y-U_WALL_Y),b=Math.min(GB,o.y+U_WALL_Y);
     ground(g,x-U_WALL_X,x+U_WALL_X,t,b,a*.38,1);
     vfxRangeRect(x-U_WALL_X,x+U_WALL_X,t,b,'#e2b876',a*.44);
     tower(g,o,false);
   }
 }
 function tower(g,o,foreground=true){
   // The tower can fall in front; once it settles the fighters stay readable.
   if(foreground!==(o.t<=40))return;
   const a=artFade(o,5,20),k=ease(Math.min(o.t,40)/40);
   const y=o.y-125-(1-k)*385;
   paint(g,'tower',o.x,y,154,263,a,1,0);
 }
 function event(g,o,top){
   const a=artFade(o,1,9),t=o.t/o.life,d=o.a||1,x=o.x,y=o.y-o.z;
   if(o.r===5&&!top){
     g.save();g.beginPath();g.ellipse(o.x,o.y,AUTO_TARGET_RANGE,AUTO_TARGET_RANGE/1.6,0,0,Math.PI*2);g.clip();
     ground(g,o.x-U_NEAR,o.x+U_NEAR,GT,GB,a*.73,1);g.restore();
     return;
   }
   if(!top)return;
   if(o.r===1){paint(g,'debris',x+d*(15+t*25),y-5-t*9,132,51,a,d,-.08);return;}
   if(o.r===2){paint(g,'debris',x+d*t*28,y-46,91,32,a,d,o.b?.24:-.24);return;}
   if(o.r===3){paint(g,'debris',x,y-28-t*19,151,61,a,d,.18);return;}
   if(o.r===4){
     paint(g,'contract',x-d*t*30,y-49-t*11,105,65,a,d,-.22-t*.44);
     paint(g,'stamp',x+d*t*20,y-53,87,64,a*.91,d,.23);
     return;
   }
   if(o.r===5){paint(g,'debris',x,y-14-kc(t)*19,323,94,a*.63,d,0);return;}
   if(o.r===6)paint(g,'debris',x+d*(13+t*24),y-42,94+19*o.b,42+12*o.b,a,d,-.14);
 }
 const kc=t=>Math.sqrt(Math.max(0,t));
 function localF(p,cue,g=ctx){
   const t=cue.progress,d=p.face||1,a=Math.sin(Math.PI*t),m=cue.reducedMotion?.45:1;
   const x=p.x+d*38,y=p.y-p.z-50,impact=ease((t-.24)/.54);
   paint(g,'contract',x,y+4,107,67,a*.95,d,.16-m*.10*impact);
   paint(g,'stamp',x+d*8,y-20-(1-impact)*52*m,81,77,a,d,-.24+.22*impact*m);
   if(impact>.75)paint(g,'debris',x+d*15,y+3,94,26,a*(impact-.75)*1.9,d,-.10);
 }
 function cinema(p,cue,g=ctx){
   if(cue.slot==='beam'){localF(p,cue,g);return;}
   const t=cue.progress,a=Math.min(ease(t/.12),ease((1-t)/.17)),m=cue.reducedMotion?.45:1;
   g.save();g.globalAlpha*=a;g.fillStyle='#221e2a';g.fillRect(0,0,W,H);
   paint(g,'control',W/2,H/2,W,H,1,1,0,true);
   const k=ease((t-.29)/.50),hand=ease((t-.18)/.38);
   figure(g,hand>.36?'foreman':'ready',355+hand*14*m,H+9,343,1,.055*hand*m);
   paint(g,'contract',533,421,265,133,.83,1,-.25+.14*hand*m);
   paint(g,'tower',773,(cue.reducedMotion?245:170)+k*112*m,153+k*22*m,222, k*.92,1,0);
   paint(g,'debris',768,373,238,67,k*.66,1,-.18);
   g.restore();
 }
 cinema.sound=cue=>{
   if(typeof AC==='undefined'||!AC||AC.state!=='running'||!master||!SET.vol)return;
   if(cue.slot==='beam'){noise(.12,.11,2102,1.4,'bandpass',0,.1,1130);tone('triangle',333,105,.12,.21,.23,.1);}
   else{tone('sine',96,144,.55,.23,.09,.2);noise(.34,.19,728,.88,'bandpass',.29,.22,1950);arp([174,261,349],.09,.24,.15,'triangle',.49,.34);}
 };
 const sounds={
  'tr-gavel-light':()=>{noise(.057,.16,1840,1.24,'bandpass',0,.045,820);tone('triangle',372,155,.071,.15);},
  'tr-gavel-heavy':()=>{noise(.123,.19,1490,1.15,'bandpass',0,.1,620);tone('triangle',210,73,.143,.24);},
  'tr-step':()=>{tone('triangle',191,84,.09,.17);noise(.078,.21,737,1.3,'bandpass',0,.11,460);},
  'tr-brake':()=>{noise(.19,.31,982,.89,'bandpass',0,.19,316);tone('sine',116,66,.14,.26);},
  'tr-gavel':()=>{tone('triangle',313,552,.18,.17);noise(.12,.14,1220,1.3,'bandpass',0,.1,2420);},
  'tr-gavel-contact':()=>{tone('triangle',480,212,.09,.19);noise(.08,.17,1550,1.3,'bandpass',0,.075,640);},
  'tr-return':()=>{tone('triangle',647,282,.13,.17);noise(.095,.14,1650,1.5,'bandpass',.01,.12,820);},
  'tr-wall':()=>{noise(.17,.22,1190,1.5,'bandpass',0,.11,510);tone('triangle',224,145,.18,.19,.045,.12);},
  'tr-book':()=>{noise(.16,.12,2555,1.7,'bandpass',0,.09,4010);tone('triangle',474,323,.10,.15,.04,.22);},
  'tr-stamp':()=>{tone('triangle',214,109,.14,.26);noise(.075,.21,1110,1.8,'bandpass',0,.12,392);},
  'tr-tower':()=>{tone('sine',116,45,.31,.36);noise(.25,.26,568,.85,'bandpass',.02,.16,261);}
 };
 return {images,profile,Q_X,Q_Y,E_Y,PULL_X,PULL_Y,WALL_EDGE,U_NEAR,U_WALL_X,U_WALL_Y,vital,fx,gavelContact,basicFrame,basicKey,warmBasics,poseKey,pose,pre,gavel,wall,mark,tower,towerGround,event,localF,cinema,sounds};
})();
