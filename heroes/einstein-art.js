/* Einstein's authored graphics. Renderer never changes battle or clock state. */
const EIN_ART=(()=>{
'use strict';
const PI=Math.PI,TAU=PI*2, sat=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)), mix=(a,b,t)=>a+(b-a)*t;
const ramp=(t,a,b)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u);};
const phase=o=>sat(o.t/o.life), fade=(o,a=3,b=10)=>sat((o.t+1)/a)*sat((o.life-o.t)/b);
const ivory='#fff0c1', brass='#e1b469', dark='#262537', pewter='#97abbd';
const hash=(i,k)=>{const x=Math.sin(i*12.9898+k*64.26)*43758.5453;return x-Math.floor(x);};
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
function path(g,fn,c,stroke=null,w=1){
 g.beginPath();fn(g);if(c){g.fillStyle=c;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}
}
function lines(g,xy,c,stroke=null,w=1){
 path(g,g=>{g.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);if(c)g.closePath();},c,stroke,w);
}
function line(g,c,w,...xy){lines(g,xy,null,c,w);}
function ellipse(g,x,y,rx,ry,c,stroke=null,w=1){
 if(rx>0&&ry>0)path(g,g=>g.ellipse(x,y,rx,ry,0,0,TAU),c,stroke,w);
}
function grad(g,x,y,xx,yy,rows){
 const c=g.createLinearGradient(x,y,xx,yy);for(const [u,h] of rows)c.addColorStop(u,h);return c;
}
function halo(g,x,y,r,rows){
 const c=g.createRadialGradient(x,y,0,x,y,Math.max(1,r));for(const [u,h] of rows)c.addColorStop(u,h);return c;
}
function tr(g,x,y,s,a=1,r=0,d=1){g.save();g.translate(x,y);g.rotate(r);g.scale(s*d,s);g.globalAlpha*=sat(a);}
function body(g,k,x,y,h,o={}){
 const im=FXI['einstein-pose-'+k];if(!im?.complete||!im.naturalWidth)return false;
 const w=im.naturalWidth*h/im.naturalHeight;tr(g,x,y,1,o.a??1,o.r??0,o.d??1);
 g.drawImage(im,-w*(o.ax??.49),-h,w,h);g.restore();return true;
}
function pose(g,p){
 const t=p.t||0,st=p.state;let k,h=121,x=0,r=0,ax=.49;
 if(st==='ult'&&t<43){k='relativity';h=123;r=-.09+.1*ramp(t,15,36);}
 else if(st==='cast'){
  if(p.cast==='esjump'&&t<15){k='fold';r=.07-.19*ramp(t,2,7);ax=.47;}
  if(p.cast==='eslight'&&t<17){k='photon';x=4*ramp(t,3,9);r=-.07+.135*ramp(t,4,9);}
  if(p.cast==='esdilate'&&t<19){k='watch';r=-.04+.09*ramp(t,3,8);h=116;}
  if(p.cast==='esrewind'&&t<21){k='rewind';r=-.05+.07*ramp(t,7,13);h=119;}
 }
 return k?body(g,k,x,0,h,{r,ax}):false;
}
function brackets(g,x,y,rx,ry,c,w){
 for(const d of [-1,1])for(const s of [-1,1])line(g,c,w,x+d*(rx-8),y+s*ry,x+d*rx,y+s*ry,x+d*rx,y+s*(ry-6));
}
function perforate(g,x,y,width,height,progress=1,positive=true){
 const w=width/3,h=height;
 rect(g,x,y,w*3,h,'#212233');rect(g,x,y+3,w*3,h-6,positive?'#774c344e':'#5465798f');
 for(let i=0;i<3;i++){
  rect(g,x+i*w+3,y+5,w-6,h-10,positive?'#98613778':'#344a5c9f');
  if(i+.1<progress*3){line(g,positive?'#f7d3959f':'#b9e5f29f',1,x+i*w+5,y+h-6,x+(i+1)*w-6,y+7);}
  line(g,brass+'b1',.8,x+i*w,y,x+i*w,y+h);
  for(let j=0;j<3;j++){const xx=x+i*w+3+j*(w/3);
   rect(g,xx,y+1,2.7,2,ivory+'ba');rect(g,xx,y+h-2,2.7,1.1,ivory+'9b');}
 }
}
function camera(g,x,y,k,a,reel,d=1){
 tr(g,x,y,k,a,0,d);
 const coat=grad(g,0,-11,0,15,[[0,'#a17843'],[.34,'#4b3438'],[.65,'#302737'],[1,'#805435']]);
 lines(g,[-24,-9,-18,-16,-6,-16,-4,-11,20,-11,24,-6,24,14,-24,14],coat,brass,1.2);
 rect(g,-7,-13,15,2.5,ivory);
 for(let j=0;j<4;j++)line(g,'#dfad727d',.9,-9+j*5,-6,-9+j*5,12);
 const glass=halo(g,23,2,11,[[0,'#ffeeca'],[.31,'#7690a2'],[.69,'#34425b'],[1,'#3c2c31']]);
 ellipse(g,23,2,10,11,glass,brass,1.2);
 const xx=-18+6*Math.cos(reel*TAU),yy=3+6*Math.sin(reel*TAU);
 line(g,ivory,1.6,-18,3,xx,yy);ellipse(g,xx,yy,2.3,2.3,brass);
 g.restore();
}
function folding(g,x,y,h,w,u,d,a){
 if(a<.01)return;
 tr(g,x,y,1,a,0,d);
 const b=grad(g,-w,-22,w,23,[[0,'#2c304642'],[.42,'#293149d7'],[.62,'#ddad6c38'],[1,'#f8cf9700']]);
 lines(g,[-w,-h*.4,-w*.29,-h*.51,w*.28,-h*.72,w*.36,h*.13,w,h*.29,-w*.19,h*.44],b);
 for(let i=0;i<7;i++){
  const t=(i+.5)/7,yy=h*(t-.53),k=Math.sin(i*1.85+u*7);
  path(g,c=>{c.moveTo(-w,yy+8*k);c.bezierCurveTo(-w*.21,yy+17*k,w*.21,yy-13*k,w,yy-8*k);},
    null,i%2===0?'#91b1cc7c':'#ffe0b0a3',i===3?2:1);
 }
 line(g,ivory,2,-w*.4,-h*.41,1,-h*.52,w*.34,-h*.73,w*.37,h*.13);
 g.restore();
}
function fold(g,o){
 const a=fade(o,1,11),u=phase(o),sy=o.y-o.z,ex=o.px??o.x,ey=(o.py??o.y)-o.z;
 const d=Math.sign(ex-o.x)||o.a||1,span=Math.hypot(ex-o.x,ey-sy);
 if(span<3){folding(g,ex,ey-40,102,47,u,d,a);return;}
 const k=1-ramp(u,.07,.94),w=19+32*k;
 g.save();g.globalAlpha*=a;
 const c=grad(g,o.x,sy-51,ex,ey-51,[[0,'#e6c085ba'],[.5,'#c1d8de85'],[1,'#ffe7aece']]);
 path(g,p=>{p.moveTo(o.x,sy-68);p.bezierCurveTo(mix(o.x,ex,.38),sy-114-w,mix(o.x,ex,.63),ey-21+w,ex,ey-64);},null,c,1.9);
 for(let i=0;i<5;i++){
  const t=(i+1)/6,x=mix(o.x,ex,t),y=mix(sy,ey,t)-60+Math.sin(i*2+u*8)*w*.29;
  path(g,p=>{p.moveTo(x-7*d,y-12);p.quadraticCurveTo(x+16*d,y-6,x+4*d,y+12);},null,'#ffe6ae80',1.4);
 }
 if(u<.56)body(g,'fold',o.x,sy,110,{d:o.a||1,a:(1-u*1.6)*.23,r:d*.12});
 g.restore();
 folding(g,ex,ey-58,92,34*k+9,u,o.b||-d,a*.83);
}
function worm(g,o){
 const a=fade(o,4,10),u=phase(o),x=o.x,y=o.y;
 g.save();g.globalAlpha*=a;
 const ground=grad(g,x-151,y-95,x+151,y+95,[[0,'#2b345018'],[.5,'#2b345042'],[1,'#2b345007']]);
 ellipse(g,x,y,150,150/1.6,ground,'#a8c7d037',1);
 ellipse(g,x,y,80+(G.pvp?PT.w*.4:0),36,null,'#e7d4a079',1);
 for(let i=0;i<9;i++){
  const s=i/8,d=i%2?1:-1,xb=x+d*(108-34*s),yb=y+(s-.5)*91;
  const g1=grad(g,xb,yb,x,y,[[0,'#66869813'],[1,'#ebd19c9e']]);
  path(g,g=>{g.moveTo(xb,yb);g.quadraticCurveTo(x+36*d,y+11*(i-4)-12,x,y-26-Math.sin(o.t*.14+i)*4);},null,g1,1.2);
 }
 g.restore();
 folding(g,x,y-41,94,52*(1-u*.36),u,o.b||1,a);
}
function filament(g,x,y,k,d,a){
 tr(g,x,y,k,a,0,d);
 const c=grad(g,-62,0,15,0,[[0,'#ffdeb300'],[.34,'#eeb67570'],[.66,'#fff8c8d1'],[1,'#fff4bc']]);
 path(g,p=>{p.moveTo(-74,6);p.bezierCurveTo(-52,-17,-1,-19,11,-6);p.bezierCurveTo(20,1,4,12,-15,12);p.bezierCurveTo(-32,11,-50,2,-74,6);p.closePath();},c);
 const shield=grad(g,0,-17,0,17,[[0,'#f2c779'],[.42,'#fff5c5'],[1,'#8f5a4d']]);
 path(g,p=>{p.moveTo(2,-13);p.bezierCurveTo(21,-7,21,7,2,13);p.bezierCurveTo(8,4,8,-4,2,-13);p.closePath();},shield,ivory,1.1);
 line(g,'#fff8d3b3',1.9,-38,0,13,0);
 g.restore();
}
function light(g,o){
 const a=fade(o,2,3),d=o.a||1,x=o.x,y=o.y-o.z, origin=o.px??o.x;
 const distance=Math.abs(x-origin),real=o.r,grade=Math.floor(distance/100);
 g.save();g.globalAlpha*=a;
 for(let i=Math.max(1,grade-4);i<=grade;i++){
  const xx=origin+i*100*d,alpha=sat(1-Math.abs(x-xx)/475);
  g.save();g.globalAlpha*=.66*alpha;line(g,brass,1.2,xx,o.y-7,xx,o.y+2);line(g,ivory+'72',.85,xx-4,o.y,xx+4,o.y);g.restore();
 }
 // A tiny front-lens length cue reflects the state used in the collision check.
 line(g,ivory+'7c',.85,x+d*real,y-(real*.48),x+d*real,y+real*.48);
 g.restore();
 const k=.45+real*.043,im=FXI['einstein-photon'];
 if(im?.complete&&im.naturalWidth){
  // Use the original aspect and align its leading edge with the real lens marker.
  const w=95*k,h=w*im.naturalHeight/im.naturalWidth;
  tr(g,x,y,1,a,0,d);g.drawImage(im,real-w,-h/2,w,h);g.restore();
 }else filament(g,x,y,k,d,a); // previous rendering, only while the existing asset is decoding
}
function opticHit(g,o){
 const u=phase(o),a=fade(o,1,12),d=o.a||1,x=o.x,y=o.y-o.z;
 g.save();g.globalAlpha*=a;
 for(let i=0;i<7;i++){
  const s=i%2?1:-1,v=16+i*7,xx=x+(d*v*u)+(o.b?(20*u*d):0),yy=y+s*(5+i*3)*u;
  lines(g,[xx-s*2,yy-3,xx+d*(5+i*.55),yy,xx+d*.4,yy+3],i%3?ivory:'#f6ca82');
 }
 if(u<.45)line(g,ivory,2.2,x-d*10,y,x+d*(10+u*30),y);
 g.restore();
}
function watch(g,x,y,s,a,t,freeze=0,color=brass){
 tr(g,x,y,s,a);
 const plate=grad(g,-41,-50,42,46,[[0,'#e5c484'],[.22,'#bd8962'],[.48,'#7d544a'],[.76,'#eac078'],[1,'#644d52']]);
 ellipse(g,0,0,49,51,plate,color,1.1);
 ellipse(g,0,0,42,44,'#1c2539','#f5cf90',1.8);
 for(let i=0;i<24;i++){
  const a=i*TAU/24,x=Math.cos(a),y=Math.sin(a),u=i%4===0?31:37;
  line(g,i%4?'#987d67':'#ffe7c1',i%4?.85:1.9,x*u,y*u,x*40,y*40);
 }
 const θ=t*TAU-PI*.5,φ=t*TAU*.19-PI*.64;
 line(g,ivory,2.4,-4*Math.cos(θ),-4*Math.sin(θ),31*Math.cos(θ),31*Math.sin(θ));
 line(g,freeze?'#ecb573':color,3,0,0,21*Math.cos(φ),21*Math.sin(φ));
 ellipse(g,0,0,4,4,color);
 rect(g,-6,-60,12,10,plate);
 for(let i=0;i<3;i++)line(g,ivory+'a8',.8,-4+i*4,-59,-4+i*4,-53);
 g.restore();
}
function clock(g,o){
 const u=phase(o),a=fade(o,2,20),x=o.x,y=o.y,actual=o.r;
 g.save();g.globalAlpha*=a;
 const light=grad(g,x-actual,y-actual/1.6,x+actual,y+actual/1.6,[[0,'#8393b120'],[.51,'#b6a49327'],[1,'#83a6bd05']]);
 ellipse(g,x,y,actual,actual/1.6,light,'#e4d2a284',1.5);
 for(let i=0;i<12;i++){
  const θ=i*TAU/12,dx=Math.cos(θ),dy=Math.sin(θ)/1.6;
  line(g,ivory+'85',i%3===0?2:1,x+dx*(actual-11),y+dy*(actual-11),x+dx*actual,y+dy*actual);
 }
 g.restore();watch(g,x+22*(o.by?.face||1),y-o.z-61,.39,a,1-u,1);
}
function frame(g,o){
 const e=o.tg;if(e&&!live(e))return;
 const x=e?.x??o.x,y=(e?.y??o.y)-(e?.z??0),t=o.t,r=o.r,a=fade(o,2,9);
 if(t<=r){
  const scaleY=e?fh(e):91;
  g.save();g.globalAlpha*=a*sat((r-t)/6);const y0=y-scaleY*.46;
  brackets(g,x,y0,25,41,o.a?pewter:brass,1.55);
  perforate(g,x-23,y-12,46,11,sat(t/r),false);
  line(g,ivory+'73',.9,x-18,y+1,x+18,y+1);g.restore();
 }
 if(o.b&&t>r-3){
  g.save();g.globalAlpha*=a*.82;brackets(g,x+18,y-(e?fh(e):90)*.51,8,10,brass,1.4);
  line(g,brass,1.15,x+18,y-53,x+18,y-45,x+23,y-45);g.restore();
 }
}
function negative(g,o){
 const a=fade(o,1,17),u=phase(o),x=o.x,y=o.y-o.z;
 tr(g,x,y,1,a,-.19+.39*u);
 brackets(g,0,0,30+7*u,24,ivory,1.2);
 perforate(g,-22,-8,44,16,1,false);
 g.restore();
}
function filmField(g,x,y,r,q,a){
 if(a<.03)return;
 g.save();g.globalAlpha*=a;
 const glaze=grad(g,x-r,y-r*.5,x+r,y+r*.5,[[0,'#6c536126'],[.52,'#f4c68e23'],[1,'#49466332']]);
 ellipse(g,x,y,r,r/2,glaze);
 g.setLineDash([3,5]);ellipse(g,x,y,r,r/2,null,brass+'c3',1.7);g.setLineDash([]);
 for(const d of [-1,1]){
  line(g,ivory+'b8',1.7,x+d*(r-9),y-5,x+d*r,y-5,x+d*r,y+5);
  line(g,ivory+'b8',1.7,x-6,y+d*r/2,x+6,y+d*r/2);
 }
 perforate(g,x-31,y+16,62,15,q);
 g.restore();
}
function rewind(g,o){
 const u=phase(o),a=fade(o,3,10),x=o.x,y=o.y;
 filmField(g,x,y,o.r,1-u,a);
 const d=o.by?.face||1;camera(g,x+d*(o.r*.22),y-19,.47,a*(.48+.52*ramp(u,.86,1)),u,d);
 for(const e of o.tgs||[])if(live(e)){
  const xx=e.x, yy=e.y-e.z-14;
  g.save();g.globalAlpha*=a*.74;perforate(g,xx-10,yy,20,6,1,false);g.restore();
 }
 if(u>.88){
  for(let j=0;j<3;j++){const t=sat((u-.87)*8-j*.15);g.save();g.globalAlpha*=a*t;
   line(g,ivory,1,x-j*10,y-7-j*7,x+13-j*10,y-7-j*7);g.restore();}
 }
}
function replay(g,o){
 const a=fade(o,1,17),u=phase(o),x=o.x,y=o.y-o.z,px=o.px??x,py=(o.py??o.y)-20;
 for(let i=0;i<5;i++){
  const t=sat(u*1.8+i*.11),xx=mix(px,x,t),yy=mix(py,y,t)-18*Math.sin(t*PI);
  const aa=a*(.28+i*.105);tr(g,xx,yy,1,aa,(i-2)*.10-u*.30);
  perforate(g,-14+i,-6,28+i*2,12+i,1-i*.20,false);g.restore();
 }
 brackets(g,x,y,21+u*8,17,ivory,a*1.6);
}
function relativity(g,o){
 const p=o.by;if(!p)return;
 const a=fade(o,2,8),u=phase(o),secs=Math.max(1,Math.ceil((o.life-o.t)/60));
 const x=sat(p.x+p.face*45,31,929),y=p.y-p.z-100;
 watch(g,x,y,.39,a,u,1);
 g.save();g.globalAlpha*=a;g.font='bold 14px Georgia,serif';g.textAlign='center';g.fillStyle=ivory;g.fillText(secs,x,y+5);g.restore();
 if(!o.a){
  for(const e of G.enemies)if(live(e)&&e.tsD>0){
   const yy=e.y-e.z,xx=e.x,h=fh(e);
   g.save();g.globalAlpha*=a*.64;brackets(g,xx,yy-h*.51,fw(e)*.56+7,h*.44,pewter,1.3);
   perforate(g,xx-20,yy-7,40,10,1,false);
   g.restore();
  }
 }
}
function release(g,o){
 const a=fade(o,1,16),u=phase(o),x=o.x,y=o.y-o.z,fx=o.px??x,fy=o.py??y;
 g.save();g.globalAlpha*=a;
 const c=grad(g,fx,fy,x,y,[[0,'#dfaf7126'],[.62,'#aaced6b6'],[1,'#fff5bded']]);
 for(let i=0;i<4;i++){
  const t=(i+.6)/4,xx=mix(fx,x,t),yy=mix(fy,y,t);
  path(g,c=>{c.moveTo(xx-18*t,yy-20);c.quadraticCurveTo(xx+13*u,yy,xx-12*t,yy+14);},null,i%2?ivory:pewter,1.6);
 }
 path(g,p=>{p.moveTo(fx,fy);p.bezierCurveTo(mix(fx,x,.25),fy+16,mix(fx,x,.66),y-45,x,y);},null,c,2.7);
 g.restore();
 opticHit(g,{...o,a:x>=fx?1:-1,b:1});
}
function meter(g,p){
 // Geometry is decoration, not a second energy meter or promise of discrete damage steps.
 const strength=sat(p.meter/500),x=p.x-p.face*22,y=p.y-p.z-45;
 g.save();g.globalAlpha*=.63;perforate(g,x-12,y,24,5,strength);
 if(strength>0)line(g,brass,1.1,x-11,y+7,x-11+22*strength,y+7);g.restore();
}
function cinemaF(p,cue,g){
 if(!p||cue?.slot!=='beam')return;
 const u=sat(Number(cue.progress)||0),open=ramp(u,.06,.34),fire=ramp(u,.43,.66),ret=ramp(u,.77,.99);
 const a=ramp(u,0,.10)*(1-ret),d=p.face||1,x=p.x+d*22,y=p.y-p.z-73;
 if(a<.01)return;
 // Local action only. No transform on the game view and no rectangle spanning the
 // viewport. Positions are constrained to near the actual actor and native field.
 g.save();
 try{
  g.globalAlpha*=a;
  camera(g,x+d*open*17,y-4-open*11,.73+open*.19,1,u*1.64,d);
  for(let j=0;j<3;j++){
   const t=ramp(u,.23+j*.09,.57+j*.10),spread=17+(j+1)*18+t*(8+j*4);
   const xx=x+d*spread,yy=y+15+12*j-11*t;
   if(t>.01){tr(g,xx,yy,1,t*.91,d*(j-1)*.11);perforate(g,-9,-5,24,11,t);g.restore();}
  }
  const glint=fire*(1-ramp(u,.67,.91));
  if(glint>.01){
   const px=x+d*33,py=y-14;
   ellipse(g,px,py,16,12,halo(g,px,py,17,[[0,'rgba(255,235,179,'+glint+')'],[1,'#ffc98200']]));
   for(let i=0;i<3;i++)line(g,ivory+'bb',1.0,px+i*2*d,py+(i-1)*3,px+d*(13+11*i),py+(i-1)*11);
  }
 }finally{g.restore();}
}
function labBackdrop(g,cx,cy,grow){
 rect(g,0,0,960,540,grad(g,32,0,946,504,[[0,'#171b31'],[.52,'#303e53'],[.76,'#4b3b43'],[1,'#221d2e']]));
 rect(g,0,0,960,540,halo(g,cx,cy,442,[[0,'#dec29367'],[.46,'#a6bdc86e'],[1,'#7c93b400']]));
 for(let i=0;i<13;i++){
  const x=74+i*67;line(g,'#c0ac8b3a',1.4,x,24,x,455);
  for(let j=0;j<7;j++)rect(g,x,61+j*56,2.2,3,'#ead6a764');
 }
 const floor=grad(g,0,406,0,540,[[0,'#46465a'],[.14,'#373345'],[1,'#181829']]);rect(g,0,403,960,137,floor);
 for(let i=0;i<13;i++)line(g,'#cfb18934',1,489,404,i*99-97,540);
 for(let j=0;j<6;j++)line(g,'#f0cda52b',1,0,411+grow*j*15,960,412+grow*j*15);
}
function uScene(p,cue,g){
 const u=sat(Number(cue.progress)||0),a=ramp(u,0,.105)*(1-ramp(u,.85,1));if(a<.002)return;
 const raise=ramp(u,.10,.39),sync=ramp(u,.35,.68),release=ramp(u,.61,.91),d=p?.face<0?-1:1;
 const reduced=!!cue.reducedMotion,cx=mix(581,493,sync),cy=mix(243,229,raise);
 g.save();try{
 g.globalAlpha*=a;g.lineJoin='round';g.lineCap='round';labBackdrop(g,cx,cy,.45+.55*raise);
 for(let i=0;i<4;i++){
  const x=120+i*239,y=149+i%2*31;
  rect(g,x-1,28,3,y-31,'#a7a09859');
  watch(g,x,y,.55+.12*(i%2),.41+.18*raise,release>0?mix(.52,1.9+i*.2,release):mix(u+(i*.21),.52,sync),sync>.7);
 }
 const hx=d>0?202:761,center=mix(cx,cx+d*40,release),h=352+raise*33;
 body(g,'relativity',hx,461,h,{d,a:1-.38*ramp(u,.66,.95),r:d*(-.064+.15*raise)});
 const scaffold=grad(g,center-140,0,center+140,0,[[0,'#664f602b'],[.38,'#8e715e'],[.57,'#d5b58a'],[1,'#473748']]);
 for(const s of [-1,1]){rect(g,center+s*126,76+45*raise,8,291,scaffold);line(g,'#f6daaa6d',1.3,center+s*130,88,center+s*130,400);}
 const speed=mix(u*2,.57,sync)+3*release*release,sz=1.34+raise*.25;
 if(release<.08||reduced)watch(g,center,cy,sz,1,speed,sync>.65);
 else{
  // Ceremonial final reversal: five brass escapement slices peel away from
  // the stopped master clock, then collapse back before gameplay returns.
  const s=ramp(release,.03,.37)*(1-ramp(release,.62,1));
  for(let j=0;j<5;j++){
   const dx=d*s*(j-2)*23,dy=(j-2)*Math.abs(j-2)*4*s,xx=center-80+j*32;
   g.save();g.translate(dx,dy);g.beginPath();g.rect(xx,cy-100,32.3,187);g.clip();
   watch(g,center,cy,sz,1,speed-(j-2)*s*.08,true);g.restore();
   if(s>.15)line(g,ivory+'5d',1.0,xx+5+dx,cy-55+dy,xx+19+dx,cy-55+dy);
  }
 }
 if(sync>0){
  const gx=center+122*d, gy=cy+33,k=1-sync*.22;
  for(let i=0;i<7;i++){
   const t=ramp(u,.36+i*.025,.67+i*.017),x=gx+d*(i*29-t*70*release),y=gy+(i-3)*21*k+Math.sin(TAU*(i*.14+u))*12*(1-sync);
   g.save();g.globalAlpha*=t*.81;perforate(g,x-11,y-8,24+i*2,12+i,1-t*.36,false);g.restore();
  }
  for(let i=0;i<5;i++){
   const t=ramp(u,.48+i*.017,.71),x=gx+d*40*t,y=gy+(i-2)*24;
   path(g,p=>{p.moveTo(center+d*31,cy);p.bezierCurveTo(cx+d*(34+i*9),cy-14-i*11,x-d*20,y+5,x,y);},
     null,i%2?ivory+'6a':pewter+'a1',1+t*1.15);
  }
 }
 if(release>0&&!reduced){
  for(let i=0;i<30;i++){
   const x=center+(hash(i,5)-.5)*(152+release*520),y=cy+(hash(i,8)-.5)*(146+release*330);
   const z=(.16+hash(i,4))*(1-release*.63);ellipse(g,x,y,2.2+z*2,1.4,ivory+'a2');
  }
 }
 rect(g,0,0,960,540,halo(g,484,264,560,[[0,'#21182500'],[.58,'#21182507'],[1,'#211825c9']]));
 rect(g,0,0,960,18,'#111021');rect(g,0,522,960,18,'#111021');
 const show=ramp(u,.08,.24)*(1-ramp(u,.75,.94));
 g.globalAlpha*=show;g.textAlign='left';g.fillStyle=ivory;g.font='700 30px Georgia,"Microsoft YaHei",serif';
 g.fillText(typeof LANG==='undefined'||!/^en/.test(String(LANG))?'相对论':'RELATIVITY',48,98);
 g.font='700 10px ui-monospace,monospace';g.fillStyle='#efd5a2';g.fillText('U  /  SYNCHRONIZE · SUSPEND · RELEASE',49,123);line(g,brass,1,50,134,118,134);
 }finally{g.restore();}
}
function cinema(p,cue,g){
 if(cue?.slot==='beam'){if(typeof CINE_F_LOCAL==='undefined')cinemaF(p,cue,g);return;}
 if(cue?.slot==='ult')uScene(p,cue,g);
}
cinema.sound=cue=>{
 if(!AC||cue?.silent)return;
 if(cue.slot==='beam'){
  noise(.13,.12,1560,1.4,'bandpass',.06,.10,1160);tone('triangle',743,618,.10,.14,.28,.10);
  tone('sine',1090,405,.19,.18,.50,.11);noise(.09,.08,2020,1.5,'bandpass',.58,.09,1250);
 }else if(cue.slot==='ult'){
  tone('sine',97,133,.62,.23,.01,.22,.09);
  for(let i=0;i<5;i++)tone('triangle',[211,263,318,421,529][i],[200,249,301,402,479][i],.23,.115,.25+i*.143,.19);
  noise(.31,.17,2142,1.1,'bandpass',1.01,.14,675);tone('sine',212,57,.40,.23,1.26,.17,.07);tone('triangle',992,553,.25,.13,1.40,.21);
 }
};
const fxSounds={
 'es-fold':()=>{noise(.16,.20,2200,1.2,'bandpass',.02,.13,405);tone('triangle',410,165,.17,.19,0,.15);},
 'es-photon':()=>{tone('sine',848,1239,.12,.17,0,.11);tone('triangle',456,276,.18,.12,.03,.16);},
 'es-optic-contact':()=>{tone('sine',1260,734,.074,.135);tone('triangle',832,379,.052,.095,.022);noise(.038,.11,2580,1.8,'bandpass',.016,.06,1320);},
 'es-clock':()=>{for(let i=0;i<3;i++)tone('triangle',781-i*129,481-i*68,.061,.17,i*.063,.08);},
 'es-rewind':()=>{noise(.20,.15,1540,1.1,'bandpass',0,.16,2240);tone('triangle',866,560,.12,.14,.06,.14);},
 'es-replay':()=>{noise(.13,.22,1985,1.5,'bandpass',0,.10,740);tone('sine',180,64,.21,.24,.02,.16);},
 'es-ult':()=>{tone('triangle',239,109,.23,.20,0,.22);tone('triangle',469,170,.23,.16,.064,.19);}
};
return {pose,fold,worm,light,opticHit,clock,frame,negative,rewind,replay,relativity,release,meter,cinemaF,cinema,fxSounds,profile:Object.freeze({beam:.86,ult:1.78})};
})();
