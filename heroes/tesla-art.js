/* Tesla: copper grounding, phase relay and longwave induction. Rendering only. */
const TS_ART=(()=>{
 'use strict';
 const pi=Math.PI, tau=pi*2, clip=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,u)=>a+(b-a)*u;
 const smooth=(t,a,b)=>{const u=clip((t-a)/(b-a));return u*u*(3-2*u);};
 const cyan='#a7e6f0', copper='#e2ab72', violet='#b9a2fb', ivory='#fff4ce';
 const fade=(o,up=3,down=8)=>clip((o.t+1)/up)*clip((o.life-o.t)/down);
 const atlas=k=>FXI['ts-auth-'+k];
 // Fixed visual staging; the native ownership point and targeting range stay unchanged.
 const towerStageX=x=>x+(x>=220?-124:124);
 function art(g,k,x,y,mw,mh,a=1,rot=0,d=1){
  const im=atlas(k);if(!im?.naturalWidth||a<.01||mw<=0||mh<=0)return false;
  const s=Math.min(mw/im.naturalWidth,mh/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;
  g.save();g.translate(x,y);g.rotate(rot);g.scale(d,1);g.globalAlpha*=clip(a);g.drawImage(im,-w/2,-h/2,w,h);g.restore();return true;
 }
 function sprite(g,k,x,y,h,a=1,rot=0,d=1,ox=.5){
  const im=atlas('pose-'+k);if(!im?.naturalWidth||a<.01)return false;
  const w=h*im.naturalWidth/im.naturalHeight;
  g.save();g.translate(x,y);g.rotate(rot);g.scale(d,1);g.globalAlpha*=clip(a);g.drawImage(im,-w*ox,-h,w,h);g.restore();return true;
 }
 function line(g,c,w,...v){g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.strokeStyle=c;g.lineWidth=w;g.stroke();}
 function ell(g,x,y,rx,ry,col,w=1,fill=null){
  if(rx<=0||ry<=0)return;g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);
  if(fill){g.fillStyle=fill;g.fill();}if(col){g.lineWidth=w;g.strokeStyle=col;g.stroke();}
 }
 function lane(g,x,y,x2,h,a,col=cyan){
  if(Math.abs(x2-x)<3||a<.02)return;
  const l=Math.min(x,x2),w=Math.abs(x2-x),y1=Math.max(GT,y-h),y2=Math.min(GB,y+h);
  if(y2<=y1)return;
  g.save();g.globalAlpha*=a;
  const d=g.createLinearGradient(0,y1,0,y2);d.addColorStop(0,col+'4a');d.addColorStop(.50,col+'07');d.addColorStop(1,col+'4a');
  g.fillStyle=d;g.fillRect(l,y1,w,y2-y1);g.setLineDash([7,5]);
  line(g,col,1.1,l,y1,l+w,y1);line(g,col,1.1,l,y2,l+w,y2);g.restore();
 }
 // The painted sprite is tiled into short arcs; no full-street image stretch.
 function arc(g,x,y,xx,yy,phase,a=1,h=14){
  const dx=xx-x,dy=yy-y,L=Math.hypot(dx,dy);if(L<5||a<.02)return;
  const r=Math.atan2(dy,dx),count=Math.max(1,Math.ceil(L/91));
  g.save();g.translate(x,y);g.rotate(r);g.globalAlpha*=clip(a);
  const width=L/count;
  line(g,cyan+'71',1.45,0,0,L,0);
  for(let i=0;i<count;i++){const drift=Math.sin(phase*.7+i*1.7);art(g,'arc',(i+.5)*width,drift*3,width+12,h*2*(.93+.1*drift),.83,drift*.09,i%2?-1:1);}
  g.restore();
 }
 function ultArtTime(p){
  const t=p.t||0,stage=typeof G!=='undefined'&&G.pvp&&HULT.tesla?.pvpStage;
  return stage?(t<=stage.fireAt?t*42/stage.fireAt:42+(t-stage.fireAt)*36/(stage.recoveryAt-stage.fireAt)):t;
 }
 function posed(g,p){
  const t=p.state==='ult'?ultArtTime(p):p.t||0,face=p.face||1;let k,h=120,r=0,a=.5;
  if(p.state==='ult'&&t<=64){k=t<30?'raise':'conduct';h=t<30?104:125;r=-.05+.08*smooth(t,15,34);a=.50;}
  else if(p.state==='cast'){
   if(p.cast==='tpwire'&&t<18){k='wire';h=106;r=.04+.13*smooth(t,3,6)-.15*smooth(t,12,17);a=.48;}
   else if(p.cast==='tpcoil'&&t<17){k='coil';h=94;r=.04-.06*smooth(t,6,15);}
   else if(p.cast==='tpcage'&&t<15){k='cage';h=119;r=-.055+.09*smooth(t,5,12);}
   else if(p.cast==='tpray'&&t<51){k='ray';h=119;r=-.05+.11*smooth(t,4,28)-.11*smooth(t,30,38);}
  }
  if(!k)return false;
  const sy=p.sy||1,sx=clip(2-sy,.78,1.25);
  g.save();g.scale(1/sx,1/sy);const drawn=sprite(g,k,0,0,h,1,r*face,1,a);g.restore();return drawn;
 }
 function trace(g,o){const u=o.t/o.life,a=fade(o,1,9);
  const pts=o.pts||[];for(let i=0;i+1<pts.length;i+=2){const [sourceX,y]=pts[i],[xx,yy]=pts[i+1];
   const x=o.a===5&&o.life===18?towerStageX(sourceX):sourceX;
   const linger=.65+.35*Math.cos(u*pi*.9+i);arc(g,x,y,xx,yy,o.t+i*7,a*linger,o.a===1?26:17);
   art(g,'arc',xx,yy,36+(1-u)*28,32,a*.59,(i+1)*1.55);
  }
 }
 function contact(g,o){const u=clip(o.t/o.life),a=fade(o,1,9),n=o.a===4?6:4;
  for(let i=0;i<n;i++){
   const r=i*tau/n+o.a*.53,u2=u*(22+7*(i%2));
   art(g,'arc',o.x+Math.cos(r)*u2,o.y+Math.sin(r)*u2,27+(1-u)*15,15,a*(i%2?.68:1),r);
  }
 }
 function wireSegment(g,x,y,xx,yy,alpha,range,t){
  const a=Math.atan2(yy-y,xx-x),len=Math.hypot(xx-x,yy-y);if(len<2)return;
  const k=Math.hypot(Math.sin(a),1.4*Math.cos(a))||1, half=range/k;
  g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=alpha;
  g.lineCap='round';line(g,cyan+'23',half*2,0,0,len,0);
  g.setLineDash([6,7]);line(g,cyan+'b4',1,0,-half,len,-half);line(g,cyan+'b4',1,0,half,len,half);
  g.setLineDash([]);g.restore();
  const hot=Math.pow(1-((t%26+26)%26)/26,3);
  arc(g,x,y-12,xx,yy-14,t,.34+.55*hot,18+hot*12);
 }
 function coilAnchor(g,o){
  const p=o.by;if(!p||p.state!=='cast'||p.cast!=='tpcoil'||p.t>=8)return;
  const a=fade(o,2,1),q=p.face||1;
  ell(g,o.x,o.y+1,19,7,copper+'d6',1.25,'#25182994');
  g.save();g.globalAlpha*=a;g.setLineDash([4,4]);
  line(g,cyan+'af',1.2,p.x+14*q,p.y,o.x,o.y);g.setLineDash([]);g.restore();
  art(g,'coil',o.x,o.y-11,30,27,.55*a);
 }
 function coil(g,o){
  const p=o.by;if(!p)return;const a=fade(o,5,14),d=Math.hypot(o.x-p.x,o.y-p.y),radius=30+(G.pvp?PT.w*.3:0);
  if(d<520)wireSegment(g,o.x,o.y,p.x,p.y,a*.57,radius,o.t);
  else{
   // A slack/offline tether never looks like the still-live damaging rail.
   g.save();g.globalAlpha*=a*.48;g.setLineDash([3,7]);line(g,copper,1,o.x,o.y-5,p.x,p.y-5);g.restore();
  }
  if(o.a>=3)wireSegment(g,o.x,o.y,o.x+Math.cos(o.b)*150,o.y+Math.sin(o.b)*55,a*.42,radius,o.t);
  ell(g,o.x,o.y+2,23,9,copper+'ba',1.3,'#171923b2');
 }
 function coilFront(g,o){
  const a=fade(o,3,16),joint=Math.pow(1-o.t%26/26,5);
  art(g,'coil',o.x,o.y-33,75,75,a,0);
  if(o.b||o.a===3)art(g,'arc',o.x,o.y-58,47,22,a*.51,o.b);
  if(joint>.2)art(g,'arc',o.x,o.y-47,43+joint*30,30,a*joint,-.4);
 }
 function cageGround(g,o){
  const p=o.by;if(!p)return;
  // R pulse tests a rectangular street-depth band, not the oval cage silhouette.
  const a=fade(o,5,13),w=G.pvp?95+PT.w*.4:70,y=G.pvp?55:40;
  lane(g,p.x-w,p.y,p.x+w,y,a*.42,copper);
  if(o.a>=3&&o.life-o.t<=29)ell(g,p.x,p.y,160+(G.pvp?PT.w*.4:0),72,copper+'b0',1.5);
 }
 function cageFront(g,o){
  const p=o.by;if(!p)return;const a=fade(o,5,13),t=o.t,r=Math.pow(1-t%21/21,4),yy=p.y-p.z;
  art(g,'cage',p.x,yy-53,114+10*r,117+6*r,a);
  const k=clip((o.life-t-1)/20);
  art(g,'arc',p.x-41,yy-55,37,30,r*a*.7,-1.44*k);
  art(g,'arc',p.x+40,yy-36,37,30,r*a*.59,1.2*k);
 }
 function immune(g,p,k){
  // Replace the generic invulnerability bubble only when Tesla's own
  // apparatus is already readable, never when immunity came from a dodge.
  if(!(p.state==='ult'||G.hk.some(o=>o.kind==='cage'&&o.by===p&&!o.dead)))return false;
  const y=p.y-p.z;
  for(const d of [-1,1])art(g,'arc',p.x+d*31,y-8,22+7*k,14,.48+.35*k,d*.46,d);
  return true;
 }
 function charge(g,p,prog,a=1){
  const d=p.face||1,x=p.x+d*43,y=p.y-p.z-58,k=smooth(prog,.1,.70);
  art(g,'lens',x,y,59+k*33,35+k*11,a,-.20+.20*k,d);
  const h=(1-k)*19+5;
  for(let i=0;i<3;i++){
   const theta=prog*(3.3+i*.55)+i*tau/3;
   art(g,'arc',x+d*(19+Math.cos(theta)*h),y+Math.sin(theta)*(9+6*k),24+k*12,19+k*4,a*(.25+.40*k),theta);
  }
 }
 function rayGuide(g,o){
  const p=o.by;if(!p||p.state!=='cast'||p.cast!=='tpray'||p.t>=30)return;
  lane(g,p.x,p.y,p.face>0?W:0,o.r,fade(o,6,1)*(.36+.44*smooth(p.t,0,29)),violet);
 }
 function ray(g,o){
  if(o.by?.cls!=='tesla')return;
  const first=o.t<7,w=first?o.b+10:o.b,x=first?(o.px??o.x):o.x,yy=o.y-(o.z||0)-55,d=o.a||1,edge=d>0?W:0;
  const a=fade(o,1,13),strong=first?1:.51;
  if(first||o.life>20)lane(g,x,o.y,edge,w,a*strong*.56,violet);
  arc(g,o.x,yy,edge,yy,o.t*2,a*strong,first?49:23);
  art(g,'lens',o.x,yy,79,46,a,d===1?0:.10,d);
 }
 function nativeU(g,p){
  const t=ultArtTime(p);if(t>=42)return;const d=p.face||1,k=smooth(t,4,40),x=p.x+d*(23+10*k),y=p.y-p.z-19-34*k;
  art(g,'case',x,y,68+k*15,45+k*9,clip((t+1)/5),.15*d*(1-k),d);
  if(t>=23){art(g,'tower',x,y-18-24*k,45+k*20,35+k*58,smooth(t,23,40)*.63);art(g,'arc',x,y-35-30*k,49,31,.5*k,t*.11);}
 }
 function towerGround(g,o){
  const a=fade(o,7,14)*.55,r=AUTO_TARGET_RANGE,ry=r/1.6;
  g.save();g.beginPath();g.rect(0,GT,W,GB-GT);g.clip();
  g.globalAlpha*=a;g.setLineDash([8,8]);ell(g,o.x,o.y,r,ry,copper+'af',1.6);
  g.setLineDash([]);ell(g,o.x,o.y,34,12,copper,1.4,'#27333588');g.restore();
  // Persistent hardware belongs behind fighters, even when an opponent
  // walks through its visual stage point. Leave the pulse/arc above.
  const h=46+193*smooth(o.t,0,12);
  art(g,'tower',towerStageX(o.x),o.y-h*.5,163,h,fade(o,2,16));
 }
 function towerFront(g,o){
  const t=o.t,k=smooth(t,0,12),a=fade(o,2,16),h=46+193*k;
  const x=towerStageX(o.x);
  const wave=t>=48 ? (t%24) : 24;
  const glow=(1-wave/24)**3;
  art(g,'arc',x,o.y-h+19,93-35*glow,33,a*(.25+.65*glow),-.12);
 }
 function localF(p,c,g){
  const v=clip(c.progress),a=smooth(v,0,.17)*(1-.35*smooth(v,.83,1));
  charge(g,p,v,a);
 }
 function cinema(p,c,g){
  if(c.slot!=='ult')return;
  const t=clip(c.progress),lift=smooth(t,.07,.63),up=smooth(t,.45,.83),pulse=smooth(t,.68,.81)*(1-smooth(t,.86,1));
  const im=atlas('stage');
  if(im?.naturalWidth){
   const s=Math.max(960/im.naturalWidth,540/im.naturalHeight)*(1+.075*lift),w=im.naturalWidth*s,h=im.naturalHeight*s;
   g.drawImage(im,480-w*.5-25*lift,270-h*.5+10*lift,w,h);
  }
  const shadow=g.createLinearGradient(0,0,960,0);shadow.addColorStop(0,'#110f2fc0');shadow.addColorStop(.57,'#11153008');shadow.addColorStop(1,'#080e25b0');
  g.fillStyle=shadow;g.fillRect(0,0,960,540);
  // Rack/case in front of young conductor. Observatory stem stays independent.
  const ax=222+125*lift,ay=532-32*lift,tx=728-169*lift,ty=525-9*lift,h=128+323*up;
  sprite(g,t<.37?'raise':'conduct',ax,ay,302+18*lift,1,-.06+.025*lift,1,.54);
  art(g,'case',ax+51,ay-42,125,92,1-.82*up,-.12+.15*lift);
  art(g,'tower',tx,ty-h*.5,225,h,smooth(t,.19,.52),.02-.03*lift);
  if(up>.01){
   const crown=ty-h+47, floor=ty-4;
   arc(g,tx,crown,tx-80*up,-52,Math.round(t*75),.46+.35*pulse,35+26*pulse);
   arc(g,tx,crown,tx+230*up,crown-27-145*up,Math.round(t*83),.29+.45*pulse,25+18*pulse);
   arc(g,tx,crown,tx-180*up,crown+38-120*up,Math.round(t*61),.22+.55*pulse,27+16*pulse);
   ell(g,tx,floor,36+277*up,9+32*up,cyan+'3c',1.3);
  }
  const foot=g.createLinearGradient(0,467,0,540);
  foot.addColorStop(0,'#110e2b00');foot.addColorStop(1,'#070919bc');g.fillStyle=foot;g.fillRect(0,467,960,73);
 }
 cinema.sound=c=>{if(!AC)return;
  if(c.slot==='beam'){
   tone('triangle',186,347,.27,.12,.07,.28,.03);tone('sine',427,738,.34,.12,.18,.23,.061);
   tone('triangle',865,1076,.15,.09,.51,.26,.015);tone('sine',277,47,.12,.12,.69,.25,.012);
  }else{
   tone('sine',78,35,1.27,.22,.04,.15,.105);tone('triangle',148,248,.99,.14,.26,.31,.09);
   tone('sine',481,584,.79,.11,.47,.25,.09);tone('triangle',976,373,.33,.12,1.29,.28,.04);
   noise(.30,.21,2200,1.1,'highpass',1.44);
  }
 };
 const sounds={
  'ts-wire':()=>{tone('triangle',792,245,.13,.16);tone('sine',221,113,.16,.12,.06);},
  'ts-coil':()=>{noise(.095,.22,3900,.9,'highpass');tone('triangle',200,317,.28,.19,.04);},
  'ts-cage':()=>{tone('triangle',209,123,.28,.17);tone('sine',708,336,.15,.10,.08);},
  'ts-bite':()=>{noise(.055,.17,4900,1,'highpass');tone('triangle',875,590,.082,.13);},
  'ts-charge':()=>{tone('sine',144,624,.40,.14,0,.38,.04);},
  'ts-ray':()=>{noise(.195,.26,2470,1,'bandpass');tone('triangle',682,125,.28,.19);},
  'ts-release':()=>{noise(.12,.19,1600,1,'bandpass');tone('sine',146,81,.26,.18);},
  'ts-mount':()=>{noise(.14,.22,982,.9,'bandpass');tone('sine',91,54,.4,.19);tone('triangle',389,293,.3,.16,.09);},
  'ts-tower':()=>{tone('triangle',506,339,.12,.13);tone('sine',339,170,.16,.12,.04);},
  'ts-ac':()=>{tone('triangle',734,814,.11,.13);tone('triangle',794,633,.13,.11,.09);}
 };
 return {profile:{beam:.83,ult:1.87},posed,trace,contact,coilAnchor,coil,coilFront,cageGround,cageFront,immune,charge,rayGuide,ray,nativeU,towerGround,towerFront,localF,cinema,sounds};
})();
