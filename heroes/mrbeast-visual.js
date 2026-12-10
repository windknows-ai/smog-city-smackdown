/*! MrBeast: bright challenge-show props, real drop/zone/hit anchors, local F and standalone U. */
const MB_BATTLE_ART=(()=>{
  'use strict';
  const W=960,H=540,PINK='#fc4fa1',TEAL='#46dbfa',LIME='#a3f584',WHITE='#edfaff',NAVY='#142333',PURP='#392c4b';
  const images=Object.fromEntries(['rush','box','plant','buzzer','rally','point'].map(k=>{
    const i=new Image();i.src='fx/mrbeast-'+k+'.webp';return [k,i];
  }));
  const deck=new Image();deck.decoding='async';deck.src='fx/mrbeast-challenge-floor.webp';
  const clamp=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,x)=>a+(b-a)*x;
  const ease=x=>(x=clamp(x),x*x*(3-2*x)),u=(t,a,b)=>ease((t-a)/(b-a));
  const tail=(o,n=8)=>clamp((o.life-o.t)/n);
  const profile=Object.freeze({beam:.80,ult:1.62});
  function rect(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h);}
  function ellipse(g,c,x,y,rx,ry){
    g.beginPath();g.ellipse(x,y,Math.max(.001,rx),Math.max(.001,ry),0,0,6.2832);g.fillStyle=c;g.fill();
  }
  function line(g,c,w,p){
    g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke();
  }
  function poly(g,c,p){
    g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fillStyle=c;g.fill();
  }
  function text(g,v,c,sz,x,y,align='left'){
    g.textAlign=align;g.textBaseline='alphabetic';g.fillStyle=c;
    g.font='900 '+sz+'px "Bahnschrift","Segoe UI","Microsoft YaHei UI",sans-serif';g.fillText(v,x,y);
  }
  function leaf(g,x,y,a,s,c=LIME){
    if(s<=0)return;
    g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(9,-7,16,-8,24,-1);g.bezierCurveTo(15,7,7,8,0,0);
    g.fillStyle=c;g.fill();line(g,'#2b5e38',.9,[1,0,19,-1]);g.restore();
  }
  function pose(g,k,x,y,h,d=1,a=1,tilt=0){
    const i=images[k];if(!i?.naturalWidth||a<=0)return false;
    const w=h*i.naturalWidth/i.naturalHeight;
    const anchor=({rush:.48,box:.45,plant:.53,buzzer:.49,rally:.52,point:.47})[k];
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(d,1);g.globalAlpha*=a;
    g.drawImage(i,-w*anchor,-h,w,h);g.restore();return true;
  }
  function poseKey(p){
    if(!p||p.cls!=='mrbeast')return '';
    const t=p.t||0;
    if(p.state==='ult')return t<16?'point':t<42?'rally':t<65?'point':'rally';
    if(p.state!=='cast')return '';
    if(p.cast==='mbcash')return t<14?'rush':'point';
    if(p.cast==='mbbox')return t<5?'point':t<15?'box':'buzzer';
    if(p.cast==='mbtrees')return t<5?'point':t<15?'plant':'rally';
    if(p.cast==='mblast')return t<3?'point':t<14?'buzzer':'point';
    return '';
  }
  function body(g,p){
    const k=poseKey(p);return k?pose(g,k,k==='rush'?7:0,1,k==='rally'?126:k==='buzzer'?112:120,1,1,k==='rush'?-.07+p.t*.004:0):false;
  }
  function ticket(g,x,y,s,a,c='#74d969'){
    g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
    poly(g,'#1b352a',[-17,-9,17,-9,17,8,-17,8]);
    poly(g,c,[-15,-8,15,-8,15,6,-15,6]);
    line(g,'#c3f8ae',.9,[-11,-5,-4,-5,-2,-7,2,-7,5,-5,11,-5]);
    ellipse(g,'#307343',0,-1,5,5.2);text(g,'$', '#e9fbe0',8,0,1.6,'center');g.restore();
  }
  function bill(g,o){
    const t=clamp(o.t/20),s=1.02;
    const lift=Math.sin(t*Math.PI)*20;
    g.save();g.globalAlpha*=tail(o,12);
    ellipse(g,'rgba(20,40,21,.6)',o.x,o.y,17,4.3);
    ticket(g,o.x,o.y-9-lift,s,Math.sin(o.t*.15)*.14+(1-t)*.6);
    if(o.t>20){
      const xx=o.x+11,yy=o.y-17;
      line(g,'#c0ffb4',2,[xx-3,yy,xx+3,yy]);line(g,'#c0ffb4',2,[xx,yy-3,xx,yy+3]);
    }
    g.restore();
  }
  function cube(g,x,y,s,angle=0,open=0){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);
    poly(g,'#193049',[-28,-12,1,-23,28,-12,28,15,2,25,-28,14]);
    poly(g,'#51cee1',[-25,-11,2,-6,2,22,-25,13]);
    poly(g,'#2c8fae',[2,-6,25,-11,25,13,2,22]);
    poly(g,'#f24eaa',[-3,-9,6,-8,6,21,-3,21]);
    g.save();g.translate(0,-open*13);
    poly(g,'#a6eaf2',[-29,-12,-6,-25,27,-16,33,-9,3,-2]);
    poly(g,'#f472b2',[-6,-25,4,-24,21,-13,14,-6,6,-5]);
    line(g,'#f0ffff',1.15,[-25,-13,4,-6,28,-10]);
    g.restore();
    if(!open)text(g,'?',WHITE,19,-10,13,'center');
    g.restore();
  }
  function boxFlight(g,o){g.save();g.globalAlpha*=tail(o,4);cube(g,o.x,o.y-o.z,.74,o.t*.13);g.restore();}
  function reveal(g,o){
    const t=clamp(o.t/17),up=u(t,0,.6),a=tail(o,9),x=o.x,y=o.y;
    g.save();g.globalAlpha*=a;
    cube(g,x,y-19,.89,-.08,u(t,0,.4));
    if(o.a===0){
      for(let i=0;i<12;i++){
        const f=i*Math.PI/6,xx=x+Math.cos(f)*94*up,yy=y-27+Math.sin(f)*52*up;
        poly(g,i%2?'#ffce6d':PINK,[x,y-19,xx-7,yy,xx+6,yy+4,x+11,y-17]);
      }
      text(g,'!', '#fff5ac',27,x,y-48-up*25,'center');
    }else if(o.a===1){
      const pts=o.pts?.length?o.pts:[[x,y]];
      for(const [xx,yy] of pts)for(let i=0;i<5;i++){
        const dx=(i-2)*11,hh=(19+i*7%15)*up;
        poly(g,i%2?TEAL:'#b1f0ff',[xx+dx-3,yy-4,xx+dx+4,yy-6,xx+dx+2,yy-hh-14,xx+dx-5,yy-hh*.61-8]);
      }
    }else{
      const yy=y-29-up*42;
      rect(g,'#255149',x-17,yy-10,34,23);rect(g,'#65df99',x-15,yy-9,30,19);
      line(g,'#e7ffe1',3,[x-5,yy-1,x+5,yy-1]);line(g,'#e7ffe1',3,[x,yy-6,x,yy+4]);
    }
    g.restore();
  }
  function planter(g,o){
    const up=u(o.t,0,27),x=o.x,y=o.y,c=o.b>0?'#48c79a':'#2598aa';
    g.save();g.globalAlpha*=tail(o,26);
    ellipse(g,'rgba(26,37,29,.5)',x,y,24,7);
    poly(g,'#112c3c',[x-20,y-11,x+17,y-11,x+18,y-5,x+12,y+3,x-15,y+3]);
    poly(g,c,[x-17,y-12,x+17,y-12,x+12,y+1,x-13,y+1]);
    line(g,LIME,1.3,[x-13,y-8,x-8,y-4,x-2,y-9,x+2,y-5,x+6,y-8,x+12,y-6]);
    line(g,'#6a4b3b',4,[x,y-10,x+4*up,y-34*up-8,x-3*up,y-59*up]);
    for(let i=0;i<5;i++){
      const dir=i%2?1:-1,yy=y-9-up*(21+i*8);
      leaf(g,x,yy,dir>0?-.24:-2.79,up*(.73+i*.16),i%2?LIME:'#64b676');
    }
    g.restore();
  }
  function speed(g,o){
    const x0=o.x,y0=o.y-63,x=o.px??x0,y=(o.py??o.y)-48,age=o.t,d=o.a||1;
    g.save();g.globalAlpha*=tail(o,12);
    poly(g,'rgba(64,202,244,.46)',[x0,y0-12,x-d*29,y-13,x,y-4,x-d*39,y+18,x0,y0+29]);
    for(let i=0;i<5;i++){
      const z=i/5,x1=lerp(x0,x,z),y1=lerp(y0,y,z);
      line(g,i%2?TEAL:WHITE,i%2?1.4:2.4,[x1,y1+i*3,x1+33*d,y1+i*3-5]);
      if(i%2)ticket(g,x1,y1-12-age*.53,.50+z*.19,z+.04*age);
    }
    g.restore();
  }
  // Art only: reuse the exact legacy collision ellipse, never paint outside it.
  function deckFill(g,x,y,rx,ry,a){
    if(!deck.naturalWidth||!(a>0))return;
    g.save();g.globalAlpha*=a;
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.clip();
    g.drawImage(deck,x-rx,y-ry,rx*2,ry*2);g.restore();
  }
  function previewStage(p,c){
    return {a:u(c.progress,0,.16)*(1-u(c.progress,.88,1)),x:Math.min(W-120,Math.max(120,p.x+p.face*150)),y:p.y};
  }
  function previewFloor(p,c,g){
    const {a,x,y}=previewStage(p,c);
    deckFill(g,x,y,160,160/2.2,a*.73*.82);
  }
  function bezel(g,x,y,o,alpha=.8){
    g.save();g.globalAlpha*=alpha;
    const amount=clamp(o.t/o.life),rx=o.r,ry=rx/2.2;
    const painted=deck.naturalWidth>0;
    if(!o.preview&&painted)deckFill(g,x,y,rx,ry,.82);
    g.save();g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.29);g.clip();
    for(let row=-3;row<=3;row++)for(let col=-6;col<=6;col++){
      const xx=x+col*26,yy=y+row*18;
      const k=(row+col+13)%3;
      if(!painted)rect(g,k===0?'rgba(86,39,96,.35)':k===1?'rgba(31,88,113,.28)':'rgba(73,55,111,.27)',xx-10,yy-5,22,13);
      if(col+6<=Math.floor(amount*13))rect(g,'rgba(249,90,157,.51)',xx-8,yy+3,19,2);
    }
    g.restore();
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,xx=x+Math.cos(a)*rx*.99,yy=y+Math.sin(a)*ry*.99;
      line(g,i/12<amount?PINK:TEAL,2.2,[xx-(Math.cos(a)*10),yy-Math.sin(a)*6,xx,yy]);
    }
    const pre=!!o.preview, cy=y-5;
    if(!pre){
      rect(g,'rgba(20,26,44,.9)',x-29,cy-16,58,30);
      rect(g,PINK,x-25,cy+7,50*amount,2);
      text(g,String(Math.max(1,Math.ceil((o.life-o.t)/60))),WHITE,20,x,cy+5,'center');
    }else{
      rect(g,'rgba(21,29,49,.83)',x-24,cy-3,48,7);rect(g,PINK,x-22,cy-1,44*amount,3);
    }
    g.restore();
  }
  function result(g,o){
    const a=tail(o,12),t=u(o.t,0,11),x=o.x,y=o.y;
    g.save();g.globalAlpha*=a;
    const pts=o.pts?.length?o.pts:[[x,y]];
    for(const [xx,yy] of pts){
      const s=o.pts?.length?1:.68,k=(10+37*t)*s;
      poly(g,'#402844',[xx-k,yy-21,xx+k,yy-21,xx+k*.81,yy-8,xx-k*.85,yy-8]);
      line(g,PINK,3,[xx-k,yy-20,xx,yy-23,xx+k,yy-20]);
      for(let i=0;i<5;i++){
        const q=(i-2)*8;
        line(g,i%2?TEAL:WHITE,1.5,[xx+q,yy-17-t*i*3,xx+q*1.4,yy-56-t*13]);
      }
    }
    g.restore();
  }
  function cashImpact(g,o){
    const hits=o.pts;if(!hits?.length)return;
    const [x,y]=hits[0],t=u(o.t,0,7),a=tail(o,8);
    g.save();g.globalAlpha*=a;
    const bank=o.b||0;
    for(let i=0;i<3;i++){
      const cx=x+(i-1)*(11+t*10),cy=y-9+i*-8-t*33;
      ticket(g,cx,cy,.55+.16*i,i*.73+t*(i%2?1.8:-1.8),i%2?LIME:'#72e2c0');
    }
    line(g,bank%2?TEAL:LIME,2,[x-11,y-21,x,y,x+10,y-16]);
    g.restore();
  }
  function field(g,o){
    if(o.r===-31){speed(g,o);return;}
    if(o.r===-32){result(g,o);return;}
    if(o.r===-33){cashImpact(g,o);return;}
    bezel(g,o.x,o.y,o,tail(o,6)*.87);
  }
  function worldPreview(p,c,g){
    const {a:e,x,y}=previewStage(p,c);if(!e)return;
    const t=c.progress,d=p.face||1;
    const x0=p.x+d*31,y0=p.y-p.z-55;
    g.save();g.globalAlpha*=e;
    bezel(g,x,y,{preview:true,r:160,t:t*100,life:100},.73);
    // Exact preview uses the same ground point and depth as the real delayed game zone.
    const bx=lerp(x0,x-d*28,u(t,.28,.67)),by=lerp(y0,y-6,u(t,.28,.67));
    poly(g,'#17283e',[x0-9,y0-2,x0+10,y0-2,x0+14,y0+6,x0-12,y0+6]);
    rect(g,t>.38?PINK:TEAL,x0-6,y0-5,13,5);
    for(let i=1;i<4;i++){
      const k=i/4, xx=lerp(x0,bx,k), yy=lerp(y0+11,by,k);
      line(g,i%2?TEAL:PINK,1.7,[xx-4*d,yy+3,xx,yy,xx+4*d,yy+3]);
    }
    g.restore();
  }
  function ultWorld(g,p,k){
    const t=u(k,0,19),a=1-u(k,39,64);
    if(a<=0)return;
    const x=p.x,y=p.y-p.z;
    g.save();g.globalAlpha*=t*a;
    line(g,TEAL,1.8,[x-48,y-110,x-46,y-132,x-34,y-132]);
    line(g,PINK,1.8,[x+46,y-106,x+47,y-130,x+32,y-130]);
    for(let i=0;i<5;i++){
      const xx=x+(i-2)*19, yy=y-94-i*7+8*Math.sin(k*.13+i);
      ticket(g,xx,yy,.72,i*.6+k*.035,i%2?LIME:'#58d3bd');
    }
    g.restore();
  }
  function studio(g,p,c){
    const t=c.progress,a=u(t,0,.09)*(1-u(t,.87,1));
    if(!a)return;
    g.save();g.globalAlpha*=a;
    const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#102440');bg.addColorStop(.54,'#30204d');bg.addColorStop(1,'#37213d');
    rect(g,bg,0,0,W,H);
    const rise=u(t,.04,.43),drop=u(t,.31,.79);
    for(let k=0;k<2;k++){
      const x=k?848:112,color=k?PINK:TEAL;
      poly(g,k?'rgba(249,97,159,.18)':'rgba(58,205,254,.18)',[x-15,54,x+17,54,k?665-61*rise:367+57*rise,454,k?469-87*rise:161+40*rise,454]);
      poly(g,'#171a34',[x-33,52,x+29,52,x+24,75,x-26,75]);
      rect(g,color,x-20,62,37,4);
    }
    const center=480,y=81;
    poly(g,'#0e1e33',[350,y,610,y,652,y+18,632,y+81,329,y+81,308,y+17]);
    line(g,TEAL,3,[311,y+18,350,y,608,y,649,y+18]);
    line(g,PINK,3,[330,y+81,631,y+81,648,y+19]);
    text(g,'$1,000,000','#e5fff2',46,center,y+58,'center');
    rect(g,'#192837',0,430,960,H-430);
    for(let i=0;i<14;i++)rect(g,i%2?'#323558':'#263d55',i*74,430,61,4);
    for(let i=0;i<17;i++){
      const x=89+i*49,h=42+i*19%157,q=u(t,.27+i%5*.065,.71+i%4*.048);
      if(q>0) ticket(g,x,126+h*(1-q)+177*q,.8+i%3*.22,
        c.reducedMotion?i*.15:i*.22+.63*q,i%3===0?'#52c1e6':i%3===1?LIME:'#6edeb9');
    }
    const x=center+38*drop, foot=444;
    ellipse(g,'#172238',x,445,121,12);
    pose(g,'point',x-27,foot,308,p.face,1-u(t,.14,.36));
    pose(g,'rally',x,foot,330,p.face,rise,c.reducedMotion?0:-.052);
    for(let i=0;i<6;i++){
      const xx=144+i*136,yy=426,sz=43;
      poly(g,i%2?'#eb4f98':'#2dc8ee',[xx,yy,xx+sz,yy,xx+sz+6,yy+10,xx-6,yy+10]);
    }
    g.restore();
  }
  function draw(p,c,g){if(c.slot==='beam')return worldPreview(p,c,g);return studio(g,p,c);}
  draw.sound=c=>{
    if(typeof AC==='undefined'||!AC||AC.state!=='running'||!master||!SET.vol)return;
    const f=(t,fn)=>{const d=(t-c.progress)*c.duration/60;if(d>=-.045)fn(Math.max(0,d));};
    if(c.slot==='beam'){
      f(.11,d=>tone('sine',545,725,.10,.14,d,.12));
      f(.46,d=>noise(.12,.16,1990,2.0,'bandpass',d,.08,390));
      f(.62,d=>tone('triangle',230,142,.085,.18,d,.12));
    }else{
      f(.02,d=>{noise(.38,.09,673,1.3,'bandpass',d,.18,1180);tone('sine',97,146,.31,.18,d,.27);});
      for(let i=0;i<6;i++)f(.20+i*.11,d=>tone('triangle',[330,392,440,587,659,784][i], [331,394,443,591,664,790][i],.16,.15,d,.3));
    }
  };
  if(typeof CINE_PROFILE!=='undefined'&&typeof CINE_ART!=='undefined'){CINE_PROFILE.mrbeast=profile;CINE_ART.mrbeast=draw;}
  if(typeof CINE_F_LOCAL!=='undefined')CINE_F_LOCAL.mrbeast=worldPreview;
  return {images,body,poseKey,bill,boxFlight,reveal,planter,field,previewFloor,worldPreview,ultWorld};
})();
