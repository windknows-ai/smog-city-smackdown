'use strict';
const BRUCE_ART=(()=>{
  const assets={};
  for(const key of ['pose-step','pose-chamber-punch','pose-punch','pose-guard','pose-deflect','pose-counter','pose-spring','pose-knee',
    'pose-side','pose-hook','pose-heel','pose-finish','foot-sweep','compression','impact','redirect','water','rise','heel-fan','palm-impact',
    'slate','dragon-ink','rim-light','finish-cut']){
    const im=new Image();im.decoding='async';im.src='fx/bruce-v2-'+key+'.webp';assets[key]=im;
  }
  const READY=()=>Object.values(assets).every(i=>i.naturalWidth>0);
  const lim=v=>Math.max(0,Math.min(1,v)),u=(v,a,b)=>lim((v-a)/(b-a));
  const ease=(v,a,b)=>{const n=u(v,a,b);return n*n*(3-2*n);};
  const fade=(o,a=3,b=7)=>Math.min(lim(o.t/a),lim((o.life-o.t)/b));
  const n=(x,d=1)=>Math.sign(x)||d;
  const paper='#f7dfaa';
  const F={chamber:1,punch:2,eHit:3,step:10,stepHit:11,guard:16,redirect:17,retaliate:18,kick:30};
  const kickKeys=['pose-knee','pose-side','pose-hook','pose-knee','pose-side','pose-hook','pose-heel'];
  const fit=(g,key,x,y,bw,bh,a=1,d=1,rot=0,ax=.5,ay=.5)=>{
    const im=assets[key];if(!im?.naturalWidth||a<=0||bw<=0||bh<=0)return false;
    const k=Math.min(bw/im.naturalWidth,bh/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;
    g.save();g.globalAlpha*=lim(a);g.translate(x,y);if(rot)g.rotate(rot);if(d<0)g.scale(-1,1);
    g.drawImage(im,-w*ax,-h*ay,w,h);g.restore();return true;
  };
  const actors={
    'pose-step':[.55,95],'pose-chamber-punch':[.51,118],'pose-punch':[.49,116],
    'pose-guard':[.53,117],'pose-deflect':[.48,117],'pose-counter':[.47,109],
    'pose-spring':[.59,93],'pose-knee':[.38,116],'pose-side':[.40,113],
    'pose-hook':[.49,95],'pose-heel':[.46,82],'pose-finish':[.49,107],
  };
  function figure(g,key,ox=0,oy=0,r=0,alpha=1,d=1){
    const [ax,h]=actors[key];return fit(g,key,ox,oy,185,h,alpha,d,r,ax,.993);
  }
  function owned(o,p){return o.by===p||(o.by?.uid===p.uid&&o.by.idx===p.idx);}
  function latest(p,kind,match){
    const a=G.hk||[];
    for(let i=a.length-1;i>=0;i--)if(a[i].kind===kind&&owned(a[i],p)&&match(a[i]))return a[i];
  }
  function cueActor(p,cue){
    if(!cue||p.idx!==cue.player||p.uid!==cue.uid)return p;
    return {...p,bruceCue:cue,state:cue.slot==='beam'?'cast':'ult',cast:cue.slot==='beam'?cue.skill:p.cast,
      t:1,vx:0,vy:0,lean:0,spinA:0,inv:0,kfKey:undefined,kfFrom:undefined,kfAt:-9999};
  }
  function ownsImmune(p){
    return READY()&&(p.state==='ult'||Boolean(latest(p,'inch',o=>o.b===F.guard||o.b===F.redirect||
      (o.b===F.step&&p.state==='cast'&&p.cast==='blstep'&&p.t<13))));
  }
  function counterActive(p){return Boolean(assets['pose-deflect'].naturalWidth&&latest(p,'inch',o=>o.b===F.redirect));}
  function kickHeight(beat,last){return last?53:[69,81,61][beat%3];}
  const basicKeys={L1:'pose-punch',L2:'pose-deflect',L3:'pose-side',H:'pose-heel',HC:'pose-hook'};
  const basicKey=p=>p.state==='atk'&&!p.atk?.air ? basicKeys[p.atk?.id] : null;
  function basicPose(g,p){
    const key=basicKey(p);if(!key||!assets[key]?.naturalWidth)return false;
    const {a0,a1}=p.atk,t=p.t;
    const prep=key==='pose-side'||key==='pose-heel'||key==='pose-hook'?'pose-spring':'pose-chamber-punch';
    return figure(g,t<a0?prep:t<=a1+4?key:'pose-guard');
  }
  function basicTrail(g,p){
    const key=basicKey(p);if(!key||p.t<p.atk.a0||p.t>p.atk.a1+3)return;
    const feet=['L3','H','HC'].includes(p.atk.id),low=p.atk.id==='H';
    fit(g,feet?'foot-sweep':'water',p.x+p.face*(feet?53:43),p.y-p.z-(low?43:67),feet?72:52,feet?35:31,
      .55*(1-u(p.t,p.atk.a0,p.atk.a1+4)),p.face);
  }
  function body(g,p){
    if(p.hp<=0)return false;
    const t=p.t||0;let k='',r=0,x=0,y=0;
    if(p.bruceCue){
      const c=p.bruceCue,v=c.progress,slow=c.reducedMotion;
      if(c.slot==='beam'){
        k=v<.44?'pose-guard':v<.76?'pose-spring':'pose-knee';
        r=slow?0:.06*(ease(v,.18,.67)-ease(v,.72,1));y=v>.76?-4:0;
      }else{
        k=v<.33?'pose-deflect':v<.62?'pose-step':v<.82?'pose-chamber-punch':'pose-finish';
        r=slow?0:(v<.68?.065:-.05)*Math.sin(v*Math.PI);x=7*ease(v,.67,.89);
      }
    }else if(p.state==='ult'){
      const e=latest(p,'duel',o=>o.a>=1&&o.t<13);
      if(e?.a===2)k='pose-finish';
      else if(e)k=e.r&2?'pose-punch':'pose-counter';
      else k=t<14?'pose-guard':t<32?'pose-chamber-punch':t<43?'pose-step':'pose-deflect';
      r=e?-.065+.11*u(e.t,1,7):-.055+.085*u(t,1,44);
    }else if(!['down','hurt','held','getup','throw','grab','atk'].includes(p.state)){
      const c=latest(p,'inch',o=>o.b===F.redirect&&o.t<16);
      if(c){
        k=c.t<6||!c.r?'pose-deflect':'pose-counter';r=-.095+.14*ease(c.t,4,12)*Math.sign(c.r||1);
      }else if(p.state==='cast'){
        if(p.cast==='blstep'){k='pose-step';r=-.15+.24*ease(t,2,9);y=-3*Math.sin(Math.PI*u(t,1,13));}
        if(p.cast==='blinch'){k=t<14?'pose-chamber-punch':'pose-punch';r=t<14?-.08*ease(t,1,13):.12*(1-ease(t,15,27));}
        if(p.cast==='blparry'){k='pose-guard';r=-.054+.08*ease(t,2,14);}
        if(p.cast==='blfury'){
          const o=latest(p,'inch',a=>a.b>=F.kick&&a.t<12);
          k=o?(o.r>=2?'pose-heel':kickKeys[o.b-F.kick]):'pose-spring';
          r=o?-.16+.22*u(o.t,1,10):.06;y=o&&o.r>=2?-3:0;
        }
      }else if((p.state==='idle'||p.state==='walk')&&latest(p,'inch',o=>o.b===F.guard))k='pose-guard';
    }
    return k?figure(g,k,x,y,r):false;
  }
  function strikeLife(p,e,dir,b,life=13,zFactor=.55){
    const h=e.isP?112:fh(e),x=e.x-dir*fw(e)*.31,y=e.y-e.z-h*zFactor;
    return stage(p,b,x,y,{a:dir,tg:e,life});
  }
  function stage(p,b,x,y,opt={}){return hkFx({kind:'inch',by:p,x,y,z:p.z||0,a:p.face||1,b,life:18,...opt});}
  function vitality(e){return e.hp+(e.barrier||0)+(e.tileHp||0);}
  function stroke(g,x1,y1,x2,y2,color,a,width=1,dash=[]){
    if(a<=0)return;
    g.save();g.strokeStyle=color;g.globalAlpha*=a;g.lineWidth=width;g.setLineDash(dash);
    g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.restore();
  }
  function roadGuide(g,x,y,d,r,a){
    if(a<=0)return;
    const end=x+d*r;
    g.save();g.beginPath();g.rect(0,GT,W,GB-GT);g.clip();
    stroke(g,x,y-36,end,y-36,paper,a,1.2,[6,7]);
    stroke(g,x,y+36,end,y+36,paper,a,1.2,[6,7]);
    stroke(g,end,y-36,end,y+36,paper,a,1.2,[3,5]);
    g.restore();
  }
  function stepTrace(g,o){
    const dx=o.x-o.px,dy=o.y-o.py,d=n(dx,o.a),a=fade(o,2,10),dist=Math.hypot(dx,dy);
    const count=Math.max(1,Math.min(5,Math.ceil(dist/71)));
    for(let i=0;i<count;i++){
      const k=(i+1)/(count+1),w=Math.min(100,Math.max(34,dist*.66));
      fit(g,'foot-sweep',o.px+dx*k-d*o.t*.4,o.py+dy*k,w,23,a*(.28+.56*k),d,Math.atan2(d*dy,Math.max(1,Math.abs(dx)))*.53);
    }
    fit(g,'foot-sweep',o.x-d*(10+o.t),o.y+1,63,21,a*.76,d);
    return true;
  }
  function punch(g,o){
    const t=o.t,a=fade(o,1,10),d=n(o.a),y=o.y-o.z-64,r=o.r||260,x=o.x;
    const eta=ease(t,0,3);
    g.save();g.beginPath();g.rect(d>0?x:x-r,y-58,r,112);g.clip();
    // A single pressure line starts at the fist, then skims the actual lane. No repeated damage or padded range.
    fit(g,'slate',x+d*r*(.30+.18*eta),y+8,r*(.65+.33*eta),53,a*.51,d,-d*.025);
    fit(g,'compression',x+d*(40+(r-114)*eta),y-1,161,57,a*.83,d,.025*d);
    fit(g,'water',x+d*(28+eta*r*.32),y+1,82,49,a*.53,d,-d*.09);
    g.restore();
    roadGuide(g,x,o.y,d,r,a*.36);
    return true;
  }
  function guard(g,o){
    const p=o.by;if(!p||p.hp<=0)return true;
    const a=fade(o,2,7),x=p.x,y=p.y-p.z,d=p.face||1;
    fit(g,'redirect',x+d*29,y-67,51,44,a*.52,d,-d*.85);
    fit(g,'water',x+d*(23+2*Math.sin(o.t*.25)),y-54,31,20,a*.33,d,-d*.1);
    return true;
  }
  function bend(g,o){
    const a=fade(o,1,11),f=u(o.t,0,14),d=n(o.a),x=o.x,y=o.y-o.z;
    fit(g,'redirect',x+d*(31+12*f),y-66-19*f,101+22*f,72,a*.91,d,-d*(.69+.47*f));
    fit(g,'water',x+d*(21+13*f),y-62-12*f,55+16*f,41,a*.76,d,-d*.36);
    return true;
  }
  function kick(g,o){
    const m=o.b-F.kick,d=n(o.a),f=u(o.t,0,10),aa=fade(o,1,8),last=o.r>=2,contact=o.r%2===1;
    const x=o.x,y=o.y-o.z,kind=last?'heel-fan':m%3===0?'rise':m%3===1?'heel-fan':'foot-sweep';
    // Live force follows the real body/foot at the authoritative pulse; target flash only on contact.
    const xf=last?42:m%3===0?32:m%3===1?43:34;
    fit(g,kind,x+d*(xf+9*f),y-kickHeight(m,last),last?106+28*f:68+17*f,last?63:42,aa*(last?.96:.78),d,
      d*(last?-.36:m%3===0?-.43:m%3===1?-.08:.31));
    if(last){
      fit(g,'slate',x+d*(12+17*f),o.y+4,126+35*f,34,aa*.69,d);
      fit(g,'rise',x+d*54,y-52,104+19*f,61,aa*.56,d,-d*.19);
    }
    if(contact)fit(g,last?'palm-impact':'impact',o.px,o.py, (last?71:36)+18*f,(last?65:34)+12*f,
      aa*(last?.99:.85),d,d*(.19-.28*f));
    return true;
  }
  function effects(g,o){
    const d=n(o.a),a=fade(o),x=o.x,y=o.y;
    if(o.b>=F.kick)return kick(g,o);
    switch(o.b){
      case F.chamber: {
        const t=o.t,p=o.by;if(!p||t>14)return true;
        const q=lim(t/14);
        fit(g,'compression',p.x+(p.face||d)*29,p.y-p.z-72,38+q*12,24+q*5,a*(.35+.41*q),p.face||d,.11*d);
        roadGuide(g,p.x,p.y,p.face||d,o.r,a*.52);
        return true;
      }
      case F.punch:return punch(g,o);
      case F.eHit:return fit(g,'impact',x,y,42+o.t,45+o.t,a,d,.15*d);
      case F.step:return o.px!==undefined&&stepTrace(g,o);
      case F.stepHit:return fit(g,'impact',x,y,41+o.t*2,46+o.t,a,d,.27*d);
      case F.guard:return guard(g,o);
      case F.redirect:return bend(g,o);
      case F.retaliate:return fit(g,'palm-impact',x,y,82+o.t*1.6,66+o.t,a,d,-.31*d);
      default:return !!o.b;
    }
  }
  function duelUnder(g,o){
    if(o.a)return true;
    const z=o.tg,a=fade(o,4,8);
    if(z&&!live(z))return true;
    const x=z?.x??o.x,y=z?.y??o.y;
    return fit(g,'slate',x,y+8,181+o.t*2,40,a*.72,n(o.by?.face));
  }
  function duelFront(g,o){
    if(!o.a)return;
    const d=n(o.b),f=u(o.t,0,o.life),a=fade(o,1,10),x=o.x,y=o.y;
    if(o.a===1){
      if(o.r&1)fit(g,'finish-cut',x,y,48+f*16,49+f*9,a*.87,d,d*(.24-f));
    }else{
      fit(g,'dragon-ink',x+d*(13+48*f),y-13-f*10,148+67*f,82+25*f,a*.82,d,-d*.09);
      if(o.r)fit(g,'finish-cut',x,y,107+43*f,112+21*f,a*.98,d,d*f*.50);
      if(o.r)fit(g,'palm-impact',x+d*8,y,86+39*f,58+15*f,a*.73,d,.13*d);
    }
  }
  function passive(g,p,y){
    const k=Math.min(3,p.sigBuff|0),d=p.face||1;
    for(let i=0;i<k;i++)fit(g,'water',p.x-d*(16+i*13),y-12-i*1.7,26-i*3,15-i*2,
      .67-.13*i+.10*Math.sin(G.frame*.14+i*.6),d,-d*.25);
    return k>0&&!!assets.water?.naturalWidth;
  }
  function liveUlt(p,T,t){
    const y=p.y-p.z,d=p.face||1,a=Math.min(lim(t/10),lim((ultDur(p)-t)/15));
    if(t<43){
      fit(ctx,'rim-light',p.x-d*67,y-25,316,123,a*.64,d);
      fit(ctx,'slate',p.x-d*26,y+1,181,39,a*.63,d);
    }
  }
  function local(p,c,g){
    const t=c.progress,d=p.face||1,x=p.x,y=p.y-p.z,a=Math.min(1,.36+t*8,(1-t)*8+.17),v=ease(t,.18,.83);
    const shift=c.reducedMotion?0:12*v;
    fit(g,'foot-sweep',x-d*(25+shift),y+5,100+18*v,25,a*.70,d);
    fit(g,'slate',x-d*17,y+6,121,23,a*.32,d);
    if(t>.36)fit(g,'rise',x+d*(27+shift),y-34-19*v,100+30*v,56,a*.80,d,-d*.45);
    if(t>.72)fit(g,'heel-fan',x+d*(31+shift),y-17,91,37,a*.61,d,-d*.18);
    return true;
  }
  function cinematic(p,c,g){
    if(c.slot==='beam')return local(p,c,g);
    const t=c.progress,d=p.face||1,x=p.x,y=p.y-p.z,a=Math.min(1,.42+t*7,(1-t)*6+.17),v=c.reducedMotion?.62:ease(t,.27,.93);
    g.fillStyle='rgba(22,27,35,'+(.31*a)+')';g.fillRect(0,0,W,H);
    fit(g,'rim-light',x-d*(100-40*v),y-54,611,254,.54*a,d);
    fit(g,'slate',x-d*27,y+10,410,69,a*.77,d);
    fit(g,'water',x-d*(84+60*v),y-41,168+72*v,109,a*.43,d,d*.16);

    return true;
  }
  function cineFront(p,c,g){
    const t=c.progress;if(t<=.58)return;
    const d=p.face||1,v=c.reducedMotion?.68:ease(t,.58,.95),a=Math.min(u(t,.58,.75),lim((1-t)*8+.12));
    // The late ink strike attaches to the actor's forward palm, on top of fighters but underneath name/HP.
    fit(g,'dragon-ink',p.x+d*(66+46*v),p.y-p.z-67-7*v,222+51*v,100+24*v,a*.82,d,-d*.17);
    fit(g,'finish-cut',p.x+d*(38+15*v),p.y-p.z-58,59+13*v,53+7*v,a*.49,d,d*.14);
  }
  cinematic.sound=c=>{
    if(!AC)return;
    if(c.slot==='beam'){
      noise(.21,.14,530,1.3,'bandpass',0,.27,125);
      for(let i=0;i<3;i++){tone('triangle',140+i*27,55+i*19,.23,.12,.18+i*.16,.19);noise(.08,.08,1700,1,'bandpass',.21+i*.16,.13,600);}
    }else{
      tone('triangle',93,46,.61,.18,.04,.48,.035);
      noise(.44,.10,1390,1,'bandpass',.36,.34,380);
      tone('sine',151,121,.55,.15,.53,.44);
      tone('triangle',306,76,.43,.14,.96,.51);
    }
  };
  function install(){
    CINE_PROFILE.brucelee={beam:1.05,ult:1.93};
    CINE_ART.brucelee=cinematic;CINE_F_LOCAL.brucelee=local;
    HERO_ACT_POSE.brucelee=p=>body(ctx,p);
    Object.assign(HERO_SFX,{
      sk_blstep:()=>noise(.14,.16,950,1.1,'bandpass',0,.18,280),
      sk_blinch:()=>{noise(.14,.095,816,1.1,'bandpass',.01,.11,377);tone('sine',106,74,.22,.073,0,.17);},
      sk_blparry:()=>{noise(.105,.19,1730,1.1,'bandpass',0,.11,950);tone('sine',267,162,.11,.108,.009,.095);},
      sk_blfury:()=>{noise(.145,.106,1875,.90,'bandpass',0,.19,470);tone('triangle',154,87,.18,.097,.026,.18);},
      'bl-instep':()=>{noise(.096,.14,2810,1.25,'bandpass',0,.25,850);tone('triangle',102,57,.14,.089,0,.17);},
      'bl-inch':()=>{tone('triangle',158,49,.24,.18,0,.21);noise(.15,.19,1160,1.1,'bandpass',0,.19,300);},
      'bl-redirect':()=>noise(.13,.18,4090,2,'bandpass',0,.16,520),
      'bl-counter':()=>{tone('triangle',211,69,.20,.19,.042,.16);noise(.18,.17,892,.92,'bandpass',.012,.22,396);},
      'bl-body-hit':()=>{noise(.073,.32,1655,1.26,'bandpass',0,.17,420);tone('triangle',157,72,.093,.19,0,.07);},
      'bl-body-heel':()=>{noise(.133,.38,835,.88,'bandpass',0,.24,200);tone('sine',104,36,.154,.25,.013,.14);},
      'bl-body-guard':()=>noise(.07,.30,2420,1.55,'bandpass',0,.14,710),
      'bl-kick':v=>{noise(.081,.16,1300+340*v,1.2,'bandpass',0,.14,540);tone('triangle',130+26*v,52,.115,.11,.028,.21);},
      'bl-heel':()=>{tone('triangle',192,51,.30,.20,0,.24);noise(.19,.16,1740,1.1,'bandpass',0,.24,350);},
      'bl-duel':()=>{noise(.24,.096,1700,1,'bandpass',0,.28,650);tone('sine',109,84,.43,.135,0,.43,.028);},
      'bl-snap':v=>{tone('triangle',185+34*v,70,.13,.163,0,.20);noise(.08,.171,2100,1.1,'bandpass',0,.22,690);},
      'bl-final':()=>{tone('triangle',171,33,.38,.24,0,.42);noise(.31,.19,780,.95,'bandpass',0,.42,160);}
    });
  }
  return {ready:READY,F,stage,strikeLife,vitality,effects,duelUnder,duelFront,passive,ownsImmune,counterActive,kickHeight,liveUlt,cueActor,cineFront,basicKey,basicPose,basicTrail,install};
})();
