'use strict';

const MB_CINE=(()=>{
  const assets={};
  for(const key of ['cut','turf','strike','ball','mesh','bounce','pose-cut','pose-load','pose-pass','pose-shot','pose-stop','stadium']){
    const im=assets[key]=new Image();im.decoding='async';im.src='fx/mbappe-'+key+'.webp';
  }
  const sat=n=>Math.min(1,Math.max(0,n)), lerp=(a,b,k)=>a+(b-a)*k;
  const ease=n=>{const t=sat(n);return t*t*(3-2*t);};
  const windowAt=(t,a,b)=>ease((t-a)/(b-a));
  const envelope=(t,a,b,c,d)=>windowAt(t,a,b)*(1-windowAt(t,c,d));
  const ready=p=>p.mbFinish>G.frame||(G.hk||[]).some(o=>o.kind==='mbapp-ready'&&o.by===p&&o.a>0);
  function path(pts,fill,stroke,width=1,close=true){
    if(pts.length<2)return;
    ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(close)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  }
  function ellipse(x,y,rx,ry,fill,stroke){
    if(rx<=0||ry<=0)return;
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.2;ctx.stroke();}
  }
  function image(key,x,y,h,a=1,d=1,angle=0,center=.5){
    const im=assets[key];if(!im?.naturalWidth||a<=0)return false;
    const w=h*im.naturalWidth/im.naturalHeight;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(d,1);ctx.globalAlpha*=a;
    ctx.drawImage(im,-w*center,-h,w,h);ctx.restore();return true;
  }
  function txt(s,x,y,size,color,align='center'){
    ctx.font='900 italic '+size+'px system-ui, sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';
    ctx.fillStyle=color;ctx.fillText(s,x,y);
  }
  function closeShot(p,k,still){
    const weight=envelope(k,0,.105,.80,1);if(weight<=0)return;
    const sprint=windowAt(k,.035,.47), plant=windowAt(k,.38,.60), fired=windowAt(k,.61,.69), recover=windowAt(k,.76,.99), direction=p.face||1;
    const accent=ready(p)?'#ffc372':'#9ddcff';
    ctx.save();ctx.globalAlpha*=weight;
    path([[0,203],[W,137],[W,425],[0,514]],'#101b32','#c2def9',1.4);
    ctx.clip();
    if(direction<0){ctx.translate(W,0);ctx.scale(-1,1);}
    const g=ctx.createLinearGradient(0,160,850,474);g.addColorStop(0,'#111f3e');g.addColorStop(.65,'#133459');g.addColorStop(1,'#081629');
    ctx.fillStyle=g;ctx.fillRect(0,126,W,H);
    const track=still?0:55*sprint;
    path([[0,405],[W,342],[W,526],[0,526]],'#193745');
    path([[-6,454],[W,358],[W,366],[-6,469]],'#a6c7d3');
    ctx.save();ctx.globalAlpha*=.68;
    for(let i=0;i<16;i++){
      const j=sat((k+.03*i)*1.35),x=((i*199+660-track*6)%1120+1120)%1120-72, y=168+(i*61)%318;
      path([[x,y],[x+60+j*104,y-9],[x+47,y-4],[x,y+4]],i%4?'#244f74':accent);
    }
    ctx.restore();
    const x=still?418:287+183*sprint+8*plant+43*fired;
    const heel=440-(still?0:Math.sin(sprint*Math.PI*10)*5)*(1-plant);
    const footY=heel+17, key=fired>.20?'pose-shot':plant>.30?'pose-load':'pose-cut';
    image('cut',x-84,footY+17,49,.75*(1-plant));
    image('turf',x-21,footY+14,56,Math.max(.2,plant)*(1-fadeLate(k)));
    image(key,x,footY,209+61*plant,.97,1,(still?0:.12*(1-plant)-.043*fired),key==='pose-load'?.70:.52);
    // The single ball doesn't change hands between cuts. It accelerates off the boot after planting.
    const travel=windowAt(k,.644,.84), travelX=still?486:x+58+travel*(486+20*recover);
    image('ball',travelX,heel+6-49*travel,38-12*travel,.95*(1-windowAt(k,.88,1)),1,still?0:26*sprint+32*travel);
    if(fired>0&&!still){
      const L=travelX-56;
      path([[x+55,heel-18],[L,heel-72],[L,heel-59],[x+55,heel-13]],accent);
      image('strike',(x+L)/2,heel-25,39,Math.max(0,.56-.55*travel),1,-.085);
    }
    if(direction<0){ctx.scale(-1,1);ctx.translate(-W,0);}
    txt(L('Top Corner'),direction>0?718:242,180,27,'#e8f4ff');
    ctx.restore();
  }
  const fadeLate=k=>windowAt(k,.83,.99);
  function localF(p,cue){
    const k=sat(cue.progress),d=p.face||1,y=p.y-(p.z||0);
    const plant=windowAt(k,.23,.5),travel=windowAt(k,.57,.87),fade=1-fadeLate(k);
    const ballX=p.x+d*(23+112*travel);
    const ballY=y-3-24*travel-13*Math.sin(travel*Math.PI);
    image('cut',p.x-d*20,y+8,26,envelope(k,.04,.14,.31,.46),d);
    image('turf',p.x+d*9,y+7,34,plant*fade*.84,d);
    image('strike',ballX-d*14,ballY+9,26,envelope(k,.55,.66,.8,.94)*.78,d,-d*.10);
    image('ball',ballX,ballY,17,fade,d,cue.reducedMotion?0:d*travel*5);
  }
  function bleachers(){
    for(let row=0;row<4;row++){
      const y=68+row*31;
      path([[19,y],[941,y],[963,y+23],[-3,y+23]],row%2?'#202c4a':'#121e3c');
      for(let i=0;i<36;i++){
        const x=21+26*i;
        ctx.fillStyle=(i*7+row)%13===0?'#d4e2ff':(i+row)%3===0?'#45688e':'#293d61';
        ctx.fillRect(x,y+4+(i*9%7),2+(i*17%4),2+(row*2%3));
      }
    }
  }
  function whiteGoal(x,y,grow,alpha){
    if(alpha<=0||grow<=0)return;
    ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.scale(grow,grow);
    const net=[[0,0],[-10,-86],[105,-113],[124,-18]], side=[[105,-113],[144,-132],[162,-24],[124,-18]];
    path(net,'rgba(216,235,255,.08)','#dceaff',3);path(side,'rgba(216,235,255,.11)','#809abf',1.5);
    for(let i=1;i<8;i++){const q=i/8;path([[-10+q*115,-86-q*27],[q*124,-18*q]],null,'#9ab5d4',.8,false);}
    for(let i=1;i<6;i++){const q=i/6;path([[-10*q,-86*q],[124-q*19,-18-95*q],[162-q*18,-24-108*q]],null,'#809abf',.8,false);}
    ctx.restore();
  }
  function pitch(p,k,still){
    const a=envelope(k,0,.10,.88,1);if(a<=0)return;
    const shot=windowAt(k,.69,.87), finish=windowAt(k,.83,.95), d=p.face||1;
    const pass=windowAt(k,.16,.46), back=windowAt(k,.42,.70), move=windowAt(k,.24,.66);
    ctx.save();ctx.globalAlpha*=a;
    const backdrop=ctx.createLinearGradient(0,0,0,H);backdrop.addColorStop(0,'#091228');backdrop.addColorStop(1,'#071a25');ctx.fillStyle=backdrop;ctx.fillRect(0,0,W,H);
    const stadium=assets.stadium;
    if(stadium.naturalWidth)ctx.drawImage(stadium,0,0,W,H);
    else bleachers();
    const g=ctx.createLinearGradient(0,171,0,530);g.addColorStop(0,'#315a62');g.addColorStop(1,'#16464b');
    if(d<0){ctx.translate(W,0);ctx.scale(-1,1);}
    const zoom=still?1:1+finish*.12;
    ctx.translate(602*(1-zoom),350*(1-zoom));ctx.scale(zoom,zoom);
    path([[164,171],[817,171],[971,518],[-12,518]],g,'#a4cbc6',2);
    ctx.save();ctx.clip();
    for(let i=0;i<10;i++){
      const y0=175+i*36, y1=y0+36;
      ctx.fillStyle=i%2?'rgba(129,198,169,.12)':'rgba(10,40,49,.29)';ctx.fillRect(0,y0,W,y1-y0);
      for(let j=0;j<30;j++){
        ctx.fillStyle=j%5?'rgba(213,236,221,.063)':'rgba(24,70,80,.20)';ctx.fillRect((i*121+j*181)%962,y0+j%35,4+(j%13),1);
      }
    }
    path([[491,171],[500,520]],null,'#86b9af',1.85,false);
    ellipse(495,351,76,39,null,'#88b4af');
    path([[721,197],[665,377],[890,382]],null,'#82a5a2',1.3,false);
    ctx.restore();
    whiteGoal(775,317,1,.90);
    const A=[263,416], B=[595,265], C=[630,386], D=[821,270];
    function route(a,b,q,col,allow){
      if(q<=0)return;const target=[lerp(a[0],b[0],q),lerp(a[1],b[1],q)];
      ctx.save();ctx.globalAlpha*=allow;ctx.setLineDash([10,6]);
      path([a,target],null,col,2.2,false);ctx.restore();
    }
    route(A,B,pass,'#b5edff',.83);route(B,C,back,'#fbce74',.89);
    const chip=windowAt(k,.22,.42);
    const px=lerp(A[0]-24,C[0]-50,still?1:move), py=lerp(A[1],C[1]+20,move)-Math.sin(move*Math.PI)*96;
    // The receiver is the same number 10 on the next run; no clone or mechanical helper is added.
    image(move<.07?'pose-pass':move<.91?'pose-cut':shot>.40?'pose-shot':'pose-load',px,py,106+52*move,.97);
    ellipse(B[0],B[1]+5,18+9*chip,7,'rgba(196,232,249,.18)','#7cbae0');
    path([[B[0]-19,B[1]+2],[B[0]-16,B[1]-18],[B[0]+18,B[1]-21],[B[0]+16,B[1]-1]],'#173b54','#bbe0ee',1.75);
    if(pass>.86&&back<.38)image('bounce',B[0],B[1]+11,54,.83*(1-back/.4));
    let ballX,ballY;
    if(shot>0){
      const t=shot;ballX=lerp(C[0],D[0],t);ballY=lerp(C[1],D[1],t)-Math.sin(t*Math.PI)*39;
      if(t<1)path([[C[0],C[1]-3],[ballX,ballY]],null,'#ffd496',2.8,false);
    }else if(back>0){
      ballX=lerp(B[0],C[0],back);ballY=lerp(B[1],C[1],back)-Math.sin(back*Math.PI)*42;
    }else{
      ballX=lerp(A[0],B[0],pass);ballY=lerp(A[1],B[1],pass)-Math.sin(pass*Math.PI)*29;
    }
    image('ball',ballX,ballY,23-6*shot,1,1,still?0:k*36);
    if(shot>.86)image('mesh',804,320,106+48*finish,(1-fadeLate(k))*.92);
    ctx.setTransform(RS,0,0,RS,0,0);
    if(pass>.90)txt(k<.69?'01 / 02':'02 / 02',90,487,22,k<.69?'#b5edff':'#ffe2a0');
    ctx.restore();
  }
  function sound(cue){
    if(!AC||AC.state!=='running')return;
    if(cue.slot==='beam'){
      for(const i of [.06,.16,.258,.345]){
        tone('sine',137-(i*110),63,.066,.16,i,.01);
        noise(.033,.12,1540,1.7,'bandpass',i+.012,.01,800);
      }
      noise(.14,.15,2900,.8,'bandpass',.38,.02,685);
      tone('triangle',318,68,.16,.32,.525,.075);
      noise(.095,.28,3200,1.6,'bandpass',.538,.035,902);
    }else if(cue.slot==='ult'){
      noise(.37,.10,940,.42,'bandpass',.07,.48,480);
      tone('triangle',360,154,.10,.22,.28,.20);noise(.075,.14,1680,1.2,'bandpass',.29,.145,980);
      tone('triangle',229,590,.105,.19,.708,.31);tone('sine',182,91,.14,.20,.746,.165);
      noise(.20,.10,558,.6,'bandpass',.83,.33,1440);
      tone('sine',237,43,.31,.39,1.17,.28);noise(.17,.28,2980,.8,'bandpass',1.18,.21,400);
      noise(.25,.17,1770,1.15,'bandpass',1.29,.36,670);tone('triangle',713,604,.31,.09,1.335,.38);
    }
  }
  function body(p){
    if(p.cls!=='mbappe')return false;
    if(p.state==='cast'&&p.cast==='mbappFinish'){
      const cue=typeof pvpCinematicView==='function'?pvpCinematicView():null;
      if(cue?.slot==='beam'&&cue.player===p.idx&&cue.uid===p.uid){
        const pose=cue.progress<.26?'pose-cut':cue.progress<.59?'pose-load':'pose-shot';
        return image(pose,0,0,SPR_H*.95,1,1,0,pose==='pose-load'?.85:pose==='pose-cut'?.42:.50);
      }
      const shot=(G.hk||[]).find(o=>o.by===p&&o.kind==='mbapp-lane'&&o.life===30);
      return shot?.z?image('pose-shot',0,0,SPR_H*.95,1,1,0,.50):image('pose-load',0,0,SPR_H*.95,1,1,0,.85);
    }
    if(p.state==='ult'){
      const ball=(G.hk||[]).find(o=>o.by===p&&o.kind==='mbapp-ultimate'&&o.b===1), t=ball?.t;
      if(t!==undefined&&t>=49&&t<61)return image(t<52?'pose-load':'pose-shot',0,0,SPR_H*.95,1,1,0,t<52?.85:.50);
      if(p.t>=36&&p.t<=48)return image('pose-pass',0,0,SPR_H*.97);
      if(t!==undefined&&t>=20&&t<49)return image('pose-cut',0,0,SPR_H,1,1,0,.42);
      if(p.t<35)return image('pose-load',0,0,SPR_H*.95,1,1,0,.85);
    }
    return false;
  }
  function world(){
    const live=G.players.filter(p=>p.cls==='mbappe'&&p.hp>0);
    if(!live.length)return;
    for(const p of live){
      const y=p.y-p.z,d=p.face;
      if(p.state==='cast'&&p.cast==='mbappFinish'){
        const o=(G.hk||[]).find(o=>o.by===p&&o.kind==='mbapp-lane'&&o.life===30);
        // Cleats and turf only; the arena fighter does not travel with the cinematic camera.
        if(o&&!o.z&&o.t>=5)image('cut',p.x-d*21,y+6,25,.68*(o.t/21),d);
        if(o?.z&&o.t<27)image('turf',p.x+d*10,y+10,38,.84*(27-o.t)/6,d);
      }
      if(p.state==='ult'&&p.t<42&&p.t>=10){
        const a=envelope(p.t,10,24,37,42);
        const x=p.x+d*71;
        path([[x-d*47,y+8],[x+d*25,y+8],[x+d*44,y-7],[x-d*28,y-7]],'rgba(83,159,146,'+(.18*a)+')');
        image('turf',x-d*18,y+11,32,.43*a,d);
      }
    }
    for(const o of G.hk||[])if(o.kind==='mbapp-ultimate'&&o.by?.cls==='mbappe'&&o.b===1&&o.t>=45){
      const a=envelope(o.t,45,52,55,62);
      // Net stands behind the target; the existing packet's second marker still defines the only strike.
      ctx.save();ctx.translate(o.x+o.z*21,o.y-3);ctx.scale(o.z||1,1);whiteGoal(0,0,.45,a*.53);ctx.restore();
    }
  }
  const draw=(p,cue)=>{if(cue.slot==='beam')closeShot(p,sat(cue.progress),cue.reducedMotion);else if(cue.slot==='ult')pitch(p,sat(cue.progress),cue.reducedMotion);};
  draw.sound=sound;
  return {draw,localF,body,world,loaded:()=>Object.values(assets).every(i=>i.naturalWidth>0)};
})();
if(typeof CINE_PROFILE!=='undefined'&&typeof CINE_ART!=='undefined'){
  CINE_PROFILE.mbappe={beam:.82,ult:1.62};
  CINE_ART.mbappe=MB_CINE.draw;
  if(typeof CINE_F_LOCAL!=='undefined')CINE_F_LOCAL.mbappe=MB_CINE.localF;
}
