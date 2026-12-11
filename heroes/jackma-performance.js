'use strict';

const JM_ART=(()=>{
  const sheet=new Image(),goods=new Image();
  sheet.decoding=goods.decoding='async';sheet.src='fx/jackma-poses.webp';goods.src='fx/jackma-props.webp';
  const CELL=[[3,21,249,230,.39,115],[259,45,249,182,.27,112],[537,4,205,263,.47,116],
    [3,280,249,255,.29,106],[259,293,249,230,.50,130],[515,288,249,239,.50,60]];
  const PROP=[[3,26,249,203,.50],[259,27,249,201,.50],[24,260,207,247,.50],[270,260,228,247,.50]];
  const K={parcelLand:1,sign:2,load:3,refuse:4,checkout:5,deposit:6,refund:7,dispatch:8,delivered:9,reward:10,sale:11};
  const cream='#edcf98',rust='#db8352',teal='#8cbbba',wood='#a66e4b';
  const sat=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>{const u=sat(t);return u*u*(3-2*u);},ramp=(x,a,b)=>ease((x-a)/(b-a));
  const fade=(o,e=4,n=8)=>Math.min(1,Math.max(0,(o.t+1)/e),Math.max(0,(o.life-o.t)/n));
  const snapFace=p=>p?.face<0?-1:1;
  function crop(im,pos,x,y,h,a=1,f=1,turn=0){
    if(!im.naturalWidth||a<=0||h<=0)return false;
    const [sx,sy,sw,sh,ref]=pos,w=h*sw/sh;
    ctx.save();ctx.imageSmoothingQuality='high';ctx.globalAlpha*=a;ctx.translate(x,y);ctx.scale(f,1);ctx.rotate(turn);
    ctx.drawImage(im,sx,sy,sw,sh,-ref*w,-h,w,h);ctx.restore();return true;
  }
  const body=(i,x,y,h,a=1,f=1,turn=0)=>crop(sheet,CELL[i],x,y,h||CELL[i][5],a,f,turn);
  const prop=(i,x,y,h,a=1,f=1,turn=0)=>crop(goods,PROP[i],x,y,h,a,f,turn);
  function poly(points,fill,border,w=1,close=true){
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(close)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(border){ctx.strokeStyle=border;ctx.lineWidth=w;ctx.stroke();}
  }
  function disk(x,y,r,ry,fill,border){
    ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(border){ctx.strokeStyle=border;ctx.lineWidth=1;ctx.stroke();}
  }
  function mark(label,x,y,a=1,w=22,seal=false){
    if(a<=0)return;
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    poly([[-w/2,-7],[w/2-4,-7],[w/2,-4],[w/2,7],[-w/2+3,7],[-w/2,4]],
      seal?'#dca169':'#f3d8a8','#694635',1);
    ctx.font='900 9px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=seal?'#602e28':'#564235';ctx.fillText(String(label),0,0);ctx.restore();
  }
  function strip(x,y,len,th,angle,a=1,fold=0){
    if(len<=1||a<=0)return;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=a;
    const G=ctx.createLinearGradient(0,-th*.5,0,th*.5);
    G.addColorStop(0,'#f1ddad');G.addColorStop(.55,'#d9b982');G.addColorStop(1,'#a67c52');
    const k=Math.sin(fold)*2,l=Math.cos(fold*.7)*th*.32;
    poly([[0,-th*.51],[len*.52,-th*.52+k],[len-2,-th*.47+l],[len,th*.43+l],[len*.48,th*.47+k],[0,th*.50]],
      G,'#866142',.75);
    for(let i=4;i<len-3;i+=6)poly([[i,-th*.22],[i,th*.19]],null,'#967551',.75,false);
    ctx.restore();
  }
  function light(x,y,rx,ry,a,tint=cream){
    if(a<=0)return;
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);ctx.globalAlpha*=a;
    const c=ctx.createRadialGradient(0,0,0,0,0,1);c.addColorStop(0,hexA(tint,.53));c.addColorStop(.43,hexA(tint,.28));c.addColorStop(1,hexA(tint,0));
    ctx.fillStyle=c;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function chips(x,y,t,n,a,col=cream,d=1){
    if(t<0||t>24||a<=0)return;
    ctx.save();ctx.globalAlpha*=a*(1-t/24);
    for(let j=0;j<n;j++){
      const dx=t*((j*5)%7-3)*.37*d,dy=t*(-.55-(j*13)%6*.25)+t*t*.086;
      poly([[x+dx-1,y+dy],[x+dx+3,y+dy-3],[x+dx+4,y+dy+3],[x+dx-1,y+dy+2]],col,'#9a6847',.5);
    }ctx.restore();
  }
  function emit(a,p,x,y,o={}){
    const {b=snapFace(p),r=0,z=0,px,py,tg,pts,life=23}=o;
    return hkFx({kind:'jm-exchange',by:p,x,y,z,a,b,r,px,py,tg,pts,life,pvpRound:G.pvp?.round});
  }
  function cast(p){
    const t=p.t||0,c=p.cast;
    if(p.state==='ult'&&t<74){
      const take=ramp(t,4,19),ring=ramp(t,29,44),easeOut=ramp(t,63,74);
      const result=body(4,2*ring,-3*ring+2*easeOut,117+3*take,1,1,-.08+.17*ring-.10*easeOut);
      if(t>32&&t<53){strip(27,-82,26+4*ring,7,-.49,.52,ramp(t,32,53)*8);}
      return result;
    }
    if(p.state!=='cast')return false;
    const sign=G.hk.some(o=>o.kind==='jm-exchange'&&o.by?.idx===p.idx&&o.a===K.sign&&o.t<13);
    if(c==='jmparcel'||sign){
      const trim=ramp(t,2,7),x=-4+9*trim,a=mix(-.14,.07,trim);
      if(c==='jmparcel'&&t<6)return body(0,x,-1,0,1,1,a);
      // Hand and stance remain in sequence; the box is the independent live
      // projectile once it has left the fingers (or been signed).
      ctx.save();ctx.translate(x,0);ctx.rotate(a);
      poly([[-90,2],[100,2],[100,-68],[44,-68],[33,-91],[32,-125],[-90,-125]],null,null);
      ctx.clip();const ok=body(0,0,0);ctx.restore();return ok;
    }
    if(c==='jmcart'){
      const lean=ramp(t,0,7),x=5*lean;
      if(t<6)return body(1,x,1,0,1,1,-.09+.16*lean);
      ctx.save();ctx.translate(x,1);ctx.rotate(.067);
      poly([[-99,2],[31,2],[31,-35],[56,-61],[34,-77],[30,-127],[-93,-128]],null,null);
      ctx.clip();const ok=body(1,0,0);ctx.restore();return ok;
    }
    if(c==='jmescrow'){
      const clamp=ramp(t,1,6);
      return body(2,3*clamp,2,0,1,1,-.07+.115*clamp);
    }
    if(c==='jmsesame'){
      const crank=ramp(t,1,10);
      return body(3,1+5*crank,1-2*crank,0,1,1,-.067+.139*crank);
    }
    return false;
  }
  function tally(o){
    const p=o.by;if(!p||p.hp<=0)return;
    const f=snapFace(p),x=p.x-34*f,y=p.y-(p.z||0)-115;
    const hold=clamp(o.a,0,10), n=Math.min(12,10+hold*1.2);
    strip(x-n*.5,y,n,9,-.06*f,.83);
    for(let j=0;j<hold;j++){
      const xx=x-7+1.56*j;disk(xx,y,1.1,1.22,j<8?'#bc6639':'#8b412b');
    }
  }
  function basicTell(p){
    if(p.state!=='atk'||!p.atk||p.t<p.atk.a0||p.t>p.atk.a1+3)return;
    const f=snapFace(p),x=p.x+f*(p.atk.id==='H'?45:32),y=p.y-(p.z||0)-64;
    // Short wooden abacus bead clicks, not a standalone hit or extra collision.
    for(let i=0;i<4;i++){
      const t=p.t-p.atk.a0,xx=x+f*(6*i+1.6*t),yy=y+3*Math.sin(i*.9+t*.36);
      if(t<8)disk(xx,yy,2.15-i*.21,2.8-i*.22,i%2?'#bc794a':cream,'#986243');
    }
  }
  function parcelGround(o){
    const a=fade(o,3,16),ready=o.r>0;
    ctx.save();ctx.globalAlpha*=a*(ready?.69:.30);
    disk(o.x,o.y+2,26,5,'#282427');ctx.restore();
    if(o.t<24){
      // Q uses a fixed landing AoE. A recall can choose the current parcel,
      // but the ring always belongs to the optional future landing.
      const r=70+(G.pvp?PT.w*.4:0);
      vfxRangeOval(o.a,o.y,r,31.5,rust,.57*a);
      light(o.a,o.y,25,10,a*.60);
    }else if(ready){
      const f=o.a>=o.b?1:-1;
      strip(o.x-18,o.y+5,36*sat(o.r/174),6,.03*f,.82*a,o.t*.014);
    }
  }
  function parcel(o){
    const airborne=o.t<24,ready=o.r>0,f=o.a>=o.b?1:-1,a=fade(o,4,16)*(ready||airborne?1:.33);
    const y=o.y-(o.z||0),turn=airborne?f*(.14+o.t*.10):.03;
    prop(0,o.x,y,airborne?42:36,a,f,turn);
    if(airborne&&o.t>4)strip(o.x-12,y-25,17,5,-.133*f,a*.73,o.t*.48);
    if(ready&&!airborne)mark('✓',o.x,y-18,a*.85,16,true);
  }
  function cartFoot(o){
    const a=fade(o,3,4),x=o.x,y=o.y;
    // Native captures use |dx|<40 and |dy|<40; no widened vehicle image.
    vfxRangeRect(x-40,x+40,y-40,y+40,'#d6b082',a*.47);
    ctx.save();ctx.globalAlpha*=a;disk(x,y+3,39,8,'#2a2221');ctx.restore();
    const f=o.a||1,side=f>0?W-30:30;
    if(o.t<15&&Math.abs(x-side)>35){
      const end=x+Math.sign(side-x)*Math.min(85,Math.abs(side-x));
      strip(Math.min(x,end),y+11,Math.abs(end-x),6,0,a*.66,0);
    }
  }
  function trolley(o,front=false){
    const a=fade(o,3,3),x=o.x,y=o.y,f=o.a||1,sheetSpec=CELL[5],w=80,h=w*sheetSpec[3]/sheetSpec[2];
    if(front){
      // The front rail sits in front of loaded knees, not the passenger's
      // body/heads/HUD. Unoccupied cart only needs the chassis pass.
      if(!(o.tgs?.length||o.load?.length))return;
      ctx.save();ctx.beginPath();ctx.rect(x-w*.5,y-37,w,15);ctx.clip();
      body(5,x,y,h,a,f);ctx.restore();return;
    }
    body(5,x,y,h,a,f);
    const phase=o.t*.8;
    ctx.save();ctx.globalAlpha*=a*.79;
    for(const xx of [x-27,x+26]){
      disk(xx,y-3,4.5,4.5,'#352a2a','#9a8173');
      poly([[xx+3*Math.sin(phase),y-3+3*Math.cos(phase)],[xx-3*Math.sin(phase),y-3-3*Math.cos(phase)]],null,'#c8a383',.8,false);
    }ctx.restore();
  }
  const activeEscrow=p=>(G.hk||[]).find(o=>o.kind==='escrow'&&o.by?.idx===p.idx&&!o.dead);
  function escrow(o){
    const p=o.by;if(!(p?.hp>0))return;
    const f=snapFace(p),x=p.x+27*f,y=p.y-(p.z||0),a=fade(o,4,9);
    if(p.state!=='cast'||p.cast!=='jmescrow')prop(1,x,y-27,38,a*.93,f,-.08*f);
    const unpaid=Math.min(999,Math.max(0,(o.r||0)/100));
    strip(x-10,y-31,10+Math.min(28,unpaid*.46),8,-.19*f,a,.4+o.t*.024);
    if(unpaid>.02)mark(String(Math.round(unpaid*10)/10),x,y-22,a,28);
  }
  function immunity(p,pulse){
    if(p.state!=='ult'&&!activeEscrow(p)&&!G.hk.some(o=>o.by?.idx===p.idx&&o.kind==='jm-exchange'&&o.a===K.sign))return false;
    const f=snapFace(p),x=p.x-27*f,y=p.y-(p.z||0)-9;
    strip(x-6,y,17,7,-.25*f,.72+.24*pulse);
    return true;
  }
  function caveGround(o){
    const a=fade(o,5,8),y=o.y,x=o.x;
    // Recruitment only tests horizontal separation. To make the independent
    // impact readable, always distinguish these true full-depth outer edges
    // from the narrow end-of-cast rectangle.
    const l=Math.max(0,x-o.r),r=Math.min(W,x+o.r);
    ctx.save();ctx.beginPath();ctx.rect(0,GT,W,GB-GT);ctx.clip();
    vfxRangeRect(l,r,GT,GB,'#c58d5c',a*.48);
    for(const z of [GT+30,GT+72,GB-16]){
      const off=(o.t*3)%28;
      for(const s of [-1,1]){
        const s0=Math.max(3,Math.abs((s<0?l:r)-x)-17);
        for(let j=17+off;j<s0;j+=31){
          const xx=x+s*j,yy=z+(s<0?4:-4);
          poly([[xx,yy-3],[xx-s*7,yy],[xx,yy+3]],null,'#b88a593f',1,false);
        }
      }
    }
    const impact=ramp(o.t,33,58);
    if(impact>0){
      vfxRangeRect(x-90,x+90,y-60,y+60,rust,a*impact*.88);
      strip(x-84,y+24,168,8,0,impact*a*.48,o.t*.06);
    }
    ctx.restore();
  }
  function gateBase(o){
    const a=fade(o,6,7),x=o.x,y=o.y,open=ramp(o.t,0,15);
    prop(2,x,y-2,97+7*open,a,1);
  }
  function gate(o){
    const a=fade(o,6,7),x=o.x,y=o.y,open=ramp(o.t,0,15),close=ramp(o.t,53,59);
    // The actual threshold/ramp is foreground, with structurally identical
    // texture. Upper frame stays behind compatible actor silhouettes so
    // sucked-in monsters and their native health bars remain visible.
    ctx.save();ctx.beginPath();ctx.rect(x-44,y-37,88,39);ctx.clip();
    prop(2,x,y-2,97+7*open,a,1);ctx.restore();
    // Front shutters slide only in the final six native frames.
    ctx.save();ctx.globalAlpha*=a;
    const l=x-21-close*(-15),r=x+21-close*15;
    for(const [xx,sgn] of [[l,-1],[r,1]]){
      poly([[xx, y-9],[xx+7*sgn,y-13],[xx+8*sgn,y-37],[xx,y-34]], '#6b4c39','#a97d53',.82);
      for(let k=0;k<2;k++)poly([[xx,y-k*9-21],[xx+7*sgn,y-k*9-23]],null,'#b18259',.75,false);
    }ctx.restore();
    for(const q of o.tgs||[]){
      if(!q?.hp)continue;
      const y0=q.y-(q.z||0)-7;
      strip(q.x-10,y0,20,6,(q.x>x?.12:-.12),a*.84,o.t*.23);
    }
  }
  function lotPosition(o){
    const e=o.tg;
    return e&&live(e)?{x:e.x,y:e.y,z:e.z||0,h:Math.min(115,fh(e))}:{x:o.x,y:o.y,z:0,h:72};
  }
  function bigBoxFloor(o){
    const a=fade(o,4,4),q=lotPosition(o),x=q.x,y=q.y;
    ctx.save();ctx.globalAlpha*=a;
    disk(x,y+2,29,6,'rgba(40,28,27,.51)');
    ctx.restore();
    // Original shipping address is the real reward origin, not the moving
    // impact. Mark the former lightly, and only if it differs perceptibly.
    if(Math.hypot(q.x-o.x,q.y-o.y)>14){
      strip(o.x-12,o.y+2,24,6,.02,a*.48);
      mark('◇',o.x,o.y+6,a*.54,15);
    }
  }
  function bigBox(o){
    const a=fade(o,4,4),z=lotPosition(o),p=sat(o.t/o.life);
    const x=z.x,y=z.y-z.z-z.h*.25-(1-p*p)*185,turn=(.16-.20*p)*(o.b%2?1:-1);
    prop(3,x,y,61,a,1,turn);
    if(p>.42)light(x,y-12,24,14,a*.38);
  }
  function stage(o){
    const a=fade(o,3,8),x=o.x,y=o.y-(o.z||0),t=o.t,f=o.b<0?-1:1;
    if(o.a===K.parcelLand){
      chips(x,y-14,t,9,a,cream,f);strip(x-19,y+3,38,8,-.04,a,t*.2);
    }else if(o.a===K.sign){
      strip(x-22,y-14,43,9,-.15*f,a,o.t*.24);
      mark(o.r?'✓':'×',x+15*f,y-27,a,18,o.r>0);
      if(o.r&&Number.isFinite(o.px)&&Math.hypot(o.px-x,(o.py??o.y)-o.y)>6){
        light(o.px,o.py,28,10,a*.65);chips(o.px,o.py-13,t,8,a,cream,f);
      }
    }else if(o.a===K.load){
      chips(x,y-9,t,6,a,cream,f);mark('+1',x,y-18-t*.34,a,18,true);
    }else if(o.a===K.refuse){
      strip(x-14,y-25,28,8,.23*f,a,t*.28);mark('×',x,y-21,a,16);
    }else if(o.a===K.checkout){
      const s=o.r>0?1.2:.7;
      const cfg=CELL[5],h=80*cfg[3]/cfg[2];
      body(5,x,y+2,h,a*.79,f,.15*f*ramp(t,0,11));
      chips(x-18*f,y-6,t,11,a*s,rust,-f);
      if(o.r>0)mark('×'+Math.round(o.r),x,y-16-t*.38,a,24,true);
    }else if(o.a===K.deposit||o.a===K.refund){
      const incoming=o.a===K.deposit,h=(o.r||0)/100;
      prop(1,x+23*f,y-25,37,a,f,.055*f);
      if(h>.001)mark(incoming?String(Math.round(h*10)/10):'+'+String(Math.round(h*10)/10),x+25*f,y-21,a,28,!incoming);
      else if(!incoming)mark('0',x+25*f,y-21,a,17);
      if(incoming||h>0)strip(x+8*f,y-11,32,8,-.25*f,a,t*.27);
    }else if(o.a===K.dispatch){
      chips(x,y-14,t,13,a,rust,f);
      strip(x-29,y-5,58,9,-.09*f,a,t*.22);
      if(o.r>0)mark('!',x,y-22,a,18,true);
    }else if(o.a===K.delivered){
      prop(3,x,y-9,52,a*(1-ramp(t,6,20)),1,.13*Math.sin(t*.28));
      chips(x,y-18,t,11,a,cream,1);
    }else if(o.a===K.reward){
      const tag=o.r===0?'CR':o.r===1?'+':'E';
      mark(tag,x,y-12-t*.6,a,20,o.r!==1);
    }else if(o.a===K.sale){
      const q=o.by,xx=q?.x??x,yy=q?q.y-(q.z||0):y;
      strip(xx-26,yy-31,50,8,-.11,a,t*.23);
      mark('11/11',xx,yy-42,a,33,true);
    }
  }
  function windup(p,T,t){
    const y=p.y-(p.z||0),f=snapFace(p),a=ramp(t,0,10)*(1-ramp(t,39,60));
    if(t<44){
      strip(p.x-19*f,y-13,32+ramp(t,14,40)*21,8,-.19*f,a,t*.18);
      light(p.x+31*f,y-31,23,12,a*.68);
    }
  }
  function ultBounds(p){
    if(p.state==='ult'&&p.t<42)vfxRangeOval(p.x,p.y,AUTO_TARGET_RANGE,AUTO_TARGET_RANGE/1.6,cream,ramp(p.t,1,38)*.26);
  }
  function fLocal(p,cue){
    const t=cue.progress,f=snapFace(p),y=p.y-(p.z||0),unlatch=ramp(t,.08,.39),release=ramp(t,.40,.82);
    // A short, hands-on warehouse latch, with no background or camera change.
    const xx=p.x+43*f;
    light(xx+7*f,y-52,24,20,.68*unlatch);
    strip(xx-15,y-8,18+39*release,8,-.16*f,.95*release,t*7);
    mark('01',xx+8*f,y-43,.84*unlatch,21,true);
    if(t>.65&&!cue.reducedMotion)chips(xx,y-37,(t-.65)*45,8,release,rust,f);
  }
  function cinema(p,cue){
    const t=cue.progress,raise=ramp(t,0,.27),bell=ramp(t,.31,.56),launch=ramp(t,.64,.94);
    const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#1e2632');bg.addColorStop(.55,'#49323b');bg.addColorStop(1,'#3b2a28');
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    const shine=ctx.createRadialGradient(455,202,9,455,202,430);
    shine.addColorStop(0,'#d8a55e65');shine.addColorStop(.65,'#945a4029');shine.addColorStop(1,'#472a2700');ctx.fillStyle=shine;ctx.fillRect(0,0,W,H);
    for(const x of [75,220,375,550,705,853]){
      poly([[x,0],[x+13,0],[x+35,385],[x+13,390]],'#362d35','#5e4340',1);
      const lift=28+12*Math.sin(x*.1);
      const y=50+lift*ramp(t,0,.3);
      strip(x-37,y,97,15,-.11,.61,t*.11);
    }
    poly([[0,409],[960,409],[960,540],[0,540]],'#342b28','#775953',1.3);
    for(const x of [30,168,349,613,789,937])poly([[x,411],[480+(x-480)*1.8,540]],null,'#69473c',1,false);
    prop(2,141,449,271,.72,1);
    prop(2,810,445,256,.78,-1);
    body(4,458,479,247+14*bell,.99,1,-.11+.18*bell);
    for(let i=0;i<3;i++){
      const x=344+i*146,y=mix(492,419-i%2*29,launch),aa=ramp(t,.19+i*.1,.63+i*.08);
      prop(3,x,y,98+8*i,aa,1,(-.17+.09*i)*(1-launch));
      mark(String(i+1).padStart(2,'0'),x,y+3,aa,27,true);
    }
    if(!cue.reducedMotion)chips(485,289,(t-.58)*51,17,launch,cream,1);
  }
  cinema.sound=cue=>{
    if(!AC||AC.state!=='running')return;
    if(cue.slot==='beam'){
      noise(.083,.22,791,1.1,'bandpass',.05,.10,350);
      tone('triangle',312,196,.17,.14,.27,.12);
      noise(.19,.17,1303,1.6,'bandpass',.43,.08,400);
      tone('sine',167,87,.17,.15,.53,.12);
    }else{
      noise(.32,.16,462,1.2,'bandpass',.04,.19,177);
      tone('sine',830,748,.39,.16,.28,.34);tone('triangle',1211,1127,.31,.15,.30,.29);
      tone('sine',679,668,.51,.125,.51,.41);
      arp([262,349,523,698],.106,.26,.112,'triangle',.69,.34);
    }
  };
  return {K,emit,cast,tally,basicTell,parcelGround,parcel,cartFoot,trolley,activeEscrow,escrow,immunity,
    caveGround,gateBase,gate,bigBoxFloor,bigBox,stage,windup,ultBounds,fLocal,cinema,loaded:()=>sheet.naturalWidth>0&&goods.naturalWidth>0};
})();
Object.assign(HERO_SFX,{
  'jm-lift':()=>{noise(.15,.17,1556,1.15,'bandpass',0,.13,294);tone('triangle',435,273,.11,.10,.02,.18);},
  'jm-land':()=>{noise(.145,.21,742,.85,'bandpass',0,.10,252);tone('triangle',239,126,.13,.15,.036,.12);},
  'jm-sign':()=>{noise(.104,.19,2430,1.3,'bandpass',0,.1,1180);tone('sine',490,686,.15,.125,.036,.21);},
  'jm-cart':()=>{noise(.24,.16,925,1.23,'bandpass',0,.09,2005);tone('triangle',194,121,.18,.13,.01,.11);},
  'jm-load':()=>{tone('triangle',181,296,.106,.13,0,.12);noise(.066,.098,655,1.2,'bandpass',0,.11,390);},
  'jm-escrow':()=>{noise(.10,.15,1330,1.8,'bandpass',0,.10,715);tone('triangle',630,421,.12,.12,0,.15);},
  'jm-deposit':()=>{noise(.069,.17,1340,1.25,'bandpass',0,.1,825);tone('triangle',510,363,.10,.11,.016,.17);},
  'jm-refund':()=>arp([440,550,659],.04,.145,.128,'triangle',0,.33),
  'jm-open':()=>{noise(.23,.20,499,1.2,'bandpass',0,.13,970);tone('sine',102,185,.19,.15,.013,.13);},
  'jm-dispatch':()=>{noise(.17,.21,626,.77,'bandpass',0,.13,240);tone('triangle',178,75,.21,.2,0,.14);},
  'jm-auction':()=>{tone('sine',827,748,.36,.14,0,.43);arp([262,349,523],.065,.14,.11,'triangle',.1,.27);},
  'jm-reward':()=>{tone('triangle',570,701,.14,.135,0,.18);noise(.054,.094,2241,1.3,'bandpass',0,.12,1024);}
});
document.addEventListener('DOMContentLoaded',()=>{
  for(const [id] of CLASSES.jackma.sk)if(!CST.includes(id))CST.push(id);
  hkKind('jm-tally',JM_ART.tally,true);
  hkKind('jm-exchange',JM_ART.stage,true);
},{once:true});
HERO_ACT_POSE.jackma=JM_ART.cast;
CINE_PROFILE.jackma={beam:.85,ult:1.76};
CINE_ART.jackma=JM_ART.cinema;
CINE_F_LOCAL.jackma=JM_ART.fLocal;


