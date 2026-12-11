'use strict';

// Retain the native Imperial kit's hit/dash callbacks and old lb-* wire
// indices. Their spawned fields are annotated with integral visual phases.
(()=>{
  const pics={acts:new Image(),props:new Image()};
  pics.acts.src='fx/lb-acts.webp';pics.props.src='fx/lb-props.webp';
  const mode={rush:56,sweep:57,tempo:58,load:59,spent:60,arm:61,fracture:62,ultFirst:63,ultBack:64,ultEnd:65};
  const ok=k=>!!(pics[k].complete&&pics[k].naturalWidth);
  const ready=()=>ok('acts')&&ok('props');
  const unit=x=>Math.max(0,Math.min(1,x)),ease=x=>{const v=unit(x);return v*v*(3-2*v);};
  function art(g,k,i,x,y,h,a=1,angle=0,face=1,lean=1){
    if(!ok(k)||a<=0||h<=0)return false;
    const im=pics[k],sw=im.naturalWidth/(k==='acts'?12:9),sh=im.naturalHeight,w=h*sw/sh;
    g.save();g.translate(x,y);g.rotate(angle);g.scale(face,lean);g.globalAlpha*=unit(a);
    g.drawImage(im,i*sw,0,sw,sh,-w/2,-h,w,h);g.restore();return true;
  }
  const basics={},weights={'light-wind':[.474,.969],'light-hit':[.416,.950],'heavy-wind':[.481,1.141],'heavy-hit':[.420,.957]};
  const prewarmBasic=()=>{for(const k of Object.keys(weights))if(!basics[k]){const im=basics[k]=new Image();im.src='spr/lubu-'+k+'.webp';}};
  function basicFrame(p,ghost=false){
    if(ghost||p.cls!=='lubu'||p.state!=='atk'||p.atk?.air||!['L1','L2','L3','L4','H','HC'].includes(p.atk?.id))return null;
    if(p.t>p.atk.a1+4)return null;
    prewarmBasic();
    const key=(p.atk.id[0]==='H'?'heavy-':'light-')+(p.t>=p.atk.a0?'hit':'wind'),im=basics[key];
    return im.naturalWidth?{im,pivot:weights[key][0],height:weights[key][1]}:null;
  }
  globalThis.LUBU_ART={art,ready,mode,basicFrame,prewarmBasic};
  (globalThis.SMOG_DEBUT ||= []).push({roster:[],install(){
    const shot={lbRush:[0,1,3,16,112,116],lbSweep:[2,3,8,21,113,119],lbTempo:[4,5,6,14,115,115],
      lbBreak:[6,7,7,19,116,120],ultimate:[8,9,42,70,119,125]};
    const oldCircle=HKD['lb-circle'].draw,oldLane=HKD['lb-lane'].draw;
    delete DEBUT_FIELD_PAINT['lb-circle'];delete DEBUT_FIELD_PAINT['lb-lane'];
    const paint=(i,x,y,h,a=1,ang=0,d=1,stretch=1)=>art(ctx,'props',i,x,y,h,a,ang,i===0?-d:d,stretch);
    const spawn=(kind,z,by,spec)=>hkFx({kind,z,by,...spec});
    const bronze='#ecb478',red='#d87463',iron='#795957';
    HERO_ACT_POSE.lubu=p=>{
      const s=p.state==='ult'?shot.ultimate:p.state==='cast'?shot[p.cast]:null;
      if(!s||p.t>=s[3])return false;
      const strike=p.t>=s[2];
      return art(ctx,'acts',s[strike?1:0],0,0,s[strike?5:4],1);
    };
    Object.assign(HERO_SFX,{
      'lb-basic-flick':()=>{noise(.10,.24,1370,1.13,'bandpass',0,.048,2480);tone('triangle',657,467,.09,.10,.011,.047);},
      'lb-basic-sweep':()=>{noise(.21,.30,1050,.90,'bandpass',0,.10,2440);tone('triangle',448,194,.16,.15,.016,.075);},
      'lb-basic-hit':()=>{tone('triangle',632,353,.12,.15);noise(.11,.19,2080,1.2,'bandpass',.003,.056,1100);},
      'lb-basic-heavy':()=>{tone('sine',179,65,.20,.27);noise(.16,.24,1390,1.1,'bandpass',.012,.077,510);},
      'lb-basic-guard':()=>{tone('square',832,491,.091,.061);tone('triangle',1228,654,.12,.10,.019);},
      'lb-basic-shield':()=>{tone('sine',410,228,.15,.14);noise(.13,.14,682,1.3,'bandpass',.018,.04,327);},
      'lb-cleat':()=>{noise(.13,.30,426,1.3,'bandpass',0,.055,220);tone('sine',138,72,.13,.20,.018,.04);},
      'lb-edge':()=>{noise(.17,.31,1840,1.15,'bandpass',0,.08,3290);tone('triangle',643,256,.15,.13,.018,.09);},
      'lb-sash':()=>{noise(.22,.15,1570,.92,'bandpass',0,.085,880);tone('triangle',274,442,.15,.16,.017,.087);},
      'lb-binding':()=>{noise(.21,.24,920,1.52,'bandpass',0,.09,1320);tone('triangle',214,151,.14,.15,.090,.07);},
      'lb-primed':()=>{arp([358,476],.055,.11,.13,'triangle',0,.09);},
      'lb-release':()=>{tone('triangle',466,205,.17,.20,0,.07);noise(.11,.29,2100,1.2,'bandpass',.024,.08,603);},
      'lb-clamp':()=>{tone('triangle',200,261,.19,.17,.007,.11);noise(.31,.19,528,1.3,'bandpass',.036,.11,1780);},
      'lb-fracture':()=>{noise(.24,.32,922,.9,'bandpass',0,.12,281);tone('sine',104,34,.26,.27,.013,.12,.01);},
      'lb-front':()=>{noise(.17,.27,2751,1.32,'bandpass',.013,.12,1170);tone('triangle',428,175,.16,.16,.016,.13);},
      'lb-back':()=>{noise(.19,.27,1570,.98,'bandpass',0,.09,3346);tone('triangle',260,510,.15,.20,.03,.07);},
      'lb-final':()=>{tone('sine',95,37,.26,.36,0,.15,.013);noise(.20,.28,500,.85,'bandpass',.031,.10,243);},
      'lb-weakshield':()=>{tone('triangle',507,246,.09,.10);noise(.11,.19,3580,1.4,'bandpass',.012,.075,1480);},
    });
    const sig=HKQ.find(([id])=>id==='lubu')?.[1].sig;
    if(sig){
      sig.authoredCastPulse=(p,ult)=>ready()&&(ult||!!shot[p.cast]);
      sig.ownsShieldPaint=p=>ok('props')&&p.barrier>0&&G.hk?.some(o=>!o.dead&&o.by===p&&o.z===mode.arm);
      const hit=sig.hit;
      sig.hit=(p,e,a,d,b)=>{
        const window=p.sigT>G.frame,count=p.sigK;hit(p,e,a,d,b);
        if(window&&p.sigT===0&&ATK[a.id]&&d>0&&!b){
          spawn('lb-circle',mode.spent,p,{x:e.x,y:e.y,tg:e,life:16,a:p.face});sfx('lb-release');
        }else if(p.sigK>count){
          spawn('lb-circle',mode.load,p,{x:p.x,y:p.y,life:17,r:p.sigK,a:p.face});sfx('lb-primed');
        }
      };
    }
    function trace(x,y,w,h,d,a,high){
      ctx.save();ctx.translate(x,y);ctx.scale(d,1);ctx.globalAlpha*=a;
      ctx.beginPath();ctx.moveTo(-w*.69,h*.21);
      ctx.bezierCurveTo(-w*.04,h*.77,w*.82,h*.26,w*.89,-h*.68);
      ctx.bezierCurveTo(w*.63,-h*.03,w*.22,h*.22,-w*.69,h*.21);
      ctx.fillStyle=high?bronze:red;ctx.fill();ctx.restore();
    }
    function sparks(x,y,d,age,alpha,n=9){
      if(alpha<=0)return;
      ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle=bronze;
      for(let i=0;i<n;i++){
        const a=(i*23%53)/53-.5,j=i*13%27;
        ctx.fillRect(x+d*(j*(.6+age)+a*47*age),y+a*29-j*age*(1-age),i%5===0?3:2,2);
      }
      ctx.restore();
    }
    function lane(o,alpha,c,startPad=0){
      const d=o.a<0?-1:1;
      ctx.save();ctx.globalAlpha*=alpha;ctx.setLineDash([7,5]);ctx.strokeStyle=c;ctx.lineWidth=1.4;
      ctx.strokeRect(d>0?o.x-startPad:o.x-o.r,o.y-o.b,o.r+startPad,o.b*2);ctx.restore();
    }
    function ellipse(x,y,r,b,a,color){
      ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.setLineDash([7,5]);
      ctx.beginPath();ctx.ellipse(x,y,r,b,0,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    HKD['lb-lane'].draw=o=>{
      if(!ok('props'))return oldLane(o);
      const {x,y,r,t,b}=o,d=o.a<0?-1:1,f=artFade(o,2,11);
      if(o.z===mode.rush){
        const u=ease(t/13),end=o.px??x+d*r,delta=end-x;
        // This is a disappearing afterimage of movement that already occurred,
        // not the ruler of a second hit or a new delayed dash.
        paint(1,x+delta*(.28+.45*u),y-9,106*(1-u)+36,f*.84,d*(-.17-u*.1),d,.55);
        for(let i=1;i<=3;i++){
          const k=i/4;paint(8,x+delta*k,y+7,27+(3-i)*6,f*(.36+.18*Math.sin(t*.26+i)),d*.19,d,.55);
        }
        trace(x+delta*.88,y-17,59,34,d,f*(1-u)*.62,false);return;
      }
      if(o.z===mode.fracture){
        const age=t-33,wind=unit(t/32);
        if(age<0){
          lane(o,f*(.49+.35*wind),bronze,G.pvp?PT.w*.5:0);
          // Moving ground warmth, not another measure of hit reach.
          for(let i=0;i<4;i++){
            const at=i*.18,l=unit((wind-at)*3.0),px=x+d*r*(.16+i*.20);
            paint(5,px,y+5,24+3*i,f*l*.42,-d*.24,d,.64);
          }
          paint(0,x+d*(28+35*wind),y-12,107,f*.74,d*(-.22+wind*.42),d);
        }else{
          const pulse=ease(age/9),tail=(1-ease(age/14))*f,tip=x+d*r*(.08+.92*pulse);
          for(let i=0;i<6;i++){
            const j=i/5,px=x+d*r*(.11+j*.79);
            paint(i%2?5:4,px,y+12,35+10*j,tail*unit(.2+(pulse-j)*3.5),d*(.18-j*.31),d,.57);
          }
          trace(tip,y-8,91,48,d,tail,true);paint(0,tip,y-3,108,tail*.94,d*(-.24+pulse*.31),d);
          sparks(tip,y-11,d,pulse,tail);
        }
        return;
      }
      if(o.z===mode.ultFirst||o.z===mode.ultBack){
        const ahead=o.z===mode.ultFirst,when=ahead?22:48,age=t-when,due=unit(1+age/16),fade=(1-ease(Math.max(0,age)/14))*f;
        if(age<0){
          lane(o,(.19+.64*due)*f,ahead?bronze:'#ee9185',G.pvp?PT.w*.5:0);
          const crest=x+d*r*(.28+.48*due);
          // First approach shows a small ember glint, return stroke his painted sash.
          // The dashed frame remains the only mechanical guide.
          paint(ahead?8:1,crest,y+7,ahead?31:35,f*due*(ahead?.38:.45),d*(ahead?.27:.22),d,ahead?.63:.55);
        }else if(fade>0){
          const progress=ease(age/10),tip=x+d*r*(.15+.70*progress);
          if(ahead){
            paint(0,tip,y-7,140,fade,d*(-.42+progress*.70),d);
            trace(tip,y-19,144,56,d,fade*.86,true);
          }else{
            paint(1,tip,y-6,162,fade*.83,d*(progress*.52-.21),d,.62);
            paint(0,tip+d*34,y-18,128,fade,d*(.37-progress*.50),d);
            trace(tip,y-25,125,69,d,fade*.82,false);
          }
        }
        return;
      }
      oldLane(o);
    };
    HKD['lb-circle'].draw=o=>{
      if(!ok('props'))return oldCircle(o);
      const {x,y,r,b,t,by}=o,d=o.a<0?-1:1,f=artFade(o,2,14),q=o.tg;
      if(o.z===mode.sweep){
        const roll=ease(t/10),tail=(1-ease((t-3)/17))*f;
        ellipse(x,y,r,b,tail*.43,red);
        paint(0,x+d*r*(roll*.68-.28),y-13,137,tail,d*(-.54+roll*.91),d);
        trace(x,y-14,r*.85,39,d,tail*.76,false);
        sparks(x+d*r*.52,y-12,d,roll,tail*.66);
      }else if(o.z===mode.tempo&&by?.hp>0){
        // The trailing cloth stays behind the fighter; the readiness marker
        // is painted with the forearm armor in the foreground pass below.
        if(t<14)paint(1,by.x+d*13,by.y-by.z-26,79,artFade(o,3,8)*(1-t/15),d*.55,d,.47);
      }else if(o.z===mode.load&&by){
        const q=by,qty=Math.max(1,Math.min(2,r|0));
        for(let i=0;i<qty;i++)paint(2,q.x+d*(19+i*10),q.y-q.z-71+i*9,28,artFade(o,2,6)*.83,d*.25,d);
      }else if(o.z===mode.spent){
        const u=ease(t/13),px=q?.x??x,py=q?(q.y-q.z):y;
        paint(8,px+d*13*u,py-39,55,f,d*u*.39,d,.71);sparks(px,py-37,d,u,f);
      }else if(o.z===mode.arm){
        return;
      }else if(o.z===mode.ultEnd){
        const age=t-71,u=ease(age/13),rr=r-16+(G.pvp?PT.w*.4:0);
        if(age<0){
          ellipse(x,y,rr,b,f*(.18+.64*unit(1+age/19)),bronze);
          if(age>=-17)paint(0,x,y-19+age*.55,148,f*unit(1+age/17),d*.88,d);
        }else{
          const a=(1-ease(age/21))*f;
          paint(4,x,y+13,139,a,d*.02,d,.68);
          paint(8,x,y-13,138+33*u,a*.81,u*.25,d,.64);
          for(const side of [-1,1])paint(5,x+side*rr*(.25+.5*u),y+15,95,a*.92,side*.21,side,.58);
          sparks(x,y-19,d,u,a,13);
        }
      }else oldCircle(o);
    };

    // Body-attached messages have to survive the fighter draws. Keep the
    // arena hit guides, airborne cloth trail, and rubble at their old depth.
    HKD['lb-circle'].foreground=o=>{
      const p=o.by;
      if(!ok('props')||!p||p.hp<=0)return;
      const dir=p.face<0?-1:1,y=p.y-p.z,t=o.t;
      if(o.z===mode.tempo){
        const settle=ease(t/7),fade=artFade(o,3,8);
        paint(2,p.x+dir*(22+11*settle),y-61,54,fade*.92,dir*(-.13+Math.sin(t*.28)*.14),dir);
      }else if(o.z===mode.arm&&p.barrier>0){
        const amount=unit(p.barrier/7);
        paint(3,p.x+dir*26,y-38,66,artFade(o,2,14)*(.58+amount*.41),dir*.24,dir);
      }
    };
    // Decorate the exact objects from the original kit instead of rewriting
    // target rules, source-token buffs, status applications and deadlines.
    function layer(id,z,voice,after){
      const old=HK[id].fn;
      HK[id].fn=(p,l)=>{
        const start=G.hk?.length??0,px=p.x,py=p.y,face=p.face;
        old(p,l);
        const o=G.hk.slice(start).find(n=>n.by===p&&(n.kind==='lb-lane'||n.kind==='lb-circle'));
        if(!o)return;
        o.z=z;o.a=o.a||face;
        if(after)after(o,p,px,py);
        if(voice)sfx(voice);
      };
    }
    layer('lbRush',mode.rush,'lb-cleat',(o,p)=>{o.px=p.x;o.py=p.y;});
    layer('lbSweep',mode.sweep,'lb-edge');
    layer('lbBreak',mode.fracture,'lb-clamp',(o)=>{
      const tick=o.tick;o.tick=e=>{tick(e);if(e.t===33)sfx('lb-fracture');};
    });
    HK.lbTempo.fn=(p,l)=>{
      const t=l>=2?246:180;
      p.sigT=G.frame+t;
      spawn('lb-circle',mode.tempo,p,{x:p.x,y:p.y,life:t,a:p.face,tick:o=>{
        if(!live(p)||p.sigT<=G.frame)o.dead=true;
      }});
      if(l>=3&&p.hp>0&&p.barrier<=7){
        p.barrier=7;p.barrierT=120;
        spawn('lb-circle',mode.arm,p,{x:p.x,y:p.y,r:7,life:120,a:p.face,tick:o=>{
          if(!live(p)||p.barrier>7||p.barrierT>o.life-o.t+2)o.dead=true;
          else if(p.barrier<=0){if(p.barrierT>0)sfx('lb-weakshield');o.dead=true;}
        }});
      }
      sfx('lb-binding');sfx('lb-sash');
    };
    const ult=HULT.lubu.tick;
    HULT.lubu.tick=(p,T,fire,volley)=>{
      const start=G.hk?.length??0;
      ult(p,T,fire,volley);
      if(!fire)return;
      const modes=[mode.ultFirst,mode.ultBack,mode.ultEnd],hv=[22,48,71],sound=['lb-front','lb-back','lb-final'];
      G.hk.slice(start).filter(o=>o.by===p&&(o.kind==='lb-lane'||o.kind==='lb-circle')).forEach((o,i)=>{
        o.z=modes[i];o.a=o.a||p.face;
        const tick=o.tick;o.tick=e=>{tick(e);if(e.t===hv[i])sfx(sound[i]);};
      });
    };
  }});
})();