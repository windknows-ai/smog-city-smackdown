'use strict';
// Active fight silhouettes and tactile Globe Theatre props. All target and contact pictures use authoritative FX.
const SHAKESPEARE_STAGE=(()=>{
  const art={};
  for(const key of ['pose-exit','pose-quill','pose-wind','pose-coin','pose-flick','pose-bow','bear-run','bear-step','bear-brake',
    'quill','insult-mark','comedy','tragedy','wind-left','wind-right','footlights','curtain','windlass','spotlight','paper','coin-head','coin-tail','stage-tape','folio']){
    const im=new Image();im.decoding='async';im.src='fx/shakespeare-v2-'+key+'.webp';art[key]=im;
  }
  const basics={'quill-ready':[.46,1.02],'quill-jab':[.39,.94],'quill-backhand':[.34,.94]};
  let basicTex;
  function warmBasics(){return basicTex ||= Object.fromEntries(Object.keys(basics).map(k=>[k,sharedArt('fx/shakespeare-v2-'+k+'.webp')]));}
  function basicPose(g,p){
    const a=p.atk;if(p.state!=='atk'||!['L1','L2','L3'].includes(a?.id))return false;
    const key=p.t<a.a0||p.t>a.a1+2?'quill-ready':a.id==='L2'?'quill-backhand':'quill-jab';
    const im=warmBasics()[key];if(!im.naturalWidth)return false;
    const [pivot,scale]=basics[key],h=SPR_H*scale,w=im.naturalWidth*h/im.naturalHeight;
    g.drawImage(im,-w*pivot,-h,w,h);return true;
  }
  const warm='#ffe1a4',cold='#b7ddd7';
  const directive='Hold Down when casting F to set two ground marks. Front strikes, rear binds, and the small center mark still flips a coin. Step out of the marks or jump to dodge.';
  const unit=(v,a=0,b=1)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
  const lift=(u,a,b)=>{const t=unit(u,a,b);return t*t*(3-2*t);};
  const fade=(o,a=3,b=10)=>Math.max(0,Math.min(1,o.t/a,(o.life-o.t)/b));
  const fxArtReady=()=>Object.values(art).every(im=>im.naturalWidth>0);
  const foot={'pose-exit':.52,'pose-quill':.43,'pose-wind':.56,'pose-coin':.54,'pose-flick':.46,'pose-bow':.59};
  const blocking=Object.freeze({offset:116,width:62,depth:25,neutralWidth:24,neutralDepth:18,air:18});
  function painted(g,key,x,y,bw,bh,a=1,rot=0,face=1,ax=.5,ay=.5){
    const im=art[key];if(!im?.naturalWidth||a<=0)return false;
    const s=Math.min(bw/im.naturalWidth,bh/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;
    g.save();g.globalAlpha*=Math.min(1,a);g.translate(x,y);if(rot)g.rotate(rot);if(face<0)g.scale(-1,1);
    g.drawImage(im,-ax*w,-ay*h,w,h);g.restore();return true;
  }
  function glow(g,x,y,w,h,a,col){
    if(a<=0)return;
    g.save();g.globalAlpha*=a;g.translate(x,y);g.scale(w,h);
    const lg=g.createRadialGradient(0,0,0,0,0,1);lg.addColorStop(0,col);lg.addColorStop(1,'transparent');
    g.fillStyle=lg;g.fillRect(-1,-1,2,2);g.restore();
  }
  function guide(g,x,y,rx,ry,color,a,dash=[4,4]){
    if(a<=0)return;
    g.save();g.globalAlpha*=a;g.strokeStyle=color;g.lineWidth=1.2;g.setLineDash(dash);g.beginPath();
    g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.stroke();g.restore();
  }
  function poseArt(g,key,x,y,h,a=1,rot=0,d=1){
    return painted(g,key,x,y,190,h,a,rot,d,foot[key],.993);
  }
  function pose(g,p){
    const t=p.t||0;let key,h=115,rot=0,x=0,y=0;
    if(p.state==='ult'){
      key=t<16?'pose-wind':t<48?'pose-quill':'pose-bow';
      rot=t<16?-.07+.10*lift(t,1,15):t<48?.04*lift(t,16,40):-.055*(1-lift(t,49,74));
      h=t>=48?102:111;
    }else if(p.state==='cast'){
      switch(p.cast){
        case 'skexit': key='pose-exit';rot=-.15+.12*lift(t,2,15);h=117;y=-4*Math.sin(Math.PI*unit(t,2,15));break;
        case 'sktongue': key='pose-quill';rot=-.10+.16*lift(t,1,7)-.04*lift(t,11,18);h=103;x=4*lift(t,4,12);break;
        case 'sktempest': key='pose-wind';rot=-.12+.18*lift(t,2,8)-.06*lift(t,10,16);h=116;break;
        case 'skbe': key=t<9?'pose-coin':'pose-flick';h=t<9?116:103;
          rot=t<9?-.05+lift(t,2,8)*.08:.11*lift(t,9,13)-.12*lift(t,17,29);break;
      }
    }
    return key?poseArt(g,key,x,y,h,1,rot):false;
  }
  function clipToStreet(g){g.beginPath();g.rect(0,GT,W,GB-GT);g.clip();}
  function onEllipse(dx,dy,rx,ry){return (dx/rx)**2+(dy/ry)**2<=1;}
  function route(e,m){
    if(!m)return undefined; // ordinary F takes its native roll, independently for each target
    if(e.z>blocking.air)return null;
    const dx=(e.x-m.x)*m.d,dy=e.y-m.y;
    if(onEllipse(dx-blocking.offset,dy,blocking.width,blocking.depth))return 1;
    if(onEllipse(dx+blocking.offset,dy,blocking.width,blocking.depth))return 0;
    return onEllipse(dx,dy,blocking.neutralWidth,blocking.neutralDepth)?undefined:null;
  }
  function stance(p,t){
    if(t!==1)return;
    const h=p.inp?.held;
    p.skBlocking=h?.down&&!h?.up?{x:p.x,y:p.y,d:p.face<0?-1:1,cast:p.castF}:null;
    if(p.skBlocking){
      const m=p.skBlocking;
      hkFx({kind:'spot',by:p,x:m.x,y:m.y,a:2,b:m.d,life:22,tick:o=>{if(o.t<12&&(p.state!=='cast'||p.cast!=='skbe'||m.cast!==p.castF))o.dead=true;}});
      sfx('sk-tape');
    }
    hkFx({kind:'spot',by:p,x:p.x,y:p.y,z:p.z,a:3,b:p.face,life:19,
      tick:o=>{if(o.t<12&&(p.state!=='cast'||p.cast!=='skbe'))o.dead=true;}});
  }
  function push(p,a,x,y,opts={}){return hkFx({kind:'spot',by:p,x,y,a,life:24,...opts});}
  function bear(g,o){
    const t=o.t,d=Math.sign(o.a)||1;
    const key=t>=53&&o.b>=3?'bear-brake':Math.floor(t/4)%2?'bear-step':'bear-run';
    const lift=key==='bear-brake'?0:2*Math.sin(t*Math.PI/4)**2;
    glow(g,o.x-d*15,o.y,64,17,.30,'#6b3a32');
    return painted(g,key,o.x,o.y-lift,132,83,Math.min(1,.62+t*.13),0,d,.61,.96);
  }
  function quill(g,o){
    const t=o.t,d=Math.sign(o.a)||1,y=o.y-o.z,a=Math.min(1,.58+.15*t);
    if(t>1)painted(g,'quill',o.x-24*d,y+2,57,21,.18,Math.sin(t*.26)*.08,d,.68);
    return painted(g,'quill',o.x-12*d,y,76,28,a,Math.sin(t*.26)*.055,d,.50);
  }
  function insult(g,o){
    const e=o.tg;if(e&&!live(e))return true;
    const d=(e?.face||1)*-1,a=fade(o,4,13);
    const x=(e?.x??o.x)+d*26,y=(e?.y??o.y)-(e?.z||0)-(e?.isP?53:e?fh(e)*.62:53)+2*Math.sin(o.t*.2);
    // No head billboard: the actual PvE provocation / real PvP stun rides at the flank.
    return painted(g,'insult-mark',x,y,e?.isP?31:35,28,a*.95,d*.17,d);
  }
  function tempest(g,o){
    const p=o.by,x=p?.x??o.x,y=(p?.y??o.y)-(p?.z??0),t=o.t,d=Math.sign(p?.face)||1;
    const a=fade(o,7,17),sway=(t%31)/31;
    let drawn=false;
    g.save();g.beginPath();g.rect(x-164,y-127,328,168);g.clip();
    glow(g,x,y+2,139,43,.25*a,'#a1d6cd');
    for(const side of [-1,1]){
      const flutter=3*Math.sin(t*.12+side*2.6);
      drawn=painted(g,side<0?'wind-left':'wind-right',x+side*(78+sway*7),y-25+flutter,137,96,
        a*(.68+.15*Math.cos(t*.09+side)),side*.08*Math.cos(t*.10))||drawn;
      // Loose page relief at the edge; the two curved banks never pass over the central model.
      painted(g,'paper',x+side*(103-sway*15),y-26-sway*53,61,47,a*.27*(1-sway),d*sway*.2,side);
    }
    g.restore();
    guide(g,x,p?.y??o.y,130,130/1.6,'#b2ded3',a*.36,[10,12]);
    return drawn;
  }
  function tape(g,o){
    if(o.t>12)return true; // art retracts on the exact decision frame; outcome has its own state.
    const a=.84+.13*unit(o.t,0,7),d=Math.sign(o.b)||1,x=o.x,y=o.y,m=blocking;
    g.save();clipToStreet(g);
    for(const side of [-1,1]){
      const cx=x+side*d*m.offset,ink=side>0?warm:cold;
      const gla=side>0?'#ffe5a6':'#9fe1d9';
      glow(g,cx,y,m.width,m.depth,a*.31,gla);
      guide(g,cx,y,m.width,m.depth,ink,a*.85,side>0?[7,3]:[2,4]);
      painted(g,'stage-tape',cx,y+1,102,12,a*.91,0,side*d);
      painted(g,side>0?'coin-head':'coin-tail',cx,y,23,23,a*.96,.08*d);
    }
    guide(g,x,y,m.neutralWidth,m.neutralDepth,'#f2ead4',a*.61,[2,4]);
    g.restore();return true;
  }
  function coin(g,x,y,t,d,a,sz=27){
    const roll=t*3.5*Math.PI,spin=Math.cos(roll);
    // The two actual engravings alternate in perspective as the metal turns.
    return painted(g,spin>=0?'coin-head':'coin-tail',x,y,sz*(.2+.8*Math.abs(spin)),sz,a,d*t*.57,d);
  }
  function payoff(g,o){
    const f=unit(o.t,1,19),a=fade(o,2,14),h=o.a===1,d=o.b===-1?-1:1;
    const x=o.x,y=o.y,mark=h?'comedy':'tragedy';
    if(h){
      glow(g,x,y,55,45,a*.32,warm);
      painted(g,'paper',x+d*f*11,y+4,78+f*21,52+f*10,a*.83,f*.15,d);
    }else{
      painted(g,'wind-right',x,y+24,80+f*13,36,a*.57,-.19,d);
      glow(g,x,y+3,47,39,a*.27,cold);
    }
    return painted(g,mark,x+d*f*9,y-4-f*12,(h?61:58)+f*7,64,a,.12*d*(1-f),d);
  }
  function stages(g,o){
    const t=o.t,x=o.x,y=o.y,z=o.z||0,d=Math.sign(o.b)||1,a=fade(o),f=unit(t,0,o.life);
    switch(o.a){
      case 0: { // actual U contact. Native spotlight point is anchored to the feet on that step.
        const bright=Math.min(1,.6+t*.18,Math.max(0,(o.life-t)/9));
        glow(g,x,y+1,48,15,bright*.71,warm);
        painted(g,'spotlight',x-d*19,y+4,144,125,bright*.68,0,d,.63,.96);
        painted(g,'paper',x,y-35,87+f*29,72+f*13,bright*.89,.32*d,d);
        return true;
      }
      case 1: { // U role call follows only the actually queued foe until its slot fires.
        const q=o.tg;if(q&&!live(q))return true;const xx=q?.x??x,yy=q?.y??y;
        guide(g,xx,yy,39,14,warm,.71,[5,4]);
        painted(g,'stage-tape',xx,yy+8,72,12,.75,0,d);
        return true;
      }
      case 2:return tape(g,o);
      case 3: { // native F follow-through. The held coin is baked into its different earlier pose.
        if(t<7)return true;
        const u=unit(t,7,17),yy=y-z-73-24*Math.sin(Math.PI*u)+13*u;
        coin(g,x+d*(46+39*u),yy,u,d,a,25);
        return true;
      }
      case 4: { // Q exit wing: at the old actor position, never a persistent blocking wall.
        painted(g,'curtain',x-d*(13+23*f),y-40,57,83,a*.81,-d*(.1+f*.41),d);
        painted(g,'paper',x-d*(13+31*f),y-33,80+f*31,66,a*.69,-d*f*.32,d);
        return true;
      }
      case 5: // Actual projectile intercepted by R, not a bonus source.
        painted(g,'paper',x,y-z,42+f*13,37,a*.94,d*f*.6,d);
        glow(g,x,y-z,27,25,a*.29,'#c8e8db');return true;
      case 6: // genuine act transition; carry it away from the health tag
        painted(g,'folio',x-d*(29+18*f),y-30-14*f,53,58,a,.11*d,d);
        painted(g,'paper',x-d*35,y-47,73+f*13,55,a*.39,.18*d,d);return true;
      case 7: // PVE III real lightning point; the discharge has no extra damage of its own
        painted(g,'spotlight',x-d*14,y-5,79,119,a*.53,0,d,.65,.99);
        painted(g,'wind-right',x,y-22,64,42,a*.67,d*.38,d);return true;
      case 8: // real contact thump / roar anchors to exact traveled body point
        painted(g,'paper',x,y-(o.r?21:34),o.r?151:68,o.r?75:58,a*.84,d*.13,d);
        if(o.r)guide(g,x,y,130,130/1.6,warm,a*.60,[9,7]);
        return true;
      default:return false;
    }
  }
  function legsOfStage(g,open,alpha){
    // The lower edge never reaches the fighters' tag strip.
    for(const d of [-1,1]){
      const x=d<0?25-open*124:W-25+open*124;
      painted(g,'curtain',x,157,302,325,alpha,0,d<0?1:-1);
      const wx=d<0?29:W-29,wy=95;
      painted(g,'windlass',wx,wy,64,63,alpha*.65,0,d<0?1:-1);
    }
    for(let i=0;i<3;i++)painted(g,'footlights',W*(.18+.32*i),H-19,213,44,alpha*.86,0,1);
  }
  function runStage(p,T,t){
    const a=Math.min(.84,unit(t,2,12),Math.max(0,(ultDur(p)-t)/14));if(!a)return;
    const u=lift(t,2,40);
    legsOfStage(ctx,.26+.61*u,a);
    if(t<42){
      const f=unit(t,3,42),d=p.face||1;
      painted(ctx,'folio',p.x-d*(49+27*f),p.y-p.z-29,57,67,a*.93,-d*.16,d);
      painted(ctx,'paper',p.x+d*29,p.y-p.z-79,137,96,a*.59,d*(f*.41-.27),d);
    }
  }
  function local(p,cue,g){
    const t=cue.progress,d=p.face||1,x=p.x,y=p.y-p.z,a=Math.min(1,.46+t*10,(1-t)*8+.17);
    const u=lift(t,.48,.94),wave=cue.reducedMotion?0:Math.sin(u*Math.PI);
    painted(g,'folio',x-d*(68-8*t),y-33,51,63,a*.83,-d*(.18-.13*t),d);
    // Local lamps, conductor/coin only. The base renderer already poses the same caster at the same position.
    painted(g,'footlights',x+d*8,y+17,146,37,a*.57,0,d);
    if(t>.67){
      const cx=x+d*(49+47*u),cy=y-82-28*wave+12*u;

      coin(g,cx,cy,u,d,a,31);
    }
    return true;
  }
  function cinematic(p,cue,g){
    if(cue.slot==='beam')return local(p,cue,g);
    const t=cue.progress,red=cue.reducedMotion,a=Math.min(1,.37+t*7,(1-t)*7+.22);
    const open=red?.88:lift(t,.06,.75)*.81+.12,dir=p.face||1,x=p.x,y=p.y-p.z;
    // U only: an illuminated stage, visibly separate from F's local object. No large opaque foreground over the arena.
    g.fillStyle='rgba(29,11,25,'+(.28*a)+')';g.fillRect(0,0,W,H);
    legsOfStage(g,open,a*.93);
    const lead=x-dir*(29+45*lift(t,.16,.62));
    painted(g,'spotlight',lead,y+7,257,242,a*.67,0,dir,.63,.98);
    painted(g,'folio',x-dir*74,y-35,67,82,a*.90,-dir*.17,dir);

    if(t>.37&&!red){
      const u=lift(t,.37,.89);
      painted(g,'paper',x+dir*(38+44*u),y-66-38*u,118+40*u,84+19*u,a*.86*(1-u*.51),dir*(.08+u*.24),dir);
    }
    return true;
  }
  function cueActor(p,cue){
    if(cue?.slot!=='ult'||cue.player!==p.idx||cue.uid!==p.uid||!art['pose-bow'].naturalWidth)return p;
    const u=cue.progress,t=u<.40?4+u*25:u<.69?16+(u-.40)*81:49+(u-.69)*61;
    return {...p,state:'ult',t,vx:0,vy:0,lean:0,spinA:0,inv:0};
  }
  function introU(){
    tone('triangle',115,63,.33,.12,0,.40);
    noise(.42,.07,500,.76,'bandpass',.13,.55,350);
    for(const [f,i] of [[196,0],[262,1],[294,2],[392,3]])tone('sine',f,f,.59+i*.05,.071,.20+i*.101,.71,.026);
    tone('triangle',110,67,.45,.14,.62,.65);
  }
  function introF(){
    tone('triangle',280,225,.09,.08,.01,.19);
    for(let i=0;i<4;i++)tone(i===3?'triangle':'sine',1320+i*440,1120+i*260,.16,.075-i*.009,.24+.123*i,.40);
    noise(.10,.051,1120,1.45,'bandpass',.72,.2);
  }
  cinematic.sound=(cue)=>{if(AC)(cue.slot==='beam'?introF:introU)();};
  function install(){
    if(typeof CINE_PROFILE!=='undefined'){
      CINE_PROFILE.shakespeare={beam:1.02,ult:1.95};
      CINE_ART.shakespeare=cinematic;
      CINE_F_LOCAL.shakespeare=local;
    }
    HERO_ACT_POSE.shakespeare=p=>pose(ctx,p);
    Object.assign(HERO_SFX,{
      sk_skexit:()=>noise(.14,.10,1000,1.1,'bandpass',0,.22,390),
      'sk-bear':()=>{tone('triangle',139,52,.24,.14,0,.12);noise(.23,.095,372,1.15,'bandpass',.012,.22,207);},
      'sk-roar':()=>{noise(.37,.14,262,1.7,'bandpass',0,.33,158);tone('sawtooth',81,54,.37,.071,0,.41,.027);},
      sk_sktongue:()=>noise(.074,.084,4300,1.9,'highpass',0,.12,2400),
      'sk-quill-light':()=>{tone('triangle',606,296,.09,.129);noise(.07,.125,2600,1.15,'bandpass',0,.10,980);},
      'sk-quill-heavy':()=>{tone('triangle',325,106,.15,.211);noise(.105,.17,1790,1.16,'bandpass',0,.12,620);},
      'sk-quill':()=>{tone('triangle',1290,370,.17,.09,0,.34);noise(.09,.095,2230,1.5,'bandpass',0,.24,1040);},
      'sk-insult':()=>{tone('triangle',530,308,.12,.06,0,.24);tone('triangle',664,339,.12,.06,.085,.18);},
      sk_sktempest:()=>noise(.20,.13,820,1.6,'bandpass',0,.29,1600),
      'sk-wind':()=>{noise(.42,.17,1040,1.38,'bandpass',0,.52,420);tone('sine',93,71,.36,.09,0,.42,.025);},
      'sk-tear':()=>noise(.087,.105,3300,1.6,'bandpass',0,.15,1200),
      sk_skbe:()=>tone('triangle',1438,936,.17,.10,.015,.38),
      'sk-tape':()=>noise(.09,.10,1830,1.24,'bandpass',0,.09,325),
      'sk-heads':()=>{tone('triangle',235,100,.19,.15,0,.37);tone('sine',1850,960,.21,.09,0,.50);},
      'sk-tails':()=>{tone('sine',312,161,.32,.105,0,.55);tone('triangle',403,233,.28,.071,.063,.56);},
      'sk-curtain-rise':()=>{tone('triangle',114,69,.33,.10,0,.38);noise(.43,.105,516,1.73,'bandpass',0,.45,367);},
      'sk-lantern':()=>{tone('sine',971,530,.14,.10,0,.41);tone('triangle',165,71,.25,.11,.09,.54);},
      'sk-act':()=>{tone('triangle',587,440,.13,.07,0,.36);tone('sine',698,659,.19,.069,.071,.35);}
    });
  }
  return {ready:fxArtReady,warmBasics,basicPose,directive,route,stance,cueActor,push,bear,quill,insult,tempest,payoff,stages,runStage,install};
})();