for(const [en,zh] of [
 [JM_CART_PVP,'\u8d2d\u7269\u8f66\u5c06\u5bf9\u624b\u8f7d\u81f3\u7ed3\u7b97\u70b9\uff0c\u4ece\u6355\u83b7\u65f6\u8d77\u81f3\u5c11\u9650\u5236\u5730\u9762\u79fb\u52a8 1.5 \u79d2\u3002\u8f66\u5230\u65f6\u53ca\u65f6\u62db\u67b6\u53ef\u62d2\u7edd\u4e0a\u8f66\u5e76\u907f\u514d\u53d7\u4f24\u3002'],
 [JM_CART_DESC,'\u63a8\u51fa\u8d2d\u7269\u8f66\u8f7d\u8d70\u654c\u4eba\u5e76\u649e\u5899\uff0c\u4ece\u6355\u83b7\u65f6\u8d77\u81f3\u5c11\u9650\u5236\u5730\u9762\u79fb\u52a8 1.5 \u79d2\uff1b\u9996\u9886\u62b5\u6297\u642c\u8fd0\u3002'],
 [JM_F_DESC,'\u6253\u5f00\u8d27\u8fd0\u95f8\u95e8\uff0c\u5bbd\u533a\u5438\u5f15 1 \u79d2\uff0c\u666e\u901a\u654c\u4eba\u4ece\u88ab\u6355\u83b7\u65f6\u8d77\u81f3\u5c11\u9650\u5236\u5730\u9762\u79fb\u52a8 1.5 \u79d2\u3002\u5173\u95e8\u65f6\u53ea\u6709\u7a84\u533a\u5185\u7684\u654c\u4eba\u53d7\u4f24\u5e76\u88ab\u51fb\u98de\u3002'],
 [JM_U_DESC,'选中范围内最多八个敌人，包裹逐个追着目标砸下。奖励落在最初的收货点。']
]){
 I18N.s[en]=zh;I18N_LC.set(en.toLowerCase(),zh);
}
PVP_SKILL_COPY.jmcart=JM_CART_PVP;
PVP_SKILL_COPY.jmsesame='The wide freight intake pulls for 1 s. A fighter caught by the intake is held for at least 1.5 s. Only the narrow dispatch area deals damage and launches.';
I18N.s[PVP_SKILL_COPY.jmsesame]='货运闸门的宽进货区牵引 1 秒。被卷入的对手至少受到 1.5 秒移动限制。只有窄出货区命中时伤害并击飞。';
I18N_LC.set(PVP_SKILL_COPY.jmsesame.toLowerCase(),I18N.s[PVP_SKILL_COPY.jmsesame]);
