/* Da Vinci's authored battle props; all contacts and lifetimes are simulation-provided. */
const DV_BATTLE=(()=>{
  'use strict';
  const art={};
  for(const k of ['wing','stone','bow','crossbolt','cart','compass','player-1','player-2','player-3']){
    const im=new Image();im.decoding='async';im.src='fx/davinci-'+k+'.webp';art[k]=im;
  }
  const gold='#deaf72', paper='#fff0c4', ink='#4e342d', steel='#a6d3ce';
  const unit=(x,a=0,b=1)=>clamp((x-a)/(b-a),0,1), s=x=>x*x*(3-2*x);
  const dir=(x,f=1)=>Math.sign(x)||f;
  function fit(g,k,x,y,w,h,a=1,turn=0,face=1,bottom=false){
    const im=typeof k==='string'?art[k]:k;
    if(!im?.naturalWidth||a<=0)return false;
    const q=Math.min(w/im.naturalWidth,h/im.naturalHeight);
    w=im.naturalWidth*q;h=im.naturalHeight*q;
    g.save();g.globalAlpha*=a;g.translate(x,y);if(turn)g.rotate(turn);if(face<0)g.scale(-1,1);
    g.drawImage(im,-w/2,bottom?-h:-h/2,w,h);g.restore();return true;
  }
  function line(g,color,w,...ps){
    if(w<=0)return;g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(...ps[0]);
    for(let i=1;i<ps.length;i++)g.lineTo(...ps[i]);g.stroke();
  }
  function fill(g,color,...ps){
    g.fillStyle=color;g.beginPath();g.moveTo(...ps[0]);
    for(let i=1;i<ps.length;i++)g.lineTo(...ps[i]);g.closePath();g.fill();
  }
  function ellipse(g,x,y,rx,ry,a){
    g.save();g.globalAlpha*=a;g.fillStyle='rgba(17,20,25,.62)';g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();g.restore();
  }
  function guide(g,x,y,rx,ry,a,t=0,c=gold){
    if(a<=0)return;
    g.save();g.globalAlpha*=a;g.strokeStyle=c;g.lineWidth=1.2;g.setLineDash([12,8]);g.lineDashOffset=t;
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.stroke();g.restore();
  }
  function chips(g,x,y,d,t,a,tones=[gold,paper,ink]){
    if(a<=0)return;
    for(let j=0;j<6;j++){
      const vx=(j-2.4)*(3+j%3)*t, vy=(j%3+1)*19*Math.sin(t*2);
      const r=3+j%3*2, xx=x+vx*d,yy=y-vy;
      g.save();g.globalAlpha*=a;fill(g,tones[j%3],[xx-r,yy-1],[xx+r*.42,yy-r*.74],[xx+r,yy+r*.20],[xx-r*.31,yy+r]);g.restore();
    }
  }
  function old(g,p,frame,x,y,h,alpha=1,face=1){
    const k=SPRK.davinci?.[frame], im=k?.naturalWidth?k:SPR.davinci;
    if(!im?.naturalWidth||alpha<=0)return false;
    const w=h*im.naturalWidth/im.naturalHeight;
    g.save();g.globalAlpha*=alpha;g.translate(x,y);if(face<0)g.scale(-1,1);g.drawImage(im,-w*.47,-h,w,h);g.restore();return true;
  }
  function rider(p){
    const t=p.t||0;
    // The engine retains the last cast ID after ordinary recovery. Only the
    // live cast state may override the fighter's base movement/attack sprites.
    const cast=p.state==='cast'?p.cast:null;
    if(cast==='dvglider'){
      const open=s(unit(p.z,0,64)), beat=Math.sin(t*.31);
      if(!SPR.davinci?.naturalWidth)return false;
      // Feet/hitbox stay at their real anchor; only linen wings pivot around the shoulder spar.
      ctx.save();
      ctx.globalCompositeOperation='source-over';
      fit(ctx,'wing',-55,-100-open*17,117+open*23,94,.95,-.13+beat*.25,1);
      fit(ctx,'wing',38,-110-open*14,103+open*19,85,.79,.13-beat*.22,-1);
      old(ctx,p,t<11?1:0,0,0,117,1);
      line(ctx,ink,4,[-20,-104],[9,-75],[35,-101]);line(ctx,gold,1.6,[-20,-105],[9,-76],[35,-102]);
      ctx.restore();return true;
    }
    if(cast==='dvbow'){
      if(!old(ctx,p,t<8?1:2,0,0,120,1))return false;
      const recoil=t>=8?4*Math.exp(-(t-8)*.23):0;
      fit(ctx,'bow',41-recoil,-51,116,81,1,t<8?-.04:.025);
      if(t<8)line(ctx,paper,.98,[15,-61],[26+t*.75,-54],[21,-41]);
      return true;
    }
    if(cast==='dvvitruv'){
      old(ctx,p,t<17?1:2,0,0,119,1);
      fit(ctx,'compass',32,-81,95,90,.95,-.64+t*.043);
      return true;
    }
    if(tankActive(p)&&['idle','walk','dash','cast','guard','hurt'].includes(p.state)){
      ctx.save();ctx.beginPath();ctx.rect(4,-71,51,49);ctx.clip();
      old(ctx,p,p.state==='hurt'?2:0,24,-15,73,1);
      ctx.restore();return true;
    }
    if(p.state==='ult'){
      old(ctx,p,t<18?1:0,0,0,120,1);
      if(t<34)fit(ctx,'player-2',38,-46,45,62,unit(t,1,12)*(1-unit(t,24,34))*.68,.1,1);
      return true;
    }
    return false;
  }
  function readyHint(p){
    const d=p.face||1,t=p.t||0,x=p.x,y=p.y;
    if(p.state!=='cast')return;
    if(p.cast==='dvglider'&&p.z>0)ellipse(ctx,x,y+3,52+15*unit(p.z,0,80),8,.34);
    if(p.cast==='dvbow'&&t<8){
      const ahead=clamp(x+d*600,0,W), laneAlpha=.16+t*.028;
      ctx.save();ctx.globalAlpha*=laneAlpha;ctx.setLineDash([13,9]);
      for(const dy of p.chLv>=3?[-34,0,34]:[0]){
        const Y=clamp(y+dy,GT+10,GB);
        line(ctx,gold,1.3,[x+d*35,Y-34],[ahead,Y-34]);
        line(ctx,gold,1.3,[x+d*35,Y+34],[ahead,Y+34]);
      }
      ctx.restore();
    }
    if(p.cast==='dvtank'&&t<4)fit(ctx,'cart',x,y-p.z-38,125,78,.19+t*.10,0,d);
  }
  function falling(o){
    const a=artFade(o,2,8),d=o.by?.face||1,x=o.x,y=o.y;
    if(o.b===1){
      const t=unit(o.t,0,o.life);
      guide(ctx,x,y,o.a>=3?70:50,(o.a>=3?70:50)*.45,a*.47,0);
      chips(ctx,x,y-6,d,t,a);
      return;
    }
    const t=unit(o.t,0,o.life), yy=y-o.z*(1-t),r=o.a>=3?70:50;
    guide(ctx,x,y,r,r*.45,.32+.39*t,0);
    fit(ctx,'stone',x,yy,o.a>=3?29:22,o.a>=3?28:21,a,.52+t*3.53);
    line(ctx,'rgba(220,195,163,.64)',1.3,[x-5,yy-26*(1-t)],[x-2,yy-4]);
  }
  function crossbolt(o){
    const d=dir(o.a),a=artFade(o,2,7),x=o.x,y=o.y-o.z;
    if(o.r){
      const t=unit(o.t,0,o.life), wall=o.r===2;
      ctx.save();ctx.globalAlpha*=a;
      const dark=.62+.26*(1-t);
      fit(ctx,'crossbolt',x-d*(wall?16:10),y,wall?51:38,12,dark,-d*.06*t,d);
      if(wall)line(ctx,gold,1.6,[x+d*11,y-16],[x+d*6,y-9],[x+d*11,y],[x+d*6,y+8],[x+d*9,y+15]);
      ctx.restore();chips(ctx,x,y,d,t,a*.83);return;
    }
    // Keep the painted dart tip anchored at the original live bolt tip.
    fit(ctx,'crossbolt',x-d*25,y,86,15,a,0,d);
  }
  function tankActive(p){
    return NET.role==='guest'?G.hk.some(o=>o.kind==='tank'&&!o.b&&o.by===p):p.tankT>G.frame;
  }
  function tank(o){
    const p=o.by;if(!p||p.hp<=0)return;
    const a=artFade(o,5,15),d=o.b?dir(o.a,p.face):p.face;
    if(o.b){
      const t=unit(o.t,0,o.life),y=o.y-o.z;
      if(o.b===1){
        ctx.save();ctx.globalAlpha*=a;line(ctx,paper,2.4,[o.x-d*13,y+15],[o.x,y],[o.x-d*6,y-15]);ctx.restore();
        chips(ctx,o.x,y,d,t,a,[paper,gold,steel]);
      }else if(o.b===2)chips(ctx,o.x,y,d,t,a*.82);
      else chips(ctx,o.x,y,d,t,a,[paper,'#ee975d',ink]);
      return;
    }
    const x=p.x,y=p.y-p.z;
    const speed=Math.abs(p.vx||0),roll=speed>.3?Math.sin(o.t*.49)*.022:0;
    fit(ctx,'cart',x+d*13,y-38,172,83,a,roll,d);
    // The solid wedge, not the passenger or rear stairs, is the frontal deflection cue.
    ctx.save();ctx.globalAlpha*=a*.8;
    line(ctx,gold,1.6,[x+d*55,y-54],[x+d*84,y-24],[x+d*75,y-12]);
    if(speed>.3)for(let i=0;i<3;i++)line(ctx,'rgba(227,169,112,.46)',1.4,[x-d*(35+i*14),y-4+i*2],[x-d*(54+i*17),y-1+i*2]);
    ctx.restore();
  }
  function geometry(g,x,y,rx,ry,kind,f,a){
    if(a<=0)return;
    g.save();g.globalAlpha*=a;
    if(kind===0||kind===2){
      g.strokeStyle=kind===0?steel:paper;g.lineWidth=kind===0?2.1:3;
      g.beginPath();g.ellipse(x,y,rx,ry,0,-Math.PI/2,-Math.PI/2+Math.max(.01,f)*Math.PI*2);g.stroke();
    }
    if(kind>=1){
      g.save();g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.clip();
      // The ruler's square is on a blueprint; the attack's world footprint remains elliptical.
      const delta=rx*.70*kEase(f),dy=ry*.62*kEase(f);
      line(g,gold,kind===1?2.1:1.45,[x-delta,y-dy],[x+delta,y-dy],[x+delta,y+dy],[x-delta,y+dy],[x-delta,y-dy]);
      if(kind===2)line(g,paper,2.4,[x-delta,y+dy],[x+delta,y-dy]);
      g.restore();
    }
    g.restore();
  }
  const kEase=f=>.28+.72*s(f);
  function drafting(o){
    const p=o.by;if(!p||p.hp<=0)return;
    const r=G.pvp?176:160, ry=72,a=o.b?artFade(o,1,12):artFade(o,4,5);
    const x=o.b?o.x:p.x,y=o.b?o.y:p.y;
    if(o.b){
      const f=unit(o.t,0,6);
      geometry(ctx,x,y,r,ry,o.a,f,a*.96);
      for(let i=0;i<4;i++){const t=i*.5*Math.PI+o.a*.2;chips(ctx,x+Math.cos(t)*r*.72,y+Math.sin(t)*ry*.72,1,f,a*.38);}
    }else{
      const next=G.hk.filter(z=>z.by===p&&z.kind==='vitru'&&!z.b).sort((a,b)=>(a.life-a.t)-(b.life-b.t))[0];
      if(next&&next!==o)return;
      const f=unit(o.t,0,o.life);
      guide(ctx,x,y,r,ry,.42+.29*f,0);
      geometry(ctx,x,y,r*.78,ry*.75,o.a,f,a*.44);
    }
  }
  function seat(p,i){
    const corner=!!(G.training&&(!G.training.collapsed||G.training.ally));
    const cx=corner?151:W*.5, sy=corner?156:192;
    const ord=[6,5,7,4,8,3,9,2,10,1,11,0,12][i%13];
    return [cx+(ord-6)*(corner?15:34),sy-3*(ord%2)];
  }
  function theatre(o){
    const a=artFade(o,10,15);
    if(o.b===2){
      // At coincident footholds, show the first scheduled strike so stacked art
      // never looks like a larger hit. Distinct committed footprints stay visible.
      const left=o.life-o.t;
      if(G.hk.some(w=>w!==o&&w.kind==='supper'&&w.b===2&&w.by===o.by&&
        Math.abs(w.x-o.x)<=3&&Math.abs(w.y-o.y)<=3&&w.life-w.t<left))return;
      const x=o.x,y=o.y,f=unit(o.t,0,DV_SUPPER_WARN),rx=DV_SUPPER_R,ry=DV_SUPPER_Y;
      const d=dir(x-o.px,o.by?.face||1), k=o.r%13, t=s(f);
      // Make the poised performer the cue. Only a thin footprint projects the exact check.
      const fore=x-d*(34-11*t), foot=y+5-(1-t)*34;
      ellipse(ctx,fore,y-1,16+3*t,5,.30+.20*t);
      guide(ctx,x,y,rx,ry,.54+.31*f,0,paper);
      fit(ctx,'player-'+(k%3+1),fore,foot,53+7*t,68+11*t,.64+.26*t,-.23*d+.29*d*t,d,true);
      if(o.px!==undefined){
        ctx.save();ctx.globalAlpha*=.25+.25*f;
        ctx.beginPath();ctx.moveTo(o.px,o.py);ctx.quadraticCurveTo((o.px+x)*.5,Math.min(o.py+115,349),fore,foot-48);
        ctx.strokeStyle=gold;ctx.lineWidth=1.12;ctx.stroke();ctx.restore();
      }
      return;
    }
    if(o.b===3){
      const f=unit(o.t,0,o.life),k=o.r%13,d=dir(o.x-o.px,o.by?.face||1),a=(1-f)*.65;
      fit(ctx,'player-'+(k%3+1),o.x+d*12*f,o.y,52,66,a,.12*d,d,true);
      guide(ctx,o.x,o.y,DV_SUPPER_R,DV_SUPPER_Y,a*.60,0,steel);
      return;
    }
    if(o.b===1){
      const k=o.r%13;
      const [sx,sy]=[o.px,o.py],d=dir(o.x-sx,o.by?.face||1);
      const f=unit(o.t,0,o.life),f0=1-unit(o.t,8,o.life),y=o.y-o.z-2;
      ctx.save();ctx.globalAlpha*=a*.66;
      ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo((sx+o.x)*.5,Math.min(sy+110,350),o.x,y-53);ctx.strokeStyle=gold;ctx.lineWidth=1.7;ctx.stroke();
      ctx.restore();
      // Impact is already authoritative: the puppet is on the hit point, not a later target guess.
      fit(ctx,'player-'+(k%3+1),o.x-d*(11+19*f),y,75+8*(k%3),87,a*f0,-.14*d+.08*f,d,true);
      if(o.a)chips(ctx,o.x,y-36,d,f,a*.73,[ink,gold,paper]);
      return;
    }
    upperBattlePaint('banquet-fx-wide',566,117,a*.69);
    const iNext=clamp(Math.floor((o.t-12)/8),0,14)%13, span=o.t<12?0:unit((o.t-12)%8,0,6);
    for(let i=0;i<13;i++){
      const [x,y]=seat(o.by,i),rise=i===iNext?12*span:0,spark=i===iNext?.91:.44;
      fit(ctx,'player-'+(i%3+1),x,y-rise,i===iNext?39:29,39,a*spark,-.045*(i%3-1),i%2?1:-1,true);
    }
  }
  const basics={}, basicNames=['jab','sweep','heavy'];
  const specs={L1:['jab',.36,109],L2:['sweep',.40,132],H:['heavy',.36,98],HC:['heavy',.36,98]};
  function warmBasics(){return basicNames.map(k=>basics[k]||=sharedArt('spr/davinci-'+k+'.webp')).every(im=>im.naturalWidth);}
  function basicFrame(p){
    const a=p.atk,spec=specs[a?.id],im=spec&&basics[spec[0]];
    return p.state==='atk'&&im?.naturalWidth&&p.t>=a.a0&&p.t<=a.a1+3?[im,spec[1],spec[2]]:null;
  }
  return {basicFrame,warmBasics,ready:()=>Object.values(art).every(a=>a.naturalWidth),fit,old,line,fill,guide,geometry,rider,readyHint,falling,crossbolt,tank,tankActive,drafting,theatre,seat};
})();
HERO_ACT_POSE.davinci=DV_BATTLE.rider;
HERO_SFX['dv-wing']=()=>noise(.13,.081,986,1.2,'bandpass',0,.14,453);
HERO_SFX['dv-stone']=()=>{tone('sine',133,58,.17,.109);noise(.09,.064,415,1.6,'lowpass',.024,.14);};
HERO_SFX['dv-crossbow']=()=>{tone('triangle',586,142,.126,.091);noise(.088,.06,1860,2.1,'bandpass',.018,.18,551);};
HERO_SFX['dv-wall']=()=>tone('triangle',197,89,.19,.086,.02,.16);
HERO_SFX['dv-car']=()=>{tone('triangle',192,91,.14,.095,0,.17);noise(.095,.064,822,1.5,'bandpass',.038,.16,440);};
HERO_SFX['dv-ram']=()=>{tone('sine',125,61,.11,.082,0,.16);noise(.073,.091,1127,1.8,'bandpass',.012,.12,574);};
HERO_SFX['dv-rivet']=()=>{tone('triangle',761,323,.091,.087,0,.18);noise(.11,.066,643,1.4,'lowpass',.027,.11);};
HERO_SFX['dv-compass']=()=>{tone('sine',570,278,.151,.07,0,.24);noise(.12,.044,1270,2,'bandpass',.02,.19);};
HERO_SFX['dv-seat']=()=>tone('triangle',374,219,.083,.055,0,.19);
HERO_SFX['dv-join']=()=>{tone('triangle',264,124,.09,.058,0,.2);tone('sine',398,192,.09,.045,.018,.34);};
