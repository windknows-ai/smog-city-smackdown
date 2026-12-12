'use strict';

// Existing zy-* kinds remain in their original network slots. z distinguishes
// the painted phases; recipient links travel through the existing tg field.
(()=>{
  const assets={acts:new Image(),props:new Image()};
  assets.acts.src='fx/zy-acts.webp';assets.props.src='fx/zy-props.webp';
  const modes={signal:10,ration:11,quilt:12,rags:13,camp:14,muster:15,receipt:16,tally:17};
  const beats={camp:[39,112],muster:[33,89,145]};
  const unit=x=>Math.max(0,Math.min(1,x)),smooth=x=>{const t=unit(x);return t*t*(3-2*t);};
  const has=key=>!!(assets[key].complete&&assets[key].naturalWidth);
  const ready=()=>has('acts')&&has('props');
  function paint(g,key,i,x,y,size,alpha=1,tilt=0,face=1,squash=1){
    if(size<=0||alpha<=0||!has(key))return false;
    const im=assets[key],sw=im.naturalWidth/(key==='acts'?12:9),sh=im.naturalHeight;
    const s=size/sh,w=sw*s;
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(face,squash);
    g.globalAlpha*=unit(alpha);g.drawImage(im,i*sw,0,sw,sh,-w/2,-size,w,size);g.restore();return true;
  }
  const buildings=new Image();buildings.src='fx/zy-granary.webp';
  const flare=new Image();flare.decoding='async';flare.src='fx/zy-flare.webp';
  const buildingCells=[[0,5,674,618],[684,65,562,547],[36,684,574,536],[721,632,517,631]];
  function building(g,i,x,y,h,a=1,d=1,tilt=0){
    if(!buildings.naturalWidth||h<=0||a<=0)return;
    const [sx,sy,sw,sh]=buildingCells[i],w=h*sw/sh;
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(d,1);g.globalAlpha*=a;g.imageSmoothingQuality='high';
    g.drawImage(buildings,sx,sy,sw,sh,-w*.5,-h,w,h);g.restore();
  }
  function campPrelude(g,t,x,y,d,a=1,size=1){
    const unload=smooth((t-.4)/.42),appear=smooth((t-.06)/.55),xx=x+d*(68+29*unload)*size;
    if(!appear)return;
    const base=y+2+6*(1-appear)*size,h=(65+12*unload)*size;
    // Reveal the actual pavilion from its footprint, then open the shutter by
    // crossfading to the matching painted supply stall; the chest stays in front.
    g.save();g.beginPath();g.rect(xx-74*size,base-h*appear,148*size,h*appear+3*size);g.clip();
    building(g,0,xx,base,h,a*appear*(1-unload),d);
    building(g,1,xx,base,h,a*appear*unload,d);
    g.restore();
    building(g,2,xx+33*d*size,base+5,27*unload*size,a*unload,d,.025*d);
    building(g,3,xx+30*d*size,base+4,44*unload*size,a*unload*.85,d,.033*Math.sin(t*11));
  }
  const ownsShield=e=>has('props')&&e.barrier>0&&G.hk?.some(o=>o.kind==='zy-banner'&&o.z===modes.quilt&&o.tg===e&&!o.dead);
  const basics={},specs={L1:['jab',.45,119],L2:['sweep',.43,124],H:['heavy',.47,109],HC:['heavy',.47,109]};
  function warmBasics(){return ['jab','sweep','heavy'].map(k=>basics[k]||=sharedArt('spr/yuanzhang-'+k+'.webp')).every(im=>im.naturalWidth);}
  function basicFrame(p){
    const a=p.atk,b=specs[a?.id],im=b&&basics[b[0]];
    return p.state==='atk'&&im?.naturalWidth&&p.t>=a.a0&&p.t<=a.a1+3?[im,b[1],b[2]]:null;
  }
  globalThis.ZHU_ART={basicFrame,warmBasics,paint,ready,ownsShield,modes,beats,building,campPrelude};
  (globalThis.SMOG_DEBUT ||= []).push({roster:[],install(){
    const oldCamp=HKD['zy-camp'].draw, oldBanner=HKD['zy-banner'].draw;
    delete DEBUT_FIELD_PAINT['zy-camp'];delete DEBUT_FIELD_PAINT['zy-banner'];
    const body={
      zySignal:[0,1,8,16,106,109],zyRation:[2,3,5,14,105,106],zyBanner:[4,5,5,14,106,112],
      zyCamp:[6,7,11,21,106,108],ultimate:[8,9,42,66,113,116],
    };
    HERO_ACT_POSE.yuanzhang=p=>{
      const a=body[p.state==='ult'?'ultimate':p.cast];
      if(!a||p.t>=a[3])return false;
      const strike=p.t>=a[2],h=a[strike?5:4];
      return paint(ctx,'acts',a[strike?1:0],0,0,h,1);
    };
    const signatures=HKQ.find(([id])=>id==='yuanzhang')?.[1].sig;
    if(signatures){
      signatures.authoredCastPulse=(p,ult)=>ready()&&(ult||!!body[p.cast]);
      signatures.ownsShieldPaint=ownsShield;
      const hit=signatures.hit;
      signatures.hit=(p,e,a,d,b)=>{
        const prev=p.sigK;hit(p,e,a,d,b);
        if(p.sigK===prev)return;
        const recipient=team(p)[0]||p;
        if(p.sigK%4===0){
          emit('zy-banner',modes.tally,p,{x:p.x,y:p.y,tg:recipient,life:20,a:p.face});
          sfx('zy-tally');
        }
      };
    }
    const sound={
      'zy-fuse':()=>{noise(.18,.16,2200,2,'bandpass',0,.05,3800);tone('sine',654,935,.20,.14,0,.025);},
      'zy-flare':()=>{noise(.15,.32,1560,1.18,'bandpass',0,.09,385);tone('triangle',241,94,.19,.20,.016,.024);},
      'zy-basket':()=>{noise(.10,.19,1050,1.3,'bandpass',0,.055,460);arp([519,702,792],.035,.10,.12,'sine',.07,.18);},
      'zy-cloth':()=>{noise(.23,.21,790,1.1,'bandpass',0,.06,2040);tone('triangle',180,96,.145,.16,.12,.05);},
      'zy-seam':()=>{noise(.18,.28,3050,1.3,'bandpass',0,.025,760);},
      'zy-crate':()=>{tone('triangle',139,79,.22,.23,0,.14);noise(.14,.35,500,.8,'bandpass',.015,.10,225);},
      'zy-cart':()=>{noise(.15,.26,900,2.1,'bandpass',0,.085,360);noise(.10,.27,670,.9,'bandpass',.09,.10,140);},
      'zy-gong':()=>{tone('triangle',299,235,.39,.29,0,.14);tone('sine',803,799,.28,.15,.02,.17);},
      'zy-wheel':()=>{noise(.26,.32,483,1.3,'bandpass',0,.09,265);tone('triangle',124,69,.2,.18,.11,.09);},
      'zy-tally':()=>{arp([451,604],.044,.07,.10,'triangle',0,.09);},
    };
    Object.assign(HERO_SFX,sound);
    const inArea=(x,y,q,r,ry)=>Math.hypot((q.x-x)/r,(q.y-y)/ry)<=1;
    const team=p=>allies(p).filter(q=>q!==p&&q.hp>0&&inArea(p.x,p.y,q,230,115))
      .sort((a,b)=>targetDistance(p,a)-targetDistance(p,b));
    const ahead=(p,d)=>clamp(p.x+p.face*d,30,W-30);
    const emit=(kind,z,by,opts)=>hkFx({kind,z,by,...opts});
    const c=(o,i,x,y,h,a=1,angle=0,face=o.a<0?-1:1,squash=1)=>paint(ctx,'props',i,x,y,h,a,angle,face,squash);
    function stroke(color,w,pts){
      ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);
      ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
    }
    function scatter(x,y,age,count,color,width=30){
      if(age<0||age>15)return;
      const t=age/15;ctx.save();ctx.globalAlpha*=1-t;ctx.fillStyle=color;
      for(let i=0;i<count;i++){
        const u=(2*(i%7)/6-1)*width*t,v=-Math.sin(t*Math.PI)*(5+i%4*5);
        ctx.fillRect(x+u,y+v+(i%3)*3,2+i%3,1+i%2);
      }
      ctx.restore();
    }
    const fieldX=o=>Math.max(12,o.r-16+(G.pvp?PT.w*.4:0));
    function rim(o,a,color,r=fieldX(o),ry=o.b){
      ctx.save();ctx.globalAlpha*=a;ctx.setLineDash([6,5]);ctx.strokeStyle=color;ctx.lineWidth=1.4;
      ctx.beginPath();ctx.ellipse(o.x,o.y,r,ry,0,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    HKD['zy-camp'].draw=o=>{
      if(!has('props'))return oldCamp(o);
      const {x,y,t}=o,dt=o.life-t,f=artFade(o,4,12);
      if(o.z===modes.signal){
        const age=t-24, charge=unit(t/24);
        rim(o,(age<0?.45+.43*charge:.63*(1-unit(age/9)))*f,'#f2b75c');
        const a=age<0?f:(1-unit(age/14))*f;
        const landing=smooth(t/8),d=o.a<0?-1:1;
        c(o,0,x-d*(1-landing)*93,y-(1-landing)*49,62,a,d*(.39-.45*landing));
        ctx.save();ctx.globalAlpha*=a;ctx.fillStyle='#ffc174';
        ctx.fillRect(x-19,y-6,38*charge,2.5);
        if(age>=0&&age<14&&flare.naturalWidth){
          const h=63*(1-.35*unit(age/14)),w=h*flare.naturalWidth/flare.naturalHeight;
          ctx.translate(x,y);ctx.scale(d,1);ctx.drawImage(flare,-w*.45,-h,w,h);
        }
        ctx.restore();return;
      }
      if(o.z!==modes.camp&&o.z!==modes.muster)return oldCamp(o);
      const ultimate=o.z===modes.muster,d=o.a<0?-1:1,clock=ultimate?beats.muster:beats.camp,R=fieldX(o);
      const rise=smooth(t/12)*smooth(dt/13),next=clock.find(n=>n>=t),ago=t-clock.filter(n=>n<=t).at(-1);
      // Do not use the healing boundary as the attack boundary.
      rim(o,f*.30,'#a8b777',o.r,o.b);
      if(next!==undefined){const amp=unit(1-(next-t)/18);if(amp>0)rim(o,f*(.21+.63*amp),'#efae67');}
      const hubX=x-d*R*.36;
      const base=y+o.b*.19+17*(1-rise),op=smooth((t-12)/22);
      building(ctx,0,hubX,base,(ultimate?108:86)*rise,f*(1-op),d);
      building(ctx,1,hubX,base,(ultimate?108:86)*rise,f*op,d);
      building(ctx,3,hubX-R*.36*d,base+1,(ultimate?68:49)*op,f*.82,d,.035*Math.sin(t*.17));
      c(o,ultimate?8:5,hubX-d*R*.25,y+o.b*.43,(ultimate?51:47)*rise,f*.82,d*.05);
      if(t%30<13&&t>=30){
        const k=1-unit(t%30/13);
        scatter(hubX,y+o.b*.29,15*(1-k),9,'#d4cf84',Math.max(22,R*.26));
      }
      for(let i=0;i<clock.length;i++){
        const delta=t-clock[i];if(delta< -15||delta>18)continue;
        const shift=smooth((delta+15)/26),a=smooth((delta+15)/7)*(1-smooth((delta-6)/12));
        if(ultimate){
          const k=[-.68,0,.68][i],rx=x+k*R+Math.sin(shift*Math.PI)*R*.11,ry=y+o.b*(.56-shift*.99);
          c(o,[4,7,6][i],rx,ry,69,a*.93, d*(.14-.25*shift),d);
          if(delta>=0)scatter(rx,ry,delta,16,'#f1be80',R*.32);
        }else{
          const sign=(i===0?1:-1)*d,rx=x+sign*R*(shift*1.48-.74),ry=y+o.b*(i===0?.17:-.21);
          c(o,4,rx,ry,58,a*.95,sign*.06,sign);
          if(delta>=0)scatter(rx,ry,delta,12,'#efb573',R*.36);
        }
      }
      if(Number.isFinite(ago)&&ago<=8){
        ctx.save();ctx.globalAlpha*=f*(1-ago/9)*.78;
        const b=o.b*.51;
        for(const s of [-1,1])stroke(ultimate?'#f3ce88':'#e9b26e',1.4,[x+s*R*.08,y,x+s*R*.32,y-b*.32,x+s*R*.72,y+b*s*.18]);
        ctx.restore();
      }
    };
    HKD['zy-banner'].draw=o=>{
      if(!has('props'))return oldBanner(o);
      const q=o.tg,dir=o.a<0?-1:1,a=artFade(o,3,9),x=q?.x??o.x,y=q?q.y-q.z:o.y;
      if(o.z===modes.ration||o.z===modes.receipt){
        const self=q===o.by,progress=smooth(o.t/12);
        const sx=self?x:o.x,sy=self?y:o.y;
        const ax=sx+(x-sx)*progress,ay=sy+(y-sy)*progress+18-45*Math.sin(progress*Math.PI);
        c(o,1,ax,ay-17,46,a,.08*dir*(1-progress));
        scatter(x,y-32,o.t-8,6,'#dbeaa0',19);return;
      }
      if(o.z===modes.quilt){
        if(!q||q.hp<=0||q.barrier<=0)return;
        const open=smooth(o.t/8),power=unit(o.b),d=q.face||dir;
        c(o,2,x+d*8,y-38,99,a*(.55+.40*power),d*(.19+Math.sin(o.t*.19)*.04),d,.65+.35*open);
        if(power<.78){
          ctx.save();ctx.globalAlpha*=a*(1-power)*.71;
          stroke('#722e29',2,[x+d*15,y-77,x+d*5,y-69,x+d*12,y-61,x+d*2,y-54]);ctx.restore();
        }
        return;
      }
      if(o.z===modes.rags){
        for(const sign of [-1,1])c(o,2,x+sign*(7+o.t),y-32+o.t*.92,30,a,sign*o.t*.12,sign,.50);
        return;
      }
      if(o.z===modes.tally){
        const u=smooth(o.t/13);
        const ax=o.x+(x-o.x)*u,ay=o.y+(y-o.y)*u-58-32*Math.sin(u*Math.PI);
        ctx.save();ctx.translate(ax,ay);ctx.rotate(u*dir*.42);ctx.globalAlpha*=a;
        for(let i=0;i<4;i++){
          ctx.fillStyle=i%2?'#b0824f':'#f4c67e';ctx.fillRect(-9+i*4,-6+i%2,3,11);
        }
        ctx.restore();return;
      }
      oldBanner(o);
    };
    const shields=new WeakMap();
    function quilt(p,q,n,life){
      if(!q||q.hp<=0||q.barrier>n||(q.barrier===n&&q.barrierT>=life))return;
      q.barrier=n;q.barrierT=life;
      const previous=shields.get(q);if(previous)previous.dead=true;
      const o=emit('zy-banner',modes.quilt,p,{tg:q,x:q.x,y:q.y-q.z,r:n,b:1,life,a:p.face,tick:o=>{
        const target=o.tg;
        if(!target||target.hp<=0||target.barrier>o.r||target.barrierT>o.life-o.t+2){o.dead=true;return;}
        if(target.barrier<=0){
          o.dead=true;
          if(target.barrierT>0){emit('zy-banner',modes.rags,o.by,{x:target.x,y:target.y-target.z,life:16,a:target.face});sfx('zy-seam');}
          return;
        }
        o.b=unit(target.barrier/o.r);
      }});
      shields.set(q,o);
    }
    function heal(p,q,value,travel,pulse){
      const amount=healP(q,value,pulse);
      if(amount>=.5&&q.isP)emit('zy-banner',travel?modes.ration:modes.receipt,p,{
        x:travel?p.x:q.x,y:travel?p.y-p.z:q.y-q.z,tg:q,life:travel?21:14,a:p.face
      });
    }
    const atk=(dmg,more={})=>({dmg,el:'steel',...more});
    HK.zySignal={at:8,dur:17,fn:(p,l)=>{
      emit('zy-camp',modes.signal,p,{x:ahead(p,160),y:p.y,r:l>=2?125:103,b:42,life:45,a:p.face,tick:o=>{
        if(o.t===24){hkArea(o.by,o.x,o.y,o.r-16,atk(12+3*l,{knockdown:l>=3}),null,42);sfx('zy-flare');}
      }});
      sfx('zy-fuse');
    }};
    HK.zyRation={at:5,dur:16,fn:(p,l)=>{
      heal(p,p,l>=2?18:14,true);const a=team(p);
      if(a[0])heal(p,a[0],l>=2?18:14,true);
      if(l>=3&&a[1])heal(p,a[1],10,true);
      sfx('zy-basket');
    }};
    HK.zyBanner={at:5,dur:16,fn:(p,l)=>{
      const n=G.pvp?7:8+3*l,life=l>=3?200:150;
      quilt(p,p,n,life);quilt(p,team(p)[0],n,life);sfx('zy-cloth');
    }};
    const MUSTER_R=230,MUSTER_Y=76,MUSTER_AHEAD=70;
    function camp(p,r,lv,ultimate=false){
      const stage=ultimate&&G.pvp?p.ultTok?.stage:null,origin=stage?.origin||p;
      const x=ahead(origin,ultimate?MUSTER_AHEAD:103),ry=ultimate?MUSTER_Y:58,life=ultimate?185:181;
      emit('zy-camp',ultimate?modes.muster:modes.camp,p,{x,y:origin.y,r,b:ry,life,a:origin.face,tick:o=>{
        if(o.t>0&&o.t%30===0)for(const q of allies(o.by))
          if(inArea(o.x,o.y,q,o.r,o.b))heal(o.by,q,ultimate?(G.pvp?5:8):4,false,o);
        if((ultimate?beats.muster:beats.camp).includes(o.t)){
          hkArea(o.by,o.x,o.y,o.r-16,atk(ultimate?19+lv*3:11+lv*3,{ult:ultimate,noMeter:ultimate,hs:2}),null,o.b);
          sfx(ultimate?'zy-wheel':'zy-cart');
          // Release pose on the first camp strike; subsequent strikes keep only opening eligibility.
          if(stage&&o.t===beats.muster[0])closeUltStage(o.by);
        }
      }});
    }
    HK.zyCamp={at:11,dur:23,fn:(p,l)=>{camp(p,l>=2?185:153,l);sfx('zy-crate');}};
    HULT.yuanzhang={pvpStage:{fireAt:42,recoveryAt:78,lockFrames:75,contains:(o,q)=>{
      const dx=(q.x-ahead(o,MUSTER_AHEAD))/(MUSTER_R-16+fw(q)*.4),dy=(q.y-o.y)/MUSTER_Y;
      return dx*dx+dy*dy<=1;
    }},tick:(p,T,fire)=>{if(fire){camp(p,MUSTER_R,T,true);sfx('zy-gong');}}};
  }});
})();