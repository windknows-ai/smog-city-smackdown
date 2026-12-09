/* Guernica and Masterpiece: two authored PvP cutaways. No simulation/input changes. */
(()=>{
  'use strict';
  if(typeof CINE_PROFILE==='undefined'||typeof CINE_ART==='undefined'||typeof PICASSO_BATTLE==='undefined')return;
  CINE_PROFILE.picasso={beam:.96,ult:1.76};
  const W=960,H=540,C={paper:'#ebe1c5',black:'#22212a',cobalt:'#293b72',rose:'#c67383',pale:'#e4b981',green:'#529e9b'};
  const clamp=x=>Math.min(1,Math.max(0,x)), lerp=(x,y,t)=>x+(y-x)*t;
  const smooth=(t,a,b)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t);};
  const easeOut=(t,a,b)=>1-(1-clamp((t-a)/(b-a)))**3;
  const n=i=>{const x=Math.sin(i*47.323+53.72)*28517.638;return x-Math.floor(x);};
  const fit=(g,...a)=>PICASSO_BATTLE.fit(g,...a);
  function poly(g,color,pts){
    g.fillStyle=color;g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.closePath();g.fill();
  }
  function line(g,c,w,pts){
    if(!w)return;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.stroke();
  }
  function grad(g,stops){
    const bg=g.createLinearGradient(0,0,W,H);stops.forEach((c,i)=>bg.addColorStop(i/(stops.length-1),c));g.fillStyle=bg;g.fillRect(0,0,W,H);
  }
  function clip(g,points){
    g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);g.closePath();g.clip();
  }
  function painter(g,p,x,y,h,t,alpha=1,mono=false){
    const phase=t<.25?0:t<.71?1:2;
    const k=SPRK.picasso?.[phase],im=k?.naturalWidth?k:SPR.picasso;
    if(!im?.naturalWidth||alpha<=0)return;
    const w=h*im.naturalWidth/im.naturalHeight;
    g.save();g.globalAlpha*=alpha;
    if(mono)g.filter='grayscale(1) contrast(1.13)';
    g.translate(x,y);g.scale(p.face<0?-1:1,1);
    g.drawImage(im,-w*.48,-h,w,h);
    g.restore();
  }
  function hatch(g,mono,soft,t){
    const count=soft?24:47;
    for(let j=0;j<count;j++){
      const x=60+n(j+101)*865,y=n(j+170)*H, w=12+n(j+117)*93;
      line(g,mono?'rgba(247,241,229,.058)':'rgba(218,209,192,.076)',.75,[[x,y],[x+w,y-5+n(j+515)*6]]);
    }
    if(!soft)for(let j=0;j<27;j++){
      const x=(n(j+64)*W+t*9*(j%5))%W,y=n(j+90)*H;
      line(g,mono?'rgba(242,236,216,.20)':'rgba(218,211,187,.19)',1,[[x,y],[x+3,y-2]]);
    }
  }
  function guernica(g,p,t,soft,shake){
    grad(g,['#1d1d26','#66646a','#302b36']);
    hatch(g,true,soft,t);
    const reveal=smooth(t,.06,.32),cut=smooth(t,.46,.65),breakup=easeOut(t,.68,.93);
    const cx=Math.min(541,Math.max(432,482+(p.x-480)*.15));
    const face=p.face<0?-1:1;
    const w=234+25*reveal;
    for(let i=0;i<3;i++){
      const offset=(i-1)*202, move=(i-1)*lerp(112,0,cut)+(i-1)*breakup*32;
      const x=cx+offset+move,y=280+(i-1)*(17+breakup*18);
      const pts=[[x-w*.51,y-135],[x+w*.28,y-149],[x+w*.52,y+139],[x-w*.31,y+148]];
      const color=['#d6d2c6','#8b8990','#d4d0c8'][i];
      g.save();g.globalAlpha*=reveal*(1-.39*breakup);
      clip(g,pts);
      poly(g,color,pts);
      g.save();
      const jolt=soft||!shake?0:Math.sin(t*146+i)*3*breakup*(1-breakup);
      g.translate(jolt,0);
      fit(g,'gris',cx-move*.12+(i-1)*17,291+i*7,782,445,.97,face*.027*cut,face);
      g.restore();
      for(let j=0;j<17;j++){
        const y1=y-167+n(j+i*19+254)*337,x1=x-134+n(j+i*42)*260;
        line(g,'rgba(45,43,46,.24)',.74,[[x1,y1],[x1+(j%3-1)*16+7,y1+6+n(j+58)*12]]);
      }
      g.restore();
      line(g,'rgba(30,29,36,'+reveal*.79+')',3.9,[pts[0],pts[1],pts[2],pts[3],pts[0]]);
    }
    const hatchIn=smooth(t,.39,.63)*(1-smooth(t,.76,.98));
    if(hatchIn>0){
      g.save();g.globalAlpha*=hatchIn;
      const k=easeOut(t,.42,.68);
      line(g,C.black,5,[[cx-312*k,344],[cx-72*k,308],[cx+47*k,279],[cx+326*k,207]]);
      line(g,'rgba(243,232,204,.42)',1.25,[[cx-302*k,338],[cx-71*k,305],[cx+49*k,276],[cx+315*k,208]]);
      g.restore();
    }
    if(breakup>0)for(let j=0;j<(soft?7:15);j++){
      const dx=(n(j+122)-.5)*606,x=cx+dx*breakup,y=283+(n(j+941)-.51)*(91+117*breakup),s=4+13*n(j+184);
      g.save();g.globalAlpha*=breakup*(1-smooth(t,.81,1));
      poly(g,j%3===0?'#dad5c9':'#3a3740',[[x-s,y-4],[x+s*.69,y-s*.51],[x+s,y+9],[x-s*.37,y+s]]);g.restore();
    }
    const lead=1-.58*smooth(t,.29,.51)+.26*smooth(t,.79,.96);
    painter(g,p,cx-face*253,457,soft?184:194+11*reveal,t,lead,true);
  }
  function gallerySet(g,t,soft){
    grad(g,['#222b55','#473455','#614d6a','#262f50']);
    const sheen=smooth(t,.12,.84);
    for(let i=0;i<9;i++){
      const x=i*127-74;
      poly(g,'rgba(102,141,173,.118)',[[x,65],[x+31,72],[x+43,380],[x-12,392]]);
      line(g,'rgba(220,196,177,.14)',1.4,[[x+33,69],[x+40,351]]);
    }
    poly(g,'rgba(24,29,49,.69)',[[0,375],[W,375],[W,H],[0,H]]);
    for(let i=0;i<11;i++)line(g,'rgba(176,146,156,.26)',1.5,[[489+(i-5)*24,375],[i*118-107,539]]);
    hatch(g,false,soft,t);
    for(const d of [-1,1]){
      const x=480+d*(355+14*sheen), y=282+d*22;
      fit(g,'frame',x,y,135,194,.29+.35*sheen,.125*d,d);
      fit(g,'portrait',x+d*5,y,110,138,sheen*.40,-.072*d,d);
    }
  }
  function masterpiece(g,p,t,soft){
    gallerySet(g,t,soft);
    const y=273,cx=Math.min(565,Math.max(415,491+(p.x-480)*.13));
    const scale=lerp(.77,1.0,easeOut(t,.12,.75));
    const arrival=smooth(t,.12,.42), close=smooth(t,.46,.80);
    g.save();g.translate(cx,y);g.scale(scale,scale);
    try{
      const f=1-smooth(t,.81,1)*.36, open=1-close;
      const backing=arrival*.8;
      g.save();g.globalAlpha*=backing;
      poly(g,'#cbb998',[[-132,-158],[121,-158],[132,157],[-129,157]]);
      g.restore();
      const shards=[
        {c:C.cobalt,p:[[-123,-151],[29,-150],[7,-37],[-132,12]],ox:-184,oy:-78},
        {c:C.rose,p:[[29,-150],[124,-151],[129,-7],[7,-37]],ox:132,oy:-137},
        {c:C.pale,p:[[-132,12],[7,-37],[29,153],[-123,153]],ox:-139,oy:117},
        {c:C.green,p:[[7,-37],[129,-7],[126,153],[29,153]],ox:155,oy:83},
      ];
      for(let i=0;i<shards.length;i++){
        const o=shards[i], f0=smooth(t,.11+i*.076,.39+i*.071);
        if(!f0)continue;
        const k=open*(1-.52*f0),rot=soft?0:open*(i%2?1:-1)*.23;
        g.save();g.globalAlpha*=f*f0;
        g.translate(o.ox*k,o.oy*k);g.rotate(rot);
        clip(g,o.p);poly(g,o.c,o.p);
        fit(g,'portrait',-3,0,275,314,.95,0,1);
        g.restore();
      }
      const frame=smooth(t,.61,.86);
      fit(g,'frame',0,0,300,354,frame,.02*(1-close),1);
      if(frame>.05){
        g.save();g.globalAlpha*=frame*.61;
        line(g,C.paper,1.7,[[-124,-149],[121,-149],[126,149],[-125,149],[-124,-149]]);
        g.restore();
      }
      if(!soft)for(let j=0;j<9;j++){
        const k=smooth(t,.49+j*.016,.79+j*.014),when=k*(1-smooth(t,.84,1));
        const s=4+n(j+61)*10, x=(j%2?1:-1)*(117+k*Math.abs(n(j+545)*64)), y=-128+n(j+225)*282;
        g.save();g.globalAlpha*=when*.72;
        poly(g,[C.cobalt,C.rose,C.pale,C.green][j%4],[[x-s,y],[x,y-s],[x+s,y+1],[x,y+s*1.28]]);
        g.restore();
      }
    }finally{g.restore();}
    const dir=p.face<0?-1:1;
    painter(g,p,cx-dir*211,459,lerp(179,222,smooth(t,.17,.74)),t,.99,false);
    if(t<.69)fit(g,'dry',cx-dir*150,342,86,40,smooth(t,.19,.33)*(1-smooth(t,.46,.69))*.72,.26,dir);
  }
  const draw=(p,c,g)=>{
    if(!p||!g||(c.slot!=='beam'&&c.slot!=='ult'))return;
    const t=clamp(Number(c.progress)||0), soft=!!c.reducedMotion;
    const a=smooth(t,0,.10)*(1-smooth(t,.85,1));
    if(a<=0)return;
    g.save();try{
      g.globalAlpha*=a;
      if(c.slot==='beam')guernica(g,p,t,soft,c.shake);
      else masterpiece(g,p,t,soft);
      const vig=g.createRadialGradient(480,276,245,480,275,570);
      vig.addColorStop(0,'transparent');vig.addColorStop(1,'rgba(16,13,32,.78)');
      g.fillStyle=vig;g.fillRect(0,0,W,H);
    }finally{g.restore();}
  };
  draw.sound=cue=>{
    if(typeof AC==='undefined'||!AC||AC.state!=='running')return;
    const duration=CINE_PROFILE.picasso[cue.slot]||0, elapsed=clamp(cue.progress||0)*duration;
    const play=(t,f)=>{const d=t*duration-elapsed;if(d>=-.027)f(Math.max(0,d));};
    if(cue.slot==='beam'){
      play(.06,d=>noise(.17,.083,1740,3.1,'bandpass',d,.17,437));
      play(.34,d=>{tone('triangle',211,163,.32,.102,d,.32);noise(.16,.09,1290,1.3,'bandpass',d,.14,685);});
      play(.58,d=>noise(.21,.124,657,1.7,'bandpass',d,.29,240));
      play(.79,d=>tone('sine',419,146,.14,.068,d,.24));
    }else if(cue.slot==='ult'){
      for(let i=0;i<4;i++)play(.18+i*.117,d=>tone('triangle',[261.63,329.63,415.3,523.25][i],[261.63,329.63,415.3,523.25][i],.35,.063,d,.48,.063));
      play(.70,d=>{tone('sine',207.65,207.65,.42,.103,d,.52,.12);noise(.19,.075,2230,2,'bandpass',d,.24,878);});
      play(.81,d=>tone('triangle',622,622,.26,.061,d,.39,.041));
    }
  };
  CINE_ART.picasso=draw;
})();
