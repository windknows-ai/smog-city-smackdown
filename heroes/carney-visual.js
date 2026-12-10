/*! Carney: live exchange ledger, funded reserve, two real business-cycle events and separate PvP cut-ins. */
const CARNEY_VIS=(()=>{
  'use strict';
  const W=960,H=540,RED='#fb4641',COPPER='#c36b4c',BLUE='#8fe4f7',LIGHT='#e3f9ff',GOLD='#ffd279',DARK='#131f30',INK='#0a101a';
  const images=Object.fromEntries(['switch','flip','vault','stamp','drop','rise'].map(k=>{
    const im=new Image();im.src='fx/carney-'+k+'.webp';return [k,im];
  }));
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
    if(p.state!=='cast')return '';
    if(p.cast==='cnflight')return t<4?'vault':t<13?'switch':'flip';
    if(p.cast==='cncoin')return t<5?'vault':t<14?'flip':'switch';
    if(p.cast==='cnreserve')return t<4?'flip':'vault';
    if(p.cast==='cntax')return t<8?'vault':t<18?'stamp':'drop';
    return '';
  }
  function body(g,p){
    const k=poseKey(p);if(!k)return false;
    return pose(g,k,k==='switch'?4:0,1,k==='vault'?118:k==='rise'?124:120,1,1,k==='switch'?-.06:0);
  }
  function shutter(g,x,y,t,d,c){
    const w=23+23*t,h=98-8*t;
    poly(g,'#142238',[x-w,y-3,x-w,y-h,x+w,y-h-10,x+w,y+3]);
    poly(g,'#293246',[x-w+5,y-6,x-w+5,y-h+3,x+w-5,y-h-4,x+w-5,y+1]);
    line(g,c,2.4,[x-w,y,x-w,y-h,x+w,y-h-10,x+w,y+3]);
    for(let i=0;i<4;i++){
      const from=x-w+3+i*w*.50;
      line(g,'rgba(240,238,204,.59)',.8,[from,y-5,from,y-h+7-i*2]);
    }
    map(g,x+2*d,y-h*.69,.80,c);
    line(g,c,2,[x-10*d,y-h*.24,x+10*d,y-h*.24,x+3*d,y-h*.24-5]);
  }
  function exchange(g,o){
    if(o.px===undefined)return;
    const t=sat(o.t/o.life),a=tail(o,12),d=o.a||1, ax=o.x,ay=o.y,bx=o.px,by=o.py;
    g.save();g.globalAlpha*=a;
    g.save();g.globalAlpha*=.36+.30*(1-t);
    shutter(g,ax,ay,t,d,RED);shutter(g,bx,by,t,-d,GOLD);
    g.restore();
    for(const [dir,color] of [[1,RED],[-1,BLUE]]){
      const x=dir>0?ax:bx,y=dir>0?ay:by,xx=dir>0?bx:ax,yy=dir>0?by:ay,s=dir*11;
      const n=5+o.b%5;
      for(let i=1;i<n;i++){
        const k=i/n,front=sat(k+t*.28);
        const x0=mix(x,xx,k),y0=mix(y,yy,k)-59+s,x1=mix(x,xx,front);
        const yd=mix(y,yy,front)-59+s;
        line(g,color,i%2?2.4:1,[x0,y0,x1,yd,x1-(xx>=x?1:-1)*7,yd-4]);
      }
    }
    g.restore();
  }
  function coin(g,o){
    const x=o.x,y=o.y-50,phase=o.t%10,d=o.px===undefined?1:Math.sign(x-o.px)||1;
    g.save();g.globalAlpha*=tail(o,7);
    if(o.px!==undefined){
      const c=sat(1-phase/9),px=o.px,py=o.py-50;
      for(let i=1;i<7;i++){
        const t=i/7,xx=mix(px,x,t),yy=mix(py,y,t)-23*Math.sin(t*Math.PI);
        ellipse(g,i%2?'#eabf71':'#7884a1',xx,yy,(1+t*2)*c,1.3*c);
      }
      if(phase<4){
        const h=12+phase*3;
        line(g,GOLD,2,[x-d*h,y+h*.3,x,y,x+d*h*.75,y-h*.53]);
        line(g,RED,1.4,[x-d*8,y-8,x+d*9,y+10]);
      }
    }
    const w=.26+.74*Math.abs(Math.cos(o.t*.55));
    g.save();g.translate(x,y);g.scale(w,1);
    ellipse(g,'#3b281d',0,0,17,17);ellipse(g,'#b77940',-1,0,15,15);ellipse(g,'#d3a15e',-1,0,12.5,12.5);
    ellipse(g,'#e7b875',-1,0,10.6,10.6);map(g,0,0,.50,'#853629');
    line(g,'#fff1b1',.8,[-10,-9,1,-13,8,-9]);g.restore();g.restore();
  }
  function reserve(g,o){
    const p=o.by;
    if(!p||!(p.barrier>0)||p.hp<=0)return;
    const spent=u(o.t,0,6),d=p.face||1,rearRoom=d>0?p.x:W-p.x;
    // The reserve meter is a side-mounted UI indicator, not another opaque
    // shield on the face. The normal barrier and stance still read on-body.
    const x=p.x+(rearRoom>=91?-d:d)*66,y=p.y-p.z-37, h=53,w=29, amt=Math.min(1,p.barrier/58);
    g.save();g.translate(x,y);g.scale(d*.72,.72);g.globalAlpha*=tail(o,6)*(.52+.42*spent);
    const pnt=[-20,-h,18,-h-5,30,-h+7,29,h*.35,17,h*.52,-16,h*.44,-21,h*.23];
    poly(g,'rgba(22,52,78,.72)',pnt);
    line(g,BLUE,2.5,[...pnt,-20,-h]);
    const side=[17,-h-4,31,-h+7,30,h*.34,17,h*.48,17,-h-4];
    poly(g,'#3a6b81',side);line(g,'#a8f2df',1,[17,-h-3,17,h*.48]);
    rect(g,'#122c48',-13,-40,w,53);
    for(let i=0;i<6;i++){
      const yy=7-i*8;rect(g,i/6<amt?'#a9f7e5':'#416475',-9,yy,w-6,5);
      if(i/6<amt)rect(g,'#e9fff2',-9,yy,4,5);
    }
    map(g,-3,-41,.52,'#b7dfef');
    g.restore();
  }
  function sealZone(g,o,warn,depth){
    if(!o.r||!Number.isFinite(o.r))return;
    const x=o.x,y=o.y,rx=o.r,ry=rx/depth,armed=o.t>=warn, a=armed?tail(o,15):.76;
    g.save();g.globalAlpha*=a; g.save();
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.clip();
    const p=armed?1:sat(o.t/warn);
    for(let i=0;i<12;i++){
      const xx=x-rx+i*rx/6,lineTop=y-ry,base=y+ry;
      const c=armed?(i%2?'rgba(146,63,38,.29)':'rgba(247,193,124,.20)'):(i%2?'rgba(195,105,56,.13)':'rgba(233,176,96,.10)');
      poly(g,c,[xx,lineTop,xx+rx*.11,lineTop,xx+rx*.39,base,xx+rx*.28,base]);
      if((i+1)/12<=p)line(g,armed?'rgba(255,204,118,.36)':'rgba(255,186,109,.41)',1,[xx,lineTop,xx+rx*.28,base]);
    }
    g.restore();
    const posts=[[-1,0],[-.70,-.71],[0,-1],[.70,-.71],[1,0],[.70,.71],[0,1],[-.70,.71]];
    for(let i=0;i<8;i++){
      const [dx,dy]=posts[i],xx=x+dx*rx,yy=y+dy*ry,h=armed?12+6*(i%3===0):5+6*p;
      line(g,armed?'#6d382b':'#c88860',4,[xx,yy,xx,yy-h]);
      line(g,armed?'#ffd28f':'#ffdbaa',1.7,[xx-4,yy-h,xx+4,yy-h]);
    }
    if(armed){
      g.save();g.globalAlpha*=.57+Math.min(.32,Math.max(0,1-(o.t-warn)/13));
      poly(g,'rgba(32,21,25,.85)',[x-35,y-21,x+32,y-21,x+44,y+1,x+31,y+18,x-34,y+18,x-45,y]);
      map(g,x,y-1,.81,'#ff9873',.12);g.restore();
      for(const [xx,yy] of o.pts||[]){
        const t=o.t-o.b;if(t<0||t>12)continue;
        const oo=sat(t/12),k=8+oo*13;
        line(g,'#ffb776',2,[xx-k,yy-3,xx-k*.43,yy-3,xx-k*.34,yy-24,xx,yy-24]);
        line(g,'#ffb776',2,[xx+k,yy+3,xx+k*.43,yy+3,xx+k*.34,yy-17]);
      }
    }
    g.restore();
  }
  function bars(g,x,y,t,good,a){
    g.save();g.globalAlpha*=a;
    const pal=good?[GOLD,'#bf833e','#ffe9ac']:[BLUE,'#386789','#b0d5ef'];
    for(let i=0;i<5;i++){
      const dx=(i-2)*17, h=Math.max(2,(good?i+2:6-i)*7*t);
      rect(g,'rgba(16,26,40,.75)',x+dx-1,y-h,14,h);rect(g,pal[i%3],x+dx,y-h+1,10,h-1);
      line(g,'rgba(255,250,215,.71)',1,[x+dx,y-h,x+dx+9,y-h]);
    }
    const d=good?-1:1;
    line(g,pal[0],3,[x-45,y-25+d*(t*22),x-16,y-26+d*(t*46),x+2,y-25+d*(t*33),x+42,y-27+d*(t*51)]);
    g.restore();
  }
  function cycle(g,o,isBoom){
    const a=tail(o,13),t=u(o.t,0,11);
    g.save();g.globalAlpha*=a;
    if(isBoom){
      for(let i=0;i<4;i++){
        const x=o.x+(i-1.5)*23,y=o.y-o.z-110-i*4-t*26;
        line(g,i%2?LIGHT:GOLD,2.1,[x-7,y+8,x,y,x+5,y+4]);
        rect(g,i%2?BLUE:GOLD,x-2,y-10,4,5);
      }
      bars(g,o.x,o.y-o.z-35,t,true,.73);
    }
    for(const [x,y] of o.pts||[]){
      if(isBoom){bars(g,x,y-23+t*4,t,true,.66);continue;}
      // Recession is a pin and vulnerability, not an early damage impact.
      const h=17+27*t;
      line(g,'#233f59',6,[x-24,y-1,x-18,y-h*.6,x-11,y-h,x+12,y-h*.8,x+20,y-6]);
      for(let i=0;i<4;i++){
        const xx=x+(i-1.8)*12,yt=y-6-i*5-12*t;
        rect(g,'#25455c',xx,yt,7,15+7*t);
        line(g,BLUE,1.3,[xx,yt,xx+7,yt,xx+7,yt+9]);
      }
      bars(g,x,y-h-3,t,false,.66);
    }
    g.restore();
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
    const q=u(t,0,16),x=p.x,y=p.y-p.z;
    g.save();g.globalAlpha*=.31+.54*q;
    for(let i=0;i<5;i++){
      const x0=x-44+i*21,yy=y-94+q*(16+i*8);
      line(g,'#7896aa',1.8,[x0,yy-5,x0+8,yy-5,x0+8,yy+3]);
    }
    bars(g,x,y-24,q,false,.62);g.restore();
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
    pose(g,'vault',374+14*lean,425,296,1,1-u(t,.07,.28));
    pose(g,'stamp',369+54*lean,425,327+19*lean,1,u(t,.08,.29),rm?0:-.16+.15*press);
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
    const pos=439+77*rise, fade=u(t,.15,.35);
    ellipse(g,'rgba(14,20,30,.86)',pos,427,142,14);
    pose(g,'drop',pos,428,323,d,1-u(t,.42,.62),rm?0:-.07*d);
    pose(g,'rise',pos,427,337,d,fade*u(t,.42,.62),rm?0:.06*d);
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
  return {images,body,poseKey,coin,effect,ultWorld,draw};
})();
