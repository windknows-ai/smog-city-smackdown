'use strict';

// The visual grammar is brass + physical punched paper, not digital beams.
// A/B/etc are existing snapshot fields; no extra wire format for state or aim.
const TU_ART=(()=>{
  const poses=new Image();poses.decoding='async';poses.src='fx/turing-poses.webp';
  const props=new Image();props.decoding='async';props.src='fx/turing-props.webp';
  const mechanics=new Image();mechanics.decoding='async';mechanics.src='fx/turing-mechanical.webp';
  // All cells come from a single transparent painting with consistent metal, paper and key light.
  const TAPE=[13,220,491,117],GAUGE=[579,73,384,391],ROLLER=[1031,104,471,335],
    BOARD=[15,635,491,281],NEEDLE=[733,554,74,384],FEED=[1091,565,334,423],
    DIGIT=[[55,728,61,96],[142,728,61,96]];
  const POS=[[3,31,249,210,.51,102],[266,4,236,264,.41,133],[515,36,249,199,.28,112],
    [3,301,249,213,.43,101],[259,283,249,250,.38,125],[515,287,249,241,.5,77]];
  const PROP=[[15,4,225,248,.50],[267,4,234,248,.50],[3,279,249,210,.50],[259,316,249,135,.5]];
  const KIND={decoyBirth:1,decoySpent:2,keyStrike:3,answer:4,empty:5,halt:6,decode:7,writeZero:8,writeOne:9};
  const sat=x=>Math.min(1,Math.max(0,x)),ease=x=>{const t=sat(x);return t*t*(3-2*t);};
  const phase=(t,a,b)=>ease((t-a)/(b-a));
  const life=(o,i=4,n=8)=>Math.min(1,Math.max(0,(o.t+1)/i),Math.max(0,(o.life-o.t)/n));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ncols=()=>Math.ceil(W/48), bit=c=>(c*7+3)%3!==0;
  const column=(i,d)=>d<0?ncols()-1-i:i;
  const direction=p=>p.inp?.held?.down?-1:1;
  const clampX=(x,r=24)=>clamp(x,r,W-r);
  const brass='#d1ac68',cream='#f3dfb6',cool='#beead8',red='#dc8267';
  function crop(im,cell,x,y,h,alpha=1,face=1,tilt=0){
    if(!im.naturalWidth||alpha<=0||h<=0)return false;
    const [sx,sy,sw,sh,ax]=cell,w=h*sw/sh;
    ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(face,1);ctx.globalAlpha*=alpha;
    ctx.imageSmoothingQuality='high';ctx.drawImage(im,sx,sy,sw,sh,-ax*w,-h,w,h);ctx.restore();return true;
  }
  const figure=(i,x,y,h=0,a=1,d=1,tilt=0)=>crop(poses,POS[i],x,y,h||POS[i][5],a,d,tilt);
  const item=(i,x,y,h,a=1,d=1,tilt=0)=>crop(props,PROP[i],x,y,h,a,d,tilt);
  function polygon(points,fill,stroke,w=1,closed=true){
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(closed)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}
  }
  function oval(x,y,rx,ry,fill,stroke){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
  }
  function label(t,x,y,sz,color='white',align='center'){
    ctx.font='900 '+sz+'px system-ui,sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';
    ctx.fillStyle=color;ctx.fillText(t,x,y);
  }
  function texture(cell,x,y,w,alpha=1,tilt=0,face=1){
    if(!mechanics.naturalWidth||alpha<=0||w<=0)return false;
    const [sx,sy,sw,sh]=cell,h=w*sh/sw;
    ctx.save();ctx.translate(x,y);if(tilt)ctx.rotate(tilt);if(face<0)ctx.scale(-1,1);
    ctx.globalAlpha*=alpha;ctx.imageSmoothingQuality='high';
    ctx.drawImage(mechanics,sx,sy,sw,sh,-w/2,-h/2,w,h);ctx.restore();return true;
  }
  function paper(x,y,length,height,angle=0,a=1,seed=0){
    if(length<2||a<=0||!mechanics.naturalWidth)return;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    // A clip is the physical slot in the reader, not a substitute graphic. Advance the
    // painted holes at a constant pitch; no width-stretch or calculated hole shapes.
    ctx.beginPath();ctx.rect(0,-height*.66,length,height*1.32);ctx.clip();
    const w=height*TAPE[2]/TAPE[3],pitch=Math.max(w*.93,w-2.2),offset=(seed*2.7)%pitch;
    for(let u=w/2-offset;u<length+w;u+=pitch)texture(TAPE,u,0,w,a);
    ctx.restore();
  }
  function dial(x,y,r,a,spin){
    if(a<=0||!mechanics.naturalWidth)return;
    texture(GAUGE,x,y,r*2.12,a);
    // Use the painted needle's pivot, around 64% down from its top.
    ctx.save();ctx.translate(x,y);ctx.rotate(spin);
    texture(NEEDLE,0,-r*.26,r*.32,a);
    ctx.restore();
  }
  function readout(x,y,w,a,at=0,p=1,sequence=null){
    if(a<=0||!mechanics.naturalWidth)return;
    texture(BOARD,x,y,w,a);
    const step=87.4*w/BOARD[2],g=h=>h*w/BOARD[2],start=x-g(175);
    for(let j=0;j<5;j++){
      const clock=Math.max(0,at-(sequence?0:j*.58)),i=Math.floor(clock),q=clock-i,read=k=>sequence?sequence(k):bit(k+(p<0?1:0)),value=read(i+j)?1:0;
      const xx=start+step*j,yy=y+g(4),dw=g(60),dh=g(96);
      ctx.save();ctx.beginPath();ctx.rect(xx-dw/2,yy-dh*.5,dw,dh);ctx.clip();
      // Two real, painted digit faces scroll through each window. The surrounding
      // brass bezels and baked specular highlights stay fixed to the chassis.
      texture(DIGIT[value],xx,yy-q*dh,dw,a);
      texture(DIGIT[read(i+j+1)?1:0],xx,yy+(1-q)*dh,dw,a);
      ctx.restore();
    }
  }
  function stamp(value,x,y,w,h,a,ok=true){
    if(a<=0||!mechanics.naturalWidth)return;
    if(value==='0'||value==='1'){
      texture(DIGIT[Number(value)],x,y,w*.72,a);return;
    }
    // A live status/count is functional feedback, pinned to its painted bracket.
    // It is not an animated physical prop or a free-floating binary card.
    if(w>25)texture(BOARD,x,y,w*1.16,a*.9);
    ctx.save();ctx.globalAlpha*=a;label(value,x,y+.1,h*.69,ok?cream:cool);ctx.restore();
  }
  function particles(x,y,t,count,spread,color,d=1){
    const a=1-sat(t/21);
    if(a<=0)return;
    for(let j=0;j<count;j++){
      const q=j/Math.max(1,count-1)-.5,dx=t*(.63+(j%4)*.31)*Math.sign(q||1)*spread,dy=-t*(1+(j*7)%6*.36)+t*t*.10;
      // Sample tiny fibers from the actual punched tape painting.
      texture([26+(j*37)%375,277+(j%3)*3,17,12],x+dx+d*2,y+dy,3+j%3,a*.84,(j+t)*.21,d);
    }
  }
  function cast(p){
    const state=p.state,t=p.t||0;
    if(state==='ult'){
      const roll=phase(t,0,10),pull=phase(t,16,41),end=phase(t,58,73);
      if(t>=75)return false;
      const y=-5*pull+4*end;
      const painted=figure(4,1+4*pull,y,124+2*roll,1,1,-.09+.16*pull-.04*end);
      paper(18,-57,13+34*pull,8,-.22,.77*(1-end),Math.floor(t/3));
      return painted;
    }
    if(state!=='cast')return false;
    let pose=-1,x=0,y=0,a=0;
    if(p.cast==='tudecoy'){
      pose=0;x=-5*phase(t,2,11);y=2+6*phase(t,3,12);a=-.08*phase(t,2,13);
    }else if(p.cast==='tuenigma'){
      pose=1;x=mix(-4,3,phase(t,2,8));y=-3*phase(t,1,7)+3*phase(t,10,18);a=mix(-.12,.07,phase(t,3,11));
      if(t>=8){
        // Once released, draw the empty hands and let the independent lob
        // be the single machine seen in flight.
        ctx.save();ctx.translate(x,y);ctx.rotate(a);
        polygon([[-70,1],[89,1],[89,-87],[24,-87],[24,-132],[-70,-132]],null,null);
        ctx.clip();const painted=figure(1,0,0);ctx.restore();return painted;
      }
    }else if(p.cast==='tubombe'){
      pose=2;x=-1;y=0;a=.045*Math.sin(t*.41);
    }else if(p.cast==='tuhalt'){
      pose=3;x=3;y=0;a=-.055+.11*phase(t,5,12);
      paper(19,-53,12+25*phase(t,4,12),8,-.31,.9,Math.floor(t/2));
    }
    return pose>=0&&figure(pose,x,y,0,1,1,a);
  }
  function emit(a,p,x,y,opt={}){
    const {life=24,by=p,b=p.face||1,r=0,z=0,tg,px,py}=opt;
    return hkFx({kind:'tu-mechanism',by,x,y,z,a,b,r,tg,px,py,life,pvpRound:G.pvp?.round});
  }
  function copy(o){
    const p=o.by,im=sprOf(p);
    if(!p||!im)return;
    const a=life(o,8,10),fold=phase(o.t,0,9);
    // Never moves/lures the opposing player; visual copy has no HP bar.
    ctx.save();ctx.translate(o.x,o.y);
    oval(0,2,21,4,'rgba(21,26,24,.36)');
    ctx.beginPath();ctx.rect(-82,-131*fold,164,135);ctx.clip();
    ctx.globalAlpha*=a*.86;
    ctx.filter='sepia(.72) saturate(.68) brightness(1.12)';
    drawSpritePlayer({...p,state:'walk',x:0,y:0,z:0,face:o.a||1,inv:0,sy:1,vx:o.a*1.6,vy:0,
      cyc:o.t*.17,awT:0,spinA:0,hurtF:-99,kfAt:-99,kfFrom:undefined,kfKey:'w'},0,im);
    ctx.restore();
    paper(o.x-14,o.y-13,27,7,-.31*o.a,.85*a,Math.floor(o.t/6));
    if(o.b>=3&&o.life-o.t<25){
      oval(o.x,o.y-15,3.4,3.4,Math.floor((o.life-o.t)/4)%2?'#f8d49b':'#af5941','#503928');
    }
  }
  function thrownGround(o){
    const f=o.b<=o.a?1:-1, tx=o.a,ty=o.y;
    if(o.t<=7){
      // exact <150 elliptical contact including its current forward-clamped landing coordinate.
      vfxRangeOval(tx,ty,150,93.75,'#e8be7c',.83);
      item(3,tx,ty+7,20,.66,f);
    }else if(o.t<o.life-2)vfxRangeOval(tx,ty,150,93.75,'#e8be7c',.45);
    ctx.save();ctx.globalAlpha*=.64;oval(o.x,o.y+2,24,5,'#342c2a');ctx.restore();
  }
  function thrown(o){
    const f=o.b<=o.a?1:-1,y0=o.y-(o.z||30);
    item(0,o.x,y0+32,56,1,f,(.34-o.t*.035)*f);
    paper(o.x-12*f,y0+14,28,10,-.22*f,.66,Math.floor(o.t/2));
  }
  function ward(o){
    const p=o.by;if(!p)return;
    const f=p.face||1,x=p.x-47*f,y=p.y-(p.z||0)+2,a=life(o,6,9);
    if(p.state!=='cast'||p.cast!=='tubombe')item(1,x,y,103,a,f);
    const target=f===1?-1:1;
    dial(x-7*target,y-63,8,.88*a,o.t*.26,Math.floor(o.t/7)%2?cream:cool);
    const left=clamp((o.life-o.t)/o.life,0,1);
    // Paper length = remaining prediction window, not HP or shielding.
    paper(x-13,y-30,9+33*left,8,.13,a);
    ctx.save();ctx.globalAlpha*=a;
    oval(x+10*f,y-73,3,3,Math.floor(o.t/10)%2?'#f7ce82':'#7b653d','#503928');ctx.restore();
  }
  function loopGround(o){
    const a=life(o),x=o.x,y=o.y;
    // Caster marks one target. The object sits at that target's actual feet.
    ctx.save();ctx.globalAlpha*=a*.65;oval(x,y+4,33,7,'rgba(32,22,25,.58)');ctx.restore();
    paper(x-22,y-1,44,7,-.035,a*.73,Math.floor(o.t/3));
  }
  function loopFront(o){
    const a=life(o),tg=o.tg,x=clampX(o.x,37),y=o.y-(tg?.z||0),locked=G.pvp?o.b===1:o.t<o.life;
    const h=locked?46:39,side=o.by?.face||1,ox=clampX(x+37*side,35);
    item(2,ox,y-4,h,a,side);
    const end=Math.max(0,o.life-o.t),length=12+end/o.life*41;
    paper(clampX(ox-22,8),y-15,length,8,locked?-.35:.04,a,Math.floor(o.t/2));
    const cv=Math.min(999,Math.max(0,(o.r||0)));
    if(cv>0.05)stamp(String(Math.round(cv*10)/10),ox,y-52,31,14,a,false);
    // A closed latch indicates movement lock; it opens when the target can move again.
    dial(ox+8*side,y-29,5.2,a,locked?-.8:1.05,locked?red:cool);
  }
  function tag(o){
    const t=o.a,x=clampX(o.x,18),y=o.y-(o.z||0)-27,a=life(o,3,8);
    if(t===1){
      paper(x-17,y+4,34,9,-.07,a,Math.floor(o.t/5));
      stamp(G.pvp?'0':'01',x,y-3,24,14,a,false);
      return true;
    }
    if(t===5)return true; // the physical target-side ledger lives in HKD.loop
    if(t===7){
      item(3,x,y+10,20,a);
      stamp('✓',x+6,y+1,13,12,a,false);
      return true;
    }
    return false;
  }
  function mechanism(o){
    const a=life(o,3,7),t=o.t,x=o.x,y=o.y-(o.z||0),f=o.b<0?-1:1;
    if(o.a===KIND.decoyBirth||o.a===KIND.decoySpent){
      if(o.a===KIND.decoyBirth)paper(Math.min(x,o.px),y-7,Math.abs(o.px-x),10,0,a*.55,Math.floor(t/2));
      item(3,x,y-2,31+t*.52,a,f,-.18*f+t*.024);
      particles(x,y-14,t,o.a===KIND.decoySpent?11:7,1.31,cream,f);
    }else if(o.a===KIND.keyStrike){
      item(0,x,y+2,54,a,f,-.12*Math.max(0,1-t/9));
      particles(x,y-42,t,10,.87,cream,f);
    }else if(o.a===KIND.answer||o.a===KIND.empty){
      item(1,x-38*f,y+3,73,a*.76,f);
      stamp('×',x-39*f,y-48,23,17,a,false);
      if(o.a===KIND.answer&&o.px!==undefined){
        item(3,o.px,o.py-35,26,a,1,-.24);
        stamp('0',o.px,o.py-55,18,14,a,false);
      }
    }else if(o.a===KIND.halt){
      item(2,x+25*f,y,45,a,f);
      paper(x-24,y-12,49,9,-.22*f,a,Math.floor(t/2));
      stamp(o.r>0?'!':'0',x+25*f,y-43,19,16,a,o.r>0);
      particles(x,y-14,t,9,.92,o.r>0?red:cream,f);
    }else if(o.a===KIND.writeZero||o.a===KIND.writeOne){
      const one=o.a===KIND.writeOne;
      particles(x,y-48,t,one?9:6,1.18,one?red:cool,f);
      stamp(one?'1':'0',x,y-65-t*.36,21,16,a,one);
    }
  }
  function tapeSequence(o){
    const raw=Math.floor((o.t-20)/4),i=Math.min(ncols()-1,raw),d=o.b<0?-1:1;
    return {i,d,raw};
  }
  function tapeGround(o){
    const {i,d,raw}=tapeSequence(o),a=life(o,6,12);
    if(raw>ncols()+2)return;
    for(let k=Math.max(0,i);k<=Math.min(ncols()-1,Math.max(2,i+3));k++){
      const c=column(k,d),x=c*48+24,one=bit(c),active=k===raw, alpha=a*(active?.85:k===i+1?.59:.31);
      // < 28.8 horizontal tolerance; the ability deliberately accepts all target depths.
      vfxRangeRect(x-28.8,x+28.8,GT,GB,one?red:cool,alpha);
      ctx.save();ctx.beginPath();ctx.rect(Math.max(0,x-28.8),GT,Math.min(W,x+28.8)-Math.max(0,x-28.8),GB-GT);ctx.clip();
      for(let y=GT+15;y<GB;y+=36)
        paper(x-15,y,30,active?11:8,0,alpha*(active?.78:.38),c);
      ctx.restore();
    }
  }
  function tapeTop(o){
    const {i,d,raw}=tapeSequence(o),a=life(o,8,12);
    if(raw>ncols()+4)return;
    const c=column(Math.max(0,i),d),x=c*48+24,xm=clampX(x,43);
    const lead=raw<0?(1-phase(o.t,0,20))*-5:0;
    const ramp=raw<ncols()?1:Math.max(0,1-(raw-ncols())*.19),y=GT-2+lead;
    figure(5,xm,y+4,71,a*ramp,d,.035*d*Math.sin(o.t*.37));
    paper(xm-26,y-23,52,9,0,a*ramp,Math.floor(o.t/2));
    dial(xm-15*d,y-34,9,a*ramp,o.t*.33,bit(c)?red:cool);

    texture(FEED,xm+23*d,y-41,19,a*ramp,-.12*d,d);
  }
  function tapeCodes(o){
    const {i,d,raw}=tapeSequence(o),a=life(o,8,12);
    if(raw>ncols()+4)return;
    const c=column(Math.max(0,i),d),x=clampX(c*48+24,43),y=GT-2;
    const roll=raw<0?0:(o.t-20)*.25;
    const fade=raw<ncols()?a:a*Math.max(0,1-(raw-ncols())*.19);
    // The reader's register is fastened to the traveling chassis. The known
    // 0/1 attack pattern is still indicated by the separate, exact ground guide.
    readout(x+9*d,y-23,37,fade,roll,d,k=>bit(column(Math.min(ncols()-1,k),d)));
  }
  function ultWorld(p,T,t){
    const y=p.y-(p.z||0), f=p.face||1;
    if(t<43){
      const a=phase(t,1,10), pull=phase(t,7,42);
      item(3,p.x+25*f,y-5,21+6*pull,a,f,.12*f);
      paper(p.x-18,y-5,30+53*pull,8,-.12*f,.84*a,Math.floor(t/3));
      dial(p.x+25*f,y-75,8,a,t*.15);
      texture(ROLLER,p.x+32*f,y-26,27,a,0,f);
    }
  }
  function immune(p,pulse){
    const f=p.face||1,x=p.x-32*f,y=p.y-(p.z||0)-6;
    // Only displayed by the real immune-state renderer. Never a health shield.
    paper(x-7,y-4,18+6*pulse,7,-.28*f,.82,p.state==='ult'?1:2);
    oval(x+1,y-4,3,3,'#f7d498','#694c33');
  }
  function fLocal(p,cue){
    const t=cue.progress,f=p.face||1,y=p.y-(p.z||0);
    const insert=phase(t,.04,.38),loop=phase(t,.31,.68),shutter=phase(t,.72,.98);
    // Always native camera. Feed & stamp are carried by the kneeling pose;
    // nothing here selects a target or indicates the effect already landed.
    paper(Math.min(p.x-26*f,p.x+30*f),y-47-5*loop,17+39*insert,9,-.22*f,.96,Math.floor(t*19));
    dial(p.x-29*f,y-41,7,.95,Math.PI*(loop+shutter)*1.12,red);
    if(t>.57)stamp('↻',p.x-37*f,y-53,22,17,.85*loop,false);
    if(!cue.reducedMotion&&t>.76)particles(p.x-29*f,y-44,(t-.76)*71,5,.7,cream,f);
  }
  function cinema(p,cue){
    const t=cue.progress, k=phase(t,0,.28),lever=phase(t,.24,.58),read=phase(t,.36,.82),end=phase(t,.78,1);
    const motion=cue.reducedMotion?.25:1;
    const bg=ctx.createLinearGradient(0,0,0,H);
    bg.addColorStop(0,'#121d1e');bg.addColorStop(.48,'#283733');bg.addColorStop(1,'#241e1b');
    ctx.globalAlpha*=.97;ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    const warm=ctx.createRadialGradient(532,264,11,490,296,440);
    warm.addColorStop(0,'#d9b46c30');warm.addColorStop(.65,'#99713a1b');warm.addColorStop(1,'#191f2000');
    ctx.fillStyle=warm;ctx.fillRect(0,0,W,H);
    polygon([[0,404],[960,404],[960,540],[0,540]],'#282722','#564438',2);
    for(const x of [77,198,344,585,718,866])polygon([[x,405],[480+(x-480)*1.83,540]],null,'#715943',1.4,false);
    // Establish one station: rear cabinet -> lower transport -> roller head ->
    // front-side register. Tape edges disappear into the receiving slots instead
    // of cutting across the operator's chest.
    item(1,171,419,253,.88,1,-.018);
    item(1,814,426,243,.81,-1,.018);
    const feedTick=(k*12+read*89+end*9)*motion;
    paper(168,355,391,23,-.085,.84,feedTick);
    paper(637,329,180,19,.13,.83,feedTick+4);
    texture(FEED,220,349,66,.88,-.19);
    figure(4,411,466,266+7*lever,.99,1,-.05+.16*lever);
    figure(5,605,439,220,.97,1,-.024+.035*lever);
    texture(ROLLER,597,326,124,.99,-.024);
    // Painted needle moves within a bolted dial; the window clocks behind
    // fixed glass. Motor winds up, runs, then settles for the actual cast.
    const needle=(-1.12+read*2.53-end*.6)+motion*read*(1-end)*Math.sin(t*46)*.13;
    dial(671,329,22,.98,needle);
    const digits=read*8.7+end*.29;
    readout(604,387,120,.98,digits,1);
    texture(FEED,681,385,39,.99,.29+motion*read*(1-end)*.08);
  }
  cinema.sound=cue=>{
    // Autoplay restrictions must not suppress the picture with a sound error.
    if(!AC||AC.state!=='running')return;
    if(cue.slot==='beam'){
      noise(.14,.19,1620,1.4,'bandpass',0,.08,2900);
      tone('triangle',282,188,.15,.13,.16,.20);
      noise(.072,.21,890,1.7,'bandpass',.53,.08,530);
      tone('sine',179,94,.14,.2,.54,.19);
    }else{
      noise(.88,.14,425,.75,'bandpass',0,.16,1510);
      for(let i=0;i<4;i++)tone('triangle',218+58*i,66+42*i,.15,.13,.13+i*.15,.14);
      noise(.37,.19,1280,1.7,'bandpass',.75,.07,490);
      arp([146,184,219,293],.095,.27,.14,'sine',.56,.28);
    }
  };
  return {KIND,emit,cast,copy,thrownGround,thrown,ward,loopGround,loopFront,tag,mechanism,bit,column,direction,ncols,
    tapeGround,tapeTop,tapeCodes,ultWorld,immune,fLocal,cinema,loaded:()=>!!(poses.naturalWidth&&props.naturalWidth&&mechanics.naturalWidth)};
})();

