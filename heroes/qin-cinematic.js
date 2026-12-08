'use strict';

// Qin's vignettes are paint and sound only. The clock module owns when a cue
// runs, and imperial.js alone owns skill state, shield, hitbox and battlefield.
(()=>{
  if(typeof CINE_ART==='undefined'||typeof CINE_PROFILE==='undefined')return;
  const W=960,H=540,clamp=t=>Math.max(0,Math.min(1,t));
  const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
  const phase=(t,start,end)=>ease((t-start)/(end-start));
  const mix=(a,b,t)=>a+(b-a)*t;
  const fade=t=>phase(t,0,.10)*(1-phase(t,.88,1));
  const bevel=(g,color,xy,edge='',width=1)=>{
    g.beginPath();g.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
    g.closePath();if(color){g.fillStyle=color;g.fill();}
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke();}
  };
  function line(g,color,width,xy){
    g.beginPath();g.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
    g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  function sky(g,a,b,c){
    const fill=g.createLinearGradient(0,0,0,H);
    fill.addColorStop(0,a);fill.addColorStop(.54,b);fill.addColorStop(1,c);
    g.fillStyle=fill;g.fillRect(0,0,W,H);
  }
  // All painted pieces come from the same art already loaded by Qin's kit.
  function art(g,key,count,n,x,y,size,face=1,tilt=0,opacity=1){
    const im=FXI[key];if(!im?.complete||im.naturalWidth<1||opacity<=0)return;
    const sw=im.naturalWidth/count,sh=im.naturalHeight,scale=size/Math.max(sw,sh);
    const w=sw*scale,h=sh*scale;
    g.save();g.globalAlpha*=opacity;g.translate(x,y);g.rotate(tilt);g.scale(face,1);
    g.drawImage(im,n*sw,0,sw,sh,-w/2,-h,w,h);g.restore();
  }
  function haze(g,x,y,r,inner){
    const gl=g.createRadialGradient(x,y,2,x,y,r);
    gl.addColorStop(0,inner);gl.addColorStop(1,'transparent');
    g.fillStyle=gl;g.fillRect(x-r,y-r,2*r,2*r);
  }
  function vignette(g,light){
    const gl=g.createRadialGradient(500,275,200,480,265,575);
    gl.addColorStop(0,'transparent');gl.addColorStop(1,light);
    g.fillStyle=gl;g.fillRect(0,0,W,H);
  }
  function dust(g,t,x,y,n,tint,spread,drift){
    g.fillStyle=tint;
    for(let i=0;i<n;i++){
      const px=(i*61%127-63)*spread;
      const py=(i*23%41-20)*spread;
      g.fillRect(x+px*(1+t*.22)+t*drift,y+py-t*(17+i%6),i%6===0?3:2,1);
    }
  }
  function beam(g,t,face){
    // Low side-tracking view: the tower holds still behind the faster
    // foreground terrace. Planting the standard is the principal screen action.
    sky(g,'#291927','#964e3f','#3a2028');
    const track=face*mix(-51,56,phase(t,.06,.84));
    const sunX=712+track*.20;
    haze(g,sunX,169,245,'#ffb35f65');
    g.fillStyle='#edb171';g.beginPath();g.arc(sunX,163,57,0,Math.PI*2);g.fill();
    g.save();g.translate(track*.25,0);
    bevel(g,'#6e4652',[-90,323,25,255,122,266,215,193,290,259,343,233,434,303,516,251,572,268,644,233,708,270,792,225,839,247,940,208,1050,266,1050,403,-90,403]);
    bevel(g,'#412d40',[-90,380,18,310,89,331,164,283,215,316,325,307,412,274,492,342,572,306,658,341,724,272,802,303,885,282,1050,329,1050,432,-90,432]);
    g.restore();
    g.save();g.translate(track*.58,0);
    // Qinding roofs, silhouette watchtowers and clay masonry.
    bevel(g,'#39242e',[-90,346,108,322,270,351,401,316,611,330,815,288,1050,312,1050,443,-90,474]);
    bevel(g,'#914d40',[-90,352,108,330,270,357,401,322,611,337,815,294,1050,319,1050,366,815,341,611,384,401,368,270,408,108,379,-90,400]);
    for(let x=-50;x<1070;x+=45){
      const y=x<270?338+(x>108?(x-108)*.159:(108-x)*.12):x<615?355-(x<401?(x-270)*.24:36-(x-401)*.07):333-(x<815?(x-615)*.2:40-(x-815)*.11);
      g.fillStyle='#ab6450';g.fillRect(x,y-14,25,18);
      g.fillStyle='#e78d57';g.fillRect(x,y-14,25,2);
      line(g,'#302332',1.1,[x+14,y+4,x+14,y+13,x+38,y+13]);
    }
    for(const [x,y,s] of [[171,338,1],[790,306,.79]]){
      g.save();g.translate(x,y);g.scale(s,s);
      bevel(g,'#603530',[-45,7,-34,-64,33,-64,47,7],'#ad6650',2);
      bevel(g,'#261f2c',[-68,-62,-49,-72,-39,-84,-22,-87,-12,-96,19,-96,31,-85,50,-81,69,-65,53,-60,-54,-58],'#af6e54',2);
      bevel(g,'#c58558',[-47,-66,-36,-81,-25,-82,42,-76,52,-63,17,-70,-14,-69]);
      g.fillStyle='#d78455';g.fillRect(-10,-56,20,21);g.fillStyle='#392731';g.fillRect(-7,-55,14,16);
      g.restore();
    }
    g.restore();
    bevel(g,'#442831',[-55,472,645,346,1015,417,1015,575,-55,575],'#b3684c',2);
    bevel(g,'#784238',[-55,462,645,348,1015,393,1015,496,-55,531]);
    for(let i=0;i<8;i++){
      const y=411+i*i*2.6;
      line(g,'#c06c4f',1.3,[-55,y+63+track*.3,650,y-47,1005,y]);
      line(g,'#462732',2,[-55,y+65+track*.3,650,y-45,1005,y+2]);
    }
    for(let i=0;i<10;i++){
      const x=i*145-140+track;line(g,'#4a2c33',1.5,[x,566,590+(x-590)*.18,358]);
    }

    // Rear to front. The flagpoles hit the ground in a downstage cascade.
    for(let i=2;i>=0;i--){
      const x=face>0?542+i*143:418-i*143, y=456-i*27;
      const drop=.29+i*.083, f=phase(t,drop,drop+.16);
      if(t<=drop)continue;
      const xx=x+track*.36, yy=y-(1-f)*306, a=phase(t,drop,drop+.08);
      if(f>.80){
        const puff=phase(t,drop+.12,drop+.30)*(1-phase(t,drop+.25,drop+.43));
        g.save();g.globalAlpha*=puff*.72;dust(g,f,xx,y,18,'#f2bc74',1.16,28*face);g.restore();
      }
      art(g,'qin-banner',1,0,xx,yy,204-i*25,face,face*(.17*(1-f)+.017*Math.sin(t*13+i)),a);
    }
    const lead=phase(t,.04,.44), dip=phase(t,.39,.48)*(1-phase(t,.49,.66));
    const foot=486-10*lead+dip*7, travel=55*lead+dip*12;
    const ax=face>0?245+travel:715-travel;
    haze(g,ax,foot-105,192,'#ffd08a35');
    art(g,'qin-acts-b',4,t<.44?0:1,ax+track*.21,foot,288+lead*39+dip*13,face,face*(.04*(1-lead)+dip*.026));
    dust(g,t,490,370,70,'#f0a46d70',3.0,66*face);
    vignette(g,'#180c1ebb');
  }
  function urn(g,x,y,s,near){
    g.save();g.translate(x,y);g.scale(s,s);
    bevel(g,near?'#193c41':'#2b5551',[-31,0,-23,-15,-20,-41,-37,-57,-41,-75,-25,-74,-16,-62,16,-62,25,-74,41,-75,37,-57,20,-41,23,-15,31,0],'#a39154',2);
    line(g,'#7f8f66',1.6,[-24,-43,-13,-49,14,-49,24,-43,18,-29,-17,-29,-24,-43]);
    for(let i=-12;i<=12;i+=8)line(g,'#a3a068',1,[i,-47,i-2,-38,i+2,-36,i+2,-30]);
    g.restore();
  }
  function court(g,t,face){
    // Centered forward dolly into a high enclosed jade court. The lamps and
    // nearer door jambs move faster than its roof, with three blocking tableaux.
    sky(g,'#0b1829','#2f5b59','#23363f');
    haze(g,488,182,326,'#9fd8a278');
    const push=phase(t,.04,.67);
    const s=mix(.94,1.19,push);
    g.save();g.translate(480-25*face*push,257);g.scale(s,s);g.translate(-480,-257);
    bevel(g,'#27504c',[-75,352,86,269,158,284,244,230,309,243,368,181,439,245,532,200,610,250,679,190,766,261,847,236,1048,285,1048,411,-75,411]);
    g.fillStyle='#c7cf8d';g.beginPath();g.arc(480,155,53,0,Math.PI*2);g.fill();
    for(let i=2;i>=0;i--){
      const y=189+i*42,k=1+i*.25;
      bevel(g,'#173439',[480-159*k,y+13,480-118*k,y-2,480-64*k,y-19,438,y-25,452,y-36,508,y-36,522,y-25,480+64*k,y-19,480+118*k,y-2,480+159*k,y+13,480+135*k,y+19,480-135*k,y+19],'#b39959',2);
      line(g,'#547465',1.3,[480-125*k,y+7,480-55*k,y-14,480+55*k,y-14,480+125*k,y+7]);
      if(i===2){
        g.fillStyle='#1c413f';g.fillRect(293,y+20,374,102);
        g.fillStyle='#0e2430';g.fillRect(427,y+26,106,97);
        for(let x=300;x<665;x+=57){
          g.fillStyle='#3c5e51';g.fillRect(x,y+21,12,101);
          g.fillStyle='#a18857';g.fillRect(x,y+23,3,99);
        }
      }
    }
    bevel(g,'#254a4b',[-100,560,380,340,580,340,1060,560,1060,650,-100,650],'#6b8b73',2);
    for(let i=0;i<11;i++){
      const z=i/10,y=346+z*z*212,w=101+z*z*442;
      line(g,'#658272',1.5,[480-w,y,480+w,y]);
      if(i>2)line(g,'#0c2a34',3,[480-w-4,y+4,480+w+4,y+4]);
    }
    for(let j=-3;j<=3;j++)
      line(g,'#5b776f',1,[480+j*29,343,480+j*142,556]);
    urn(g,252,406,.94,false);urn(g,691,411,.94,false);
    urn(g,103,468,1.29,true);urn(g,815,463,1.29,true);
    g.restore();
    const gate=phase(t,.075,.42)*158;
    for(const dir of [-1,1]){
      // Foreground entrance doors part with the camera; their silhouettes
      // frame the scene, not the actual in-world combat hitbox.
      g.save();g.translate(dir<0?-gate:W+gate,0);g.scale(dir<0?1:-1,1);
      bevel(g,'#112c38',[-10,0,154,0,181,39,174,492,193,540,-10,540],'#9e8b5c',2);
      bevel(g,'#1d4147',[13,16,140,16,156,41,153,485,170,517,13,517],'#456d69',2);
      for(let i=0;i<6;i++){
        const y=46+i*85;line(g,'#365e5f',1,[20,y,149,y+9]);
      }
      g.strokeStyle='#b3a96a';g.lineWidth=4;g.beginPath();g.arc(121,285,13,0,Math.PI*2);g.stroke();
      g.restore();
    }
    const lead=phase(t,.14,.66);
    const ax=480-face*(74+153*lead), y=480+18*lead;
    haze(g,ax,y-129,219,'#a0f4ac43');
    for(let i=2;i>=0;i--){
      const offset=[.14,.34,.56][i], f=phase(t,offset,offset+.13);
      if(!f)continue;
      const pop=phase(t,offset+.07,offset+.14)*(1-phase(t,offset+.17,offset+.32));
      const strike=phase(t,offset+.095,offset+.18), trail=strike*(1-phase(t,offset+.17,offset+.30));
      const xx=480+face*(45+i*126+(i===1?92*(strike-.5):0)), yy=479-i*36;
      const opacity=f*(1-phase(t,offset+.23,Math.min(1,offset+.45))*.68);
      const height=[(1-f)*83,-42*(1-strike),-145*(1-strike)][i];
      const tilt=face*([0,-.58,-.62][i]+[.1,1.02,.78][i]*strike);
      if(trail>.015){
        const width=[128,231,194][i]*trail;
        g.save();g.translate(xx,yy);g.scale(face,1);g.globalAlpha*=trail;
        if(i===1){
          // A cutting brushstroke follows the blade, not a circular blast.
          g.beginPath();g.moveTo(-width*.78,7);g.quadraticCurveTo(-width*.17,-30,width*.43,-66);
          g.quadraticCurveTo(width*.24,-32,-width*.78,7);g.fillStyle='#e7aa63';g.fill();
          line(g,'#ffe0a5',2,[-width*.49,2,0,-22,width*.31,-47]);
        }else for(const d of [-1,1]){
          // Shield makes two short wedges. The hammer splinters stone wider.
          const h=i===0?12:24;
          bevel(g,i===0?'#bdd794':'#e0ae69',[0,1,d*width*.46,-h,d*width*.30,-h*.23,d*width*.58,5]);
          if(i===2)line(g,'#60564a',2,[0,2,d*width*.17,8,d*width*.37,7,d*width*.46,16]);
        }
        g.restore();
      }
      haze(g,xx,yy-66,107, i===1?'#df97584e':'#b6de9b4c');
      g.save();g.globalAlpha*=pop*.79;dust(g,pop,xx,yy-6,27,i===1?'#ffd886':'#92cfc1',1.13,14*face);g.restore();
      art(g,'qin-court',3,i,xx,yy+height,[173,182,198][i],face,tilt,opacity);
    }
    art(g,'qin-acts-b',4,t<.39?2:3,ax,y,283+60*lead,face,-face*.016*(1-lead));
    dust(g,t,497,403,83,'#cde6b07a',3.4,28*face);
    vignette(g,'#071822cc');
  }
  const movie=(p,cue,g)=>{
    const t=clamp(cue.progress),opacity=fade(t);
    if(opacity<=0)return;
    const face=p.face<0?-1:1;
    g.save();
    try {
      // Hold only the filmed backdrop while frozen. The last split shutter
      // reveals the arena and HUD; their telegraphs are never painted over
      // during the live simulation that follows.
      if(t>.87){
        const open=phase(t,.87,1)*W*.58;
        g.beginPath();g.rect(0,0,Math.max(0,W-open*2)/2,H);
        g.rect(Math.min(W,W/2+open),0,Math.max(0,W-open*2)/2,H);g.clip();
      }
      g.globalAlpha*=opacity;
      (cue.slot==='ult'?court:beam)(g,t,face);
    } finally{g.restore();}
  };
  movie.sound=cue=>{
    if(cue.slot==='beam'){
      // Horn, banner cloth, then three short wood-on-earth accents.
      tone('triangle',218,117,.27,.20,0,.20,.023);
      noise(.26,.17,790,1.3,'bandpass',.075,.07,1510);
      for(const [delay,pitch] of [[.29,143],[.375,119],[.46,94]]){
        noise(.10,.20,390,1.2,'bandpass',delay,.03,285);
        tone('sine',pitch,pitch*.51,.12,.24,delay,.035,.008);
      }
    } else {
      // Bronze-bell opening, shield drum, blade whisk, stone hammer.
      arp([392,523,659],.08,.30,.14,'triangle',.01,.21);
      tone('sine',156,71,.21,.28,.24,.12,.015);
      noise(.16,.26,2470,1.4,'bandpass',.53,.06,3710);
      tone('triangle',615,330,.20,.16,.60,.08,.012);
      tone('sine',98,35,.29,.39,.87,.12,.008);
      noise(.25,.35,361,.90,'lowpass',.89,.095,265);
    }
  };
  CINE_PROFILE.qin={beam:.84,ult:1.55};
  CINE_ART.qin=movie;
})();