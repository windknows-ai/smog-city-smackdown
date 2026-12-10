/*! MrBeast: bright challenge-show props, real drop/zone/hit anchors, local F and standalone U. */
const MB_BATTLE_ART=(()=>{
  'use strict';
  const W=960,H=540,PINK='#fc4fa1',TEAL='#46dbfa',LIME='#a3f584',WHITE='#edfaff',NAVY='#142333',PURP='#392c4b';
  const images=Object.fromEntries(['rush','box','plant','buzzer','rally','point'].map(k=>{
    const i=new Image();i.src='fx/mrbeast-'+k+'.webp';return [k,i];
  }));
  const deck=new Image();deck.decoding='async';deck.src='fx/mrbeast-challenge-floor.webp';
  const setArt=new Image();setArt.decoding='async';setArt.src='fx/mrbeast-world-studio.webp';
  const world=Object.fromEntries(['ticket','crate','open','planter','ice','med','cash-hit','buzzer-hit'].map(k=>{
    const i=new Image();i.decoding='async';i.src='fx/mrbeast-world-'+k+'.webp';return [k,i];
  }));
  function worldSprite(g,key,x,y,w,angle=0,vertical=.5){
    const i=world[key];if(!i?.naturalWidth)return;
    const h=w*i.naturalHeight/i.naturalWidth;
    g.save();g.translate(x,y);if(angle)g.rotate(angle);g.drawImage(i,-w/2,-h*vertical,w,h);g.restore();
  }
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
  function ticket(g,x,y,s,a){worldSprite(g,'ticket',x,y,33*s,a);}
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
  function cube(g,x,y,s,angle=0,open=0){worldSprite(g,open>.32?'open':'crate',x,y,55*s,angle);}
  function footprint(g,x,y,rx,ry,c){
    g.save();g.setLineDash([4,6]);g.strokeStyle=c;g.lineWidth=1.35;
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.stroke();g.restore();
  }
  function boxFlight(g,o){g.save();g.globalAlpha*=tail(o,4);cube(g,o.x,o.y-o.z,.74,o.t*.13);g.restore();}
  function reveal(g,o){
    const t=clamp(o.t/17),up=u(t,0,.6),x=o.x,y=o.y;
    g.save();g.globalAlpha*=tail(o,9);
    const radius=o.a===0?100+(G.pvp?PT.w*.4:0):130;
    if(o.a!==2)footprint(g,x,y,radius,o.a===0?45:130/1.8,o.a===1?'#b4f5ff':'#ffd9ae');
    const opened=u(t,0,.4);
    cube(g,x,y-19,o.a===0?.89+.54*up:.89,-.08,opened);
    if(o.a===1){for(const [xx,yy] of o.pts?.length?o.pts:[[x,y]])worldSprite(g,'ice',xx,yy,18+61*up,0,.98);}
    else if(o.a===2)worldSprite(g,'med',x,y-29-up*42,37+5*up);
    g.restore();
  }
  function planter(g,o){
    const up=u(o.t,0,27);g.save();g.globalAlpha*=tail(o,26);
    ellipse(g,'rgba(26,37,29,.37)',o.x,o.y,24,6);
    worldSprite(g,'planter',o.x,o.y+1,27+48*up,0,.989);
    g.restore();
  }
  function speed(g,o){
    const x0=o.x,y0=o.y-63,x=o.px??x0,y=(o.py??o.y)-48,age=o.t,d=o.a||1;
    g.save();g.globalAlpha*=tail(o,12);
    g.save();g.setLineDash([5,5]);const xe=o.px??x0,ye=o.py??o.y;
    line(g,'#a9edff',1.25,[x0,ye-46,xe,ye-46,xe,ye+46,x0,ye+46,x0,ye-46]);g.restore();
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
    const t=u(o.t,0,11),x=o.x,y=o.y;
    g.save();g.globalAlpha*=tail(o,12);
    for(const [xx,yy] of o.pts?.length?o.pts:[[x,y]])worldSprite(g,'buzzer-hit',xx,yy-4,(31+70*t)*(o.pts?.length?1:.68),0,.98);
    g.restore();
  }
  function cashImpact(g,o){
    const hits=o.pts;if(!hits?.length)return;
    const [x,y]=hits[0],t=u(o.t,0,7);
    g.save();g.globalAlpha*=tail(o,8);
    worldSprite(g,'cash-hit',x,y-18,33+46*t,0,.77);
    for(let i=0;i<3;i++)ticket(g,x+(i-1)*(11+t*10),y-9-i*8-t*33,.55+.16*i,i*.73+t*(i%2?1.8:-1.8));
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
    worldSprite(g,'buzzer-hit',x0,y0+6,31,0,.99);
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
    if(setArt.naturalWidth)g.drawImage(setArt,0,0,W,H);
    const rise=u(t,.04,.43),drop=u(t,.31,.79),center=480;
    text(g,'$1,000,000','#e5fff2',46,center,124,'center');
    for(let i=0;i<17;i++){
      const x=89+i*49,h=42+i*19%157,q=u(t,.27+i%5*.065,.71+i%4*.048);
      if(q>0) ticket(g,x,126+h*(1-q)+177*q,.8+i%3*.22,
        c.reducedMotion?i*.15:i*.22+.63*q,i%3===0?'#52c1e6':i%3===1?LIME:'#6edeb9');
    }
    const x=center+38*drop, foot=444;
    ellipse(g,'#172238',x,445,121,12);
    pose(g,'point',x-27,foot,308,p.face,1-u(t,.14,.36));
    pose(g,'rally',x,foot,330,p.face,rise,c.reducedMotion?0:-.052);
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
  return {images,world,setArt,body,poseKey,bill,boxFlight,reveal,planter,field,previewFloor,worldPreview,ultWorld};
})();
