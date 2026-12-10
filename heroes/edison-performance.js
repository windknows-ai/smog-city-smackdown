'use strict';

// Workshop tools: real cast/tick positions base these drawings; the effects
// themselves do not create damage, collision, shields, or additional launches.
const ED_ART=(()=>{
  const atlas=new Image(),props=new Image(),cable=new Image();
  atlas.decoding=props.decoding=cable.decoding='async';
  cable.src='fx/edison-dc-cable.webp';
  atlas.src='fx/edison-poses.webp';props.src='fx/edison-props.webp';
  const poses=[[3,31,249,210,.37,104],[259,5,249,262,.40,126],[515,31,249,209,.40,102],
    [3,302,249,211,.33,108],[266,276,235,264,.40,124],[570,276,139,264,.34,143]];
  const items=[[13,4,229,248,.50],[286,4,196,248,.50],[66,260,124,248,.50],[259,270,249,228,.50]];
  const K={rewind:1,shatter:2,click:3,fired:4,dud:5,success:6};
  const artLoaded=()=>!!(atlas.naturalWidth&&props.naturalWidth);
  const copper='#c28752',red='#d57b5d',cream='#ffe3a2',glass='#d7e9de';
  const sat=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
  const ease=x=>{const t=sat(x);return t*t*(3-2*t);};
  const phase=(x,a,b)=>ease((x-a)/(b-a));
  const fade=(o,a=4,b=9)=>Math.min(1,(o.t+1)/a,(o.life-o.t)/b);
  function shape(pts,fill,stroke,w=1,last=true){
    ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(last)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}
  }
  function ov(x,y,r,ry,fill,border){
    ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(border){ctx.strokeStyle=border;ctx.lineWidth=1;ctx.stroke();}
  }
  function crop(im,bounds,x,y,h,a=1,d=1,turn=0){
    if(!im.naturalWidth||h<=0||a<=0)return false;
    const [sx,sy,sw,sh,ax]=bounds,w=h*sw/sh;
    ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.scale(d,1);ctx.globalAlpha*=Math.min(1,a);ctx.imageSmoothingQuality='high';
    ctx.drawImage(im,sx,sy,sw,sh,-w*ax,-h,w,h);ctx.restore();return true;
  }
  const cel=(i,x,y,h=0,a=1,d=1,turn=0)=>crop(atlas,poses[i],x,y,h||poses[i][5],a,d,turn);
  const tool=(i,x,y,h,a=1,d=1,turn=0)=>crop(props,items[i],x,y,h,a,d,turn);
  function ovalOutline(x,y,rx,ry,color,opacity,w=1,dash=[]){
    if(rx<=0||ry<=0||opacity<=0)return;
    ctx.save();ctx.globalAlpha*=opacity;ctx.setLineDash(dash);ctx.lineWidth=w;ctx.strokeStyle=color;
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
  function dial(x,y,r,t,a=1,lit=false){
    if(a<=0)return;
    ctx.save();ctx.globalAlpha*=a;ov(x,y,r,r,'#4a352a','#be8e5f');ov(x,y,r*.77,r*.77,lit?'#eee1a8':'#af986f','#725242');
    for(let i=0;i<5;i++){const k=-Math.PI*.86+(i/4)*Math.PI*1.74, u=Math.cos(k),v=Math.sin(k);
      shape([[x+u*r*.64,y+v*r*.64],[x+u*r*.79,y+v*r*.79]],null,'#805449',.75,false);}
    const q=-1.45+t*2.85;
    shape([[x,y],[x+Math.sin(q)*r*.66,y-Math.cos(q)*r*.66]],null,lit?'#aa533c':'#684834',1.55,false);
    ov(x,y,r*.15,r*.15,'#755437');ctx.restore();
  }
  function tag(text,x,y,a=1,mode=0,w=21){
    if(a<=0)return;
    ctx.save();ctx.globalAlpha*=a;
    shape([[x-w/2,y-5],[x-w/2+4,y-9],[x+w/2-3,y-8],[x+w/2,y-5],[x+w/2-1,y+7],[x-w/2,y+8]],
      mode===2?'#f7bf7c':mode===1?'#eac697':'#dcc8a5','#816446',1);
    ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle=mode===2?'#623927':'#4c382b';ctx.font='900 10px system-ui,sans-serif';
    ctx.fillText(String(text),x,y);ctx.restore();
  }
  function spot(x,y,rx,ry,a,hot=cream){
    if(a<=0||rx<=0||ry<=0)return;
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);ctx.globalAlpha*=a;
    const fill=ctx.createRadialGradient(0,0,0,0,0,1);
    fill.addColorStop(0,hexA(hot,.62));fill.addColorStop(.40,hexA(hot,.28));fill.addColorStop(1,hexA(hot,0));
    ctx.fillStyle=fill;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function wire(x,y,ex,ey,a,amp=0,brown=false){
    if(a<=0)return;
    const vx=ex-x,vy=ey-y;
    ctx.save();ctx.globalAlpha*=a;ctx.lineCap='round';
    const pts=[[x,y],[x+vx*.24,y+vy*.24+amp],[x+vx*.63,y+vy*.63-amp*.43],[ex,ey]];
    shape(pts,null,'#49352c',3.6,false);
    shape(pts.map(([x,y])=>[x,y-1]),null,brown?'#a46643':cream,1.43,false);
    ctx.restore();
  }
  function spray(x,y,t,n,a,d=1,light=cream){
    if(t<0||t>=24||a<=0)return;
    ctx.save();ctx.globalAlpha*=a*(1-t/24);
    for(let i=0;i<n;i++){
      const x1=x+t*(.6+(i*7)%9*.21)*((i%2?1:-1)*d),y1=y-t*(.56+i%5*.43)+t*t*.091;
      if(i%4)shape([[x1-2,y1+1],[x1+2,y1-2],[x1+4,y1+3],[x1-3,y1+3]],light,'#9c6e41',.55);
      else ov(x1,y1,1.35,1.63,light);
    }ctx.restore();
  }
  function cast(p){
    const t=p.t||0,c=p.cast;
    if(p.state==='ult'&&t<68){
      const pull=phase(t,13,44),start=phase(t,0,10),back=phase(t,53,68);
      return cel(4,2+pull*5,-2*pull,116+7*start,1,1,-.13+pull*.16-back*.06);
    }
    if(p.state!=='cast')return false;
    const rewind=G.hk.some(o=>o.kind==='ed-craft'&&o.by?.idx===p.idx&&o.a===K.rewind&&o.t<15);
    if(c==='edphono'||rewind){
      const shift=mix(-4,3,phase(t,2,10)),rotation=-.035+.053*Math.sin(t*.48);
      // This cel contains a full performer and his horn. Do not cut through
      // the face, hands or horn by clipping it to a synthetic polygon.
      return cel(0,shift,0,0,1,1,rotation);
    }
    if(c==='edbulb'){
      const x=mix(-5,7,phase(t,2,11)),a=-.12+.21*phase(t,3,10);
      if(t<8)return cel(1,x,4,0,1,1,a);
      ctx.save();ctx.translate(x,3);ctx.rotate(a);
      // The tossed bulb leaves the hand after frame 8; the independent live
      // projectile supplies its body from then on.
      shape([[-84,2],[100,2],[100,-105],[35,-105],[35,-128],[-84,-128]],null,null);
      ctx.clip();const ok=cel(1,0,0);ctx.restore();return ok;
    }
    if(c==='edgrid')return cel(2,2+9*phase(t,1,8),1,0,1,1,.04*Math.sin(t*.63));
    if(c==='edproto'){
      const click=phase(t,1,6),throwPose=t<6?click:Math.pow(Math.cos((t-6)*Math.PI/3),2);
      return cel(3,4+3*throwPose,-1,0,1,1,-.06+.13*throwPose);
    }
    return false;
  }
  function badge(o){
    const p=o.by;if(!p)return;
    const x=p.x+(p.face||1)*34,y=p.y-(p.z||0)-119,ready=o.a===99;
    dial(x,y,8,Math.min(1,o.a/99),.93,ready);
    if(ready)spot(x,y,13,12,.27+.16*Math.sin(o.t*.17));
    if(o.b===1){tool(2,x+12,y+7,16,.87);spot(x+12,y-2,10,9,.56);}
  }
  function emit(a,p,x,y,opts={}){
    const {b=p.face||1,r=0,z=0,px,py,pts,tg,life=24}=opts;
    return hkFx({kind:'ed-craft',by:p,x,y,z,a,b,r,px,py,pts,tg,life,pvpRound:G.pvp?.round});
  }
  function track(o){
    const a=fade(o),f=o.b||1,x=o.x,y=o.y;
    ctx.save();ctx.globalAlpha*=a;ov(x,y+3,27,5,'#302824');ctx.restore();
    const p=o.by, inPose=p?.state==='cast'&&p.cast==='edphono'&&
      Math.hypot(p.x-x,p.y-y)<18;
    if(inPose)return; // The matching full-size deck is already in the cast cel.
    tool(0,x,y+1,53+1.5*Math.sin(o.t*.15),a,f);
    dial(x-9*f,y-22,6,1-o.t/o.life,a,o.life-o.t>24);
    // Mechanical timer, not a shield bar. The marker doesn't move with Edison.
    const x2=x+22*f;
    ov(x2,y-21,2.3,2.3,o.life-o.t<=24&&o.t%8<4?'#755039':cream,'#775031');
  }
  function lob(o){
    const d=o.a>=o.b?1:-1,t=o.t/o.life,from=o.pts?.[0],y=mix(from?.[1]??o.y,o.y,sat(t));
    const x=o.x,z=o.z||30;
    const a=fade(o,2,2), n=o.r||0;
    const rotate=(n?-.24+o.t*.145:.46-o.t*.049)*d;
    if(n&&n%3===1)tool(2,x,y-z+17,36,a,d,rotate);
    else if(n&&n%3===2)tool(3,x,y-z+19,29,a,d,rotate);
    else tool(2,x,y-z+13,n?32:44,a,n&&d<0?-1:1,rotate);
    if(!n)spot(x,y-z-8,26,24,.42*a);
    // Serial numbers sit at the exact landing site, never over another
    // fighter's head as the small glass prop crosses the sky.
  }
  function floorAim(o){
    const lv=o.by?.cls==='edison'?o.r:0,n=o.a||1;
    const a=fade(o,5,3),hot=o.b===1?glass:o.b===2?'#f9e6a6':cream;
    const ry=lv*.45,rx=lv+(G.pvp?PT.w*.4:0);
    vfxRangeOval(o.x,o.y,rx,ry,hot,a*(n===1?.82:.43));
    const w=n===1?20:15;
    tag(String(n).padStart(2,'0'),o.x,o.y+2,a*(n===1?.97:.66),o.b===2?2:o.b===1?1:0,w);
    if(n===1){
      // Ruler light shortens in time, not spatial range.
      ctx.save();ctx.globalAlpha*=a;
      wire(o.x-11,o.y+12,o.x-11+22*(1-o.t/o.life),o.y+12,a,0,true);
      ctx.restore();
    }
  }
  function envLob(o){
    if(o.r)return; // F has individual native protoaim events.
    const x=o.a,y=o.y,a=fade(o,3,3);
    vfxRangeOval(x,y,140,87.5,cream,a*.66);
    spot(x,y,34,13,.31*a);
    ctx.save();ctx.globalAlpha*=a*.61;ov(o.x,mix(o.pts?.[0]?.[1]??y,y,sat(o.t/o.life))+2,23,4,'#4b3a2a');ctx.restore();
  }
  function grid(o){
    const a=fade(o,7,13),r=o.r,ry=r/1.8,f=o.b===1,x=o.x,y=o.y;
    // The cables run along the true R occupancy edge. At rank III only the
    // separate dotted boundaries indicate the two-sided shock contact band.
    ctx.save();ctx.beginPath();ctx.rect(0,GT,W,GB-GT);ctx.clip();
    if(cable.naturalWidth){
      ctx.save();ctx.globalAlpha*=a*(f?1:.68);
      ctx.imageSmoothingQuality='high';
      const sw=cable.naturalWidth,sh=cable.naturalHeight;
      const scale=Math.min(2*r/sw,2*ry/sh),w=sw*scale,h=sh*scale;
      ctx.drawImage(cable,0,0,sw,sh,x-w/2,y-h/2,w,h);
      ctx.restore();
    }
    // A subdued dotted occupancy cue remains independent of the painted wire;
    // the two wider guides below still only indicate the rank III shock band.
    ovalOutline(x,y,r,ry,cream,a*(cable.naturalWidth?.43:.85),.88,[4,5]);
    if(o.a>=3){
      ovalOutline(x,y,r-34,(r-34)/1.8,'#bd794d',a*.58,1.1,[5,6]);
      ovalOutline(x,y,r+34,(r+34)/1.8,'#dc9167',a*.57,1.1,[5,6]);
    }
    if(f&&cable.naturalWidth){
      for(let i=0;i<8;i++){
        const k=i*Math.PI/4,xx=x+Math.cos(k)*r*.96,yy=y+Math.sin(k)*ry*.94,
          pulse=Math.pow(.5+.5*Math.cos(o.t*.19-i*.79),3);
        spot(xx,yy,12,5,a*pulse*.47,cream);
      }
    }
    ctx.restore();
  }
  function gridPost(o,side){
    const a=fade(o,7,13),r=o.r,h=r/1.8,hot=o.b===1;
    const x=o.x+side*r*.66, y=o.y+side*h*.735;
    tool(1,x,y,40,a,side);
    const pulse=hot?1-.25*Math.cos(o.t*.28):.18;
    spot(x+side*3,y-31,13,14,a*pulse,cream);
    dial(x+side*3,y-30,4.1,pulse,a,hot);
  }
  const liveGrid=p=>(G.hk||[]).find(o=>o.kind==='grid'&&o.by?.idx===p.idx&&o.b===1&&!o.dead);
  function guarded(p,pulse){
    const o=liveGrid(p),x=p.x-24*(p.face||1),y=p.y-(p.z||0)-19;
    dial(x,y,6,.72,.72+.14*pulse,true);
    if(o)spot(x,y,9,8,.43+.12*pulse);
  }
  function immune(p,pulse){
    const f=p.face||1,y=p.y-(p.z||0);
    spot(p.x-30*f,y-9,19+pulse*2,8,.62,cream);
    wire(p.x-39*f,y-8,p.x-20*f,y-12,.87,1,true);
  }
  function shatter(x,y,t,a,hot=cream,wide=1){
    spot(x,y-32,45*wide+2*t,29*wide+1.1*t,a*(1-phase(t,5,14)),hot);
    spray(x,y-29,t,12,a,1,hot);
  }
  function craft(o){
    const a=fade(o,3,8),t=o.t,x=o.x,y=o.y-(o.z||0),face=o.b<0?-1:1;
    if(o.a===K.rewind){
      const ox=o.px??x,oy=o.py??o.y;
      if(o.r>0){
        const p=o.by, inPose=p?.state==='cast'&&p.cast==='recall'&&t<15;
        if(!inPose)tool(0,x,y,48,1-phase(t,0,15),face);
        dial(x,y-23,8,1-t/o.life,a,true);
        // Endpoints only: playback is a teleport, never damage along this path.
        for(const [px,py] of [[ox,oy],[x,o.y]])spot(px,py,29,9,a*.66);
      }else tag('×',x,y-51,a,0,18);
    }else if(o.a===K.shatter){
      shatter(x,y,t,a,cream,.96);
    }else if(o.a===K.click){
      const tx=o.px??x,ty=o.py??y;
      wire(x,y,tx,ty,a*.8,1.5+(o.r%4));spot(tx,ty,15,8,a*.83);
    }else if(o.a===K.fired||o.a===K.success){
      const big=o.a===K.success;
      shatter(x,y,t,a,big?cream:red,big?1.58:1);
      tag(String(o.b).padStart(2,'0'),x,y-21-t*.55,a,big?2:0);
    }else if(o.a===K.dud){
      tag('×',x,y-19-t*.4,a,0,18);
      tool(2,x,y-3,24,a*.82,face,Math.PI*.33);
      spray(x,y-11,t,6,a*.31,1,'#978777');
    }
  }
  function cityFloor(o){
    const fadeOn=phase(o.t,0,16),late=1-phase(o.t,39,65),a=fadeOn*late,p=o.by;
    const xs=[65,231,415,601,782,918];
    for(let i=0;i<xs.length;i++){
      const x=xs[i],y=GT+17,switched=o.t>(p&&p.face<0?5-i:i)*3;
      if(switched)spot(x,y+19,62,22,a*.91);
    }
  }
  function cityLamps(o){
    const p=o.by,trail=phase(o.t,0,14)*(1-phase(o.t,54,75)),xs=[65,231,415,601,782,918];
    for(let i=0;i<xs.length;i++){
      const x=xs[i],y=GT+7,switched=o.t>(p&&p.face<0?5-i:i)*3;
      cel(5,x,y,123,trail,1);
      if(switched)spot(x+12,y-92,28,31,trail*.77);
    }
  }
  function ultWind(p,T,t){
    if(t>42)return;
    const a=phase(t,0,10),f=p.face||1,x=p.x,y=p.y-(p.z||0),pull=phase(t,15,42);
    dial(x+34*f,y-36,7.8,pull,.87*a,pull>.70);
    wire(x+28*f,y-8,x+38*f,y-18,a,2,true);
  }
  function ultRange(p){
    if(p.state!=='ult'||p.t>41)return;
    // Depth and radius from inAutoRange. No ground or altitude limit added.
    const scale=phase(p.t,3,33);
    vfxRangeOval(p.x,p.y,AUTO_TARGET_RANGE,AUTO_TARGET_RANGE/1.6,cream,scale*.28);
  }
  function lightFloor(o){
    const a=fade(o,2,6),f=o.a||1,y=o.y,to=clamp(o.x+f*520,0,W),from=clamp(o.x-f*(G.pvp?PT.w*.5:0),0,W);
    vfxRangeRect(Math.min(from,to),Math.max(from,to),y-26,y+26,cream,.39*a);
  }
  function lightRay(o){
    const f=o.a||1,a=fade(o,1,6),x=o.x,y=o.y-(o.z||0)-60,to=clamp(o.x+f*520,0,W);
    const step=x+f*24,d=Math.min(10,Math.abs(to-step)*.09),grad=ctx.createLinearGradient(x,y,Math.abs(to-x)>1?to:x+1,y);
    grad.addColorStop(0,'#fff6c9cf');grad.addColorStop(.46,'#ffdb7f9e');grad.addColorStop(1,'#ffe8b800');
    ctx.save();ctx.globalAlpha*=a;
    shape([[x,y-4],[step,y-5],[to,y-d],[to,y+d],[step,y+4],[x,y+3]],grad,null);
    spot(x+f*11,y,21,14,a,'#ffda9a');
    shape([[x,y],[to,y]],null,'#fbdb8d53',.78,false);ctx.restore();
  }
  function fLocal(p,cue){
    const t=cue.progress,f=p.face||1,y=p.y-(p.z||0),seat=phase(t,.09,.36),ready=phase(t,.49,.86);
    const x=p.x+43*f;
    // The arena remains the same camera. Hold expresses calibration only:
    // no range claim before the live Heavy sample at native cast frame six.
    dial(x,y-41,8.6,.17+ready*.6,seat,ready>.53);
    wire(x-4*f,y-18,x+23*f,y-12,.84*ready,5,true);
    if(t>.20)tag('01',x+13*f,y-22,seat,1);
    if(t>.74&&!cue.reducedMotion)spray(x+2,y-40,(t-.74)*55,7,ready,f);
  }
  function cinema(p,cue){
    const t=cue.progress,flip=phase(t,.22,.53),street=phase(t,.48,.85);
    ctx.fillStyle='#1c242b';ctx.fillRect(0,0,W,H);
    const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#223241');sky.addColorStop(1,'#62442f');
    ctx.fillStyle=sky;ctx.fillRect(0,0,W,378);
    for(let i=0;i<13;i++){
      const x=i*79-24,roof=155+(i*19)%76;
      shape([[x,roof],[x+51,roof-10],[x+68,roof],[x+68,399],[x,399]],i%2?'#293139':'#313839','#293038',2);
      for(let k=0;k<4;k++)for(let j=0;j<3;j++){
        const on=street*14>i+j*.63,kx=x+7+j*16,ky=roof+30+25*k;
        ctx.fillStyle=on?(k%2?'#c58958':'#e0b076'):'#39404a';ctx.fillRect(kx,ky,8,12);
      }
    }
    shape([[0,396],[960,396],[960,540],[0,540]],'#342c25','#7b624b',1);
    for(const x of [55,257,434,600,760,900])shape([[x,398],[480+(x-480)*1.65,540]],null,'#735744',1.15,false);
    for(let i=0;i<4;i++){
      const x=105+i*235,y=463-i%2*61,on=street>(i*.17);
      cel(5,x,y,239-i%2*37,.91,1);
      if(on){
        spot(x+18,y-164+i%2*34,70,63,.86*street,cream);
        spot(x+2,y-5,62,17,.55*street,cream);
      }
    }
    tool(1,344,478,165,.88,1);
    cel(4,474,476,259+flip*12,.99,1,-.125+flip*.22);
    dial(558,329,27,.13+flip*.74,.99,flip>.46);
    if(flip>.45&&!cue.reducedMotion)spray(569,315,17*(flip-.45),12,street,1);
  }
  cinema.sound=cue=>{
    if(!AC||AC.state!=='running')return;
    if(cue.slot==='beam'){
      noise(.083,.19,1730,1.53,'bandpass',.07,.09,811);
      tone('triangle',229,191,.15,.18,.26,.20);
      tone('sine',376,439,.17,.11,.54,.17);
    }else{
      noise(.29,.16,422,1.05,'bandpass',.12,.12,191);
      tone('triangle',169,91,.18,.16,.34,.21);
      for(let i=0;i<4;i++)tone('sine',245+i*219,245+i*219,.27,.115,.49+i*.125,.29,.035);
      arp([392,494,659],.102,.23,.124,'triangle',.73,.41);
    }
  };
  return {K,artLoaded,cast,badge,track,lob,floorAim,envLob,grid,gridPost,liveGrid,guarded,immune,
    emit,craft,cityFloor,cityLamps,ultWind,ultRange,lightFloor,lightRay,cinema,fLocal};
})();
Object.assign(HERO_SFX,{
  'ed-record':()=>{noise(.095,.14,1790,1.14,'bandpass',0,.13,690);tone('triangle',284,344,.16,.12,.02,.19);},
  'ed-rewind':()=>{tone('triangle',625,252,.21,.19,0,.19);noise(.13,.11,570,1.3,'bandpass',.04,.16,1750);},
  'ed-throw':()=>tone('sine',283,532,.13,.15,0,.13),
  'ed-glass':()=>{noise(.15,.24,2850,1.7,'bandpass',0,.19,5700);tone('triangle',957,385,.12,.13,.015,.16);},
  'ed-grid':()=>{noise(.091,.19,591,1.09,'bandpass',0,.08,311);tone('sine',158,193,.28,.17,.025,.22);},
  'ed-relay':()=>{tone('triangle',291,419,.088,.095,0,.10);noise(.04,.075,1490,1.3,'bandpass',0,.095,968);},
  'ed-near':()=>{tone('triangle',517,337,.12,.13,0,.10);noise(.049,.15,932,1.6,'bandpass',0,.095,1470);},
  'ed-far':()=>{tone('triangle',342,527,.13,.14,0,.17);noise(.054,.14,1251,1.7,'bandpass',0,.1,2090);},
  'ed-fire':()=>{noise(.127,.19,1780,1.33,'bandpass',0,.13,513);tone('triangle',212,79,.12,.15,0,.16);},
  'ed-dud':()=>{noise(.075,.097,395,1.16,'bandpass',.012,.11,198);tone('triangle',251,111,.11,.1,0,.13);},
  'ed-worked':()=>{arp([523,784,988],.065,.15,.131,'triangle',.06,.32);noise(.2,.18,1850,.89,'bandpass',0,.08,527);},
  'ed-city':()=>{noise(.27,.19,475,.8,'bandpass',0,.2,289);arp([220,330,440,659],.056,.13,.123,'sine',.06,.23);},
  'ed-light':()=>{tone('sine',1352,583,.142,.11,0,.10);tone('triangle',997,622,.09,.079,.021,.13);}
});
document.addEventListener('DOMContentLoaded',()=>{
  for(const [id] of CLASSES.edison.sk)if(!CST.includes(id))CST.push(id);
  hkKind('ed-lob',ED_ART.envLob);
  hkKind('ed-craft',ED_ART.craft,true);
  hkKind('ed-street',ED_ART.cityFloor);
  hkKind('ed-light',ED_ART.lightFloor);
  HKD['ed-light'].foreground=ED_ART.lightRay;
},{once:true});
HERO_ACT_POSE.edison=ED_ART.cast;
CINE_PROFILE.edison={beam:.83,ult:1.72};
CINE_ART.edison=ED_ART.cinema;
CINE_F_LOCAL.edison=ED_ART.fLocal;


for(const [en,zh] of [
  [ED_PROTO_DESC,'编号标记预告每枚原型的落点。第一枚发射时按住重击键，可从前方 200 改为前方 120，剩余原型仍会散射。'],
  [ED_PROTO_I,'共 6 次测试。首枚先预警，再在前方 200（按住重击键则为 120）处引爆，造成 9 点伤害。'],
  [ED_ULT_DESC,'点亮城市并击中范围内的敌人。接下来 8 秒普攻向前射出一条光带，怪物还会失明。']
]){
  I18N.s[en]=zh;I18N_LC.set(en.toLowerCase(),zh);
}
