/*! Carney: live exchange ledger, funded reserve, two real business-cycle events and separate PvP cut-ins. */
const CARNEY_VIS=(()=>{
  'use strict';
  const W=960,H=540,RED='#fb4641',COPPER='#c36b4c',BLUE='#8fe4f7',LIGHT='#e3f9ff',GOLD='#ffd279',DARK='#131f30',INK='#0a101a';
  const images=Object.fromEntries(['switch','flip','vault','stamp','drop','rise'].map(k=>{
    const im=new Image();im.src='fx/carney-'+k+'.webp';return [k,im];
  }));
  const focal=Object.fromEntries(['portal','coin','reserve','seal','recession','boom','jab','heavy'].map(k=>{
    const im=new Image();im.src='fx/carney-focal-'+k+'.webp';return [k,im];
  }));
  function painted(g,k,x,y,h,d=1,a=1,angle=0,ax=.5,ay=1,flatten=1){
    const im=focal[k];if(!im?.naturalWidth||a<=0)return false;
    const w=h*im.naturalWidth/im.naturalHeight;
    g.save();g.translate(x,y);g.rotate(angle);g.scale(d*flatten,1);g.globalAlpha*=a;
    g.drawImage(im,-ax*w,-ay*h,w,h);g.restore();return true;
  }
  const profile=Object.freeze({beam:.83,ult:1.63});
  const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,x)=>a+(b-a)*x;
  const ease=x=>(x=sat(x),x*x*(3-2*x)),u=(t,a,b)=>ease((t-a)/(b-a));
  const tail=(o,n=10)=>sat((o.life-o.t)/n);
  function rect(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h);}
  function line(g,c,w,p){
    g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke();
  }
  function poly(g,c,p){
    g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fillStyle=c;g.fill();
  }
  function ellipse(g,c,x,y,r,s){
    g.beginPath();g.ellipse(x,y,Math.max(.001,r),Math.max(.001,s),0,0,2*Math.PI);
    g.fillStyle=c;g.fill();
  }
  function map(g,x,y,s,col=RED,rot=0){
    g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);
    poly(g,col,[0,-18,5,-8,11,-11,10,-2,18,-6,14,3,18,5,7,12,2,10,2,17,-2,17,-2,10,-7,12,-18,5,-14,3,-18,-6,-10,-2,-11,-11,-5,-8]);
    g.restore();
  }
  function pose(g,k,x,y,h,d=1,a=1,tilt=0){
    const im=images[k];if(!im?.naturalWidth||a<=0)return false;
    const w=h*im.naturalWidth/im.naturalHeight;
    const anchor=({switch:.52,flip:.48,vault:.48,stamp:.56,drop:.48,rise:.46})[k];
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(d,1);g.globalAlpha*=a;
    g.drawImage(im,-w*anchor,-h,w,h);g.restore();return true;
  }
  function poseKey(p){
    if(!p||p.cls!=='carney')return '';
    const t=p.t||0;
    if(p.state==='ult')return t<14?'vault':t<42?'drop':t<57?'stamp':'rise';
    if(p.state==='atk'&&p.atk){
      const a=p.atk;
      if(['L1','L2','L3','H','HC'].includes(a.id)&&t>=a.a0-1&&t<=a.a1+2) return a.id==='L1'||a.id==='L2'?'jab':'heavy';
    }
    if(p.state!=='cast')return '';
    if(p.cast==='cnflight')return t<4?'vault':t<13?'switch':'flip';
    if(p.cast==='cncoin')return t<5?'vault':t<14?'flip':'switch';
    if(p.cast==='cnreserve')return t<4?'flip':'vault';
    if(p.cast==='cntax')return t<8?'vault':t<18?'stamp':'drop';
    return '';
  }
  function body(g,p){
    const k=poseKey(p);if(!k)return false;
    if(k==='jab'||k==='heavy')return painted(g,k,0,1,k==='jab'?105:115,1,1,0,k==='jab'?.32:.40);
    return pose(g,k,k==='switch'?4:0,1,k==='vault'?118:k==='rise'?124:120,1,1,k==='switch'?-.06:0);
  }
  function exchange(g,o){
    if(o.px===undefined)return;
    const open=u(o.t,0,5), fade=tail(o,12), d=o.a||1;
    painted(g,'portal',o.x,o.y+2,92+14*open,-d,fade*.75);
    painted(g,'portal',o.px,o.py+2,92+14*open,d,fade*.75);
  }
  function coin(g,o){
    const spin=Math.max(.22,Math.abs(Math.cos(o.t*.55))),a=tail(o,7);
    if(o.px!==undefined){
      const a0=(1-sat(o.t%10/8))*.28;
      painted(g,'coin',mix(o.px,o.x,.48),mix(o.py,o.y,.48)-63,21,1,a0,0,.5,.5,.67);
    }
    painted(g,'coin',o.x,o.y-50,34,1,a,(o.t%10-5)*.035,.5,.5,spin);
  }
  function reserve(g,o){
    const p=o.by;if(!p||!(p.barrier>0)||p.hp<=0)return;
    const d=p.face||1,rearRoom=d>0?p.x:W-p.x;
    // Position the vault beyond the back shoulder; the existing shield layer
    // and energy UI remain the authority for mechanics.
    const x=p.x+(rearRoom>=91?-d:d)*68,y=p.y-p.z-15;
    const grew=Math.min(1,p.barrier/40);
    painted(g,'reserve',x,y,46+6*grew,d,tail(o,6)*(.76+.20*u(o.t,0,6)));
  }
  function sealZone(g,o,warn,depth){
    if(!o.r||!Number.isFinite(o.r))return;
    const x=o.x,y=o.y,rx=o.r,ry=rx/depth,armed=o.t>=warn;
    // This thin ground ellipse is the exact gameplay range, not the painted subject.
    g.save();g.globalAlpha*=armed?tail(o,15):.76;
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    g.fillStyle=armed?'rgba(244,116,63,.16)':'rgba(248,191,113,.10)';g.fill();
    g.strokeStyle=armed?'#ffb775':'#ffe1aa';g.lineWidth=1.8;
    if(!armed)g.setLineDash([7,5]);g.stroke();g.setLineDash([]);
    const k=armed?1:u(o.t,0,warn);
    painted(g,'seal',x,y+14,34+15*k,1,.66+.19*k,0,.5,1);
    for(const [xx,yy] of o.pts||[]){
      const t=o.t-o.b;if(t<0||t>12)continue;
      painted(g,'seal',xx,yy-1,18+8*u(t,0,5),1,1-t/13,0,.5,1);
    }
    g.restore();
  }
  function cycle(g,o,isBoom){
    const a=tail(o,13),t=u(o.t,0,11),key=isBoom?'boom':'recession';
    if(isBoom)painted(g,key,o.x,o.y-o.z+6,63+26*t,1,a*.75);
    for(const [x,y] of o.pts||[])
      painted(g,key,x,y+2,isBoom?44+17*t:42+16*t,1,a*.7);
  }
  function effect(g,o,warn,depth){
    if(o.r===-21)exchange(g,o);
    else if(o.r===-22)reserve(g,o);
    else if(o.r===-23)cycle(g,o,false);
    else if(o.r===-24)cycle(g,o,true);
    else sealZone(g,o,warn,depth);
  }
  function ultWorld(g,p,t){
    if(t>=42)return;
    const a=u(t,0,16)*(1-u(t,28,42)),d=p.face||1;
    painted(g,'recession',p.x-d*62,p.y-p.z+4,62,d,.75*a);
  }
  function gradient(g,a,b){
    const k=g.createLinearGradient(0,0,W,H);k.addColorStop(0,a);k.addColorStop(1,b);rect(g,k,0,0,W,H);
  }
  function text(g,str,col,size,x,y,align='left'){
    g.textAlign=align;g.textBaseline='alphabetic';g.fillStyle=col;g.font='900 '+size+'px "Bahnschrift","Segoe UI","Microsoft YaHei UI",sans-serif';g.fillText(str,x,y);
  }
  function docket(g,x,y,t){
    const open=u(t,.12,.45), impact=u(t,.47,.68), f=49*open;
    g.save();g.translate(x,y);g.rotate(-.09+.045*impact);
    poly(g,'#6d442f',[-f-137,108,f+137,112,f+110,144,-f-123,140]);
    poly(g,'#d1a77e',[-f-124,-37,f+108,-39,f+110,109,-f-123,107]);
    poly(g,'#f0d4aa',[-f-109,-49,f+114,-48,f+104,99,-f-119,101]);
    poly(g,'#664636',[-f-106,-46,-f-81,-47,-f-88,100,-f-114,102]);
    for(let j=0;j<5;j++){const y=-24+j*20;line(g,'#c09070',1.2,[-f+8,y,f+82,y]);}
    for(let j=0;j<5;j++){
      const x=-f+28+j*(f/3+9);line(g,'#d0a580',.7,[x,-18,x,83]);
    }
    if(impact){ellipse(g,'rgba(150,47,42,.22)',68,31,38*impact,35*impact);map(g,68,31,2.04*impact,'#aa3538',.17);}
    g.restore();
  }
  function levy(g,t,d,rm){
    gradient(g,'#181b26','#854a39');
    for(let i=0;i<8;i++){
      const x=(i-1)*158-15*u(t,.15,.42),col=i%2?'#3a2b33':'#372f38';
      poly(g,col,[x,0,x+114,0,x+149,414,x-25,429]);line(g,'#935c4b',2,[x+45,0,x+67,338]);
    }
    g.save();if(d<0){g.translate(W,0);g.scale(-1,1);}
    const lean=u(t,.16,.48),press=u(t,.47,.66);
    rect(g,'#35262a',0,405,960,134);rect(g,'#9f6751',0,405,960,4);
    const y=334+27*press;
    docket(g,696,y,t);
    painted(g,'seal',699,y+26,67+10*press,1,1,-.12);
    const stamp=u(t,.08,.29)>=.5, x=374+(stamp?38:14)*lean;
    pose(g,stamp?'stamp':'vault',x,425,stamp?327+19*lean:296,1,1,rm||!stamp?0:-.16+.15*press);
    if(press){
      const p=.92*(1-u(t,.72,.98));
      for(let i=0;i<6;i++){
        const idx=i-2.5,x=754+idx*(5+15*press),y=383-21*press-14*Math.sin(i+1);
        line(g,i%2?GOLD:'#f68c5b',1.6+1.2*p,[x,y,x+idx*3*press,y-21*p]);
      }
      for(let i=0;i<3;i++)line(g,'rgba(255,224,163,.64)',1.4,[522,371+i*13,565+press*177,366+i*12,648+press*155,365+i*10]);
    }
    g.restore();
  }
  function market(g,t,d,rm){
    gradient(g,'#142337','#593836');
    const down=u(t,.08,.44),rise=u(t,.48,.88),cold='#5d9fc7',warm='#f8c577';
    rect(g,'#101923',52,112,856,307);rect(g,'#485260',52,112,856,2);
    for(let j=0;j<8;j++){
      const x=82+j*111;line(g,'#324659',1,[x,117,x,413]);
    }
    for(let j=0;j<6;j++)line(g,'#293745',1,[54,125+j*49,904,125+j*49]);
    const bars=[191,170,138,100,70,82,118,162,195,231,265];
    for(let i=0;i<bars.length;i++){
      const xx=84+i*69,height=(i<6?down:rise)*bars[i];
      if(height<1)continue;
      rect(g,i<6?'#27445b':'#564732',xx,397-height,49,height);
      rect(g,i<6?cold:warm,xx,397-height,48,2);
      rect(g,i<6?'#4f6c85':'#8f6738',xx+3,407-height,5,height-12>2?height-12:2);
    }
    const x2=106+371*down,y2=157+145*down;
    const x3=477+355*rise,y3=302-174*rise;
    line(g,cold,5,[96,156,mix(96,x2,.44),mix(156,y2,.34),x2,y2]);
    if(rise>0)line(g,warm,5,[477,303,mix(477,x3,.24),mix(302,y3,.47),mix(477,x3,.57),mix(302,y3,.48),x3,y3]);
    const sign=(typeof LANG!=='undefined'&&LANG==='zh')?['01  \u8870\u9000','02  \u590d\u82cf']:['01  RECESSION','02  BOOM'];
    rect(g,'rgba(10,16,29,.68)',62,61,205,33);
    rect(g,'rgba(10,16,29,.68)',652,61,250,33);
    text(g,sign[0],BLUE,17,76,84);text(g,sign[1],rise>.25?GOLD:'#b79777',17,667,84);
    painted(g,'recession',244,418,138+40*down,1,.96*down);
    painted(g,'boom',767,419,130+76*rise,1,.96*rise);
    const pos=439+77*rise, recovery=u(t,.42,.62)>=.5;
    ellipse(g,'rgba(14,20,30,.86)',pos,427,142,14);
    pose(g,recovery?'rise':'drop',pos,recovery?427:428,recovery?337:323,d,1,rm?0:(recovery?.06:-.07)*d);
    if(rise>.04)for(let i=0;i<9;i++){
      const x=551+i*37,y=226+i%4*32-40*rise;map(g,x,y,.25+rise*.11,i%2?GOLD:'#e3a761',i*.58);
    }
  }
  function draw(p,c,g){
    const t=c.progress,a=u(t,0,.085)*(1-u(t,.86,1));
    if(a<=0)return;
    g.save();g.globalAlpha*=a;
    if(c.slot==='beam')levy(g,t,p.face,c.reducedMotion);else market(g,t,p.face,c.reducedMotion);
    const zh=typeof LANG!=='undefined'&&LANG==='zh';
    const name=c.slot==='beam'?(zh?'\u78b3\u5b9a\u4ef7':'CARBON PRICE'):(zh?'\u7ecf\u6d4e\u5468\u671f':'BUSINESS CYCLE');
    rect(g,c.slot==='beam'?RED:GOLD,58,421,7,67);
    text(g,c.slot==='beam'?'05  /  F':'05  /  ULT',c.slot==='beam'?'#fba681':GOLD,12,79,442);
    text(g,name,'#faf0dc',40,76,480);g.restore();
  }
  draw.sound=c=>{
    if(typeof AC==='undefined'||!AC||AC.state!=='running'||!master||!SET.vol)return;
    const f=(t,fn)=>{const d=(t-c.progress)*c.duration/60;if(d>=-.045)fn(Math.max(0,d));};
    if(c.slot==='beam'){
      f(.05,d=>noise(.26,.098,1720,1.6,'bandpass',d,.20,800));
      f(.53,d=>{noise(.11,.28,419,1.5,'bandpass',d,.11,182);tone('triangle',149,61,.19,.27,d,.12);});
      f(.74,d=>tone('sine',204,253,.10,.10,d,.19));
    }else{
      for(let i=0;i<4;i++)f(.085+i*.068,d=>tone('triangle',322-i*39,200-i*35,.12,.115,d,.29));
      f(.41,d=>noise(.17,.11,280,1.2,'bandpass',d,.19,490));
      for(let i=0;i<4;i++)f(.57+i*.075,d=>tone('sine',225+i*111,300+i*118,.16,.13,d,.42));
    }
  };
  if(typeof CINE_PROFILE!=='undefined'&&typeof CINE_ART!=='undefined'){CINE_PROFILE.carney=profile;CINE_ART.carney=draw;}
  return {images,focal,body,poseKey,coin,effect,ultWorld,draw};
})();
