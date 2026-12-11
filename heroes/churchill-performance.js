'use strict';

(()=>{
  const art={actor:new Image(),prop:new Image()};
  art.actor.src='fx/churchill-acts.webp';art.prop.src='fx/churchill-props.webp';
  const loaded=k=>art[k].complete&&art[k].naturalWidth>0;
  const ready=()=>loaded('actor')&&loaded('prop');
  const lim=t=>Math.max(0,Math.min(1,t)),ease=t=>{const a=lim(t);return a*a*(3-2*a);};
  const face=p=>p?.face<0?-1:1;
  const mode=Object.freeze({charge:41,chargeHit:42,bladeHit:43,brace:44,clash:45,last:46,combo:47,quake:48,echo:49,station:50,morale:51});
  const beats=[8,18,28,40];
  const faceOf=o=>o.b<0?-1:1;
  function paint(g,k,i,x,y,w,h,a=1,b=0,d=1){
    if(!loaded(k)||a<=0||w<=0||h<=0)return false;
    const im=art[k],sh=im.naturalHeight,sw=im.naturalWidth/(k==='actor'?10:12);
    g.save();g.translate(x,y);g.rotate(b);g.scale(d,1);g.globalAlpha*=lim(a);
    g.drawImage(im,i*sw,0,sw,sh,-w/2,-h,w,h);g.restore();return true;
  }
  const prop=(i,x,y,w,h,a=1,b=0,d=1)=>paint(ctx,'prop',i,x,y,w,h,a,b,d);
  function emit(a,p,opt={}){
    return hkFx({kind:'bark',a,by:p,x:p.x,y:p.y,b:p.face,life:20,...opt,pvpRound:G.pvp?.round});
  }
  const allyMode=(p,a)=>G.hk?.find(o=>o.kind==='bark'&&o.a===a&&o.by===p&&!o.dead);
  function braceOwned(p){return p?.cls==='churchill'&&loaded('prop')&&!!allyMode(p,mode.brace);}
  function nativeUlt(p){
    if(p?.cls!=='churchill'||!ready())return false;
    const k=p.t,d=face(p),y=p.y-(p.z||0),a=Math.min(1,k/9)*lim((ultDur(p)-k)/18);
    if(k<42)prop(6,p.x+52*d,y-34,47,52,a*.92,-.15*d,d);
    return true;
  }
  function immune(p){
    if(p?.cls!=='churchill'||p.state!=='ult'||!loaded('prop'))return false;
    const d=face(p);
    prop(5,p.x-49*d,p.y-(p.z||0)-34,43,50,.69,.34*d,d);
    return true;
  }
  function mark(x,y,w,h,a,oval=false){
    if(a<=0)return;
    ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle='#ffe1b0';ctx.lineWidth=1.55;ctx.setLineDash([6,5]);
    if(oval){ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.stroke();}else ctx.strokeRect(x-w,y-h,2*w,2*h);ctx.restore();
  }
  const width=(p,a)=>fw(foes(p).find(live)||p)*a;
  const tr=(s,zh)=>{I18N.s[s]=zh;I18N_LC.set(s.toLowerCase(),zh);return s;};
  const heavy=a=>['H','HC','AS'].includes(a?.id);
  function basic(p){
    const a=p.atk;if(p.state!=='atk'||!a||p.t<a.a0||p.t>a.a1+3)return;
    const h=heavy(a),d=face(p),t=p.t-a.a0,alpha=p.t<=a.a1?.72:.31;
    prop(h?8:3,p.x+d*(h?51:33),p.y-p.z-(h?37:46),h?83:55,h?59:37,alpha,(h?.30:-.21+t*.12)*d,d);
  }
  const ownsBody=(p,c)=>c?.slot==='ult'&&c.uid===p.uid&&c.progress>=.12&&c.progress<=.87;
  globalThis.CC_CIVIC={ready,paint,lim,ease,mode,nativeUlt,immune,braceOwned,ownsBody,basic,heavy};
  (globalThis.SMOG_DEBUT||=[]).push({roster:[],install(){
    const poses={ccbull:[0,1,4,26,111,115],ccv:[2,3,6,16,116,119],ccnever:[4,5,2,16,114,118],ult:[8,9,42,78,119,119]};
    HERO_ACT_POSE.churchill=p=>{
      if(p.state==='cast'&&p.cast==='ccblood'){
        const i=beats.findIndex(t=>p.t>=t&&p.t<=t+(t===40?9:4));
        const j=i<0?6:7,b=i<0?0:([-.07,.08,-.16,.12][i]);
        return paint(ctx,'actor',j,i<0?0:3+i*2,i===3?-3:0,i===3?133:120,i===3?124:116,1,b);
      }
      const s=poses[p.state==='ult'?'ult':p.cast];
      if(!s||p.t>=s[3])return false;
      const payoff=p.state==='ult'&&G.pvp ? HULT.churchill.pvpStage.fireAt : s[2];
      const strike=p.t>=payoff,scale=strike?s[5]:s[4];
      return paint(ctx,'actor',strike?s[1]:s[0],0,0,scale,scale);
    };
    Object.assign(HERO_SFX,{
      'cc-basic-light':()=>{noise(.075,.15,1280,1.4,'bandpass',0,.08,680);tone('triangle',246,149,.085,.11);},
      'cc-basic-heavy':()=>{tone('sine',151,48,.22,.17);noise(.12,.18,671,1.34,'bandpass',.013,.11,249);},
      'cc-brick-step':()=>{noise(.09,.22,338,1.35,'bandpass',0,.052,174);tone('triangle',158,96,.1,.11);},
      'cc-brick-hit':()=>{noise(.19,.27,665,1.25,'bandpass',0,.12,267);tone('sine',166,54,.15,.25);},
      'cc-wedges':()=>{tone('triangle',435,834,.115,.145,0,.07);tone('triangle',599,397,.17,.15,.035,.12);},
      'cc-wedge-tick':()=>{noise(.145,.19,2060,2.05,'bandpass',0,.082,710);tone('triangle',733,310,.12,.13,.01,.075);},
      'cc-lock':()=>{arp([171,218,347],.043,.15,.13,'triangle');noise(.19,.16,525,1.4,'bandpass',.036,.095,196);},
      'cc-stay':()=>{tone('triangle',316,138,.21,.24);noise(.14,.23,762,2.04,'bandpass',.02,.08,455);},
      'cc-knuckle-one':()=>{noise(.10,.16,1470,1.4,'bandpass',0,.07,620);tone('triangle',211,137,.11,.11);},
      'cc-knuckle-two':()=>{noise(.10,.18,980,1.75,'bandpass',0,.08,480);tone('triangle',288,131,.11,.13);},
      'cc-knuckle-three':()=>{noise(.11,.18,1845,1.7,'bandpass',0,.08,510);tone('triangle',262,113,.12,.13);},
      'cc-knuckle-four':()=>{noise(.23,.27,1280,1.58,'bandpass',.01,.13,256);tone('sine',168,46,.29,.28,0,.19);},
      'cc-tune':()=>{tone('sine',1010,509,.19,.09,0,.1);noise(.24,.13,1388,1.18,'bandpass',.025,.14,723);},
      'cc-bell':()=>{arp([349,523,660],.023,.36,.15,'triangle',0,.31);tone('sine',126,87,.43,.18,.07,.25);},
    });
    const k=HKQ.find(([id])=>id==='churchill')?.[1];
    if(k){
      const sig=k.sig,hurt=sig.preHurt,cheat=sig.cheat;
      sig.authoredCastPulse=(p,u)=>ready()&&(u||p.cast==='ccblood'||!!poses[p.cast]);
      sig.preHurt=(p,d)=>{
        const result=hurt(p,d);
        if(result==='hit'&&d>0){emit(mode.clash,p,{r:p.hp<=1?2:1,tg:p,life:19});sfx('cc-stay');}
        return result;
      };
      sig.cheat=p=>{
        const saved=cheat(p);
        if(saved){emit(mode.last,p,{tg:p,life:33});sfx('cc-lock');}
        return saved;
      };
      k.sk[0][6][0]=tr('Step forward up to 255 units, hitting each foe in the corridor once for 10 damage and knockdown.','向前冲步最多 255 距离；路径内每个敌人只被命中一次，受到 10 伤害并被击倒。');
      k.sk[3][4]=tr('Four close forward punches, with a strong finisher.','向前打出四记近身拳，最后一拳更重。');
      k.sk[1][4]=tr('Two wedges cross in front. Hold Down at release to keep them on separate lanes.','两道楔刃在前方交叉。出手时按住下键，可让两道楔刃沿两条平行路线前进。');
      k.ud=tr('The civic bell hits and stuns foes inside the marked reach, and grants 30% damage for 8 seconds.','钟声命中并震晕标示范围内的敌人，同时自身伤害提高 30%，持续 8 秒。');
    }
    const q=HK.ccbull,q0=q.fn,qt=q.tick;
    q.fn=(p,l)=>{
      q0(p,l);
      const g=emit(mode.charge,p,{life:24,r:26,x:p.x,y:p.y,tg:p});
      p.ccb.fx=g;sfx('cc-brick-step');
    };
    q.tick=(p,t,l)=>{
      const used=p.ccb?.hit,prior=used?new Set(used):null;
      qt(p,t,l);if(!used||t<4||t>20)return;
      if(p.ccb.fx){p.ccb.fx.x=p.x;p.ccb.fx.y=p.y;}
      if([8,13,18].includes(t))sfx('cc-brick-step');
      for(const e of used)if(!prior.has(e)){
        emit(mode.chargeHit,p,{x:e.x,y:e.y,tg:e,life:20,r:l});sfx('cc-brick-hit');
      }
    };
    const e0=HK.ccv.fn;
    HK.ccv.fn=(p,l)=>{
      const n=G.hk?.length||0;e0(p,l);
      for(const o of G.hk.slice(n))if(o.kind==='vblade'&&o.by===p){
        o.r=o.rad;
        if(p.inp?.held?.down){o.vy=0;o.px=0;}else o.px=o.vy;
        const contact=o.onHit;
        o.onHit=(q,e)=>{
          contact(q,e);emit(mode.bladeHit,p,{x:e.x,y:e.y,r:q.b,life:16,tg:e});sfx('cc-wedge-tick');
        };
      }
      sfx('cc-wedges');
    };
    const r0=HK.ccnever.fn;
    HK.ccnever.fn=(p,l)=>{
      const n=G.hk?.length||0;r0(p,l);
      const old=G.hk.slice(n).find(o=>o.kind==='bark'&&o.by===p);
      if(old){
        old.a=mode.brace;old.b=p.face;old.r=l;old.tg=p;
        old.tick=o=>{if(!live(p)||p.cls!=='churchill'||p.nsT<=G.frame){o.dead=true;return;}o.x=p.x;o.y=p.y;};
      }
      sfx('cc-lock');
    };
    const f0=HK.ccblood.fn,ft=HK.ccblood.tick;
    HK.ccblood.fn=(p,l)=>{f0(p,l);sfx('cc-tune',.48);};
    HK.ccblood.tick=(p,t,l)=>{
      const i=beats.indexOf(t);
      if(i<0)return ft(p,t,l);
      const next=pinned(p)?p.x:clamp(p.x+p.face*12,30,W-30),cx=next+p.face*50;
      const e=ccFrontTarget(p,cx),hp=e?.hp;
      ft(p,t,l);
      emit(mode.combo,p,{x:p.x,y:p.y,r:i+1,life:i===3?22:15,tg:e&&e.hp<hp?e:null});
      if(i===3&&l>=3)emit(mode.quake,p,{x:p.x+p.face*60,y:p.y,r:120,life:18});
      sfx(['cc-knuckle-one','cc-knuckle-two','cc-knuckle-three','cc-knuckle-four'][i]);
    };
    const ul=HULT.churchill.tick;
    HULT.churchill.tick=(p,T,fire)=>{
      if(p.t===1){
        sfx('cc-tune');
        emit(mode.station,p,{life:55,tg:p,r:AUTO_TARGET_RANGE,tick:o=>{if(p.state!=='ult'){o.dead=true;return;}o.x=p.x;o.y=p.y;}});
      }
      if(!fire)return ul(p,T,fire);
      const targets=autoFoes(p).map(e=>[e,e.hp,e.hardStun,e.stun]);
      ul(p,T,fire);G.flash=Math.min(G.flash,.17);G.shake=Math.min(G.shake,8);
      for(const [e,h,d,s] of targets)if(e.hp<h||e.hardStun>d||e.stun>s)
        emit(mode.echo,p,{x:e.x,y:e.y,tg:e,life:35});
      emit(mode.morale,p,{life:480,tg:p,tick:o=>{if(p.fhT<=G.frame||!live(p)||p.cls!=='churchill')o.dead=true;}});
      sfx('cc-bell');
    };
    const rifle=HKD.vblade,baseV=rifle.draw,baseFront=rifle.foreground;
    rifle.draw=o=>{
      if(o.by?.cls!=='churchill'||!loaded('prop'))return baseV(o);
      mark(o.x,o.y,(o.r||14)+width(o.by,.5),36,.55*artFade(o,1,5));
    };
    rifle.foreground=o=>{
      baseFront?.(o);
      if(o.by?.cls!=='churchill'||!loaded('prop'))return;
      const d=o.a<0?-1:1,v=o.px??o.vy??-(o.b||1)*1.6,a=artFade(o,1,5);
      prop(o.b<0?1:2,o.x,o.y-(o.z||0)+18,93,65,a,d*Math.atan2(v,12),d);
    };
    // Both foreground passes are opt-in; prior Ranger/Darwin/bark handlers
    // remain active, and their shared wire indexes are untouched.
    const B=HKD.bark,under=B.draw,over=B.foreground;
    B.draw=o=>{
      if(o.by?.cls!=='churchill'||!loaded('prop')||o.a<mode.charge||o.a>mode.morale){under(o);return;}
      const {x,y,t,r,a}=o,al=artFade(o,3,9),d=faceOf(o);
      if(a===mode.charge||a===mode.brace){
        if(a===mode.charge&&t<18)mark(x,y,r+width(o.by,.5),40,.68*al);
        prop(a===mode.charge?0:11,x-d*(a===mode.charge?22:0),y+(a===mode.charge?18:26),
          a===mode.charge?123:100,a===mode.charge?67:55,.74*al,d*.075,d);
      }else if(a===mode.quake){
        mark(x,y,r+width(o.by,.4),r*.45,.62*al,true);
        prop(0,x,y+19,219,99,al*.79,d*.08,d);
      }else if(a===mode.station&&t<43){
        mark(x,y,r,r/1.6,al*(.22+.31*ease(t/41)),true);
        prop(11,x-12*d,y+24,209,102,.80*al,d*.012,d);
      }
    };
    B.foreground=o=>{
      over?.(o);
      if(o.by?.cls!=='churchill'||!loaded('prop'))return;
      const {a,x,y,t,r,tg}=o,d=faceOf(o),u=lim(t/o.life),al=artFade(o,2,9),xx=tg?.x??x,yy=(tg?.y??y)-(tg?.z||0);
      if(a===mode.charge&&tg&&t<18){
        prop(5,xx+d*54,yy-29,57,52,al*.89,d*(.86-.38*ease(t/10)),d);
      }else if(a===mode.chargeHit||a===mode.bladeHit||a===mode.clash||a===mode.last){
        const anchor=a===mode.clash?xx+d*22:xx;
        prop(a===mode.last?8:3,anchor+d*11*u,yy-22-25*u,110+26*u,106,al*.91,d*(u*.40-.17),d);
        if(a===mode.last||a===mode.clash&&r===2)prop(4,xx+d*18,yy-20,104,101,al*.91,d*.1,d);
      }else if(a===mode.brace&&tg&&live(tg)){
        const f=face(tg),brace=tg.state==='cast'&&tg.cast==='ccnever'&&tg.t>=2&&tg.t<16;
        if(!brace)prop(5,xx+face(tg)*52,yy-28,46,51,.90*al,-.28*f,f);
        prop(4,xx-9*f,yy+17,89,54,.69*al,0,f);
      }else if(a===mode.combo){
        const variant=[3,1,2,8][r-1],amp=r===4?1.42:1,s=tg?1:.71;
        if(t<10)prop(5,x+d*(31+5*r+u*24),y-36-r*2,85*amp,72*amp,al*.92,(.2-r*.12)*d,d);
        prop(variant,tg?xx:x+(40+4*r)*d,yy-32-10*u,102*amp*s,93*amp*s,al*(tg?.hp>0?.9:.58),d*(.21*r-u*.34),d);
      }else if(a===mode.quake){
        for(const s of [-1,1])prop(8,x+s*r*(.34+.42*u),y+18,92,78,al*.86,s*(u*.52+.23),s);
      }else if(a===mode.station){
        const f=tg?face(tg):d,draw=(1-ease(Math.max(0,t-42)/16))*al;
        prop(9,xx-f*74,yy-2,102,104,draw*.9,0,f);
        prop(7,xx+f*66,yy-47-11*ease(t/42),65,70,draw*.93,f*(.14*Math.sin(t*.18)),f);
      }else if(a===mode.echo){
        prop(8,xx,yy-13-32*u,111+32*u,122,al*.89,d*(u*.55-.2),d);
      }else if(a===mode.morale&&tg&&live(tg)&&!allyMode(tg,mode.station)){
        prop(7,xx-face(tg)*57,yy-50,38,43,.76*al,face(tg)*.14);
      }
    };
  }});
})();