Object.assign(HERO_SFX,{
  'tu-fold':()=>{noise(.15,.2,2140,1.1,'bandpass',0,.095,560);tone('triangle',396,242,.12,.10,0,.16);},
  'tu-throw':()=>{noise(.15,.16,1030,.9,'bandpass',0,.1,440);tone('triangle',189,293,.12,.12,.02,.12);},
  'tu-key':()=>{noise(.07,.19,2680,2.6,'bandpass',0,.1,810);arp([523,587,695],.028,.10,.10,'triangle',0,.49);},
  'tu-wind':()=>{noise(.29,.14,537,1.25,'bandpass',0,.10,1400);tone('triangle',244,302,.19,.11,.04,.17);},
  'tu-answer':()=>{noise(.076,.25,790,1.1,'bandpass',0,.09,1360);tone('triangle',307,138,.12,.16,.01,.35);},
  'tu-lock':()=>{noise(.10,.2,1530,1.15,'bandpass',0,.14,430);tone('sine',192,103,.21,.15,.04,.18);},
  'tu-halt':()=>{noise(.15,.21,880,1.16,'bandpass',0,.15,510);tone('triangle',182,69,.21,.18,.03,.29);},
  'tu-feed':()=>{noise(.35,.16,421,1.15,'bandpass',0,.2,1900);tone('sine',119,218,.35,.12,0,.42);},
  'tu-zero':()=>{tone('triangle',449,305,.11,.13,0,.08);noise(.08,.12,2230,2,'bandpass',0,.1,815);},
  'tu-one':()=>{tone('sine',123,52,.17,.17);noise(.11,.18,1240,1.3,'bandpass',0,.09,561);},
  'tu-decode':()=>{arp([392,587,784],.033,.10,.11,'triangle',0,.34);}
});

document.addEventListener('DOMContentLoaded',()=>{
  // Append only after other previously published deferred installs.
  for(const [id] of CLASSES.turing.sk)if(!CST.includes(id))CST.push(id);
  hkKind('tu-lob',TU_ART.thrownGround);
  hkKind('tu-mechanism',TU_ART.mechanism,true);
},{once:true});
HERO_ACT_POSE.turing=TU_ART.cast;
CINE_PROFILE.turing={beam:.82,ult:1.73};
CINE_ART.turing=TU_ART.cinema;
CINE_F_LOCAL.turing=TU_ART.fLocal;


I18N.s[TU_ULT_DESC]='读头逐列扫过战场：0 使敌人眩晕，1 引爆。纸带启动时按住下键，改为从右向左扫描。';
I18N_LC.set(TU_ULT_DESC.toLowerCase(),I18N.s[TU_ULT_DESC]);
