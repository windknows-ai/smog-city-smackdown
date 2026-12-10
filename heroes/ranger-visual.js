/*! Ranger: authored body poses, cast/release objects, and two separate PvP cut-ins. Drawing only. */
const RANGER_VIS=(()=>{
  'use strict';
  const W=960,H=540,IVY='#85bc56',MINT='#d6f7a4',CREAM='#fff3bb',BARK='#7a4c29',DARK='#211812';
  const images=Object.fromEntries(['swing','throw','bark','lance','lift','plant'].map(k=>{
    const im=new Image();im.src='fx/ranger-'+k+'.webp';return [k,im];
  }));
  const biome=new Image(),equipment=new Image();biome.src='fx/ranger-nature.webp';equipment.src='fx/ranger-nature-equipment.webp';
  const species=[[28,62,617,448],[678,20,604,495],[89,649,474,474],[652,530,635,649]];
  const gear=[[121,11,704,858],[1025,0,698,887]];
  function plantPart(g,i,x,y,w,a=1,tilt=0,face=1,base=.5,scaleY=1){
    const im=i<4?biome:equipment;if(!im.naturalWidth||w<=0||a<=0)return;
    const [sx,sy,sw,sh]=i<4?species[i]:gear[i-4],h=w*sh/sw;
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(face,scaleY);g.globalAlpha*=a;g.imageSmoothingQuality='high';
    g.drawImage(im,sx,sy,sw,sh,-w/2,-h*base,w,h);g.restore();
  }
  const clamp=t=>Math.max(0,Math.min(1,t)), lerp=(a,b,t)=>a+(b-a)*t;
  const ease=t=>(t=clamp(t),t*t*(3-2*t));
  const ramp=(t,a,b)=>ease((t-a)/(b-a));
  const remain=(o,n=9)=>Math.min(1,Math.max(0,(o.life-o.t)/n));
  const profile=Object.freeze({beam:.84,ult:1.66});
  const wood=['#493221','#73502a','#94643c','#b17d49','#ce9a55'];
  function box(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h);}
  function fill(g,c,p){
    g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();
    g.fillStyle=c;g.fill();
  }
  function stroke(g,c,w,p){
    g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke();
  }
  function path(g,c,w,a){
    g.beginPath();g.moveTo(a[0],a[1]);g.bezierCurveTo(...a.slice(2));
    g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke();
  }
  function ellipse(g,c,x,y,rx,ry){
    g.beginPath();g.ellipse(x,y,Math.max(.001,rx),Math.max(.001,ry),0,0,Math.PI*2);g.fillStyle=c;g.fill();
  }
  function leaf(g,x,y,a,s,ink=IVY){
    if(s<=0)return;
    g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
    g.beginPath();g.moveTo(-1,0);g.bezierCurveTo(4,-7,10,-8,17,-1);g.bezierCurveTo(10,7,3,8,-1,0);
    g.fillStyle=ink;g.fill();stroke(g,'#283420',.75,[0,0,12,-1]);g.restore();
  }
  function pod(g,x,y,s,spin=.1){
    plantPart(g,4,x,y,33*s,1,spin);
  }
  function shakeLeaf(g,o,amount=1){
    for(let i=0;i<7;i++){
      const t=o.t/(o.life||1),e=(i*17%31)/30, d=o.a||1;
      leaf(g,o.x+(-9+d*e*34)*t,o.y-o.z-39-i*4-(18-e*26)*t,i*1.4+t*4,amount*(1-.35*t),i%2?IVY:MINT);
    }
  }
  function rootLane(g,x,y,rx,ry,bloom){
    const q=(a,d)=>[x+a*rx*bloom,y+d*ry*bloom];
    for(let i=0;i<7;i++){
      const a=i*Math.PI*.286+.25,c=Math.cos(a),s=Math.sin(a);
      const p0=q(-.06*c,-.06*s),p1=q(.25*c-.11*s,.25*s+.1*c),p2=q(.68*c+.11*s,.65*s-.07*c),p3=q(.96*c,.86*s);
      const root=[...p0,...p1,...p2,...p3];
      path(g,DARK,7,root);path(g,wood[i%4],3.6,root);
      for(let j=1;j<4;j++){
        const m=j*.20+ .12, a0=q(c*m,s*m),a1=q(c*(m+.15)-.19*s,(m+.19)*s+.26*c);
        stroke(g,'#784b2c',2.4,[...a0,...a1]);
        leaf(g,a1[0],a1[1],a+(j%2?1.0:-1.6),.5+.25*bloom, j%2?IVY:MINT);
      }
    }
  }
  function sapling(g,o){
    const t=ramp(o.t,0,25),a=remain(o,32);
    if(a<=0||t<=0)return;
    ellipse(g,'rgba(20,33,15,.27)',o.x,o.y,21*t,5*t);
    plantPart(g,2,o.x,o.y+3,28*t,a*.62,-.33,1,.9,.48);
    plantPart(g,3,o.x,o.y+3,67*t,a,.034*Math.sin(o.t*.14),o.a<0?-1:1,1);
  }
  function thorns(g,o){
    const b=ramp(o.t,0,12),a=remain(o,11),p=o.t%30;if(!b||!a)return;
    for(let i=0;i<7;i++){
      const off=(i-3)/3,dx=o.r*.79*off,dy=(i%3-1)*o.r*.19;
      const sz=(38+(i%3)*14)*b,wave=.06*Math.sin(o.t*.16+i);
      plantPart(g,2,o.x+dx*b,o.y+dy*b,sz,a,(i-3)*.11+wave,i%2?-1:1,.88);
    }
    if(p<13)for(const [x,y] of o.pts||[]){
      const u=ramp(p+1,0,5),fade=1-ramp(p,5,13);
      plantPart(g,1,x,y+3,67*u,a*fade,-.42,1,.65);
      plantPart(g,2,x,y-12,44*u,a*fade,.1,-1,.85);
    }
  }
  function bark(g,o){
    const p=o.by;if(!p)return;
    const a=remain(o,19)*(.83+.16*ramp(o.t,0,7)),d=p.face||1;
    const y=p.y-(p.z||0)-62;
    // The bark is tangible armour anchored to the off-arm. Do not cover the face.
    plantPart(g,5,p.x+d*31,y,43,a,-.28*d,d,.52);
    if(o.t<14)plantPart(g,2,p.x+d*26,y+14,31,a*(1-ramp(o.t,5,14)),.6*d,d,.58);
  }
  function pose(g,k,x,y,h,d=1,a=1,tilt=0){
    const im=images[k];if(!im?.naturalWidth||a<=0)return false;
    const w=h*im.naturalWidth/im.naturalHeight;
    // Horizontal poses use their stable weight-bearing boot, not the long tip of the staff.
    const anchor=({swing:.47,throw:.48,bark:.49,lance:.35,lift:.48,plant:.61})[k];
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(d,1);g.globalAlpha*=a;
    g.drawImage(im,-w*anchor,-h,w,h);g.restore();return true;
  }
  function poseKey(p){
    if(!p||p.cls!=='ranger')return '';
    const t=p.t||0;
    if(p.state==='ult'){const fire=G?.pvp?9:42;return t<Math.max(2,fire-6)?'bark':t<fire?'lift':t<fire+16?'plant':'lift';}
    if(p.state==='atk'&&RG_STAFF_ATK[p.atk?.id]){const a=RG_STAFF_ATK[p.atk.id];if(t<a.a0)return a.rgStaff==='heavy'?'lift':'bark';if(t<=a.a1+3)return a.rgStaff==='heavy'||a.id==='L3'?'swing':'lance';return 'bark';}
    if(p.state!=='cast')return '';
    if(p.cast==='rgvine')return t<3?'bark':t<13?'swing':'bark';
    if(p.cast==='rgseed')return t<5?'bark':t<15?'throw':'plant';
    if(p.cast==='rgbark')return t<4?'lift':'bark';
    if(p.cast==='rglance')return t<8?'bark':t<14?'lift':t<27?'lance':'bark';
    return '';
  }
  function body(g,p){
    const k=poseKey(p);if(!k)return false;
    const t=p.t||0;
    const basic=p.state==='atk'&&RG_STAFF_ATK[p.atk?.id];
    return pose(g,k,k==='swing'?8:0,k==='swing'?-5:1,basic?119:k==='lance'?99:k==='lift'?130:k==='plant'?115:119,1,1,k==='swing'?-.08+.013*t:0);
  }
  function vine(g,o){
    const ax=o.x,ay=o.y-o.z-81,bx=o.px??o.x,by=(o.py??o.y)-o.b-48,t=o.t,a=remain(o,12),d=o.a||1;
    const anchor=o.pts?.[0],toX=anchor?.[0]??bx,toY=anchor?.[1]??by;
    const reach=Math.min(1,.40+t*.22),steps=Math.max(2,Math.ceil(Math.hypot(toX-ax,toY-ay)/67));
    for(let i=0;i<steps;i++){
      const u=(i+.50)/steps;if(u>reach)continue;
      const arc=Math.sin(u*Math.PI)*22;
      const x=lerp(ax,toX,u),y=lerp(ay,toY,u)-arc;
      const angle=Math.atan2((toY-ay)-Math.cos(u*Math.PI)*69,Math.max(1,Math.abs(toX-ax)))*d;
      plantPart(g,anchor?1:0,x,y,Math.min(85,Math.max(43,Math.abs(toX-ax)/steps+35)),a*(.88-i*.035),angle-.53*d,d,.55,.67);
    }
    const impact=ramp(t+2,0,7);
    plantPart(g,0,lerp(ax,bx,.63)+14*d*impact,lerp(ay+9,by,.62),76+63*impact,a*.91,-.24*d,d,.58);
  }
  function spear(g,x,y,end,height,age,alpha){
    const d=end>=x?1:-1,len=Math.abs(end-x),grow=ramp(age,0,4);if(alpha<=0||grow<=0)return;
    const reach=len*grow, step=98,h=Math.min(46,Math.max(26,height));
    g.save();
    g.beginPath();g.rect(Math.min(x,x+d*reach),y-h*1.26,reach,h*2.52);g.clip();
    for(let i=0;i<=Math.ceil(reach/step);i++){
      const xx=x+d*(i*step+38),phase=(.49+.42*Math.sin((i+age)*.18));
      plantPart(g,0,xx,y,140,alpha*(.69+phase*.26),(-.43+phase*.20)*d,d,.5,.73);
    }
    plantPart(g,1,x+d*(reach-33),y,122,alpha,.15*d,d,.54,.60);
    g.restore();
  }
  function strike(g,o,forest){
    const u=ramp(o.t+2,0,9),a=remain(o,15);
    for(const [x,y] of o.pts||[]){
      const d=o.a||1;
      plantPart(g,forest?2:0,x,y,forest?43+64*u:37+51*u,a,forest?-.13:-.7*d,d,forest?.91:.50);
      if(forest)plantPart(g,1,x,y-3,37+39*u,a*.86,-.38,d,.64);
    }
  }
  function ray(g,o){
    if(o.r===-11){vine(g,o);return;}
    if(o.r===-12){plantPart(g,0,o.x,o.y-o.z-54,52+2*o.t,remain(o),-.63,o.a||1,.55);return;}
    if(o.r===-13){strike(g,o,true);return;}
    if(o.r===-14){strike(g,o,false);return;}
    const y=o.y-(o.z||0)-58;
    spear(g,o.x,y,o.a>0?W+14:-14,o.b,o.t,remain(o,12));
    strike(g,o,false);
  }
  function ultWorld(g,p,t){
    if(t>=42)return;
    const u=ramp(t,0,18),x=p.x,y=p.y-(p.z||0),d=p.face||1;
    const a=u*(1-ramp(t,34,42));
    plantPart(g,2,x-34*d,y+1,62*u,a*.76,-.24,d,.9);
    plantPart(g,0,x+40*d,y-51,124*u,a,.17*d,d,.52);
  }
  function localF(g,p,t,x,y,d,a){
    const q=ramp(t,.12,.88);
    plantPart(g,0,x+d*(38+49*q),y-66,81+74*q,a*q,-.26*d,d,.52);
    plantPart(g,1,x+d*(32+33*q),y-61,46+49*q,a*ramp(t,.33,.72),.15*d,d,.49,.76);
  }
  function caption(g,slot){
    const zh=typeof LANG!=='undefined'&&LANG==='zh';
    const title=slot==='beam'?(zh?'\u68ee\u6797\u957f\u77db':'FOREST LANCE'):(zh?'\u4e00\u591c\u6210\u6797':'OVERNIGHT FOREST');
    g.textAlign='left';g.textBaseline='alphabetic';
    g.fillStyle='#193028';g.fillRect(55,408,6,86);
    g.font='800 39px "Bahnschrift","Segoe UI","Microsoft YaHei UI",sans-serif';g.fillStyle=CREAM;g.fillText(title,72,479);
    g.font='700 13px "Bahnschrift","Segoe UI",sans-serif';g.fillStyle=MINT;g.fillText(slot==='beam'?'01   /   F':'01   /   ULT',75,430);
  }
  function cineLance(g,t,d,reduced){
    const bg=g.createLinearGradient(0,0,800,540);bg.addColorStop(0,'#101c1c');bg.addColorStop(.55,'#285446');bg.addColorStop(1,'#efd38a');
    box(g,bg,0,0,W,H);
    g.save();if(d<0){g.translate(W,0);g.scale(-1,1);}
    const u=ramp(t,.03,.42),burst=ramp(t,.49,.69),settle=ramp(t,.72,.97);
    for(let i=0;i<8;i++){
      const x=(i*148-57)-u*(i%2?29:13), w=12+i%3*9;
      fill(g,i%2?'#19332d':'#263e33',[x,0,x+w+37,0,x+w,407,x-12,432]);
      stroke(g,'#7c7650',2,[x+w+2,5,x+20,176,x-2,374]);
      leaf(g,x-8,55+i%3*35,.79,1.22,IVY);
    }
    fill(g,'#172421',[0,393,960,392,960,540,0,540]);
    fill(g,'#314d38',[0,391,960,391,960,419,0,432]);
    const h=292+54*u-22*settle, xx=371+117*burst;
    pose(g,'bark',xx-11,434,h*.89,1,1-ramp(t,.12,.33));
    pose(g,'lift',xx-4,435,h,1,u*(1-ramp(t,.48,.64)),reduced?0:-.19);
    pose(g,'lance',xx,432,h*.91,1,ramp(t,.42,.64));
    const y=294-(!reduced?24:10)*burst;
    if(t>.2)fill(g,'rgba(255,252,183,.34)',[594+40*u,0,652+71*u,0,xx+75,y,xx+63,y-4]);
    if(t>.49)spear(g,xx+43,y,972,39,6*burst,.99-.31*settle);
    for(let i=0;i<14;i++){
      const k=(i*13%31)/30,x=327+i*31+60*burst,y2=100+k*280;
      leaf(g,x,y2-20*burst,i*.63+u,.9+(i%4)*.17,i%4?IVY:MINT);
    }
    g.restore();
  }
  function cineForest(g,t,d,reduced){
    const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#122232');bg.addColorStop(.56,'#61866d');bg.addColorStop(1,'#192c26');
    box(g,bg,0,0,W,H);const rise=ramp(t,.31,.80),sunX=690, sunY=207-73*rise;
    const sun=g.createRadialGradient(sunX,sunY,2,sunX,sunY,132);
    sun.addColorStop(0,CREAM);sun.addColorStop(.40,'#ffe39e');sun.addColorStop(1,'rgba(255,230,133,0)');
    g.save();g.globalAlpha*=.5+rise*.41;ellipse(g,sun,sunX,sunY,140,132);g.restore();
    // Reuse the original painted canopy behind the separately animated foreground trees.
    if(fxOk('forest-fx-wide')){
      const grove=FXI['forest-fx-wide'], h=W*grove.naturalHeight/grove.naturalWidth;
      g.save();g.globalAlpha*=.42+rise*.12;g.imageSmoothingQuality='high';
      g.drawImage(grove,0,328-h,W,h);g.restore();
    }
    fill(g,'#252f21',[0,331,960,322,960,540,0,540]);stroke(g,'#97bd6a',2.2,[0,331,300,329,600,327,960,322]);
    const trees=[116,237,365,516,681,859];
    for(let i=0;i<trees.length;i++){
      const x=trees[i],y=333-(i%2)*8,h=110+(i*37%43);
      const j=ramp(t,.25+i*.044,.57+i*.037);
      if(j<=0)continue;
      plantPart(g,2,x,y+13,80*j,.62,-.11,i%2?-1:1,.86,.53);
      plantPart(g,3,x,y+12,h*j,.92,.025*Math.sin(i+t*8),i%2?-1:1,1);
    }
    const x=479+(d>0?0:24),plant=ramp(t,.22,.48);
    // One full-opacity pose at a time: keep the planted and raised staffs from ghosting.
    const lifted=plant<.5;
    pose(g,lifted?'lift':'plant',x,lerp(428,423,plant),lerp(278,253,plant),d,1,reduced||!lifted?0:-.12*d*(1-2*plant));
    if(rise>0){
      for(let i=0;i<16;i++){
         const x=115+(i*83%729),y=169+(i*31%174)-rise*45;
         leaf(g,x,y,i*.65+rise,.34+rise*(i%3)*.27,i%2?MINT:CREAM);
      }
    }
  }
  function cinema(actor,cue,g){
    const t=cue.progress,a=ramp(t,0,.105)*(1-ramp(t,.85,1));if(a<=0)return;
    g.save();g.globalAlpha*=a;
    if(cue.slot==='beam')cineLance(g,t,actor.face,cue.reducedMotion);
    else cineForest(g,t,actor.face,cue.reducedMotion);
    // The themed battle nameplate already names this Ultimate.
    if(cue.slot==='beam')caption(g,cue.slot);
    g.restore();
  }
  cinema.sound=c=>{
    if(typeof AC==='undefined'||!AC||AC.state!=='running'||!master||!SET.vol)return;
    const f=(t,fn)=>{const d=(t-c.progress)*(c.duration/60);if(d>=-.045)fn(Math.max(0,d));};
    if(c.slot==='beam'){
      f(0,d=>noise(.25,.12,550,1.6,'bandpass',d,.14,1740));f(.42,d=>tone('triangle',316,750,.25,.15,d,.32));f(.64,d=>noise(.15,.21,2500,.9,'bandpass',d,.10,540));
    }else{
      f(0,d=>tone('sine',63,42,.32,.21,d,.16));
      f(.25,d=>noise(.44,.11,400,1.7,'bandpass',d,.12,230));
      for(let i=0;i<6;i++) f(.32+i*.083,d=>tone('sine',260+i*43,396+i*35,.23,.097,d,.39));
    }
  };
  if(typeof CINE_ART!=='undefined'&&typeof CINE_PROFILE!=='undefined'){CINE_ART.ranger=cinema;CINE_PROFILE.ranger=profile;}
  return {images,poseKey,body,ray,thorns,sapling,bark,pod,ultWorld,cinema,localF};
})();
