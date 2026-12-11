'use strict';
const NAIWA_ART=(()=>{
  const a={};
  for(const k of ['pose-squat','pose-hop','pose-land','pose-tongue','pose-pour','pose-drink','pose-inhale','pose-throat','pose-croak','pose-reach','pose-lift','pose-flood',
    'landing','milk-shell','tongue-shaft','tongue-tip','dribble','foam','foam-bind','milk-drop','air-ridge','air-trail','flood','cascade','bottle','cork','pool']){
    const im=new Image();im.decoding='async';im.src='fx/naiwa-v2-'+k+'.webp';a[k]=im;
  }
  const M={pool:1,launch:2,land:3,shield:4,spill:5,pin:6,drink:7,heal:8};
  const lim=t=>Math.max(0,Math.min(1,t)),u=(t,a,b)=>lim((t-a)/(b-a));
  const ease=(t,a,b)=>{const k=u(t,a,b);return k*k*(3-2*k);};
  const snap=(o,i=3,j=10)=>Math.min(lim(o.t/i),lim((o.life-o.t)/j));
  let loaded=false;
  const ready=()=>loaded||(loaded=Object.values(a).every(im=>im.naturalWidth>0));
  const sign=(n,d=1)=>Math.sign(n)||d;
  function fit(g,k,x,y,w,h,alpha=1,d=1,rot=0,ax=.5,ay=.5){
    const im=a[k];if(!im?.naturalWidth||alpha<=0||w<=0||h<=0)return false;
    const c=Math.min(w/im.naturalWidth,h/im.naturalHeight),ww=im.naturalWidth*c,hh=im.naturalHeight*c;
    g.save();g.globalAlpha*=lim(alpha);g.translate(x,y);if(rot)g.rotate(rot);if(d<0)g.scale(-1,1);
    g.drawImage(im,-ax*ww,-ay*hh,ww,hh);g.restore();return true;
  }
  const bodyMap={
    'pose-squat':[.48,83],'pose-hop':[.49,89],'pose-land':[.48,82],'pose-tongue':[.53,105],
    'pose-pour':[.49,104],'pose-drink':[.49,115],'pose-inhale':[.47,112],'pose-throat':[.49,116],
    'pose-croak':[.50,114],'pose-reach':[.51,99],'pose-lift':[.49,114],'pose-flood':[.49,112]
  };
  function frog(g,k,x=0,y=0,rot=0){
    const [ax,h]=bodyMap[k];return fit(g,k,x,y,172,h,1,1,rot,ax,.992);
  }
  const basicKeys={L1:'tap',L2:'cross',L3:'sweep',H:'heavy',HC:'heavy'};
  const basicMeta={tap:[.43,114],cross:[.47,112],sweep:[.48,114],heavy:[.47,104]};
  const basicImages={};let basicWarm;
  function warmBasics(){
    if(!basicWarm){
      for(const k of Object.keys(basicMeta)){
        const im=new Image();im.decoding='async';im.src='spr/naiwa-basic-'+k+'.webp';basicImages[k]=im;
      }
      basicWarm=Promise.allSettled(Object.values(basicImages).map(im=>im.decode()));
    }
    return basicWarm;
  }
  function basicKey(p){
    const k=p.state==='atk'&&!p.atk?.air?basicKeys[p.atk?.id]:null;
    return k&&basicImages[k]?.naturalWidth?k:null;
  }
  function basicPose(g,p,k){
    if(p.t<p.atk.a0&&frog(g,'pose-inhale'))return true;
    if(p.t>p.atk.a1+5&&frog(g,'pose-land'))return true;
    const im=basicImages[k],[anchor,h]=basicMeta[k],w=h*im.naturalWidth/im.naturalHeight;
    g.drawImage(im,-w*anchor,-h,w,h);return true;
  }
  function basicTrail(g,p,k){
    const {a0,a1}=p.atk,t=p.t;if(t<a0||t>a1+2)return;
    const hi=k==='heavy',x=p.x+p.face*(hi?59:47),y=p.y-p.z-(hi?52:69);
    fit(g,'milk-drop',x,y,hi?53:34,hi?37:29,.39*(1-u(t,a0,a1+3)),p.face,k==='sweep' ? .29 : 0);
  }
  function own(o,p){return o.by===p||o.by?.uid===p.uid&&o.by.idx===p.idx;}
  const has=(p,n)=>G.hk?.some(o=>o.kind==='milk'&&o.a===n&&!o.dead&&own(o,p));
  function ownsShell(target){
    return ready()&&target.barrier>0&&G.hk?.some(o=>o.kind==='milk'&&o.a===M.shield&&o.tg===target&&!o.dead);
  }
  function cueActor(p,c){
    if(!c||c.player!==p.idx||c.uid!==p.uid)return p;
    return {...p,fgCue:c,state:c.slot==='ult'?'ult':'cast',cast:c.slot==='beam'?c.skill:p.cast,t:1,
      inv:0,lean:0,spinA:0,vx:0,vy:0,kfKey:undefined,kfFrom:undefined,kfAt:-9999};
  }
  function bottle(g,phase,x=0,y=0,alpha=1){
    if(phase==='reach')return fit(g,'bottle',x+30,y-46,58,66,alpha,1,-.22,.54,.55);
    if(phase==='lift')return fit(g,'bottle',x+42,y-91,67,86,alpha,1,-.14,.55,.55);
    return fit(g,'bottle',x+47,y-97,73,91,alpha,1,1.07,.56,.48);
  }
  function mouthFor(p){return [p.x+(p.face||1)*44,p.y-p.z-88];}
  function pose(g,p){
    if(p.hp<=0)return false;
    const t=p.t||0,c=p.fgCue;let key='',phase='',r=0,y=0;
    if(c){
      const t=c.progress;
      if(c.slot==='beam'){
        key=t<.33?'pose-inhale':t<.87?'pose-throat':'pose-croak';
        r=c.reducedMotion?0:-.06*ease(t,.04,.6)+.10*ease(t,.76,1);
      }else{
        phase=t<.31?'reach':t<.68?'lift':'flood';
        key='pose-'+phase;
      }
    }else if(p.state==='ult'){
      const floodAt=G.pvp ? HULT.naiwa.pvpStage.fireAt : 39;
      const liftAt=G.pvp ? Math.ceil(floodAt/2) : 15;
      phase=t<liftAt?'reach':t<floodAt?'lift':'flood';key='pose-'+phase;
      if(t>72){key='pose-inhale';phase='';}
    }else if(p.state==='cast'){
      switch(p.cast){
        case 'fgleap':{
          const leg=(t-4)%14;
          key=t<4?'pose-squat':p.z>0?'pose-hop':'pose-land';
          r=key==='pose-hop'?-.16+.31*lim(leg/13):0;y=t<4?3:0;break;
        }
        case 'fgtongue':key=t<3?'pose-squat':'pose-tongue';break;
        case 'fgspill':key='pose-pour';r=.04+.14*ease(t,2,8)-.17*ease(t,10,18);break;
        case 'fgcroak':key=t<6?'pose-inhale':t<14?'pose-throat':'pose-croak';break;
      }
    }else if(['idle','walk','land'].includes(p.state)&&has(p,M.drink))key='pose-drink';
    if(!key)return false;
    const yes=frog(g,key,0,y,r);
    if(yes&&phase)bottle(g,phase);
    return yes;
  }
  function wet(p,n,x,y,opts={}){return hkFx({kind:'milk',by:p,a:n,x,y,life:20,b:p.face||1,z:p.z||0,...opts});}
  function health(e){return e.hp+(e.barrier||0)+(e.tileHp||0);}
  function actual(p,e,kind,opt={}){
    return wet(p,kind,e.x,e.y,{tg:e,z:e.z||0,...opt});
  }
  function puddle(g,o){
    const r=o.r||110,ry=r/2.2,v=Math.min(.89,snap(o,11,24)),t=o.t;
    if(!v)return true;
    g.save();g.beginPath();g.ellipse(o.x,o.y,r,ry,0,0,Math.PI*2);g.clip();
    // A milky sheen beneath overlapping natural-aspect textures makes the footprint deep without stretching the paint.
    const tint=g.createRadialGradient(o.x-10,o.y-8,2,o.x,o.y,r);
    tint.addColorStop(0,'rgba(255,244,199,.37)');tint.addColorStop(.7,'rgba(255,247,224,.22)');tint.addColorStop(1,'rgba(213,193,131,.03)');
    g.globalAlpha*=v;g.fillStyle=tint;g.fillRect(o.x-r,o.y-ry,2*r,2*ry);
    for(let i=-1;i<=1;i++)fit(g,'pool',o.x+i*4,o.y+i*ry*.45,2.05*r,ry*1.32,.63-.14*Math.abs(i),i<=0?1:-1,.018*Math.sin(t*.11+i));
    const q=(t%46)/46;
    for(const d of [-1,1])fit(g,'foam',o.x+(.71-q*.13)*r*d,o.y+ry*.33*d,63+q*7,28,.48*(1-q*.63),d);
    g.restore();
    g.save();g.globalAlpha*=v*.42;g.strokeStyle='#f8efd5';g.lineWidth=1.1;g.setLineDash([5,7]);g.beginPath();
    g.ellipse(o.x,o.y,r,ry,0,0,Math.PI*2);g.stroke();g.restore();
    return true;
  }
  function milkBack(g,o){
    const x=o.x,y=o.y,d=o.b<0?-1:1,t=o.t,f=u(t,0,o.life),alpha=snap(o);
    switch(o.a){
      case M.pool:return puddle(g,o);
      case M.launch:{
        const r=o.r,k=ease(t,0,6);
        fit(g,'foam',x-d*(16+18*k),y+2,75+33*k,36,alpha*.72,d);
        if(t<13){g.save();g.globalAlpha*=alpha*.39;g.strokeStyle='#ffe9a5';g.lineWidth=1.15;g.setLineDash([5,7]);
          g.beginPath();g.ellipse(o.px,o.py,r,r*.45,0,0,Math.PI*2);g.stroke();g.restore();}
        return true;
      }
      case M.land:{
        g.save();g.beginPath();g.ellipse(x,y,o.r,o.r*.56,0,0,Math.PI*2);g.clip();
        fit(g,'pool',x,y,o.r*2,o.r*.83,alpha*.58,1);fit(g,'foam',x,y+4,o.r*1.74,34,alpha*.63,d);
        g.restore();return true;
      }
      default:return o.a>0;
    }
  }
  function milkFront(g,o){
    if(o.a===M.pool||o.a===M.launch)return;
    const p=o.by,t=o.t,d=o.b<0?-1:1,x=o.tg?.x??o.x,y=(o.tg?.y??o.y)-(o.tg?.z??0),alpha=snap(o,2,10),f=u(t,0,o.life);
    switch(o.a){
      case M.land:fit(g,'landing',o.x,o.y-12-f*17,o.r*(from(.76,1.92,ease(t,0,7))),74+16*f,alpha*.86,d);break;
      case M.shield:if(o.tg&&!(o.tg.barrier>0))break;fit(g,'milk-shell',x,y-44,86,95,alpha*(.48+.28*lim((o.tg?.barrier||3)/8)),d,.10*d);break;
      case M.spill:{
        const cx=p?.x??o.px,cy=(p?.y??o.py)-(p?.z??o.z);
        const ax=cx+d*28,ay=cy-51;
        const wx=x-ax,wy=o.y-ay;
        fit(g,'dribble',ax,ay,Math.max(58,wx*d+24),Math.max(53,wy+7),alpha*.96,d,-d*.08,.16,.07);
        fit(g,'foam',x,o.y+4,68+28*f,34,alpha*.68,d);
        break;
      }
      case M.pin:if(o.tg&&!(NET.role==='guest'?o.tg.netStatus&STATUS_FX.root:pinned(o.tg)))break;fit(g,'foam-bind',x,y-6,79,48,alpha*.82,d);break;
      case M.drink:fit(g,'milk-drop',x+(p?.face||d)*34,y-63-22*f,54,60,alpha*.84,d);break;
      case M.heal:{
        const up=18+22*f;
        fit(g,'milk-drop',x+d*21,y-11-up,62,66,alpha*.67,d,-.43*d);
        fit(g,'foam',x,y+4,76+24*f,29,alpha*.65,d);break;
      }
    }
  }
  const from=(a,b,t)=>a+(b-a)*t;
  function shaft(g,x,y,xx,yy,w,alpha){
    const im=a['tongue-shaft'];if(!im?.naturalWidth)return;
    const L=Math.hypot(xx-x,yy-y);if(L<1)return;
    const n=Math.ceil(L/(w*4.4)),step=L/n;
    g.save();g.globalAlpha*=alpha;g.translate(x,y);g.rotate(Math.atan2(yy-y,xx-x));
    for(let i=0;i<n;i++)g.drawImage(im,i*step-(i?.8:0),-w/2,step+(i?.8:0),w);
    g.restore();
  }
  function tongue(g,o){
    const p=o.by;if(!p||!o.r)return false;
    const d=sign(o.a),t=o.t,points=o.pts||[],m=mouthFor(p),v=snap(o,1,6);
    if(v<=0)return true;
    const nodes=[m],w=10+Math.sin(Math.PI*lim(t/12))*2.8;
    if(points.length){
      const returning=ease(t,7,14);
      for(let i=0;i+1<points.length;i+=2){
        const h=points[i],k=points[i+1],e=o.tgs?.[i>>1];
        const x=e&&live(e)?e.x-d*fw(e)*.24:k[0],y=e&&live(e)?e.y-e.z-(e.isP?112:fh(e))*.62:k[1];
        if(t<5&&Math.hypot(h[0]-x,h[1]-y)>12)shaft(g,x,y,h[0],h[1],4.3,v*.34*(1-t/5));
        nodes.push([from(x,m[0],returning),from(y,m[1],returning)]);
      }
    }else{
      const span=ease(t,.15,4.4)*(1-ease(t,5,14));
      nodes.push([m[0]+d*span*Math.max(0,o.r-44),m[1]+3*Math.sin(Math.PI*span)]);
    }
    for(let i=1;i<nodes.length;i++){
      const aa=nodes[i-1],bb=nodes[i],dx=bb[0]-aa[0],dy=bb[1]-aa[1];
      const mid=[(aa[0]+bb[0])/2,(aa[1]+bb[1])/2+Math.sin(t*.58+i)*Math.min(8,Math.abs(dx)*.071)];
      shaft(g,...aa,...mid,w,v);shaft(g,...mid,...bb,w*.98,v);
      if(i===nodes.length-1)fit(g,'tongue-tip',bb[0],bb[1],29,18,v,1,Math.atan2(bb[1]-mid[1],bb[0]-mid[0]),.80);
      if(points.length&&t<7)fit(g,'milk-drop',bb[0],bb[1],22+t,24+t,v*.63,1,.15*d);
    }
    return true;
  }
  function coneGuide(g,x,y,d,r,alpha){
    g.save();g.globalAlpha*=alpha;g.strokeStyle='#ffdf84';g.lineWidth=1.4;g.setLineDash([8,7]);
    g.beginPath();g.rect(0,GT,W,GB-GT);g.clip();
    const edge=40+r*.25;
    g.beginPath();g.moveTo(x,y-40);g.lineTo(x+d*r,y-edge);g.lineTo(x+d*r,y+edge);g.lineTo(x,y+40);g.stroke();g.restore();
  }
  function croakGround(g,o){
    const d=sign(o.a),x=o.x,y=o.y,r=o.r||300,f=ease(o.t,0,10),alpha=snap(o,1,13),spread=40+r*.25;
    if(!alpha)return true;
    g.save();g.beginPath();g.moveTo(x,y-40);g.lineTo(x+d*r,y-spread);
    g.lineTo(x+d*r,y+spread);g.lineTo(x,y+40);g.closePath();g.clip();
    const front=from(73,r*.91,f);
    for(let i=-1;i<=1;i++){
      const ry=y+i*(40+front*.25)*.55,h=49+16*f-8*Math.abs(i),w=(i===0?152:124)+83*f;
      const tilt=.18*i*d,half=(w*Math.abs(Math.cos(tilt))+h*Math.abs(Math.sin(tilt)))*.5;
      fit(g,i===0?'air-ridge':'air-trail',x+d*Math.min(front-i*i*19,r-half-2),ry,w,h,alpha*(i===0?.54:.48),d,tilt);
    }
    g.restore();coneGuide(g,x,y,d,r,alpha*.48);return true;
  }
  function croak(g,o){
    if(!o.b)return false;
    const x=o.x,y=o.y,z=o.z||0,d=sign(o.a),r=o.r||300,t=o.t,alpha=snap(o,1,13);
    const f=ease(t,0,8),cx=x+d*from(66,203,f);
    g.save();g.beginPath();g.rect(d>0?x:x-r,y-z-157,r,211);g.clip();
    // A close golden harmonics front grows into two long air ridges. Never a second damage tick.
    const trail=158+137*f,ridge=164+140*f,reach=(pos,w)=>x+d*Math.min((pos-x)*d,r-w*.5-2);
    fit(g,'air-trail',reach(cx-d*27,trail),y-z-91+20*f,trail,86+63*f,alpha*.82,d);
    fit(g,'air-ridge',reach(cx+d*26,ridge),y-z-98+24*f,ridge,77+21*f,alpha*.82,d);
    fit(g,'air-ridge',x+d*(45+51*f),y-z-88+f*24,104+90*f,52,alpha*.41,d,-d*.18);
    g.restore();
    return true;
  }
  function waterBack(g,o){
    if(o.b!==1)return o.b>0;
    const a=snap(o,3,25),r=o.r||AUTO_TARGET_RANGE,t=o.t,f=ease(t,0,54),rx=r,ry=r/1.6;
    g.save();g.beginPath();g.ellipse(o.x,o.y,rx,ry,0,0,Math.PI*2);g.clip();
    g.beginPath();g.rect(0,GT,W,GB-GT);g.clip();
    g.filter='saturate(.72) brightness(1.16)';
    for(const d of [-1,1])for(let k=0;k<3;k++){
      const y=clamp(o.y+(k-1)*45,GT+8,GB-8),x=o.x+d*(52+f*(r-62)-k*29);
      fit(g,'flood',x,y-6,302+f*35,112,a*(.83-.13*k),d,.023*d);
      fit(g,'pool',x-d*114,y+10,313,48,a*.42,d);
    }
    g.restore();return true;
  }
  function waterFront(g,o){
    if(o.b!==2)return;
    const a=snap(o,2,18),t=u(o.t,0,o.life),d=sign(o.a),x=o.x,y=o.y-o.z;
    fit(g,'flood',x+d*21*t,y-20-11*t,135+43*t,82+24*t,a*.80,d,.11*d);
    fit(g,'cascade',x,y-41-14*t,84+35*t,77+17*t,a*.96,d,.14*d);
  }
  function liveUlt(p,T,t){
    if(t<4||t>=42)return;
    const f=ease(t,14,42),d=p.face||1,x=p.x,y=p.y;
    fit(ctx,'pool',x-d*44*f,y+6,255+103*f,65,.55*f,d);
    if(t>22)fit(ctx,'flood',x+d*(41+75*f),y-12,217,84,.39*f,d);
  }
  function local(p,c,g){
    const d=p.face||1,x=p.x,y=p.y-p.z,t=c.progress,f=ease(t,.36,.98),alpha=Math.min(1,.32+t*8,(1-t)*7+.18);
    if(t>.28)fit(g,'air-ridge',x+d*(44+18*f),y-79-3*f,84+34*f,46,alpha*.76,d,.06*d);
    if(t>.68)fit(g,'air-trail',x+d*(49+16*f),y-61,97+31*f,53,alpha*.62,d,-.04*d);
    return true;
  }
  function cine(p,c,g){
    if(c.slot==='beam')return local(p,c,g);
    const t=c.progress,f=ease(t,.15,.91),a=Math.min(1,.31+t*7,(1-t)*6+.15),d=p.face||1,x=p.x,y=p.y-p.z;
    g.fillStyle='rgba(53,47,24,'+(.24*a)+')';g.fillRect(0,0,W,H);
    g.save();g.filter='saturate(.60) brightness(1.17)';
    for(const lane of [-1,1]){
      fit(g,'flood',x+lane*(89+177*f),y-12+lane*11,334+76*f,132,a*.74,lane,.03);
      fit(g,'pool',x+lane*(159+141*f),y+14+lane*24,412+42*f,76,a*.58,lane);
    }
    g.restore();return true;
  }
  function cineFront(p,c,g){
    const t=c.progress,d=p.face||1,x=p.x,y=p.y-p.z;
    if(t<.46)return;
    const v=c.reducedMotion?.62:ease(t,.46,.88),a=Math.min(1,u(t,.46,.62),(1-t)*7+.18);
    if(t<.78)fit(g,'cork',x+d*(45+34*v),y-113-(c.reducedMotion?0:34*Math.sin(v*Math.PI)),31,36,a,d,v*1.16*d);
    if(t>.59){
      fit(g,'cascade',x+d*(56+59*v),y-59,114+98*v,109+20*v,a*.93,d,.1*d);
      fit(g,'milk-drop',x+d*(74+84*v),y-58,85+12*v,79,a*.57,d,-.23*d);
    }
  }
  function croakSFX(intro=false){
    const when=intro?.52:0;
    noise(.22,.096,470,1.7,'bandpass',when,.24,203);
    for(let i=0;i<4;i++){
      tone(i===3?'triangle':'sine',118-i*7,61-i*5,.16,.105,when+i*.049,.18,.015);
      tone('triangle',235-i*20,142-i*12,.17,.043,when+i*.051,.29,.014);
    }
    if(intro)noise(.22,.083,360,1,'bandpass',.13,.21,171);
  }
  function floodSFX(intro=false){
    tone('triangle',207,86,.13,.135,intro?.31:0,.26);noise(.11,.1,1920,1,'bandpass',intro?.33:.03,.33,670);
    noise(.47,.165,850,1.2,'bandpass',intro?.46:.14,.49,340);
    for(let i=0;i<5;i++)tone('sine',591+i*55,331+i*31,.19,.052,intro?.51+i*.112:.12+i*.069,.57,.022);
  }
  cine.sound=c=>{if(AC)(c.slot==='beam'?croakSFX:floodSFX)(true);};
  function install(){
    CINE_PROFILE.naiwa={beam:1.04,ult:1.97};CINE_ART.naiwa=cine;CINE_F_LOCAL.naiwa=local;
    HERO_ACT_POSE.naiwa=p=>pose(ctx,p);
    Object.assign(HERO_SFX,{
      'fg-basic-slap':()=>{noise(.073,.24,1310,1.48,'bandpass',0,.17,590);tone('triangle',183,93,.103,.15,.012,.085);},
      'fg-basic-thump':()=>{noise(.149,.34,705,.94,'bandpass',0,.22,270);tone('sine',121,41,.168,.22,.017,.16);},
      'fg-basic-guard':()=>{noise(.069,.27,2020,1.33,'bandpass',0,.12,850);tone('triangle',299,140,.12,.14,.01,.073);},
      sk_fgleap:()=>tone('sine',92,181,.12,.09,0,.14),
      'fg-hop':()=>{tone('sine',100,241,.18,.14,0,.13);noise(.09,.085,830,1,'bandpass',.04,.13,462);},
      'fg-land':()=>{tone('triangle',124,51,.22,.185,0,.18);noise(.19,.128,729,1.05,'bandpass',0,.19,313);},
      sk_fgtongue:()=>tone('sine',505,285,.112,.096,0,.13),
      'fg-tongue':()=>{tone('triangle',632,300,.094,.11,.006,.21);noise(.13,.10,1904,1.45,'bandpass',0,.18,600);tone('sine',173,349,.092,.084,.09,.26);},
      sk_fgspill:()=>tone('triangle',480,309,.102,.066,0,.19),
      'fg-spill':()=>{noise(.19,.13,645,1,'bandpass',0,.2,321);tone('sine',394,248,.18,.09,.042,.26);},
      'fg-pin':()=>tone('triangle',371,183,.13,.073,.012,.23),
      'fg-drink':()=>{tone('sine',367,191,.11,.105,0,.2);tone('sine',284,153,.15,.091,.083,.25);},
      sk_fgcroak:()=>noise(.24,.075,205,1.4,'bandpass',.04,.19,129),
      'fg-croak':()=>croakSFX(false),
      'fg-pull-cork':()=>{tone('triangle',428,271,.13,.078,.055,.24);noise(.19,.081,347,1,'bandpass',0,.24,213);},
      'fg-flood':()=>floodSFX(false)
    });
  }
  return {ready,M,wet,actual,health,pose,cueActor,milkBack,milkFront,ownsShell,tongue,croakGround,croak,waterBack,waterFront,liveUlt,cineFront,install,warmBasics,basicKey,basicPose,basicTrail};
})();
