/* Darwin: naturalist illustrations and personal status layers; all combat remains in HK. */
const DARWIN_ART=(()=>{
'use strict';
const PI=Math.PI, T=PI*2, sat=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), mix=(a,b,u)=>a+(b-a)*u;
const ease=u=>u*u*(3-2*u), beat=(u,a,b)=>ease(sat((u-a)/(b-a)));
const fade=(o,a=3,b=8)=>sat((o.t+1)/a)*sat((o.life-o.t)/b), phase=o=>sat(o.t/o.life);
const shell=['#f1ddba','#bd9d75','#76543c','#4c332e'];
const birds=[['#8f6b4b','#d9b487','#352b33'],['#687c50','#bec093','#263a32'],['#75656a','#cca9a0','#44323a'],['#9a6649','#efd396','#4e3832'],['#5b6a6e','#bcd4bb','#203639']];
const wardCol=['#d8b597','#ffcf66','#83d2e4','#a6db71','#c7d0c1','#ceadc7','#eee6bc'];
function box(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
function trace(g,a,fill,stroke,w=1){g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);
 if(fill){g.closePath();g.fillStyle=fill;g.fill();}if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke();}}
function line(g,col,w,...xy){trace(g,xy,null,col,w);}
function curve(g,f,fill,stroke,w=1){g.beginPath();f(g);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
function ellipse(g,x,y,rx,ry,c,stroke=null,w=1){if(rx<=0||ry<=0)return;
 curve(g,p=>p.ellipse(x,y,rx,ry,0,0,T),c,stroke,w);}
function grad(g,x,y,xx,yy,rows){const c=g.createLinearGradient(x,y,xx,yy);for(const [i,h] of rows)c.addColorStop(i,h);return c;}
function glow(g,x,y,r,rows){const c=g.createRadialGradient(x,y,0,x,y,r);for(const [i,h] of rows)c.addColorStop(i,h);return c;}
function trans(g,x,y,k,a=1,r=0,d=1){g.save();g.translate(x,y);g.rotate(r);g.scale(d*k,k);g.globalAlpha*=sat(a);}
function randkey(i,k){const r=Math.sin((i+3)*12.9898+(k+5)*78.233)*43758.5453123;return r-Math.floor(r);}
function body(g,name,x,y,h,opt={}){
 const im=FXI['darwin-pose-'+name];if(!im?.complete||!im.naturalWidth)return false;
 const w=im.naturalWidth*h/im.naturalHeight;trans(g,x,y,1,opt.opacity??1,opt.rot??0,opt.dir??1);
 g.drawImage(im,-w*(opt.ax??.49),-h,w,h);g.restore();return true;
}
const on=(p,name)=>G.hk.find(o=>o.kind===name&&o.by===p&&!o.dead);
function pose(g,p,bob=0){
 if(p.ko||p.hp<=0||p.state==='held'||p.state==='down')return false;
 const t=p.t||0,st=p.state;let c,k=120,ax=.49,y=0,r=0;
 if(st==='ult'&&t<49){c='evolve';k=124;r=-.03-.06*beat(t,10,33);y=-1;}
 else if(st==='jump'&&on(p,'birds')){c='lift';k=115;r=-.14+.24*beat(t,6,30);y=3;ax=.51;}
 else if(st==='cast'){
  if(p.cast==='dwflock'&&t<18){c='flock';k=117;ax=.47;r=.055*beat(t,4,8);}
  if(p.cast==='dwshield'&&t<18){c='adapt';k=115;r=-.045+.055*beat(t,5,9);}
  if(p.cast==='dwselect'&&t<30){c='fossil';k=120;r=-.06+.09*beat(t,7,15);}
 }
 if(!c&&(p.evoT>0||on(p,'evo'))){
  c='evolved';k=124;y=bob*.84;r=st==='walk'?.022*Math.sin(p.cyc||0):st==='atk'?.05:0;
 }
 return c?body(g,c,0,y,k,{ax,rot:r}):false;
}
function avian(g,x,y,size,d,u,type=0,a=1,wide=false){
 const palette=birds[Math.abs(type|0)%birds.length], flap=Math.sin(u),lift=flap*(wide?19:13);
 trans(g,x,y,size,a,.07*Math.cos(u),d);
 // Feather silhouette, not an icon. The real bird's projectile position is its body.
 curve(g,p=>{p.moveTo(-7,1);p.quadraticCurveTo(-9,-6,-23,-9-lift);p.quadraticCurveTo(-20,3-lift*.7,-1,6);p.closePath();},palette[2]);
 curve(g,p=>{p.moveTo(4,2);p.quadraticCurveTo(-2,-8,-8,-12-lift);p.quadraticCurveTo(-14,-11-lift,-23,-2-lift*.92);
  p.lineTo(-14,0-lift*.4);p.lineTo(-18,3-lift*.3);p.quadraticCurveTo(-4,6,4,2);p.closePath();},palette[0],'#30251f',.9);
 curve(g,p=>{p.moveTo(-8,0);p.quadraticCurveTo(-17,1,-21,5);p.lineTo(-13,4);p.lineTo(-16,8);p.lineTo(-5,5);p.closePath();},palette[2]);
 curve(g,p=>{p.moveTo(-10,3);p.quadraticCurveTo(-14,4,-2,-3);p.quadraticCurveTo(2,-8,9,-6);
  p.quadraticCurveTo(15,-1,8,3);p.quadraticCurveTo(-1,8,-10,3);p.closePath();},palette[1],'#30251f',.85);
 trace(g,[9,-3,16,-1,9,1],type%2?'#cfb27e':'#d59f60','#44301b',.65);
 line(g,'#fff1d66b',1,-4,2,0,3,4,1);
 ellipse(g,6,-3,1.25,1.25,'#171020');
 g.restore();
}
function feather(g,x,y,k,r,a,col='#d8b782'){
 trans(g,x,y,k,a,r);
 curve(g,p=>{p.moveTo(-8,5);p.quadraticCurveTo(-2,-8,14,-7);p.quadraticCurveTo(6,6,-8,5);},col);
 line(g,'#faf1c5a0',.9,-10,7,11,-5);line(g,'#e8ce9f80',.8,-5,5,0,-2,2,1,8,-3);
 g.restore();
}
function lift(g,o){
 const u=phase(o),y=o.y-o.z,x=o.x,d=o.by?.face||o.a||1,a=fade(o,3,9);
 for(let i=0;i<4;i++){
  const side=i%2?1:-1,k=(i+.4)/4,letgo=beat(u,.65,.97);
  const xx=x+d*(13-i*13)+side*(33+letgo*(32+i*7));
  const yy=y-71-k*40-Math.sin(o.t*.22+i)*10-letgo*19;
  avian(g,xx,yy,.73+(i%2)*.16,d,o.t*.69+i*.98,i,a,true);
  if(o.t<36&&i%2)feather(g,xx-d*21,yy+11,.38,o.t*.06,a*.74);
 }
}
function land(g,o){
 const u=phase(o),a=fade(o,2,19);
 if(o.r>0){g.save();g.globalAlpha*=a;ellipse(g,o.x,o.y,o.r+(G.pvp?PT.w*.4:0),45,'#aca05d1d','#c3aa6c7e',1.4);g.restore();}
 for(let i=0;i<8;i++){
  const d=i%2===1?1:-1,xx=o.x+d*(7+i*8)*u,yy=o.y-7-u*21*(1-u)*(1+i*.23);
  feather(g,xx,yy,.50+u*.18,d*u*1.5,a,i%2?'#c1ad79':'#d9d4aa');
 }
 if(o.a){
  g.save();g.globalAlpha*=a;ellipse(g,o.x,o.y-25-u*41,3.8,7,'#a9d77e');g.restore();
 }
}
function flock(g,o){
 const y=o.y-o.z,x=o.x,d=Math.sign(o.a)||1,u=o.t;
 avian(g,x,y,.94,d,u*.73+o.r*.77,o.r,fade(o,2,6),true);
 if(u>6)feather(g,x-d*13,y+3,.47,d*.7,fade(o)*.21,'#e6d7a0');
}
function peck(g,o){
 const y=o.y-o.z,x=o.x,u=phase(o),d=o.b||1,a=fade(o,1,11);
 avian(g,x+d*(8+30*u),y-(7+29*u),.67,d,T*u,o.a,a);
 for(let i=0;i<5;i++)feather(g,x+d*(i*5+7)*u,y-i*3*u,.28+i*.035,u*2.5,a*.92,i%2?'#85634b':'#e3c086');
}
function seed(g,o){
 const p=o.by;if(!p)return;
 const u=phase(o),a=fade(o,2,8),x=mix(o.x,p.x+p.face*13,u*u),y=mix(o.y-o.z,p.y-p.z-62,u)-Math.sin(u*PI)*19;
 ellipse(g,x,y,4.2,3,'#b8d876');
 feather(g,x-(p.x-o.x)*.043,y+2,.49,.5-u,a,'#a8ca70');
}
function ammonite(g,x,y,k,a=1,r=0,frag=0){
 trans(g,x,y,k,a,r);const n=48,pts=[];
 for(let i=0;i<n;i++){const t=i/n*T,rad=55+4*Math.sin(t*3)+1.4*Math.cos(t*11);pts.push(Math.cos(t)*rad,Math.sin(t)*rad*.89);}
 const basalt=grad(g,-40,-55,61,57,[[0,'#f6e3bc'],[.28,'#cb9e72'],[.62,'#9c7154'],[1,'#634336']]);
 trace(g,pts,basalt,'#f6d9ab',2);
 const spiral=[];
 for(let i=0;i<92;i++){const u=i/91,t=u*TAU2,rr=48*Math.pow(u,1.35);spiral.push(Math.cos(t)*rr,Math.sin(t)*rr*.85);}
 line(g,'#3d281f',5,...spiral);line(g,'#fff0b3b8',2,...spiral);
 for(let i=0;i<(frag?12:24);i++){
  const θ=i/24*T,q=45+2*Math.sin(θ*3),x=Math.cos(θ)*q,y=Math.sin(θ)*q*.89;
  line(g,i%4?'#7b523994':'#ffe2ac',1.4,x*.82,y*.84,x,y);
 }
 g.restore();
}
const TAU2=T*3.2;
function material(g,i,x,y,k,a=1,side=1,rotation=0){
 i=sat(i|0,0,6);trans(g,x,y,k,a,rotation,side);
 const col=wardCol[i],metal=grad(g,-23,-41,25,30,[[0,col],[.42,col+'b0'],[1,'#2c382761']]);
 if(i===0){trace(g,[-34,-27,-14,-47,8,-39,24,-25,28,-1,12,22,-7,23,-22,6],metal,'#ead7a7',1.25);
  line(g,'#866853',1.5,-26,-28,-12,-36,12,-25,18,-6,5,15,-8,14);}
 else if(i===1){
  for(let j=0;j<4;j++)trace(g,[-18+j*9,-36+j*3,1+j*7,-30+j*2,-6+j*8,-10+j*7,9+j*6,-12+j*8,-18+j*8,18+j*3],metal,col,1.2);}
 else if(i===2){for(let j=0;j<4;j++)curve(g,c=>{const u=j*10;c.moveTo(-29+u,-37+u);c.bezierCurveTo(2+u,-22+u,1-u,23-u,29,16-u);},null,j%2?col:'#e3f8ee',7-j*.88);}
 else if(i===3){for(let j=0;j<5;j++)feather(g,-8+j*6,-31+j*12,1.42,-1.5+j*.21,1,col);}
 else if(i===4){
  for(let j=0;j<5;j++)trace(g,[-26+j*3,-30+j*7,4+j*3,-39+j*9,20+j*2,-28+j*10,12+j*2,-13+j*11,-17+j*2,-9+j*7],metal,i%2?col:'#e2e4dd',1.3);}
 else if(i===5){for(let j=0;j<6;j++){const x=-15+j*6,y=-32+j*9;
  curve(g,c=>{c.moveTo(x-11,y-5);c.quadraticCurveTo(x-18,y+4,x-4,y+8);c.quadraticCurveTo(x+11,y+11,x+14,y-7);},null,col,3.8);}}
 else{for(let j=0;j<6;j++)feather(g,-28+j*9,-28+j*5,1.28,-1.15+j*.20,.98,wardCol[j]);}
 g.restore();
}
function ward(g,mode,x,y,h,w,p){
 const i=sat(mode-1,0,6),k=sat(h/116,.7,1.26);
 for(const d of [-1,1])material(g,i,x+d*w*.75,y-h*.67,k,.94,d,.03*Math.sin(p));
 coverTag(g,i,x+w*1.35,y-h*.89,1);
}
function coverTag(g,i,x,y,a){
 g.save();g.globalAlpha*=a;
 trace(g,[x-6,y-7,x+8,y-7,x+10,y+4,x+4,y+8,x-7,y+6],'#282620',wardCol[i],.8);
 feather(g,x,y,.32,-.4,.98,wardCol[i]);g.restore();
}
function shift(g,o){
 const p=o.by;if(!p)return;const u=phase(o),a=fade(o,2,12),i=sat(o.a-1,0,6);
 for(let j=0;j<9;j++){const d=j%2?1:-1,x=p.x+d*(18+j*4)*u,y=p.y-p.z-49-j*4-u*17;feather(g,x,y,.36+j*.07,d*u*2,a,wardCol[i]);}
}
function sample(g,o){
 const u=phase(o),a=fade(o,2,12),i=sat(o.a-1,0,6);
 for(let j=0;j<Math.max(3,o.r+1);j++){const d=j%2?1:-1;
  feather(g,o.x+d*(12+j*6)*u,o.y-o.z-18-j*7*u,.28,1.1*d*u,a,wardCol[i]);}
 if(o.b)coverTag(g,i,o.x+25,o.y-o.z-32,a);
}
function selectionPreview(g,o){
 const a=fade(o,4,2),u=phase(o),p=o.by;if(!p)return;
 ammonite(g,p.x+p.face*27,p.y-p.z-72,.29+u*.30,a*.91,p.face*.12);
 for(const e of o.tgs||[])if(live(e)){
  const x=e.x,y=e.y-e.z+5;
  g.save();g.globalAlpha*=a;for(const d of [-1,1])line(g,'#f6d29eae',1.5,x+d*(9+8*u),y-9,x+d*(9+8*u),y-1,x+d*5,y+3);g.restore();
 }
}
function selectionHit(g,o){
 const a=fade(o,2,12),u=phase(o),x=o.x,y=o.y-o.z;
 if(o.a)ammonite(g,x,y-15,.25+.24*u,a,-u*.74,1);
 for(let i=0;i<6;i++){const d=i%2?1:-1;feather(g,x+d*(4+i*6)*u,y+u*(7-i*3),.55,d*u*2,a,o.a?'#f4cba2':'#b7b383');}
}
function fossilWard(g,o){
 const p=o.by; if(!p?.barrier)return;
 const x=p.x,y=p.y-p.z,ratio=sat(p.barrier/18),a=fade(o,5,9);
 for(const d of [-1,1]){
  const off=d*(1-beat(o.t,0,15))*31;
  for(let i=0;i<3;i++)if(ratio>(i*.28)){
   const θ=(i*.09-.06)*d, k=(.25+i*.041)*(1.04-.13*beat(o.t,0,14));
   ammonite(g,x+d*(19+i*1.8)+off,y-51-i*19,k,a*(.77+.20*ratio),θ,1);
  }
 }
 if(ratio<.97){
  g.save();g.globalAlpha*=a;line(g,'#432d2c',1.8,x-21,y-85,x-17,y-74,x-25,y-67,x-20,y-60);
  if(ratio<.5)line(g,'#412e25',1.75,x+21,y-79,x+18,y-74,x+24,y-67,x+16,y-59);g.restore();
 }
}
function shellFlake(g,o){
 const u=phase(o),a=fade(o,1,14),n=o.a?9:4;
 for(let i=0;i<n;i++){const d=i%2?1:-1,x=o.x+d*(17+i*6)*u,y=o.y-o.z+46*u*u-i*4*u;
  trans(g,x,y,1,a,d*u*3.2);trace(g,[-1,-7,4,-4,4,6,-4,3],shell[i%4],'#f5d8a277',.7);g.restore();}
}
function evo(g,o){
 const p=o.by;if(!p)return;const left=o.life-o.t, y=p.y-p.z, x=p.x;
 const a=fade(o,4,19);if(o.t<31||left<31)for(let j=0;j<8;j++){
  const f=phase(o),u=o.t<31?sat(o.t/31):1-sat(left/31),d=j%2?1:-1;
  feather(g,x+d*(9+j*7)*u,y-73-j*3-34*(1-u),.50+j*.04,d*(u*2.6+f),a,j%3?'#bdce83':'#e5c68a');
 }
 // Tiny plumage counter sits outside the head bars, not a second shield.
 g.save();g.globalAlpha*=a;box(g,x+29,y-102,4,24,'#403d2e');box(g,x+29,y-78-24*sat(left/o.life),4,24*sat(left/o.life),'#c0cf84');g.restore();
}
function evoHit(g,o){
 const u=phase(o),a=fade(o,2,14);
 const x=o.x,y=o.y-o.z,d=o.x>=(o.px??o.x)?1:-1;
 if(o.a){avian(g,mix(o.px??x,x,u*1.6),y-8,.82,d,o.t*.7,2,a,true);}
 else{
  const extent=15+36*u;
  for(const side of [-1,1])for(let j=0;j<4;j++)feather(g,x+side*(extent+4*j),y-j*7,1-j*.11,side*(.6+j*.28),a,wardCol[j]);
 }
}
function dust(g,x,y,w,h,u,seed,a){
 for(let i=0;i<42;i++){
  const xx=x+randkey(i,seed)*w,yy=y+randkey(i,seed+1)*h-u*23*randkey(i,seed+3);
  ellipse(g,xx,yy,1+2.1*randkey(i,seed+2),.74+randkey(i,seed+5),'rgba(246,216,165,'+(a*(.13+randkey(i,seed+6)*.52))+')');
 }
}
function borders(g,y=0){
 box(g,0,0,960,19,'#100e12');box(g,0,521,960,19,'#100e12');
 box(g,0,0,960,540,glow(g,460,y||286,540,[[0,'#24142400'],[.55,'#24142406'],[1,'#1b1119d0']]));
}
function title(g,x,y,en,zh,subtitle,a){
 g.save();g.globalAlpha*=a;g.font='bold 30px Georgia,"Microsoft YaHei",serif';
 g.textAlign='left';g.fillStyle='#fff0d4';g.fillText(typeof LANG==='undefined'||!/^en/.test(LANG)?zh:en,x,y);
 g.font='bold 10px monospace';g.fillStyle='#ffd49e';g.fillText(subtitle,x+1,y+23);line(g,'#efd1a4',1,x,y+33,x+68,y+33);g.restore();
}
function fScene(g,u,p,reduced){
 const offer=beat(u,.04,.27),cleave=beat(u,.25,.55),build=beat(u,.52,.89),d=p?.face<0?-1:1;
 box(g,0,0,960,540,grad(g,0,0,960,440,[[0,'#261d27'],[.37,'#694334'],[.62,'#4a332c'],[1,'#221e20']]));
 box(g,0,0,960,540,glow(g,580,256,413,[[0,'#ffd69d72'],[.65,'#c4947551'],[1,'#a7664444']]));
 for(let i=0;i<11;i++){
  const y=140+i*28,h=15+i%3*5;
  curve(g,p=>{p.moveTo(0,y+51);p.bezierCurveTo(226,y-14,516,y+78,960,y-21);p.lineTo(960,y-21+h);p.bezierCurveTo(470,y+84,217,y+h,0,y+h+63);p.closePath();},i%3===0?'#a7654b32':i%3===1?'#dbab6a1f':'#211b204b');
 }
 const join=beat(u,.63,.91),push=reduced?0:.27*beat(u,.26,.50)*(1-beat(u,.69,.99));
 const hx=d>0?265:761,fx=d>0?593:407,focus=mix(252,270,cleave);
 g.save();g.translate(fx,278);g.scale(1+push,1+push);g.translate(-fx,-278);
 body(g,'fossil',hx,466,366,{dir:d,rot:d*(-.045+.055*offer),opacity:.78+.21*offer});
 const center=fx-d*21*cleave;
 ammonite(g,mix(center,hx,join*.77),mix(focus,336,join),1.26+.47*offer-.9*join,(.59+.38*offer)*(1-.69*join),-.1+cleave*.24,0);
 for(let i=0;i<6;i++){
  const side=i%2?1:-1,j=Math.floor(i/2);
  const rigX=mix(center+side*(22+j*16),fx+side*(98-j*9),cleave*(1-build*.88));
  const x=mix(rigX,hx+side*(34+j*2),join),y=mix(focus+(j-1)*49-21*cleave,252+j*34,join);
  const af=beat(u,.22+j*.064,.46+j*.045);
  if(join>0&&!reduced)line(g,'#ffe1a45a',1.5,mix(rigX,x,.43),y-11,x,y);
  ammonite(g,x,y,.34+j*.059+.19*build,af*.9,side*.21+build*.15,1);
 }
 if(!reduced)dust(g,320,137,456,299,u,7,.5);
 if(build>0){const target=mix(fx,hx,join),f=glow(g,target,focus,170,[[0,'#ffe4bc46'],[1,'#ffc69100']]);box(g,target-181,focus-170,364,340,f);}
 g.restore();
 borders(g);
 title(g,47,94,'SURVIVAL OF THE FITTEST','适者生存','F  /  FOSSIL INTO ARMOUR',beat(u,.10,.22)*(1-beat(u,.83,.98)));
}
function branch(g,x,y,dx,dy,w,shade){
 curve(g,c=>{c.moveTo(x,y);c.bezierCurveTo(x+dx*.17,y+dy*.64,x+dx*.83,y+dy*.76,x+dx,y+dy);},null,shade,w);
}
function uScene(g,u,p,reduced){
 const lens=beat(u,.02,.25),branches=beat(u,.16,.60),wings=beat(u,.41,.75),change=beat(u,.62,.92);
 const d=p?.face<0?-1:1, drift=reduced?0:26*branches, hx=mix(d>0?242:730,480,change*.77),base=458+drift;
 box(g,0,0,960,540,grad(g,0,0,960,540,[[0,'#212328'],[.47,'#3d533a'],[.73,'#775338'],[1,'#392824']]));
 box(g,0,0,960,540,glow(g,520,243,451,[[0,'#f9e6a38c'],[.34,'#d3c57954'],[1,'#77724600']]));
 for(let i=0;i<13;i++){
  const x=i*80-11;
  branch(g,x,488+i%3*17,33*(i%2?1:-1),-406-i%4*14,8+i%3,'#4e553465');
  for(let j=0;j<6;j++)feather(g,x+j*7,58+j*23,1.2+j*.09,j*.28,.29,'#aea767');
 }
 const a=branches*(1-change*.54),trunkY=446+drift, trunkX=574-d*31*change;
 branch(g,trunkX,trunkY,-12,-366*a,13,'#302e24');branch(g,trunkX-2,trunkY-6,-13,-360*a,5,'#8b7a4a');
 for(let i=0;i<8;i++){
  const sign=i%2?1:-1,j=Math.floor(i/2),x=trunkX-j*2,y=trunkY-55-j*64;
  const w=(119-j*12)*a, h=(88+j*2)*a;
  branch(g,x,y,sign*w,-h,9-j*.8,'#423623');
  branch(g,x+sign*w*.37,y-h*.44,sign*w*.81,-h*.58,3.9,'#aa92547e');
  for(let b=0;b<5;b++)feather(g,x+sign*w*(.69+b*.15),y-h*(.81+b*.04),1+b*.13,-.8*sign+i*.16,a*.76,b%2?'#8c9d65':'#c2c379');
 }
 const hb=385+10*lens;
 body(g,'evolve',hx,base,hb,{dir:d,rot:-d*.055*lens,opacity:(1-change)*.94});
 body(g,'evolved',hx,base,hb+36*change,{dir:d,rot:d*.027*change,opacity:change});
 const wingLength=reduced?200:284;
 for(const side of [-1,1])for(let i=0;i<9;i++){
  const k=(i+1)/10,x=480+side*k*wingLength*wings,y=259-k*(129-45*change)+21*Math.sin(k*PI);
  feather(g,x,y,(2.0-.5*k)*wings,side*(.66-i*.084),wings*(1-change*.67),i%3?'#dbc88b':'#b0c87b');
 }
 for(let i=0;i<7;i++){
  const z=randkey(i,1),rr=330-88*z;
  const x=mix(trunkX+(i-3)*35,481+(i-3)*89,change)+(reduced?0:Math.cos(u*6+i)*25);
  const y=387-((63+i%3*60)+rr*branches*.46)-wings*33;
  avian(g,x,y,.77+wings*.62,Math.sign(i-2)||1,u*34+i*2,i+1,a,true);
 }
 dust(g,80,62,806,406,u,2,wings*.67);
 if(change>.35){const flash=change*(1-change)*(reduced?.25:.63);
  box(g,0,0,960,540,glow(g,480,265,318,[[0,'rgba(255,240,168,'+flash+')'],[1,'#f9dc8d00']]));}
 borders(g,255);title(g,47,94,'EVOLUTION','进化','U  /  FINCHES · DIVERGENCE · FORM',beat(u,.13,.25)*(1-beat(u,.75,.93)));
}
function cinema(p,cue,g){
 const u=sat(Number(cue?.progress)||0),a=beat(u,0,.11)*(1-beat(u,.85,1));
 if(a<.002||!(cue.slot==='beam'||cue.slot==='ult'))return;
 g.save();try{g.globalAlpha*=a;g.lineCap='round';g.lineJoin='round';(cue.slot==='beam'?fScene:uScene)(g,u,p,!!cue.reducedMotion);}finally{g.restore();}
}
cinema.sound=cue=>{
 if(!AC||!cue)return;
 if(cue.slot==='beam'){
  noise(.24,.16,850,1.5,'bandpass',.02,.10,480);tone('triangle',171,103,.17,.20,.27,.14);
  tone('sine',276,113,.2,.22,.49,.12);noise(.15,.15,1170,1.1,'bandpass',.62,.09,777);
 }else if(cue.slot==='ult'){
  noise(.57,.11,720,1,'bandpass',.04,.13,1290);tone('sine',170,258,.49,.18,.18,.19,.12);
  for(let i=0;i<5;i++)tone('triangle',[486,586,698,851,993][i],[584,647,780,991,1129][i],.20,.085,.36+i*.12,.29,.037);
  tone('sine',204,79,.47,.24,1.07,.18,.04);noise(.27,.14,1700,1.1,'bandpass',1.34,.23,470);
 }
};
const fxSounds={
 'dw-lift':()=>{noise(.16,.14,1550,1.2,'bandpass',0,.1,2600);tone('sine',534,693,.11,.14,.025,.1);},
 'dw-land':()=>{noise(.13,.22,560,1.2,'bandpass',0,.13,230);tone('sine',247,352,.11,.14,.043,.09);},
 'dw-flock':()=>{for(let i=0;i<3;i++)tone('sine',690+i*107,542+i*91,.076,.11,i*.058,.21);noise(.16,.12,1830,1.5,'bandpass',0,.1,900);},
 'dw-peck':()=>tone('triangle',733,251,.06,.13,0,.05),
 'dw-shift':()=>{tone('triangle',286,496,.13,.17,0,.14);noise(.16,.17,1250,1.7,'bandpass',.041,.1,502);},
 'dw-fossil-open':()=>{noise(.17,.12,690,1.2,'bandpass',0,.11,442);tone('triangle',430,303,.13,.16,.031,.12);},
 'dw-fossil-close':()=>{tone('sine',172,51,.23,.26,0,.16);noise(.18,.23,1368,.8,'bandpass',0,.10,432);},
 'dw-shell':()=>{noise(.11,.24,2841,1.65,'bandpass',0,.13,860);tone('triangle',584,210,.10,.19,.012,.06);},
 'dw-evolve':()=>{tone('triangle',227,375,.29,.16,0,.22);tone('sine',109,59,.29,.25,.07,.14);noise(.23,.16,1460,1,'bandpass',.04,.13,588);}
};
return {pose,lift,land,flock,peck,seed,ward,shift,sample,selectionPreview,selectionHit,fossilWard,shellFlake,evo,evoHit,cinema,fxSounds,profile:Object.freeze({beam:.88,ult:1.82})};
})();
