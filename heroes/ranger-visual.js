/*! Ranger: authored body poses, cast/release objects, and two separate PvP cut-ins. Drawing only. */
const RANGER_VIS=(()=>{
  'use strict';
  const W=960,H=540,IVY='#85bc56',MINT='#d6f7a4',CREAM='#fff3bb',BARK='#7a4c29',DARK='#211812';
  const images=Object.fromEntries(['swing','throw','bark','lance','lift','plant'].map(k=>{
    const im=new Image();im.src='fx/ranger-'+k+'.webp';return [k,im];
  }));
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
    g.save();g.translate(x,y);g.rotate(spin);g.scale(s,s);
    ellipse(g,'#291e15',0,0,11,14);ellipse(g,'#a27446',-1,-1,9,12);
    for(let i=-1;i<2;i++)path(g,'#55391f',1.35,[i*4,-10,i*6,-5,i*8,6,i*4,11]);
    leaf(g,1,-9,-1.02,1.12,MINT);leaf(g,0,-9,-2.35,.8,IVY);g.restore();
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
    const t=clamp((o.t+2)/30),a=remain(o,32), h=57*t;
    if(a<=0)return;
    g.save();g.globalAlpha*=a;
    ellipse(g,'rgba(20,33,15,.5)',o.x,o.y,22*t,6*t);
    rootLane(g,o.x,o.y,22,7,t);
    path(g,'#372a19',Math.max(1,7*t),[o.x,o.y,o.x+4*t,o.y-h*.31,o.x+3*t,o.y-h*.5,o.x-4*t,o.y-h]);
    path(g,'#9a653b',Math.max(1,3.8*t),[o.x,o.y,o.x+3*t,o.y-h*.40,o.x+2*t,o.y-h*.59,o.x-4*t,o.y-h]);
    for(let i=0;i<4;i++){
      const d=i%2?1:-1,b=o.y-h*(.43+i*.14);
      stroke(g,'#755135',2.5*t,[o.x,b,o.x+d*12*t,b-8*t]);
      leaf(g,o.x+d*12*t,b-8*t,d>0?-.32:-2.85,1.45*t,i%2?IVY:MINT);
    }
    leaf(g,o.x-4*t,o.y-h,-1.44,1.26*t,MINT);
    g.restore();
  }
  function thorns(g,o){
    const b=ramp(o.t,0,12),a=remain(o,11);
    g.save();g.globalAlpha*=a;
    ellipse(g,'rgba(33,30,17,.50)',o.x,o.y,o.r*b*.98,o.r*b*.46);
    rootLane(g,o.x,o.y,o.r,o.r*.46,b);
    for(let i=0;i<9;i++){
      const k=(i*13%11)/10, x=o.x+(i-4)*o.r*.19*b, y=o.y+(k-.5)*o.r*.52*b;
      const h=(11+(i*7%16))*b,d=i%2?1:-1;
      fill(g,wood[i%5],[x-4*b,y,x+4*b,y-1,x+d*h*.46,y-h]);leaf(g,x+d*h*.28,y-h*.63,d*.49,.52*b,IVY);
    }
    const phase=o.t%30;
    if(phase<13){
      for(let i=0;i<5;i++)leaf(g,o.x+Math.sin(i*2)*o.r*.73,o.y-7-phase*1.8-i*.7,i*1.5,.7,CREAM);
      // Position comes from each fighter that actually triggered this root pulse.
      for(const [x,y] of o.pts||[]){
        const u=ramp(phase,0,5);
        path(g,'#462c1c',5,[x-19*u,y+5,x-12*u,y-17*u,x+8*u,y-20*u,x+21*u,y-2]);
        path(g,IVY,2,[x-19*u,y+3,x-7*u,y-9*u,x+14*u,y-12*u,x+21*u,y-4]);
      }
    }
    g.restore();
  }
  function bark(g,o){
    const p=o.by;if(!p)return;
    const a=remain(o,19)*(.65+.34*ramp(o.t,0,7)),h=104;
    g.save();g.translate(p.x,p.y-p.z);g.scale(p.face||1,1);g.globalAlpha*=a;
    // Bark wraps a forearm and shoulder. Leave the face and playfield uncovered.
    for(let i=0;i<5;i++){
      const x=13+i*5,y=-h+i*13,v=19+(i%3)*5;
      fill(g,DARK,[x-9,y,x+16,y-4,x+v,y+12,x+13,y+23,x-8,y+15]);
      fill(g,wood[i],[x-6,y+2,x+15,y-1,x+v-3,y+11,x+12,y+19,x-5,y+13]);
      stroke(g,i%2?'#b98743':'#dcc58a',1.1,[x-3,y+10,x+6,y+5,x+12,y+10,x+17,y+9]);
      if(i===0||i===3)leaf(g,x+17,y+12,.24,1.02,IVY);
    }
    g.restore();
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
    if(p.state==='ult')return t<13?'bark':t<42?'lift':t<66?'plant':'lift';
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
    return pose(g,k,k==='swing'?8:0,k==='swing'?-5:1,k==='lance'?99:k==='lift'?130:k==='plant'?115:119,1,1,k==='swing'?-.08+.013*t:0);
  }
  function vine(g,o){
    const ax=o.x,ay=o.y-o.z-87,bx=o.px??o.x,by=o.py??o.y,t=o.t,a=remain(o,12);
    const anchor=o.pts?.[0],toX=anchor?.[0]??bx,toY=anchor?.[1]??by-52;
    const d=o.a||1;
    g.save();g.globalAlpha*=a;
    if(anchor){
      const mid=lerp(ax,toX,.42), curve=[ax,ay,mid,ay-42,mid+14*d,toY-27,toX,toY];
      path(g,DARK,8,curve);path(g,'#49743b',5,curve);path(g,'#9ccc53',1.8,curve);
      for(let i=0;i<6;i++){
        const s=(i+1)/7,x=lerp(ax,toX,s),y=lerp(ay,toY,s)-Math.sin(Math.PI*s)*27;
        leaf(g,x,y,i%2?-.58:.92,1.10,i<4?IVY:MINT);
      }
      leaf(g,toX-3*d,toY-2,1.45,1.22,MINT);
    }
    const pts=[ax,ay+21,lerp(ax,bx,.40),ay-7,lerp(ax,bx,.70),by-53,bx,by-o.b-48];
    path(g,anchor?'rgba(243,204,114,.68)':'rgba(207,231,155,.61)',anchor?1.5:3.6,pts);
    for(let i=0;i<7;i++){
      const u=(i+1)/8, x=lerp(ax,bx,u)-d*t*.36,y=lerp(ay+30,by-23,u)-i%3*5;
      leaf(g,x,y,i*.8+t*.09,.45+(i%3)*.31,i%2?IVY:CREAM);
    }
    g.restore();
  }
  function spear(g,x,y,end,height,age,alpha){
    const d=end>=x?1:-1, len=Math.abs(end-x), grow=ramp(age,0,4), tip=x+d*len*grow;
    if(alpha<=0||Math.abs(tip-x)<1)return;
    g.save();g.globalAlpha*=alpha;
    const width=Math.min(33,Math.max(19,height*.85));
    fill(g,'rgba(179,232,105,.24)',[x,y-4,tip-d*62,y-width,tip,y,tip-d*62,y+width,x,y+5]);
    stroke(g,'#475a30',9,[x,y,tip-d*7,y]);stroke(g,'#edee9a',4.3,[x,y,tip-d*7,y]);stroke(g,CREAM,1.7,[x,y-1,tip,y-1]);
    for(let i=0;i<6;i++){
      const u=(i+1)/7, xx=lerp(x,tip,u), s=Math.sin(i*2.6+age*.48)*width*.63;
      path(g,'rgba(142,205,78,.69)',2,[xx-d*29,y+s*.23,xx-d*13,y+s,xx+d*16,y+s*.7,xx+d*45,y]);
      leaf(g,xx,y+s,Math.atan2(-s*.18,d),.86,i%2?IVY:CREAM);
    }
    fill(g,'#28452d',[tip-d*90,y-4,tip-d*70,y-width*.73,tip,y,tip-d*72,y+width*.58]);
    fill(g,MINT,[tip-d*79,y-3,tip-d*58,y-width*.57,tip,y,tip-d*60,y+width*.44]);
    stroke(g,CREAM,1.1,[tip-d*83,y,tip-d*15,y]);
    g.restore();
  }
  function strike(g,o,forest){
    const targets=o.pts||[],u=ramp(o.t,0,9),a=remain(o,15);
    g.save();g.globalAlpha*=a;
    if(forest){
      // The six plants are real linked sapling objects, drawn below. Only affected targets get constricting roots.
      for(const [x,y] of targets){
        rootLane(g,x,y,54,23,u);
        path(g,'#63432b',4,[x-28*u,y,x-19*u,y-47*u,x+20*u,y-48*u,x+27*u,y]);
        path(g,'#a4cc6c',2,[x-25*u,y-3,x-14*u,y-41*u,x+20*u,y-43*u,x+25*u,y-2]);
        for(let k=0;k<5;k++)leaf(g,x+Math.sin(k*19)*28*u,y-18-k*9*u,k*.67,.67,CREAM);
      }
    } else for(const [x,y] of targets){
      for(let i=0;i<7;i++){
        const d=o.a||1,dy=(i-3)*8,dx=(10+i*3)*u*d;
        fill(g,i%2?CREAM:IVY,[x,y,x+dx,y+dy*u,x+dx+6*d,y+(dy-2)*u,x+dx*.53,y+dy*.26*u]);
      }
    }
    g.restore();
  }
  function ray(g,o){
    if(o.r===-11){vine(g,o);return;}
    if(o.r===-12){shakeLeaf(g,o);return;}
    if(o.r===-13){strike(g,o,true);return;}
    if(o.r===-14){strike(g,o,false);return;}
    const y=o.y-(o.z||0)-58;
    spear(g,o.x,y,o.a>0?W+14:-14,o.b,o.t,remain(o,12));
    strike(g,o,false);
  }
  function barkTouch(g,x,y,t){
    for(let i=0;i<5;i++){
      const yy=y+i*7,xx=x+i*10;
      fill(g,wood[i],[xx,yy,xx+25,yy-5,xx+37,yy-2,xx+21,yy+4]);
      if(i%2)leaf(g,xx+12,yy-.5,t*.1,.68,MINT);
    }
  }
  function ultWorld(g,p,t){
    if(t>=42)return;
    const u=ramp(t,0,18),x=p.x,y=p.y-p.z;
    g.save();g.globalAlpha*=u*.85;
    for(let i=0;i<7;i++)leaf(g,x+Math.sin(i*9.7)*93*u,y-88+(i-4)*11,i*.82+t*.09,.68+i*.12,i%2?MINT:CREAM);
    barkTouch(g,x-28,y-27,t);
    g.restore();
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
    // A city forest's cross section: branch routes light below ground before actual trunks open above.
    for(let i=0;i<11;i++){
      const x=i*88+4,height=32+(i*79%118);
      box(g,i%2?'#354544':'#475752',x,269-height,54,height+58);
      for(let j=0;j<4;j++)box(g,'rgba(245,217,122,.32)',x+13+j*9,280-height,3,28);
    }
    fill(g,'#252f21',[0,331,960,322,960,540,0,540]);stroke(g,'#97bd6a',2.2,[0,331,300,329,600,327,960,322]);
    const trees=[116,237,365,516,681,859];
    for(let i=0;i<trees.length;i++){
      const x=trees[i],y=333-(i%2)*8,h=110+(i*37%43);
      const j=ramp(t,.25+i*.044,.57+i*.037);
      if(j<=0)continue;
      rootLane(g,x,y+9,94,66,j);
      path(g,'#3e3224',10*j,[x,y,x+8*j,y-h*.3*j,x-5*j,y-h*.67*j,x-12*j,y-h*j]);
      path(g,'#be9c5a',4*j,[x,y,x+8*j,y-h*.3*j,x-5*j,y-h*.67*j,x-12*j,y-h*j]);
      for(let k=0;k<7;k++){
        const d=k%2?1:-1,xx=x+d*(k*6+6)*j,yy=y-j*h*(.56+k*.078);
        stroke(g,'#7e5c36',Math.max(1,j*3),[x-4*j,yy+13*j,xx,yy]);
        leaf(g,xx,yy,d>0?-.63:-2.64,(2.1+k*.26)*j,k%2?IVY:MINT);
      }
    }
    const x=479+(d>0?0:24),plant=ramp(t,.22,.48);
    pose(g,'lift',x,428,278,d,1-plant,reduced?0:-.12*d);
    pose(g,'plant',x,423,253,d,plant);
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
    caption(g,cue.slot);g.restore();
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
  return {images,poseKey,body,ray,thorns,sapling,bark,pod,ultWorld,cinema};
})();
