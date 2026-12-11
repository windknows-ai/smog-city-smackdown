'use strict';
const EAR_ART=(()=>{
  const basics=[];
  const basicRows=[['light-wind',.65,1],['light-hit',.37,1],['heavy-wind',.50,1.12],['heavy-hit',.38,1.01]];
  function prewarmBasic(){
    if(basics.length)return;
    for(const [key,pivot,height] of basicRows){
      const im=new Image();im.decoding='async';im.src='spr/earhart-'+key+'.webp';basics.push({im,pivot,height});
    }
  }
  function basicFrame(p,ghost){
    if(ghost||p.cls!=='earhart'||p.state!=='atk'||!['L1','L2','L3','H','HC'].includes(p.atk?.id)||p.t>p.atk.a1+4)return null;
    prewarmBasic();
    const row=basics[(['H','HC'].includes(p.atk.id)?2:0)+(p.t>=p.atk.a0?1:0)];
    return row.im.naturalWidth?row:null;
  }
  const atlas=new Image();atlas.src='fx/earhart-poses.webp';
  const chart=new Image();chart.decoding='async';chart.src='fx/earhart-globe-atlas.webp';
  const CELLS=[[4,9,248,253,.50,112],[264,5,239,262,.47,119],[533,5,213,262,.50,100],
    [4,285,248,246,.47,106],[291,277,186,262,.49,126],[516,338,248,140,.50,52]];
  const ACT={loop:1,beacon:2,cloud:3,pass:4,marker:5,land:6,route:7,roll:8,crit:9,clear:10,takeoff:11};
  const sat=x=>Math.min(1,Math.max(0,x)),smooth=n=>{const t=sat(n);return t*t*(3-2*t);};
  const cue=(t,a,b)=>smooth((t-a)/(b-a)), shape=(t,a,b,c,d)=>cue(t,a,b)*(1-cue(t,c,d));
  const lerp=(a,b,x)=>a+(b-a)*x;
  function poly(pts,fill,stroke,w=1,close=true){
    ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));if(close)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}
  }
  function rect(x,y,w,h,r,fill,stroke){
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.25;ctx.stroke();}
  }
  function oval(x,y,rx,ry,fill,stroke){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.1;ctx.stroke();}
  }
  function cel(i,x,y,h=0,d=1,alpha=1,bank=0){
    if(!atlas.naturalWidth||alpha<=0)return false;
    const [sx,sy,sw,sh,mid,base]=CELLS[i],hh=h||base,w=hh*sw/sh;
    ctx.save();ctx.translate(x,y);ctx.rotate(bank);ctx.scale(d,1);ctx.globalAlpha*=alpha;ctx.imageSmoothingQuality='high';
    ctx.drawImage(atlas,sx,sy,sw,sh,-w*mid,-hh,w,hh);ctx.restore();return true;
  }
  function fly(x,y,h,d,t,alpha,bank=0){
    if(!cel(5,x,y,h,d,alpha,bank))return;
    const w=h*CELLS[5][2]/CELLS[5][3];
    ctx.save();ctx.translate(x,y);ctx.rotate(bank);ctx.scale(d,1);ctx.globalAlpha*=alpha;
    const xx=w*.40,yy=-h*.48;oval(xx,yy,h*.129,h*.317,'rgba(218,220,188,.23)','#ebd8bd');
    poly([[xx,yy-h*.31*Math.sin(t*12)],[xx,yy+h*.30*Math.sin(t*12)]],null,'#ffdfb7',Math.max(1,h*.032),false);
    ctx.restore();
  }
  function cord(points,color,width,a=.8,dots=[]){
    ctx.save();ctx.globalAlpha*=a;ctx.setLineDash(dots);ctx.lineJoin='round';ctx.lineCap='round';poly(points,null,color,width,false);ctx.restore();
  }
  function beacon(x,y,r,t,land){
    ctx.save();ctx.translate(x,y);ctx.rotate(land?0:.12*Math.sin(t));
    const silk=ctx.createRadialGradient(0,0,r*.2,0,0,r*1.72);silk.addColorStop(0,'rgba(255,197,123,.40)');silk.addColorStop(1,'rgba(251,154,139,0)');
    oval(0,0,r*1.72,r*1.72,silk);rect(-r*.55,-r*.70,r*1.1,r*1.4,r*.19,'#973d49','#f7ccb1');
    oval(0,-r*.50,r*.51,r*.17,'#ffd890','#fff1bd');
    for(let i=0;i<3;i++)poly([[-r*.33,-r*.23+i*r*.25],[r*.36,-r*.23+i*r*.25]],null,'#e78562',.8,false);
    if(land){
      for(let i=0;i<3;i++){const xx=7+i*6;cord([[0,-r*.8],[xx,-r-6-i*5],[xx+6,-r-8-i*5]],'#ffd2a7',1.25,.83);}
    }ctx.restore();
  }
  function compass(x,y,r,alpha){
    ctx.save();ctx.globalAlpha*=alpha;oval(x,y,r,r,'#314851','#e9d199');oval(x,y,r*.72,r*.72,null,'#839c9b');
    poly([[x,y-r*.75],[x-r*.19,y+r*.05],[x,y+r*.48],[x+r*.18,y-.16*r]],'#e8a972');
    poly([[x,y-r*.75],[x+r*.18,y-.16*r],[x,y+r*.06]],'#fbdf9e');
    ctx.restore();
  }
  function map(x,y,w,h,alpha,fold=1){
    ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.scale(Math.max(.08,fold),1);
    poly([[-w*.5,-h*.43],[-w*.15,-h*.32],[w*.14,-h*.52],[w*.5,-h*.40],[w*.5,h*.40],[w*.16,h*.32],[-w*.15,h*.51],[-w*.5,h*.41]],'#cdd4bc','#7ca1a2');
    cord([[-w*.16,-h*.32],[-w*.16,h*.49]],'#a4ac97',1,.79);cord([[w*.15,-h*.48],[w*.15,h*.30]],'#8aa6a2',1,.85);
    for(let i=0;i<4;i++){const xx=-w*.39+w*.23*i, yy=h*.12*(i%2?1:-1);poly([[xx-3,yy-h*.12],[xx+4,yy-h*.2],[xx+w*.12,yy],[xx+6,yy+h*.16]],i%2?'#73a79c':'#95ae8e');}
    cord([[-w*.39,h*.15],[-w*.12,h*-.05],[w*.21,h*.14],[w*.40,-h*.19]],'#946b55',1.5,.88,[4,3]);ctx.restore();
  }
  function emit(a,p,life,opt={}){
    return hkFx({kind:'ear-scene',a,by:p,x:p.x,y:p.y,z:p.z,life,pvpRound:G.pvp?.round,...opt});
  }
  function dash(p,x,y){
    // Exactly the inherited teleport/clamp/pin behavior; only replace the generic afterimage.
    const len=p.ghosts.length;hkDash(p,x,y);if(p.ghosts.length>len)p.ghosts.splice(len);
  }
  function laneIntent(p){const h=p.inp?.held;return Number(!!h?.down)-Number(!!h?.up);}
  function waypoint(p,done,lane=laneIntent(p)){
    // Read the current simulation input on every pass. Both directions cancel, and no matching lane keeps old nearest behavior.
    if(lane){
      let chosen=null,dist=420;
      for(const e of (G.pvp?autoFoes(p):foes(p))){
        if(!live(e)||done.has(e)||(e.y-p.y)*lane<18)continue;
        const d=targetDistance(p,e);
        if(d<=dist&&(!chosen||d<dist)){chosen=e;dist=d;}
      }
      if(chosen)return chosen;
    }
    return hkNear(p,p.x,p.y,420,done);
  }
  function castPose(p){
    if(p.state==='ult')return cel(4,0,0);
    if(p.state!=='cast')return false;
    if(p.cast==='msnut')return cel(0,0,0,0,1,1,-.14*shape(p.t,1,5,10,15));
    if(p.cast==='msthru')return cel(1,0,0);
    if(p.cast==='msghost')return cel(2,0,0);
    if(p.cast==='msdribble')return cel(p.t<10?4:3,0,0,0,1,1,Math.sin(p.t*.7)*.095);
    return false;
  }
  function groundRange(x,y,range,alpha,col){
    vfxRangeOval(x,y,range,range/1.6,col,alpha);
  }
  function flight(o,isLoop){
    const p=o.by;if(!p)return;
    const t=o.t/o.life,a=artFade(o,2,6),x0=o.px??o.x,y0=o.py??o.y,x=o.x,y=o.y;
    const d=Math.sign(x-x0)||p.face||1,h=isLoop?58:42;
    const curve=k=>[lerp(x0,x,k),lerp(y0,y,k)-4-h*Math.sin(Math.PI*k)];
    const wing=curve(t),trail=[];for(let i=0;i<7;i++)trail.push(curve(Math.max(0,t-(6-i)*.065)));
    cord(trail,'#d5d9c7',2,a*.85,[4,4]);
    fly(wing[0],wing[1]-8,isLoop?29:39,d,o.t,a,(t-.5)*.65*d);
    if(t>.55)compass(x,y-14,10,a*.7);
  }
  function cloud(o){
    const p=o.by;if(!p)return;
    const x=p.x,y=p.y-p.z,a=artFade(o,9,14);
    for(let i=0;i<4;i++){
      const xx=x-39+22*i+5*Math.sin(G.frame*.06+i),yy=y-31+i%2*10,w=26+5*(i%3);
      const g=ctx.createRadialGradient(xx,yy,1,xx,yy,w);
      g.addColorStop(0,'rgba(203,221,221,'+(.35*a)+')');g.addColorStop(1,'rgba(159,202,218,0)');
      oval(xx,yy,w,12+i%3*3,g);
    }
    compass(x+24*p.face,y-34,9,a*.94);
  }
  function route(o){
    // A decorative overflight. Damage appears only on the separately authority-marked touches.
    const a=artFade(o,4,11),k=o.t/o.life,d=o.b||1;
    const xx=lerp(-115,W+115,d>0?k:1-k),yy=(o.y||420)-92-Math.sin(k*Math.PI)*78;
    fly(xx,yy,50,d,o.t,a,Math.sin(k*6)*.14*d);
    cord([[xx-d*61,yy-13],[xx-d*119,yy-3],[xx-d*177,yy+9]],'#d1ddd5',2,a*.82,[9,8]);
  }
  function scene(o){
    const p=o.by,q=o.tg,t=sat(o.t/o.life),a=artFade(o,2,7),y=o.y-o.z;
    switch(o.a){
      case ACT.loop: flight(o,true);return;
      case ACT.pass: flight(o,false);return;
      case ACT.cloud: cloud(o);return;
      case ACT.route: route(o);return;
      case ACT.takeoff:
        if(!p||p.state!=='cast'||p.cast!=='msdribble')return;
        groundRange(p.x,p.y,420,.29*a,'#cce9de');map(p.x+19*p.face,p.y-p.z-54,40,23,a,.75);return;
      case ACT.beacon: case ACT.land:
        ctx.save();ctx.globalAlpha*=a;
        beacon(o.x,y-14-16*t,9+t*3,o.t,true);
        if(o.a===ACT.land)cord([[o.x-21,y-1],[o.x+20,y-1]],'#d5be95',1.4,.67,[3,4]);
        ctx.restore();return;
      case ACT.marker:
        // Actual pass impact follows the struck actor, not the decorative trail/cockpit.
        compass(o.x,y-19-t*15,9,a*.82);
        cord([[o.x-8,y-7],[o.x+1,y-2],[o.x+10,y-7]],'#f6d4a7',1.5,a);return;
      case ACT.roll:
        if(!p)return;
        ctx.save();ctx.globalAlpha*=a;const d=o.b||1;
        const pts=[[p.x-d*18,y-38],[p.x+d*(9+25*t),y-66],[p.x+d*38*t,y-34]];
        cord(pts,'#f6d7ae',2.3,.92);compass(p.x+d*38*t,y-28,8,a);ctx.restore();return;
      case ACT.crit:
        if(!q)return;
        compass(o.x,y-24-t*20,13,a);cord([[o.x-15,y-4],[o.x+15,y+1]],'#efd8a9',2.2,a);return;
      case ACT.clear:
        if(!p)return;
        map(p.x+p.face*18,p.y-p.z-44-34*t,30,20,a,1);return;
    }
  }
  function flare(o){
    const x=o.x,y=o.y-o.z,a=artFade(o,1,6);
    const t=o.t/o.life,d=o.a||o.by?.face||1;
    ctx.save();ctx.globalAlpha*=a;
    if(o.b===2){
      const back=x-d*35;cord([[x,y],[back,y-13],[back-d*21,y-17]],'#f6d9a2',1.8,.77,[4,5]);
      // Fabric landing marker, not a bomb or an armed airplane.
      poly([[x-1,y+3],[x+4,y-11],[x+15*d,y-4],[x+7*d,y+5]],'#ef795a','#f4c197',1.1);
      oval(x+2,y+4,3.1,2.8,'#7f624d');
    }else{
      const pts=o.pts;
      if(pts?.length&&o.t<35){
        for(let i=0;i<pts.length-1;i++){
          const [x0,y0]=pts[i],[x1,y1]=pts[i+1],parts=[];
          for(let j=0;j<=5;j++){
            const z=j/5;parts.push([lerp(x0,x1,z),lerp(y0,y1,z)+(i===0&&o.b===1?Math.sin(z*Math.PI)*60:0)-10]);
          }cord(parts,'#f2c89d',1.3,.34,[3,6]);
        }
      }
      cord([[x-d*32,y-8],[x-d*16,y-4],[x,y]],'#f6a996',2.3,.62);
      beacon(x,y,9,o.t*.49,false);
    }ctx.restore();
  }
  function badge(o){
    const p=o.by;if(!p||p.hp<=0||(!o.a&&!o.b))return;
    if(o.a)compass(p.x+25*p.face,p.y-p.z-28,9,.88);
    if(o.b)map(p.x-p.face*23,p.y-p.z-43,22,13,.83,1);
  }
  function fPrelude(p,c){
    const k=sat(c.progress),a=shape(k,0,.12,.85,1);if(a<=0||!p)return;
    const y=p.y-p.z,d=p.face||1,x=p.x,still=c.reducedMotion;
    // STRICTLY LOCAL world-space cue: no camera reset, backdrop, color wash, vignette, or screen tint.
    // Selection guide uses the real first waypoint convention (420, lane depth weighted ×1.6).
    groundRange(x,p.y,420,.36*a,'#d4ebe0');
    cel(4,x,y,115,d,a*.95);
    map(x+21*d,y-49,54,32,a*.97,still?1:cue(k,.10,.45));
    const phase=cue(k,.21,.73);
    // Do not lock or preview a specific target while time is held; opponents and held lane can change on resume.
    cord([[x+d*17,p.y-9],[x+d*(22+48*phase),p.y-10]],'#f1dca3',1.6,a*.82,[5,5]);
    compass(x+d*55,p.y-8,7,a*.67);
    fly(x+d*(12+(still?0:35*phase)),y-97-(still?0:17*Math.sin(k*Math.PI)),32,d,k*20,a*.89,.13*d);
  }
  const continent=[
    [[-137,-63],[-113,-106],[-73,-106],[-52,-67],[-67,-51],[-45,-17],[-65,-2],[-76,-31],[-108,-24]],
    [[-67,-4],[-42,3],[-20,37],[-36,95],[-56,107],[-72,61],[-64,31]],
    [[8,-53],[20,-89],[60,-113],[115,-91],[143,-56],[114,-29],[84,-36],[82,5],[55,16],[37,-17],[18,-15]],
    [[10,-24],[45,-20],[63,15],[47,53],[29,73],[12,54],[-1,17]],
    [[97,60],[135,39],[148,59],[131,75],[101,77]]
  ];
  function worldMap(p,k,still){
    const a=shape(k,0,.11,.88,1);if(a<=0)return;
    const turn=cue(k,.10,.78),ignite=cue(k,.67,.93);
    ctx.save();ctx.globalAlpha*=a;
    const g=ctx.createLinearGradient(0,10,W,H);g.addColorStop(0,'#102834');g.addColorStop(.48,'#2c4654');g.addColorStop(1,'#4d363a');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    const cx=601,cy=274,rx=206,ry=184;
    const sky=ctx.createRadialGradient(cx-64,cy-88,21,cx,cy,209);sky.addColorStop(0,'#6c9fa1');sky.addColorStop(.73,'#3b626b');sky.addColorStop(1,'#1b3e52');
    oval(cx,cy,rx,ry,sky,'#d0d8b5');
    ctx.save();oval(cx,cy,rx,ry);ctx.clip();ctx.translate(cx,cy);
    // Keep route, graticule, rim and actor/plane separable from the painted material.
    const shift=still?0:mxCart(turn);
    ctx.save();
    if(chart.naturalWidth){
      ctx.globalAlpha*=.78;
      ctx.drawImage(chart,-288+shift,-ry,640,ry*2);
    }else{
      ctx.translate(shift,0);ctx.scale(1.04,1.12);
      for(const c of continent)poly(c,'#9bac91','#bdd2ac',.88);
    }
    ctx.restore();

    for(let i=-2;i<=2;i++){
      const yy=i*52;
      cord([[-220,yy],[0,yy*1.06],[220,yy]],'#aecbcc',1,.42,[5,5]);
    }
    for(let j=1;j<5;j++)oval(0,0,30+j*33,ry,null,'rgba(156,204,188,.32)');
    ctx.restore();
    const pts=[];
    for(let i=0;i<=16;i++){const t=i/16;pts.push([cx+Math.cos(2.5+t*5.2)*189,cy-29+Math.sin(2.5+t*5.2)*79]);}
    cord(pts.slice(0,Math.max(2,Math.round(17*turn))),'#c5dac4',2,.87,[7,5]);
    for(let i=0;i<pts.length;i+=4)if(i<=turn*16){compass(...pts[i],8,.86);}
    const r=pts[Math.min(pts.length-1,Math.max(0,Math.round(16*turn)))];fly(r[0],r[1]-15,72,1,k*17,.96,(still?0:Math.sin(k*4)*.15));
    cel(4,267,492,248,1,.98);
    if(ignite>0){for(let i=0;i<4;i++){const x=779+i*25;map(x,428+i*7-ignite*42,24,17,ignite*(1-(i*.11)),1);}}
    ctx.restore();
  }
  const mxCart=t=>-35+Math.sin(t*Math.PI*1.55)*48;
  function audio(c){
    if(!AC||AC.state!=='running')return;
    if(c.slot==='beam'){
      noise(.14,.15,1990,1.3,'bandpass',.04,.11,993);
      tone('triangle',513,326,.12,.15,.16,.12);tone('sine',73,176,.24,.16,.34,.10,.07);
      tone('triangle',332,632,.14,.14,.55,.16);
    }else if(c.slot==='ult'){
      noise(.29,.11,834,.55,'bandpass',.06,.35,389);
      tone('sine',146,220,.39,.20,.25,.31,.10);
      arp([392,523,659,783],.100,.23,.14,'triangle',.52,.54);
      noise(.30,.13,1068,.61,'bandpass',.83,.38,551);
      tone('sine',327,684,.39,.14,1.13,.42,.074);
      arp([783,988,1047],.076,.24,.13,'triangle',1.24,.52);
    }
  }
  const draw=(p,c)=>{if(c.slot==='beam'){if(typeof CINE_F_LOCAL==='undefined')fPrelude(p,c);}
    else if(c.slot==='ult')worldMap(p,sat(c.progress),c.reducedMotion);};
  draw.sound=audio;
  const immune=(p,pulse)=>{compass(p.x+p.face*19,p.y-p.z-26,7,.52+.24*pulse);};
  return {ACT,basicFrame,prewarmBasic,emit,dash,laneIntent,waypoint,groundRange,fPrelude,immune,castPose,flare,scene,badge,draw,loaded:()=>atlas.naturalWidth>0};
})();
document.addEventListener('DOMContentLoaded',()=>{
  // Append after earlier published modules that register their kinds on DOM ready.
  hkKind('ear-scene',EAR_ART.scene,true);
  hkKind('ear-passport',EAR_ART.badge,true);
});
const EAR_LANE_DESC='Hold up or down to favor that lane at each pass. Without a match, fly to the nearest unvisited foe. The final pass sends a landing marker.';
I18N.s[EAR_LANE_DESC]='每次飞掠时按住上或下，优先飞向那条路线的敌人。没有合适的目标时，飞向最近且尚未经过的敌人。最后投出一个着陆标记。';
I18N_LC.set(EAR_LANE_DESC.toLowerCase(),I18N.s[EAR_LANE_DESC]);
HERO_ACT_POSE.earhart=EAR_ART.castPose;
HERO_SFX['ear-loop']=()=>{noise(.17,.20,1650,1.1,'bandpass',0,.10,399);tone('triangle',277,521,.135,.15,.05,.13);};
HERO_SFX['ear-flare']=()=>{tone('triangle',455,697,.12,.14,0,.10);noise(.12,.13,2230,1.13,'bandpass',0,.085,760);};
HERO_SFX['ear-marker']=()=>{tone('sine',420,246,.14,.16,0,.16);noise(.12,.15,1610,1.08,'bandpass',0,.10);};
HERO_SFX['ear-cloud']=()=>{noise(.27,.13,975,1.28,'lowpass',0,.16,541);tone('sine',220,330,.21,.10,.04,.16);};
HERO_SFX['ear-pass']=()=>{noise(.12,.14,1280,.85,'bandpass',.0,.085,561);tone('triangle',162,273,.078,.12,.0,.10);};
HERO_SFX['ear-land']=()=>{noise(.16,.17,1190,1.18,'bandpass',0,.14,398);tone('sine',175,102,.13,.19,.0,.14);};
HERO_SFX['ear-world']=()=>arp([294,392,523,659],.08,.19,.15,'triangle',0,.33);
HERO_SFX['ear-roll']=()=>{noise(.13,.14,2010,1.1,'bandpass',0,.15,609);tone('triangle',415,257,.14,.11,.02,.16);};
HERO_SFX['ear-stamp']=()=>arp([700,1050],.053,.13,.10,'sine',0,.25);
if(typeof CINE_PROFILE!=='undefined'&&typeof CINE_ART!=='undefined'){
  CINE_PROFILE.earhart={beam:.82,ult:1.68};CINE_ART.earhart=EAR_ART.draw;
  if(typeof CINE_F_LOCAL!=='undefined')CINE_F_LOCAL.earhart=EAR_ART.fPrelude;
}
HERO_SFX['ear-prop-flick']=()=>{noise(.052,.12,2120,1.33,'bandpass');tone('triangle',376,237,.050,.10);};
HERO_SFX['ear-prop-sweep']=()=>{noise(.129,.20,1030,1.31,'bandpass');tone('triangle',328,106,.10,.14);};
HERO_SFX['ear-prop-hit']=()=>{tone('triangle',485,181,.075,.20);noise(.045,.19,1750,1.43,'bandpass');};
HERO_SFX['ear-prop-heavy']=()=>{tone('sine',154,61,.130,.25);noise(.092,.33,965,1.29,'bandpass');};
HERO_SFX['ear-prop-guard']=()=>{tone('triangle',797,486,.062,.18);noise(.049,.22,3380,1.17,'highpass');};
HERO_SFX['ear-prop-shield']=()=>{tone('sine',835,478,.087,.18);tone('triangle',665,326,.090,.08,.018);};