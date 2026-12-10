/* Greta's field ecology: planted resolve, real lane tells, filtered street. */
const GRETA_VIS=(()=>{
  const images=Object.fromEntries(['ready','march','call','brace','flag','valve','volunteers','street','screen','air','station'].map(k=>{
    const im=new Image();im.decoding='async';im.src='fx/greta-'+k+'.webp';return [k,im];
  }));
  const Q_Y=40,E_X=280,E_Y=90,R_X=110,R_Y=60,F_X=70;
  const profile={beam:.76,ult:1.61};
  const sat=v=>Math.max(0,Math.min(1,v));
  const ease=v=>{const t=sat(v);return t*t*(3-2*t);};
  const vital=e=>(e.hp||0)+(e.barrier||0)+(e.shield||0)+(e.tileHp||0)+(e.ward||0);
  const fx=(p,r,x,y,life,extra={})=>hkFx({kind:'gr-gesture',by:p,x,y,r,life,a:p.face,z:p.z,pvpRound:G.pvp?.round,...extra});
  function image(g,name,x,y,w,h,alpha=1,face=1,rot=0,cover=false){
    const i=images[name];
    if(!i?.complete||!i.naturalWidth||alpha<=0)return false;
    const k=cover?Math.max(w/i.naturalWidth,h/i.naturalHeight):Math.min(w/i.naturalWidth,h/i.naturalHeight),ww=i.naturalWidth*k,hh=i.naturalHeight*k;
    g.save();g.globalAlpha*=alpha;g.translate(x,y);g.scale(face,1);if(rot)g.rotate(rot);
    g.drawImage(i,-ww/2,-hh/2,ww,hh);g.restore();return true;
  }
  function figure(g,k,x,y,h,d=1,shear=0){
    const i=images[k];if(!i?.complete||!i.naturalWidth)return false;
    const w=i.naturalWidth*h/i.naturalHeight,ax={ready:.50,march:.42,call:.43,brace:.49,flag:.44,valve:.46}[k];
    g.save();g.translate(x,y);g.scale(d,1);if(shear)g.transform(1,0,shear,1,0,0);
    g.drawImage(i,-w*ax,-h,w,h);g.restore();return true;
  }
  function poseKey(p){
    if(p.state==='ult')return p.t<13?'ready':p.t<67?'valve':'ready';
    if(p.state!=='cast')return null;
    switch(p.cast){
      case 'grmarch':return 'march';
      case 'grhowdare':return p.t<4?'ready':p.t<21?'call':'ready';
      case 'grhold':return p.t<3||G.pvp?'ready':'brace';
      case 'grstrike':return p.t<3?'ready':p.t<22?'flag':'ready';
    }
    return null;
  }
  function pose(g,p){
    const k=poseKey(p);if(!k)return false;
    const moved=k==='march',wobble=moved?Math.sin(p.t*.64)*1.85:Math.sin(p.t*.18)*.65;
    return figure(g,k,0,1+wobble,SPR_H*(k==='brace'?.87:moved?.97:1),1,moved?(Math.cos(p.t*.61)*.036+.07):0);
  }
  function resolve(g,p){
    const n=p.sigS||0;if(n<1||p.state==='down')return;
    const x=p.x-p.face*30,y=p.y-p.z-72;
    const low=n<5;
    // Stitched seam: discrete stitches read alongside the ordinary persistent HUD.
    g.save();g.translate(x,y);g.scale(p.face,1);g.rotate(-.21);
    g.fillStyle='#202832';g.fillRect(-5,-2,41,6);
    for(let i=0;i<n;i++){g.fillStyle=i===4?'#fff2b1':low?'#e2b56c':'#ffce78';g.fillRect(i*7,0,5,2);}
    g.restore();
  }
  function bounds(g,left,top,right,bottom,texture,alpha,d=1){
    if(alpha<=0||right-left<1||bottom-top<1)return;
    const w=right-left,h=bottom-top,x=(left+right)/2,y=(top+bottom)/2;
    g.save();g.beginPath();g.rect(left,top,w,h);g.clip();
    // Feather supplementary ground color so the dotted perimeter remains the
    // sole hard edge. The painted character/field art does not define the hitbox.
    const fog=g.createLinearGradient(left,y,right,y),warm=texture==='street';
    const middle=warm?'rgba(196,145,69,.24)':'rgba(108,194,167,.15)';
    fog.addColorStop(0,'transparent');fog.addColorStop(.105,middle);
    fog.addColorStop(.895,middle);fog.addColorStop(1,'transparent');
    g.fillStyle=fog;g.globalAlpha*=alpha;g.fillRect(left,top,w,h);
    for(let i=0;i<3;i++){
      image(g,texture,x+d*(i-1)*w*.035,top+(i+.5)*h/3,w*.86,h/3*.92,i===1?.42:.30,d);
    }
    g.restore();
  }
  function guide(g,left,right,top,bottom,color,alpha){
    left=clamp(left,0,W);right=clamp(right,0,W);
    top=clamp(top,GT,GB);bottom=clamp(bottom,GT,GB);
    if(right-left<=.5||bottom-top<=.5||alpha<=0)return;
    g.save();g.globalAlpha*=Math.min(1,alpha);g.strokeStyle=hexA(color,.82);
    g.lineWidth=1.5;g.setLineDash([8,5]);g.strokeRect(left,top,right-left,bottom-top);
    g.restore();
  }
  function callCue(g,p,t){
    if(t>=8)return;
    const edge=clamp(p.x+p.face*E_X,0,W),l=Math.min(edge,p.x),r=Math.max(edge,p.x);
    const low=Math.max(GT,p.y-E_Y),high=Math.min(GB,p.y+E_Y),a=sat((t+1)/7);
    if(high>low){bounds(g,l,low,r,high,'air',a*.56,p.face);guide(g,l,r,low,high,'#ffc686',a*.56);}
  }
  function marchRange(g,p){
    const end=p.x+p.face*(44+(G.pvp?PT.w*.5:0)),l=Math.min(p.x,end),r=Math.max(p.x,end);
    const y=p.y,low=Math.max(GT,y-Q_Y),high=Math.min(GB,y+Q_Y);
    bounds(g,l,low,r,high,'street',.62,p.face);
    guide(g,l,r,low,high,'#e7c77a',.48);
  }
  function preCast(g,p){
    if(p.state!=='cast')return;
    if(p.cast==='grhowdare')callCue(g,p,p.t);
    else if(p.cast==='grmarch')marchRange(g,p);
  }
  function immunity(g,p,pulse){
    const d=p.face||1;
    image(g,'air',p.x-d*32,p.y-p.z-31,48,28,.57+pulse*.22,-d,-.23);
  }
  function fear(g,o){
    const q=o.tg;if(!q||!live(q))return;
    const a=artFade(o,4,14);
    image(g,'air',q.x-o.a*16,q.y-q.z-23,57,28,a*.70,o.a,.28*Math.sin(o.t*.17));
  }
  function hold(g,o,top){
    const p=o.by;if(!p||p.hp<=0)return;
    const a=artFade(o,8,14);
    if(G.pvp){
      // Show the painted screen ahead of Greta, leaving the head and body unobscured.
      if(top)image(g,'screen',o.x+p.face*62,o.y-p.z-39,92,65,
        o.b===1?Math.max(.24,a)*.92:a*.31,p.face,o.b===1?0:Math.PI*.12*p.face);
      return;
    }
    if(top){image(g,'screen',o.x+p.face*31,o.y-p.z-34,124,71,a*.89,p.face);return;}
    bounds(g,o.x-R_X,Math.max(GT,o.y-R_Y),o.x+R_X,Math.min(GB,o.y+R_Y),'air',a*.43,p.face);
    guide(g,o.x-R_X,o.x+R_X,Math.max(GT,o.y-R_Y),Math.min(GB,o.y+R_Y),'#a7e8e2',a*.48);
  }
  function reflected(g,o){
    const d=Math.sign(o.a)||1;
    image(g,'air',o.x-d*13,o.y-o.z,75,35,artFade(o,1,8),d,.14*Math.sin(o.t*.35));
  }
  function crowd(g,o,top){
    const d=o.a||1,a=sat((o.t+1)/5),left=o.x-F_X,right=o.x+F_X;
    if(!top){
      bounds(g,left,GT,right,GB,'street',a,d);
      guide(g,left,right,GT,GB,'#ffe098',a*.70);
      return;
    }
    // Three staggered rows communicate the same FULL-depth sweeping frontage.
    for(let j=0;j<3;j++){
      const y=GT+23+49*j,h=58-j*2,x=o.x-d*(10+(j%2)*14),bob=Math.sin(o.t*.31+j*2.4)*2.4;
      image(g,'volunteers',x,y-18+bob,130,h,a*(.65+.14*j),d,0);
    }
  }
  function field(g,o,top){
    const d=o.a||1,k=o.t/o.life,a=artFade(o,1,11);
    if(o.r===2){
      if(!top)return;
      const y=o.y-o.z-51;
      for(let i=0;i<3;i++){
        const x=o.x+d*(38+k*(100+i*18));
        image(g,'air',x,y+(i-1)*27,110+i*23,46+i*7,a*(.79-i*.12),d,(i-1)*.16);
      }
      return;
    }
    if(o.r===5){
      if(!top){
        const r=AUTO_TARGET_RANGE,ry=r/1.6,alpha=a*.52;
        vfxRangeOval(o.x,o.y,r,ry,'#c7fff4',alpha);
      }else{
        const y=o.y-o.z-57;
        image(g,'air',o.x,y+20-k*28,170,85,a*.86,d,.15*k);
        for(const [x,sy] of o.pts||[]){
          const f=ease(k),nextX=x+(o.x-x)*f,nextY=sy+(y-sy)*f;
          const theta=Math.atan2(y-sy,o.x-x);
          image(g,'air',nextX,nextY,90,37,a*.82,1,theta);
        }
      }
      return;
    }
    if(!top)return;
    const y=o.y-o.z-(o.r===4?34:o.r===6?40:28),dims=o.r===7?[45,27]:o.r===1?[108,45]:o.r===6?[136,75]:[87,48];
    image(g,o.r===1?'street':'air',o.x+d*(6+k*27),y-k*16,dims[0],dims[1],a,d,o.r===4?.22:.10);
    if(o.r===4)image(g,'air',o.x-d*k*19,y+10,62,36,a*.74,-d,-.23);
  }
  function fLocal(p,cue,g=ctx){
    const t=cue.progress,d=p.face||1,s=Math.sin(t*Math.PI),easeT=ease((t-.19)/.64),motion=cue.reducedMotion?.45:1;
    const x=p.x+d*32,y=p.y-p.z-43;
    // The street sweep enters at map edge AFTER activation; no imaginary local hit zone.
    image(g,'street',x+d*39*easeT*motion,y-7-12*easeT*motion,91+45*easeT*motion,49,s*.80,d,-.47+.26*easeT*motion);
    image(g,'air',x+d*26*easeT*motion,y-24,46+43*easeT*motion,34,s*.61,d,-.26);
  }
  function cinema(p,cue,g=ctx){
    if(cue.slot==='beam'){fLocal(p,cue,g);return;}
    const t=cue.progress,a=Math.min(ease(t/.11),ease((1-t)/.19)),s=cue.reducedMotion?0:.045,motion=cue.reducedMotion?.42:1;
    g.save();g.globalAlpha*=a;g.fillStyle='#183031';g.fillRect(0,0,W,H);
    image(g,'station',W/2,H/2,W,H,1,1,0,true);
    const open=ease((t-.24)/.34),stream=ease((t-.36)/.5);
    figure(g,open>.29?'valve':'ready',360+open*14,H+5,325,1,open*s);
    image(g,'screen',546,395,209,180,.79,1,-.25+s*open);
    for(let i=0;i<4;i++){
      const k=ease((t-.32-i*.06)/.64),y=186+i*46+(1-k)*26*motion,x=974-(350+i*54)*(k*motion+(1-motion)*.41);
      image(g,'air',x,y,170,80,stream*(1-k*.48),-1,.12*i);
    }
    g.restore();
  }
  cinema.sound=cue=>{
    if(typeof AC==='undefined'||!AC||AC.state!=='running'||!master||!SET.vol)return;
    if(cue.slot==='beam'){noise(.15,.18,1910,1.5,'bandpass',0,.11,557);tone('triangle',324,216,.13,.15,.18);}
    else{tone('sine',116,93,.34,.22,.09,.16);noise(.53,.18,442,.82,'bandpass',.33,.21,2050);arp([293,440,523],.095,.20,.13,'sine',.62,.36);}
  };
  const sounds={
    'gr-step':()=>{tone('triangle',178,88,.09,.18,0,.10);noise(.075,.15,703,1.25,'bandpass',0,.11,370);},
    'gr-call':()=>{tone('triangle',452,275,.20,.19);noise(.18,.22,1450,1.03,'bandpass',.04,.15,620);},
    'gr-screen':()=>{noise(.13,.18,1330,1.4,'bandpass',0,.12,760);tone('triangle',198,271,.16,.14,.055,.13);},
    'gr-deflect':()=>{tone('sine',984,394,.105,.22);noise(.095,.14,2550,1.8,'bandpass',0,.13,1250);},
    'gr-crowd':()=>{noise(.26,.16,605,1.15,'bandpass',0,.14,290);arp([165,212,165],.077,.099,.10,'triangle');},
    'gr-push':()=>{noise(.095,.19,1260,1.3,'bandpass',0,.08,420);tone('triangle',166,101,.12,.21,0,.16);},
    'gr-filter':()=>{tone('sine',140,231,.27,.20);tone('triangle',285,427,.20,.15,.08,.31);noise(.27,.16,560,.88,'bandpass',0,.14,2150);}
  };
  return {images,profile,poseKey,pose,resolve,preCast,immunity,Q_Y,E_X,E_Y,R_X,R_Y,F_X,vital,fx,fear,hold,reflected,crowd,field,cinema,fLocal,sounds};
})();
