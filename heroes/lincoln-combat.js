/* Lincoln's painted poses and combat cues. Simulation owns every target, timer and hit. */
const LINCOLN_BATTLE=(()=>{
  'use strict';
  const art={};
  const files=['stride','land','brace','chop','axe','scroll','pennant','rail'];
  for(const key of files){const im=new Image();im.decoding='async';im.src='fx/lincoln-'+key+'.webp';art[key]=im;}
  function fit(g,key,x,y,w,h,opacity=1,turn=0,face=1,feet=false){
    const im=art[key];if(!im?.naturalWidth||opacity<=0)return false;
    const scale=Math.min(w/im.naturalWidth,h/im.naturalHeight);
    w=im.naturalWidth*scale;h=im.naturalHeight*scale;
    g.save();g.globalAlpha*=opacity;g.translate(x,y);g.scale(face,1);g.rotate(turn);
    g.drawImage(im,-w*.5,feet?-h:-h*.5,w,h);g.restore();
    return true;
  }
  const brass='#c39d68', ink='#493530', paper='#f7d7a0', steel='#dce5ef', unionRed='#c98575';
  const u=(n,a,b)=>clamp((n-a)/(b-a),0,1);
  const range=(o,a=2,b=11)=>artFade(o,a,b);
  function mark(g,color,width,...p){
    g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i]);g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  function card(g,x,y,w,h,color,a){
    g.save();g.globalAlpha*=a;g.fillStyle=color;
    g.beginPath();g.moveTo(x-w*.51,y+h*.2);g.lineTo(x-w*.29,y-h*.50);g.lineTo(x+w*.52,y-h*.22);
    g.lineTo(x+w*.26,y+h*.47);g.closePath();g.fill();g.restore();
  }
  function outline(g,x,y,rx,ry,alpha,color=paper){
    g.save();g.globalAlpha*=alpha;g.strokeStyle=color;g.lineWidth=1.35;g.setLineDash([15,8]);
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.stroke();g.restore();
  }
  function landing(g,x,y,a,pose=false){
    outline(g,x,y,90,50,a*.82);
    g.save();g.translate(x,y-1);g.rotate(-.18);
    g.globalAlpha*=a;
    for(const k of [-1,1]){
      if(pose)fit(g,'rail',k*17,-2,31,13,.68,-.31*k,k);
      else fit(g,'scroll',k*13,-1,24,12,.54,.38*k,k);
    }
    g.restore();
  }
  function effect(o){
    const g=ctx, x=o.x,y=o.y,a=range(o), d=o.b<0?-1:1;
    if(!a)return;
    if(o.a===1){
      landing(g,o.px,y,a*.9); // actual Q destination, not an airborne hitbox
      if(o.t<12){
        g.save();g.globalAlpha*=a*.45;
        for(let i=0;i<3;i++){
          const tx=lerp(x,o.px,.25+i*.16);
          mark(g,paper,1.1,[tx-10*d,y],[tx,y+3],[tx-10*d,y+6]);
        }
        g.restore();
      }
    }else if(o.a===2){
      landing(g,x,y,a*.67,true);
      for(let i=0;i<8;i++){
        const t=o.t*.067, q=i%2?-1:1, z=10+i*3, dx=q*(16+z*t*1.7),dy=-Math.sin(t*Math.PI*.75)*z-(i%3)*3;
        fit(g,'rail',x+dx,y+dy,13+(i%3)*3,8,a*.76,t*q*.7,q);
      }
    }else if(o.a===3){
      const e=o.tg;
      if(!e||!live(e))return;
      const y1=e.y-e.z-6;
      g.save();g.globalAlpha*=a;
      fit(g,'scroll',e.x,y1,32,14,.94,.18,e.face||1);
      mark(g,brass,1.6,[e.x-15,y1+4],[e.x-9,y1+8],[e.x+15,y1+5]);
      g.restore();
    }else if(o.a===4||o.a===5){
      // a=4 only deflects; a=5 returns one blow to the recorded attacker.
      const sx=x+d*35, sy=y-o.z;
      g.save();g.globalAlpha*=a;
      for(let j=0;j<5;j++){
        const k=.5+o.t*.092, tx=sx+(j-2)*10*k, y1=sy-9+((j*7)%11)*2;
        mark(g,j%2?brass:steel,2,[sx,sy],[tx,y1-(j%2?14:0)]);
      }
      if(o.a===5&&o.r&&o.px!==undefined){
        const t=u(o.t,0,12), tx=lerp(sx,o.px,t), ty=lerp(sy,o.py,t), k=o.r?1:.62;
        mark(g,steel,3*k,[lerp(sx,tx,.31),lerp(sy,ty,.31)+3],[tx-d*13,ty-6],[tx,ty]);
        if(t>.67)fit(g,'axe',o.px,o.py,29,22,a*t,.42,d);
      }
      g.restore();
    }else if(o.a===6){
      const t=u(o.t,0,13), ang=.64+t*.9;
      fit(g,'axe',x,y-o.z,79,50,a*.86,ang,d);
      g.save();g.globalAlpha*=a*.86;
      mark(g,steel,2.1,[x-d*7,y-28],[x+d*4,y-9],[x+d*15,y-4]);
      for(let i=0;i<5;i++)card(g,x+(i-2)*14*t,y-16-Math.sin(t*2.9)*(10+i*6),9+i%3*3,5,brass,a*.85);
      g.restore();
    }else if(o.a===7&&o.px!==undefined){
      const l=u(o.t,0,14), mx=(x+o.px)*.5, my=Math.min(y-o.z,o.py)-29;
      g.save();g.globalAlpha*=a;
      g.beginPath();g.moveTo(x,y-o.z);g.quadraticCurveTo(mx,my,o.px,o.py);g.lineWidth=1.4;g.strokeStyle=unionRed;g.stroke();
      const wx=(1-l)*(1-l)*x+2*(1-l)*l*mx+l*l*o.px;
      const wy=(1-l)*(1-l)*(y-o.z)+2*(1-l)*l*my+l*l*o.py;
      fit(g,'pennant',wx,wy,18,12,.96,.2,d);
      if(l>.72)card(g,o.px,o.py,20,8,steel,a);
      g.restore();
    }else if(o.a===8){
      for(let i=0;i<5;i++){const dx=(i-2)*(8+o.t*3);card(g,x+dx,y-7-o.t*.69-i*3,7+i%2*4,5,paper,a*.83);}
    }
  }
  function speech(o){
    const p=o.by;if(!p||p.hp<=0)return;
    const f=range(o,9,17),d=p.face||1,x=p.x,y=p.y, h=y-p.z;
    outline(ctx,x,y,200,200/1.8,f*.67,brass);
    // The carried scroll and gold lapel, not a bubble: damage buff belongs to the caster.
    fit(ctx,'scroll',x+d*45,h-82,66,37,f,.23+Math.sin(o.t*.04)*.035,d);
    for(let i=0;i<2;i++)fit(ctx,'scroll',x+d*(78+i*23+o.t%35*.49),h-61-i*10+Math.sin(o.t*.15+i)*5,16,10,f*.42,-.24+i*.17,d);
  }
  function held(o){
    const p=o.by;if(!p||p.hp<=0)return;
    const d=p.face||1,x=p.x,y=p.y-p.z,f=range(o,6,10);
    // When another action replaces the brace pose, a small silver pin keeps the state readable.
    card(ctx,x+d*21,y-78,15,9,steel,f);
    ctx.save();ctx.globalAlpha*=f*.48;
    mark(ctx,steel,1.7,[x+d*34,y-76],[x+d*38,y-51],[x+d*29,y-46]);
    ctx.restore();
  }
  function crack(o){
    const d=o.a||1,f=range(o,1,23),x=o.x-d*20,y=o.y;
    const span=Math.min(420,d>0?W-x:x);
    if(span<=0)return;
    // Show the painted axe-split rails on the native damage frame; the ground
    // attack extent is unchanged and does not depend on the artwork.
    const g=ctx;g.save();g.translate(x,y);g.scale(d,1);g.globalAlpha*=f;
    g.beginPath();g.rect(0,-34,span,68);g.clip();
    const age=u(o.t,0,23);
    for(let i=0;i<3;i++){
      const jitter=i===1?-1:1, center=67+i*139, rise=Math.sin(age*Math.PI)*4;
      fit(g,'rail',center,4+jitter*(5+rise),154,35-i*3,1,.06*jitter,jitter);
    }
    g.restore();
  }
  function tag(o){
    const e=o.tg;if(e&&!live(e))return;
    const x=e?.x??o.x,y=e?e.y-e.z-12:o.y-12, f=range(o,5,12);
    // A quiet flag tab at the marked fighter's heel, separate from name/bars.
    fit(ctx,'pennant',x-22,y-15,30,22,f,.05);
    ctx.save();ctx.globalAlpha*=f*.7;
    mark(ctx,unionRed,1.6,[x-8,y+3],[x-3,y-1],[x+12,y+1]);
    ctx.restore();
  }
  function standing(o){
    const p=o.by;if(!p||p.hp<=0)return;
    const f=range(o,8,21),d=p.face||1,x=p.x,y=p.y-p.z;
    fit(ctx,'pennant',x-d*47,y-72,75,55,f,.042*Math.sin(o.t*.16),d);
    ctx.save();ctx.globalAlpha*=f*.72;
    mark(ctx,brass,1.3,[x-d*62,y+4],[x-d*61,y-89]);
    ctx.restore();
  }
  function activeBrace(p){
    return NET.role==='guest'?G.hk.some(o=>o.kind==='hold'&&o.by===p):p.honestT>G.frame;
  }
  function pose(p){
    const c=p.state==='cast'?p.cast:null,t=p.t||0;
    let key, turn=0, dx=0;
    if(c==='lnstride'){
      key=t<22?'stride':'land';turn=t<4?-.12:t<22?.045*Math.cos(t*.31):.035;dx=t<22?0:7;
    }else if(c==='lnaxe'&&t>=14){key='chop';dx=12;turn=-.018;}
    else if(c==='lnhonest'||(activeBrace(p)&&['idle','walk','guard'].includes(p.state))){key='brace';}
    else return false;
    return fit(ctx,key,dx,0,148,122,1,turn,1,true);
  }
  function hint(p){
    if(p.state!=='cast')return;
    const t=p.t||0,x=p.x,y=p.y,h=y-p.z,d=p.face||1;
    if(p.cast==='lnstride'&&t<4){
      const k=p.chLv||1, dest=clamp(x+d*(k>=2?340:260),40,W-40);
      landing(ctx,dest,y,(t+1)*.12);
    }else if(p.cast==='lnspeech'&&t<8){
      fit(ctx,'scroll',x+d*(22+t*2.5),h-80,30+t*4,24,t*.09,.27,d);
    }else if(p.cast==='lnaxe'&&t<14){
      const f=.26+t*.035,b=p.x+d*420;
      ctx.save();ctx.globalAlpha*=f;ctx.setLineDash([13,8]);
      mark(ctx,brass,1.4,[x,y-34],[b,y-34]);mark(ctx,brass,1.4,[x,y+34],[b,y+34]);ctx.restore();
      outline(ctx,x+d*60,y,110,110/1.6,f*.55,steel); // close blow is distinct from the long, narrow crack
      fit(ctx,'axe',x+d*17,h-114,71,48,f,-.5+t*.021,d);
    }
  }
  const heavy=a=>['H','HC','AS'].includes(a?.id);
  function basic(p){const a=p.atk;if(p.state!=='atk'||!a||p.t<a.a0||p.t>a.a1+3)return;const h=heavy(a),d=p.face||1,k=p.t-a.a0;
    fit(ctx,'axe',p.x+d*(h?52:35),p.y-p.z-(h?46:62),h?92:61,h?62:40,p.t<=a.a1?.89:.37,(h?.92:-.38+k*.24)*d,d);
  }
  return {basic,heavy,ready:()=>Object.values(art).every(im=>im.naturalWidth),fit,effect,speech,held,crack,tag,standing,pose,hint};
})();

