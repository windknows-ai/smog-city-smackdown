/* Washington F/U cutaways: draw-only. It does not own the PvP clock or any hit. */
(()=>{
  if(typeof CINE_PROFILE==='undefined'||typeof CINE_ART==='undefined')return;
  const W=960,H=540, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const mix=(a,b,t)=>a+(b-a)*t, step=(t,a,b)=>clamp((t-a)/(b-a));
  const ease=t=>t*t*(3-2*t), out=t=>1-(1-t)**3;
  const tau=Math.PI*2, gold='#edc178', cream='#fff3cb', blue='#8ec9e9';
  const noise1=n=>{const x=Math.sin(n*129.91+43.7)*43758.545;return x-Math.floor(x);};
  const path=(g,pts)=>{g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);};
  function poly(g,pts,color){path(g,pts);g.closePath();g.fillStyle=color;g.fill();}
  function line(g,pts,color,w=1){path(g,pts);g.strokeStyle=color;g.lineWidth=w;g.stroke();}
  function ellipse(g,x,y,rx,ry,color){
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);g.fillStyle=color;g.fill();
  }
  function fill(g,x,y,w,h,colors){
    const gradient=g.createLinearGradient(0,y,0,y+h);
    colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color));
    g.fillStyle=gradient;g.fillRect(x,y,w,h);
  }
  function glow(g,x,y,r,color){
    const gradient=g.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);gradient.addColorStop(1,'transparent');
    g.fillStyle=gradient;g.fillRect(x-r,y-r,r*2,r*2);
  }
  function image(g,im,x,y,w,h,alpha=1,angle=0,anchor=.5){
    if(!im?.naturalWidth||alpha<=0)return;
    const scale=Math.min(w/im.naturalWidth,h/im.naturalHeight);
    w=im.naturalWidth*scale;h=im.naturalHeight*scale;
    g.save();g.globalAlpha*=alpha;g.translate(x,y);if(angle)g.rotate(angle);
    g.drawImage(im,-w*.5,-h*anchor,w,h);g.restore();
  }
  function asset(name){
    return typeof GW_ART==='undefined'?undefined:GW_ART[name];
  }
  function commander(g,x,y,h,t,phase,alpha=1){
    const options=typeof SPRK==='undefined'?null:SPRK.washington;
    const im=options?.[phase]?.naturalWidth?options[phase]:(typeof SPR==='undefined'?undefined:SPR.washington);
    const sway=Math.sin(t*13)*.018;
    ellipse(g,x,y-2,h*.32,h*.065,'rgba(2,8,19,.40)');
    image(g,im,x,y,h*.77,h,alpha,sway,1);
  }
  function scene(g,army,t,foot,soft){
    fill(g,0,0,W,H,army?['#131f3f','#345472','#a4c3c7','#42657b']:['#061225','#11233b','#506075','#17202a']);
    const mist=army?'rgba(234,217,152,.29)':'rgba(99,159,201,.21)';
    const sunX=army?609:703;
    glow(g,sunX,163,230,mist);
    if(army){ellipse(g,sunX,171,42,42,'rgba(252,222,151,.16)');ellipse(g,sunX,171,24,24,'rgba(248,227,176,.51)');}
    else ellipse(g,sunX,141,22,22,'rgba(207,220,203,.78)');
    for(let layer=0;layer<3;layer++){
      const pts=[],base=210+layer*37, drift=soft?0:t*(layer+1)*9;
      for(let i=0;i<14;i++)pts.push([i*82-30-drift,base-noise1(i+layer*41)*61]);
      pts.push([W+30,foot+72],[-50,foot+72]);
      poly(g,pts,army?['#55758c','#3b5f7d','#243d59'][layer]:['#435369','#303e50','#192638'][layer]);
      for(let j=0;j<25;j++){
        const x=j*43-28-drift, y=base+17+noise1(j+11*layer)*17;
        const h=12+noise1(j+layer*17+25)*38, a=(layer+1)*.14;
        const col=army?'rgba(12,27,49,'+a+')':'rgba(4,13,27,'+a+')';
        poly(g,[[x-1,y+4],[x,y-h],[x+h*.23,y],[x+h*.15,y-3],[x+h*.30,y+8],[x-h*.28,y+8],[x-h*.14,y+2]],col);
      }
    }
    const bank=foot-(army?109:80);
    fill(g,0,bank,W,H-bank,army?['#36536a','#7b94a2','#2e4e66']:['#253443','#45576d','#152538']);
    for(let i=0;i<36;i++){
      const s=noise1(i+801), v=noise1(i+133);
      const y=bank+8+(v**1.7)*(H-bank), k=14+s**2*(22+(y-bank)*.29), x=(i*125+(soft?0:t*(1+v)*65))%1000-20;
      line(g,[[x-k,y],[x,y-1],[x+k*.27,y+3]],army?'rgba(199,228,222,.16)':'rgba(139,175,194,.12)',v<.49?.6:1.4);
    }
    for(let i=0;i<12;i++){
      const x=(77+i*97)%W,y=foot-16+noise1(i+537)*(H-foot+16),k=12+noise1(i+570)*39;
      poly(g,[[x-k,y],[x-k*.47,y-7],[x+k*.37,y-11],[x+k,y-4],[x+k*.65,y+4],[x-k*.62,y+2]],army?'rgba(177,214,223,.20)':'rgba(136,172,188,.21)');
      line(g,[[x-k*.53,y],[x+k*.36,y-8]],'#809aa4',.6);
    }
    if(!soft)for(let i=0;i<18;i++){
      const x=(noise1(i+713)*W+t*(14+noise1(i)*61)+W)%W,y=(noise1(i+745)*H+t*(14+noise1(i+301)*26))%H;
      line(g,[[x,y],[x+2+noise1(i+812)*5,y-1.5]],army?'rgba(227,249,242,.46)':'rgba(184,224,239,.33)',1);
    }
  }
  function flag(g,x,y,t,amount,soft){
    if(amount<=0)return;
    g.save();g.globalAlpha*=ease(amount);g.translate(x,y);
    line(g,[[0,10],[0,-178*amount]],'#273547',7);
    line(g,[[-1,10],[-1,-177*amount]],gold,2.2);
    const top=-173*amount, n=15,w=174*out(amount);
    function edge(i,j){
      const u=i/n,s=soft?0:Math.sin(i*.49-t*24)*u*6;
      return [w*u,top+(2+Math.sin(i*.31)*4)*u+s+(j*(59-u*18))];
    }
    for(let i=0;i<n;i++){
      const a=edge(i,0),b=edge(i+1,0),c=edge(i+1,1),d=edge(i,1);
      const light=Math.floor(11*(.5+.5*Math.sin(i*.5-t*17)));
      poly(g,[a,b,c,d],'rgb('+(23+light)+','+(50+light)+','+(81+light)+')');
      line(g,[a,b],gold,1.8);line(g,[d,c],gold,1.6);
    }
    ellipse(g,0,top-5,3,4,cream);
    if(w>45){
      const x=w*.39, y=top+26;
      line(g,[[x-30,y+10],[x-9,y+5],[x,y-14],[x+9,y+5],[x+25,y+10]],gold,1.9);
      poly(g,[[x-3,y],[x+1,y-8],[x+5,y],[x+1,y+6]],cream);
    }
    g.restore();
  }
  function artillery(g,p,t,foot,soft){
    const n=p.chLv>=3?6:p.chLv>=2?5:4;
    const fireStart=.40, stagger=.063;
    const fx=clamp(p.x,130,820)-W/2;
    commander(g,265+fx*.08,foot+11,187+ease(step(t,.22,.46))*12,t,t>.51?2:t>.15?1:0);
    line(g,[[292,foot+5],[510,foot-23],[664,foot-33]],'rgba(230,178,87,.42)',1.1);
    for(let i=0;i<n;i++){
      const deployment=ease(step(t,.04+i*.019,.28+i*.016));
      const fired=t-(fireStart+i*stagger), scale=1-i*.061;
      const recoil=fired>0?Math.sin(Math.PI*step(fired,0,.18))*Math.exp(-fired*7)*(soft?10:31):0;
      const x=299+fx*.07+i*83-(1-deployment)*(86+i*17)-recoil, y=foot+56-i*31+(1-deployment)*29;
      const muzzleX=x+57*scale,muzzleY=y-31*scale;
      const spark=step(t,fireStart+i*stagger-.14,fireStart+i*stagger);
      if(deployment<=0)continue;
      ellipse(g,x,y-1,57*scale,8*scale,'rgba(2,7,17,.51)');
      image(g,asset('cannon'),x,y,160*scale,99*scale,deployment,-.08+deployment*.08,1);
      if(fired<0&&spark>0){
        const light=spark*(.83+.17*Math.sin(t*140+i));
        glow(g,muzzleX,muzzleY,17+13*light,'rgba(245,173,70,.62)');
        ellipse(g,muzzleX,muzzleY,3.8,2.7,cream);
        for(let j=0;j<4;j++){
          const dx=noise1(i*13+j)*19,dy=noise1(53+i*17+j)*13;
          line(g,[[muzzleX-dx*.38,muzzleY-dy],[muzzleX-dx*.22,muzzleY-dy-3-spark*3]],gold,1.2);
        }
      }
      if(fired>0&&fired<.44){
        const decay=1-step(fired,.06,.44);
        if(fired<.12){
          const spread=12+33*out(step(fired,0,.12)), far=24+fired*190;
          glow(g,muzzleX+11,muzzleY,spread*1.55,soft?'rgba(210,153,62,.42)':'rgba(250,166,58,.76)');
          poly(g,[[muzzleX-4,muzzleY-3],[muzzleX+14,muzzleY-8],[muzzleX+far,muzzleY-31],[muzzleX+far*.76,muzzleY-10],[muzzleX+far*1.28,muzzleY-9],[muzzleX+far*.36,muzzleY+12],[muzzleX,muzzleY+6]],gold);
          if(!soft)line(g,[[muzzleX,muzzleY],[muzzleX+far*.66,muzzleY-7]],cream,3*decay);
        }
        for(let j=0;j<(soft?3:6);j++){
          const d=fired*(92+noise1(i*18+j)*92)+j*8;
          const sx=muzzleX+d,sy=muzzleY-j*4-firingLift(fired,j);
          glow(g,sx,sy,(13+j*3+fired*38)*scale,'rgba(175,192,186,'+(decay*(.23+.10*noise1(i*77+j)))+')');
        }
        const dist=fired*(1210+i*91), sx=muzzleX+dist, sy=muzzleY-dist*.17;
        if(sx<W+60){
          image(g,asset('wake'),sx-29,sy+9,106,25,decay*.61,-.14);
          line(g,[[sx-75,sy+11],[sx-27,sy+4],[sx,sy]],blue,1.6*decay);
          ellipse(g,sx,sy,9*scale,6*scale,'#162a40');
          ellipse(g,sx+2,sy-1,4.4*scale,2.8*scale,cream);
        }
      }
    }
  }
  function firingLift(fired,i){return fired*(14+i*8);}
  function formation(g,p,t,foot,soft){
    const shift=(clamp(p.x,140,800)-W/2)*.10;
    const unitTimes=[.12,.16,.21,.19,.24,.29];
    flag(g,347+shift,foot+12,t,step(t,.09,.55),soft);
    for(const rear of [true,false]){
      for(let k=2;k>=0;k--){
        const at=unitTimes[(rear?3:0)+k];
        const appears=step(t,at,at+.19);
        if(appears===0)continue;
        const ratio=out(step(t,at,.78+k*.023));
        const sy=foot+(rear?-39:24)+k*(rear?-14:-12);
        const target=rear?404+k*104:484+k*105;
        const x=target+shift-(1-ratio)*(rear?146:185);
        const march=step(t,at,at+.11)*(1-step(t,.66+k*.02,.79+k*.02));
        const bob=(soft?0:Math.sin(t*55+k*1.3)*4*march);
        const y=sy+((1-ratio)*28)+bob;
        const turning=.62+k*.035+(rear?.018:0), strike=.81+k*.024;
        const phase=t>strike?'strike':t>turning?'ready':march>.05?'march':'idle';
        const h=(rear?111:139)-k*7;
        ellipse(g,x,y-1,h*.34,h*.055,'rgba(7,19,32,'+(.39*appears)+')');
        image(g,asset('army-'+(rear?'support':'scout')+'-'+phase),x,y,h*.88,h,ease(appears),0,1);
        if(!soft&&t>turning&&t<strike+.09){
          const f=step(t,turning,turning+.065)*(1-step(t,strike,strike+.09));
          const badge=rear?blue:gold, light='#fff1c2';
          const dx=rear?18:14, yy=y-h*.52;
          if(rear){
            const streak=out(step(t,strike,strike+.09))*66;
            line(g,[[x+dx+streak,yy+1],[x+dx+9+streak,yy-2],[x+dx+24+streak,yy-5]],badge,f*2.4);
          }else{
            line(g,[[x+3,yy+7],[x+dx,yy-4],[x+dx+7,yy-11]],badge,f*2.3);
            ellipse(g,x+dx+7,yy-11,2*f,2*f,light);
          }
        }
      }
      if(rear){
        commander(g,336+shift,foot+30,181+out(step(t,.15,.39))*26,t,t>.68?2:t>.27?1:0,.98);
        // A real arm/saber silhouette draws the eye to the order, not a ring over six allies.
        const order=step(t,.48,.60)*(1-step(t,.74,.94));
        if(order>0)image(g,asset('saber'),400+shift,foot-105-order*32,103,30,order,-.80+order*.48);
      }
    }
  }
  function vignette(g,t,army,soft){
    const gr=g.createRadialGradient(W*.51,H*.51,242,W*.53,H*.50,561);
    gr.addColorStop(0,'transparent');gr.addColorStop(1,army?'rgba(9,16,33,.75)':'rgba(1,8,21,.87)');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    const e=ease(step(t,0,.18))*(1-ease(step(t,.83,1)));
    if(!soft){
      fill(g,0,0,W,40*e+1,['rgba(1,5,12,.80)','transparent']);
      fill(g,0,H-42*e-1,W,42*e+1,['transparent','rgba(1,5,12,.76)']);
    }
  }
  CINE_PROFILE.washington={beam:.85,ult:1.60};
  const draw=(p,cue,g)=>{
    if(!p||!g||(cue?.slot!=='beam'&&cue?.slot!=='ult'))return;
    const t=clamp(Number(cue.progress)||0);
    const soft=!!cue.reducedMotion, army=cue.slot==='ult';
    const opacity=ease(step(t,0,.135))*(1-ease(step(t,.84,1)));
    if(opacity<=0)return;
    const foot=clamp(403+((Number(p.y)||403)-(Number(p.z)||0)-403)*.19,360,430);
    const centerX=clamp(Number(p.x)||480,35,925);
    const dir=p.face<0?-1:1;
    g.save();
    try{
      g.globalAlpha*=opacity;
      scene(g,army,t,foot,soft);
      const zoom=soft?1:army?mix(1.105,1,out(step(t,.12,.78))):mix(1.082,1.018,ease(step(t,.28,.87)));
      g.save();
      try{
        g.translate(W/2+(centerX-W/2)*.05,H*.67);
        g.scale(dir*zoom,zoom);
        g.translate(-W/2,-H*.67);
        if(!soft&&!army&&cue.shake!==false){
          const impact=step(t,.40,.43)*(1-step(t,.73,.87));
          g.translate(Math.sin(t*220)*2.25*impact,Math.sin(t*173)*1.7*impact);
        }
        if(army)formation(g,p,t,foot,soft);else artillery(g,p,t,foot,soft);
      }finally{g.restore();}
      vignette(g,t,army,soft);
    }finally{g.restore();}
  };
  draw.sound=(cue,p)=>{
    if(typeof AC==='undefined'||!AC||AC.state!=='running'||typeof tone!=='function'||typeof noise!=='function')return;
    const seconds=CINE_PROFILE.washington[cue?.slot]||0;
    const elapsed=clamp(cue?.progress??((cue?.elapsed||0)/(cue?.duration||1)))*seconds;
    function at(t,fn){const delay=t-elapsed;if(delay>=-.027)fn(Math.max(delay,0));}
    if(cue?.slot==='beam'){
      at(.06,d=>{tone('triangle',450,183,.13,.083,d,.25);noise(.075,.061,1830,3,'bandpass',d,.18);});
      at(.18,d=>tone('triangle',276,122,.18,.061,d,.33));
      const n=p?.chLv>=3?6:p?.chLv>=2?5:4;
      for(let i=0;i<n;i++)at((.40+i*.063)*seconds,d=>{
        tone('sine',133+i*9,39,.145,.145,d,.22);noise(.108,.084,317+i*71,1,'lowpass',d,.34);
      });
      at(.63,d=>noise(.20,.035,1000,1,'lowpass',d,.34,170));
    }else if(cue?.slot==='ult'){
      for(let i=0;i<3;i++)at(.18+i*.132,d=>tone('triangle',[196,261.63,392][i],[196,261.63,392][i],.30,.063,d,.42,.043));
      for(let i=0;i<6;i++)at((.29+i*.065)*seconds,d=>{
        tone('sine',96-(i%2)*12,43,.12,.094,d,.15);noise(.077,.05,583+i*54,1.1,'lowpass',d,.12);
      });
      at(.78*seconds,d=>{tone('triangle',880,332,.21,.071,d,.30);tone('sine',523,392,.40,.067,d,.35,.052);});
    }
  };
  CINE_ART.washington=draw;
})();
