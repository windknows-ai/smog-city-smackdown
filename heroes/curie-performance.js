'use strict';

(()=>{
  const im={acts:new Image(),props:new Image()};
  im.acts.src='fx/curie-acts.webp';im.props.src='fx/curie-props.webp';
  const mode=Object.freeze({sample:31,ward:32,wardHit:33,spend:34,ultPrime:35,ultHit:36,land:37,clean:38,pulse:39,ultSeal:40});
  const curieUltFrame=p=>{const t=p.t||0,stage=G.pvp&&HULT.curie?.pvpStage;return stage?(t<stage.fireAt?t*42/stage.fireAt:42+t-stage.fireAt):t;};
  const unit=t=>Math.max(0,Math.min(1,t)),ease=t=>{const u=unit(t);return u*u*(3-2*u);};
  const loaded=k=>im[k].complete&&im[k].naturalWidth>0;
  function paint(g,k,i,x,y,w,h,a=1,ang=0,face=1){
    if(!loaded(k)||a<=0||h<=0||w<=0)return false;
    const img=im[k],sh=img.naturalHeight,sw=img.naturalWidth/(k==='acts'?10:12);
    g.save();g.translate(x,y);g.rotate(ang);g.scale(face,1);g.globalAlpha*=unit(a);
    g.drawImage(img,i*sw,0,sw,sh,-w/2,-h,w,h);g.restore();return true;
  }
  const ready=()=>loaded('acts')&&loaded('props');
  const prop=(i,x,y,w,h,a=1,ang=0,d=1)=>paint(ctx,'props',i,x,y,w,h,a,ang,d);
  const moveFace=p=>p.face<0?-1:1;
  const isApron=e=>e?.cls==='curie'&&loaded('props');
  function wear(e,h){
    if(!isApron(e))return false;
    if(e.state==='cast'&&e.cast==='crapron'&&e.t>=4&&e.t<16&&loaded('acts'))return true;
    const f=moveFace(e);
    return prop(4,e.x+11*f,e.y-(e.z||0)-h*.22,76,63,.9,f*(e.lean||0)*.16,f);
  }
  function emit(a,by,opt={}){
    return hkFx({kind:'nobel',x:by.x,y:by.y,by,a,b:by.face,life:22,...opt});
  }
  // Effects carry old Nobel wire fields; stack authority, including expiry and
  // consumption, remains entirely in native rad/radT. Owner changes replace the tag.
  const marks=new WeakMap();
  function record(p,e){
    if(!live(e)||!(e.rad>0))return;
    let fx=marks.get(e);
    if(!fx||fx.by!==p||fx.dead||fx._scene!==G||fx.t>=fx.life){
      if(fx)fx.dead=true;
      fx=emit(mode.sample,p,{tg:e,x:e.x,y:e.y,r:e.rad,life:307,tick:q=>{
        if(!live(e)||e.radBy!==q.by||e.rad<=0||e.radT<=0){q.dead=true;return;}
        q.r=e.rad;
      }});
      fx._scene=G;marks.set(e,fx);
    }
    fx.r=e.rad;fx.t=0;
  }
  const rendered=e=>loaded('props')&&G.hk?.some(q=>q.kind==='nobel'&&q.a===mode.sample&&q.tg===e&&!q.dead);
  function nativeUlt(p){
    if(p.cls!=='curie'||!ready())return false;
    if(curieUltFrame(p)<42){
      const d=moveFace(p),s=unit(curieUltFrame(p)/25);
      prop(7,p.x+d*(31+7*s),p.y-(p.z||0)-94,40+11*s,40+11*s,s*.57,-.13*d,d);
    }
    return true;
  }
  function immune(p){
    if(p.cls!=='curie'||p.state!=='ult'||!loaded('props'))return false;
    const d=moveFace(p),t=(G.frame%34)/34;
    prop(3,p.x-d*34,p.y-(p.z||0)-39+4*Math.sin(t*6.28),26,26,.74,.26*d,d);
    return true;
  }
  const basics={}, basicNames=['jab','sweep','heavy'];
  const contact={L1:['jab',.36,121],L2:['sweep',.41,126],H:['heavy',.40,96],HC:['heavy',.40,96]};
  function warmBasics(){return basicNames.map(k=>basics[k]||=sharedArt('spr/curie-'+k+'.webp')).every(im=>im.naturalWidth);}
  function basicFrame(p){
    const a=p.atk,b=contact[a?.id],im=b&&basics[b[0]];
    return p.state==='atk'&&im?.naturalWidth&&p.t>=a.a0&&p.t<=a.a1+3?[im,b[1],b[2]]:null;
  }
  globalThis.CURIE_ART={basicFrame,warmBasics,ready,paint,ease,unit,wear,mode,record,rendered,nativeUlt,immune};
  const f=(str,zh)=>{I18N.s[str]=zh;I18N_LC.set(str.toLowerCase(),zh);return str;};
  (globalThis.SMOG_DEBUT||=[]).push({roster:[],install(){
    const cast={crhop:[0,1,3,16,114,116],crflask:[2,3,8,18,119,116],crapron:[4,5,4,16,117,116],
      crburst:[6,7,10,29,114,117],ult:[8,9,42,72,119,119]};
    HERO_ACT_POSE.curie=p=>{
      const f=cast[p.state==='ult'?'ult':p.cast],t=p.state==='ult'?curieUltFrame(p):p.t;
      if(!f||t>=f[3])return false;
      return paint(ctx,'acts',f[t>=f[2]?1:0],0,0,f[t>=f[2]?5:4],f[t>=f[2]?5:4]);
    };
    Object.assign(HERO_SFX,{
      'cr-blink':()=>{tone('triangle',1114,341,.125,.19,0,.067,.02);noise(.105,.17,1920,1.4,'bandpass',.013,.08,3180);},
      'cr-decoy':()=>{tone('triangle',473,152,.18,.17);noise(.14,.26,3342,1.58,'bandpass',.022,.07,1450);},
      'cr-throw':()=>{tone('triangle',343,606,.134,.16,0,.079);noise(.105,.17,1220,.9,'bandpass',.02,.065,2620);},
      'cr-glass':()=>{arp([934,1320,846],.03,.20,.092,'triangle');noise(.15,.17,2854,2.08,'bandpass',.028,.1,1690);},
      'cr-casing':()=>{tone('triangle',173,96,.133,.19);arp([580,865],.032,.13,.13,'triangle',.025,.08);},
      'cr-deflect':()=>{noise(.085,.29,3710,1.83,'bandpass',0,.053,1774);tone('triangle',348,509,.12,.11,.012,.067);},
      'cr-meter':()=>{arp([388,588,994],.044,.16,.146,'triangle');tone('sine',322,190,.18,.12,.028,.11);},
      'cr-spend':()=>{tone('triangle',494,136,.24,.22,0,.16,.016);noise(.19,.27,2345,1.56,'bandpass',.013,.12,615);},
      'cr-award':()=>{arp([349,523,698,1047],.057,.24,.143,'sine');tone('triangle',619,838,.21,.09,.07,.13);},
      'cr-release':()=>{tone('sine',253,77,.435,.24,.012,.25,.018);noise(.24,.23,1380,1.25,'bandpass',.046,.125,356);},
    });
    const spec=HKQ.find(([id])=>id==='curie')?.[1];
    if(spec){
      const sig=spec.sig,oldHurt=sig.hurt,oldTick=sig.tick;
      sig.authoredCastPulse=(p,u)=>ready()&&(u||!!cast[p.cast]);
      sig.hurt=(p,d)=>{
        const val=oldHurt(p,d);
        if(val<d&&p.apronT>0){
          if((p.curieCasingSound||0)<G.frame){p.curieCasingSound=G.frame+8;sfx('cr-deflect');}
          if(!G.hk?.some(q=>q.by===p&&q.kind==='nobel'&&q.a===mode.wardHit&&q.t<6))
            emit(mode.wardHit,p,{tg:p,life:16});
        }
        return val;
      };
      sig.tick=p=>{
        oldTick(p);
        if(p.apronLv>=3&&p.apronT>=10&&p.apronT%60===10)
          emit(mode.pulse,p,{life:20,r:150,tg:p});
      };
      spec.sk[1][4]=f('Throw a glass flask that leaves a persistent pool. Hold back at release for a shorter toss.','掷出玻璃瓶，落地后留下持续生效的区域。出手时按住后退方向可近投。');
      spec.ud=f('The first medal charges nearby targets to five stacks. The second spends every active foe’s stacks for damage.','第一枚奖章把附近可锁定的敌人充到五层；第二枚奖章引爆所有可攻击敌人的层数，造成伤害。');
      spec.tips=[
        f('Count the lit shards by each target. Cash in full samples with F; expect a small hit on an unmarked foe.','看敌人侧边的碎晶数。攒满再用 F 收样；没有标记的敌人只受小额伤害。'),
        f('Q leaves its hit at your starting point. Toss E short to cover the space you just vacated.','Q 在起跳点留下判定。可用近投 E 封住刚刚让开的位置。'),
        f('R cleans active debuffs, marks nearby foes, and halves direct damage while the bronze casing is worn.','R 清掉当前的负面效果、标记附近敌人；穿着铜色护衣时直接伤害减半。')
      ];
      // Legacy class copy is populated later in the same bootstrap script.
      queueMicrotask(()=>{if(CLASSES.curie)CLASSES.curie.tips=spec.tips;});
    }
    function oval(x,y,rx,ry,opacity,col='#9cdfbc'){
      if(!(rx>0&&ry>0&&opacity>0))return;
      ctx.save();ctx.globalAlpha*=opacity;ctx.strokeStyle=col;ctx.setLineDash([6,6]);ctx.lineWidth=1.6;
      ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    const targetSpec=p=>foes(p).find(live);
    const wOf=(p,k)=>{const e=targetSpec(p);return (e?fw(e):40)*k;};
    const ago=(o,t,after)=>unit(1-Math.max(0,o.t-t)/after);
    function ghostDue(o){return o.a>=3&&o.t>=43?70:30;}
    const ghost=HKD.ghost,flask=HKD.flaskfly,pool=HKD.pool,nobel=HKD.nobel;
    const priorGhost=ghost.draw,priorFlask=flask.draw,priorPool=pool.draw,priorNobel=nobel.draw;
    ghost.draw=o=>{
      if(o.by?.cls!=='curie'||!loaded('props'))return priorGhost(o);
      const t=ghostDue(o),r=(o.a>=2?120:90)+wOf(o.by,.4),a=ago(o,t,13);
      if(o.t<t)oval(o.x,o.y,r,r/1.8,.59*a,'#ddc6ad');
      if(a>0)prop(0,o.x,o.y+21,Math.min(2*r,198),75,.64*a,0);
    };
    ghost.foreground=o=>{
      if(o.by?.cls!=='curie'||!ready())return;
      const t=ghostDue(o),d=o.b<0?-1:1,a=ago(o,t,12),inset=ease((o.t-(t-17))/17);
      if(o.t<t)paint(ctx,'acts',0,o.x,o.y+3,116,116,.37+.33*inset,-.03*d,d);
      else if(a>0)prop(5,o.x,o.y-11,117+70*(1-a),108,.89*a,.17*d,d);
    };
    flask.draw=o=>{
      if(o.by?.cls!=='curie'||!loaded('props'))return priorFlask(o);
      prop(1,o.x,o.y-o.z+18,54,55,artFade(o,3,2),.21*o.t,moveFace(o.by));
    };
    pool.draw=o=>{
      if(o.by?.cls!=='curie'||!loaded('props'))return priorPool(o);
      const r=o.r+wOf(o.by,.3),a=artFade(o,6,17);
      prop(2,o.x,o.y+r/2.2,2*o.r,2*o.r/2.2,a*.8);
      oval(o.x,o.y,r,r/2.2,a*.61);
    };
    pool.foreground=o=>{
      if(o.by?.cls!=='curie'||!loaded('props'))return;
      const a=artFade(o,5,16),rise=ease(o.t/18),beat=(o.t%30)/30;
      prop(1,o.x+o.r*.33,o.y-6,45+7*rise,28+21*rise,a*.81,.63,1);
      if(o.t>21&&beat<.3)prop(9,o.x+o.r*.10,o.y+o.r*.13,82+45*beat,61,a*.65*(1-beat/.3),-.16);
    };
    nobel.draw=o=>{
      if(o.by?.cls!=='curie'||!loaded('props'))return priorNobel(o);
      const {x,y,t,a,b,r,tg}=o, show=artFade(o,3,9),q=unit(t/o.life),d=b<0?-1:1;
      if(a===mode.sample&&live(tg)){
        const n=clamp(r|0,1,5),h=tg.isP?118:fh(tg), xx=tg.x+Math.min(45,fw(tg)*.84+12)*d,
          yy=tg.y-(tg.z||0)-h*.34, opacity=Math.max(.68,show);
        for(let j=0;j<n;j++)prop(3,xx+d*2*(j%2),yy-j*9,17+(j===4?2:0),17,opacity,d*(j%2?-.21:.27));
      }else if(a===mode.ward&&live(tg)){
        prop(5,tg.x,tg.y-(tg.z||0)-24,124-32*q,91-23*q,show*.74,d*.17);
      }else if(a===mode.wardHit&&live(tg)){
        prop(5,tg.x+27*d,tg.y-(tg.z||0)-56,98+34*q,65+29*q,show*.73,.1*d,d);
      }else if(a===mode.clean&&live(tg)){
        prop(10,tg.x-14*d,tg.y-(tg.z||0)-60-38*q,110,91,show*.81,-.23*d,d);
      }else if(a===mode.land){
        oval(x,y,r+wOf(o.by,.3),(r+wOf(o.by,.3))/2.2,show*.37);
      }else if(a===mode.pulse&&live(tg)){
        const xx=tg.x,yy=tg.y-(tg.z||0);
        prop(10,xx-r*.58,yy+39,r,79,show*.66,-.82,-1);prop(10,xx+r*.58,yy+39,r,79,show*.66,.82);
      }else if(a===mode.spend||a===mode.ultHit){
        const xx=tg?.x??x, yy=(tg?.y??y)-(tg?.z||0);
        const wide=72+13*r+(a===mode.ultHit?25:0);
        prop(a===mode.ultHit?9:5,xx,yy-31-20*q,wide*(.58+.54*ease(q*3)),wide*.77,show*.92,q*.44*d,d);
      }else if(a===mode.ultPrime){
        const xx=tg?.x??x, yy=(tg?.y??y)-(tg?.z||0);
        prop(tg?10:7,xx,yy-(tg?23:92)-25*q,tg?94:82,tg?121:82,show*.81,(-.40+q*.62)*d,d);
      }else if(a===mode.ultSeal&&live(tg)){
        prop(8,tg.x,tg.y-(tg.z||0)-100+23*q,76,76,show*.77,.36*q,d);
      }
      // Native Nobel 0/1 are invisible when custom artwork is ready; precise
      // receipts are attached only to actual sampled/resolved targets.
    };
    const q=HK.crhop.fn;
    HK.crhop.fn=(p,l)=>{
      const start=G.hk?.length||0;q(p,l);sfx('cr-blink');
      const ghost=G.hk.slice(start).find(o=>o.kind==='ghost');
      if(ghost){const tick=ghost.tick;ghost.tick=o=>{tick(o);if(o.t===30||o.a>=3&&o.t===70)sfx('cr-decoy');};}
    };
    const e=HK.crflask.fn;
    HK.crflask.fn=(p,l)=>{
      const start=G.hk?.length||0;e(p,l);sfx('cr-throw');
      const glass=G.hk.slice(start).find(o=>o.kind==='flaskfly');
      if(!glass)return;
      if(p.inp?.held?.[p.face>0?'left':'right'])glass.a=clamp(p.x+p.face*155,40,W-40);
      emit(mode.land,p,{x:glass.a,y:p.y,r:l>=2?95:80,life:glass.life+2});
      const end=glass.end;glass.end=o=>{end(o);sfx('cr-glass');};
    };
    const r=HK.crapron.fn;
    HK.crapron.fn=(p,l)=>{
      const clean=p.burn>0||p.wet>0||pinned(p);
      r(p,l);sfx('cr-casing');emit(mode.ward,p,{tg:p,life:19});
      if(clean)emit(mode.clean,p,{tg:p,life:24});
    };
    const flash=(old,shake,alpha,depth)=>{G.flash=Math.max(old,alpha);G.shake=Math.max(shake,depth);};
    const beam=HK.crburst.fn;
    HK.crburst.fn=(p,l)=>{
      const targets=foes(p).filter(live).map(e=>[e,e.rad|0,e.hp]);
      const f=G.flash,s=G.shake;beam(p,l);flash(f,s,.10,4);
      for(const [q,n,hp] of targets)if(hp>q.hp)emit(mode.spend,p,{x:q.x,y:q.y,tg:q,r:n||1,life:24});
      sfx('cr-spend');
    };
    const ult=HULT.curie.tick;
    HULT.curie.tick=(p,T,fire)=>{
      if(curieUltFrame(p)===42){
        const sampled=autoFoes(p).filter(live);ult(p,T,fire);
        emit(mode.ultPrime,p,{tg:null,life:32});
        for(const q of sampled)if(q.radBy===p&&q.rad===5)emit(mode.ultPrime,p,{tg:q,x:q.x,y:q.y,life:23});
        sfx('cr-award');
      }else if(curieUltFrame(p)===62){
        const targets=foes(p).filter(live).map(e=>[e,e.rad|0,e.hp]);
        const f=G.flash,s=G.shake;ult(p,T,fire);flash(f,s,.17,7);
        emit(mode.ultSeal,p,{tg:p,life:29});
        for(const [q,n,hp] of targets)if(hp>q.hp)emit(mode.ultHit,p,{tg:q,x:q.x,y:q.y,r:n||1,life:33});
        sfx('cr-release');
      }else ult(p,T,fire);
    };
  }});
})();