hkKind('lincoln-detail',LINCOLN_BATTLE.effect,true);
HERO_ACT_POSE.lincoln=LINCOLN_BATTLE.pose;
HERO_SFX['lincoln-basic-light']=()=>{tone('triangle',428,298,.087,.115);noise(.058,.042,1780,1.3,'bandpass');};
HERO_SFX['lincoln-basic-heavy']=()=>{tone('sine',153,77,.19,.16);noise(.122,.072,949,1.3,'bandpass');};
HERO_SFX['lincoln-step']=()=>{tone('sine',95,46,.17,.17);noise(.10,.051,494,1,'lowpass',.012,.17);};
HERO_SFX['lincoln-paper']=()=>{noise(.13,.067,1330,2,'bandpass',0,.11,3800);tone('triangle',265,186,.14,.094,.038,.16);};
HERO_SFX['lincoln-haft']=()=>{tone('triangle',431,259,.105,.12);noise(.084,.051,1230,2,'bandpass',0,.14);};
HERO_SFX['lincoln-return']=()=>{tone('triangle',618,197,.18,.09,.052,.26);};
HERO_SFX['lincoln-split']=()=>{tone('sine',133,36,.21,.21);noise(.146,.10,563,2,'bandpass',.024,.2,179);};
HERO_SFX['lincoln-stitch']=()=>{arp([466.16,698.46],.028,.135,.095,'triangle',0,.42);};
