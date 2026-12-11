/*! Usain Bolt: genuine track equipment, cadence, splits and replay. No football or generic circles. */
const USAIN_VIS=(()=>{
  'use strict';
  const W=960,H=540,YELLOW='#ffe45a',WHITE='#fff7de',GREEN='#82e3a6',TEAL='#84d8ef',TRACK='#a44329',DARK='#1a201c';
  const images=Object.fromEntries(['block','stride','relay','pose','dip','upright'].map(k=>{const a=new Image();a.src='fx/usain-'+k+'.webp';return [k,a];}));
  const props=Object.fromEntries(['pedals','tape','rubber','baton-prop'].map(k=>{const i=new Image();i.src='fx/usain-'+k+'.webp';return [k,i];}));
  const profile=Object.freeze({beam:.81,ult:1.65});
  const cl=x=>Math.max(0,Math.min(1,x)),mix=(a,b,x)=>a+(b-a)*x;
  const ease=x=>(x=cl(x),x*x*(3-2*x)),u=(t,a,b)=>ease((t-a)/(b-a));
  const tail=(o,n=9)=>cl((o.life-o.t)/n);
  function rect(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h);}
  function ellipse(g,c,x,y,rx,ry){g.beginPath();g.ellipse(x,y,Math.max(.001,rx),Math.max(.001,ry),0,0,6.2832);g.fillStyle=c;g.fill();}
  function line(g,c,w,p){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke();}
  function poly(g,c,p){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fillStyle=c;g.fill();}
  function label(g,s,c,n,x,y,a='left'){g.font='900 '+n+'px "Bahnschrift","Segoe UI","Microsoft YaHei UI",sans-serif';g.textAlign=a;g.fillStyle=c;g.fillText(s,x,y);}
  function pose(g,k,x,y,h,d=1,a=1,r=0){
    const i=images[k];if(!i?.naturalWidth||a<=0)return false;
    const w=h*i.naturalWidth/i.naturalHeight,anchor=({block:.47,stride:.46,relay:.44,pose:.50,dip:.47,upright:.50})[k];
    g.save();g.translate(x,y);g.rotate(r);g.scale(d,1);g.globalAlpha*=a;
    g.drawImage(i,-w*anchor,-h,w,h);g.restore();return true;
  }
  function poseKey(p){
    if(!p||p.cls!=='bolt')return '';
    const t=p.t||0;
    if(p.state==='ult')return t<16?'pose':t<42?'block':Math.floor(t/3)%2?'stride':'upright';
    if(p.state==='walk'&&p.running)return Math.sin((p.cyc||0)*1.12)>.06?'stride':'upright';
    if(p.state!=='cast')return '';
    if(p.cast==='btblock'){
      const released=!!p.btGo||G.hk.some(o=>o.by===p&&o.kind==='track'&&o.r===-41);
      return released?(Math.floor(t/3)%2?'upright':'stride'):'block';
    }
    if(p.cast==='btbaton')return t<4?'upright':t<11?'relay':'pose';
    if(p.cast==='btpose')return t<3?'upright':'pose';
    if(p.cast==='btline')return t<2?'block':t<8?'dip':Math.floor(t/3)%2?'stride':'upright';
    return '';
  }
  function prop(g,k,x,y,h,d=1,a=1){
    const i=props[k];if(!i?.naturalWidth||a<=0)return false;
    const w=h*i.naturalWidth/i.naturalHeight;
    g.save();g.translate(x,y);g.scale(d,1);g.globalAlpha*=a;
    g.drawImage(i,-w*.5,-h,w,h);g.restore();return true;
  }
  function pedals(g,x,y,t,d=1){
    prop(g,'pedals',x-d*24,y+3,24,d,1);
    if(t>.7){g.save();g.globalAlpha*=(t-.7)*.7;ellipse(g,YELLOW,x-d*40,y-12,9,4);g.restore();}
  }
  function body(g,p){
    const k=poseKey(p);if(!k)return false;
    const t=p.t||0;
    if(p.state==='cast'&&p.cast==='btblock'&&k==='block')pedals(g,0,1,cl(t/40));
    return pose(g,k,k==='stride'?6:0,1,k==='block'?87:k==='dip'?103:k==='pose'?128:121,1,1,k==='stride'?.065:0);
  }
  function lanes(g,x0,x1,y,half,a=1){
    if(Math.abs(x1-x0)<2||a<=0)return;
    const x=Math.min(x0,x1),end=Math.max(x0,x1),height=half*2,im=props.rubber;
    g.save();g.globalAlpha*=a;
    if(im?.naturalWidth){
      const stride=height*im.naturalWidth/im.naturalHeight-2;
      g.save();g.beginPath();g.rect(x,y-half,end-x,height);g.clip();
      for(let k=x;k<end;k+=stride)g.drawImage(im,k,y-half,stride+2,height);
      g.restore();
    }
    // Hairline rails mark the chosen material strip; separate guide ticks show hit depth.
    line(g,'rgba(250,239,181,.74)',1,[x,y-half,end,y-half]);
    line(g,'rgba(250,239,181,.63)',1,[x,y+half,end,y+half]);
    g.restore();
  }
  function raceTape(g,x,y,h,d,a){prop(g,'tape',x-d*6,y+3,h,d,a);}
  function guide(g,x0,x1,y,half,a){
    const from=Math.min(x0,x1),to=Math.max(x0,x1);
    g.save();g.globalAlpha*=a;
    for(let x=from;x<to;x+=15){
      line(g,WHITE,1,[x,y-half,Math.min(to,x+5),y-half]);
      line(g,WHITE,1,[x,y+half,Math.min(to,x+5),y+half]);
    }
    g.restore();
  }
  function trackDash(g,o){
    const x=o.x,xx=o.px??o.x,y=o.y,d=o.a||1,a=tail(o,8);
    g.save();g.globalAlpha*=a;
    lanes(g,x,xx,y,16,.74);guide(g,x,xx,y,46,.46);
    pedals(g,x,y,1,d);
    if(o.r===-46){
      if(o.b===1){
        raceTape(g,xx,y,46,d,.89);
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6, x=xx+Math.cos(a)*160, yy=y+Math.sin(a)*(160/1.8);
          line(g,WHITE,1.3,[x,yy,x-Math.cos(a)*8,yy-Math.sin(a)*5]);
        }
      }
      for(const [ax,ay] of o.pts||[]){
        const b=u(o.t,0,9),h=22+b*13;
        line(g,YELLOW,2.6,[ax-d*(10+18*b),ay-13,ax,ay-24,ax+d*11,ay-h]);
        line(g,WHITE,1.4,[ax-d*7,ay-7,ax+d*8,ay-18]);
      }
    }
    else{
      for(let i=1;i<4;i++){
        const q=i/4,xx0=mix(x,xx,q),yy=y-(i%2?14:12);
        line(g,i%2?GREEN:YELLOW,1.4,[xx0-7*d,yy,xx0,yy-6,xx0+5*d,yy]);
      }
    }
    g.restore();
  }
  function laneMeter(g,o){
    const p=o.by;
    if(!p||p.hp<=0||o.b<=0)return;
    const v=cl(o.b/120),d=o.a||p.face||1,xx=p.x, y=o.y;
    g.save();g.globalAlpha*=.40+.49*v;
    const from=d>0?Math.max(40,xx-50):Math.min(W-40,xx+50),to=d>0?Math.min(W-40,xx+124):Math.max(40,xx-124);
    lanes(g,from,to,y,18,.61);
    for(let i=0;i<6;i++){
      const k=xx-19+i*7;
      rect(g,'rgba(16,20,20,.81)',k,p.y+9,6,4);
      if((i+1)/6<=v+.10)rect(g,v>=.99?GREEN:YELLOW,k,p.y+9,6,3);
    }
    if(v>.96)line(g,WHITE,1.5,[xx-23,p.y+15,xx+24,p.y+15]);
    g.restore();
  }
  function relayTrail(g,o){
    const t=u(o.t,0,10),d=o.a||1,a=tail(o,11),y=o.y-52,xx=o.px??o.x,yy=(o.py??o.y)-50;
    g.save();g.globalAlpha*=a;
    for(let i=0;i<4;i++){
      const w=(i+1)/4,z=lerpSafe(o.x,xx,w),qy=lerpSafe(y,yy,w);
      line(g,i%2?GREEN:YELLOW,1.7,[z-11*d,qy-6,z+4*d,qy,z-11*d,qy+5]);
    }
    if(o.pts?.[0]){const[x,y]=o.pts[0];line(g,WHITE,2,[x-d*(21+17*t),y-9,x+d*4,y-11,x+d*(10+6*t),y-19]);}
    g.restore();
  }
  const lerpSafe=(a,b,w)=>mix(a,b,w);
  function baton(g,o){
    const d=Math.sign(o.vx||o.a)||1,x=o.x,y=o.y-o.z,spin=o.t*.16;
    g.save();g.translate(x,y);g.rotate((d<0?Math.PI:0)+Math.sin(spin)*.28);
    prop(g,'baton-prop',0,5,14,1,tail(o,5));g.restore();
  }
  function supportPose(g,o){
    const p=o.by;
    if(!p||p.hp<=0)return;
    const x=p.x,y=p.y-p.z,t=cl(o.t/o.life),d=p.face||1;
    g.save();g.globalAlpha*=tail(o,13);
    rect(g,'rgba(18,29,24,.78)',x-22,y-126,44,8);
    rect(g,YELLOW,x-18,y-124,36*(1-t),2);
    poly(g,'rgba(255,241,112,.54)',[x+d*7,y-96,x+d*26,y-122,x+d*45,y-126,x+d*27,y-121,x+d*35,y-120]);
    if(t<.14)line(g,WHITE,1.5,[x-12*d,y-74,x+d*4,y-93,x+d*17,y-99]);
    g.restore();
  }
  function counter(g,o){
    const t=u(o.t,0,10),d=o.a||1,x=o.x,y=o.y;
    g.save();g.globalAlpha*=tail(o,9);
    poly(g,'rgba(255,223,80,.8)',[x-d*43,y-16,x-d*8,y-3,x+d*10,y-14,x+d*30,y-17,x+d*2,y+2,x-d*21,y+1]);
    line(g,WHITE,2,[x-d*23,y-18,x-d*8,y-13,x+d*11,y-18,x+d*(29+12*t),y-17]);
    g.restore();
  }
  function trackU(g,o){
    const x=o.x,xx=o.px??x,y=o.y,a=tail(o,13),d=o.a||1;
    g.save();g.globalAlpha*=a;
    lanes(g,x,xx,y,20,.70);
    if(o.z>0)raceTape(g,xx,y,46,d,.88);
    for(const [tx,ty] of o.pts||[]){
      line(g,YELLOW,2,[tx-11,ty-8,tx,ty-15,tx+13,ty-11]);
      rect(g,WHITE,tx-3,ty-21,7,3);
    }
    if(o.b>0){
      rect(g,'#253229',xx-d*14-10,y-65,25,15);
      label(g,String(o.b),WHITE,11,xx-d*14+2,y-54,'center');
    }
    g.restore();
  }
  function track(g,o){
    if(o.r===-41||o.r===-46){trackDash(g,o);return;}
    if(o.r===-42){laneMeter(g,o);return;}
    if(o.r===-43){relayTrail(g,o);return;}
    if(o.r===-45){counter(g,o);return;}
    if(o.r===-47){trackU(g,o);return;}
    lanes(g,o.x-o.r,o.x+o.r,o.y,34,tail(o,12)*.72);
    for(let i=0;i<6;i++){
      const x=o.x-o.r+o.r*(i+1)/3.4,y=o.y-7+i%3*8;
      line(g,YELLOW,1.4,[x-8,y-2,x,y-6,x-3,y-2,x+5,y]);
    }
  }
  function local(p,c,g){
    const t=c.progress,a=u(t,0,.16)*(1-u(t,.86,1));if(!a)return;
    const x=p.x,y=p.y,z=p.z||0,d=p.face||1,limit=d>0?W-40:40;
    const lineEnd=d>0?Math.min(limit,x+176):Math.max(limit,x-176);
    g.save();g.globalAlpha*=a;
    lanes(g,x,lineEnd,y,23,.57+.14*t);guide(g,x,lineEnd,y,46,.50);
    pedals(g,x,y,t,d);
    // Tape only at the actual edge; directional slices are a preview of travel, not a fake finish.
    if(Math.abs(x-limit)<=176)line(g,WHITE,2,[limit,y-40,limit,y+40]);
    for(let i=0;i<3;i++){
      const q=(i+1)/4,xx=mix(x,lineEnd,q);
      line(g,q<t?YELLOW:WHITE,1.6,[xx-8*d,y-12,xx,y-8,xx-8*d,y-5]);
    }
    g.restore();
  }
  function raceWorld(g,p,t){
    if(t>=42)return;
    const y=p.y-p.z,d=p.face||1,q=u(t,0,16);
    g.save();g.globalAlpha*=.70*q;
    pedals(g,p.x,y,q,d);
    for(let i=0;i<3;i++){
      const x=p.x-19+i*15;
      rect(g,'#1d2721',x,y-132,12,9);
      if((i+1)*.20<=q)rect(g,i<2?YELLOW:GREEN,x+1,y-131,10,6);
    }
    g.restore();
  }
  function stadium(p,c,g){
    const t=c.progress,a=u(t,0,.09)*(1-u(t,.86,1));if(a<=0)return;
    g.save();g.globalAlpha*=a;
    const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#171c2b');bg.addColorStop(.65,'#3c3a38');bg.addColorStop(1,'#7c4b34');rect(g,bg,0,0,W,H);
    for(let row=0;row<4;row++){
      const y=120+row*36;rect(g,row%2?'#454345':'#33353c',0,y,W,18);
      for(let i=0;i<50;i++){
        const q=(i*17+row*37)%12,x=(i*23+row*23)%960;if(q<3)continue;
        rect(g,q%2?'#a8a393':'#d7bd77',x,y+3+q%6,q%4+3,2);
      }
    }
    poly(g,'#814132',[0,341,960,299,960,540,0,540]);
    for(let j=0;j<4;j++)line(g,'#e4c496',1.8,[0,355+j*43,960,311+j*22]);
    const mot=u(t,.24,.71),lean=u(t,.71,.9),x=365+238*mot;
    ellipse(g,'#4e372b',x,431,112,11);
    pose(g,'block',x-12,429,248,1,1-u(t,.15,.37));
    pose(g,Math.floor(t*22)%2?'stride':'upright',x,428,324,1,u(t,.17,.40)*(1-lean),c.reducedMotion?0:.05*mot);
    pose(g,'dip',x+22,430,315,1,lean);
    if(t<.32)pedals(g,x,431,u(t,0,.29));
    if(t>.71)raceTape(g,827,417,102,1,.58+.40*lean);
    const num=(Math.min(9.58,Math.max(.01,mot*9.58))).toFixed(2);
    rect(g,'#132127',53,59,197,85);
    rect(g,YELLOW,53,59,197,3);
    label(g,num,YELLOW,60,70,132);
    label(g,(typeof LANG!=='undefined'&&LANG==='zh')?'\u8dd1\u9053\u8ba1\u65f6':'TRACK REPLAY',WHITE,11,69,79);
    rect(g,GREEN,54,469,7,37);
    label(g,(typeof LANG!=='undefined'&&LANG==='zh')?'\u4e16\u754c\u7eaa\u5f55  9.58':'WORLD RECORD  9.58',WHITE,29,69,499);
    g.restore();
  }
  function draw(p,c,g){if(c.slot==='beam')return local(p,c,g);return stadium(p,c,g);}
  draw.sound=c=>{
    if(typeof AC==='undefined'||!AC||AC.state!=='running'||!master||!SET.vol)return;
    const play=(t,f)=>{const d=(t-c.progress)*(c.duration/60);if(d>=-.045)f(Math.max(0,d));};
    if(c.slot==='beam'){
      play(.05,d=>tone('sine',585,864,.13,.14,d,.14));play(.41,d=>noise(.10,.18,428,1.4,'bandpass',d,.14,190));play(.63,d=>tone('triangle',695,921,.10,.14,d,.22));
    }else{
      for(let i=0;i<3;i++)play(.06+i*.11,d=>tone('triangle',i<2?441:760,i<2?440:900,.095,.19,d,.2));
      for(let i=0;i<5;i++)play(.38+i*.092,d=>noise(.085,.18,584+i*59,1.7,'bandpass',d,.16,330));
      play(.84,d=>tone('sine',880,1330,.13,.16,d,.32));
    }
  };
  if(typeof CINE_PROFILE!=='undefined'&&typeof CINE_ART!=='undefined'){CINE_PROFILE.bolt=profile;CINE_ART.bolt=draw;}
  if(typeof CINE_F_LOCAL!=='undefined')CINE_F_LOCAL.bolt=local;
  const basics={},specs={L1:['jab',.47,121],L2:['sweep',.45,123],H:['heavy',.39,99],HC:['heavy',.39,99]};
  function warmBasics(){return ['jab','sweep','heavy'].map(k=>basics[k]||=sharedArt('spr/bolt-'+k+'.webp')).every(im=>im.naturalWidth);}
  function basicFrame(p){
    const a=p.atk,b=specs[a?.id],im=b&&basics[b[0]];
    return p.state==='atk'&&im?.naturalWidth&&p.t>=a.a0&&p.t<=a.a1+3?[im,b[1],b[2]]:null;
  }
  return {warmBasics,basicFrame,images,props,body,poseKey,track,baton,supportPose,raceWorld};
})();
