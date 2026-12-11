'use strict';

(()=>{
  const art={acts:new Image(),props:new Image()};
  art.acts.src='fx/pony-acts.webp';art.props.src='fx/pony-props.webp';
  const mode=Object.freeze({connect:31,leave:32,delivery:33,filtered:34,wallHit:35,mentionHit:36,
    localThread:37,contact:38,reply:39,outbox:40});
  const lim=t=>Math.max(0,Math.min(1,t)),ease=t=>{const u=lim(t);return u*u*(3-2*u);};
  const load=k=>art[k].complete&&art[k].naturalWidth>0;
  const ready=()=>load('acts')&&load('props');
  const face=p=>p?.face<0?-1:1;
  function paint(g,k,i,x,y,w,h,a=1,ang=0,d=1){
    if(!load(k)||a<=0||w<=0||h<=0)return false;
    const im=art[k],sh=im.naturalHeight,sw=im.naturalWidth/(k==='acts'?10:12);
    g.save();g.translate(x,y);g.rotate(ang);g.scale(d,1);g.globalAlpha*=lim(a);
    g.drawImage(im,sw*i,0,sw,sh,-w/2,-h,w,h);g.restore();return true;
  }
  const p=(i,x,y,w,h,a=1,ang=0,d=1)=>paint(ctx,'props',i,x,y,w,h,a,ang,d);
  function emit(b,by,opt={}){
    return hkFx({kind:'read',b,by,x:by.x,y:by.y,a:by.face,life:24,...opt,pvpRound:G.pvp?.round});
  }
  const active=(by,b)=>G.hk?.some(o=>o.kind==='read'&&o.b===b&&o.by===by&&!o.dead);
  function nativeUlt(o){
    if(o.cls!=='ponyma'||!ready())return false;
    const d=face(o),t=o.t,r=ease(t/36),y=o.y-(o.z||0);
    p(10,o.x-d*(21+17*r),y+6,116+36*r,101+25*r,Math.min(.93,lim(t/12)),-.12*d,d);
    p(8,o.x+d*34,y-85,62+14*r,64+12*r,lim(t/12)*.87,-.17*d,d);
    return true;
  }
  function immune(o){
    if(o.cls!=='ponyma'||o.state!=='ult'||!load('props'))return false;
    const d=face(o);
    p(11,o.x-d*27,o.y-(o.z||0)-97,34,39,.76,.16*d,d);
    return true;
  }
  globalThis.PONY_NET={ready,paint,lim,ease,mode,nativeUlt,immune};
  // Authored planted contact poses. Wind-up, recovery and airborne attacks keep native keyframes.
  const basicArt={}, basicSpec={L1:['jab',.40,102],L2:['sweep',.43,124],L4:['sweep',.43,124],H:['heavy',.40,92],HC:['heavy',.40,92]};
  PONY_NET.warmBasics=()=>['jab','sweep','heavy'].map(k=>basicArt[k]).every(Boolean);
  PONY_NET.basicFrame=o=>{
    const a=o.atk,b=basicSpec[a?.id],im=b&&basicArt[b[0]];
    if(o.state!=='atk'||!im?.naturalWidth||o.t<a.a0||o.t>a.a1+3)return null;
    return [im,b[1],b[2]];
  };
  const tr=(s,zh)=>{I18N.s[s]=zh;I18N_LC.set(s.toLowerCase(),zh);return s;};
  const closestHudSide=q=>q.x+55>W?-1:1;
  function small(q){return [clamp(q.x+closestHudSide(q)*Math.min(48,fw(q)*.58+17),24,W-24),q.y-(q.z||0)-(q.isP?89:fh(q)*.72)];}
  function ground(x,y,hx,hy,a,col='#a5ffd9'){
    ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=col;ctx.lineWidth=1.55;ctx.setLineDash([5,6]);
    ctx.strokeRect(x-hx,y-hy,2*hx,2*hy);ctx.restore();
  }
  const gauge=(g,x,y,u,a,col)=>{
    g.save();g.globalAlpha*=a;g.fillStyle='#0a1620';g.fillRect(x-17,y,34,5);
    g.fillStyle=col;g.fillRect(x-16,y+1,32*lim(u),3);g.restore();
  };
  const contacts=new WeakMap();
  function contact(by,e){
    if(!load('props')||!live(e))return;
    const prior=contacts.get(e);
    if(prior?.by===by&&!prior.dead&&prior.g===G)return;
    if(prior)prior.dead=true;
    const o=emit(mode.contact,by,{tg:e,x:e.x,y:e.y,g:G,life:1e7,tick:o=>{
      if(!live(e)||!live(by)||by.cls!=='ponyma'||e.friendBy!==by||!foes(by).includes(e)&&!e.isP)o.dead=true;
    }});
    contacts.set(e,o);
  }
  (globalThis.SMOG_DEBUT||=[]).push({roster:[],install(){
    for(const name of ['jab','sweep','heavy'])lazyArt(basicArt,name,'spr/ponyma-'+name+'.webp');
    const acts={pmcall:[0,0,4,12,118,113],recall:[1,1,0,15,118,118],pmpacket:[2,3,6,20,118,122],
      pmfire:[4,5,8,18,116,118],pmall:[6,7,8,20,113,119],ult:[8,9,29,43,118,123]};
    HERO_ACT_POSE.ponyma=o=>{
      const s=acts[o.state==='ult'?'ult':o.cast];
      if(!s||o.t>=s[3])return false;
      const i=o.t>=s[2]?1:0,size=s[i+4];
      return paint(ctx,'acts',s[i],0,0,size,size,1);
    };
    Object.assign(HERO_SFX,{
      'pm-dial':()=>{arp([440,612,810],.045,.18,.115,'triangle');tone('sine',576,736,.17,.12,.09,.11);},
      'pm-connected':()=>{arp([566,764,1057],.04,.17,.15,'sine');noise(.103,.17,2435,1.6,'bandpass',.041,.077,1401);},
      'pm-dispatch':()=>{tone('triangle',638,826,.14,.16,0,.09);noise(.14,.18,1614,1.5,'bandpass',.014,.07,2750);},
      'pm-received':()=>{arp([716,1067],.031,.14,.117,'triangle',0,.10);noise(.088,.18,2660,2.1,'bandpass',.013,.068,1280);},
      'pm-panel':()=>{tone('triangle',159,243,.24,.22,0,.12);noise(.14,.22,844,1.37,'bandpass',.05,.095,1584);},
      'pm-filter':()=>{tone('sine',801,481,.13,.116,0,.08);noise(.098,.24,3362,1.48,'bandpass',.012,.075,1440);},
      'pm-meet':()=>{tone('triangle',419,206,.14,.13);noise(.10,.16,1682,1.5,'bandpass',.01,.07,720);},
      'pm-mention':()=>{arp([390,544,741,994],.037,.16,.133,'triangle');tone('sine',351,489,.17,.1,.057,.075);},
      'pm-mention-pop':()=>{tone('triangle',716,228,.18,.17,0,.12);noise(.12,.21,1880,1.8,'bandpass',.014,.08,711);},
      'pm-outgoing':()=>{tone('triangle',416,664,.15,.14,0,.085);arp([341,526,661],.058,.17,.11,'sine',.05,.12);},
      'pm-read':()=>{arp([732,543,368],.04,.26,.15,'triangle');tone('sine',221,169,.33,.17,0,.18);},
      'pm-reply':()=>{arp([523,694,1043],.047,.25,.13,'sine');noise(.175,.22,1761,1.65,'bandpass',.049,.11,613);},
    });
    tr('Lock eligible fighters at the opening. When the cut-in ends, stun them for 1.5 s, then reply after 3 s for 20 base damage plus 60% of damage dealt while waiting, before PvP modifiers.', '锁定开场时符合条件的对手。演出结束后眩晕 1.5 秒；3 秒后回复，基础伤害为 20 加等待期间造成伤害的 60%，再计算 PvP 修正。');
    tr('Mark fighters in range. Each bubble bursts and roots for 1.5 s on a clean hit.', '标记范围内的敌人。气泡爆裂并干净命中时，将敌人定身 1.5 秒。');
    const k=HKQ.find(([id])=>id==='ponyma')?.[1];
    if(k){
      const s=k.sig,hit=s.hit;
      s.authoredCastPulse=(o,u)=>ready()&&(u||!!acts[o.cast]);
      s.hit=(by,e,a,d,b)=>{
        hit(by,e,a,d,b);
        if(e.friendBy===by&&d>0)contact(by,e);
      };
      k.ud=tr('Read-lock foes within reach for 3 seconds. You can keep fighting. The reply scales with the damage dealt while waiting.','把范围内敌人置为已读并限制行动 3 秒。期间可继续攻击，等候期间造成的伤害会加到回执伤害。');
      k.sig.desc=tr('Gain 6% damage per nearby fighter or monster, up to 36%. Skill hits mark contacts. Red Packet Rain prioritises contacts in PvE.','每有一个附近的格斗者或怪物，伤害增加 6%，最多 36%。技能命中会留下联系人标记；红包雨在 PvE 优先投给联系人。');
      k.sk[1][4]=tr('Send several red packets to nearby foes. They prioritise your contacts in PvE. Each successful delivery gives 2 energy.','给附近敌人发送红包；PvE 里优先发给你的联系人。每次送达增加 2 点能量。');
      k.sk[2][4]=tr('Deploy a glass wall. It stops enemy shots and nudges foes touching its wider edge, damaging each foe on first contact, then at most once per third of a second.','展开琉璃墙拦截敌方飞行物；墙会把触碰更宽边缘的敌人推开，并在接触跳点造成伤害。');
    }
    const Q=HK.pmcall,open=Q.fn,recall=Q.recall;
    Q.fn=(o,l)=>{
      open(o,l);sfx('pm-dial');
      const c=G.hk.find(q=>q.kind==='callpt'&&q.by===o);
      if(c){c.b=o.face;c.r=l;}
    };
    Q.recall=(o,l)=>{
      const c=G.hk.find(q=>q.kind==='callpt'&&q.by===o);
      if(!c)return recall(o,l);
      const x=o.x,y=o.y,z=o.z,move=!pinned(o);
      recall(o,l);
      if(move){
        emit(mode.leave,o,{x,y,z,life:17});
        emit(mode.connect,o,{x:o.x,y:o.y,tg:o,life:24});
        sfx('pm-connected');
      }
    };
    const E=HK.pmpacket.fn;
    HK.pmpacket.fn=(o,l)=>{
      const n=G.hk?.length||0;E(o,l);
      const sent=G.hk.slice(n).filter(q=>q.kind==='packet'&&q.by===o);
      if(sent.length)sfx('pm-dispatch');
      for(const q of sent){
        q.px=o.x+face(o)*28;q.py=o.y-(o.z||0)-74;
        const end=q.end;q.end=a=>{
          const e=a.tg,can=live(e)&&Math.abs(e.x-a.x)<50&&Math.abs(e.y-a.y)<40;
          end(a);
          if(can){emit(mode.delivery,o,{x:e.x,y:e.y,z:e.z,tg:e,life:21});sfx('pm-received');}
        };
      }
    };
    const R=HK.pmfire.fn;
    HK.pmfire.fn=(o,l)=>{
      const n=G.hk?.length||0;R(o,l);sfx('pm-panel');
      const wall=G.hk.slice(n).find(q=>q.kind==='fwall'&&q.by===o);if(!wall)return;
      wall.b=o.face;wall.r=40;
      const d=face(o),step=wall.tick,block=wall.onBlock;
      wall.tick=q=>{
        const next=l>=3?clamp(q.x+d*.6,30,W-30):q.x;
        const hit=foes(o).filter(e=>live(e)&&Math.abs(e.x-next)<40&&Math.abs(e.y-q.y)<90).map(e=>[e,e.hp,e.barrier]);
        step(q);
        for(const [e,h,barrier] of hit)if(e.hp<h||e.barrier<barrier){emit(mode.wallHit,o,{x:e.x,y:e.y,tg:e,life:13});sfx('pm-meet',.75);}

      };
      wall.onBlock=(a,s)=>{
        block?.(a,s);emit(mode.filtered,o,{x:s.x,y:s.y,z:s.z||40,life:19});
        if((a.audioAt??-14)+9<=G.frame){a.audioAt=G.frame;sfx('pm-filter');}
      };
    };
    const F=HK.pmall.fn;
    HK.pmall.fn=(o,l)=>{
      const n=G.hk?.length||0;F(o,l);sfx('pm-mention');
      const batch=G.hk.slice(n).filter(q=>q.kind==='bubble'&&q.by===o);
      emit(mode.localThread,o,{tg:o,life:17,r:batch.length});
      for(const q of batch){
        q.a=l;
        const end=q.end;q.end=a=>{
          const e=a.tg,h=e?.hp,b=e?.barrier,t=e?.pinUntil;
          end(a);
          if(e&&(e.hp<h||e.barrier<b||e.pinUntil>t)){
            emit(mode.mentionHit,o,{x:e.x,y:e.y,z:e.z,tg:e,life:23,r:l});sfx('pm-mention-pop');
          }
        };
      }
    };
    const U=HULT.ponyma.tick;
    HULT.ponyma.tick=(o,T,fire)=>{
      if(o.t===1){emit(mode.outbox,o,{tg:o,life:44});sfx('pm-outgoing');}
      if(!fire)return U(o,T,fire);
      const n=G.hk?.length||0;U(o,T,fire);G.flash=Math.min(G.flash,.16);
      const read=G.hk.slice(n).find(q=>q.kind==='read'&&!q.b&&q.by===o);
      if(!read)return;
      sfx('pm-read');
      read.r=20+8*(T-1);
      read.tick=q=>{q.r=Math.min(150,((o.dealt||0)-(o.dealt0||0))*.6+20+8*(T-1));};
      const end=read.end;read.end=q=>{
        const took=q.tgs.filter(live).map(e=>[e,e.hp,e.barrier]);
        const f=G.flash;end(q);G.flash=Math.max(f,.12);
        for(const [e,h,b] of took)if(e.hp<h||e.barrier<b)
          emit(mode.reply,o,{x:e.x,y:e.y,z:e.z,tg:e,r:q.r,life:31});
        sfx('pm-reply');
      };
    };
    const desk=HKD.callpt,desk0=desk.draw,frontDesk=desk.foreground;
    desk.draw=q=>{
      if(q.by?.cls!=='ponyma'||!load('props'))return desk0(q);
      const d=q.b<0?-1:1,a=artFade(q,3,10),dx=clamp(q.x+d*40,43,W-43);
      p(5,dx,q.y+14,84,59,a*.85,-.07*d,d);
      // A small receipt tab at the true return coordinate, separate from the desk silhouette.
      p(1,q.x,q.y+11,26,24,a*.79,0,d);
    };
    desk.foreground=q=>{
      frontDesk?.(q);
      if(q.by?.cls!=='ponyma'||!load('props'))return;
      const d=q.b<0?-1:1,a=artFade(q,3,10),rise=ease(q.t/10),dx=clamp(q.x+d*40,43,W-43);
      p(0,dx,q.y+7-17*rise,76+10*rise,81+5*rise,a*.94,d*(.22-.32*rise),d);
      gauge(ctx,dx,q.y-67,1-q.t/q.life,a*.83,'#9ff0d2');
    };
    const packet=HKD.packet,pack0=packet.draw;
    packet.draw=q=>{
      if(q.by?.cls!=='ponyma'||!load('props'))return pack0(q);
      const s=ease((q.t-q.a)/18),startX=q.px??q.by.x,startY=q.py??q.by.y-72;
      const x=startX+(q.x-startX)*s,ty=q.y-29,y=startY+(ty-startY)*s-74*Math.sin(Math.PI*s);
      if(q.t>=q.a-3)p(2,x,y,66,59,artFade(q,3,5)*.98,.29*Math.sin(Math.PI*s)-.16,1);
    };
    const wall=HKD.fwall,wall0=wall.draw,wallFront=wall.foreground;
    wall.draw=q=>{
      if(q.by?.cls!=='ponyma'||!load('props'))return wall0(q);
      const a=artFade(q,5,15),x=q.x,y=q.y,d=q.b<0?-1:1;
      ground(x,y,q.r||40,90,a*.39,'#a6e3d6');ground(x,y,24,90,a*.74);
      p(5,x,y+27,96,78,a*.92,.08*d,d);
    };
    wall.foreground=q=>{
      wallFront?.(q);
      if(q.by?.cls!=='ponyma'||!load('props'))return;
      const a=artFade(q,5,15),d=q.b<0?-1:1,z=ease(q.t/12);
      // The unchanged ground markers carry the real range; the glass panel
      // stays below the fighter face band when they stand at the wall.
      p(4,q.x-d*4,q.y+18-4*z,70+17*z,79+18*z,a*.87,.03*d,d);
    };
    const bubble=HKD.bubble,bubble0=bubble.draw;
    bubble.draw=q=>{
      if(q.by?.cls!=='ponyma'||!load('props'))return bubble0(q);
      const e=q.tg;if(!live(e)||!inAutoRange(e,q.by.x,q.by.y))return;
      const [x,y]=small(e),u=ease(q.t/58),a=artFade(q,3,4);
      p(6,x,y+20-6*u,42+17*u,39+23*u,a*.96,-.11*(1-u),closestHudSide(e));
      gauge(ctx,x,y+2,u,a*.8,'#c2ffde');
    };
    const read=HKD.read,read0=read.draw;
    read.draw=q=>{
      if(q.by?.cls!=='ponyma'||!load('props'))return read0(q);
      const {b,t,tg,x,y,z,life,r}=q,d=q.a<0?-1:1,u=lim(t/life),a=artFade(q,2,10);
      const xx=tg?.x??x,yy=(tg?.y??y)-(tg?.z||z||0);
      if(!b){
        for(const e of q.tgs||[])if(live(e)){
          const [tx,ty]=small(e),s=closestHudSide(e);
          p(8,tx,ty+18,53,54,a*.94,-s*.12,s);
          gauge(ctx,tx,ty+3,1-u,a*.96,'#d4adff');
        }
        if(live(q.by)){
          const c=q.by,fx=face(c),y=c.y-(c.z||0);
          p(11,c.x-fx*41,y-41,52,63,a*.88,fx*.22*(1-u),fx);
          const gain=lim((r-20-8*(q.a-1))/130);
          gauge(ctx,c.x-fx*41,y-36,gain,a*.9,'#ffda85');
        }
      }else if(b===mode.contact){
        if(tg&&live(tg)){
          p(1,clamp(xx-closestHudSide(tg)*41,17,W-17),yy-(tg.isP?55:fh(tg)*.48),27,27,Math.max(.75,a),-.06);
        }
      }else if(b===mode.connect||b===mode.leave){
        p(b===mode.connect?1:0,xx+d*17,yy-26-26*u,79+18*u,86,a*.94,d*(.13+u*.29),d);
      }else if(b===mode.delivery){
        p(3,xx+d*(6+22*u),yy-24-27*u,101,103,a*.98,.62*d*u,d);
      }else if(b===mode.filtered||b===mode.wallHit){
        p(7,xx+d*10,yy-3-30*u,84+26*u,88,a*.89,d*(.12+u*.30),d);
      }else if(b===mode.mentionHit){
        p(7,xx+closestHudSide({x:xx})*13,yy-27-25*u,102,115,a*.96,-.14+u*.39,d);
      }else if(b===mode.localThread||b===mode.outbox){
        const v=b===mode.localThread?1:.72;
        p(b===mode.localThread?6:10,xx+d*(32+8*u),yy-24-45*u,87*v,91*v,a*.94,-.2*d,d);
      }else if(b===mode.reply){
        p(9,xx,yy-18-35*u,103+31*u,107,a*.98,d*(.4*u-.21),d);
        if(u>.23)p(7,xx-d*11,yy-30,96,81,a*.61,-d*.54,d);
      }
    };
  }});
})();
