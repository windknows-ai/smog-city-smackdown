'use strict';
const WR_ART=(()=>{
  const atlas=new Image();atlas.src='fx/wright-poses.webp';
  const depot=new Image();depot.src='fx/wright-checkpoint.webp';
  const prop={},basics={},basicWeights={'light-wind':[.47,.985],'light-hit':[.44,.985],'heavy-wind':[.46,.985],'heavy-hit':[.44,.985]};
  const propKeys=['windshield','airfield-base','hangar'];
  const prewarmProps=()=>{for(const k of propKeys)if(!prop[k]){const im=prop[k]=new Image();im.src='fx/wright-'+k+'.webp';}};
  const prewarmBasic=()=>{prewarmProps();for(const k of Object.keys(basicWeights))if(!basics[k]){const im=basics[k]=new Image();im.src='spr/wright-'+k+'.webp';}};
  function basicFrame(p,ghost=false){
    if(ghost||p.cls!=='wright'||p.state!=='atk'||p.atk?.air||!['L1','L2','L3','L4','H','HC'].includes(p.atk?.id)||p.t>p.atk.a1+4)return null;
    prewarmBasic();
    const key=(p.atk.id[0]==='H'?'heavy-':'light-')+(p.t>=p.atk.a0?'hit':'wind'),im=basics[key];
    return im.naturalWidth?{im,pivot:basicWeights[key][0],height:basicWeights[key][1]}:null;
  }
  const CELLS=[[7,5,241,262,.48,120],[260,42,248,188,.37,108],[516,9,248,254,.38,121],
    [4,300,248,215,.46,117],[260,303,248,209,.48,114],[516,343,248,129,.50,50]];
  const CODE={glide:0,flight:1,outbound:2,return:3,checkpoint:4,arrival:5,relayStation:6};
  const ACT={claim:1,lift:2,aligned:3,receipt:4,relaunch:5};
  const sat=x=>Math.min(1,Math.max(0,x)),smooth=x=>{const t=sat(x);return t*t*(3-2*t);};
  const phase=(t,a,b)=>smooth((t-a)/(b-a)),fade=(t,a,b,c,d)=>phase(t,a,b)*(1-phase(t,c,d));
  const mix=(a,b,k)=>a+(b-a)*k;
  function poly(pts,fill,stroke,w=1,close=true){
    ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));if(close)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}
  }
  function box(x,y,w,h,r,fill,stroke){
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.28;ctx.stroke();}
  }
  function oval(x,y,rx,ry,fill,stroke){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.1;ctx.stroke();}
  }
  function label(t,x,y,h,color){
    ctx.font='850 '+h+'px system-ui,sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(t,x,y);
  }
  function rope(pts,color,w,alpha,dots=[]){
    if(alpha<=0)return;
    ctx.save();ctx.globalAlpha*=alpha;ctx.lineCap='round';ctx.setLineDash(dots);poly(pts,null,color,w,false);ctx.restore();
  }
  function cel(i,x,y,h=0,d=1,a=1,tilt=0){
    if(!atlas.naturalWidth||a<=0)return false;
    const [sx,sy,sw,sh,ax,bh]=CELLS[i],hh=h||bh,w=hh*sw/sh;
    ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(d,1);ctx.globalAlpha*=a;ctx.imageSmoothingQuality='high';
    ctx.drawImage(atlas,sx,sy,sw,sh,-ax*w,-hh,w,hh);ctx.restore();return true;
  }
  function aircraft(x,y,w,d,k,a,kind=0){
    const h=w*CELLS[5][3]/CELLS[5][2];
    if(!cel(5,x,y,h,d,a,kind===CODE.return?-.036*d:.039*d))return;
    ctx.save();ctx.translate(x,y);ctx.scale(d,1);ctx.globalAlpha*=a*.88;
    const rotX=-w*.27,rotY=-h*.32;
    oval(rotX,rotY,Math.max(1.2,h*.043),h*.22,'rgba(196,201,171,.32)');
    poly([[rotX,rotY-h*.27*Math.cos(k)],[rotX,rotY+h*.27*Math.cos(k)]],null,'#e6d5a5',1.48,false);
    ctx.restore();
  }
  function fabric(x,y,w,h,d,alpha,_braced=1,fillOpacity=1){
    if(alpha<=0)return;
    ctx.save();ctx.translate(x,y);ctx.scale(d,1);ctx.globalAlpha*=alpha;
    // Authored cloth, with the readable translucent treatment of the previous revision.
    prewarmProps();const im=prop.windshield;
    if(im?.naturalWidth){
      const ratio=im.naturalWidth/im.naturalHeight,W=Math.min(w,h*.94*ratio),H=W/ratio;
      ctx.globalAlpha*=fillOpacity;
      ctx.drawImage(im,-W*.5,-H*.5,W,H);
    }
    ctx.restore();
  }
  function strip(x,y,side,length,alpha,battle=true){
    const x2=x+side*length;
    if(length<1||alpha<=0)return;
    ctx.save();if(battle){ctx.beginPath();ctx.rect(0,GT,W,GB-GT);ctx.clip();}
    rope([[x,y-10],[x2,y-10]],'#b8a36c',2.1,alpha*.76);
    rope([[x,y+9],[x2,y+9]],'#b8a36c',2.1,alpha*.76);
    for(let k=13;k<length;k+=15)rope([[x+side*k,y-13],[x+side*k,y+12]],'#bfb795',1.1,alpha*.61);
    ctx.restore();
  }
  function gauge(x,y,r,a,needle){
    ctx.save();ctx.globalAlpha*=a;
    oval(x,y,r,r,'#344b4f','#e2cb9d');oval(x,y,r*.77,r*.77,'#c8cbaa','#697f76');
    const t=-1.3+needle*2.2;
    poly([[x,y],[x+Math.cos(t)*r*.67,y+Math.sin(t)*r*.67]],null,'#974f40',1.4,false);
    ctx.restore();
  }
  function checkStationBase(x,y,o,alpha){
    const age=o.t||0,rise=phase(age,0,11);
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=alpha;
    prewarmProps();const im=prop['airfield-base'];
    if(im?.naturalWidth){
      const W=63,H=W*im.naturalHeight/im.naturalWidth;
      ctx.drawImage(im,-W*.5,5-H,W,H);
    }
    if(depot.naturalWidth){const h=48*rise,w=h*depot.naturalWidth/depot.naturalHeight;if(h>0)ctx.drawImage(depot,-9,-14-h,w,h);}
    gauge(0,-21,7,alpha,rise);ctx.restore();
  }
  const accent=o=>o.t>=12&&!o.dead;
  function stationAt(p,want=false){
    const h=p.inp?.held,d=p.face||1;
    if(p.z>0||want&&!(d>0?!!h?.left&&!h?.right:!!h?.right&&!h?.left))return null;
    // Latest ready own E station containing your grounded feet. The resulting pass keeps its old x/range/damage.
    return (G.hk||[]).findLast(o=>o.kind==='new-glider'&&o.b===CODE.checkpoint&&o.by===p&&accent(o)&&o.t<o.life
      &&Math.hypot(p.x-o.x,(p.y-o.y)*1.85)<=o.r)||null;
  }
  function glider(o){
    const k=o.t/o.life,a=artFade(o,2,5),d=o.a||1,y=o.y;
    if(o.r>=55){
      vfxRangeOval(o.x,y,o.r,o.r/1.85,accent(o)?'#ade2d3':'#ebd6a6',a*.68);
      checkStationBase(o.x,y,o,a);return;
    }
    const kind=o.b||0, span=o.pts?.[1]?.[0],last=o.x,rangeHold=kind!==CODE.glide;
    if(rangeHold){
      // Plane's collision lane is +/-35 depth; endpoint support has its own very separate round shape.
      vfxRangeRect(last-30-(G.pvp?PT.w*.5:0),last+30+(G.pvp?PT.w*.5:0),y-35,y+35,kind===CODE.return?'#dfd4ae':'#c9e4d4',a*.62);
    }
    if(Number.isFinite(span)){
      const start=o.pts[0][0];
      if(kind===CODE.glide)strip(start,y,Math.sign(span-start)||d,Math.abs(span-start),a*.65);
      else strip(last,y,Math.sign(span-last)||d,Math.min(95,Math.abs(span-last)),a*.55);
    }
    aircraft(o.x,y-9-(o.z||0)*.24,kind===CODE.glide?94:103,d,o.t*.75,a,kind);
    rope([[o.x-d*48,y-29],[o.x-d*85,y-13],[o.x-d*112,y-11]],kind===CODE.return?'#e4d7ad':'#c5e3d3',1.7,a*.62,[5,5]);
  }
  function emit(a,p,life,opt={}){
    return hkFx({kind:'wr-scene',a,by:p,x:p.x,y:p.y,z:p.z,life,pvpRound:G.pvp?.round,...opt});
  }
  function support(q,o){return o?.by===q&&o.a===1&&q.barrier>0&&o.t<o.life&&!o.dead;}
  function ownsShieldPaint(q){return G.hk?.some(o=>o.kind==='new-screen'&&support(q,o));}
  function shield(o){
    const q=o.by;if(!q)return;
    const f=artFade(o,6,10),w=86+(q.barrier||0)*1.2,d=q.face||1;
    fabric(o.x+d*30,o.y-o.z-60,w*.91,57,d,Math.max(.25,f)*.85,1,.62);
    gauge(o.x+d*33,o.y-o.z-38,7,f,.3+Math.min(1,(q.barrier||0)/25)*.55);
  }
  function scene(o){
    const t=sat(o.t/o.life),a=artFade(o,2,7),q=o.tg||o.by;
    if(o.a===ACT.claim){
      if(!q)return;
      const x=q.x+(q.face||1)*12,y=q.y-q.z-24-31*t;
      ctx.save();ctx.globalAlpha*=a;
      box(x-7,y-8,15,15,2,'#35675e','#e5d29e');poly([[x-4,y],[x+4,y]],null,'#f8eaca',1.5,false);poly([[x,y-4],[x,y+4]],null,'#f8eaca',1.5,false);ctx.restore();
    }else if(o.a===ACT.lift){
      if(!q)return;
      rope([[o.x,o.y-o.z-28],[q.x,q.y-q.z-30]],'#e7cfa0',1.4,a,[5,5]);gauge(q.x,q.y-q.z-24-19*t,8,a,.83);
    }else if(o.a===ACT.aligned){
      if(!q)return;
      const dx=o.b||q.face||1;
      strip(o.x,o.y,dx,Math.min(o.r,140),a*.82);gauge(o.x+dx*36,o.y-12,9,a,.90);
    }else if(o.a===ACT.receipt){
      if(!q)return;
      gauge(q.x+(q.face||1)*12,q.y-q.z-18-23*t,8,a,.91);
    }else if(o.a===ACT.relaunch){
      const d=o.b||1;
      strip(o.x,o.y,d,70,a*.75);
      fabric(o.x+d*32,o.y-27,25,18,d,a*.67);
    }
  }
  function body(p){
    if(p.state==='ult')return cel(4,0,0);
    if(p.state!=='cast')return false;
    if(p.cast==='wrglide')return cel(0,0,0,0,1,1,.13*Math.sin(p.t*.41));
    if(p.cast==='wrcheck')return cel(1,0,0);
    if(p.cast==='wrwing')return cel(2,0,0);
    if(p.cast==='wrflight')return cel(3,0,0);
    return false;
  }
  function fLocal(p,c){
    const k=sat(c.progress),a=fade(k,0,.10,.86,1);if(a<=0||!p)return;
    const d=p.face||1,x=p.x,y=p.y-p.z,open=phase(k,.08,.69);
    // Only the local actor, authentic wooden rails/control surfaces, and the physical next-lane guides.
    // Station choice is not committed until the real released F cast reads the live input.
    const near=stationAt(p);
    cel(3,x,y,112,d,a*.96);
    strip(x,p.y,d,Math.min(110,d>0?W-x:x),a*.69);
    rope([[x+d*13,y-58],[x+d*43,y-38],[x+d*67,y-26]],'#ebcf9c',1.57,a*.70);
    fabric(x+d*(37+19*open),y-36,60,22,d,.78*a,0);
    gauge(x+d*15,y-33,8,.81*a,open);
    if(near){
      const side=x+(near.x-x)*.72;gauge(side,near.y-13,9,a,.92);rope([[x,p.y],[side,near.y]],'#a8dfb8',1.7,a*.83,[4,5]);
    }
  }
  function hangar(p,k,still){
    const alpha=fade(k,0,.105,.89,1),roll=phase(k,.21,.78),reverse=phase(k,.46,.94);if(alpha<=0)return;
    ctx.save();ctx.globalAlpha*=alpha;
    prewarmProps();
    const background=prop.hangar;
    if(background?.naturalWidth){
      // Small parallax on the painted scenery, not on world or target coordinates.
      const pad=still?0:18,slide=still?0:pad*smooth(k);
      ctx.drawImage(background,-slide,-pad*.5,W+pad,H+pad);
    }else{
      ctx.fillStyle='#323738';ctx.fillRect(0,0,W,H);
    }
    const top=ctx.createLinearGradient(0,0,0,120);
    top.addColorStop(0,'rgba(22,22,21,.44)');top.addColorStop(1,'rgba(22,22,21,0)');
    ctx.fillStyle=top;ctx.fillRect(0,0,W,120);
    cel(4,232,515,228,1,.96);
    aircraft(mix(298,776,roll),361,189,1,k*20,.80+roll*.19,CODE.outbound);
    if(reverse>0)aircraft(mix(791,358,reverse),439,165,-1,k*21,.96*reverse,CODE.return);
    if(roll>.82)checkStationBase(801,370,{t:22},.66*roll);
    if(reverse>.73)checkStationBase(324,439,{t:20},.68*reverse);
    text(L('KITTY HAWK RELAY'),480,44,27,'#ffedcb');
    ctx.restore();
  }
  function sound(c){
    if(!AC||AC.state!=='running')return;
    if(c.slot==='beam'){
      noise(.07,.13,898,1.9,'bandpass',.08,.09,441);tone('triangle',355,177,.11,.13,.12,.12);
      noise(.16,.13,1802,.96,'bandpass',.35,.11,470);tone('sine',88,190,.23,.15,.48,.14,.045);
    }else if(c.slot==='ult'){
      tone('triangle',187,166,.22,.20,.08,.26);
      noise(.32,.16,845,.6,'bandpass',.33,.38,462);tone('sine',81,156,.38,.30,.42,.28,.05);
      arp([292,347,480],.096,.20,.12,'triangle',.68,.41);noise(.25,.19,1510,.9,'bandpass',.94,.36,594);
      tone('sine',147,100,.28,.24,1.06,.42);arp([465,586,654],.078,.16,.13,'sine',1.28,.49);
    }
  }
  const draw=(p,c)=>{if(c.slot==='ult')hangar(p,sat(c.progress),c.reducedMotion);else if(c.slot==='beam'&&typeof CINE_F_LOCAL==='undefined')fLocal(p,c);};
  draw.sound=sound;
  return {CODE,ACT,emit,glider,shield,ownsShieldPaint,stationAt,scene,body,draw,fLocal,basicFrame,prewarmBasic,propsReady:()=>{prewarmProps();return propKeys.every(k=>prop[k]?.naturalWidth>0);},loaded:()=>atlas.naturalWidth>0&&depot.naturalWidth>0};
})();
// Wright's glider and aid renderer owns this effect: no generic debut texture projection can override it.
delete DEBUT_FIELD_PAINT['new-glider'];
document.addEventListener('DOMContentLoaded',()=>{hkKind('wr-scene',WR_ART.scene,true);});
HERO_ACT_POSE.wright=WR_ART.body;
Object.assign(HERO_SFX,{
  'wr-basic-flick':()=>{noise(.10,.17,1640,1.1,'bandpass',0,.063,782);tone('triangle',212,132,.096,.095,.016,.057);},
  'wr-basic-sweep':()=>{noise(.18,.24,727,1.27,'bandpass',0,.08,239);tone('triangle',166,93,.15,.14,.020,.063);},
  'wr-basic-hit':()=>{tone('triangle',234,127,.11,.17);noise(.11,.19,763,1.1,'bandpass',.003,.056,360);},
  'wr-basic-heavy':()=>{tone('sine',131,44,.22,.26);noise(.17,.24,877,.94,'bandpass',.016,.09,443);},
  'wr-basic-guard':()=>{tone('triangle',545,332,.12,.12);tone('triangle',836,553,.12,.098,.018);},
  'wr-basic-shield':()=>{tone('sine',325,159,.14,.12);noise(.10,.14,863,1.1,'bandpass',.018,.05,421);},
});
HERO_SFX['wr-roll']=()=>{tone('triangle',197,118,.093,.21,0,.10);noise(.145,.13,1040,.85,'bandpass',0,.09,660);};
HERO_SFX['wr-check']=()=>{tone('triangle',332,172,.095,.16,0,.12);tone('sine',517,459,.12,.11,.047,.11);};
HERO_SFX['wr-shield']=()=>{noise(.13,.19,856,1.4,'bandpass',0,.07,390);tone('triangle',177,107,.125,.18,.02,.16);};
HERO_SFX['wr-takeoff']=()=>{tone('sine',93,171,.24,.23,.033,.14,.028);noise(.22,.19,1041,.84,'bandpass',.03,.12,470);};
HERO_SFX['wr-arrive']=()=>{noise(.14,.15,1031,1.25,'bandpass',0,.14,340);arp([370,522],.055,.14,.12,'triangle',.07,.21);};
if(typeof CINE_PROFILE!=='undefined'&&typeof CINE_ART!=='undefined'){
  CINE_PROFILE.wright={beam:.82,ult:1.68};CINE_ART.wright=WR_ART.draw;
  if(typeof CINE_F_LOCAL!=='undefined')CINE_F_LOCAL.wright=WR_ART.fLocal;
}