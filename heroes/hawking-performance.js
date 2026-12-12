'use strict';

(()=>{
  const images={acts:new Image(),props:new Image()};
  images.acts.src='fx/haw-acts.webp';images.props.src='fx/haw-props.webp';
  const mode={lens:71,well:72,waveA:73,waveB:74,waveC:75,horizon:76,aim:77,bind:78,credit:79,shield:80};
  const unit=t=>Math.max(0,Math.min(1,t)),ease=t=>{const u=unit(t);return u*u*(3-2*u);};
  const has=k=>images[k].complete&&images[k].naturalWidth>0;
  const ready=()=>has('acts')&&has('props');
  function art(g,k,i,x,y,h,a=1,theta=0,face=1,depth=1){
    if(!has(k)||a<=0||h<=0)return false;
    const im=images[k],sw=im.naturalWidth/(k==='acts'?12:9),sh=im.naturalHeight,w=h*sw/sh;
    g.save();g.translate(x,y);g.rotate(theta);g.scale(face,depth);g.globalAlpha*=unit(a);
    g.drawImage(im,i*sw,0,sw,sh,-w/2,-h,w,h);g.restore();return true;
  }
  const ward=e=>has('props')&&e.barrier>0&&G.hk?.some(o=>o.kind==='new-screen'&&o.b===mode.shield&&o.by===e&&!o.dead);
  const aimOffset=p=>54*(Number(!!p.inp?.held?.down)-Number(!!p.inp?.held?.up));
  const targetY=(p,offset)=>clamp(p.y+offset,GT,GB);
  const targetX=p=>clamp(p.x+p.face*170,35,W-35);
  const basicKeys={L1:'tap',L2:'tilt',L3:'sweep',H:'heavy',HC:'heavy'};
  const basicMeta={tap:[.46,120],tilt:[.47,121],sweep:[.47,120],heavy:[.45,119]};
  const basicImages={};let basicWarm;
  function warmBasics(){
    if(!basicWarm){
      for(const name of Object.keys(basicMeta)){
        const im=new Image();im.decoding='async';im.src='spr/hawking-basic-'+name+'.webp';basicImages[name]=im;
      }
      basicWarm=Promise.allSettled(Object.values(basicImages).map(im=>im.decode()));
    }
    return basicWarm;
  }
  function basicKey(p){
    const key=p.state==='atk'&&!p.atk?.air?basicKeys[p.atk?.id]:null;
    return key&&basicImages[key]?.naturalWidth?key:null;
  }
  function basicPose(g,p,key){
    const {a0,a1}=p.atk,t=p.t;
    if((t<a0||t>a1+5)&&art(g,'acts',t<a0?10:11,0,0,120))return true;
    const im=basicImages[key],[pivot,h]=basicMeta[key],w=h*im.naturalWidth/im.naturalHeight;
    g.drawImage(im,-w*pivot,-h,w,h);return true;
  }
  function basicTrail(g,p,key){
    const {a0,a1}=p.atk,t=p.t;if(t<a0||t>a1+3)return;
    const f=1-unit((t-a0)/Math.max(1,a1+4-a0)),heavy=key==='heavy';
    art(g,'props',1,p.x+p.face*(heavy?54:40),p.y-p.z-(heavy?9:13),heavy?31:23,.51*f,.12*p.face,p.face,.70);
  }
  globalThis.HAW_ART={art,ready,mode,ward,warmBasics,basicKey,basicPose,basicTrail};
  (globalThis.SMOG_DEBUT ||= []).push({roster:[],install(){
    const oldWell=HKD['new-well'].draw,oldScreen=HKD['new-screen'].draw;
    const cast={hawlens:[0,1,8,20,115,119],hawwell:[2,3,8,21,115,117],hawshade:[4,5,5,15,114,115],
      hawrad:[6,7,10,23,114,116],ultimate:[8,9,42,66,117,119]};
    HERO_ACT_POSE.hawking=p=>{
      const f=cast[p.state==='ult'?'ultimate':p.cast];if(!f||p.t>=f[3])return false;
      const active=(G.pvp&&p.state==='ult')||p.t>=f[2];
      return art(ctx,'acts',f[active?1:0],0,0,f[active?5:4]);
    };
    const copy='Hold Up or Down to choose a lane. In PvP, the field strikes opening targets once when the cinematic ends. In PvE it pulls grounded enemies for three seconds before collapsing.';
    const zh='按住上或下选择纵深。PvP中开招时锁定范围内目标，演出结束时只结算一次。PvE中先牵引地面敌人三秒再塌缩。';
    const k=HKQ.find(([id])=>id==='hawking')?.[1];
    if(k){
      k.ud=copy;I18N.s[copy]=zh;I18N_LC.set(copy.toLowerCase(),zh);
      k.tips=['Use the lens to briefly hold a target in place, then set up a well or a two-wave field.','In PvP the lane and targets lock when you press Ultimate, and the field collapses when the cinematic ends. In PvE it still pulls for three seconds before collapsing.'];
      I18N.s[k.tips[0]]='用透镜短暂定住目标，再布置引力井或两段辐射。';
      I18N.s[k.tips[1]]='PvP：按下大招时锁定纵深及范围内目标，演出结束即塌缩。PvE：仍先牵引三秒再塌缩。';
      const S=k.sig;
      S.authoredCastPulse=(p,u)=>ready()&&(u||!!cast[p.cast]);
      S.ownsShieldPaint=ward;
      const hit=S.hit;
      S.hit=(p,e,a,d,block)=>{
        const before=p.meter;
        hit(p,e,a,d,block);
        if(p.meter>before){
          view(mode.credit,p,p.x,p.y,{life:23,a:p.face});sfx('haw-credit');
        }
      };
    }
    Object.assign(HERO_SFX,{
      'haw-basic-tap':()=>{noise(.071,.23,1660,1.40,'bandpass',0,.13,750);tone('triangle',227,121,.115,.16,.012,.07);},
      'haw-basic-heavy':()=>{noise(.123,.29,954,1.17,'bandpass',0,.19,350);tone('sine',151,51,.178,.20,.013,.17);},
      'haw-basic-guard':()=>{noise(.078,.20,2880,1.48,'bandpass',0,.13,900);tone('triangle',487,240,.12,.145,.01,.075);},
      'haw-fit':()=>{tone('triangle',612,820,.165,.16,0,.10,.02);arp([812,1013],.071,.13,.10,'sine',.04,.15);},
      'haw-focus':()=>{noise(.14,.20,2144,1.68,'bandpass',0,.08,3150);tone('triangle',952,463,.16,.19,.013,.09);},
      'haw-seed':()=>{tone('sine',372,114,.21,.21,0,.09,.025);noise(.20,.13,495,.95,'bandpass',.023,.12,289);},
      'haw-well':()=>{tone('triangle',177,75,.26,.23,0,.11,.009);noise(.22,.25,564,1.8,'bandpass',.018,.11,210);},
      'haw-panel':()=>{arp([496,742,1058],.039,.18,.105,'triangle',0,.13);noise(.13,.17,1440,1.3,'bandpass',.06,.07,2210);},
      'haw-chip':()=>{noise(.18,.18,3010,1.7,'bandpass',0,.065,1578);tone('triangle',1040,601,.12,.13,.009,.09);},
      'haw-index':()=>{tone('triangle',335,525,.11,.16,0,.09,.018);noise(.145,.14,1030,1.28,'bandpass',.025,.08,1920);},
      'haw-amber':()=>{arp([710,922,1198],.025,.11,.11,'triangle');noise(.12,.18,3370,1.35,'bandpass',.036,.07,1200);},
      'haw-violet':()=>{tone('triangle',459,241,.18,.20,0,.11);noise(.16,.25,1400,2,'bandpass',.02,.12,510);},
      'haw-wide':()=>{tone('sine',267,108,.23,.19,0,.16,.023);noise(.15,.29,1950,1.15,'bandpass',.075,.13,690);},
      'haw-aim':()=>{arp([358,534,708],.063,.21,.115,'sine',.01,.20);},
      'haw-horizon':()=>{tone('triangle',184,100,.32,.19,0,.16,.034);noise(.26,.18,401,.95,'bandpass',.052,.11,760);},
      'haw-collapse':()=>{tone('sine',137,34,.39,.34,0,.12,.017);noise(.28,.26,318,1.05,'bandpass',.021,.17,870);},
      'haw-credit':()=>{arp([578,699,908],.033,.14,.082,'sine',0,.09);},
    });
    const beat={ [mode.lens]:13,[mode.well]:72,[mode.waveA]:26,[mode.waveB]:91,[mode.waveC]:142,[mode.horizon]:180 };
    const bands=[mode.waveA,mode.waveB,mode.waveC];
    const paint=(i,x,y,h,a=1,t=0,d=1,s=1)=>art(ctx,'props',i,x,y,h,a,t,d,s);
    const direction=o=>o.a<0?-1:1;
    const palette={lens:'#d1bcee',well:'#a6a1e2',horizon:'#ecc18d',wave:['#ecc593','#d7b8f6','#c48de2']};
    function view(z,by,x,y,opt){return hkFx({kind:'new-well',z,by,x,y,...opt});}
    function arc(x,y,r,ry,col,a,dash=true){
      ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=col;ctx.lineWidth=dash?1.5:2;
      if(dash)ctx.setLineDash([7,5]);ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,2*Math.PI);ctx.stroke();ctx.restore();
    }
    const hitR=o=>o.r+(G.pvp?PT.w*.4:0);
    const depth=o=>o.r*.54;
    function path(col,w,xy,a){
      ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(xy[0],xy[1]);
      for(let j=2;j<xy.length;j+=2)ctx.lineTo(xy[j],xy[j+1]);ctx.stroke();ctx.restore();
    }
    function crystal(x,y,t,d,a){
      ctx.save();ctx.globalAlpha*=a;ctx.fillStyle='#ffe0b2';
      for(let i=0;i<9;i++){const j=i%2?-1:1;ctx.fillRect(x+d*j*(3+(i+3)*t*4),y-i*2-15*Math.sin(t*Math.PI),i%4===0?4:2,1.5);}
      ctx.restore();
    }
    function firstDue(o){
      return !G.hk?.some(q=>q!==o&&q.by===o.by&&q.kind===o.kind&&q.x===o.x&&q.y===o.y&&q.t===o.t&&bands.includes(q.z)&&q.z<o.z&&q.t<beat[q.z]);
    }
    HKD['new-well'].draw=o=>{
      if(!has('props'))return oldWell(o);
      const {x,y,t,z}=o,d=direction(o),a=artFade(o,3,12);
      if(z===mode.aim){
        if(o.r>0){
          arc(x,y,hitR(o),depth(o),palette.horizon,a*.44);
          paint(8,x,y+9,72,a*.68,d*.09,d,.61);
        }
        return;
      }
      if(z===mode.horizon||z===mode.lens||z===mode.well||bands.includes(z)){
        const n=z===mode.horizon&&o.b===1?0:beat[z],age=t-n,ahead=age<0;
        const r=hitR(o),ry=depth(o),u=ease((age+18)/18),fade=(1-ease(Math.max(0,age)/14))*a;
        if(bands.includes(z)){
          const i=bands.indexOf(z);
          if(ahead&&firstDue(o))arc(x,y,r,ry,palette.wave[i],a*(.46+.40*u));
          if(age>=0)arc(x,y,r,ry,palette.wave[i],fade*.35,false);
          return;
        }
        if(z===mode.lens){
          if(ahead)arc(x,y,r,ry,palette.lens,a*(.44+.43*u));
          if(age>=0)for(const k of [-1,1])path('#beabe8',1.7,[x,y,x+k*r*.23,y-7,x+k*r*.59,y+ry*.24],fade*.73);
          return;
        }
        if(z===mode.well){
          if(ahead)for(const k of [-1,1]){
            const s=1-(t%27)/27,xx=x+k*(r*.17+r*.60*s);
            paint(3,xx,y+8,65,a*(.36+.25*s),k*.13,-k,.43);
          }
          arc(x,y,r,ry,palette.well,ahead?a*.68:fade*.46);
          return;
        }
        if(z===mode.horizon){
          arc(x,y,r,ry,palette.horizon,ahead?a*(.38+.44*u):fade*.57);
          if(ahead){
            // A long-lived horizon should not cover an opponent's face and
            // silhouette. The aperture keeps its center; fighters draw over it.
            const rise=ease(t/36);
            paint(6,x,y-30-17*rise,142+24*rise,fade*.91,d*(.08+.07*Math.sin(t*.107)),d,.79);
          }
          for(const k of [-1,1]){
            const s=1-(t%31)/31;
            paint(3,x+k*r*(.15+.56*s),y+ry*.38,80,a*(.33+s*.37),k*-.19,-k,.39);
          }
          return;
        }
      }
      if(z!==mode.bind&&z!==mode.credit)oldWell(o);
    };
    HKD['new-well'].foreground=o=>{
      if(!has('props'))return;
      const {x,y,z,t,by}=o,d=direction(o),a=artFade(o,z===mode.horizon&&o.b===1?1:3,12),age=t-(z===mode.horizon&&o.b===1?0:(beat[z]||0)),ahead=age<0;
      const lead=ease((age+18)/18),tail=(1-ease(Math.max(0,age)/15))*a;
      if(z===mode.lens){
        const width=23+22*(1-lead);
        for(const k of [-1,1])
          paint(k<0?0:1,x+k*width,y-17+Math.abs(k)*4,64-7*Math.abs(age/16),tail*.95,k*(.34-.23*lead),k);
        if(!ahead){paint(7,x+7*d,y+4,69,tail*.74,d*.28,d,.59);crystal(x,y-21,unit(age/14),d,tail*.82);}
      }else if(z===mode.well){
        const glow=a*(.71+.24*Math.sin(t*.13)),rise=ease(t/13);
        if(ahead)paint(2,x+d*4,y-13-25*(1-rise),89,glow,d*.08*(1-rise),d);
        else paint(7,x+7*d,y-5,105+22*lead,tail*.91,d*.16,d,.72);
      }else if(bands.includes(z)){
        const i=bands.indexOf(z);
        if(ahead&&firstDue(o)){
          const r=hitR(o),ry=depth(o),wide=36+36*lead;
          for(const s of [-1,1])paint(5,x+s*r*(.31+.18*lead),y+ry*.18,wide,tail*.94,s*(.18+.26*lead),s,.83);
          for(let j=0;j<=i;j++)paint(5,x-19+i*3+j*17,y-38,33,tail*.67,.09*Math.sin(t*.22+j),d,.81);
        }else if(age>=0){
          const r=hitR(o),ry=depth(o),e=ease(age/12);
          for(let j=0;j<5;j++){
            const th=(j+.13*i)*Math.PI/2.7;
            paint(7,x+Math.cos(th)*r*(.37+.49*e),y+Math.sin(th)*ry*.71,50+9*i,tail*.91,th*.37,d,.74);
          }
        }
      }else if(z===mode.horizon){
        if(ahead){

          if(lead>.02)paint(8,x+29*d,y-14,64+21*lead,tail*.65*lead,.08*d,d);
        }else{
          const u=ease(age/13);
          paint(6,x,y-33+14*u,166-113*u,tail*.92,.21*d*u,d,.78);
          paint(7,x+17*d,y-7,123+36*u,tail*.87,d*.08,d,.69);
          crystal(x,y-24,u,d,tail*.91);
        }
      }else if(z===mode.bind&&o.tg?.hp>0){
        const q=o.tg;
        paint(1,q.x+d*14,q.y-q.z+1,36,a*.86,-d*.35,d,.62);
      }else if(z===mode.credit&&by?.hp>0){
        paint(1,by.x+26*d,by.y-by.z-54,34,a*.82,d*.16,d);
      }
    };
    HKD['new-screen'].draw=o=>{
      if(o.b!==mode.shield||!has('props'))return oldScreen(o);
      const p=o.by;if(!p||p.hp<=0||p.barrier<=0)return;
      const d=p.face<0?-1:1,a=artFade(o,3,14),u=ease(o.t/8);
      const ratio=unit(p.barrier/Math.max(1,o.px||o.r));
      paint(4,p.x+d*(19+15*u),p.y-p.z-27,89,a*(.61+.38*ratio),d*(.23-.37*u),d,.84+.16*u);
    };
    delete DEBUT_FIELD_PAINT['new-well'];
    function source(h,id,phase,launch,impact,watchPin=false){
      const old=HK[id].fn;
      HK[id].fn=(p,l)=>{
        const start=G.hk?.length??0;old(p,l);
        G.hk.slice(start).filter(o=>o.kind==='new-well'&&o.by===p).forEach((o,i)=>{
          // Native callbacks still apply their original source, geometry, timing, damage and pins.
          o.z=phase+i;o.a=p.face;
          const native=o.tick,template=watchPin&&(id==='hawlens'||i===0);
          o.tick=q=>{
            const fires=q.t===h[i];
            const before=fires&&template?foes(q.by).map(e=>[e,e.pinUntil||0]):[];
            native(q);
            if(fires&&live(q.by)){
              sfx(impact[i]);
              for(const [e,end] of before)if(e.pinUntil>end&&e.pinUntil>G.frame)
                view(mode.bind,q.by,e.x,e.y,{life:e.pinUntil-G.frame,tg:e,a:q.a,tick:o=>{
                  if(!live(e)||e.pinUntil<=G.frame)o.dead=true;
                  else {o.x=e.x;o.y=e.y;}
                }});
            }
          };
        });
        sfx(launch);
      };
    }
    source([13],'hawlens',mode.lens,'haw-fit',['haw-focus'],true);
    source([72],'hawwell',mode.well,'haw-seed',['haw-well']);
    source([26,91,142],'hawrad',mode.waveA,'haw-index',['haw-amber','haw-violet','haw-wide'],true);
    const r=HK.hawshade.fn;
    HK.hawshade.fn=(p,l)=>{
      const start=G.hk?.length??0,before=new Map(allies(p).map(q=>[q,q.barrier||0]));r(p,l);
      for(const o of G.hk.slice(start).filter(o=>o.kind==='new-screen')){
        const q=o.by,delta=(q.barrier||0)-(before.get(q)||0);
        if(delta<=0){o.dead=true;continue;}
        o.b=mode.shield;o.px=q.barrier;o.py=q.y;
        const prev=o.tick;o.tick=x=>{
          const active=q.barrierT>0;prev(x);
          if(x.dead&&active&&q.hp>0&&q.barrier<=0)sfx('haw-chip');
        };
      }
      sfx('haw-panel');
    };
    const horizonRadius=230,collapseHits=T=>({dmg:54+11*(T-1),el:'energy',kb:6,stun:17,ult:true,noMeter:true});
    const opening={commitOnly:true,lockFrames:0,
      openingOrigin:p=>({x:targetX(p),y:targetY(p,aimOffset(p)),face:p.face}),
      contains:(o,q)=>((q.x-o.x)/(horizonRadius+fw(q)*.4))**2+((q.y-o.y)/(horizonRadius*.54))**2<=1,
      settle(p,stage){
        const {x,y,face}=stage.origin,r=horizonRadius;
        view(mode.horizon,p,x,y,{r,a:face,b:1,life:26});
        noteSkillGuide(0,x,y,r+PT.w*.4,r*.54,0);
        for(const q of foes(p))if(live(q)&&stage.anchors.has(q.uid)){
          // The old static field hit did not flinch. Keep that and the original source cap/defenses.
          const anchor=stage.anchors.get(q.uid);
          hkHit(p,q,{...collapseHits(p.ultTier||1),chip:true},anchor.x>=x?1:-1);
        }
        sfx('haw-collapse');
      }
    };
    HULT.hawking={pvpStage:opening,tick:(p,T,fire)=>{
      if(G.pvp&&p.ultTok?.opening)return;
      if(p.t===1){
        const shift=aimOffset(p);
        p.hawLane=shift;
        view(mode.aim,p,targetX(p),targetY(p,shift),{r:horizonRadius,life:43,a:p.face,tick:o=>{
          if(!live(p)||p.state!=='ult'||p.t>=42){o.dead=true;return;}
          o.x=targetX(p);o.y=targetY(p,shift);o.a=p.face;
        }});
        sfx('haw-aim');
      }
      if(!fire)return;
      const x=targetX(p),y=targetY(p,p.hawLane??0),r=horizonRadius;
      p.hawLane=null;
      view(mode.horizon,p,x,y,{r,a:p.face,life:195,tick:o=>{
        if(!live(p))return;
        if(o.t<180)for(const q of foes(p))if(Math.hypot(q.x-x,(q.y-y)*1.85)<=r&&!pinned(q)&&!hasWakeArmor(q)&&q.z<18&&Math.abs(q.x-x)>12)
          q.vx=clamp(q.vx+(x-q.x)*.06*(G.pvp?.65:1),-3.6,3.6);
        if(o.t===180){
          hkArea(p,x,y,r,collapseHits(T),null,r*.54);
          sfx('haw-collapse');
        }
      }});
      sfx('haw-horizon');
    }};
  }});
})();
