/* Mozart: visible score decisions. Gameplay clocks and eligibility are authoritative. */
const MOZART_ART=(()=>{
  const images=Object.fromEntries(['ready','rondo','flute','serenade','requiem','conduct','keys','note','folio','meter','hall'].map(k=>{
    const im=new Image();im.decoding='async';im.src='fx/mozart-'+k+'.webp';return [k,im];
  }));
  const profile={beam:.73,ult:1.57},BAR=40,ACCENT=31,COUNT=8,LT='#ffdfa2',ROSE='#ff9bbb';
  const clamp01=x=>Math.max(0,Math.min(x,1));
  const ease=x=>{const t=clamp01(x);return t*t*(3-2*t);};
  function graphic(g,k,x,y,w,h,a=1,d=1,rot=0,cover=false){
    const i=images[k];if(!i?.complete||!i.naturalWidth||a<=0)return false;
    const s=cover?Math.max(w/i.naturalWidth,h/i.naturalHeight):Math.min(w/i.naturalWidth,h/i.naturalHeight),ww=i.naturalWidth*s,hh=i.naturalHeight*s;
    g.save();g.globalAlpha*=a;g.translate(x,y);g.scale(d,1);if(rot)g.rotate(rot);
    g.drawImage(i,-ww/2,-hh/2,ww,hh);g.restore();return true;
  }
  function figure(g,k,x,y,h,d=1,shear=0){
    const i=images[k];if(!i?.complete||!i.naturalWidth)return false;
    const w=i.naturalWidth*h/i.naturalHeight,ax={ready:.50,rondo:.51,flute:.42,serenade:.48,requiem:.48,conduct:.46}[k];
    g.save();g.translate(x,y);g.scale(d,1);if(shear)g.transform(1,0,shear,1,0,0);
    g.drawImage(i,-w*ax,-h,w,h);g.restore();return true;
  }
  function poseKey(p){
    if(p.state==='ult')return p.t<19?'ready':'conduct';
    if(p.state!=='cast')return null;
    switch(p.cast){
      case 'mzrondo':return p.t<3?'ready':p.t<61?'rondo':'ready';
      case 'mzflute':return p.t<3?'ready':p.t<17?'flute':'ready';
      case 'mzserenade':return p.t<3?'ready':'serenade';
      case 'mzrequiem':return p.t<3?'ready':p.t<23?'requiem':'ready';
    }
    return null;
  }
  function pose(g,p){
    const k=poseKey(p);if(!k)return false;
    const t=p.t||0;
    return figure(g,k,0,k==='rondo'?1+2*Math.sin(t*.40):1,SPR_H*(k==='rondo'?.89:1),1,k==='rondo'?.16*Math.sin(t*.21):0);
  }
  function passive(g,p){
    const x=p.x+(p.face||1)*34,y=p.y-p.z-104,m=G.frame%40,on=m<7||m>35;
    graphic(g,'meter',x,y,20,28,on?.92:.54,p.face,on ? .15*(m>35?1:-1):0);
    if(on)graphic(g,'note',x+p.face*11,y-12,20,12,.8,p.face);
  }
  function scoreInput(p,heldDevices){
    const o=p.mzScore;
    if(!o||o.dead||o.t>=COUNT*BAR-1||p.hp<=0||p.elim||!['idle','walk','jump','land','atk'].includes(p.state))return;
    if(!heldDevices.some(d=>d?.pressed.light||d?.pressed.heavy))return;
    const frame=o.t+1,bar=Math.floor(frame/BAR),phase=frame%BAR;
    if(bar>=COUNT||o.pressBar===bar)return;
    o.pressBar=bar;
    o.b=phase>=ACCENT?2:1;
  }
  function scoreNote(o){
    const phase=o.t%BAR;
    if(phase===0&&o.pressBar!==Math.floor(o.t/BAR))o.b=0;
    if(o.t>=COUNT*BAR)return 0;
    if(phase===ACCENT)sfx('mz-upbeat');
    if(phase!==BAR-1)return 0;
    o.r=o.b===2?2:1;
    return o.r;
  }
  function projectile(g,o){
    if(o.t<o.b*6)return;
    const d=o.a||1,w=66+4*Math.cos(.14*o.t+o.b),a=artFade(o,1,9);
    graphic(g,'note',o.x-d*15,o.y-o.z,w,33,a,d,Math.sin(o.t*.25+o.b)*.15);
  }
  function serenade(g,o){
    const p=o.by;if(!p||p.hp<=0)return;
    const a=artFade(o,11,18),m=(o.life-o.t)%20;
    // Menu decoration isn't a shield: notes hug the instrument shoulder and feet, not a sphere.
    graphic(g,'folio',p.x-p.face*41,p.y-p.z-61,50,38,a*.75,p.face,Math.sin(o.t*.12)*.08);
    if(m<8)for(let i=0;i<2;i++)graphic(g,'note',p.x+p.face*(18+i*13),p.y-p.z-29-i*16-(8-m)*3,29,16,a*(m/8),p.face,-.32);
  }
  function requiem(g,o,top){
    if(!top){if(G.pvp&&o.t>=o.life-25)vfxRangeOval(o.x,o.y,AUTO_TARGET_RANGE,AUTO_TARGET_RANGE/1.6,LT,artFade(o,4,1)*.59);return;}
    const p=o.by;if(!p)return;
    const a=artFade(o,4,3),remaining=clamp01((o.life-o.t)/o.life);
    if(o.t<35)graphic(g,'folio',p.x+p.face*30,p.y-p.z-45,106,61,a*.8,p.face,Math.sin(o.t*.08)*.09);
    for(const e of o.tgs||[]){
      if(!live(e)||(G.pvp&&!inAutoRange(e,o.x,o.y)))continue;
      const x=e.x+(p.face||1)*27,y=e.y-e.z-fh(e)*.66;
      graphic(g,'folio',x,y,47,29,a*.79,p.face,.12*(1-remaining));
      if(remaining<.26)graphic(g,'note',x+9,y-8,30,14,a*.96,p.face,.13);
      g.save();g.globalAlpha*=a;g.fillStyle='rgba(25,16,29,.9)';g.fillRect(x-15,y+18,30,4);g.fillStyle=remaining<.26?LT:ROSE;g.fillRect(x-15,y+18,30*remaining,3);g.restore();
    }
  }
  const vitality=e=>(e.hp||0)+(e.barrier||0)+(e.tileHp||0)+(e.shield||0)+(e.ward||0);
  const gesture=(p,r,x,y,life,data={})=>hkFx({kind:'mz-gesture',by:p,x,y,r,life,a:p.face,pvpRound:G.pvp?.round,...data});
  function strike(g,o,top){
    const f=artFade(o,1,8),d=o.a||1,t=o.t/o.life;
    if(o.r===1){
      if(!top){
        const rx=90+(G.pvp?PT.w*.4:0),ry=40.5;
        g.save();g.beginPath();g.ellipse(o.x,o.y,rx,ry,0,0,Math.PI*2);g.clip();
        graphic(g,'keys',o.x,o.y,rx*2.15,ry*2.16,f*.84,d,0,true);g.restore();
        if(o.t<4)vfxRangeOval(o.x,o.y,rx,ry,o.b?LT:ROSE,.45*f);
      }else for(let i=0;i<3;i++)graphic(g,'note',o.x+(i-1)*26,o.y-14-t*(31-i*5),40,21,f*.84,i%2?d:-d,(i-1)*.39-t*.17);
      return;
    }
    if(!top)return;
    if(o.r===2)graphic(g,'note',o.x+d*t*20,o.y-o.z-35,73,36,f,d,-.28);
    if(o.r===3){
      const y=o.y-o.z-39;
      graphic(g,'folio',o.x-10*d,y-t*36,98,57,f,d,-t*.42);
      graphic(g,'keys',o.x+9*d,y+20-t*30,117,38,f*.76,d,.12);
    }
    if(o.r===4){
      const y=o.y-o.z-44;
      graphic(g,'note',o.x+d*t*22,y, o.b===2?118:86,49,f,d,-.12);
      graphic(g,'note',o.x-d*t*22,y+9,76,37,f*.72,-d,.22);
    }
    if(o.r===5){
      const p=o.by;if(p)graphic(g,'folio',p.x-p.face*27,p.y-p.z-68,85,69,f*.8,p.face,.18-t*.32);
    }
  }
  function jupiter(g,o,top){
    const p=o.by;if(!p||p.hp<=0)return;
    const m=o.t%BAR,bar=Math.floor(o.t/BAR),a=artFade(o,8,10);
    if(!top){
      const lead=G.pvp&&bar>0?15:4;
      if(m>=BAR-lead||m<=5){
        const width=AUTO_TARGET_RANGE,height=width/1.6;
        const center=G.pvp&&bar===0?o:p;
        vfxRangeOval(center.x,center.y,width,height,LT,a*(m>=BAR-lead?.49:.29));
      }
      return;
    }
    // Keep the score beside the action without drawing it over the near opponent.
    const d=Math.sign(p.face||1), rear=p.x-d*112;
    const hasRear=rear>=74&&rear<=W-74;
    const x=hasRear?rear:clamp(p.x+d*112,74,W-74);
    const y=p.y-p.z-(hasRear?99:232);
    const count=Math.min(COUNT,bar+1),ready=m>=ACCENT&&o.b===0;
    const x0=x-43;
    g.save();g.globalAlpha*=a;
    g.fillStyle='rgba(38,20,38,.85)';g.strokeStyle=ready?'#ffe29b':'#9e6378';g.lineWidth=ready?2:1;
    g.beginPath();g.roundRect(x0,y-31,85,40,7);g.fill();g.stroke();
    g.fillStyle=o.b===1?'#ffd4e3':o.b===2?'#fff0ba':ready?'#ffd978':'#ffe4ef';
    g.textAlign='center';g.font='700 10px '+UIF;
    g.fillText(o.b===1?L('EARLY'):o.b===2?L('ACCENT'):ready?L('HIT NOW'):count+' / '+COUNT,x,y-17);
    for(let i=0;i<COUNT;i++){
      g.fillStyle=i<count-1?'#c78582':i===count-1?LT:'#6f475d';g.fillRect(x0+7+i*9,y-8,7,4);
    }
    g.fillStyle='#5d3c52';g.fillRect(x0+7,y+1,70,3);
    g.fillStyle=ready?'#ffe8aa':ROSE;g.fillRect(x0+7,y+1,70*m/(BAR-1),3);
    g.restore();
    graphic(g,'meter',x-48,y-3,23,30,a*.85,p.face,Math.cos(m*Math.PI/BAR)*.12);
    // A short cue points out from the conducting hand; victims are painted separately.
    if(o.r&&m<9){
      const d=p.face||1,k=m/9;
      graphic(g,'note',p.x+d*(21+k*48),p.y-p.z-62-k*24,94,46,a*(1-k),d,-.22);
    }
  }
  function fLocal(p,cue,g=ctx){
    const t=cue.progress,d=p.face||1,alpha=Math.sin(Math.PI*t);
    const x=p.x+d*38,y=p.y-p.z-44;
    graphic(g,'folio',x,y-12*ease(t),95,63,alpha*.91,d,.24*(1-t));
    for(let i=0;i<3;i++){
      const k=ease((t-.22-i*.07)/.77),xx=p.x+d*(43+i*20+k*26);
      graphic(g,'note',xx,y-18-k*(34-i*5),32,21,alpha*k*.8,d,-.23);
    }
  }
  const heavyBasic=a=>['H','HC','AS'].includes(a?.id);
  function basicTrail(g,p){
    const atk=p.atk, f=p.t-(atk?.a0||0);
    if(p.state!=='atk'||!atk||f<0||p.t>atk.a1+3)return;
    const heavy=heavyBasic(atk),d=p.face||1,alpha=p.t<=atk.a1?.85:.42;
    const x=p.x+d*(heavy?48:34),y=p.y-p.z-(heavy?50:69);
    if(heavy)graphic(g,'keys',x,y,108,43,alpha,d,-.19);
    else graphic(g,'note',x,y,59,32,alpha,d,-.45+.18*f);
  }
  const ownsBody=(p,c)=>c?.slot==='ult'&&c.uid===p.uid&&c.progress>=.14&&c.progress<=.82;
  function cinema(p,cue,g=ctx){
    if(cue.slot==='beam'){fLocal(p,cue,g);return;}
    const t=cue.progress,a=Math.min(ease(t/.14),ease((1-t)/.18)),rh=cue.reducedMotion?0:Math.sin(t*11)*.014;
    g.save();g.globalAlpha*=a;g.fillStyle='#201027';g.fillRect(0,0,W,H);
    graphic(g,'hall',W/2,H/2,W,H,1,1,0,true);
    figure(g,t<.24?'ready':'conduct',392,H+11,344,1,rh);
    graphic(g,'folio',615,382,265,135,.93,-1,.12*(1-t));
    graphic(g,'meter',744,360,98,139,.91,1,rh*10);
    for(let i=0;i<4;i++){
      const k=ease((t-.32-i*.07)/.54);
      graphic(g,'note',601+k*(84+i*40),308+k*(i*11-38),64,39,k*(1-k)*3.5,1,-.23-i*.1);
    }
    g.restore();
  }
  cinema.sound=cue=>{
    if(typeof AC==='undefined'||!AC||AC.state!=='running'||!master||!SET.vol)return;
    if(cue.slot==='beam'){noise(.12,.12,1880,1,'bandpass',0,.11,590);tone('triangle',220,207,.21,.15,.16,.28);}
    else{arp([261,330,392,494],.095,.21,.14,'triangle',.09,.37);tone('sine',196,261,.51,.19,.36,.47);}
  };
  const sounds={
    'mz-basic-up':()=>tone('triangle',394,508,.09,.12,.02,.11),
    'mz-basic-down':()=>{arp([165,196,248],.028,.17,.14,'triangle');tone('sine',130,90,.095,.1,.005,.12);},
    'mz-foot':()=>{tone('triangle',330,270,.14,.18);tone('sine',165,92,.08,.17);},
    'mz-flute':()=>{arp([392,494,587],.081,.19,.17,'sine',.04,.22);noise(.10,.09,3100,1.3,'bandpass',0,.08,2400);},
    'mz-comet':()=>{tone('triangle',587,717,.08,.10);},
    'mz-violin':()=>{tone('triangle',220,233,.22,.15,.03,.25);tone('sine',392,392,.19,.11,.05,.25);},
    'mz-folio':()=>{noise(.12,.16,1360,.78,'bandpass',0,.07,3020);tone('sine',165,175,.19,.14,.04,.23);},
    'mz-final':()=>{pad([196,247,330],.48,.29,'triangle',0,.36);noise(.14,.12,1250,1.25,'bandpass',0,.10,670);},
    'mz-upbeat':()=>{tone('triangle',768,558,.066,.13);noise(.040,.11,2090,1.5,'bandpass',0,.03,740);},
    'mz-downbeat':()=>{tone('triangle',440,393,.12,.16);tone('sine',174,125,.16,.17,0,.12);},
    'mz-accent':()=>{arp([392,523,659,784],.030,.16,.18,'triangle');tone('sine',145,108,.17,.19,0,.13);}
  };
  return {images,profile,basicTrail,heavyBasic,ownsBody,pose,poseKey,passive,scoreInput,scoreNote,projectile,serenade,requiem,jupiter,strike,cinema,fLocal,vitality,gesture,sounds,COUNT};
})();
