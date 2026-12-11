'use strict';

(()=>{
  const imgs={acts:new Image(),props:new Image(),riders:new Image(),rail:new Image()};
  imgs.acts.src='fx/gy-acts.webp';imgs.props.src='fx/gy-props.webp';imgs.riders.src='fx/gy-riders.webp';imgs.rail.src='fx/gy-gate-rail.webp';
  const mode={step:20,mark:21,blade:22,latch:23,ward:24,fracture:25,gate:26,threshold:27,dragon:31,pledge:29,focus:30};
  const readyKey=k=>!!(imgs[k].complete&&imgs[k].naturalWidth);
  const ready=()=>readyKey('acts')&&readyKey('props');
  const sat=v=>Math.max(0,Math.min(1,v)),ease=v=>{const n=sat(v);return n*n*(3-2*n);};
  function art(g,key,tile,x,y,h,alpha=1,angle=0,face=1,stretch=1){
    if(!readyKey(key)||alpha<=0||h<=0)return false;
    const image=imgs[key],sw=image.naturalWidth/(key==='acts'?12:key==='props'?9:2),sh=image.naturalHeight,w=sw*h/sh;
    g.save();g.translate(x,y);g.rotate(angle);g.scale(face,stretch);g.globalAlpha*=sat(alpha);
    g.drawImage(image,tile*sw,0,sw,sh,-w/2,-h,w,h);g.restore();return true;
  }
  const hasWard=e=>readyKey('props')&&e.barrier>0&&G.hk?.some(o=>!o.dead&&
    ((o.z===mode.ward&&o.by===e&&o.kind==='gy-ring')||(o.z===mode.pledge&&o.tg===e&&o.kind==='gy-ring')));
  const gateReach=l=>l>=2?318:265;
  const gateOffset=r=>Math.round(r*.60),GATE_BAND=48,GATE_STEP_CAP=42;
  function gateSeam(g,x,y,b,alpha,armed){
    if(alpha<=0)return;
    const painted=art(g,'rail',armed?1:0,x,y+b+9,b*2+23,alpha*(armed?1:.84));
    if(!painted)for(const side of [-1,1])
      art(g,'props',3,x,y+side*(b-5),29,alpha*.82,-side*.055);
    // The hairline is a footprint aid, not the primary stage artwork.
    g.save();g.globalAlpha*=alpha*(painted?.43:.82);g.strokeStyle=armed?'#d7edba':'#d0ca8b';g.lineWidth=armed?1.2:1;
    if(!armed)g.setLineDash([5,4]);
    g.beginPath();g.moveTo(x,y-b);g.lineTo(x,y+b);g.stroke();
    g.restore();
  }
  globalThis.GUAN_ART={art,ready,hasWard,mode,gateReach,gateOffset,gateBand:GATE_BAND,gateSeam,railReady:()=>readyKey('rail')};
  (globalThis.SMOG_DEBUT ||= []).push({roster:[],install(){
    const jade='#81d5a9',pale='#d2facd',bronze='#dabc79',dark='#486c60';
    const c=(i,x,y,h,a=1,angle=0,d=1,stretch=1)=>art(ctx,'props',i,x,y,h,a,angle,d,stretch);
    const atk=(dmg,more={})=>({dmg,el:'steel',...more});
    const ahead=(p,l)=>clamp(p.x+p.face*l,30,W-30);
    function still(p){return p.z<2&&Math.abs(p.vx)<.6&&Math.abs(p.vy)<.6&&['idle','walk'].includes(p.state);}
    function team(p,r=288){return allies(p).filter(q=>q!==p&&q.hp>0&&Math.hypot((q.x-p.x)/r,(q.y-p.y)/115)<=1)
      .sort((a,b)=>targetDistance(p,a)-targetDistance(p,b));}
    const emit=(kind,z,by,opts)=>hkFx({kind,z,by,...opts});
    const insideLane=(o,e)=>e.z<16&&(e.x-o.x)*o.a>=0&&(e.x-o.x)*o.a<=o.r&&Math.abs(e.y-o.y)<o.b;
    const cast={gyStep:[0,1,6,17,108,113],gyCrescent:[2,3,8,19,109,119],gyWard:[4,5,5,15,111,109],gyGate:[6,7,8,21,113,118],
      ultimate:[8,9,42,68,120,125]};
    HERO_ACT_POSE.guanyu=p=>{
      const a=cast[p.state==='ult'?'ultimate':p.cast];
      if(!a||p.t>=a[3])return false;
      const release=p.t>=a[2];
      return art(ctx,'acts',a[release?1:0],0,0,a[release?5:4],1);
    };
    const sig=HKQ.find(([id])=>id==='guanyu')?.[1].sig;
    if(sig){
      sig.authoredCastPulse=(p,ult)=>ready()&&(ult||!!cast[p.cast]);
      sig.ownsShieldPaint=hasWard;
      sig.basicSound=a=>['H','HC','AS'].includes(a.id)?'gy-basic-heavy':'gy-basic-light';
      sig.basicPaint=p=>{
        const a=p.atk;if(p.state!=='atk'||!a||p.t<a.a0||p.t>a.a1+3)return;
        const heavy=['H','HC','AS'].includes(a.id),u=sat((p.t-a.a0)/Math.max(2,a.a1-a.a0+3)),d=p.face;
        // Painted jade flakes only; the character pose remains the single weapon silhouette.
        for(let i=0;i<(heavy?3:2);i++)c(8,p.x+d*((heavy?54:44)+i*12+u*8),p.y-p.z-(heavy?44:60)+i*10,
          heavy?22:14,(1-u)*(heavy?.66:.48),d*(.17+i*.21+u*.26),d);
      };
      const tick=sig.tick;
      sig.tick=p=>{
        const prev=p.sigK;tick(p);
        if(p.sigK===60&&prev<60&&still(p)){
          emit('gy-moon',mode.focus,p,{x:p.x,y:p.y,z:mode.focus,life:15,a:p.face});sfx('gy-prepare');
        }
      };
    }
    Object.assign(HERO_SFX,{
      'gy-basic-light':()=>{tone('triangle',676,314,.095,.17);noise(.10,.15,1980,1.4,'bandpass');},
      'gy-basic-heavy':()=>{tone('triangle',251,99,.18,.27);noise(.17,.24,980,1.2,'bandpass',.01);},
      'gy-foot':()=>{noise(.13,.30,395,.95,'bandpass',0,.04,180);tone('sine',121,60,.13,.25,.02,.045);},
      'gy-sweep':()=>{noise(.17,.31,2800,1.32,'bandpass',0,.095,693);tone('triangle',474,208,.12,.18,.016,.085);},
      'gy-tassel':()=>{noise(.15,.19,1880,.87,'bandpass',.004,.08,3802);tone('sine',452,531,.10,.14,.005,.03);},
      'gy-latch':()=>{tone('triangle',880,462,.15,.18,0,.10,.012);noise(.065,.17,2100,2.1,'bandpass',.024,.07,1080);},
      'gy-oath':()=>{arp([554,741,1090],.047,.19,.11,'triangle',0,.16);noise(.12,.19,883,1.1,'bandpass',.07,.11,1700);},
      'gy-split':()=>{noise(.14,.32,2590,1.12,'bandpass',0,.11,1120);arp([1556,1296,680],.028,.17,.095,'sine',.015,.14);},
      'gy-rope':()=>{noise(.21,.23,640,1.14,'bandpass',0,.07,475);tone('triangle',186,115,.14,.22,.072,.05);},
      'gy-sill':()=>{noise(.22,.27,1210,1.15,'bandpass',0,.14,603);tone('sine',130,49,.22,.22,.013,.13,.008);},
      'gy-prayer':()=>{arp([370,463,554],.065,.25,.15,'triangle',.04,.21);noise(.19,.17,1700,1.13,'bandpass',.034,.09,3650);},
      'gy-decrescent':()=>{tone('triangle',378,190,.24,.22,0,.12,.016);noise(.20,.31,2310,1.36,'bandpass',.02,.10,1050);},
      'gy-prepare':()=>{tone('triangle',672,902,.11,.15,0,.10,.022);},
    });
    function line(col,width,points){
      ctx.beginPath();ctx.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
      ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke();
    }
    function oval(x,y,r,b,a,color=jade){
      ctx.save();ctx.lineWidth=1.6;ctx.setLineDash([7,5]);ctx.strokeStyle=color;ctx.globalAlpha*=a;
      ctx.beginPath();ctx.ellipse(x,y,r,b,0,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    function slash(x,y,w,h,d,alpha){
      ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.scale(d,1);
      ctx.fillStyle=jade;ctx.beginPath();ctx.moveTo(-w*.63,h*.13);ctx.quadraticCurveTo(w*.42,h*.41,w*.82,-h*.78);
      ctx.quadraticCurveTo(w*.44,h*.01,-w*.63,h*.13);ctx.fill();
      ctx.globalAlpha*=.95;line(pale,1.65,[-w*.28,h*.16,w*.31,h*.10,w*.67,-h*.43]);ctx.restore();
    }
    function chips(x,y,t,d,a,n=7){
      ctx.save();ctx.globalAlpha*=a;ctx.fillStyle=bronze;
      for(let i=0;i<n;i++){const j=i/(n-1)-.5;ctx.fillRect(x+d*j*(12+72*t),y+j*18-20*Math.sin(t*Math.PI),2+i%3,2);}
      ctx.restore();
    }
    const old={};
    for(const k of ['gy-moon','gy-lane','gy-ring']){old[k]=HKD[k].draw;delete DEBUT_FIELD_PAINT[k];}
    HKD['gy-moon'].draw=o=>{
      if(!readyKey('props'))return old['gy-moon'](o);
      const {x,y,t,by}=o,d=o.a<0?-1:1,f=artFade(o,2,8),q=o.tg;
      if(o.z===mode.blade){
        slash(x-d*24,y-18,57,22,d,.46*f);
        c(0,x+d*8,y-15,72,f,d*(.28+.11*Math.sin(t*.22)),d);
        chips(x-d*29,y-21,(t%9)/9,d,.37*f,6);
      }else if(o.z===mode.latch||o.z===mode.threshold){
        if(!q)return;
        const a=artFade(o,2,7),y0=q.y-q.z;
        c(o.z===mode.latch?0:2,q.x,y0+6,38,a*.86,d*.27,d,.67);
        if(o.z===mode.latch)slash(q.x,y0-4,41,26,d,a*.51);
      }else if(o.z===mode.focus&&by?.sigK>=60){
        c(5,by.x+d*17,by.y-by.z-30,62,f*.56,d*.18,d);
      }else old['gy-moon'](o);
    };
    HKD['gy-ring'].draw=o=>{
      if(!readyKey('props'))return old['gy-ring'](o);
      const {x,y,t,r,by}=o,d=o.a<0?-1:1,f=artFade(o,2,12);
      if(o.z===mode.mark){
        oval(x,y,r,o.b,f*.83,pale);
        c(4,x,y+3,31,f*.8,.29*d,d,.61);
      }else if(o.z===mode.step){
        const a=ease(t/5),rem=1-ease((t-6)/15),origin=o.px??x;
        if(Math.abs(origin-x)>4)c(4,origin+(x-origin)*ease(t/5),y+4,37,rem*.76,d*.32,d,.74);
        oval(x,y,r,o.b,.54*rem);
        slash(x,y-10,r*.84*(.55+a*.45),38,d,rem*.91);
        c(0,x+d*a*r*.42,y-8,69,rem*.66,d*(.35-a*.31),d);
        chips(x,y+3,a,d,rem*.70,9);
      }else if(o.z===mode.ward||o.z===mode.pledge){
        // The ceremonial guard is attached in the opt-in foreground pass.
      }else if(o.z===mode.fracture){
        c(8,x+d*t*2,y-25+t*.44,78,f,d*t*.068,d);
        chips(x,y-37,sat(t/14),d,f,11);
      }else if(o.z>=mode.dragon&&o.z<mode.dragon+3){
        const index=o.z-mode.dragon,beat=22+index*26,age=t-beat;
        const hitR=r-16+(G.pvp?PT.w*.4:0),wh=1-ease(Math.max(0,age)/13);
        const prep=age<0?sat(1+age/16):0;
        if(age<0)oval(x,y,hitR,o.b,f*(.19+.62*prep),jade);
        ctx.save();ctx.globalAlpha*=f*wh;ctx.translate(x,y);ctx.scale(d,1);
        for(let i=0;i<3;i++){
          ctx.globalAlpha=(i<=index?.86:.32)*f*wh;
          line(i===index?pale:bronze,2,[-24+i*18,-1,-14+i*18,-9,-3+i*18,-1,-14+i*18,8,-24+i*18,-1]);
        }
        ctx.restore();
      }else old['gy-ring'](o);
    };
    HKD['gy-ring'].foreground=o=>{
      if(!readyKey('props'))return;
      const {x,y,t,r,by}=o,d=o.a<0?-1:1,f=artFade(o,2,12);
      if(o.z===mode.ward||o.z===mode.pledge){
        const q=o.z===mode.ward?by:o.tg;
        if(!q||q.hp<=0||q.barrier<=0)return;
        const isWard=o.z===mode.ward, face=q.face<0?-1:1;
        // Keep the bronze/jade plate beside the weapon hand, with inward room at
        // the walls. Its position tracks the protected actor, not the cast origin.
        const side=q.x+face*42<26||q.x+face*42>W-26?-face:face;
        const unfold=ease(t/12),px=q.x+side*(31+11*unfold),py=q.y-q.z-21-5*unfold;
        const solid=sat(q.barrier/Math.max(1,r)),a=artFade(o,5,14)*(.69+solid*.30);
        c(1,px,py,(isWard?79:65)*(0.84+0.16*unfold),a,side*(.21-.13*unfold),side,.88);
        if(solid<.80)line('#baf0c1',1.45,[px+side*5,py-44,px-side*6,py-35,px+side*3,py-27]);
      }else if(o.z>=mode.dragon&&o.z<mode.dragon+3){
        const index=o.z-mode.dragon,age=t-(22+index*26);
        if(age< -9||age>=15)return;
        const hitR=r-16+(G.pvp?PT.w*.4:0),wh=1-ease(Math.max(0,age)/13);
        const rise=ease((age+9)/9),sweep=ease((age+1)/9);
        const gx=x+d*hitR*(sweep*.63-.34),gy=y-10-(1-rise)*47;
        // Keep the first crescent beyond the windup silhouette: the hit guide
        // is still centered on the authoritative lane underneath.
        const readX=gx+(index===0?d*13*(1-sweep*.55):0);
        c(index===1?5:0,readX,gy+8,index===1?94:99,f*wh,d*(index*.19-.42+sweep*.38),d);
        if(age>=0){slash(gx,y-1,hitR*.61,47,d,wh*f*.81);chips(x,y,sweep,d,f*wh,9);}
      }
    };
    HKD['gy-lane'].draw=o=>{
      if(o.z!==mode.gate)return old['gy-lane'](o);
      const {x,y,t,r,b}=o,d=o.a<0?-1:1,f=artFade(o,3,14),before=t<27,low=before?.8:.57,back=before&&G.pvp?PT.w*.5:0;
      const cross=o.px??x+d*gateOffset(r);
      if(before){
        ctx.save();ctx.globalAlpha*=f*low;ctx.strokeStyle=pale;ctx.lineWidth=1.4;ctx.setLineDash([7,4]);
        ctx.strokeRect(d>0?x-back:x-r,y-b,r+back,2*b);ctx.restore();
        gateSeam(ctx,cross,y,b,f*(.36+.16*ease(t/23)),false);
        for(const s of [-1,1])for(let i=0;i<6;i++){
          const px=x+d*(11+i*(r-22)/5),py=y+s*(b-4);const a=sat((t-i*2)/9);
          if(a){ctx.save();ctx.globalAlpha*=a*f;line(bronze,2,[px-d*6,py,px,py-s*4,px+d*6,py]);ctx.restore();}
        }
        c(5,x+d*29,y-14,82,f*.88,d*(.34-.47*ease(t/26)),d);
      }else{
        const a=ease((t-27)/10);
        gateSeam(ctx,cross,y,b,f*(.73+.25*a),true);
        const age=t-27,wh=1-ease(age/14);
        if(wh>0){const tip=x+d*r*ease(age/10);slash(tip,y-9,98,64,d,wh*f);c(0,tip,y-6,88,f*wh,d*.29,d);}
      }
    };

    HK.gyStep={...HK.gyStep,
      tick:(p,t,l)=>{
        if(t!==1)return;
        const dest=pinned(p)?p.x:ahead(p,l>=2?145:105);
        emit('gy-ring',mode.mark,p,{x:dest,y:p.y,r:(l>=3?117:92)+(G.pvp?PT.w*.4:0),b:43,a:p.face,life:7});
      },
      fn:(p,l)=>{
        const from=p.x;hkDash(p,ahead(p,l>=2?145:105),p.y);
        const r=l>=3?117:92;
        hkArea(p,p.x,p.y,r,atk(12+3*l),e=>Math.abs(e.z-p.z)<=54,43);
        emit('gy-ring',mode.step,p,{x:p.x,y:p.y,r:r+(G.pvp?PT.w*.4:0),b:43,a:p.face,px:from,py:p.y,life:21});
        sfx('gy-foot');sfx('gy-sweep');
      }};
    HK.gyCrescent={...HK.gyCrescent,fn:(p,l)=>{
      emit('gy-moon',mode.blade,p,{x:p.x,y:p.y,a:p.face,b:31,life:l>=2?64:51,tick:o=>{
        o.x+=o.a*8;o.hits||=new Set();
        for(const e of foes(o.by)){
          if(!live(e)||o.hits.has(e)||e.z>35||Math.abs(e.x-o.x)>fw(e)*.5+20||Math.abs(e.y-o.y)>o.b)continue;
          o.hits.add(e);const hp=e.hp;hkHit(o.by,e,atk(14+2*l,{kb:2}),o.a);
          if(e.hp<hp&&pinE(e,o,90,90)){
            emit('gy-moon',mode.latch,o.by,{x:e.x,y:e.y,tg:e,a:o.a,life:16});sfx('gy-latch');
          }else{
            emit('gy-ring',mode.fracture,o.by,{x:o.x,y:o.y,z:mode.fracture,a:o.a,life:13});sfx('gy-split');
          }
          if(o.hits.size>=(l>=3?2:1)){o.dead=true;return;}
        }
      }});
      sfx('gy-tassel');
    }};
    function shield(q,hp,t){
      if(!q||q.hp<=0||q.barrier>hp)return false;
      q.barrier=hp;q.barrierT=t;return true;
    }
    HK.gyWard={...HK.gyWard,fn:(p,l)=>{
      const hp=G.pvp?10:13+3*l,t=l>=3?190:150;
      if(!shield(p,hp,t))return;
      p.gyWardUntil=G.frame+t;p.gyBreaker=null;
      emit('gy-ring',mode.ward,p,{x:p.x,y:p.y,r:hp,a:p.face,life:t,tick:o=>{
        const q=o.by;if(!live(q)||q.gyWardUntil<=G.frame){o.dead=true;return;}
        o.x=q.x;o.y=q.y;
        if(q.barrier>0)return;
        emit('gy-ring',mode.fracture,q,{x:q.x,y:q.y-q.z,a:q.face,life:17});sfx('gy-split');
        const e=G.pvp?actualCounterSource(q,q.gyBreaker):hkNear(q,q.x,q.y,156);
        if(e&&targetDistance(q,e)<156){
          const before=e.pvpSkillStunUntil||0;
          const controlled=e.isP?(stunP(e,27,true),(e.pvpSkillStunUntil||0)>before):pinE(e,o,90,90);
          if(controlled){emit('gy-moon',mode.latch,q,{x:e.x,y:e.y,tg:e,a:q.face,life:18});sfx('gy-latch');}
        }
        q.gyWardUntil=0;q.gyBreaker=null;o.dead=true;
      }});
      sfx('gy-oath');
    }};
    HK.gyGate={...HK.gyGate,fn:(p,l)=>{
      const r=gateReach(l),samples=new WeakMap();
      emit('gy-lane',mode.gate,p,{x:p.x,y:p.y,r,a:p.face,b:GATE_BAND,px:Math.round(p.x+p.face*gateOffset(r)),py:p.y,life:l>=3?175:147,tick:o=>{
        if(o.t===27){
          const from=o.x-o.a*(G.pvp?PT.w*.5:0),to=o.x+o.a*o.r,hit=atk(23+3*l,{kb:2,stun:18});
          noteSkillGuide(1,Math.min(from,to),o.y,Math.max(from,to),o.b,0);
          for(const e of foes(o.by).slice())if(live(e)&&e.z<=54&&(e.x-o.x)*o.a>-fw(e)*.5&&
            (e.x-o.x)*o.a<o.r&&Math.abs(e.y-o.y)<o.b)hkHit(o.by,e,hit,o.a);
          sfx('gy-sill');
        }
        if(o.t<=27)return;
        for(const e of foes(o.by)){
          if(!live(e)||!insideLane(o,e))continue;
          const was=samples.get(e),side=Math.sign(e.x-o.px);
          // A sampled step may be a normal dash or a shove, but a large one-tick
          // placement (blink, revive, snap) is not travel through the crossbar.
          const continuous=was?.tick===o.t-1&&Math.hypot(e.x-was.x,e.y-was.y)<=GATE_STEP_CAP;
          // Exact-centre feet don't arm or fire the trap themselves. They can
          // remember the side they walked in from only on a continuous path.
          samples.set(e,{tick:o.t,x:e.x,y:e.y,side:side||(continuous?was.side:0)});
          if(!continuous||!was.side||!side||was.side===side||!pinE(e,o,90,90))continue;
          emit('gy-moon',mode.threshold,o.by,{x:e.x,y:e.y,tg:e,a:o.a,life:15});sfx('gy-latch');
        }
      }});
      sfx('gy-rope');
    }};
    const crescent=(p,i)=>ahead(p,96+i*105);
    const covers=(origin,q,i)=>((q.x-crescent(origin,i))/(97+fw(q)*.4))**2+((q.y-origin.y)/55)**2<=1;
    HULT.guanyu={pvpStage:{fireAt:9,recoveryAt:100,lockFrames:88,
      contains:(origin,q)=>[0,1,2].some(i=>covers(origin,q,i))},tick:(p,T,fire)=>{
      if(!fire)return;
      const stage=p.ultTok?.stage;const origin=stage?.origin||p;
      const n=G.pvp?9:12+T*3;
      for(const q of [p,team(p)[0]])if(shield(q,n,152))
        emit('gy-ring',mode.pledge,p,{x:q.x,y:q.y,tg:q,r:n,a:p.face,life:152,tick:o=>{
          if(!live(q)||q.barrier<=0||q.barrier>n||q.barrierT>o.life-o.t+2)o.dead=true;
        }});
      for(let i=0;i<3;i++)emit('gy-ring',mode.dragon+i,p,{
        x:crescent(origin,i),y:origin.y,r:113,b:55,life:117,a:p.face,tick:o=>{
          if(o.t!==22+i*26)return;
          if(stage&&G.ultStage!==stage)return;
          hkArea(o.by,o.x,o.y,o.r-16,atk(36+T*4,{ult:true,noMeter:true,stun:22}),null,o.b);sfx('gy-decrescent');
          if(stage){
            // Release each original target only after its final eligible crescent.
            for(const [uid,anchor] of stage.anchors){
              const q=G.players.find(e=>e.uid===uid);
              if(!q||![0,1,2].some(j=>j>i&&covers(origin,{...q,...anchor},j)))stage.anchors.delete(uid);
            }
            if(i===2)closeUltStage(p);
          }
        }
      });
      sfx('gy-prayer');
    }};
  }});
})();