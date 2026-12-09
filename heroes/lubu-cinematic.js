'use strict';

(()=>{
  const A=globalThis.LUBU_ART;
  if(!A||typeof CINE_ART==='undefined'||typeof CINE_PROFILE==='undefined')return;
  const local=typeof CINE_F_LOCAL!=='undefined'?CINE_F_LOCAL:(globalThis.CINE_F_LOCAL??={});
  const W=960,H=540,clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
  const turn=(t,a,b)=>ease((t-a)/(b-a)),lerp=(a,b,u)=>a+(b-a)*u;
  const object=(g,k,i,x,y,h,a=1,angle=0,d=1,s=1)=>A.art(g,k,i,x,y,h,a,angle,d,s);
  function polygon(g,c,v,stroke='',w=1){
    g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();
    if(c){g.fillStyle=c;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}
  }
  function stroke(g,c,w,v){
    g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  function halo(g,x,y,r,c){
    const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c);v.addColorStop(1,'transparent');
    g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2);
  }
  function fragments(g,t,x,y,d,n,dist,color,alpha=1){
    g.save();g.globalAlpha*=alpha;g.fillStyle=color;
    for(let i=0;i<n;i++){
      const ups=4+i%7*7,ox=((i*58%137)/137-.5)*dist*t,oy=8+i%18;
      g.fillRect(x+d*(ox+19*t),y+oy*t-ups*Math.sin(t*Math.PI),i%5===0?4:2,i%4===0?3:1.4);
    }
    g.restore();
  }

  // The F prelude is deliberately a world layer, behind fighters/HUD. Nothing
  // sits over the stage, changes the camera, or flashes the screen.
  local.lubu=(p,cue,g)=>{
    if(!A.ready()||!Number.isFinite(p.x+p.y))return;
    const t=clamp(cue.progress),d=p.face<0?-1:1,x=p.x,y=p.y;
    const r=hkLv(p,'lbBreak')>=2?328:270,b=43,back=PT.w*.5;
    const a=turn(t,0,.17)*(1-turn(t,.88,1));if(a<=0)return;
    const drawn=turn(t,.06,.61),lit=turn(t,.31,.77),press=turn(t,.43,.75);
    g.save();
    try {
      g.globalAlpha*=a;
      const left=d>0?x-back:x-r,right=d>0?x+r:x+back;
      g.beginPath();g.rect(left,y-b,right-left,2*b);g.clip();
      g.save();g.globalAlpha*=.31+.21*drawn;g.setLineDash([6,5]);g.strokeStyle='#e6ac77';g.lineWidth=1.35;
      g.strokeRect(left+1,y-b+1,right-left-2,b*2-2);g.restore();
      for(let i=0;i<7;i++){
        const ix=x+d*(14+i*(r-32)/6),u=clamp(lit*2-i*.18);
        if(!u)continue;
        const h=8+u*9;
        g.save();g.globalAlpha*=u*.69;
        stroke(g,i%2?'#c98964':'#e4b37b',1.35,[ix-d*7,y+4,ix-d*2,y-2,ix+d*2,y-h,ix+d*7,y-2,ix+d*10,y+3]);
        g.restore();
      }
      const px=x+d*(19+r*.76*drawn);
      stroke(g,'#d3925d',1.4,[x+d*11,y+2,x+d*r*drawn*.48,y+1,px,y-2]);
      if(press>.04){
        object(g,'props',8,x+d*(19+33*press),y+9,34+17*press,.38*press,d*-.31,d,.57);
        fragments(g,press,x+d*29,y-5,d,13,46,'#edbb8a',.58);
      }
    }finally{g.restore();}
  };

  function arcSlit(g,x,y,d,size,tilt,alpha,c){
    g.save();g.translate(x,y);g.scale(d,1);g.rotate(tilt);g.globalAlpha*=alpha;
    g.beginPath();g.moveTo(-size*.63,49);g.bezierCurveTo(-size*.18,116,size*.53,99,size*.78,-51);
    g.bezierCurveTo(size*.52,41,size*.17,74,-size*.63,49);g.fillStyle=c;g.fill();
    g.beginPath();g.moveTo(-size*.29,76);g.quadraticCurveTo(size*.45,100,size*.78,-51);
    g.quadraticCurveTo(size*.51,71,-size*.29,76);g.fillStyle='#fee1b4';g.fill();g.restore();
  }
  function centerMark(g,x,y,r,w,alpha){
    g.save();g.translate(x,y);g.scale(1,.46);g.globalAlpha*=alpha;
    g.strokeStyle='#c5884e';g.lineWidth=w;
    for(let i=0;i<2;i++){g.beginPath();g.ellipse(0,0,r-i*19,r-i*19,0,0,2*Math.PI);g.stroke();}
    for(let i=0;i<12;i++){
      const j=Math.PI*2*i/12;g.save();g.rotate(j);
      stroke(g,'#9a6d54',1.5,[r-13,0,r-3,0,r+6,4,r+14,0]);g.restore();
    }
    g.restore();
  }
  function arena(g,t,d,motion){
    // Suspended iron standards, war drum and fighting circle, no reused
    // countryside, rampart, stable or mounted silhouette from other heroes.
    const u=turn(t,.14,.57),impact=turn(t,.63,.78),returning=turn(t,.79,.88);
    const cam=motion?0:lerp(-54,27,u)*d, sz=motion?1:1+.15*u+.095*impact;
    const back=g.createLinearGradient(0,0,0,H);
    back.addColorStop(0,'#1a1a22');back.addColorStop(.60,'#594037');back.addColorStop(1,'#352625');
    g.fillStyle=back;g.fillRect(0,0,W,H);
    halo(g,420+cam*.52,162,312,'#e0ab6766');
    halo(g,773+cam*.2,122,219,'#b4624357');
    g.save();g.translate(480+cam,285);g.scale(sz,sz);g.translate(-480,-285);
    for(const [x,y,s] of [[106,315,.95],[303,315,.72],[660,324,.80],[860,356,1.02]]){
      g.save();g.translate(x,y);g.scale(s,s);
      polygon(g,'#2d2429',[-22,-264,19,-264,25,-19,-14,-10],'#9d7354',1.6);
      polygon(g,'#5f3938',[-32,-219,53,-221,58,-74,23,-94,-8,-68,-33,-88],'#b17555',1.5);
      for(let i=0;i<7;i++)stroke(g,'#845345',1.1,[-24,-208+i*14,45,-202+i*14]);
      halo(g,5,-51,65,'#f8a66963');g.fillStyle='#ecd58d';g.fillRect(-3,-63,9,12);g.restore();
    }
    polygon(g,'#5c433c',[-97,510,213,329,738,326,1024,496,1058,585,-107,600],'#815a4c',2.1);
    centerMark(g,480,424,342,2.4,.68);
    for(let i=0;i<11;i++){
      const y=362+i*i*2.1;
      stroke(g,i%2?'#87604b':'#5e493f',1.3,[-50,y+80,480,y,1010,y+72]);
    }
    for(const p of [-1,1])object(g,'props',7,480+p*(316+36*u),475,197,.36,p*.20,p,.74);
    object(g,'props',6,480,406,189,.74,-d*.03,d);
    const hitT=[.21,.42,.66],slot=t<hitT[1]?0:t<hitT[2]?1:2;
    const swing=turn(t,hitT[slot],hitT[slot]+.077),after=1-turn(t,hitT[slot]+.13,hitT[slot]+.23);
    const dist=motion?0:(slot===0?49:-slot*14)*swing;
    const x=480+d*(slot===0?-189+dist:slot===1?-92+dist:-6+dist),y=492-7*u+8*impact;
    if(t>.21&&slot===0){
      const px=x+d*(49+194*swing);
      arcSlit(g,px,y-82,d,251,-.26,swing*after*.91,'#eea877');
      object(g,'props',0,px+d*36,y-55,140,swing*after*.8,d*(.7*swing-.4),-d);
      fragments(g,swing,px,y-19,d,29,197,'#e8b272',after*.83);
    }else if(slot===1){
      const px=x-d*(40+180*swing);
      object(g,'props',1,px,y-28,190,swing*after*.86,d*.14,-d,.60);
      arcSlit(g,px,y-61,-d,248,.27,swing*after*.89,'#b94f49');
      fragments(g,swing,px,y-22,-d,36,219,'#df8b65',after*.78);
    }else if(slot===2){
      const a=swing*after;
      object(g,'props',4,x,y+16,153+24*impact,a,d*.14,d,.68);
      for(const k of [-1,1]){
        object(g,'props',5,x+k*(70+100*swing),y+11,157,a,k*.2,k,.72);
        polygon(g,'#d79452',[x,y+3,x+k*111*swing,y-23,x+k*133*swing,y-8,x+k*91*swing,y+11],'#e6ad67',1);
      }
      fragments(g,swing,x,y-21,d,61,353,'#f3b76c',a*.92);
    }
    const body=t<.25?8:t<.47?9:t<.70?10:11,face=slot===1?-d:d;
    object(g,'acts',body,x,y,329+36*u,1,motion?0:face*(.063*(1-swing)-returning*.018),face);
    for(let i=0;i<73;i++){
      const sx=((i*153+t*(33+i%4)*d+960)%1020)-30,sy=120+i*79%343;
      g.fillStyle=i%4?'#b8775d47':'#f2ad799d';g.fillRect(sx,sy,i%5===0?3:1.3,1.2);
    }
    g.restore();
    const shade=g.createRadialGradient(480,270,135,480,270,609);
    shade.addColorStop(0,'transparent');shade.addColorStop(1,'#1d161bdb');
    g.fillStyle=shade;g.fillRect(0,0,W,H);
  }
  const cinema=(p,cue,g)=>{
    if(cue.slot==='beam'||!A.ready())return;
    const t=clamp(cue.progress),opacity=turn(t,0,.11)*(1-turn(t,.88,1));if(opacity<=0)return;
    const d=p.face<0?-1:1;
    g.save();
    try{
      if(t>.87){
        const release=turn(t,.87,1);
        g.beginPath();g.rect(0,0,W,H);g.rect(W*(1-release)*.5,0,W*release,H);g.clip('evenodd');
      }
      g.globalAlpha*=opacity;arena(g,t,d,!!cue.reducedMotion);
    }finally{g.restore();}
  };
  cinema.sound=cue=>{
    if(cue.slot==='beam'){
      noise(.21,.18,949,1.4,'bandpass',.035,.095,561);
      tone('triangle',217,326,.22,.17,.12,.09,.021);
      tone('sine',128,59,.17,.22,.44,.105,.01);
      noise(.15,.19,1080,1.15,'bandpass',.47,.095,650);
    }else{
      tone('sine',111,41,.24,.26,.04,.17,.013);
      noise(.17,.28,2040,1.11,'bandpass',.33,.14,870);
      tone('triangle',399,128,.19,.17,.37,.13,.014);
      noise(.23,.26,1350,.92,'bandpass',.68,.11,2848);
      tone('triangle',242,549,.155,.19,.72,.11,.020);
      tone('sine',95,27,.35,.32,1.09,.13,.022);
      noise(.29,.33,370,1.3,'lowpass',1.11,.125,180);
    }
  };
  CINE_PROFILE.lubu={beam:.72,ult:1.64};
  CINE_ART.lubu=cinema;
})();