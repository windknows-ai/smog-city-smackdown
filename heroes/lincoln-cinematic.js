/* Lincoln F/U cutaways, independent of combat and the shared PvP clock. */
(()=>{
  'use strict';
  if(typeof CINE_ART==='undefined'||typeof CINE_PROFILE==='undefined'||typeof LINCOLN_BATTLE==='undefined')return;
  CINE_PROFILE.lincoln={beam:.88,ult:1.65};
  const W=960,H=540,col={char:'#211b23',brass:'#d5a679',paper:'#f8dab0',steel:'#edf1f0',red:'#9b4e4f'};
  const clamp=t=>Math.max(0,Math.min(1,t)), lerp=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
  const at=(t,a,b)=>smooth((t-a)/(b-a));
  const noiseSeed=n=>{const k=Math.sin(n*17.231+89.13)*43718.47;return k-Math.floor(k);};
  const fit=(g,k,x,y,w,h,a=1,turn=0,d=1,feet=false)=>LINCOLN_BATTLE.fit(g,k,x,y,w,h,a,turn,d,feet);
  function poly(g,pts,color){
    g.fillStyle=color;g.beginPath();g.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)g.lineTo(...pts[j]);g.closePath();g.fill();
  }
  function line(g,pts,color,w){
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)g.lineTo(...pts[j]);g.stroke();
  }
  function grade(g,stops){
    const shade=g.createLinearGradient(0,0,0,H);stops.forEach((s,i)=>shade.addColorStop(i/(stops.length-1),s));
    g.fillStyle=shade;g.fillRect(0,0,W,H);
  }
  function spot(g,x,y,r,color){
    const shade=g.createRadialGradient(x,y,0,x,y,r);
    shade.addColorStop(0,color);shade.addColorStop(1,'transparent');
    g.fillStyle=shade;g.fillRect(x-r,y-r,2*r,2*r);
  }
  function oldPose(g,p,phase,x,y,h,alpha=1){
    const a=SPRK.lincoln?.[phase], im=a?.naturalWidth?a:SPR.lincoln;
    if(!im?.naturalWidth)return;
    const w=im.naturalWidth*h/im.naturalHeight;
    g.save();g.globalAlpha*=alpha;g.drawImage(im,x-w*.44,y-h,w,h);g.restore();
  }
  function workshop(g,t,soft){
    grade(g,['#1c1520','#32272e','#825c48','#35242b']);
    spot(g,544,251,(soft?244:250+Math.sin(t*11)*12),'rgba(218,146,85,.30)');
    for(let i=0;i<11;i++){
      const x=i*102-35,y=20+noiseSeed(i)*40;
      poly(g,[[x,y],[x+26,y+5],[x+37,340],[x-3,348]],'rgba(45,27,31,.28)');
      line(g,[[x+25,y+12],[x+30,320]],'rgba(235,173,91,.14)',2);
    }
    for(let i=0;i<9;i++){
      const x=i*151-100;
      line(g,[[W*.48+(i-4)*37,348],[x+35,540]],'rgba(31,19,25,.49)',2);
    }
    poly(g,[[0,348],[W,348],[W,382],[0,401]],'rgba(44,27,28,.57)');
    for(let i=0;i<20;i++){
      const x=noiseSeed(i+27)*W,y=370+noiseSeed(i+91)*170,w=12+noiseSeed(i+121)*58;
      line(g,[[x,y],[x+w,y-2],[x+w+16,y+1]],'rgba(208,148,103,.13)',.8);
    }
  }
  function sawBench(g){
    poly(g,[[355,423],[842,413],[867,442],[342,453]],'#35262b');
    poly(g,[[341,423],[842,413],[842,424],[339,433]],'#977153');
    poly(g,[[369,451],[422,452],[405,526],[374,526]],'#4c3131');
    poly(g,[[772,442],[811,441],[825,524],[792,524]],'#4c3131');
    line(g,[[357,429],[831,420]],'rgba(218,156,97,.48)',2);
  }
  function splitRail(g,p,t,soft){
    workshop(g,t,soft);
    const hit=.62, approach=at(t,.40,hit), release=at(t,hit,.88);
    const separate=soft?22:48, shift=(Math.max(150,Math.min(810,p.x))-480)*.11;
    const bladeX=570+shift, bladeY=397;
    g.save();g.translate(480,365);
    g.scale(p.face<0?-1:1,1);
    g.translate(-480,-365);
    try{
      const zoom=soft?1:lerp(1,1.19,at(t,.23,.55))-.17*at(t,.77,.97);
      g.translate(527,350);g.scale(zoom,zoom);g.translate(-527,-350);
      if(!soft&&p._cineShake&&t>hit&&t<.76)g.translate(Math.sin((t-hit)*170)*2.5*(1-release),0);
      sawBench(g);
      if(t<hit)fit(g,'rail',586+shift,395,425,132,.99,0);
      else{
        const railCenter=586+shift;
        for(const side of [-1,1]){
          g.save();
          g.beginPath();
          const halfX=railCenter+side*(15+release*separate),left=side>0?halfX:railCenter-265;
          g.rect(left,325,side>0?259:halfX-left,153);g.clip();
          fit(g,'rail',railCenter+side*(14+release*separate),395+side*release*8,425,133,1,side*release*.11);
          g.restore();
        }
      }
      // Establish the fighter, switch to a single macro axe for impact, then return.
      const fullBody=1-at(t,.33,.44), back=at(t,.81,.93);
      if(fullBody>0)oldPose(g,p,t<.16?0:1,233+shift,444,195,fullBody);
      if(back>0&&!fit(g,'chop',254+shift,444,218,186,back,0,1,true))oldPose(g,p,2,239+shift,444,192,back);
      if(t>.38&&t<.89){
        const x=lerp(bladeX-104,bladeX,approach)+release*14, y=lerp(196,bladeY-30,approach)-release*16;
        const turn=lerp(-1.03,.70,approach)+release*.15;
        fit(g,'axe',x,y,234,147,at(t,.38,.46)*(1-at(t,.80,.89)),turn);
        if(t>.38&&t<hit&&!soft){
          const trail=[ [x-67,y-47],[x-26,y-19],[x+38,y+44] ];
          line(g,trail,'rgba(218,224,225,.33)',4.8);
        }
      }
      if(t>hit){
        const hot=1-at(t,hit,.74);
        if(hot>0){spot(g,bladeX,bladeY,soft?55:96,'rgba(222,156,91,'+hot*.58+')');line(g,[[bladeX-18,379],[bladeX,bladeY],[bladeX+16,414]],col.paper,hot*3.3);}
        for(let i=0;i<(soft?5:13);i++){
          const d=i%2?1:-1,l=5+noiseSeed(i+90)*39,x=bladeX+d*release*(38+l*2);
          const y=bladeY-(.65+noiseSeed(i+32))*60*Math.sin(release*2.2)+release*21;
          const a=(1-at(t,.78,1))*.90,k=4+noiseSeed(i+55)*9;
          g.save();g.globalAlpha*=a;
          poly(g,[[x-k,y-2],[x+k*.6,y-k*.6],[x+k,y+k*.32],[x-4,y+5]],i%3===0?col.paper:col.brass);g.restore();
        }
      }
    }finally{g.restore();}
  }
  function rotunda(g,t,soft){
    grade(g,['#171922','#36282f','#77505a','#423242']);
    spot(g,485,219,256,'rgba(217,150,114,.23)');
    for(let i=0;i<5;i++){
      const x=155+i*164,w=i===2?105:77;
      g.beginPath();g.moveTo(x-w,341);g.lineTo(x-w,205);g.bezierCurveTo(x-w,150,x+w,150,x+w,205);g.lineTo(x+w,341);g.closePath();
      g.fillStyle='rgba(47,32,45,.62)';g.fill();
      g.lineWidth=i===2?7:4;g.strokeStyle='rgba(206,168,141,.19)';g.stroke();
      line(g,[[x-w-11,340],[x-w-11,183]],'rgba(231,170,127,.15)',2);
    }
    poly(g,[[0,372],[W,371],[W,540],[0,540]],'#372832');
    for(let i=0;i<9;i++)line(g,[[477+(i-4)*40,373],[i*137-64,540]],'rgba(191,135,114,.17)',1.5);
    if(!soft)for(let j=0;j<12;j++){
      const x=(noiseSeed(j+50)*W+23*t*(j%4+1))%W,y=105+noiseSeed(j+79)*302-Math.sin(t*3+j)*15;
      line(g,[[x,y],[x+3,y+1]],'rgba(234,217,170,.24)',1.4);
    }
  }
  function cloth(g,x,y,w,h,side,t){
    g.save();g.translate(x,y);g.scale(side,1);
    try{
      const fold=(i,j)=>Math.sin(i*.67-t*14)*j*3;
      const pts=[[0,-h*.12],[w*.92,0],[w, h*.23],[w*.88,h*.52],[w,h*.79],[w*.51,h*.95],[0,h]];
      poly(g,pts,'rgba(89,34,40,.83)');fit(g,'pennant',w*.5,h*.47,w,h,1,.011*side,-1);
      for(let i=0;i<8;i++){
        const xx=w*i/8;
        line(g,[[xx,fold(i,1)],[xx+w*.02,fold(i,3)+h*.49],[xx-w*.01,h*.89+fold(i,1)]],i%2?'rgba(242,145,127,.15)':'rgba(54,25,31,.40)',6+4*i/8);
      }
      line(g,[[2,-7],[w*.94,2]],col.brass,2.8);
      line(g,[[3,h-1],[w*.53,h*.94]],'rgba(246,195,141,.76)',2);
    }finally{g.restore();}
  }
  function union(g,p,t,soft){
    rotunda(g,t,soft);
    const close=at(t,.20,.68), rise=at(t,.16,.57), unwind=at(t,.12,.48), s=soft?0:Math.sin(t*11)*2;
    const gap=lerp(234,2,close), by=lerp(292,147,rise), h=lerp(59,149,unwind), cx=480;
    const spread=175+35*at(t,.48,.85), fade=1-at(t,.86,1);
    g.save();g.globalAlpha*=.85+.15*rise;
    for(const side of [-1,1]){
      const x=cx+side*gap;
      line(g,[[x+side*spread,433],[x+side*spread,by-20]],col.brass,3.6);
      cloth(g,x,by+s,spread,h,side,t);
    }
    const join=at(t,.55,.89);
    if(join>0){
      g.save();g.globalAlpha*=fade*.94;
      for(let i=0;i<13;i++){
        const k=i/12;if(k>join)break;
        const y=by+5+k*(h-21), dx=gap+7;
        line(g,[[cx-dx,y-4],[cx+dx,y+3]],col.paper,2.6);
        if(i%3===0){
          line(g,[[cx+dx,y-4],[cx-dx,y+3]],col.steel,2.25);
          spot(g,cx,y,18,'rgba(248,214,170,.23)');
        }
      }
      const crest=at(t,.72,.89);
      fit(g,'pennant',cx,by+h*.55,68,51,crest*.98,0);
      g.restore();
    }
    g.restore();
    const dx=1-2*(p.face<0?1:0), x=cx-dx*lerp(116,134,rise);
    g.save();g.translate(x,444);g.scale(dx,1);
    oldPose(g,p,t>.54?1:0,0,0,lerp(188,231,rise));
    if(t<.5)fit(g,'scroll',54,-127,78,42,.55*at(t,.13,.3),.15);
    g.restore();
    poly(g,[[0,483],[124,482],[110,540],[0,540]],'rgba(41,25,33,.53)');
    poly(g,[[960,476],[853,476],[872,540],[960,540]],'rgba(41,25,33,.53)');
  }
  const draw=(p,cue,g)=>{
    if(!p||!g||(cue.slot!=='beam'&&cue.slot!=='ult'))return;
    const t=clamp(Number(cue.progress)||0),soft=!!cue.reducedMotion;
    const fade=at(t,0,.12)*(1-at(t,.85,1));
    if(fade<=0)return;
    g.save();
    try{
      g.globalAlpha*=fade;
      if(cue.slot==='beam')splitRail(g,{x:p.x,face:p.face,_cineShake:cue.shake},t,soft);
      else union(g,p,t,soft);
      const vig=g.createRadialGradient(484,279,212,484,279,552);
      vig.addColorStop(0,'transparent');vig.addColorStop(1,'rgba(13,13,23,.81)');
      g.fillStyle=vig;g.fillRect(0,0,W,H);
    }finally{g.restore();}
  };
  draw.sound=cue=>{
    if(typeof AC==='undefined'||!AC||AC.state!=='running')return;
    const length=CINE_PROFILE.lincoln[cue.slot]||0, elapsed=clamp(cue.progress||0)*length;
    const play=(t,fn)=>{const d=t*length-elapsed;if(d>=-.025)fn(Math.max(0,d));};
    if(cue.slot==='beam'){
      play(.11,d=>noise(.17,.082,1008,2,'bandpass',d,.1,1550));
      play(.38,d=>{tone('triangle',430,92,.18,.098,d,.24);noise(.12,.08,1719,3,'bandpass',d,.11,688);});
      play(.62,d=>{tone('sine',118,30,.28,.18,d,.34);noise(.25,.12,600,1,'lowpass',d,.19,230);});
      play(.74,d=>tone('triangle',340,139,.112,.058,d,.16));
    }else if(cue.slot==='ult'){
      play(.08,d=>tone('triangle',194,194,.64,.07,d,.47,.11));
      play(.24,d=>tone('sine',293,293,.57,.104,d,.52,.11));
      play(.55,d=>tone('triangle',392,392,.49,.081,d,.46,.082));
      for(let k=0;k<5;k++)play(.57+k*.054,d=>noise(.08,.052,1950+k*150,1.1,'bandpass',d,.27,1100));
      play(.76,d=>tone('sine',587,587,.37,.073,d,.4,.088));
    }
  };
  CINE_ART.lincoln=draw;
})();
