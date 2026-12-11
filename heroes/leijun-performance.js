'use strict';

const LEI_ART=(()=>{
  const atlas=new Image();atlas.src='fx/leijun-poses.webp';
  const devices=new Image();devices.src='fx/lei-device-materials.webp';
  const keynotePhone=new Image();keynotePhone.src='fx/lei-keynote-phone.png';
  const focal=Object.fromEntries(['chip','dock','light','vacuum'].map(k=>{const im=new Image();im.src='fx/lei-focal-'+k+'.webp';return [k,im]}));
  function painted(im,x,y,w,a=1,angle=0,ax=.5,ay=.5,d=1){
    if(!im.naturalWidth||a<=0||w<=0)return false;
    const h=w*im.naturalHeight/im.naturalWidth;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(d,1);ctx.globalAlpha*=a;
    ctx.drawImage(im,-w*ax,-h*ay,w,h);ctx.restore();return true;
  }
  const DEVICE=[[144,17,384,648],[754,125,334,461],[13,681,582,555],[574,758,687,392]];
  function device(g,i,x,y,w,a=1,face=1,angle=0,base=.5,syk=1){
    if(!devices.naturalWidth||a<=0||w<=0)return;
    const [u,v,sw,sh]=DEVICE[i],h=w*sh/sw;
    g.save();g.translate(x,y);g.rotate(angle);g.scale(face,syk);g.globalAlpha*=a;g.imageSmoothingQuality='high';
    g.drawImage(devices,u,v,sw,sh,-w*.5,-h*base,w,h);g.restore();
  }
  function localPair(g,p,t,x,y,d,a){
    const q=phase(t,.09,.80),phoneX=x+d*25,phoneY=y-83,settle=phase(t,.79,1);
    const attract=(sx,sy,b,delay,comp=1)=>{
      const k=phase(t,delay,delay+.31);if(!k)return;
      const dx=sx-phoneX,dy=sy-phoneY;
      device(g,2,phoneX+dx*k,phoneY+dy*k,20+20*k,a*b*(1-.45*k),dx<0?-1:1,
        Math.atan2(dy,Math.max(1,Math.abs(dx)))*(dx<0?-1:1),.5,comp);
    };
    const xx=x+58*d,fx=x-58*d,px=x+13*d;
    attract(xx,y-12,.8,.11,.77);
    attract(fx,y-50,.74,.22,.73);
    attract(px,y+6,.71,.34,.76);
    device(g,0,fx,y+8,40*q,a*phase(t,.13,.70),d,.05*d*(1-q),1);
    device(g,1,px,y+7,26*q,a*phase(t,.36,.77),d,0,1);
    g.save();g.globalAlpha*=a*phase(t,.08,.66);vacuum(xx+9*d*settle,y+1,.81+.17*q,t*.24*d);g.restore();
  }
  const CELLS=[[32,5,192,262,.455,91],[261,5,246,262,.434,121],[541,5,197,262,.47,97],
    [32,277,192,262,.51,122],[293,277,181,262,.45,126],[552,277,175,262,.43,126]];
  const sat=n=>Math.min(1,Math.max(0,n)),ease=n=>{const t=sat(n);return t*t*(3-2*t);};
  const phase=(t,a,b)=>ease((t-a)/(b-a)), peak=(t,a,b,c,d)=>phase(t,a,b)*(1-phase(t,c,d));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const ACT={chip:1,heal:2,ready:3,spot:4,confetti:5,bump:6};
  function polygon(pts,fill,stroke,width=1,closed=true){
    ctx.beginPath();for(let i=0;i<pts.length;i++)i?ctx.lineTo(...pts[i]):ctx.moveTo(...pts[i]);if(closed)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  }
  function round(x,y,w,h,r,fill,stroke){
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.4;ctx.stroke();}
  }
  function oval(x,y,w,h,fill,stroke){
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.15;ctx.stroke();}
  }
  function label(s,x,y,pt,col,align='center'){
    ctx.font='800 '+pt+'px system-ui,sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(s,x,y);
  }
  function drawCel(i,x,y,h=0,d=1,alpha=1,angle=0){
    if(!atlas.naturalWidth||alpha<=0)return false;
    const [sx,sy,sw,sh,mid,base]=CELLS[i], hh=h||base,w=hh*sw/sh;
    ctx.save();ctx.translate(x,y);ctx.scale(d,1);ctx.rotate(angle);ctx.globalAlpha*=alpha;ctx.imageSmoothingQuality='high';
    ctx.drawImage(atlas,sx,sy,sw,sh,-mid*w,-hh,w,hh);ctx.restore();return true;
  }
  function phone(x,y,w,h,pct,angle=0){
    painted(keynotePhone,x,y,w*.90,1,angle);
    // A tiny functional charge meter, never a substitute for the phone.
    if(pct>0){ctx.save();ctx.translate(x,y);ctx.rotate(angle);round(-w*.28,h*.19,w*.56*sat(pct),Math.max(1,h*.06),1,'#aafdc1');ctx.restore();}
  }
  function silicon(x,y,w,f,n,angle=0,alpha=1){
    painted(focal.chip,x,y,w,alpha,angle);
    if(n){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=alpha;label(n,0,0,w*.27,'#27221a');ctx.restore();}
  }
  function spokes(x,y,r,angle){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=.69;
    for(let i=0;i<7;i++){const a=i*Math.PI*2/7;polygon([[Math.cos(a)*r*.23,Math.sin(a)*r*.23],
      [Math.cos(a+.13)*r*.84,Math.sin(a+.13)*r*.84]],null,'#c9dfe9',1.08,false);}ctx.restore();
  }
  // The car and gadgets are XY projections: airborne fighters in the
  // active footprint need the same warning before contact as grounded ones.
  function airProjection(o, inside, firing=false){
    const foes=G.pvp?G.players:G.enemies;
    for(const e of foes){
      if(e.z<24||!live(e)||e.netGone||e.out||e.elim||!inside(e))continue;
      if(G.pvp&&(sameSide(o.by,e)||!pvpHittable(e,firing)))continue;
      skillArt('reticle',e.x,e.y-e.z-fh(e)*.52,39,39,.48,0,1,'projection');
    }
  }
  function car(o){
    const d=o.a||1,x=o.x,y=o.y,depth=o.b>=2?55:40;
    vfxRangeRect(x-60,x+60,y-depth,y+depth,'#90d5ed',.64);
    const next=d>0?Math.min(o.px??W-20,x+34):Math.max(o.px??20,x-34);
    airProjection(o,e=>Math.min(Math.abs(e.x-x),Math.abs(e.x-next))<60&&Math.abs(e.y-y)<depth&&!o.hit?.has(e));
    ctx.save();ctx.translate(x,y);ctx.scale(d,1);ctx.imageSmoothingQuality='high';
    const im=HKSPR.su7,w=120,h=im?w*im.height/im.width:38, by=11;
    polygon([[-48,1],[-95,2],[-102,7],[-40,7]],'rgba(84,176,208,.22)');
    polygon([[-48,12],[-70,12],[-82,17],[-47,17]],'rgba(203,230,229,.44)');
    if(im){ctx.drawImage(im,-w/2,by-h,w,h);spokes(-w*.30,by-h*.28,h*.205,o.t*1.6);spokes(w*.328,by-h*.28,h*.205,o.t*1.6);
      if(atlas.naturalWidth){
        // The driver's actual painted sitting cel is clipped to the front window: not a duplicate standing body.
        pathWindow();ctx.clip();drawCel(0,9,by-h*.20,h*.82,1,.92);ctx.restore();return;
      }
    }
    ctx.restore();
    function pathWindow(){polygon([[1,by-h*.87],[15,by-h*.62],[8,by-h*.64],[-2,by-h*.66],[-6,by-h*.86]]);}
  }
  function mount(p){return G.hk?.find(o=>o.kind==='car'&&o.by===p&&!o.dead);}
  function liveChip(o){
    const y=o.y-(o.z||0),v=o.t/o.life,d=o.by?.face||1;
    if(o.r>0&&o.t>=o.life-15)vfxRangeOval(o.x,o.y,o.r+(G.pvp?PT.w*.4:(o.tg?fw(o.tg)*.4:0)),o.r*.45,'#f7bd71',.29+v*.33);
    if(o.px!==undefined&&o.t<=8){
      const t=sat(o.t/8),x=lerp(o.px,o.x,t),hy=lerp(o.py,y,t)-Math.sin(Math.PI*t)*38;
      silicon(x,hy,20,v,o.a,t*4*d);return;
    }
    silicon(o.x+d*13,y-16,27,v,o.a,.13*d);
    ctx.save();ctx.fillStyle=v>.72?'#fff0d2':'#f28d54';ctx.fillRect(o.x+d*13-2,y-34,4,3);ctx.restore();
  }
  function vacuum(x,y,s,w){
    painted(focal.vacuum,x,y+4,52*s,1,.045*Math.sin(w*Math.PI*2),.5,1,w<0?-1:1);
  }
  function fan(x,y,s,d,spin){
    device(ctx,0,x,y,39*s,1,d,.012*Math.sin(spin*.42),1);
    if(spin)device(ctx,3,x+d*24*s,y-48*s,27*s,.24+.08*Math.sin(spin*.55),d,-.1*d,.55,.73);
  }
  function speaker(x,y,s,beat){
    device(ctx,1,x,y,30*s,1,1,0,1);
    if(beat)device(ctx,2,x,y-37*s,18*s,.36,1,-Math.PI*.5,.46,.7);
  }
  const pad=(o,k=.4)=>{const t=G.pvp?null:hkNear(o.by,o.x,o.y,165);return (G.pvp?PT.w:t?fw(t):0)*k;};
  function gadget(o){
    const a=sat((o.life-o.t)/18)*Math.max(.15,sat((o.t+1)/8)), kind=o.kind, s=o.a||1;
    if(kind==='robovac'){
      const z=o.t%20, hot=z>=15||z<=3;
      if(hot){
        vfxRangeRect(o.x-LEI_ECO.vacX-pad(o,LEI_ECO.vacBody),o.x+LEI_ECO.vacX+pad(o,LEI_ECO.vacBody),o.y-LEI_ECO.vacY,o.y+LEI_ECO.vacY,'#65cdb7',.39*a);
        airProjection(o,e=>Math.abs(e.x-o.x)<LEI_ECO.vacX+fw(e)*LEI_ECO.vacBody&&Math.abs(e.y-o.y)<LEI_ECO.vacY,true);
      }
      ctx.save();ctx.globalAlpha*=a;dungeonSkillArt(o.by,o.x,o.y,()=>vacuum(o.x,o.y,1,(o.t%20)/20*s));ctx.restore();
    }else if(kind==='mifan'){
      const z=o.t%20,hot=z>=14||z<=4,x1=Math.min(o.x,o.x+s*LEI_ECO.fanX),x2=Math.max(o.x,o.x+s*LEI_ECO.fanX);
      if(hot){
        vfxRangeRect(x1,x2,o.y-LEI_ECO.fanY,o.y+LEI_ECO.fanY,'#a4e9f0',.35*a);
        airProjection(o,e=>Math.sign(e.x-o.x)===s&&Math.abs(e.x-o.x)<LEI_ECO.fanX&&Math.abs(e.y-o.y)<LEI_ECO.fanY,true);
        ctx.save();ctx.beginPath();ctx.rect(x1,o.y-LEI_ECO.fanY,x2-x1,LEI_ECO.fanY*2);ctx.clip();ctx.globalAlpha*=a*(z<=4?.64:.32);
        for(let i=0;i<4;i++){
          const qz=(z*8+i*41.5)%LEI_ECO.fanX,x=o.x+s*qz,y=o.y-15.5+i*8.5;
          device(ctx,3,x,y,96,.49+.42*Math.sin(qz*Math.PI/LEI_ECO.fanX),s,-.075*s,.53,.78);
        }ctx.restore();
      }
      ctx.save();ctx.globalAlpha*=a;dungeonSkillArt(o.by,o.x,o.y,()=>fan(o.x,o.y,1,s,o.t*.39));ctx.restore();
    }else if(kind==='speaker'){
      const z=o.t%60,hot=z>=24&&z<=39;
      if(hot){
        vfxRangeOval(o.x,o.y,LEI_ECO.speakerX+pad(o,LEI_ECO.speakerBody),LEI_ECO.speakerY,'#d3abf4',.53*a);
        airProjection(o,e=>((e.x-o.x)/(LEI_ECO.speakerX+fw(e)*LEI_ECO.speakerBody))**2+((e.y-o.y)/LEI_ECO.speakerY)**2<=1,true);
      }
      ctx.save();ctx.globalAlpha*=a;dungeonSkillArt(o.by,o.x,o.y,()=>speaker(o.x,o.y,1.02,hot));
      if(hot){
        const gain=phase(z,24,39),w=19+29*gain;
        for(const d of [-1,1])device(ctx,2,o.x+d*(6+24.5*gain),o.y-11,w,.60*(1-.68*gain),d,.16*d,.58,.63);
      }ctx.restore();
    }
  }
  function fireBits(x,y,t,a,seed){
    ctx.save();ctx.globalAlpha*=a;
    for(let i=0;i<12;i++){
      const k=(i*5+seed)%13, dx=Math.sin(i*24+seed)*t*(21+2*k), dy=Math.cos(i*19-seed)*t*(19+k)-17*Math.sin(Math.PI*t);
      ctx.save();ctx.translate(x+dx,y+dy);ctx.rotate(i*.83+t*2);ctx.fillStyle=['#ffad70','#ffd785','#90e4c8','#a6cfff'][k%4];
      ctx.fillRect(-1,-2,2+k%3,4+k%4);ctx.restore();
    }
    ctx.restore();
  }
  function charge(p){
    const d=p.face||1,x=p.x,y=p.y-p.z,t=p.t,f=sat(t/120);
    const srcX=x-d*32,srcY=y-4, plugX=x+d*19,plugY=y-42;
    ctx.save();
    painted(focal.dock,srcX,srcY+2,44,1,0,.45,1,d);ctx.fillStyle='#a1ffc3';ctx.fillRect(srcX-12,srcY-11,24*f,2.6);
    ctx.beginPath();ctx.moveTo(srcX+12*d,srcY-7);ctx.bezierCurveTo(x-d*20,y+7,x+d*42,y+8,plugX,plugY+12);
    ctx.lineWidth=3.5;ctx.strokeStyle='#0f2630';ctx.stroke();ctx.lineWidth=1.4;ctx.strokeStyle='#a5eee5';ctx.stroke();
    if(t%10>=3&&t%10<=8){const z=(t%10-3)/5;oval(lerp(srcX+9*d,plugX,z),lerp(srcY,plugY+12,z)+10*Math.sin(z*Math.PI),2.4,2.4,'#c4ffd0');}
    phone(plugX,plugY-2,14,24,f,.12*d);
    ctx.restore();
  }
  function canStatus(o){
    const e=o.tg;return live(e)&&(NET.role==='guest'?Boolean(e.netStatus&STATUS_FX.root):e.rooted>0);
  }
  function scene(o){
    const t=sat(o.t/o.life),a=artFade(o,2,7),q=o.tg,y=o.y-(o.z||0);
    if(o.a===ACT.chip){
      vfxRangeOval(o.x,o.y,o.r+(G.pvp?PT.w*.4:(q?fw(q)*.4:0)),o.r*.45,'#ffd492',.39*(1-t));
      for(let i=0;i<6;i++)silicon(o.x+Math.sin(i*13.4)*(12+t*31),y+Math.sin(i*7)*(7+t*18)-Math.sin(t*Math.PI)*25,10,0,0,i+t*3,a*.78);
      fireBits(o.x,y-12,t,a,o.by?.idx||1);
    }else if(o.a===ACT.heal){
      if(!q)return;
      ctx.save();ctx.globalAlpha*=a;
      round(q.x-10,q.y-q.z-54-18*t,20,10,2,'#214337','#bcfed0');
      round(q.x-7,q.y-q.z-51-18*t,14,4,1,'#b0fbd1');
      ctx.restore();
    }else if(o.a===ACT.ready){
      if(!q)return;
      phone(q.x+q.face*22,q.y-q.z-57-13*t,22,36,1,.12*q.face);
    }else if(o.a===ACT.spot){
      if(!canStatus(o))return;
      const x=q.x,fy=q.y-q.z,spread=26+12*t;
      const g=ctx.createLinearGradient(x,fy-154,x,fy);g.addColorStop(0,'rgba(255,216,151,0)');g.addColorStop(1,'rgba(255,216,151,'+(.25*a)+')');
      polygon([[x-9,fy-154],[x+9,fy-154],[x+spread,fy],[x-spread,fy]],g);
      polygon([[x-spread,fy],[x+spread,fy]],null,'rgba(249,206,143,'+(.73*a)+')',1.5,false);
    }else if(o.a===ACT.confetti){
      fireBits(o.x,y-34,t,a,o.by?.idx||3);
    }else if(o.a===ACT.bump){
      fireBits(o.x,y-18,t,a,4);
    }
  }
  function emit(a,p,life,opt={}){
    return hkFx({kind:'lj-scene',a,by:p,x:p.x,y:p.y,z:p.z,life,pvpRound:G.pvp?.round,...opt});
  }
  function lightPose(p){const a=p?.atk;return p?.state==='atk'&&a&&['L1','L2'].includes(a.id)&&p.t>=a.a0-1&&p.t<=a.a1+2;}
  function body(p){
    if(lightPose(p))return painted(focal.light,0,1,112,1,0,.46,1);
    if(p.state==='ult')return drawCel(p.t<42?4:5,0,0,0,1);
    if(p.state!=='cast')return false;
    if(p.cast==='ljsu7')return drawCel(0,0,0,0,1);
    if(p.cast==='ljchip')return drawCel(1,0,0,0,1,1,-.045*phase(p.t,1,9));
    if(p.cast==='ljcharge')return drawCel(2,0,0,0,1);
    if(p.cast==='ljeco')return drawCel(3,0,0,0,1);
    return false;
  }
  function world(p){
    if(p.state==='cast'&&p.cast==='ljcharge')charge(p);
    if(p.state==='ult'){
      if(p.t<42)vfxRangeOval(p.x,p.y,AUTO_TARGET_RANGE,AUTO_TARGET_RANGE/1.6,'#ffd59d',.47*phase(p.t,3,30));
      else if(p.t>=ultDur(p)-13)vfxRangeOval(p.x,p.y,AUTO_TARGET_RANGE,AUTO_TARGET_RANGE/1.6,'#ffc78c',.60*peak(p.t,ultDur(p)-15,ultDur(p)-7,ultDur(p)-4,ultDur(p)));
    }
  }
  function filmF(p,k,still){
    const al=peak(k,0,.10,.85,1);if(al<=0)return;
    const slide=still?1:phase(k,.03,.33), start=phase(k,.29,.72), cx=510, y=294;
    ctx.save();ctx.globalAlpha*=al;
    // Device demo app: cool mint acrylic drawer, three distinct bays open in order.
    const g=ctx.createLinearGradient(140,175,845,428);g.addColorStop(0,'#203b49');g.addColorStop(1,'#0b212d');
    round(118+(1-slide)*120,159,712,267,20,g,'#9bc9ca');
    ctx.save();ctx.globalAlpha*=slide;label(L('Mi Ecosystem'),725,187,25,'#d6f6e8');
    drawCel(3,244,y+100,192,1,.96);
    phone(390,y-13-(1-slide)*17,36,67,start,-.21);
    for(let i=0;i<3;i++){
      const x=492+118*i, p=phase(k,.29+i*.085,.63+i*.075),dd=still?0:(1-p)*23;
      round(x-45,221,91,142,12,'#182f41','#4d777a');
      polygon([[x-42,363],[x+40,363],[x+33,374],[x-37,374]],'#2a4c55','#365f6a');
      ctx.save();ctx.globalAlpha*=.29+.71*p;
      if(i===0)vacuum(x,y-dd,1.15,p*.83);
      if(i===1)fan(x,y+18-dd,1.05,1,still?0:k*22);
      if(i===2)speaker(x,y+19-dd,1.20,p>.73);
      label('0'+(i+1),x,344,16,i===2?'#dbc4fb':'#b2e4d8');
      ctx.restore();
    }
    ctx.restore();ctx.restore();
  }
  function keynoteActorVisible(k){return atlas.complete&&atlas.naturalWidth&&k>.035&&k<.965;}
  function keynoteOwnsBody(p,cue){return cue?.slot==='ult'&&cue.player===p.idx&&cue.uid===p.uid&&keynoteActorVisible(cue.progress);}
  function filmU(p,k,still){
    const al=peak(k,0,.12,.87,1);if(al<=0)return;
    const gate=still?1:phase(k,.04,.47), pitch=phase(k,.17,.64), conf=phase(k,.69,.94), edge=82*(1-gate);
    ctx.save();ctx.globalAlpha*=al;
    const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#0b1329');sky.addColorStop(.56,'#191d32');sky.addColorStop(1,'#160d19');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    const warm=ctx.createRadialGradient(478,278,40,470,280,438);warm.addColorStop(0,'rgba(240,132,53,.46)');warm.addColorStop(1,'rgba(255,120,29,0)');ctx.fillStyle=warm;ctx.fillRect(0,0,W,H);
    // Full show: side wings roll away, stage rises in perspective, actor walks onto the keynote.
    polygon([[0,105],[183+edge,145],[183+edge,404],[0,520]],'#141a2b','#6d4c48',2);
    polygon([[960,105],[777-edge,145],[777-edge,404],[960,520]],'#141a2b','#6d4c48',2);
    for(let i=0;i<8;i++){
      const t=i/8,x=207-72*t,y=389+t*t*127,w=545+284*t;
      polygon([[x,y],[x+w,y],[x+w+7,y+5],[x-7,y+5]],i%2?'#392b30':'#241f2d','#544046');
    }
    const light=ctx.createLinearGradient(0,70,0,452);light.addColorStop(0,'rgba(238,206,147,0)');light.addColorStop(1,'rgba(255,211,142,.23)');
    polygon([[365,63],[383,64],[496,467],[278,467]],light);polygon([[683,63],[700,61],[813,458],[599,458]],light);
    if(gate>.16){
      ctx.save();ctx.globalAlpha*=gate;
      round(586,112,185,225,12,'#242c41','#dfad80');
      if(keynotePhone.naturalWidth){
        const height=lerp(146,176,pitch),width=height*keynotePhone.naturalWidth/keynotePhone.naturalHeight;
        ctx.save();ctx.translate(680,209+18*(1-pitch));ctx.rotate(.055*(1-pitch));
        ctx.globalAlpha*=phase(k,.16,.50);ctx.imageSmoothingQuality='high';
        ctx.drawImage(keynotePhone,-width/2,-height/2,width,height);
        ctx.restore();
      }
      label('Are you OK?',680,302,20,'#ffc98f');
      ctx.restore();
    }
    const dx=still?0:lerp(-94,0,pitch);
    if(keynoteActorVisible(k))drawCel(k>.57?5:4,430+dx,480,249,1,.98);
    if(conf>0){
      fireBits(309,179,conf,1-conf*.65,3);fireBits(718,158,conf,1-conf*.65,7);fireBits(518,109,conf,.89-conf*.50,10);
      for(let i=0;i<14;i++){
        const x=(i*139+261)%880+40,y=128+(i*48)%268+conf*104;
        ctx.save();ctx.translate(x,y);ctx.rotate(.3*i+2*conf);ctx.fillStyle=i%3?'#fbad74':'#c7eff9';ctx.fillRect(-1,-3,2.9,7);ctx.restore();
      }
    }
    label(L('LAUNCH EVENT'),484,49,29,'#fff3d8');ctx.restore();
  }
  function sound(cue){
    if(!AC||AC.state!=='running')return;
    if(cue.slot==='beam'){
      tone('triangle',940,716,.08,.19,.11,.11);
      tone('sine',235,175,.12,.17,.25,.10);noise(.16,.16,1200,.8,'bandpass',.40,.08,440);
      tone('triangle',430,216,.17,.22,.56,.14);tone('sine',146,72,.25,.22,.59,.21);
    }else if(cue.slot==='ult'){
      noise(.43,.14,630,.86,'bandpass',.02,.40,220);
      tone('sine',118,162,.46,.23,.18,.30,.08);arp([220,329,440,659],.095,.24,.15,'triangle',.36,.50);
      noise(.21,.22,1740,.8,'bandpass',1.06,.53,790);tone('sine',190,64,.29,.27,1.19,.57);
      arp([880,1319,987],.075,.19,.14,'triangle',1.24,.55);noise(.23,.17,2800,.9,'bandpass',1.31,.42,1200);
    }
  }
  const draw=(p,cue)=>{if(cue.slot==='beam')filmF(p,sat(cue.progress),cue.reducedMotion);else if(cue.slot==='ult')filmU(p,sat(cue.progress),cue.reducedMotion);};
  draw.sound=sound;
  return {focal,lightPose,keynoteOwnsBody,ACT,emit,scene,car,mount,liveChip,gadget,world,body,draw,localPair,loaded:()=>atlas.naturalWidth>0&&devices.naturalWidth>0&&keynotePhone.naturalWidth>0};
})();
hkKind('lj-scene',LEI_ART.scene,true); // Append only: no legacy HKK position changes.
HERO_ACT_POSE.leijun=LEI_ART.body;
HERO_SFX['lj-drive']=()=>{tone('sine',160,385,.27,.31,.02,.06);noise(.16,.16,1500,1.2,'bandpass',.05,.05,630);};
HERO_SFX['lj-contact']=()=>{tone('triangle',123,58,.13,.29);noise(.14,.21,430,1.7,'bandpass',0,.10);};
HERO_SFX['lj-chip-send']=()=>{tone('triangle',945,1114,.085,.16);tone('sine',520,261,.12,.17,.05,.15);};
HERO_SFX['lj-chip-blast']=()=>{noise(.13,.30,2390,1.8,'bandpass',0,.07,860);tone('triangle',245,98,.14,.21,.014,.10);};
HERO_SFX['lj-charge']=()=>{tone('sine',285,451,.10,.09,0,.10);};
HERO_SFX['lj-ready']=()=>arp([389,588,783],.052,.17,.12,'triangle',0,.24);
HERO_SFX['lj-eco-ready']=()=>arp([520,677,785],.068,.13,.12,'sine',0,.22);
HERO_SFX['lj-speaker']=()=>{tone('sine',101,54,.21,.23,0,.26);noise(.09,.12,418,.91,'lowpass',0,.10);};
HERO_SFX['lj-presentation']=()=>{tone('triangle',479,745,.21,.23,0,.36);tone('sine',130,188,.27,.14,.08,.45);};
HERO_SFX['lj-finale']=()=>{noise(.28,.29,1960,.89,'bandpass',0,.32,480);tone('sine',156,53,.25,.31,0,.41);arp([740,987,1175],.048,.21,.10,'triangle',.09,.37);};
if(typeof CINE_PROFILE!=='undefined'&&typeof CINE_ART!=='undefined'){
  CINE_PROFILE.leijun={beam:.82,ult:1.65};CINE_ART.leijun=LEI_ART.draw;
}
