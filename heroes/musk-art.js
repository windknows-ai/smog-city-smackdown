/* Musk's fictional recovery craft and stage material. All damage remains in HK. */
const MUSK_ART=(()=>{
'use strict';
const PI=Math.PI,TAU=PI*2,sat=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),mix=(a,b,u)=>a+(b-a)*u;
const ramp=(u,a,b)=>{const t=sat((u-a)/(b-a));return t*t*(3-2*t);};
const phase=o=>sat(o.t/o.life),fade=(o,a=3,b=10)=>sat((o.t+1)/a)*sat((o.life-o.t)/b);
const nickel='#d9e7ea',azure='#a7dce9',green='#a9e5b1',heat='#ffc489',dust='#ba8c66';
const seed=(i,k)=>{const s=Math.sin(i*17.9898+k*78.23)*43758.5453;return s-Math.floor(s);};
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
function path(g,draw,c,stroke=null,w=1){g.beginPath();draw(g);if(c){g.fillStyle=c;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
function shape(g,xy,c,stroke=null,w=1){path(g,p=>{p.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)p.lineTo(xy[i],xy[i+1]);if(c)p.closePath();},c,stroke,w);}
function line(g,c,w,...xy){shape(g,xy,null,c,w);}
function oval(g,x,y,w,h,c,stroke=null,k=1){
 if(w>0&&h>0)path(g,p=>p.ellipse(x,y,w,h,0,0,TAU),c,stroke,k);
}
function gradient(g,x,y,xx,yy,rows){const a=g.createLinearGradient(x,y,xx,yy);for(const [i,c] of rows)a.addColorStop(i,c);return a;}
function glow(g,x,y,r,rows){const a=g.createRadialGradient(x,y,0,x,y,Math.max(1,r));for(const [i,c] of rows)a.addColorStop(i,c);return a;}
function tr(g,x,y,k=1,a=1,r=0,d=1){g.save();g.translate(x,y);g.rotate(r);g.scale(k*d,k);g.globalAlpha*=sat(a);}
function paint(g,key,x,y,maxW,maxH,a=1,angle=0,d=1){
 const im=FXI['musk-auth-'+key];if(!im?.complete||!im.naturalWidth||a<.01||maxW<=0||maxH<=0)return false;
 const s=Math.min(maxW/im.naturalWidth,maxH/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;
 tr(g,x,y,1,a,angle,d);g.drawImage(im,-w/2,-h/2,w,h);g.restore();return true;
}
function body(g,key,x,y,h,a=1,r=0,d=1,ax=.47){
 const im=FXI['musk-auth-pose-'+key];if(!im?.complete||!im.naturalWidth||a<.01)return false;
 const w=h*im.naturalWidth/im.naturalHeight;
 tr(g,x,y,1,a,r,d);g.drawImage(im,-w*ax,-h,w,h);g.restore();return true;
}
function pose(g,p,bob=0){
 const t=p.t||0;let k,r=0,h=121;
 if(p.state==='ult'&&t<47){k='ult';h=122;r=-.04+.07*ramp(t,6,30);}
 else if(p.state==='jump'&&G.hk.some(o=>o.kind==='mk-air'&&o.by===p&&!o.dead)){k='jet';h=115;r=-.12+.15*ramp(t,12,32);}
 else if(p.state==='cast'){
  if(p.cast==='mkfalcon'&&t<18){k='launch';h=120;r=-.06+.12*ramp(t,5,10);}
  if(p.cast==='mkshield'&&t<14){k='tile';h=118;r=-.06+.08*ramp(t,1,7);}
  if(p.cast==='mklink'&&t<24){k='link';r=-.03+.07*ramp(t,7,12);}
 }
 return k?body(g,k,0,bob*.13,h,1,r):false;
}
function corners(g,x,y,w,h,c,s=1.4){
 for(const d of [-1,1])for(const b of [-1,1])line(g,c,s,x+d*(w-5),y+b*h,x+d*w,y+b*h,x+d*w,y+b*(h-4));
}
function disk(g,x,y,r,color,a=1){
 // hkArea pads side reach for a PvP fighter, not depth.
 const rx=r+(G.pvp?PT.w*.4:0),ry=r*.45;
 g.save();g.globalAlpha*=a;
 const c=gradient(g,x-rx,y,x+rx,y+rx*.5,[[0,'#7c806416'],[.5,color+'2f'],[1,'#777c7531']]);
 oval(g,x,y,rx,ry,c,color+'95',1.3);
 for(const d of [-1,1]){
  line(g,color,1.55,x+d*(rx-8),y-4,x+d*rx,y-4,x+d*rx,y+4);
  line(g,color+'94',1.2,x-7,y+d*ry,x+7,y+d*ry);
 }
 g.restore();
}
function pulses(g,x,y,r,u,a,kind){
 const n=kind===4?8:6;g.save();g.globalAlpha*=a;
 for(let i=0;i<n;i++){
  const th=TAU*(i+.5)/n,rx=Math.cos(th)*r,ry=Math.sin(th)*r*.46;
  const xx=x+rx*u,yy=y+ry*u-12-34*(1-u)*(1-u);
  if(kind===4)paint(g,'tile',xx,yy,17+10*(1-u),21+8*(1-u),.89,th+u*3,i%2?1:-1);
  else paint(g,'exhaust',xx,yy,25+20*(1-u),42+25*(1-u),.75,th+PI/2,i%2?1:-1);
 }
 g.restore();
}
function impact(g,o){
 const a=fade(o,1,18),u=phase(o),x=o.x,y=o.y-o.z;
 if(o.a===6){
  paint(g,'exhaust',x+o.b*(5+18*u),y-6,47+25*u,49,a,PI*.53*o.b,o.b||1);return;
 }
 if(o.a===5){
  const size=1+u;
  paint(g,'exhaust',x,y-16,236*size,232*size,a,PI*.39,1);
  paint(g,'exhaust',x-45*u,y+3,122,122,a*.81,-PI*.68,-1);
  paint(g,'exhaust',x+45*u,y+3,122,122,a*.81,PI*.68,1);
  return;
 }
 const r=o.r||100,col=o.a===4?heat:o.a===2||o.a===3?green:heat;
 if(o.t<10)disk(g,x,y,r,col,a*.72*(1-u));
 if(o.a!==4){
  paint(g,'exhaust',x,y-19,Math.min(r,118),67+29*u,a*.84,-PI*.13,1);
  if(o.a===2||o.a===3)paint(g,'return',x,y-28+u*11,46,67,a*(1-u),-.15+.33*u,1);
 }
 pulses(g,x,y,r*.78,u,a,o.a);
}
function air(g,o){
 const p=o.by,a=fade(o,2,13),x=p?.x??o.x,y=(p?.y??o.y)-(p?.z??o.z),z=p?.z??o.z,d=p?.face||o.a||1,u=o.t;
 const plume=23+Math.abs(Math.sin(u*.49))*19,front=13*Math.sin(u*.07);
 paint(g,'exhaust',x-d*28,y-21+plume*.31,33,plume*1.46,a,.17*d,d);
 paint(g,'exhaust',x-d*41,y-27+plume*.32,20,plume*1.13,a*.84,-.19*d,d);
 if(z>18){
  g.save();g.globalAlpha*=a*.64;
  const y0=p?.y??o.y;
  // Shadow projection only: no pretense this is an immutable damage prediction.
  oval(g,x,y0,27,8,'#1e283a62',o.b?green+'aa':'#d5d9cd70',1);
  corners(g,x,y0,34,10,o.b?green:nickel);g.restore();
 }
 if(o.b){g.save();g.globalAlpha*=a;oval(g,x-d*25,y-61+front*.16,3,2,green);g.restore();}
}
function rocket(g,o){
 const u=phase(o),a=fade(o,2,4),x=o.x,y=o.y-o.z,d=o.a||1;
 const dy=o.b||0,ang=d*.028*dy;
 for(let i=1;i<=4;i++){
  const bx=x-d*i*(7+u*4),by=y-dy*i*2;
  paint(g,'exhaust',bx-d*16,by+1,31-i*3,53-i*5,a*(.50-i*.082),-d*PI*.49,d);
 }
 paint(g,'boost',x,y,81,46,a,ang,d);
 if(o.r>0){g.save();g.globalAlpha*=a;oval(g,x-d*19,y+7,3,2,green);g.restore();}
}
function drop(g,o){
 const u=phase(o),a=fade(o,2,3),x=o.x,y=o.y,ry=y-370*(1-u*u),n=o.a;
 disk(g,x,y,o.r,green,a*(.55+.34*u));
 for(let i=0;i<3;i++){
  const range=18+i*9,s=4+i*4;
  g.save();g.globalAlpha*=a*.84;
  line(g,green+'b3',1.35,x-range,y-s,x-range+4,y-s+4,x-range+11,y-s+4,x-range+14,y-s);
  line(g,green+'b3',1.35,x+range,y-s,x+range-4,y-s+4,x+range-11,y-s+4,x+range-14,y-s);g.restore();
 }
 const kick=ramp(u,.5,.91),width=n===1?52:68;
 paint(g,'return',x,ry-38,width,102,a,.12*Math.sin(u*PI)*(.74-kick),1);
 paint(g,'exhaust',x,ry-1+13*kick,30,37+26*kick,a*(.78+.20*Math.cos(o.t*1.97)),.03,1);
}
function tiles(g,o){
 const p=o.by;if(!p||p.tileHp<=0)return;
 const x=p.x,y=p.y-p.z,capacity=o.a>=2?60:40,health=sat((p.tileHp||o.r)/capacity),hot=sat(o.b/capacity);
 const a=fade(o,5,9),collar=ramp(o.t,0,11);
 const sw=19*(1-collar),h=62;
 for(const d of [-1,1]){
  const xx=x+d*(18+sw),yy=y-h-d*2;
  paint(g,'tile',xx,yy,49+5*health,65,a,.18*d,d);
  if(hot>0)paint(g,'exhaust',xx+d*3,yy+11,21,40,a*hot*.66,PI*.14*d,d);
 }
 g.save();g.globalAlpha*=a;
 const y0=y-88;
 for(let i=0;i<5;i++){
  const xx=x-16+i*8,ready=health*5>i-.01;
  line(g,ready?(i<hot*5?heat:azure):'#463d3eaa',2,xx,y0,xx+5,y0);
 }
 g.restore();
}
function tileContact(g,o){
 const u=phase(o),a=fade(o,1,12),x=o.x,y=o.y-o.z-54,d=o.a||1;
 paint(g,'tile',x+d*(23+u*21),y-u*21,35,46,a,d*u*.7,d);
 paint(g,'exhaust',x+d*(22+u*12),y-u*18,18,37,a*.64,-d*PI*.29,d);
}
function cool(g,o){
 const a=fade(o,2,15),u=phase(o),x=o.x,y=o.y-o.z-56;
 for(let i=0;i<5;i++){
  const d=i%2?1:-1;
  paint(g,'tile',x+d*(18+i*6)*u,y+u*u*(29+i*4)-i*3,13+i*2,18+i*3,a,d*u*.79,d);
 }
}
function scan(g,o){
 const a=fade(o,2,7),x=o.x,d=o.a||1,r=o.r||26,top=75,y=GB+6,strength=o.b?.70:1;
 if(x<-r-72||x>W+r+72)return;
 const panel=gradient(g,x-r,top,x+r,top,[[0,'#c4e8df00'],[.29,'#b6ecea29'],[.48,'#d2f2e65e'],[.55,'#e2f4ea64'],[1,'#a6d8f700']]);
 g.save();g.globalAlpha*=a*strength;
 // The ground strip is precisely as wide as the live scan; no bright wash across the view.
 rect(g,x-r,top,r*2,y-top,panel);
 line(g,(o.b?green:azure)+'77',1,x-r,top+9,x-r,y);line(g,(o.b?green:azure)+'77',1,x+r,top+9,x+r,y);
 for(let i=0;i<7;i++){
  const k=(i*.16+o.t*.067)%1,yy=mix(top+13,y,k);
  line(g,nickel+'b5',1.12,x-9,yy,x+d*(5+11*(1-k)),yy+d*4);
 }
 const gy=GB-8;
 corners(g,x,gy-9,r,9,o.b?green:azure,1.45);
 line(g,nickel,1.6,x-10*d,gy-4,x+4*d,gy-4,x+10*d,gy-9,x+4*d,gy-14,x-10*d,gy-14);
 g.restore();
 paint(g,'relay',x,top+2,94,44,a*strength,d*.073,d);
}
function ship(g,o){
 const up=o.t<55,k=up?o.t/55:(o.t-55)/55,x=up?o.b:o.a,y=up?o.y-k*k*900:o.y-900*(1-k*k),a=fade(o,3,2);
 // Two different true regions: source-centred weaker reach, horizontal stronger touchdown band.
 const r=AUTO_TARGET_RANGE,ry=r/1.6,q=phase(o),x0=Math.max(0,o.a-260),x1=Math.min(W,o.a+260);
 g.save();g.beginPath();g.rect(0,GT,W,GB-GT);g.clip();
 g.globalAlpha*=sat(.19+q*.47);
 oval(g,o.x,o.y,r,ry,'#80c8de1f','#8ed8e483',1.45);
 g.beginPath();g.ellipse(o.x,o.y,r,ry,0,0,TAU);g.clip();
 rect(g,x0,GT,x1-x0,GB-GT,gradient(g,x0,GT,x1,GB,[[0,'#d89b5624'],[.53,'#ffbf7a55'],[1,'#d89b5624']]));
 for(const xx of [x0,x1])line(g,heat,1.75,xx,GT,xx,GB);
 corners(g,o.a,o.y,29+37*(1-q),13,heat,1.8);
 g.restore();
 if(y<-218)return;
 const θ=up?0:PI,dir=up?1:-1;
 paint(g,'exhaust',x,y+dir*(65+17*k),91,139,a,.04*dir,dir);
 paint(g,'ship',x,y,131,205,a,θ,1);
}
function local(p,c,g){
 if(!p||c?.slot!=='beam')return;
 const u=sat(Number(c.progress)||0),open=ramp(u,.15,.51),release=ramp(u,.50,.70),tail=1-ramp(u,.78,1);
 const a=ramp(u,0,.10)*tail,d=p.face||1;
 if(a<.01)return;
 // Normal battle camera; the unfolded handheld relay and lamps stay at the caster's hand.
 const x=p.x+d*(27+open*12),y=p.y-p.z-69-open*8;
 g.save();try{
  paint(g,'relay',x,y,45+40*open,33+17*open,a,d*(-.59+open*.72),d);
  const fire=release*(1-ramp(u,.69,.88));
  if(fire>.01){
   g.globalAlpha*=a;const c=glow(g,x+d*7,y-4,14,[[0,'rgba(205,248,223,'+fire+')'],[1,'#b1eadc00']]);
   oval(g,x+d*7,y-4,14,11,c);
   for(let i=0;i<3;i++)line(g,green+'b0',1.1,x+d*(12+i*5),y-1-i*4,x+d*(17+i*7),y-5-i*5);
  }
 }finally{g.restore();}
}
function stageBackground(g){
 const im=FXI['musk-auth-stage'];
 if(!im?.naturalWidth)return false;
 const k=Math.max(960/im.naturalWidth,540/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;
 g.drawImage(im,(960-w)/2,(540-h)/2,w,h);return true;
}
function film(p,c,g){
 if(c?.slot==='beam'){if(typeof CINE_F_LOCAL==='undefined')local(p,c,g);return;}
 if(c?.slot!=='ult')return;
 const u=sat(Number(c.progress)||0),a=ramp(u,0,.09)*(1-ramp(u,.85,1));if(a<.01)return;
 const prep=ramp(u,.12,.35),rise=ramp(u,.29,.60),coast=ramp(u,.54,.80),d=p?.face<0?-1:1,red=!!c.reducedMotion;
 g.save();try{
 g.globalAlpha*=a;
 if(!stageBackground(g))rect(g,0,0,960,540,gradient(g,0,0,960,540,[[0,'#182833'],[.44,'#284252'],[.7,'#414050'],[1,'#62402d']]));
 const relief=glow(g,603,264,401,[[0,'#bae2e557'],[.58,'#7d9eaf11'],[1,'#221d2200']]);rect(g,0,0,960,540,relief);
 const hx=d>0?205:756, sx=mix(601,511,coast), sy=mix(356,107,rise)+(red?12:31)*coast;
 body(g,'ult',hx,467,341+27*prep,1-.52*ramp(u,.64,.93),-.025*d+.044*d*prep,d);
 const flip=(prep*.08-rise*.19+coast*.69)*(red?.45:1);
 const tail=sat(prep*(1-.55*coast));
 if(tail>.03){
  paint(g,'exhaust',sx+5*rise,sy+92+19*rise,117+60*rise,207+55*rise,tail,.04+flip*.56,1);
  if(!red)paint(g,'exhaust',sx+31*rise,sy+140,93+25*rise,208,tail*.44,.19,1);
 }
 paint(g,'ship',sx,sy,151+25*prep,226+41*prep,1,flip,1);
 if(u>.53&&!red)for(let i=0;i<16;i++){
  const v=seed(i,4),xx=sx+(seed(i,7)-.5)*(96+rise*155),yy=sy+43+coast*204+v*89;
  oval(g,xx,yy,1.1+v,1.1+v,'rgba(242,205,155,'+(v*.36*(1-coast*.49))+')');
 }
 // A faded tracking postcard slides in as the animated spacecraft clears the platform.
 if(coast>.05){
  const x=710,y=286,h=65*coast,w=102;
  g.save();g.globalAlpha*=coast*.67;
  const shade=gradient(g,x-w,y-h,x+w,y+h,[[0,'#20374bca'],[.54,'#3c596980'],[1,'#68534d75']]);
  rect(g,x-w,y-h,w*2,h*2,shade);corners(g,x,y,w,h,nickel+'94');
  paint(g,'return',x+19,y-8,56,97,coast*.87,.15,1);
  line(g,green+'b7',1.6,x-58,y+21,x-21,y+21,x+1,y+13);
  g.restore();
 }
 rect(g,0,0,960,540,glow(g,491,244,546,[[0,'#10132100'],[.55,'#10132113'],[1,'#101321ba']]));
 rect(g,0,0,960,18,'#0d1017');rect(g,0,522,960,18,'#0d1017');
 g.globalAlpha*=ramp(u,.10,.26)*(1-ramp(u,.77,.98));g.textAlign='left';g.fillStyle=nickel;g.font='700 32px Georgia,"Microsoft YaHei",serif';
 g.fillText(typeof LANG==='undefined'||!/^en/.test(String(LANG))?'星舰':'STARSHIP',47,96);
 g.font='700 10px monospace';g.fillStyle=heat;g.fillText('U  /  ASCENT · RECOVERY BURN',49,121);line(g,azure+'a6',1.2,49,134,123,134);
 }finally{g.restore();}
}
film.sound=c=>{
 if(!AC||c?.mute||c?.silent)return;
 if(c.slot==='beam'){
  tone('triangle',618,795,.11,.14,.08,.17);tone('sine',838,1091,.18,.16,.245,.19);
  noise(.12,.12,2710,1.6,'bandpass',.41,.11,1540);tone('triangle',1178,580,.15,.15,.52,.13);
 }else if(c.slot==='ult'){
  tone('sine',85,137,.72,.25,.04,.19,.12);
  noise(.62,.20,385,1.2,'lowpass',.274,.15,1088);
  for(let i=0;i<5;i++)tone('triangle',[207,305,393,512,663][i],[244,330,448,588,723][i],.29,.102,.36+i*.13,.20);
  noise(.39,.17,1362,1.1,'bandpass',1.08,.15,584);
  tone('sine',257,67,.45,.24,1.27,.22,.04);
 }
};
const sound={
 'mk-jet':()=>{noise(.22,.25,1334,1.2,'bandpass',.01,.14,2232);tone('triangle',138,276,.18,.17,0,.12);},
 'mk-launch':()=>{tone('triangle',157,437,.22,.19,0,.13);noise(.20,.25,1158,1.3,'bandpass',.02,.15,1590);},
 'mk-armed':()=>{tone('sine',609,710,.072,.15,0,.12);tone('triangle',911,801,.13,.17,.09,.17);},
 'mk-touch':()=>{tone('sine',129,53,.21,.27,0,.14);noise(.20,.22,1042,.85,'bandpass',.01,.10,375);},
 'mk-catch':()=>{tone('triangle',530,623,.11,.17,0,.12);noise(.16,.21,1500,1.2,'bandpass',.06,.10,508);},
 'mk-tile-open':()=>{for(let i=0;i<3;i++)tone('triangle',298+i*117,224+i*82,.065,.20,i*.042,.10);},
 'mk-tile-catch':()=>{noise(.080,.18,2428,1.8,'bandpass',0,.14,1106);tone('triangle',408,229,.12,.15,.025,.13);},
 'mk-scan':()=>tone('sine',731,1130,.29,.19,0,.17),
 'mk-scan-back':()=>tone('sine',1170,617,.29,.16,.017,.15),
 'mk-liftoff':()=>{tone('sine',91,185,.52,.20,.02,.14,.12);noise(.44,.19,548,.91,'bandpass',.07,.15,1490);},
 'mk-ship-touch':()=>{tone('sine',147,39,.38,.32,0,.17);noise(.25,.28,1422,1.0,'bandpass',.02,.14,345);}
};
return {pose,air,rocket,drop,tiles,tileContact,cool,scan,ship,impact,fLocal:local,cinema:film,sound,profile:Object.freeze({beam:.80,ult:1.82})};
})();
