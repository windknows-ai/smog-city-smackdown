'use strict';

/* Yuan Longping: native battle choreography and PvP-only presentation.
   The deployed paddy / seedrow / sweep / fields wire IDs remain unchanged. */
const YUAN_DATA=(()=>{
  const basics=[];
  const basicRows=[['light-wind',.35,1],['light-hit',.45,1],['heavy-wind',.45,1.12],['heavy-hit',.44,1.03]];
  function prewarmBasic(){
    if(basics.length)return;
    for(const [key,pivot,height] of basicRows){
      const im=new Image();im.decoding='async';im.src='spr/yuan-'+key+'.webp';basics.push({im,pivot,height});
    }
  }
  function basicFrame(p,ghost){
    if(ghost||p.cls!=='yuan'||p.state!=='atk'||!['L1','L2','L3','H','HC'].includes(p.atk?.id)||p.t>p.atk.a1+4)return null;
    prewarmBasic();
    const row=basics[(['H','HC'].includes(p.atk.id)?2:0)+(p.t>=p.atk.a0?1:0)];
    return row.im.naturalWidth?row:null;
  }
  const keys=['terrain','seedlings','ripe','sickle','graft','basket','sluice','sluice-door','water','thresher','twilight'];
  const art=Object.fromEntries(keys.map(k=>{const im=new Image();im.decoding='async';im.src='fx/yuan-'+k+'.webp';return [k,im];}));
  const ready=()=>keys.every(k=>art[k].naturalWidth>0);
  const gold='#f5ce77', reeds='#c5efad', sea='#95e1db', dark='#594330';
  const grow=120, harvestRange=90, endOfRow=80, rowTop=20;
  const waves=[34,82,130], announce=32;
  const unit=(n,a=0,b=1)=>Math.max(0,Math.min(1,(n-a)/(b-a)));
  const ease=t=>t*t*(3-2*t), face=p=>p.face<0?-1:1;
  const dist=(p,o)=>Math.hypot(p.x-o.x,(p.y-o.y)*1.8);
  const ripe=o=>o.b===1||o.t>=grow;
  const owned=p=>(G.hk||[]).filter(o=>o.kind==='paddy'&&o.by===p&&!o.dead&&o.life-o.t>20);
  const harvestable=p=>owned(p).filter(ripe);
  const nearest=(ls,p)=>ls.reduce((a,o)=>!a||dist(p,o)<dist(p,a)?o:a,null);
  const sweepType={cut:0,harvest:1,graft:2,splash:3,bind:4};
  function event(p,kind,x,y,opts={}){
    return hkFx({kind:'sweep',by:p,x,y,b:sweepType[kind],a:face(p),...opts});
  }
  function bounds(o,i){
    const x0=Math.max(0,o.x-AUTO_TARGET_RANGE), x1=Math.min(W,o.x+AUTO_TARGET_RANGE);
    const step=(x1-x0)/3,j=o.b<0?2-i:i;
    return [x0+step*j,x0+step*(j+1),j===2];
  }
  function fieldLane(o,x){
    return waves.findIndex((_,i)=>{
      const [lo,hi,rightEdge]=bounds(o,i);
      return x>=lo&&(rightEdge?x<=hi:x<hi);
    });
  }
  function fieldsTick(o){
    if(o.t%30===0)for(const a of allies(o.by))if(a.hp>0)healP(a,a.maxHp*.012*(1+.25*(o.a-1)),o);
    const i=waves.indexOf(o.t);
    if(i<0)return;
    const stage=SRC?.stage?.profile.yuanField?SRC.stage:null;
    const on=!stage||yuanPoseFields().includes(stage);
    const [lo,hi,rightEdge]=bounds(o,i);
    if(on&&stage)for(const q of G.players)if(stage.anchors.has(q.uid))lockUltStagePose(q);
    if(on)for(const e of autoFoes(o.by,o.x,o.y)){
      if(e.x<lo||(rightEdge?e.x>hi:e.x>=hi)||o.spent.has(e)||(stage&&(e.netGone||stage.lanes.get(e.uid)!==i)))continue;
      o.spent.add(e);
      // This post-impact pin is distinct from the opening row position lock.
      if(pinE(e,o,90,hugeE(e)||e.mini?36:90))
        event(o.by,'bind',e.x,e.y,{tg:e,life:e.pinUntil-G.frame,tick:fx=>{if(!live(e)||!pinned(e))fx.dead=true;}});
      hkHit(o.by,e,{dmg:15+6*(o.a-1),kb:3,stun:30,el:'nature',ult:true,noMeter:true,hs:0,shake:0},o.b);
    }
    if(stage&&on){
      for(const [uid,lane] of stage.lanes)if(lane===i)stage.anchors.delete(uid);
      if(!stage.anchors.size)stage.finished=true;
    }
    sfx('yl-gate');
  }
  function bankTick(o){
    const seen=o.seen;
    for(const e of foes(o.by)){
      if(!live(e)||bossy(e))continue;
      const previous=seen.get(e),dx=(e.x-o.x)*o.a;
      if(previous&&e.z<rowTop&&previous.z<rowTop&&previous.d>0&&dx<26&&dx<previous.d){
        // Swept entry through the front rail. Crossing outside either end or above the dike is valid.
        const mix=previous.d>=26?unit((previous.d-26)/(previous.d-dx)):0;
        const atY=previous.y+(e.y-previous.y)*mix;
        if(previous.d<90&&Math.abs(atY-o.y)<endOfRow){
          e.x=clamp(o.x+o.a*28,30,W-30);
          if(e.vx*o.a<0)e.vx=0;
          if(G.frame>o.impactAt){
            o.impactAt=G.frame+11;event(o.by,'splash',o.x,atY,{life:15});sfx('yl-bank');
          }
        }
      }
      seen.set(e,{d:(e.x-o.x)*o.a,y:e.y,z:e.z});
    }
  }
  const kit={heal:true,ult:'RICE FIELDS EVERYWHERE',ud:'Open three marked irrigation lanes. In PvP each foe is assigned its lane at activation, never recaptured. A settling lane hits once and roots eligible ordinary foes for 1.5 s. You and your allies heal for 10 s.',
    sig:{name:'Dream of Shade Under the Rice',
      desc:'Stand still for 1 s to grow a paddy, up to five. It ripens after 2 s. Teammates in your paddy take 15% less damage.',
      descPve:'Stand still for 1 s to grow a paddy, up to five. It ripens after 2 s. Inside, allies take 15% less damage and heal 0.65% max HP per second.',
      descPvp:'Stand still for 1 s to grow a paddy, up to five. It ripens after 2 s. Inside, allies take 15% less damage and heal 0.26% max HP per second.',
      authoredCastPulse:()=>true,
      tick:p=>{
        const still=Math.abs(p.vx)<.6&&Math.abs(p.vy)<.6&&p.hp>0&&p.z<=0;
        if(!still){p.ylStill=0;return;}
        if(++p.ylStill===60&&!inPaddy(p)){
          yuanPaddy(p,p.x,p.y,1e6);sfx('yl-seed');
        }
      },
      dmg:p=>p.hvT>G.frame?1.5:1,
      hit:(p,e,a)=>{if(p.hvT>G.frame&&!a.sig)p.hvT=0;}},
    sk:[
      ['ylplant','Transplanting',300,0,'Retreat and raise a nursery dike. Go over it or around either end.','MOVE',
        ['retreat 160; incoming grounded foes cannot cross the front for 4 s','dike lasts 6 s','also start a nursery beneath the dike']],
      ['ylsickle','Sickle Sweep',330,0,'Swing a hand sickle through the marked row in front.','DAMAGE',
        ['16 base damage to every foe in the row','20 base damage','knockdown and start a nursery in the row']],
      ['ylhybrid','Hybrid Vigour',540,0,'Heal yourself and an ally. Graft one nursery so it ripens immediately.','HEAL',
        ['heal 7.8 HP each; prefer an ally on your paddy; next hits +50% / +15%','heal 10.4 HP each','gain 15 energy']],
      ['ylharvest','Harvest',420,50,'Thresh ripe paddies for nearby damage and healing. If none are ripe, thresh at your feet.','DAMAGE',
        ['20 base damage and 5.2 HP healing per ripe paddy','26 base damage and 6.5 HP healing','ripe paddies stay']]],
    tips:['Grow rice in a safe patch, then move before the opponent finds you.','Use Hybrid Vigour on a nursery to harvest without waiting.','The sluices open one lane at a time. In PvP, your facing and each target lane are set when you activate the skill.']};
  const casts={
    ylplant:{at:2,dur:18,move:true,fn:(p,lv)=>{
      const x=p.x,y=p.y,T=lv>=2?360:240,d=face(p);
      hkDash(p,x-d*160,y);
      const bank=hkFx({kind:'seedrow',by:p,x,y,a:d,life:T,block:[16,70],tick:bankTick,seen:new WeakMap(),impactAt:-1,
        onBlock:(o,pr)=>event(p,'splash',pr.x,pr.y,{life:15,z:pr.z||0})});
      // Seed the approach at cast time so an enemy dashing through the bank this frame is considered.
      for(const e of foes(p))bank.seen.set(e,{d:(e.x-x)*d,y:e.y,z:e.z});
      if(lv>=3)yuanPaddy(p,x,y,T);
      sfx('yl-seed');
    }},
    ylsickle:{at:10,dur:22,fn:(p,lv)=>{
      const d=face(p);
      for(const e of foes(p)){
        const sx=(e.x-p.x)*d;
        if(live(e)&&sx>-10&&sx<150&&Math.abs(e.y-p.y)<90)
          hkHit(p,e,{dmg:lv>=2?20:16,kb:8,knockdown:lv>=3,stun:24,el:'nature',hs:3,shake:4},d);
      }
      if(lv>=3)yuanPaddy(p,p.x+d*80,p.y,600);
      event(p,'cut',p.x,p.y,{life:14});sfx('yl-sickle');
    }},
    ylhybrid:{at:6,dur:16,fn:(p,lv)=>{
      const h=lv>=2?16:12,plots=owned(p),at=q=>nearest(plots.filter(o=>dist(q,o)<o.r),q);
      const team=allies(p).filter(q=>q!==p&&q.hp>0)
        .sort((a,b)=>Number(!!at(b))-Number(!!at(a))||targetDistance(p,a)-targetDistance(p,b)||a.idx-b.idx);
      const q=team[0],plot=(q&&at(q))||at(p),newly=plot&&!ripe(plot);
      healP(p,h);p.hvT=G.frame+360;
      if(q){healP(q,h);q.paddyStrike=G.frame+360;}
      if(newly)plot.b=1; // wire-safe ripeness override, not a changed timer or life
      const tag=(target,r,key)=>{
        for(const o of G.hk)if(o.kind==='sweep'&&o.b===sweepType.graft&&o.r===r&&o.tg===target)o.dead=true;
        event(p,'graft',target.x,target.y,{tg:target,life:360,r,
          tick:o=>{if(target.hp<=0||!(target[key]>G.frame))o.dead=true;}});
      };
      tag(p,1,'hvT');
      if(q)tag(q,2,'paddyStrike');
      if(newly)event(p,'graft',plot.x,plot.y,{life:33,r:3});
      if(lv>=3)gainMeter(p,15,true);sfx('yl-graft');
    }},
    ylharvest:{at:10,dur:24,fn:(p,lv)=>{
      const candidates=harvestable(p), fallback=!candidates.length;
      // The fallback does not evict an established field or lend persistent mitigation.
      if(fallback)candidates.push({x:p.x,y:p.y,r:70});
      for(const o of candidates){
        event(p,'harvest',o.x,o.y,{life:26,r:harvestRange});
        for(const e of foes(p))if(live(e)&&dist(e,o)<harvestRange)
          hkHit(p,e,{dmg:lv>=2?26:20,kb:6,launch:6,el:'nature',hs:3,shake:4});
        for(const q of allies(p))if(q.hp>0&&dist(q,o)<harvestRange)healP(q,lv>=2?10:8);
        if(!fallback&&lv<3)o.life=o.t+20;
      }
      sfx('yl-thresh');
    }}
  };
  const ult={pvpStage:{
    yuanField:true,fireAt:42,recoveryAt:78,lockFrames:42+waves.at(-1)-1,
    openingOrigin:(_p,pose)=>({...pose,b:pose.face}),
    contains:(o,q)=>inAutoRange(q,o.x,o.y)&&fieldLane(o,q.x)>=0
  },tick:(p,T,fire)=>{
    if(!fire)return;
    const stage=SRC?.stage?.profile.yuanField?SRC.stage:null;
    const origin=stage?.origin;
    if(stage){
      stage.emittedFields=true;
      stage.lanes=new Map();
      for(const [uid,a] of stage.anchors)stage.lanes.set(uid,fieldLane(origin,a.x));
    }
    hkFx({kind:'fields',by:p,x:origin?.x??p.x,y:origin?.y??p.y,a:T,b:origin?.b??face(p),life:600,tick:fieldsTick,
      spent:new WeakSet(),pvpRound:stage?.round});
    sfx('yl-wheel');
  }};

  function prop(g,k,x,y,w,h,alpha=1,d=1,tilt=0,pivot=0){
    const im=art[k];if(!im?.naturalWidth||alpha<=0)return false;
    const f=Math.min(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*f,ih=im.naturalHeight*f;
    g.save();g.translate(x,y);if(d<0)g.scale(-1,1);if(tilt)g.rotate(tilt);g.globalAlpha*=alpha;
    g.drawImage(im,-iw/2,-ih*(.5+pivot),iw,ih);g.restore();return true;
  }
  function clipStreet(g){
    g.beginPath();g.rect(0,GT,W,GB-GT);g.clip();
  }
  function elliptic(g,x,y,r){g.beginPath();g.ellipse(x,y,r,r/1.8,0,0,Math.PI*2);}
  function painterLines(g,points,color,w=1.2,alpha=1){
    g.save();g.strokeStyle=color;g.lineWidth=w;g.globalAlpha*=alpha;g.lineCap='round';
    for(const ps of points){g.beginPath();g.moveTo(...ps[0]);for(let i=1;i<ps.length;i++)g.lineTo(...ps[i]);g.stroke();}g.restore();
  }
  function groundGuide(g,x,y,r,a,col){
    if(a<=0)return;
    g.save();clipStreet(g);g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=1.2;g.setLineDash([7,5]);elliptic(g,x,y,r);g.stroke();g.restore();
  }
  function drawPaddy(o){
    const a=artFade(o,8,20),elapsed=o.t,x=o.x,y=o.y,r=o.r||70,isRipe=ripe(o);
    const phase=o.b===1?1:unit(elapsed,0,grow),height=9+phase*16;
    ctx.save();clipStreet(ctx);elliptic(ctx,x,y,r);ctx.clip();
    prop(ctx,'terrain',x,y,r*2.03,r*1.20,a*.94);
    for(let i=0;i<5;i++){
      const dx=(i-2)*22,dy=(i%2?6:-9)+Math.abs(i-2)*2;
      const key=isRipe?'ripe':'seedlings';
      const lean=Math.sin(elapsed*.047+i*.8)*.14;
      prop(ctx,key,x+dx,y+dy,height*.91,height,a*(.66+i%2*.2),i%2?-1:1,lean,.42);
    }
    ctx.restore();
    groundGuide(ctx,x,y,r,a*.29,isRipe?gold:reeds);
  }
  function bankBase(o){
    // Dike footings and exact boundary stay on the ground; stems are depth sorted further below.
    const a=artFade(o,4,19),x=o.x,y=o.y;
    ctx.save();clipStreet(ctx);ctx.globalAlpha*=a*.73;
    const y0=Math.max(GT,y-endOfRow),y1=Math.min(GB,y+endOfRow);
    for(let py=y0+8;py<y1;py+=18)prop(ctx,'terrain',x,py,36,25,.9);
    ctx.restore();
    painterLines(ctx,[[[x+o.a*26,y0],[x+o.a*26,y1]]],reeds,1.1,a*.49);
  }
  function bankFront(o,ents){
    const a=artFade(o,5,19); if(a<=0)return;
    for(let i=0;i<9;i++){
      const y=o.y+(i-4)*18;
      if(y<GT||y>GB)continue;
      ents.push({y,d:()=>prop(ctx,'seedlings',o.x+(i%2?2:-3),y+2,27,36,a,i%2?-o.a:o.a,Math.sin(o.t*.05+i)*.12,.46)});
    }
  }
  function guideBlade(p,g,alpha){
    g.save();clipStreet(g);g.globalAlpha*=alpha;g.strokeStyle=gold;g.lineWidth=1.25;g.setLineDash([11,7]);
    const d=face(p),x0=p.x-d*10,x1=p.x+d*150,y0=p.y-90,y1=p.y+90;
    g.strokeRect(Math.min(x0,x1),y0,160,180);g.restore();
  }
  function seatRange(p,g){
    const L=harvestable(p);
    for(const o of L.length?L:[p])groundGuide(g,o.x,o.y,harvestRange,.69, gold);
  }
  function drawWindups(g){
    for(const p of G.players){
      if(p.cls!=='yuan')continue;
      if(p.state==='ult'&&p.t<42){
        const u=unit(p.t,0,41),x=p.x,y=p.y,d=face(p);
        prop(g,'water',x+d*(43+u*30),y-4,105,27,.67*u,d);
        for(let i=0;i<4;i++)prop(g,'seedlings',x+d*(30+i*17),y+5,17+u*9,26+u*10,.55*u,d,.14*i,.35);
      }
      if(p.state!=='cast')continue;
      if(p.cast==='ylsickle'&&p.t<10)guideBlade(p,g,.18+p.t*.041);
      if(p.cast==='ylharvest'&&p.t<10)seatRange(p,g);
    }
  }
  function grains(g,x,y,t,a,d=1){
    for(let i=0;i<8;i++){
      const j=(i-3.5)*(4+i%3*3),s=(i%2?-1:1),h=(13+i%4*11);
      prop(g,'ripe',x+d*j*t,y-4-Math.sin(t*2.95)*h,5+i%2*2,8,a*.83,s,t*s*.8);
    }
  }
  function drawSweep(o){
    const a=artFade(o,2,9),t=unit(o.t,0,o.life),d=o.a||1,x=o.x,y=o.y;
    if(o.b===sweepType.cut){
      // A real blade still follows the actor's hand; show stalks and cut grain only in the true forward lane.
      ctx.save();clipStreet(ctx);
      for(let i=0;i<5;i++){
        const yn=y+(i-2)*34;
        const xx=x+d*(28+113*ease(t));
        prop(ctx,'ripe',xx,yn-9,32,22,a*.62,d,.8+t);
        grains(ctx,xx,yn,t,a*.53,d);
      }
      ctx.restore();
    }else if(o.b===sweepType.harvest){
      groundGuide(ctx,x,y,o.r,a*.49,gold);
      prop(ctx,'basket',x+19*d,y-24,87,50,a,d,-.17+t*.34);
      grains(ctx,x+11*d,y-22,t,a,d);
    }else if(o.b===sweepType.graft){
      const xx=o.tg?.x??x,yy=(o.tg?.y??y)-(o.tg?.z||0);
      if(o.r===3){prop(ctx,'graft',x,y-29,54,62,a,1,t*.18);grains(ctx,x,y-18,t,a);}
      else {
        const settle=ease(unit(o.t,8,31));
        prop(ctx,'graft',xx+(o.r===2?27:-29)*d,yy-40+10*settle,
          25-7*settle,35-12*settle,a*(1-.31*settle),d,.2*Math.sin(o.t*.072));
      }
    }else if(o.b===sweepType.splash){
      prop(ctx,'water',x+o.a*5,y-o.z-9,46+25*t,27,a,d,-.14);
    }else if(o.b===sweepType.bind&&o.tg){
      prop(ctx,'seedlings',o.tg.x,o.tg.y-10,49,40,a,d,.16);
    }
  }
  function gate(g,x,y,size,alpha,d,opened,wobble=0){
    g.save();g.translate(x,y);if(d<0)g.scale(-1,1);if(wobble)g.rotate(wobble);
    prop(g,'sluice-door',0,-size*.16*opened,size,size,alpha);
    prop(g,'sluice',0,0,size,size,alpha);
    g.restore();
  }
  function flood(g,o){
    const remain=unit(o.life-o.t,0,24),x=o.x,y=o.y;
    if(remain<=0)return;
    for(let i=0;i<waves.length;i++){
      const age=o.t-waves[i];
      if(age < -announce||age>29)continue;
      const [lo,hi]=bounds(o,i),width=hi-lo,color=age<0?gold:sea;
      const f=age<0?unit(age,-announce,-4):1-unit(age,10,29);
      g.save();clipStreet(g);g.beginPath();g.ellipse(x,y,AUTO_TARGET_RANGE,AUTO_TARGET_RANGE/1.6,0,0,7);g.clip();
      g.beginPath();g.rect(lo,GT,width,GB-GT);g.clip();
      const gateX=o.b>0?lo+16:hi-16;
      const gutter=age<0?0:unit(age,0,15);
      for(let j=0;j<3;j++){
        const py=GT+26+j*(GB-GT-45)/2;
        gate(g,gateX,py-14,61,remain*f*.91,o.b,gutter,age<0?-.028*Math.sin(o.t*.2+j):0);
        if(age>=0)for(let k=0;k<3;k++){
          const ix=gateX+o.b*(k*width*.27+gutter*width*.33);
          prop(g,'water',ix,py-3,width*.54+25,40,remain*f*(.82-k*.14),o.b,.018*j);
        }
      }
      g.restore();
      g.save();clipStreet(g);g.beginPath();g.ellipse(x,y,AUTO_TARGET_RANGE,AUTO_TARGET_RANGE/1.6,0,0,7);g.clip();
      g.globalAlpha*=remain*f*(age<0?.63:.49);g.strokeStyle=color;g.setLineDash(age<0?[11,7]:[]);g.lineWidth=1.24;
      g.strokeRect(lo+.8,GT+1,width-1.6,GB-GT-2);g.restore();
    }
    if(o.t>=waves[0])for(const p of allies(o.by)){
      if(p.hp<=0)continue;
      const z=unit((o.t%30),0,27),a=(1-z)*remain;
      prop(g,'ripe',p.x-30,p.y-11-6*z,20,28,a*.38,-1,-.2);
      prop(g,'ripe',p.x+30,p.y-11-6*z,20,28,a*.38,1,.2);
    }
  }
  function sprite(g,p,tile,x,y,h,a=1,d=1){
    const im=SPRK.yuan?.[tile]?.naturalWidth?SPRK.yuan[tile]:SPR.yuan;
    if(!im?.naturalWidth)return false;
    const w=h*im.naturalWidth/im.naturalHeight;
    g.save();g.translate(x,y);if(d<0)g.scale(-1,1);g.globalAlpha*=a;
    g.drawImage(im,-w*.42,-h,w,h);g.restore();return true;
  }
  function pose(p){
    if(!ready()||!SPR.yuan?.naturalWidth)return false;
    const t=p.t||0;
    if(p.state==='ult'){
      if(t>=56)return false;
      sprite(ctx,p,t<34?1:2,0,0,121);
      prop(ctx,'graft',34,-61,47,57,1,1,-.18+t*.014);
      return true;
    }
    if(p.state!=='cast')return false;
    if(p.cast==='ylplant'){
      sprite(ctx,p,t<5?1:0,0,0,116);
      prop(ctx,'seedlings',18,-51,29,38,1,1,-.44+t*.12);
    }else if(p.cast==='ylsickle'){
      const slash=t<10?-1.25+t*.025:-1.03+ease(unit(t,10,19))*1.96;
      sprite(ctx,p,t<10?1:2,0,0,118);
      prop(ctx,'sickle',26+12*Math.sin(slash+.63),-57+8*Math.cos(slash),91,76,1,1,slash);
    }else if(p.cast==='ylhybrid'){
      sprite(ctx,p,t<6?1:0,0,0,118);
      prop(ctx,'graft',32,-54-7*ease(unit(t,0,8)),47,57,1,1,.14);
    }else if(p.cast==='ylharvest'){
      sprite(ctx,p,t<10?1:2,0,0,116);
      const u=(t%14)/14;
      prop(ctx,'basket',35,-36-11*Math.sin(u*Math.PI),90,51,.97,1,-.18+u*.34);
    }else return false;
    return true;
  }
  function filmF(p,c,g){
    const u=c.progress,d=face(p),x=p.x,y=p.y-p.z,weight=unit(u,0,.15)*(1-unit(u,.86,1));
    const plot=nearest(harvestable(p),p),at=!plot?p:dist(plot,p)<118?plot:null;
    // Only this little thresher/gate at the actor or his nearby plot, never a remote field/camera layer.
    g.save();
    if(at)groundGuide(g,at.x,at.y,harvestRange,weight*.37,gold);
    prop(g,'thresher',x+d*33,y-23,109,75,weight,d);
    prop(g,'ripe',x+d*(46+14*ease(u)),y-47-10*Math.sin(Math.PI*u),53,60,weight,d,-.45+.92*u);
    if(u>.42){
      const t=unit(u,.42,.93);
      prop(g,'basket',x+d*58,y-19,81,42,weight*unit(t,0,.27),d,.14);
      grains(g,x+d*45,y-38,t,weight,d);
    }
    g.restore();
  }
  function filmU(p,c,g){
    if(c.slot!=='ult')return;
    const u=c.progress,d=face(p),hold=unit(u,0,.14)*(1-unit(u,.89,1)),y=407;
    g.save();g.globalAlpha*=hold;
    const dusk=g.createLinearGradient(0,0,0,540);dusk.addColorStop(0,'#111e31');dusk.addColorStop(.44,'#435751');dusk.addColorStop(.74,'#947153');dusk.addColorStop(1,'#272935');
    g.fillStyle=dusk;g.fillRect(0,0,960,540);
    const bg=art.twilight;
    if(bg.naturalWidth){
      const k=Math.max(960/bg.naturalWidth,540/bg.naturalHeight),w=bg.naturalWidth*k,h=bg.naturalHeight*k;
      g.drawImage(bg,(960-w)/2,(540-h)/2,w,h);
    }
    // Irrigation shutters in sequence: movement only through the visible opening.
    for(let i=0;i<3;i++){
      const xx=480+d*(i-1)*236,tt=unit(u,.23+i*.12,.41+i*.12),rise=ease(tt);
      gate(g,xx,326,162,.96,d,rise,-.018*(1-rise));
      if(tt>0)for(let j=0;j<2;j++)prop(g,'water',xx+d*j*43+rise*d*51,363+j*14,238+j*25,63,tt*(.97-j*.21),d,.03);
    }
    sprite(g,p,u<.48?1:2,481+d*44,y+43,265,1,d);
    prop(g,'graft',481+d*94,y-110,88,107,1,d,.20-u*.43);
    for(let i=0;i<8;i++){
      const s=unit(u,.42+i*.018,.89);
      if(s>0)prop(g,i%2?'ripe':'seedlings',100+i*113+d*s*22,477-s*(56+i%3*16),83,104,unit(s,0,.23)*.83,d,(i%2?1:-1)*s*.78);
    }
    g.restore();
  }
  function cinemaAudio(c){
    if(!AC)return;
    if(c.slot==='beam'){
      noise(.19,.19,1580,1.15,'bandpass',.05,.14,432);
      tone('sine',208,121,.14,.12,.23,.12,.012);
      arp([680,552,391],.056,.12,.14,'triangle',.40,.13);
      noise(.19,.18,3170,.94,'bandpass',.44,.12,1260);
    }else{
      tone('sine',134,81,.78,.16,.04,.20,.054);
      for(let i=0;i<3;i++)noise(.37,.16,505+i*170,1.25,'bandpass',.37+i*.19,.15,1240+200*i);
      arp([262,330,392,523],.105,.22,.13,'triangle',.46,.15);
    }
  }
  function install(){
    // Yuan’s existing casts were missing from player snapshots. Append them without shifting a released id.
    for(const [id] of CLASSES.yuan.sk)if(!CST.includes(id))CST.push(id);
    Object.assign(HERO_SFX,{
      'yl-basic-flick':()=>{noise(.051,.13,2245,1.24,'bandpass');tone('triangle',468,290,.057,.11);},
      'yl-basic-sweep':()=>{noise(.134,.21,1070,1.34,'bandpass');tone('triangle',365,115,.102,.140);},
      'yl-basic-hit':()=>{tone('triangle',587,234,.067,.20);noise(.049,.16,1840,1.19,'bandpass');},
      'yl-basic-heavy':()=>{tone('sine',158,66,.119,.25);tone('triangle',532,221,.078,.14);noise(.085,.29,1300,1.23,'bandpass');},
      'yl-basic-guard':()=>{tone('triangle',779,550,.070,.19);noise(.051,.20,3820,1.30,'highpass');},
      'yl-basic-shield':()=>{tone('sine',865,574,.094,.18);tone('triangle',521,317,.095,.085,.018);},
      'yl-seed':()=>{noise(.13,.20,1730,1.25,'bandpass',0,.10,560);tone('triangle',292,180,.15,.16,.015,.08);},
      'yl-bank':()=>noise(.17,.16,828,1.24,'bandpass',0,.10,244),
      'yl-sickle':()=>{noise(.145,.28,3170,.95,'bandpass',0,.072,1800);tone('triangle',735,461,.10,.085,.012,.056);},
      'yl-graft':()=>arp([302,453,679],.037,.15,.14,'sine'),
      'yl-thresh':()=>{noise(.22,.24,2730,1.47,'bandpass',0,.12,940);tone('triangle',202,112,.17,.16,.03,.12);},
      'yl-wheel':()=>{tone('sine',139,98,.40,.18,0,.18);noise(.17,.15,650,1.64,'bandpass',.04,.12,265);},
      'yl-gate':()=>{noise(.28,.24,762,1.36,'bandpass',0,.15,1080);tone('triangle',209,98,.20,.18,.025,.12);}
    });
    HERO_ACT_POSE.yuan=pose;
    CINE_PROFILE.yuan={beam:.88,ult:1.64};
    CINE_F_LOCAL.yuan=filmF;
    CINE_ART.yuan=filmU;
    filmU.sound=cinemaAudio;
    for(const [en,cn] of translations){I18N.s[en]=cn;I18N_LC.set(en.toLowerCase(),cn);}
  }
  const rPvp='Restore 3.12 HP to yourself and one ally; prefer an ally on your paddy. Ripen one nursery; next hits +50% / +15%.';
  const fPvp='Thresh ripe paddies to damage foes and heal allies for 2.08 HP per paddy. If none are ripe, only thresh at your feet.';
  const translations=[
    [kit.ud,'\u4f9d\u5e8f\u5f00\u542f\u4e09\u6761\u6c34\u6e20\u3002PvP \u5728\u5f00\u62db\u65f6\u56fa\u5b9a\u5404\u6392\u76ee\u6807\uff0c\u540e\u7eed\u4e0d\u8865\u6293\u3002\u5404\u6392\u7ed3\u7b97\u4e00\u6b21\uff0c\u7981\u9522\u7b26\u5408\u6761\u4ef6\u7684\u666e\u901a\u654c\u4eba 1.5 \u79d2\uff1b\u4f60\u4e0e\u961f\u53cb\u6301\u7eed\u56de\u8840 10 \u79d2\u3002'],
    [kit.sig.desc,'站定 1 秒培育一块稻田，最多五块。2 秒后成熟。田内友方所受伤害降低 15%。'],
    [kit.sig.descPve,'站定 1 秒培育一块稻田，最多五块；2 秒后成熟。田内友方减伤 15%，每秒回复 0.65% 最大生命。'],
    [kit.sig.descPvp,'站定 1 秒培育一块稻田，最多五块；2 秒后成熟。田内友方减伤 15%，每秒回复 0.26% 最大生命。'],
    [kit.sk[0][4],'后撤并升起秧苗田埂。敌人可跳过或绕过两端。'],
    [kit.sk[1][4],'挥动镰刀，扫过身前标出的整条窄田垄。'],
    [kit.sk[2][4],'治疗自己和一名队友，并让一块育秧田立即成熟。'],
    [kit.sk[3][4],'给成熟稻田脱粒，伤敌并治疗附近友军。没有成熟稻田时改在脚下脱粒。'],
    [kit.sk[0][6][0],'后撤 160；地面敌人 4 秒内无法从正面穿过田埂'],
    [kit.sk[0][6][1],'田埂持续 6 秒'],
    [kit.sk[0][6][2],'田埂下同时开始育秧'],
    [kit.sk[1][6][0],'对该垄所有敌人造成 16 点基础伤害'],
    [kit.sk[1][6][1],'基础伤害提高到 20'],
    [kit.sk[1][6][2],'击倒对手，并在此垄开始育秧'],
    [kit.sk[2][6][0],'各回复 7.8 生命，优先田内队友；下一击分别增加 50% 和 15%'],
    [kit.sk[2][6][1],'各回复 10.4 生命'],
    [kit.sk[2][6][2],'回复 15 能量'],
    [kit.sk[3][6][0],'每块成熟稻田造成 20 点基础伤害并回复 5.2 生命'],
    [kit.sk[3][6][1],'每块成熟稻田造成 26 点基础伤害并回复 6.5 生命'],
    [kit.sk[3][6][2],'收割后保留成熟稻田'],
    [kit.tips[0],'先在安全位置育秧，别站着等对手来。'],
    [kit.tips[1],'对育秧田使用杂交优势，就可以提前开镰。'],
    [kit.tips[2],'\u6c34\u95f8\u4f9d\u5e8f\u6253\u5f00\uff1bPvP \u5f00\u62db\u5373\u56fa\u5b9a\u671d\u5411\u548c\u6bcf\u6392\u76ee\u6807\u3002'],
    [rPvp,'自己与一名队友各恢复 3.12 生命，优先田内队友；一块育秧田提前成熟，两人的下一击分别增加 50% 和 15%。'],
    [fPvp,'给成熟稻田脱粒，伤及附近敌人，每块为范围内友方恢复 2.08 生命。没有成熟田时只在脚下脱粒。']
  ];
  return {kit,casts,ult,ready,basicFrame,prewarmBasic,install,bankFront,drawPaddy,bankBase,drawWindups,drawSweep,flood,rPvp,fPvp};
})();
