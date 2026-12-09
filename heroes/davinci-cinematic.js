/* Vitruvian Man stays local; The Last Supper has an independent full PvP stage. */
(()=>{
  'use strict';
  if(typeof CINE_PROFILE==='undefined'||typeof CINE_ART==='undefined'||typeof DV_BATTLE==='undefined')return;
  CINE_PROFILE.davinci={beam:.86,ult:1.71};
  const W=960,H=540, bronze='#d6a976', linen='#f7dfaa', teal='#a9c9bb', ink='#281d27';
  const unit=(x,a=0,b=1)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
  const level=(x,a,b)=>{x=unit(x,a,b);return x*x*(3-2*x);};
  const ease=(x,a,b)=>1-(1-unit(x,a,b))**3;
  const lerp=(x,y,t)=>x+(y-x)*t;
  const paint=(g,...args)=>DV_BATTLE.fit(g,...args), line=(g,...args)=>DV_BATTLE.line(g,...args), fill=(g,...args)=>DV_BATTLE.fill(g,...args);
  function fLocal(p,cue,g){
    if(!p||!g)return;
    const t=unit(Number(cue.progress)||0), opening=level(t,0,.22), close=1-level(t,.77,1), a=opening*close;
    if(a<=0)return;
    const d=p.face<0?-1:1,x=p.x,y=p.y,z=p.z||0,soft=!!cue.reducedMotion;
    const unfold=level(t,.08,.51), inked=ease(t,.24,.74), turn=lerp(-.54,.62,inked);
    g.save();try{
      // Intentionally no full-screen fill, fade, camera transform, freeze tint or opponent staging.
      DV_BATTLE.guide(g,x,y,176,72,a*.74,0,bronze);
      DV_BATTLE.geometry(g,x,y,169,68,0,inked,a*.65);
      if(t>.48)DV_BATTLE.geometry(g,x,y,166,64,1,level(t,.48,.86),a*.63);
      paint(g,'compass',x+d*(22+unfold*15),y-z-81-unfold*19,88+8*unfold,99,a,turn*d,d);
      if(!soft)for(let k=0;k<4;k++){
        const q=inked*(.83+k*.06), u=-Math.PI/2+q*Math.PI*2, v=176*(.90-k*.07);
        const xx=x+Math.cos(u)*v, yy=y+Math.sin(u)*54;
        line(g,linen,a*1.8,[xx-3,yy],[xx,yy-4-k],[xx+2,yy-1]);
      }
    }finally{g.restore();}
  }
  function drape(g,t,alpha,side){
    if(alpha<=0)return;
    g.save();g.globalAlpha*=alpha;
    g.translate(side<0?0:W,0);g.scale(-side,1);
    const spread=lerp(493,126,t);
    const base=[[0,0],[spread,0],[spread*.91,84],[spread*.74,228],[spread*.88,391],[spread*.72,530],[0,H]];
    const cloth=g.createLinearGradient(0,0,spread,0);
    cloth.addColorStop(0,'#331d2c');cloth.addColorStop(.42,'#602d3c');cloth.addColorStop(.83,'#421f37');cloth.addColorStop(1,'#a36364');
    fill(g,cloth,...base);
    for(let i=0;i<10;i++){
      const u=i/10,x=spread*u;
      line(g,i%2?'rgba(204,128,111,.15)':'rgba(24,13,24,.19)',8,
        [x-4,0],[x*.91,92],[x*.74,241],[x*.87,367],[x*.69,529]);
    }
    line(g,bronze,2.2,[spread-3,0],[spread*.91,84],[spread*.74,228],[spread*.88,391],[spread*.72,530]);
    g.restore();
  }
  function house(g,t,soft){
    const shade=g.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#211f29');shade.addColorStop(.57,'#675b52');shade.addColorStop(1,'#302431');
    g.fillStyle=shade;g.fillRect(0,0,W,H);
    fill(g,'#44383d',[0,374],[W,374],[W,H],[0,H]);
    const lit=g.createRadialGradient(480,225,28,480,225,345);lit.addColorStop(0,'rgba(244,200,132,.40)');lit.addColorStop(1,'transparent');
    g.fillStyle=lit;g.fillRect(125,32,710,411);
    for(let i=0;i<9;i++){
      const x=124+92*i;line(g,'rgba(220,188,143,.25)',1.9,[x-15,44],[x,91],[x,338]);
    }
    for(let i=0;i<11;i++){
      const x=435+i*10,xx=i*121-124;
      line(g,'rgba(193,139,119,.19)',1.3,[x,375],[xx,H]);
    }
    if(!soft)for(let i=0;i<22;i++){
      const x=((i*147+t*(11+i%3*9))%W),y=103+((i*49)%256)-Math.sin(i+t*7)*5;
      line(g,'rgba(251,221,161,.27)',1.24,[x,y],[x+1.1,y-1.3]);
    }
    const lit2=g.createRadialGradient(480,371,15,480,371,238);lit2.addColorStop(0,'rgba(255,195,123,.12)');lit2.addColorStop(1,'transparent');
    g.fillStyle=lit2;g.fillRect(200,301,560,227);
  }
  const order=[6,5,7,4,8,3,9,2,10,1,11,0,12];
  function supper(p,cue,g,t){
    const soft=!!cue.reducedMotion, enter=ease(t,.02,.29), leave=1-level(t,.88,1), f=enter*leave;
    const side=p.face<0?-1:1, x=480+Math.max(-110,Math.min(110,(p.x-480)*.16));
    house(g,t,soft);
    paint(g,FXI['banquet-fx-wide'],x,243,697,202,f*.89);
    g.save();g.globalAlpha*=f;
    fill(g,'rgba(45,29,32,.86)',[146,307],[803,307],[815,331],[129,331]);
    fill(g,'rgba(184,137,95,.70)',[155,303],[803,303],[808,312],[149,315]);
    line(g,linen,1.8,[160,304],[802,304]);
    for(let j=0;j<7;j++){
      const tx=165+j*104;
      line(g,'rgba(164,118,86,.56)',2,[tx,331],[tx+3,379],[tx-4,390]);
    }
    for(let i=0;i<13;i++){
      const seat=order[i], q=level(t,.22+i*.031,.69+i*.009), gesture=level(t,.54+i*.017,.85+i*.008);
      const origin=x+(seat-6)*39, travel=(seat-6)*7*q;
      const px=origin+travel,py=lerp(301,398+(i%3)*25,q),d=seat<6?1:-1;
      const wobble=soft?0:Math.sin(q*12+i)*4*q*(1-q);
      g.save();g.globalAlpha*=.59+.39*q;
      g.beginPath();g.ellipse(px,py+2,13+6*q,5+5*q,0,0,Math.PI*2);g.fillStyle='rgba(20,14,24,.48)';g.fill();
      paint(g,'player-'+(i%3+1),px,py+wobble,55+17*q,67+33*q,.76+.22*q,d*(gesture*.12-.14*q),d,true);
      if(!soft&&gesture>0&&i%3===1){
        const hue=i%2?teal:linen;
        line(g,hue,1.25*q,[px,py-21],[px+d*(9+gesture*14),py-45],[px+d*(20+gesture*14),py-56]);
      }
      g.restore();
    }
    DV_BATTLE.old(g,p,t<.29?0:t<.66?1:2,x-269*side,484,169+32*level(t,.15,.82),.97,side);
    g.restore();
    const folded=enter*(1-.36*level(t,.81,1));
    drape(g,folded,1,-1);drape(g,folded,1,1);
    const grade=g.createRadialGradient(476,278,264,476,278,546);
    grade.addColorStop(0,'transparent');grade.addColorStop(1,'rgba(17,13,28,.68)');g.fillStyle=grade;g.fillRect(0,0,W,H);
  }
  const full=(p,c,g)=>{
    if(c.slot==='beam'){
      if(typeof CINE_F_LOCAL==='undefined')fLocal(p,c,g); // isolated pre-local-core test, same world-only art
      return;
    }
    if(c.slot!=='ult')return;
    const t=unit(Number(c.progress)||0),alpha=level(t,0,.12)*(1-level(t,.88,1));
    if(alpha<=0)return;
    g.save();try{g.globalAlpha*=alpha;supper(p,c,g,t);}finally{g.restore();}
  };
  const sound=c=>{
    if(typeof AC==='undefined'||!AC||AC.state!=='running')return;
    const length=CINE_PROFILE.davinci[c.slot]||0,elapsed=unit(c.progress||0)*length;
    const play=(t,f)=>{const d=t*length-elapsed;if(d>=-.025)f(Math.max(0,d));};
    if(c.slot==='beam'){
      play(.08,d=>tone('triangle',734,374,.13,.079,d,.21));
      play(.28,d=>noise(.16,.075,2190,2.1,'bandpass',d,.19,780));
      play(.54,d=>tone('sine',967,382,.16,.057,d,.24));
      play(.71,d=>noise(.10,.062,1440,1.8,'bandpass',d,.13,700));
    }else if(c.slot==='ult'){
      for(let i=0;i<4;i++)play(.12+i*.14,d=>tone('triangle',[196,261.63,329.63,392][i],[196,261.63,329.63,392][i],.44,.077,d,.45,.065));
      for(let i=0;i<6;i++)play(.32+i*.071,d=>{tone('sine',143-i*8,55,.105,.085,d,.27);noise(.095,.060,436+i*115,1.14,'lowpass',d,.18);});
      play(.76,d=>tone('sine',587,392,.24,.062,d,.40,.057));
    }
  };
  fLocal.sound=sound;
  full.sound=sound;
  if(typeof CINE_F_LOCAL!=='undefined')CINE_F_LOCAL.davinci=fLocal;
  CINE_ART.davinci=full;
})();
