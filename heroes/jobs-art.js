/* Jobs: direct manipulation, one marked item, two authored products. No damage in art. */
const JOBS_ART=(()=>{
'use strict';
const PI=Math.PI,TAU=PI*2,sat=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),mix=(a,b,u)=>a+(b-a)*u;
const ramp=(u,a,b)=>{const k=sat((u-a)/(b-a));return k*k*(3-2*k);};
const phase=o=>sat(o.t/o.life),fade=(o,a=3,b=9)=>sat((o.t+1)/a)*sat((o.life-o.t)/b);
const ivory='#f5ede0',ink='#252733',blue='#abd2dd',steel='#a7aeb7',warm='#e8c9ae',white='#fff7ec';
const hash=(i,k)=>{const r=Math.sin(i*12.9898+k*78.233)*43758.5453;return r-Math.floor(r);};
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
function path(g,fn,fill,stroke=null,w=1){g.beginPath();fn(g);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
function shape(g,pts,c,stroke=null,w=1){
 path(g,g=>{g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);if(c)g.closePath();},c,stroke,w);
}
function line(g,c,w,...p){shape(g,p,null,c,w);}
function dot(g,x,y,r,c){if(r>0)path(g,p=>p.arc(x,y,r,0,TAU),c);}
function grad(g,x,y,xx,yy,a){const c=g.createLinearGradient(x,y,xx,yy);for(const [u,x] of a)c.addColorStop(u,x);return c;}
function glow(g,x,y,r,a){const c=g.createRadialGradient(x,y,0,x,y,Math.max(1,r));for(const [u,x] of a)c.addColorStop(u,x);return c;}
function tr(g,x,y,k,a=1,r=0,d=1){g.save();g.translate(x,y);g.rotate(r);g.scale(k*d,k);g.globalAlpha*=sat(a);}
function brackets(g,x,y,w,h,c,ln=1.1){
 for(const d of [-1,1])for(const s of [-1,1])line(g,c,ln,x+d*(w-5),y+s*h,x+d*w,y+s*h,x+d*w,y+s*(h-4));
}
function body(g,key,x,y,h,o={}){
 const im=FXI['jobs-pose-'+key];if(!im?.complete||!im.naturalWidth)return false;
 const w=h*im.naturalWidth/im.naturalHeight;tr(g,x,y,1,o.a??1,o.r??0,o.d??1);
 g.drawImage(im,-w*(o.ax??.50),-h,w,h);g.restore();return true;
}
function material(g,key,x,y,maxW,maxH,a=1,r=0,d=1){
 const im=FXI['jobs-paint-'+key];if(!im?.complete||!im.naturalWidth||a<.01||maxW<=0||maxH<=0)return false;
 const k=Math.min(maxW/im.naturalWidth,maxH/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;
 tr(g,x,y,1,a,r,d);
 g.drawImage(im,-w/2,-h/2,w,h);g.restore();return true;
}
const basics={L1:'tap',L2:'swipe',L3:'press',H:'heavy',HC:'heavy'};
const basicImages={};
const basicMeta={tap:[.47,119],swipe:[.47,118],press:[.51,116],heavy:[.50,112]};
let basicWarm;
function warmBasics(){
 if(!basicWarm){
  for(const name of Object.keys(basicMeta)){
   const im=new Image();im.decoding='async';im.src='spr/jobs-basic-'+name+'.webp';basicImages[name]=im;
  }
  basicWarm=Promise.allSettled(Object.values(basicImages).map(im=>im.decode()));
 }
 return basicWarm;
}
function basicKey(p){
 const key=p.state==='atk'&&!p.atk?.air?basics[p.atk?.id]:null;
 return key&&basicImages[key]?.naturalWidth?key:null;
}
function basicPose(g,p,key){
 if(p.t<p.atk.a0||p.t>p.atk.a1+5){if(body(g,'trim',0,0,118,{ax:.49,r:p.t<p.atk.a0?-.055:0}))return true;}
 const im=basicImages[key],[anchor,h]=basicMeta[key],w=h*im.naturalWidth/im.naturalHeight;
 g.drawImage(im,-anchor*w,-h,w,h);return true;
}
function basicTrail(g,p,key){
 const t=p.t,{a0,a1}=p.atk;if(t<a0||t>a1+3)return;
 const heavy=key==='heavy',end=key==='press';
 material(g,'swipe',p.x+p.face*(heavy?49:43),p.y-p.z-(heavy||end?57:68),heavy?82:54,heavy?34:25,
   .66*(1-ramp(t,a0,a1+4)),(heavy ? .34 : end ? .24 : -.06)*p.face,p.face);
}
function pose(g,p){
 const t=p.t||0;let k,h=116,r=0,x=0,ax=.49;
 if(p.state==='ult'&&t<55){k='reveal';h=122;r=-.08+.11*ramp(t,18,44);}
 else if(p.state==='cast'){
  if(p.cast==='jbslide'&&t<22){k='swipe';h=110;x=5;r=.12+.08*ramp(t,3,11)-.10*ramp(t,14,22);}
  if(p.cast==='jbkeynote'&&t<18){k='remote';r=-.08+.14*ramp(t,5,10);}
  if(p.cast==='jbfield'&&t<14){k='lens';r=-.07+.08*ramp(t,1,7);h=115;}
  if(p.cast==='jbcut'&&t<23){k='trim';r=-.08+.13*ramp(t,9,15);x=3*ramp(t,12,16);}
 }
 return k?body(g,k,x,0,h,{ax,r}):false;
}
function device(g,x,y,k,a=1,rotate=0,d=1,active=0){
 if(material(g,'tablet',x,y,30*k,37*k,a,rotate,d)&&active>0){
  g.save();g.globalAlpha*=a*.64;dot(g,x+3*d,y+6,1.1+sat(active)*.4,blue);g.restore();
 }
}
function remote(g,x,y,k,r,a,light){
 if(material(g,'remote',x,y,17*k,30*k,a,r)&&light){g.save();g.globalAlpha*=a;dot(g,x+1,y-5,1.45,'#f9f1d7');g.restore();}
}
function track(g,o){
 const p=o.pts;if(!p?.length)return;
 const a=fade(o,2,8),d=o.a||1,xy=p.flat(),end=p.at(-1),x=end[0],y=end[1];
 if(a<=0)return;g.save();g.globalAlpha*=a;g.lineJoin='round';g.lineCap='round';
 for(let i=1;i<p.length;i++){
  const [ox,oy]=p[i-1],[xx,yy]=p[i],len=Math.hypot(xx-ox,yy-oy);
  if(len<2)continue;
  const direction=Math.atan2(yy-oy,xx-ox),count=Math.min(5,Math.ceil(len/51));
  for(let j=0;j<count;j++){
   const t=(j+.5)/count;
   material(g,'swipe',mix(ox,xx,t),mix(oy,yy,t),Math.min(81,len/count+27),22,.28+.54*t,direction);
  }
 }
 line(g,'#c4d5db52',1.3,...xy);
 line(g,'#ead8aa',1.5,x-d*15,y-1,x+d*5,y-1);
 if(p.length===3){
  const [bx,by]=p[1];shape(g,[bx-5,by,bx,by-5,bx+5,by,bx,by+5],'#eacc9da0',ivory,.8);
  const u=ramp(o.t,7,24);line(g,blue+'a9',1,bx+d*5,by-4,bx+d*(9+u*8),by-10);
 }
 if(!o.b&&o.r>4&&o.r<20){
  for(const s of [-1,1])line(g,ivory+'ce',1.4,x+d*6,y+s*5,x+d*10,y+s*9,x+d*16,y+s*9);
 }
 g.restore();
}
function focus(g,o){
 const a=fade(o,1,12),u=phase(o),x=o.x+(o.b||1)*24,y=o.y-o.z-67;
 remote(g,x,y,.66,(o.b||1)*(-.46+.36*u),a,!!o.tg);
 const e=o.tg;
 if(e&&live(e)){
  const xx=e.x,yy=e.y-e.z-fh(e)*.66;
  g.save();g.globalAlpha*=a;brackets(g,xx,yy,10+4*(1-u),9+3*(1-u),ivory,1.2);
  dot(g,xx+(o.b||1)*(11-u*4),yy-5,1.2,blue);g.restore();
 }else{
  g.save();g.globalAlpha*=a;const d=o.b||1,sign=o.a||0;
  line(g,warm,1.4,x+d*(9+u*6),y-7+sign*u*11,x+d*(13+u*12),y-11+sign*u*16,x+d*(16+u*15),y-6+sign*u*17);
  g.restore();
 }
}
function field(g,o){
 const a=fade(o,8,22),u=phase(o),x=o.by?.x??o.x,y=o.by?.y??o.y,z=o.by?.z??o.z,d=o.by?.face||1;
 const k=ramp(o.t,0,11)*(1-ramp(u,.91,1)),limit=150;
 g.save();g.globalAlpha*=a;
 const y0=Math.max(GT,y-80),y1=Math.min(GB,y+80);
 if(o.r!==1&&y1>y0){
  for(const s of [-1,1])for(const v of [-1,1]){
   const xx=x+limit*s,yy=v===-1?y0:y1;line(g,'#b7d5df64',1.35,xx-s*8,yy,xx,yy,xx,yy-v*7);
  }
 }
 const xx=x+d*(22+21*k),yy=y-z-49;
 const strength=o.r===1&&!o.b ? .41 : .83;
 material(g,'lens',xx,yy,o.r===1?43:56,o.r===1?80:93,strength*k,-.14*d,d);
 g.restore();
}
function refract(g,o){
 const a=fade(o,1,13),u=phase(o),x=o.x,y=o.y-o.z,d=o.a||1;
 material(g,'refract',x+d*11*u,y-5-14*u,55+46*u,49+28*u,a,-d*u*.19,d);
 if(o.b===1)return;
 g.save();g.globalAlpha*=a;
 line(g,blue+'be',1.6,x-d*(22+u*7),y+3,x,y,x+d*(7+27*u),y-17-26*u);
 line(g,ivory,2.3,x-3,y+7,x+4,y-7);
 for(let i=0;i<6;i++){
  const s=i%2?1:-1,xx=x+d*(7+i*8)*u,yy=y+s*(6+i*3)*u-u*18;
  shape(g,[xx-2,yy,xx+1,yy-4,xx+2.6,yy+2],i%2?blue:ivory);
 }
 g.restore();
}
function glassPin(g,o){
 const e=o.tg;if(e&&!live(e))return;
 const x=e?.x??o.x,y=(e?.y??o.y)-(e?.z??o.z)-6,u=phase(o),a=fade(o,2,10);
 g.save();g.globalAlpha*=a;brackets(g,x,y,16-5*ramp(u,.03,.6),5,blue,1.55);g.restore();
}
function cut(g,o){
 const u=phase(o),a=fade(o,1,14),x=o.x,y=o.y-o.z,hit=!!o.pts?.[0]?.[0],execute=!!o.pts?.[0]?.[1],d=o.a||1;
 const separation=18*ramp(u,.06,.67),k=.66+.07*o.r;
 if(a<=0)return;
 device(g,x-separation*.45,y+1,k,a,-.64,d,0,true);
 device(g,x+d*(3+separation),y-(hit?separation*.72:separation*.32),k,a*.88,-.64+d*2.0*u,d,0,true);
 g.save();g.globalAlpha*=a;
 if(o.r)brackets(g,x,y-3,25,21,blue+'ab',1.25);
 if(o.b){line(g,warm,1.5,x-25,y-23,x-19,y-23);line(g,warm,1.5,x-25,y-19,x-19,y-19);}
 if(hit){
  line(g,ivory,2.1,x-d*19+6*u,y+14,x+d*19+9*u,y-16);
  for(let i=0;i<6;i++){
   const d=i%2?1:-1,xx=x+d*(3+i*5)*u,yy=y+i*(i%2?1:-1)*3*u+9*u*u;
   shape(g,[xx-2,yy,xx+1,yy-2,xx+3,yy+3],i%3?white:blue);
  }
 }
 if(execute)path(g,p=>p.roundRect(x-8*u,y-8*u,16*u,16*u,2),null,blue,1.2);
 g.restore();
}
function hinge(g,x,y,k,a,turn,d=1){
 const t=ramp(turn,.06,.44);
 material(g,'tablet',x,y+7*k,129*k,84*k,a*(1-t),-1.23,d);
 material(g,'laptop',x,y-21*k,169*k,136*k,a*t,-.03,d);
}
function pending(g,o){
 const p=o.by;if(!p)return;
 const u=phase(o),a=fade(o,7,7),d=p.face||1,x=p.x-d*27,y=p.y-p.z-47;
 hinge(g,x,y,.24,a,u*.14,d);
 g.save();g.globalAlpha*=a;rect(g,x-15,y+8,30,3,'#303a4f');rect(g,x-15,y+8,30*u,3,ivory+'e1');g.restore();
 if(o.r===1){
  // A centered caster can cover the entire legal floor: keep the warning
  // readable even when its truthful outside contour is off-screen.
  const wx=sat(p.x,68,W-68),wy=sat(p.y+26,GT+18,GB-12);
  g.save();g.globalAlpha*=sat((o.t+1)/4);g.textAlign='center';
  g.font='700 12px system-ui,"Microsoft YaHei",sans-serif';
  const warning=LANG==='en'?'SECOND REVEAL':'第二次发布';
  g.lineWidth=3;g.strokeStyle='#161e2c';g.strokeText(warning,wx,wy);
  g.fillStyle='#b7ecf7';g.fillText(warning,wx,wy);
  rect(g,wx-36,wy+5,72,3,'#253243');rect(g,wx-36,wy+5,72*u,3,'#b7ecf7');
  g.restore();
 }
}
function product(g,o){
 const a=fade(o,1,15),u=phase(o),x=o.x,y=o.y-o.z-66,d=o.b||1;
 if(o.a===2){
  if(u<.73)body(g,'laptop',x,y+65,115,{d,a:a*.67});
  hinge(g,x+29*d,y+10-u*8,.58+a*.12,a,ramp(u,0,.28),d);
 }else{
  device(g,x+d*(19+14*u),y-9*u,1.36+a*.17,a,-.34+d*u*.49,d,u,true);
  g.save();g.globalAlpha*=a*.70;line(g,ivory,1.5,x-d*24,y+24,x+d*29,y+24);g.restore();
 }
}
function waveHit(g,o){
 const x=o.x,y=o.y-o.z,a=fade(o,1,15),u=phase(o),n=o.a||1,d=o.b||1;
 g.save();g.globalAlpha*=a;
 for(let j=0;j<(n===2?7:4);j++){
  const s=j%2?1:-1,xx=x+d*(4+j*6)*u,yy=y+s*(6+j*6)*u;
  shape(g,[xx-4,yy+3,xx+2,yy-4,xx+3,yy-1,xx-1,yy+5],n===2?(j%2?blue:ivory):ivory);
 }
 const h=n===2?20+17*u:13+8*u;
 if(n===2){line(g,blue,2.3,x-d*32*u,y+h,x,y+3,x+d*21*u,y-h);}
 else brackets(g,x,y,19+17*u,h,ivory,1.27);
 g.restore();
}
function fLocal(p,c,g){
 if(!p||c?.slot!=='beam')return;
 const u=sat(Number(c.progress)||0),show=ramp(u,0,.12)*(1-ramp(u,.85,1)),pull=ramp(u,.22,.72);
 if(show<.01)return;
 const d=p.face||1,x=p.x+d*(24+pull*5),y=p.y-p.z-66;
 // Held in normal arena: two real-sized product layers separate, with zero viewport overlay.
 g.save();try{
 g.globalAlpha*=show;
 device(g,x,y,.80+.13*pull,1,-.5,d,0,true);
 device(g,x+d*(5+25*pull),y-5-22*pull,.76,1,-.5+d*pull*1.05,d,0,true);
 brackets(g,x,y,13,17,blue+'aa',1.1);
 if(pull>.05){
  const spark=pull*(1-ramp(u,.74,.95));
  dot(g,x+d*(8+pull*13),y-14-pull*6,2.1+1.2*spark,'rgba(255,235,211,'+spark+')');
  for(let i=0;i<3;i++)line(g,ivory+'98',.95,x+d*(3+i*6),y-9-i*3,x+d*(13+i*6),y-1-i*3);
 }
 }finally{g.restore();}
}
function platform(g,cx,cy,open){
 const im=FXI['jobs-paint-stage'];
 if(im?.complete&&im.naturalWidth){
  const k=Math.max(960/im.naturalWidth,540/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;
  g.drawImage(im,(960-w)/2,(540-h)/2,w,h);
  return true;
 }
 const base=grad(g,0,0,960,540,[[0,'#131620'],[.42,'#252333'],[.73,'#192435'],[1,'#16151e']]);
 rect(g,0,0,960,540,base);
 rect(g,0,0,960,540,glow(g,cx,cy,431,[[0,'#45607ba8'],[.42,'#59687939'],[1,'#3c3c5600']]));
 const floor=grad(g,0,393,0,540,[[0,'#1a1e2b'],[.22,'#343542'],[.51,'#272834'],[1,'#171922']]);
 path(g,p=>{p.moveTo(0,423);p.quadraticCurveTo(492,375,960,414);p.lineTo(960,540);p.lineTo(0,540);p.closePath();},floor);
 for(let i=0;i<13;i++){
  const xx=i*78;line(g,i%3?'#b4c6d025':'#b4c6d047',1,xx*.24+352,398,xx,540);
 }
 for(let i=0;i<7;i++){const y=408+i*i*2.7;line(g,'#ebd9c831',1.2,0,y,960,y);}
 for(const d of [-1,1]){
  const x=480+d*(112+173*open), slash=49+33*open;
  shape(g,[x,24,x+d*slash,24,x+d*140,423,x+d*105,423],grad(g,x,0,x+d*130,0,[[0,'#17142276'],[1,'#1115210b']]));
 }
}
function theater(p,c,g){
 const u=sat(Number(c.progress)||0),a=ramp(u,0,.10)*(1-ramp(u,.85,1));if(a<.002)return;
 const open=ramp(u,.02,.38),unveil=ramp(u,.26,.67),seal=ramp(u,.65,.94),d=p?.face<0?-1:1;
 const reduced=!!c.reducedMotion,hx=d>0?226:735,center=540-51*seal*d,bottom=409;
 g.save();try{
  g.globalAlpha*=a;g.lineJoin='round';g.lineCap='round';const painted=platform(g,540,239,open);
  const light=grad(g,center,27,center,389,[[0,'#c6e1ef81'],[.48,'#a2cbd531'],[1,'#9bbfd600']]);
  if(!painted)shape(g,[center-66-open*15,25,center+63+open*17,25,center+184,408,center-220,408],light);
  else material(g,'refract',center,284,237,175,.06+.06*unveil,.12,d);
  body(g,'reveal',hx,465,327+19*open,{d,a:.71+.24*open,r:-.035*d+.07*d*unveil});
  const pedestal=grad(g,center-106,0,center+116,0,[[0,'#222c3e'],[.34,'#5b677b'],[.63,'#8293a3'],[1,'#303a4d']]);
  if(!painted){
   shape(g,[center-127,bottom-41,center+119,bottom-41,center+106,bottom+31,center-107,bottom+31],pedestal,'#a5b5c21c',1.0);
   line(g,ivory+'b3',2.1,center-126,bottom-40,center+119,bottom-40);
  }
  const dy=mix(350,224,unveil)+seal*17;
  for(let i=0;i<5;i++){
   const scroll=ramp(u,.22+i*.04,.51+i*.049);
   const x=center+(i-2)*(9+31*scroll)*d,y=dy+(i-2)*(13+12*scroll)+(seal*32*i/5);
   const alpha=(.19+.19*ramp(u,.11,.25))*(1-seal*.93);
   device(g,x,y,1.9+open*.81,alpha,d*(-.97+.42*scroll+i*.09),d,0,true);
  }
  device(g,center,dy,2.53+1.53*unveil,1,-d*(1.20-unveil*.81+(reduced?0:.28*seal)),d,unveil,true);
  if(seal>0){
   const sparkle=seal*(1-seal);
   hinge(g,center+d*174,bottom-61,.75,.58*seal,0,d);
   for(let i=0;i<3;i++)dot(g,center+d*174+(i-1)*7,bottom-30,1.4,'rgba(226,232,222,'+(seal*.63)+')');
   if(!reduced)for(let i=0;i<15;i++){
    const x=center+(hash(i,4)-.5)*462,y=dy+(hash(i,8)-.5)*310;
    dot(g,x,y,1+1.5*hash(i,3),'rgba(236,223,190,'+(sparkle*(.6+hash(i,2)))+')');
   }
  }
  rect(g,0,0,960,540,glow(g,481,249,541,[[0,'#16111f00'],[.58,'#16111f15'],[1,'#171420de']]));
  rect(g,0,0,960,18,'#101019');rect(g,0,522,960,18,'#101019');
  g.globalAlpha*=ramp(u,.12,.23)*(1-ramp(u,.76,.95));g.fillStyle=white;g.font='700 29px Georgia,"Microsoft YaHei",serif';g.textAlign='left';
  g.fillText(typeof LANG==='undefined'||!/^en/.test(String(LANG))?'还有一件事……':'ONE MORE THING…',48,93);
  g.fillStyle=warm;g.font='bold 10px ui-monospace,monospace';g.fillText('U  /  UNVEIL · LEAVE SOMETHING UNSEEN',49,117);
  line(g,white+'97',1.1,49,130,111,130);
 }finally{g.restore();}
}
function cinema(p,c,g){
 if(c?.slot==='beam'){if(typeof CINE_F_LOCAL==='undefined')fLocal(p,c,g);return;}
 if(c?.slot==='ult')theater(p,c,g);
}
cinema.sound=c=>{
 if(!AC||c?.silent)return;
 if(c.slot==='beam'){
  noise(.13,.13,3060,1.9,'bandpass',.074,.12,2830);tone('sine',815,719,.12,.15,.27,.11);tone('triangle',622,373,.15,.15,.50,.12);
 }else if(c.slot==='ult'){
  noise(.42,.10,960,1.1,'bandpass',.02,.12,1970);tone('sine',175,262,.46,.19,.13,.18,.09);
  for(let i=0;i<4;i++)tone('triangle',[392,523,784,1047][i],[412,532,788,1053][i],.30,.13,.36+i*.13,.28);
  noise(.24,.12,2492,1.5,'bandpass',.96,.13,1490);
  tone('sine',438,235,.38,.16,1.17,.24);tone('sine',859,735,.31,.09,1.35,.21);
 }
};
const fxSounds={
 'jb-slide':()=>{noise(.13,.17,3300,1.3,'bandpass',0,.10,1480);tone('sine',455,690,.09,.13,.02,.14);},
 'jb-bend':()=>tone('triangle',702,453,.095,.17,0,.07),
 'jb-click':()=>{tone('sine',874,889,.085,.17,.013,.09);noise(.075,.12,3880,1.6,'bandpass',0,.07,2430);},
 'jb-miss':()=>tone('triangle',480,271,.088,.13,0,.06),
 'jb-lens':()=>{tone('sine',431,689,.12,.14,.03,.14);noise(.14,.15,2100,1.4,'bandpass',0,.13,1830);},
 'jb-glass':()=>{tone('triangle',1180,633,.14,.19,0,.15);noise(.11,.15,3540,1.1,'bandpass',.01,.18,1570);},
 'jb-basic-tap':()=>{noise(.054,.26,2840,1.38,'bandpass',0,.13,960);tone('triangle',402,212,.09,.15,.008,.07);},
 'jb-basic-press':()=>{noise(.145,.30,1290,1.10,'bandpass',0,.20,460);tone('sine',149,54,.17,.22,.014,.16);},
 'jb-basic-brace':()=>{tone('triangle',622,311,.096,.19,0,.115);noise(.073,.20,3110,1.20,'bandpass',.015,.14,960);},
 'jb-cut':()=>{noise(.14,.24,2670,1.6,'bandpass',0,.08,1430);tone('triangle',380,143,.16,.22,.045,.12);},
 'jb-first':()=>{tone('sine',262,523,.18,.17,0,.18);tone('triangle',642,784,.16,.17,.08,.18);},
 'jb-second':()=>{noise(.18,.14,2500,1.6,'bandpass',0,.09,730);tone('sine',196,70,.24,.26,.04,.14);tone('triangle',998,616,.18,.12,.09,.17);}
};
return {pose,track,focus,field,refract,glassPin,cut,pending,product,waveHit,fLocal,cinema,basicKey,basicPose,basicTrail,warmBasics,profile:Object.freeze({beam:.80,ult:1.72}),fxSounds};
})();
