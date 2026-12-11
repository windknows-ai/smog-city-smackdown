/* Jensen Huang: leather, parallel hardware lanes, coolant and dispatch cabinets. */
const JH_ART=(()=>{
'use strict';
const PI=Math.PI,TAU=PI*2,sat=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),mix=(a,b,u)=>a+(b-a)*u;
const ramp=(u,a,b)=>{const t=sat((u-a)/(b-a));return t*t*(3-2*t);};
const phase=o=>sat(o.t/o.life),fade=(o,a=3,b=9)=>sat((o.t+1)/a)*sat((o.life-o.t)/b);
const acid='#b8ee9b',ghost='#c0f4dc',copper='#ddaa73',teal='#86dfdd',white='#f5f4dc',slate='#263c3f';
const rand=(i,k)=>{const x=Math.sin((i+.43)*12.9898+78.233*k)*43758.5453;return x-Math.floor(x);};
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
function path(g,f,fill,stroke=null,w=1){g.beginPath();f(g);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
function points(g,p,fill,stroke=null,w=1){path(g,g=>{g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);if(fill)g.closePath();},fill,stroke,w);}
function line(g,c,w,...p){points(g,p,null,c,w);}
function oval(g,x,y,rx,ry,c,stroke=null,w=1){if(rx>0&&ry>0)path(g,p=>p.ellipse(x,y,rx,ry,0,0,TAU),c,stroke,w);}
function grad(g,x,y,xx,yy,s){const c=g.createLinearGradient(x,y,xx,yy);for(const [t,k] of s)c.addColorStop(t,k);return c;}
function glow(g,x,y,r,s){const b=g.createRadialGradient(x,y,0,x,y,Math.max(1,r));for(const [k,c] of s)b.addColorStop(k,c);return b;}
function t(g,x,y,s,a=1,r=0,d=1){g.save();g.translate(x,y);g.rotate(r);g.scale(s*d,s);g.globalAlpha*=sat(a);}
function asset(key){return FXI['jensen-auth-'+key];}
function art(g,key,x,y,w,h,a=1,r=0,d=1){
 const im=asset(key);if(!im?.complete||!im.naturalWidth||a<.01||w<=0||h<=0)return false;
 const k=Math.min(w/im.naturalWidth,h/im.naturalHeight);w=k*im.naturalWidth;h=k*im.naturalHeight;
 t(g,x,y,1,a,r,d);g.drawImage(im,-w/2,-h/2,w,h);g.restore();return true;
}
function body(g,key,x,y,h,a=1,r=0,d=1,ax=.49){
 const im=asset('pose-'+key);if(!im?.complete||!im.naturalWidth||a<.01)return false;
 const w=h*im.naturalWidth/im.naturalHeight;
 t(g,x,y,1,a,r,d);g.drawImage(im,-ax*w,-h,w,h);g.restore();return true;
}
function pose(g,p){
 const tt=p.t||0;let k,h=121,r=0,ax=.49;
 if(p.state==='ult'&&tt<56){k='rack';h=120;r=-.04+.09*ramp(tt,22,46);}
 else if(p.state==='cast'){
  if(p.cast==='jhroll'&&tt<16){
   // Remove the generic inherited squash, keeping the authored leather posture proportional.
   const sy=p.sy||1,sx=sat(2-sy,.78,1.25),rise=tt>=11;
   g.save();g.scale(1/sx,1/sy);
   const drawn=body(g,rise?'rise':'roll',rise?5:1,0,rise?111:82,1,rise?.05:.41+tt*.089,1,rise?.52:.47);
   g.restore();return drawn;
  }
  if(p.cast==='jhgpu'&&tt<16){k='array';r=-.05+.11*ramp(tt,4,8);h=120;}
  if(p.cast==='jhcool'&&tt<14){k='cool';r=-.05+.08*ramp(tt,1,7);}
  if(p.cast==='jhray'&&tt<22){k='trace';r=-.05+.13*ramp(tt,4,10);}
 }
 return k?body(g,k,0,0,h,1,r,1,ax):false;
}
function corner(g,x,y,w,h,c,k=1){
 for(const d of [-1,1])for(const e of [-1,1]){
  line(g,c,k,x+d*(w-7),y+e*h,x+d*w,y+e*h,x+d*w,y+e*(h-5));
 }
}
function roll(g,o){
 const a=fade(o,2,8),u=phase(o),x=o.px??o.x,y=o.py??o.y,d=o.a||1;
 if(a<.01)return;
 const lastSpan=Math.abs(x-o.x);
 for(let i=0;i<3;i++){
  const tx=x-d*Math.min(lastSpan,i*13+7),yy=y+1-i*.5;
  art(g,'mist',tx,yy,34+i*8,12+i*2,a*(.59-i*.13),-.12*i,d);
 }
 // Only PvP hits along the slid lane; in PvE draw soles/dust, not an attack area.
 if(o.b&&lastSpan>12){
  const l=Math.min(o.x,x)-PT.w/2,r=Math.max(o.x,x)+PT.w/2,yy=y-(o.r||36);
  g.save();g.globalAlpha*=a*.53;
  line(g,acid+'85',1.18,l,yy,r,yy);line(g,acid+'85',1.18,l,y+(o.r||36),r,y+(o.r||36));g.restore();
 }
 if(u>.47&&o.by?.critNext){
  art(g,'packet',o.by.x+d*13,o.by.y-o.by.z-62,22,12,a*.73,-.25*d,d);
 }
}
function bus(g,o){
 const p=o.by,d=o.a||1,x=(p?.x??o.x)+d*23,y=(p?.y??o.y)-(p?.z??o.z)-62,u=phase(o),a=fade(o,1,14);
 const n=o.r||5,spread=o.b?3.2:5;
 for(let i=0;i<n;i++){
  const offset=(i-(n-1)/2)*spread,k=1-ramp(u,i*.025,.61+i*.035);
  if(k>.03)art(g,'card',x+d*(4+i*2+u*17),y+offset,43,11,a*k,Math.atan2(offset,34)*.64,d);
 }
 art(g,'packet',x+d*18,y,29,15,a*.70,-.08*d,d);
}
function pixel(g,o){
 const u=phase(o),d=o.px||o.by?.face||1,x=o.x,y=o.y-o.z,idx=o.a||0,a=fade(o,2,4);
 const pulse=Math.sin(o.t*.38+idx*.69)*.2;
 art(g,'packet',x-d*(9+u*5),y-1,34,11,a*.72,.062*(idx-2),d);
 art(g,'card',x,y,53+(idx%2)*3,33,a,(-.44+pulse)*d,d);
 if(o.r>0){g.save();g.globalAlpha*=a;line(g,acid,1,x-d*19,y+9,x-d*13,y+4,x-d*9,y+9);g.restore();}
}
function chipHit(g,o){
 const u=phase(o),a=fade(o,1,12),x=o.x,y=o.y-o.z,n=o.a|0;
 if(n===0)art(g,'mist',x,y+6,44+32*u,25+14*u,a*.79,.16*(o.b||1));
 else art(g,'packet',x,y,48+44*u,23+8*u,a,(n===3?.50:.29)*u,1);
 g.save();g.globalAlpha*=a;
 if(n===1){
  const count=sat(o.b,1,8);for(let j=0;j<count;j++)rect(g,x-13+(j%4)*7,y-23-7*Math.floor(j/4)-5*u,3,3,j%2?ghost:acid);
 }
 for(let j=0;j<5;j++){
  const d=j%2?1:-1,tx=x+d*(3+j*7)*u,ty=y-(12-j*3)*u;
  points(g,[tx-2,ty+1,tx+1.5,ty-2,tx+4,ty+1,tx+1.1,ty+3],j%2?acid:copper);
 }
 g.restore();
}
function cool(g,o){
 const p=o.by;if(!p||p.cls!=='jensen')return;
 const x=p.x,y=p.y-p.z,d=p.face||1,u=phase(o),a=fade(o,7,10);
 art(g,'coolant',x+d*(19+14*(1-ramp(o.t,0,17))),y-63,64,61,a,.082*d,d);
 if(o.b>0)art(g,'packet',x+d*17,y-31,23,12,a*.83,-.2*d,d);
 for(let i=0;i<3;i++){
  const k=(o.t*.043+i*.29)%1;
  art(g,'mist',x+d*(23+k*7),y-48-k*35,27+13*k,18+6*k,a*(.22+.30*(1-k)),.15*d,d);
 }
 g.save();g.globalAlpha*=a;line(g,'#34444a9d',2.7,x-12,y-92,x+12,y-92);
 line(g,teal,1.4,x-12,y-92,x-12+24*(1-u),y-92);g.restore();
}
function coolHit(g,o){
 const a=fade(o,1,12),u=phase(o),d=o.a||1,x=o.x+d*(20+17*u),y=o.y-o.z-58-u*12;
 art(g,'mist',x,y,72+31*u,44+21*u,a,-.41*d,d);
}
function coolEnd(g,o){
 const a=fade(o,2,13),u=phase(o),d=o.a||1,y=o.y-o.z-51;
 art(g,'mist',o.x+d*(27+u*15),y-u*28,47+40*u,34+u*19,a,.23*d,d);
}
function rays(g,o){
 const pts=o.pts;if(!pts||pts.length<2)return;const u=phase(o),a=fade(o,1,14);
 g.save();g.globalAlpha*=a;
 for(let i=1;i<pts.length;i++){
  const prev=pts[i-1],next=pts[i],x=prev[0],y=prev[1]-54,xx=next[0],yy=next[1]-54;
  const d=Math.sign(xx-x)||1,hit=!!((o.b|0)&(1<<(i-1))),c=hit?acid:teal;
  const start=i===1?-o.z:0,α=.69+.31*(i===1?1:0);
  const rail=grad(g,x,y,xx,yy,[[0,c+'46'],[.5,c+'c0'],[1,white+'d9']]);
  // Paint moving signal packets as the visual body of the trace; the fine
  // translucent guide only connects the native, already-settled route.
  g.save();g.globalAlpha*=.34;
  line(g,rail,1.3,x,y+start,xx,yy);
  g.restore();
  for(let j=0;j<2;j++){
   const t0=sat(u*(.87+j*.43)+j*.28),px=mix(x,xx,t0),py=mix(y+start,yy,t0);
   art(g,'packet',px,py,67+15*j,23+4*j,α*(1-u),Math.atan2(yy-y-start,xx-x),1);
  }
  if(hit)corner(g,xx,yy,12,10,acid+'bb',1.15);
  else art(g,'crystal',xx-d*4,yy,27,31,α,-.33*d,d);
 }
 g.restore();
}
function rackStatus(g,x,y,a,num,port,head=0){
 g.save();g.globalAlpha*=a;
 for(let i=0;i<5;i++){
  const py=y-86+i*9,done=i<num,active=i===port;
  oval(g,x,py,active?2.4:1.7,active?2.0:1.6,done?(active?white:acid):'#58706d');
  if(active)art(g,'packet',x+13,py,22,10,.56+head*.27,.08,1);
 }
 g.restore();
}
function rackGround(g,o){
 const x=o.x,y=o.y,rx=AUTO_TARGET_RANGE,ry=rx/1.6,phase=(o.t-20+180)%30;
 const a=fade(o,3,10)*(o.t<20?.51:.17+(1-sat(phase/7))*.31);
 g.save();g.globalAlpha*=a;g.beginPath();g.rect(0,GT,W,GB-GT);g.clip();
 if(FXQ>=.7)g.setLineDash([6,7]);
 oval(g,x,y,rx,ry,null,acid+'98',1.4);g.setLineDash([]);
 for(const d of [-1,1])line(g,acid+'ad',1.2,x+rx*d,y-5,x+rx*d,y+5);
 g.restore();
}
function rack(g,o){
 const a=fade(o,6,15),u=phase(o),y=o.y,d=o.b||1,x=o.x,placed=ramp(o.t,0,15);
 art(g,'rack',x,y-54,93-11*(1-placed),118-26*(1-placed),a,.035*d,d);
 rackStatus(g,x-16*d,y,a*.92,o.r||0,(o.r||0)-1,Math.sin(u*TAU));
 if(o.r>=4)art(g,'mist',x+d*19,y-79-8*u,29+17*u,36,a*.48,.38*d,d);
}
function dispatch(g,o){
 const u=phase(o),a=fade(o,1,13),x=o.x,y=o.y-78,cols=[acid,teal,ghost,copper,white],color=cols[(o.a-1)%5]||acid;
 rackStatus(g,x-14,y+78,a,5,Math.max(0,o.a-1),u);
 if(!o.b){
  art(g,'mist',x,y-9-u*13,28+16*u,24,a*.62,-.15);return;
 }
 const xx=o.px??x,yy=o.py??y,d=Math.sign(xx-x)||1,θ=Math.atan2(yy-y,xx-x);
 g.save();g.globalAlpha*=a*sat(1-u*.8);
 // Short complete line after the resolved dispatch, distinct from a lingering hit field.
 line(g,color+'72',1.25,x,y,xx,yy);
 for(let i=0;i<4;i++){
  const w=sat((i+u*3.9)*.22),px=mix(x,xx,w),py=mix(y,yy,w);
  art(g,'packet',px,py,44,14,(1-u)*(.73+i*.06),θ,1);
 }
 if(o.r>0){corner(g,xx,yy,13+9*u,12+7*u,color+'dd',1.3);art(g,'packet',xx,yy,26+25*u,19,a,θ,d);}
 g.restore();
}
function nativeU(g,p){
 if(p.t>=42)return;
 const u=ramp(p.t,1,38),d=p.face||1,x=p.x+d*(24+11*u),y=p.y-p.z-37-10*u;
 art(g,'rack',x,y,36+12*u,60+15*u,u*.96,-d*.22*(1-u),d);
}
function localF(p,c,g){
 if(!p||c?.slot!=='beam')return;
 const u=sat(Number(c.progress)||0),open=ramp(u,.16,.59),tail=1-ramp(u,.81,.99),a=ramp(u,0,.10)*tail,d=p.face||1;
 if(a<.01)return;
 const x=p.x+d*(21+16*open),y=p.y-p.z-66-11*open;
 // No camera effects, paint only the foreground crystal and reading near his hands.
 g.save();try{
  art(g,'crystal',x,y,51+15*open,46+13*open,a,d*(-.58+.77*open),d);
  for(let j=0;j<3;j++){
   const k=ramp(u,.17+j*.12,.46+j*.10),xx=x+d*(8+j*8+15*k),yy=y-6-j*4-k*11;
   art(g,'packet',xx,yy,17+j*4,9,a*k*.85,-d*.26,d);
  }
  const flash=open*(1-ramp(u,.63,.94));
  if(flash>.04){
   g.globalAlpha*=a;oval(g,x+d*9,y-6,10,10,glow(g,x+d*9,y-6,11,[[0,'rgba(235,255,215,'+flash+')'],[1,'#a8f0b700']]));
  }
 }finally{g.restore();}
}
function stage(g){
 const im=asset('stage');
 if(!im?.complete||!im.naturalWidth)return false;
 const k=Math.max(960/im.naturalWidth,540/im.naturalHeight),w=k*im.naturalWidth,h=k*im.naturalHeight;
 g.drawImage(im,(960-w)/2,(540-h)/2,w,h);return true;
}
function cinema(p,c,g){
 if(c?.slot==='beam'){if(typeof CINE_F_LOCAL==='undefined')localF(p,c,g);return;}
 if(c?.slot!=='ult')return;
 const u=sat(Number(c.progress)||0),a=ramp(u,0,.10)*(1-ramp(u,.86,1));
 if(a<.01)return;
 const power=ramp(u,.24,.65),branch=ramp(u,.53,.89),d=p?.face<0?-1:1,red=!!c.reducedMotion;
 const hx=d>0?221:730,x=574+d*(34-20*power),y=282-power*18;
 g.save();try{
 g.globalAlpha*=a;
 if(!stage(g))rect(g,0,0,960,540,grad(g,0,0,960,540,[[0,'#162426'],[.48,'#263f45'],[1,'#292632']]));
 const ambient=glow(g,x,y,358,[[0,'#9ed9ac52'],[.48,'#9accba2b'],[1,'#d4edce00']]);rect(g,0,0,960,540,ambient);
 // Lit painted rack profiles in depth, one clear foreground door centre stage.
 for(let i=0;i<3;i++){
  const k=ramp(u,.13+i*.09,.49+i*.08);
  art(g,'rack',x+(i===2?121:-131+i*48)*d,y+20-i*17,123+i*10,234+i*22,k*(.42+.18*(i%2)),.024*d,d);
 }
 body(g,'rack',hx,467,346+22*power,.96,-.04*d+.11*d*power,d);
 art(g,'rack',x-d*22*branch,y+20,185+47*power,303+52*power,1,(.025-.11*branch)*d,d);
 if(power>0){
  for(let i=0;i<5;i++){
   const k=ramp(u,.33+i*.072,.62+i*.07),yy=y-67+i*33;
   if(k<.03)continue;
   oval(g,x-29*d,yy,3+1.4*k,3,acid);
   if(branch>0){
    const mm=ramp(u,.54+i*.027,.85+i*.018),xx=x+d*(37+156*mm+14*i*mm),py=yy+Math.sin(i+u*9)*(red?0:5)-9*mm;
    if(mm>.03){
     art(g,'packet',xx-d*23,py+3,54+12*mm,22,.24*k,.075*d,d);
     art(g,'packet',xx,py,64+38*mm,21+10*mm,(.58+.42*k)*(1-.26*mm),.09*d,d);
     if(i%2)art(g,'mist',xx-29*d,py+9,78,55,.28*mm,-.21*d,d);
    }
   }
  }
 }
 if(branch>.13&&!red)for(let j=0;j<14;j++){
  const xx=x+(rand(j,2)-.5)*359,yy=y+61+(rand(j,3)-.5)*293-branch*41;
  oval(g,xx,yy,1+1.1*rand(j,4),1,'rgba(186,231,174,'+(rand(j,5)*.33)+')');
 }
 rect(g,0,0,960,540,glow(g,509,251,565,[[0,'#15182300'],[.58,'#1518230d'],[1,'#151823c9']]));
 rect(g,0,0,960,18,'#0d161b');rect(g,0,522,960,18,'#0d161b');
 g.globalAlpha*=ramp(u,.11,.26)*(1-ramp(u,.79,.98));
 g.textAlign='left';g.fillStyle=white;g.font='700 30px Georgia,"Microsoft YaHei",serif';
 g.fillText(typeof LANG==='undefined'||!/^en/.test(String(LANG))?'超级计算机':'SUPERCOMPUTER',47,98);
 g.font='bold 10px monospace';g.fillStyle=acid;g.fillText('U / OPEN CABINET · QUEUE FIVE JOBS',49,120);line(g,acid+'89',1.2,49,134,119,134);
 }finally{g.restore();}
}
cinema.sound=c=>{
 if(!AC||c?.silent)return;
 if(c.slot==='beam'){
  tone('triangle',388,562,.10,.14,.05,.14);tone('sine',713,898,.12,.16,.21,.13);
  tone('triangle',1185,671,.17,.15,.43,.13);noise(.11,.12,2441,1.6,'bandpass',.51,.14,1190);
 }else if(c.slot==='ult'){
  tone('sine',94,166,.69,.20,.02,.19,.11);noise(.33,.17,676,1,'bandpass',.16,.11,392);
  for(let i=0;i<5;i++)tone('triangle',[255,330,420,521,629][i],[244,306,398,513,574][i],.26,.14,.40+i*.14,.22);
  noise(.31,.16,1553,1.3,'bandpass',1.06,.14,790);tone('sine',205,97,.31,.24,1.28,.21);
 }
};
const sounds={
 'jh-leather':()=>{noise(.14,.22,530,1.3,'bandpass',0,.11,293);tone('triangle',166,91,.13,.16,.03,.10);},
 'jh-batch':()=>{for(let i=0;i<3;i++)tone('triangle',432+i*62,263+i*73,.08,.12,i*.051,.14);},
 'jh-batch-compact':()=>{tone('sine',778,609,.19,.17,0,.20);noise(.14,.15,2130,1.2,'bandpass',.042,.11,880);},
 'jh-pump':()=>{tone('triangle',233,397,.19,.18,0,.19);noise(.17,.18,982,1.4,'bandpass',.027,.09,2537);},
 'jh-coolhit':()=>{noise(.13,.22,2267,1.6,'bandpass',.01,.11,1319);},
 'jh-pump-off':()=>{tone('triangle',432,211,.14,.12,0,.15);noise(.15,.14,1920,1.5,'bandpass',.04,.13,674);},
 'jh-contact':()=>{tone('triangle',592,336,.095,.105,0,.105);noise(.038,.075,1770,1.45,'bandpass',0,.065,916);},
 'jh-trace':()=>{tone('sine',742,979,.19,.13,0,.13);tone('triangle',912,381,.15,.17,.07,.18);},
 'jh-deploy':()=>{tone('sine',147,58,.20,.24,0,.11);noise(.16,.19,755,1.4,'bandpass',.04,.10,487);},
 'jh-empty':()=>tone('triangle',425,729,.09,.10,0,.11),
 'jh-dispatch':()=>{tone('triangle',777,333,.14,.18,0,.14);tone('sine',1136,760,.09,.09,.07,.13);}
};
return {pose,roll,bus,pixel,chipHit,cool,coolHit,coolEnd,rays,rack,rackGround,dispatch,nativeU,localF,cinema,sounds,profile:Object.freeze({beam:.79,ult:1.78})};
})();
