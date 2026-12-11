'use strict';

// Confucius's two sequences deliberately share neither staging nor sound.
// This file paints only; the host combat frame and consequences are authoritative.
const CONF_CINE = (() => {
  const sat = n => Math.min(1, Math.max(0, n));
  const smooth = n => { const k=sat(n); return k*k*(3-2*k); };
  const from = (t,a,b) => smooth((t-a)/(b-a));
  const pulse = (t,a,b,c,d) => from(t,a,b)*(1-from(t,c,d));
  const mix = (a,b,t) => a+(b-a)*t;
  const path = (points, fill, stroke, width=1) => {
    ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  };
  function slit(x,y,w,h,turn){
    drawWidePaint('confucius-slip',x,y,Math.max(w*1.8,h*.52),h,1,turn);
  }
  function title(content,x,y,px,fill){
    ctx.fillStyle=fill;ctx.font='800 '+px+'px system-ui, sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(content,x,y);
  }
  function lessonCamera(p,k,still){
    // Wide, shallow annotation that does not pretend to be a screen-wide attack or an ultimate.
    const enter=from(k,0,.20), close=from(k,.76,1), a=enter*(1-close);
    if(a<=0)return;
    const side=p?.idx%2?1:-1, cx=480+236*side, x=cx-199,y=172+(still?0:8*close);
    ctx.save();ctx.globalAlpha*=a;
    ctx.translate(cx,y);ctx.scale(still?1:mix(.52,1,enter)-.14*close,1);ctx.translate(-cx,-y);
    const g=ctx.createLinearGradient(x,y,x+355,y+167);
    g.addColorStop(0,'#26383b');g.addColorStop(.48,'#151f27');g.addColorStop(1,'#2f4543');
    path([[x,y+34],[x+398,y],[x+398,y+139],[x,y+169]],g,'#a6a17a',1.1);
    ctx.save();ctx.clip();ctx.globalAlpha*=.28;
    for(let i=0;i<25;i++){
      const zx=x+(i*61)%412, zy=y+(i*37)%165;
      ctx.fillStyle=i%3?'#5d7d72':'#888777';ctx.fillRect(zx,zy,9+i%7,1);
    }
    ctx.restore();
    ctx.save();
    const body=CONF_BODY[3],[sx,sy,sw,sh]=body, art=FXI['confucius-poses'], reveal=from(k,.07,.32), strike=from(k,.34,.54);
    ctx.globalAlpha*=reveal;
    ctx.translate(x+78-12*(1-reveal),y+160);ctx.rotate(-.055+.045*strike);
    if(fxOk('confucius-poses'))ctx.drawImage(art,sx,sy,sw,sh,-58,-136,115,136);
    ctx.restore();
    const tabletSlide=from(k,.17,.44), ink=from(k,.33,.68);
    ctx.save();ctx.globalAlpha*=.76;
    for(let i=0;i<8;i++){
      const d=from(tabletSlide,i*.072,.38+i*.075);
      if(d>0){ctx.save();ctx.globalAlpha*=d;slit(x+153+i*18,y+67+3*Math.sin(i*.57)-(1-d)*24,15,70,.09-i*.014);ctx.restore();}
    }
    ctx.restore();
    // One tablet thumps down, then a dry charcoal underline appears under the lesson title.
    if(tabletSlide>0){
      drawWidePaint('confucius-tablet',x+346+9*(1-tabletSlide),y+85-108*(1-tabletSlide),39,70,tabletSlide,-.12-.66*(1-tabletSlide));
      ctx.strokeStyle='#e6d3a1';ctx.globalAlpha*=.82;ctx.lineWidth=1.2;
      ctx.beginPath();ctx.moveTo(x+145,y+131);ctx.lineTo(x+145+203*ink,y+113);ctx.stroke();
    }
    if(ink>.07)title(L('Teaching for All'),x+248,y+112,19,'#f0e7c7');
    ctx.restore();
  }
  function harmonyCamera(p,k,still){
    const envelope=pulse(k,0,.12,.81,1);if(envelope<=0)return;
    const raise=still?1:from(k,.05,.38), open=still?1:from(k,.17,.65), struck=still?1:from(k,.56,.68), hush=from(k,.77,1);
    ctx.save();ctx.globalAlpha*=envelope;
    const cx=W/2, zoom=1.02+open*.10;
    // The architecture is the painted academy plate. Scale it under animation, never redraw it with vector shapes.
    if(fxOk('confucius-harmony-court')){
      const im=FXI['confucius-harmony-court'],fit=Math.max(W/im.naturalWidth,H/im.naturalHeight)*zoom;
      const w=im.naturalWidth*fit,h=im.naturalHeight*fit;
      ctx.drawImage(im,cx-w/2,(H-h)/2,w,h);
    }else{
      const shade=ctx.createLinearGradient(0,0,0,H);
      shade.addColorStop(0,'#21171d');shade.addColorStop(.52,'#461e19');shade.addColorStop(1,'#130f16');
      ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
      drawWidePaint('confucius-gate',cx,H*.52,W*.56,H*.86,.87,0);
    }
    const bellY=mix(50,215,raise), sway=still?0:(.16+struck*.34)*Math.sin((k-.54)*27)*(1-hush);
    drawWidePaint('confucius-sash',cx+sway*18,bellY-70,17,107,.84,sway*.3);
    drawWidePaint('confucius-bell',cx+sway*46,bellY,111+struck*11,180,sat(.35+raise),sway*.78);
    const f1=fxOk('confucius-poses'), body=CONF_BODY[struck>.25?5:4], [sx,sy,sw,sh]=body, art=FXI['confucius-poses'];
    if(f1){
      ctx.save();ctx.globalAlpha*=from(k,.13,.40);
      const phase=from(k,.2,.64), hh=236+struck*20, ww=hh*sw/sh;
      ctx.translate(cx+14*phase,527);ctx.rotate(-.035*(1-phase)+struck*.021);
      ctx.drawImage(art,sx,sy,sw,sh,-ww*.5,-hh,ww,hh);
      ctx.restore();
    }
    const wave=still?.53:from(k,.59,.77);
    if(struck>0){
      ctx.save();ctx.globalAlpha*=1-hush*.9;
      for(let i=0;i<16;i++){
        const s=i%2?-1:1, x=cx+s*(82+i*11+wave*(60+i*9)), y=188+(i*37)%218+wave*(22+i);
        slit(x,y,7+i%3,30+i%4,(-.24+wave*1.59)*s);
      }
      title(L('GREAT HARMONY'),cx,71,30,'#ffe7a4');
      ctx.restore();
    }
    ctx.restore();
  }
  function sound(cue){
    if(!AC||AC.state!=='running')return;
    if(cue.slot==='beam'){
      noise(.038,.10,2320,2.4,'bandpass',.035,.055);
      tone('triangle',570,433,.10,.15,.17,.11);
      noise(.075,.24,1170,1.3,'bandpass',.38,.16,460);
      tone('triangle',280,205,.14,.20,.38,.22);
    }else if(cue.slot==='ult'){
      tone('sine',107,81,.62,.25,.025,.31,.045);
      noise(.33,.18,500,1.45,'bandpass',.19,.22,155);
      tone('triangle',175,133,.48,.30,.36,.31,.055);
      tone('sine',291,258,.59,.25,.80,.62);
      tone('triangle',734,660,.54,.18,.81,.67);
      tone('triangle',1028,988,.50,.10,.83,.64);
      arp([783,660,523],.112,.25,.077,'sine',.98,.62);
    }
  }
  function lessonWorld(o,f,k){
    // A table of slips, behind the seats. This is presentation only and does not imply a damaging rectangle.
    const open=from(k,0,.23)*(1-from(k,.65,.99));
    if(open<=0)return;
    ctx.save();ctx.globalAlpha*=f*.85;ctx.translate(o.x+o.b*32,o.y-o.z-19);ctx.scale(o.b,1);ctx.rotate(-.16);
    drawWidePaint('confucius-slip',0,0,85,43,.9,.14);
    drawWidePaint('confucius-tablet',15,-17*open,29,37,.93,-.27);
    ctx.restore();
  }
  function gateWorld(p){
    const k=from(p.t,11,39);
    if(k<=0||p.t>=42)return;
    ctx.save();
    const x=p.x-p.face*77,y=p.y-p.z;
    // The combat-stage gate is already painted by HULT; here emit only its small swinging bells.
    for(let i=0;i<4;i++){
      const offset=(-1.5+i)*38, sw=(.08+i*.025)*Math.sin(p.t*.52+i*1.8);
      drawWidePaint('confucius-bell',x+offset,y-72-k*35,13+2*(i%2),24,.60*k,sw);
    }
    ctx.restore();
  }
  function impactWorld(o,f){
    const k=o.t/o.life, base=o.x-o.b*77, y=o.y-o.z;
    const tail=1-from(k,.25,.97);
    // The depth-sorted impact gate is owned by CONF_ACT.gate.
    ctx.save();ctx.globalAlpha*=.88*tail;
    for(let i=0;i<8;i++){
      const s=i%2?-1:1,x=base+s*(25+i*7+104*k), py=y-108+i*6+72*k+Math.sin(k*15+i)*7;
      slit(x,py,6+i%3,13+i%4,-.2+s*k*3);
    }
    ctx.restore();
  }
  const draw=(p,cue)=>{if(cue.slot==='beam')lessonCamera(p,sat(cue.progress),cue.reducedMotion);else if(cue.slot==='ult')harmonyCamera(p,sat(cue.progress),cue.reducedMotion);};
  draw.sound=sound;
  const ownsBody=(p,c)=>c?.slot==='ult'&&c.uid===p.uid&&c.progress>=.35&&c.progress<=.81;
  return {draw,lessonWorld,gateWorld,impactWorld,ownsBody};
})();
if(typeof CINE_PROFILE!=='undefined'&&typeof CINE_ART!=='undefined'){
  CINE_PROFILE.confucius={beam:.82,ult:1.6};
  CINE_ART.confucius=CONF_CINE.draw;
}
