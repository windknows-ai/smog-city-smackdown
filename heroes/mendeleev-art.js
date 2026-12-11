/* Mendeleev owns these drawings. All dimensions labelled as world telegraphs
   come from the effect packet; no rendering function can hit or select a target. */
const MEND_ART=(()=>{
  'use strict';
  const basics=[];
  const basicRows=[['light-wind',.35,1],['light-hit',.32,1.01],['heavy-wind',.50,1.13],['heavy-hit',.35,1.02]];
  function prewarmBasic(){
    if(basics.length)return;
    for(const [key,pivot,height] of basicRows){
      const im=new Image();im.decoding='async';im.src='spr/mendeleev-'+key+'.webp';basics.push({im,pivot,height});
    }
  }
  function basicFrame(p,ghost){
    if(ghost||p.cls!=='mendeleev'||p.state!=='atk'||!['L1','L2','L3','H','HC'].includes(p.atk?.id)||p.t>p.atk.a1+4)return null;
    prewarmBasic();
    const row=basics[(['H','HC'].includes(p.atk.id)?2:0)+(p.t>=p.atk.a0?1:0)];
    return row.im.naturalWidth?row:null;
  }
  const materials=new Image();materials.decoding='async';materials.src='fx/mendeleev-lab-materials.webp';
  const spark=new Image();spark.decoding='async';spark.src='fx/mendeleev-reaction.webp';
  const PLATE=[28,29,923,392],DORMANT=[1126,97,293,290],
    ACTIVE=[190,577,388,389],LEVER=[888,472,525,514];
  function labTexture(g,cell,x,y,w,a=1){
    if(!materials.naturalWidth||a<=0)return false;
    const [sx,sy,sw,sh]=cell;
    g.save();g.imageSmoothingQuality='high';g.globalAlpha*=a;
    g.drawImage(materials,sx,sy,sw,sh,x,y,w,w*sh/sw);g.restore();return true;
  }
  const rawCell=(c,r)=>[-214+c*24,49+r*14.25];
  const glassHue=['none','hue-rotate(145deg)','hue-rotate(52deg)','saturate(.48) hue-rotate(167deg)','hue-rotate(274deg)'];
  const PI=Math.PI,TAU=2*PI, cap=(a,l=0,h=1)=>Math.max(l,Math.min(h,a)), mix=(a,b,k)=>a+(b-a)*k;
  const ease=t=>t*t*(3-2*t),show=(t,a,b)=>ease(cap((t-a)/(b-a)));
  const fade=(o,a=3,b=10)=>cap((o.t+1)/a)*cap((o.life-o.t)/b), phase=o=>cap(o.t/o.life);
  const C=['#ffce61','#73dbe8','#9ede7f','#c3d9e7','#d3a4f5'], D=['#8a4b28','#175e79','#355330','#3b4d66','#483052'];
  const N=['Na','O','C','Fe','S'];
  const hot=['#ffeac3','#c5fcff','#d5ffc2','#f2faff','#f0d0ff'];
  const rand=(i,k=0)=>{const n=Math.sin((i+.78)*12.9898+k*37.719)*43758.5453;return n-Math.floor(n);};
  const row=['H                He','Li Be      B C N O F Ne','Na Mg      Al Si P S Cl Ar',
    'K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr',
    'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe',
    'Cs Ba La Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn'];
  const grid=[
    ['H',0,0],['He',17,0],...row.slice(1,3).flatMap((r,n)=>r.trim().split(/\s+/).map((s,j)=>[s,j<2?j:j+10,n+1])),
    ...row.slice(3).flatMap((r,n)=>r.split(' ').map((s,j)=>[s,j,n+3]))];
  const clampI=i=>cap(i|0,0,4);
  const copper='#b8835d';
  function rectangle(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h);}
  function poly(g,points,col,outline,w=1){
    g.beginPath();g.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
    if(col){g.closePath();g.fillStyle=col;g.fill();}
    if(outline){g.lineWidth=w;g.strokeStyle=outline;g.stroke();}
  }
  function line(g,col,w,...p){poly(g,p,null,col,w);}
  function path(g,command,col,outline,w=1){
    g.beginPath();command(g);if(col){g.fillStyle=col;g.fill();}if(outline){g.strokeStyle=outline;g.lineWidth=w;g.stroke();}
  }
  function disc(g,x,y,r,col){
    g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
  }
  function ellipse(g,x,y,rx,ry,col,outline,w=1){
    if(rx<=0||ry<=0)return;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);
    if(col){g.fillStyle=col;g.fill();}if(outline){g.strokeStyle=outline;g.lineWidth=w;g.stroke();}
  }
  function grad(g,x,y,xx,yy,stops){
    const b=g.createLinearGradient(x,y,xx,yy);for(const [t,c] of stops)b.addColorStop(t,c);return b;
  }
  function glow(g,x,y,r,stops){
    const b=g.createRadialGradient(x,y,0,x,y,Math.max(1,r));for(const [t,c] of stops)b.addColorStop(t,c);return b;
  }
  function scale(g,x,y,k,a,r=0){
    g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);g.globalAlpha*=cap(a);
  }
  function dotGrid(g,x,y,w,h,shade,dx=22){
    g.fillStyle=shade;
    for(let xx=0;xx<w;xx+=dx)for(let yy=0;yy<h;yy+=dx)g.fillRect(x+xx,y+yy,1.5,1.5);
  }
  function leaf(g,x,y,s,h,rotation,k){
    g.save();g.translate(x,y);g.rotate(rotation);
    path(g,c=>{c.moveTo(-s*.3,0);c.quadraticCurveTo(.1,-h,s,.6);c.quadraticCurveTo(.45*s,h,-s*.3,0);},k);
    line(g,'#ddf1b77e',.7,-s*.28,0,s*.68,0);g.restore();
  }
  function icon(g,i,x,y,s,a=1){
    scale(g,x,y,s,a);
    if(i===0)poly(g,[-2,-12,8,-12,1,-2,7,-2,-5,13,-2,3,-8,3],C[i],hot[i],.8);
    else if(i===1)path(g,c=>{c.moveTo(0,-12);c.bezierCurveTo(8,-1,10,5,7,8);c.bezierCurveTo(2,14,-6,12,-8,6);c.bezierCurveTo(-8,1,-3,-7,0,-12);},C[i],hot[i]);
    else if(i===2){leaf(g,-6,5,13,8,-.63,C[i]);line(g,hot[i],1,-8,9,6,-4);}
    else if(i===3){poly(g,[-11,-7,-4,-12,9,-9,10,4,2,12,-10,7],C[i],hot[i]);poly(g,[-7,-6,-5,4,3,8,4,-2],D[i]);line(g,hot[i],.9,-7,-6,4,-2,9,-9);}
    else for(let j=0;j<4;j++){const px=[-7,-3,3,6][j],py=[5,-3,-7,3][j];disc(g,px,py,[4,7,7,5][j],j%2?D[i]:C[i]);}
    g.restore();
  }
  function vial(g,i,x,y,k,a=1,r=0,sp=0){
    scale(g,x,y,k,a,r);i=clampI(i);
    const hulls=[
      [-10,4,-10,-8,-5,-13,-4,-21,6,-21,6,-13,12,-7,11,8,6,12,-7,12],
      [-11,-12,-3,-16,-3,-23,5,-23,5,-17,12,-11,10,5,4,13,-7,10,-12,1],
      [-8,-20,6,-20,4,-11,11,-3,12,6,5,12,-8,10,-12,3,-9,-5,-5,-11,-6,-20],
      [-12,-11,-6,-16,-6,-21,6,-21,6,-16,12,-11,12,9,8,13,-8,13,-12,8],
      [-7,-17,-1,-20,7,-15,7,-10,12,-4,11,9,4,13,-8,12,-12,6,-11,-6]];
    const glaze=grad(g,-11,-2,13,0,[[0,D[i]],[.45,C[i]],[.66,hot[i]],[1,D[i]]]);
    poly(g,hulls[i],glaze,'#f8ecfbd9',1);
    line(g,'#20121a',2.5,-5,-18,5,-18);
    line(g,hot[i],1,-7,0,-7,-6,-4,-10);
    if(i===3){line(g,'#262533aa',1.6,-12,-8,12,-8);line(g,'#262533aa',1.6,-12,8,12,8);}
    if(i===1)path(g,c=>{c.moveTo(-10,1);c.quadraticCurveTo(2,5,10,-2);c.lineTo(8,7);c.lineTo(-7,9);c.closePath();},'#217da499');
    icon(g,i,.5,2,.43,.96);
    if(sp>0){disc(g,1,-(17+9*sp),1.3,C[i]);disc(g,-4,-(18+7*sp),.9,hot[i]);}
    g.restore();
  }
  function tile(g,i,x,y,k,a=1){
    scale(g,x,y,k,a);
    g.save();if(i>0)g.filter=glassHue[i];labTexture(g,ACTIVE,-17,-17,34);g.restore();
    g.font='700 12px Georgia,serif';g.fillStyle=hot[i];g.textAlign='center';g.textBaseline='middle';
    g.fillText(N[i],0,0);g.restore();
  }
  function body(g,k,x,y,h,opt={}){
    const im=FXI['mendeleev-pose-'+k];
    if(!im?.complete||!im.naturalWidth||h<1)return false;
    const w=h*im.naturalWidth/im.naturalHeight;
    g.save();g.translate(x,y);g.scale(opt.face||1,1);
    g.rotate(opt.rotation||0);g.globalAlpha*=opt.alpha??1;
    g.drawImage(im,-w*(opt.ax??.48),-h,w,h);g.restore();return true;
  }
  function pose(g,p){
    const q=p.t||0;let k,h=120,r=0,x=0,y=0,ax=.48;
    if(p.state==='ult'&&q<58){k='table';h=124;r=-.02*(1-show(q,26,40));y=-2;ax=.49;}
    else if(p.cast==='mdgas'&&q<15){k='gas';h=115+6*show(q,2,10);x=6*(1-show(q,4,15));r=.12*(1-show(q,3,11));}
    else if(p.cast==='mdvial'&&q<17){k='vial';h=119;r=mix(-.08,.11,show(q,4,9));x=4*show(q,7,10);ax=.48;}
    else if(p.cast==='mdcat'&&q<14){k='valve';h=117;r=-.035;y=-1;}
    else if(p.cast==='mdreact'&&q<26){k='react';h=119;r=mix(-.08,.06,show(q,9,14));x=4*show(q,9,14);}
    return k ? body(g,k,x,y,h,{ax,rotation:r,alpha:k==='gas'?.55+.45*show(q,1,10):1}) : false;
  }
  function badge(g,o){
    const i=clampI(o.a),next=(i+1)%5,y=o.y-o.z-9,x=cap(o.x,38,W-48),k=o.b/480;
    tile(g,i,x-13,y,.69,.9);tile(g,next,x+16,y,.48,.50);
    line(g,'#211726aa',3,x-27,y+13,x+26,y+13);
    line(g,C[i],1.7,x-27,y+13,x-27+k*53,y+13);
    if(o.r>0)thermostat(g,x+36,y-30,.47,Math.min(1,o.r/70),1-o.r/180);
  }
  function gas(g,o){
    const a=fade(o,4,16),u=phase(o),dx=(o.b-o.a)||1,span=o.r,hasRoots=!!o.px;g.save();g.globalAlpha*=a;
    // The smoke route is not a hurtbox. Only real PvE roots draw the zone.
    if(hasRoots){
      const y0=Math.max(GT,o.y-50),y1=Math.min(GB,o.y+50);
      const gg=grad(g,o.x-span,0,o.x+span,0,[[0,'#a3ad7d24'],[.5,'#a2dd9446'],[1,'#a3ad7d24']]);
      rectangle(g,o.x-span,y0,span*2,y1-y0,gg);
    }
    if(Math.abs(o.b-o.a)>.25){
      for(let j=0;j<14;j++){
        const p=rand(j,7),x=mix(o.a,o.b,p)+(dx>0?1:-1)*19*u,y=o.y-6-(rand(j,9)*24)*(1-u);
        ellipse(g,x,y,12+21*rand(j,3)+u*13,5+7*rand(j,4),glow(g,x,y,43,[[0,'#dcbdf1'+(j%2?'93':'68')],[1,'#a688c300']]));
      }
      if(hasRoots)for(let j=0;j<7;j++){
        const x=mix(o.a,o.b,(j+.5)/7),y=o.y+14,wave=Math.sin((o.t+j*3)*.30);
        line(g,'#a1cf8b98',1.4,x-4,y,x,y-9-Math.max(0,wave)*4,x+4,y-4);
      }
    }
    if(o.t<12){
      const q=o.t/12;
      if(Math.abs(o.b-o.a)>1)body(g,'gas',o.a,o.y-o.z,113,{face:Math.sign(dx),alpha:.18*(1-q)});
      for(let j=0;j<20;j++){
        const x=mix(j%2?o.a:o.b,o.b,q*(j%2?.22:.03))+(rand(j,4)-.5)*(13+42*q);
        const yy=o.y-o.z-10-rand(j,5)*93-q*10;
        line(g,j%3?'#ac94cf9a':'#e8cee766',1.2,x,yy,x+dx*.031*q,yy-3-q*3);
      }
    }
    g.restore();
  }
  function lob(g,o){
    const i=clampI(o.r-1),y=o.y-o.z,q=phase(o),a=fade(o,2,2),d=Math.sign(o.a-o.b)||1;
    for(let j=1;j<5;j++){
      const uu=cap(q-j*.035),x=mix(o.b,o.a,uu),yy=o.y-(Math.sin(PI*uu)*120+30);
      if(i===0)line(g,C[i]+'95',1.4,x,yy,x+d*6,yy-3,x+d*9,yy+1);
      if(i===1)ellipse(g,x,yy,3+j*.24,1.2+j*.3,C[i]+'78');
      if(i===2)leaf(g,x,yy,3+j*.4,2,-j,C[i]+'ab');
      if(i===3)poly(g,[x-1,yy-3,x+3,yy-1,x+1,yy+4,x-2,yy+1],C[i]+'92');
      if(i===4)disc(g,x,yy,2+j*.85,D[i]+'91');
    }
    vial(g,i,o.x,y,1.12,a,(.6+q*6.3)*d,q);
  }
  function energy(g,x,y,u,sz,tail){
    const r=sz*(.18+.81*show(u,.03,.67));
    rectangle(g,x-r,y-r,r*2,r*2,glow(g,x,y,r,[[0,'#fff0afdb'],[.3,'#ffb93077'],[1,'#f0951600']]));
    for(let j=0;j<8;j++){
      const a=j*TAU/8+rand(j,3)*.22,dx=Math.cos(a),dy=Math.sin(a),ex=x+dx*r,ey=y+dy*r;
      line(g,j%2?hot[0]:C[0],(1+3*(1-u))*tail,x+dx*r*.22,y+dy*r*.22,x+dx*r*.46+dy*6,y+dy*r*.46-dx*6,x+dx*r*.59-dy*8,y+dy*r*.59+dx*8,ex,ey);
    }
    for(let j=0;j<5;j++){const a=j*TAU/5,s=r*(.4+.6*rand(j,4)),x1=x+Math.cos(a)*s,y1=y+Math.sin(a)*s;poly(g,[x1-2,y1+4,x1+4,y1-2,x1+1,y1-5],hot[0]);}
  }
  function water(g,x,y,u,rx,ry){
    const k=show(u,.02,.66),height=ry*(.46+.54*show(u,.03,.25))*(1-u*.62);
    for(const d of [-1,1]){
      const w=rx*k*d,foam=grad(g,x,y-height,x,y+9,[[0,'#d1fbfcb0'],[.24,'#84eaf1ad'],[1,'#255c8f12']]);
      path(g,c=>{c.moveTo(x,y+8);c.bezierCurveTo(x+w*.37,y-3,x+w*.67,y-height*.85,x+w,y-height);c.bezierCurveTo(x+w*.86,y-height*.62,x+w*.74,y+8,x+w*.42,y+10);c.closePath();},foam);
      path(g,c=>{c.moveTo(x+w*.31,y);c.bezierCurveTo(x+w*.62,y-height*.24,x+w*.76,y-height*.96,x+w,y-height);},null,'#d1faffa4',2);
      for(let i=0;i<6;i++){
        const xx=x+w*(.45+rand(i,9)*.51),yy=y-height*(.12+.9*rand(i,5))-u*16;ellipse(g,xx,yy,1.7+u,2.7,'#d2fcfbc7');
      }
    }
  }
  function roots(g,x,y,u,rx,ry,live){
    const k=show(u,0,.36);
    for(let j=0;j<9;j++){
      const d=(j-4)/4,xx=x+rx*d*k,yy=y+ry*((rand(j,6)-.3)*1.15)*k,h=10+rand(j,5)*28;
      const branch=grad(g,xx,yy-h,xx,yy,[[0,'#d0ffa9'],[.37,'#85b966'],[1,'#41662e80']]);
      line(g,'#94c9797e',1.7,x,y+2,x+(xx-x)*.42,yy-2,xx,yy);
      path(g,c=>{c.moveTo(xx-4,yy+4);c.quadraticCurveTo(xx+1,yy-h*.68,xx+7,yy-h);c.lineTo(xx+2,yy-2);c.lineTo(xx-4,yy+4);},branch);
      if(live&&u>.11)leaf(g,xx+3,yy-h*.58,h*.43,h*.22,-d-.5,'#a6df76');
    }
  }
  function steel(g,x,y,u,s,depth){
    const close=show(u,.03,.26),open=show(u,.36,.85),between=s*(.7-close*.52+open*.24),h=s*(.78+close*.13);
    const fill=grad(g,x-s,y,x+s,y,[[0,'#293747'],[.35,'#9dbece'],[.48,'#e0f1f5'],[.58,'#7991ac'],[1,'#384d66']]);
    for(const d of [-1,1]){
      const x1=x+d*between,x2=x1+d*s*.33;
      poly(g,[x2,y-h,x1,y-h*.67,x1,y-8,x-d*-between*.5,y+6,x1,y+15,x2,y+4],fill,'#e7f4f7a5',1.2);
      line(g,'#30475c',2,x2-d*4,y-h+7,x1+d*5,y-10,x1,y+9);
    }
    if(depth&&u<.53)for(let i=0;i<7;i++){
      const d=i%2===0?1:-1;
      line(g,'#f6eacebe',1.3,x+d*4,y,x+d*(.14+i*.10)*s,y+u*(9-i*3));
    }
  }
  function fumes(g,x,y,u,rx,ry,deep){
    const k=show(u,.01,.47),r=rx*(.18+.82*k);
    for(let i=0;i<12;i++){
      const t=rand(i,5),xx=x+(t-.5)*r*1.6,yy=y-(ry*(.05+.76*rand(i,2)))*k-u*12;
      const rr=(10+23*rand(i,6))*Math.min(1,r/60)*(1+u*.28);
      disc(g,xx,yy,rr,glow(g,xx,yy,rr,[[0,deep?'#261a33d4':'#4b365ab0'],[.53,'#6a4d7cb0'],[1,'#a988b800']]));
      if(i%4===0)arc(g,xx,yy,rr*.42,rr*.23,u+1.6,'#e0b4f065');
    }
  }
  function arc(g,x,y,rx,ry,start,color){
    g.beginPath();g.ellipse(x,y,rx,ry,0,start,start+1.32);g.strokeStyle=color;g.lineWidth=1.1;g.stroke();
  }
  function discharge(g,i,x,y,u,rx,ry,a=1,live=true){
    if(a<.02)return;g.save();g.globalAlpha*=a;
    if(i===0)energy(g,x,y-25,u,rx,.82);
    else if(i===1)water(g,x,y,u,rx,ry);
    else if(i===2)roots(g,x,y,u,rx,ry,live);
    else if(i===3)steel(g,x,y-14,u,Math.min(rx,86),live);
    else fumes(g,x,y,u,rx,ry,live);
    g.restore();
  }
  function impact(g,o){
    const i=clampI(o.a),u=phase(o),a=fade(o,3,12),by=o.by;
    if(i===3){
      // Captured contact coordinates are used even if the victim is knocked away.
      const hit=o.px!==undefined;
      discharge(g,i,hit?o.px:o.x,(hit?o.py-o.z:o.y-43),u,hit?56:29,0,hit?a:a*.68,hit);
      return;
    }
    if(i===0){
      if(o.t<9){g.save();g.globalAlpha*=a*(1-o.t/9);ellipse(g,o.x,o.y,100+(G.pvp?PT.w*.4:0),45,'#d8a84d36','#efbd6461',1.25);g.restore();}
      discharge(g,i,o.x,o.y,u,103,45,a);return;
    }
    if(i===1){
      g.save();g.globalAlpha*=a*.30;
      rectangle(g,o.x-200,Math.max(GT,o.y-60),400,Math.min(GB,o.y+60)-Math.max(GT,o.y-60),grad(g,o.x-200,0,o.x+200,0,[[0,'#8cf1fb39'],[.5,'#84d4edac'],[1,'#8cf1fb39']]));
      g.restore();discharge(g,i,o.x,o.y,u,199,60,a);return;
    }
    if(i===2){
      const since=(o.t%30)/30,u=Math.min(1,since+.08);
      const w=90+(o.by&&G.pvp?PT.w*.3:0);
      ellipse(g,o.x,o.y,w,w/2,'#86b25e'+(u<.33?'27':'12'),'#c4eb9768',1);
      discharge(g,i,o.x,o.y,u,w,45,a*(.6+.4*(1-u)));return;
    }
    if(i===4){
      ellipse(g,o.x,o.y,130,130/1.8,'#5e44744a');
      discharge(g,i,o.x,o.y,u,130,130/1.8,a,!!(by&&!G.pvp));
    }
  }
  function thermostat(g,x,y,k,a,t){
    scale(g,x,y,k,a);
    poly(g,[-26,4,-22,-16,21,-16,26,4,22,12,-22,12],'#302733',copper,1.7);
    rectangle(g,-18,-11,36,13,'#14121d');rectangle(g,-16,-9,cap(t)*32,9,'#ffab56');
    for(let i=0;i<5;i++)line(g,'#ffe3b1b0',.8,-15+i*7,-11,-15+i*7,-7);
    disc(g,0,5,3,'#f6bf81');g.restore();
  }
  function catalyst(g,o){
    const p=o.by,x=p?.x??o.x,y=(p?.y??o.y)-(p?.z??o.z)-74,k=phase(o),a=fade(o,2,9);
    thermostat(g,x,y,1,a,show(k,.04,.61));
    for(let i=0;i<4;i++)if((o.a&(1<<i))!==0){
      const xx=x-30+i*19,yy=y+16+11*show(k,.25,.9),labels=['Q','E','R','F'];
      rectangle(g,xx-6,yy-5,13,12,'#3a2939');line(g,'#eebf87aa',1,xx-7,yy+7,xx+7,yy+7);
      g.save();g.globalAlpha*=a;g.textAlign='center';g.font='700 9px sans-serif';g.fillStyle=o.b?'#e7b487':'#fff0c0';
      g.fillText(labels[i],xx,yy+4);g.restore();
    }
  }
  function rack(g,x,y,k,a,mask,pour=0,charge=0){
    scale(g,x,y,k,a);
    // Core samples and casing are painted; only their timing/trajectory is drawn here.
    labTexture(g,PLATE,-99,-18,198,.48+.52*charge);
    for(let i=0;i<5;i++){
      const base=-70+35*i, has=Boolean(mask&(1<<i));
      labTexture(g,DORMANT,base-13,2,26,.73);
      if(has){
        const settle=show(charge, Math.min(.33,i*.06), .68+i*.06);
        tile(g,i,base*(1-.64*pour),-17-14*(1-settle)+49*pour,.64,.26+.74*settle);
      }
    }
    if(spark.naturalWidth&&pour>.30){
      const burst=show(pour,.30,.88),w=32+40*burst,h=w*spark.naturalHeight/spark.naturalWidth;
      g.globalAlpha*=.70*burst;
      g.drawImage(spark,-w/2,32+8*burst-h/2,w,h);
    }
    g.restore();
  }
  function localF(g,p,t,x,y,d,a){
    const index=G.hk?.find(o=>o.kind==='mdbadge'&&o.by===p)?.a??p.mdI??0;
    const open=show(t,.07,.57), pour=show(t,.47,.91);
    const xx=cap(x+d*(67+20*open),70,W-70);
    rack(g,xx,y-67-.84*Math.max(0,65-Math.abs(xx-x)),.50+.13*open,a,1<<clampI(index),pour,open);
  }
  function reaction(g,o){
    const x=o.x,y=o.y,a=fade(o,3,18),rx=o.r,ry=o.py??160,u=cap((o.t-11)/15);
    const x0=Math.max(0,x-rx),x1=Math.min(W,x+rx),y0=Math.max(GT,y-ry),y1=Math.min(GB,y+ry);
    const aa=a*(o.b?.76*(1-u):.82);
    if(aa>.025&&x1>x0&&y1>y0){
      g.save();g.globalAlpha*=aa;
      const band=grad(g,x0,y0,x1,y1,[[0,'#b06ac62b'],[.5,'#824eaa28'],[1,'#c186d926']]);
      rectangle(g,x0,y0,x1-x0,y1-y0,band);
      g.strokeStyle='#e9b9d9af';g.lineWidth=1.4;g.setLineDash([8,7]);g.strokeRect(x0+1,y0+1,x1-x0-2,y1-y0-2);g.setLineDash([]);
      for(const [xx,yy,d,sy] of [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]])line(g,'#ffd9a5',2,xx,yy+sy*10,xx,yy,xx+d*12,yy);
      g.restore();
    }
    const xx=cap(x+(o.by?.face||1)*84,70,W-70);
    rack(g,xx,y-o.z-67-.84*Math.max(0,65-Math.abs(xx-x)),.61,a,o.a,o.b?1-u:0,cap(o.t/12));
    if(o.b&&u<.7)for(let i=0;i<5;i++)if(o.a&(1<<i)){
      const d=(i-2)*70*u;
      discharge(g,i,x+d,y-3,u,.30*rx,60,.52*a*(1-u),false);
    }
  }
  function hit(g,o){
    const i=clampI(o.a),u=phase(o);
    discharge(g,i,o.x,o.y-o.z,u,40,25,fade(o,2,12));
  }
  const boardLayout=()=>{
    const t=G.training,side=!!(t&&(!t.collapsed||t.ally));
    return {x:side?164:W*.5,y:t?144:G.pvp?133:122,width:side?268:390};
  };
  function board(g,x,y,scaleBy,focus,a=1,detail=true){
    scale(g,x,y,scaleBy,a);
    labTexture(g,PLATE,-252,-45,504);
    for(const [sym,j,r] of grid){
      const [x,y]=rawCell(j,r),i=N.indexOf(sym);
      const active=i>=0&&(focus&(1<<i));
      g.save();
      if(active&&i>0)g.filter=glassHue[i];
      labTexture(g,active?ACTIVE:DORMANT,x,y,14.2,active?1:.83);
      g.restore();
      // These are the periodic table's engraved element labels, not floating tiles.
      if(detail||i>=0){
        g.fillStyle=active?hot[i]:'#e1cbe5';g.font=active?'bold 8px Georgia,serif':'bold 7px Georgia,serif';
        g.textAlign='center';g.textBaseline='middle';g.fillText(sym,x+7.1,y+7.6);
      }
    }
    g.restore();
  }
  function table(g,o){
    const p=boardLayout(),idx=cap(Math.floor((o.t-30)/23),0,4),a=fade(o,9,20);
    const descent=show(o.t,0,28),y=p.y+8*(1-descent);
    board(g,p.x,y,p.width/486,o.t<27?0:1<<idx,a,false);
  }
  function cell(g,o){
    const i=clampI(o.a),q=cap(o.t/18),a=fade(o,2,12),rx=o.r+(o.tg?fw(o.tg)*.4:G.pvp?16:0),ry=36;
    if(o.t<18){
      const layout=boardLayout();
      const j=grid.find(t=>t[0]===N[i]),[ax,ay]=rawCell(j?.[1]??8,j?.[2]??3),sx=layout.x+(ax+7.1)*(layout.width/486),sy=layout.y+(ay+7.1)*(layout.width/486);
      const xx=mix(sx,o.x,q),yy=mix(sy,o.y-18,q*q);
      const c=grad(g,sx,sy,o.x,o.y,[[0,C[i]+'0e'],[.6,C[i]+'72'],[1,C[i]+'d9']]);
      g.save();g.globalAlpha*=a;line(g,c,1.4,sx,sy,xx,yy);
      g.setLineDash([5,4]);ellipse(g,o.x,o.y,rx,ry,D[i]+'29',C[i],1.6);g.setLineDash([]);
      for(const d of [-1,1]){
        line(g,hot[i],1.45,o.x+rx*d,o.y-4,o.x+rx*d,o.y+4);
        line(g,hot[i],1.45,o.x-4,o.y-ry*d,o.x+4,o.y-ry*d);
      }
      g.restore();tile(g,i,xx,yy,.63+.18*q,a);
    }else{
      const u=cap((o.t-18)/(o.life-18));
      discharge(g,i,o.x,o.y,u,Math.min(rx,82),ry,a,false);
    }
  }
  function vignette(g,w,h,x,y){
    rectangle(g,0,0,w,h,glow(g,x,y,Math.hypot(w,h)*.63,[[0,'#100b1600'],[.55,'#130b1718'],[1,'#0b0811ed']]));
    rectangle(g,0,0,w,18,'#080610');rectangle(g,0,h-18,w,18,'#080610');
  }
  function title(g,en,zh,sub,x,y,a){
    if(a<.02)return;
    g.save();g.globalAlpha*=a;g.textAlign='left';g.fillStyle='#ffe6be';g.font='bold 27px Georgia,"Microsoft YaHei",serif';
    const isCN=typeof LANG==='undefined'||!/^en/i.test(String(LANG));
    g.fillText(isCN?zh:en,x,y);g.font='700 10px ui-monospace,monospace';g.fillStyle='#e8ae87';g.fillText(sub,x+1,y+21);
    line(g,'#ddad7e',1,x,y+32,x+46,y+32);g.restore();
  }
  function tube(g,xy,c,w){
    path(g,g=>{g.moveTo(xy[0],xy[1]);g.bezierCurveTo(...xy.slice(2));},null,'#281c2d',w+6);
    path(g,g=>{g.moveTo(xy[0],xy[1]);g.bezierCurveTo(...xy.slice(2));},null,c,w);
  }
  function chamberF(g,u,p,reduced){
    const heat=show(u,.23,.55),pour=show(u,.40,.70),hit=show(u,.63,.73)*(1-show(u,.75,.99)),open=show(u,.04,.28);
    const el=typeof MD_EL==='undefined'?0:Math.max(0,MD_EL.indexOf(p?.el));
    // Both views show the current reagent during the freeze. The synchronized
    // gameplay rack then reveals the authoritative set when the action resumes.
    const mask=1<<el;
    rectangle(g,0,0,960,540,grad(g,0,0,960,540,[[0,'#211623'],[.43,'#3e253b'],[.64,'#221f38'],[1,'#1b1628']]));
    rectangle(g,0,0,960,540,glow(g,622,252,410,[[0,'#d1b38375'],[.57,'#8d5c7a50'],[1,'#6d3d7f00']]));
    dotGrid(g,49,56,823,398,'#d1bbd52a',26);
    const ox=558+35*open,oy=273+12*heat;
    rectangle(g,0,382,960,155,grad(g,0,382,0,528,[[0,'#6b4355'],[.13,'#493043'],[1,'#211526']]));
    for(let i=0;i<7;i++)line(g,'#bd896334',1.2,0,404+i*12,960,386+i*13);
    const sx=p?.face<0?813:223;
    body(g,'react',sx,433,362,{face:p?.face||1,alpha:.68+.27*open,rotation:(p?.face||1)*(.05-.13*heat)});
    tube(g,[ox,oy+19,ox+119,oy+5,ox+94,oy-96,ox+173,oy-101],'#dcae825e',4);
    tube(g,[ox-18,oy+15,ox-67,oy+20,ox-108,oy+104,ox-137,oy+101],'#ce9b70a3',5);
    const flash=hit*(reduced?.22:.61);
    rectangle(g,ox-154,oy-171,309,316,glow(g,ox,oy-20,156,[[0,'rgba(255,198,143,'+flash+')'],[1,'#ffba8300']]));
    scale(g,ox,oy,1+.18*heat,1);
    const bowl=grad(g,-90,0,91,0,[[0,'#7a485a'],[.19,'#e5b79b'],[.44,'#533c55'],[.74,'#ad8091'],[1,'#dbc19d']]);
    poly(g,[-83,17,-79,64,-59,79,67,79,82,62,85,17,57,33,-55,30],bowl,'#edd1a9b8',2);
    ellipse(g,0,17,85,18,'#1d1226','#eed1ab',3);
    ellipse(g,0,23,69,11,glow(g,0,22,74,[[0,hot[el]],[.47,D[el]],[1,'#2a1730']]));
    rack(g,0,-92,1.31,.45+.54*open,mask,pour,heat);
    for(let i=0;i<5;i++)if(mask&(1<<i)){
      const s=(i-2)*30,dx=s*hit*.7;
      discharge(g,i,dx,12,cap((u-.59)*2.4),62,29,hit*.92,false);
    }
    g.restore();vignette(g,960,540,606,284);
    title(g,'CHEMICAL REACTION','化学反应','F   /   MIX · POUR · REACT',52,98,show(u,.09,.19)*(1-show(u,.80,.97)));
  }
  function chapterU(g,u,p,reduced){
    const crank=show(u,.02,.25),deploy=show(u,.20,.55),rail=show(u,.53,.78),drop=show(u,.72,.98),focus=cap(Math.floor(rail*5),0,4),mask=(1<<(focus+1))-1;
    rectangle(g,0,0,960,540,grad(g,0,0,0,540,[[0,'#13243c'],[.49,'#242339'],[.74,'#4a2b43'],[1,'#252137']]));
    const sky=glow(g,702,128,518,[[0,'#94c4d074'],[.52,'#5a8e9e36'],[1,'#54377500']]);rectangle(g,0,0,960,540,sky);
    dotGrid(g,2,34,953,458,'#b0c8eb38',20);
    const d=p?.face<0?-1:1,heroX=d===1?207:751,leverX=heroX+57*d;
    for(let j=0;j<6;j++){
      const x=90+j*154,y=388-j*4;
      ellipse(g,x,y+38,72,17,'#d9788520');
      line(g,'#a69ac047',1,x,38,x,y+38);
      rectangle(g,x-5,48,10,y-48,grad(g,x-5,30,x+7,30,[[0,'#23243c'],[.53,'#716082'],[1,'#473955']]));
    }
    if(deploy<.79)body(g,'table',heroX,456,374,{face:d,alpha:1-show(deploy,.46,.9),rotation:-d*.08*crank});
    g.save();g.translate(leverX,388);g.scale(d,1);g.rotate(-.16+crank*.27);
    labTexture(g,LEVER,-29,-68,77,1);g.restore();
    const x=mix(604,481,deploy),y=mix(176,189,deploy)-drop*(reduced?5:16),size=mix(.72,1.38,deploy)+.13*rail;
    for(let j=0;j<2;j++){
      const xx=x+(j===0?-214:213)*size;
      line(g,'#493d59',9,xx,0,xx,y+140*size);
      line(g,'#af8890',2,xx-2,0,xx-2,y+140*size);
    }
    board(g,x,y,size,deploy>.45?mask:0,show(u,.19,.39),true);
    if(rail>0){
      for(let i=0;i<5;i++){
        const pulse=show(rail,i*.135,i*.135+.23),j=grid.find(t=>t[0]===N[i]);
        const [tx0,ty0]=rawCell(j[1],j[2]),px=x+size*(tx0+7.1),py=y+size*(ty0+7.1);
        if(pulse<=0)continue;
        const tx=190+i*147,ty=411+38*(reduced?0:drop);
        const xx=mix(px,tx,pulse*.88+drop*.12),yy=mix(py,ty,pulse*pulse*.84+drop*.16);
        const w=.78+.59*pulse+.34*drop;
        path(g,c=>{c.moveTo(px,py);c.bezierCurveTo(px+9,py+97,xx,yy-91,xx,yy);},null,C[i]+'8f',1.3+2*pulse);
        tile(g,i,xx,yy,w,.9);
        if(drop>.22)discharge(g,i,tx,454,drop,53,36,(.6-.5*drop)*pulse,false);
      }
    }
    if(drop>.6&&!reduced)rectangle(g,0,350,960,190,grad(g,0,350,0,540,[[0,'#fff8df00'],[1,'#ffe9ae55']]));
    vignette(g,960,540,482,271);
  }
  function cinema(p,cue,g){
    if(cue?.slot!=='beam'&&cue?.slot!=='ult')return;
    const u=cap(Number(cue.progress)||0),a=show(u,0,.115)*(1-show(u,.84,1));
    if(a<.002)return;g.save();
    try{g.globalAlpha*=a;g.lineCap='round';g.lineJoin='round';(cue.slot==='beam'?chamberF:chapterU)(g,u,p,!!cue.reducedMotion);}
    finally{g.restore();}
  }
  cinema.sound=(cue)=>{
    if(!AC||cue?.silent)return;
    if(cue.slot==='beam'){
      for(let i=0;i<3;i++)tone('sine',[592,740,933][i],[487,621,722][i],.14,.14,.08+i*.105,.17);
      noise(.21,.22,1580,1,'bandpass',.37,.15,408);
      tone('triangle',197,67,.26,.24,.63,.17);
    }else if(cue.slot==='ult'){
      tone('triangle',115,85,.37,.28,.04,.22);
      noise(.42,.19,380,1.3,'bandpass',.29,.13,1102);
      for(let i=0;i<5;i++)tone('triangle',[299,355,410,478,583][i],[237,281,331,351,412][i],.27,.12,.64+i*.143,.32);
      tone('sine',225,62,.31,.23,1.36,.13);
      noise(.16,.12,1450,.9,'bandpass',1.55,.14,678);
    }
  };
  const fxSounds={
    'md-staff-flick':()=>{noise(.047,.11,2315,1.22,'bandpass');tone('triangle',639,384,.052,.10);},
    'md-staff-sweep':()=>{noise(.124,.19,935,1.32,'bandpass');tone('triangle',384,116,.118,.14);},
    'md-staff-hit':()=>{tone('triangle',768,306,.070,.22);noise(.042,.17,1670,1.45,'bandpass');},
    'md-staff-heavy':()=>{tone('sine',169,57,.145,.26);tone('triangle',681,226,.080,.09);noise(.088,.30,1150,1.26,'bandpass');},
    'md-staff-guard':()=>{tone('triangle',924,592,.065,.19);noise(.05,.23,3550,1.12,'highpass');},
    'md-staff-shield':()=>{tone('sine',947,681,.084,.17);tone('triangle',655,352,.090,.075,.018);},
    'md-gas':()=>{noise(.18,.26,1350,1.4,'bandpass',0,.14,2600);tone('triangle',382,214,.09,.14,.11,.10);},
    'md-vial':()=>{tone('sine',920,634,.059,.20);noise(.10,.17,3400,2.1,'bandpass',.04,.2,1520);},
    'md-ratchet':()=>{for(let i=0;i<3;i++)tone('triangle',390+i*106,221+i*122,.07,.19,i*.048);},
    'md-reaction-pre':()=>{tone('sine',308,567,.17,.14,.02,.2);noise(.14,.10,1760,1.2,'bandpass',0,.13,2020);},
    'md-reaction':()=>{tone('sine',171,48,.25,.30);tone('triangle',603,308,.18,.16,.045,.28);noise(.17,.25,1650,1.25,'bandpass',.01,.16,390);},
    'md-el-0':()=>{noise(.13,.23,2770,1.3,'bandpass',.01,.13,1080);tone('triangle',555,247,.17,.18,.02);},
    'md-el-1':()=>{noise(.20,.21,810,.8,'lowpass',0,.14,1700);tone('sine',270,78,.14,.13,.04);},
    'md-el-2':()=>{noise(.14,.16,740,2,'bandpass',0,.11,340);tone('triangle',172,130,.20,.10,.03);},
    'md-el-3':()=>{tone('triangle',517,286,.17,.24);tone('sine',159,79,.15,.26,.01);},
    'md-el-4':()=>{noise(.25,.17,640,.75,'lowpass',0,.19,145);tone('sine',219,101,.20,.11,.08);}
  };
  return {pose,basicFrame,prewarmBasic,badge,gas,lob,impact,catalyst,reaction,hit,table,cell,localF,cinema,fxSounds,profile:Object.freeze({beam:.90,ult:1.80})};
})();
