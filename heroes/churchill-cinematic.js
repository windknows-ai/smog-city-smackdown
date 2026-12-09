'use strict';

(()=>{
  const A=globalThis.CC_CIVIC;if(!A||typeof CINE_ART==='undefined')return;
  const {paint,lim,ease}=A;
  const span=(t,a,b)=>ease((t-a)/(b-a));
  const p=(g,i,x,y,w,h,a=1,b=0,d=1)=>paint(g,'prop',i,x,y,w,h,a,b,d);
  const dim=t=>span(t,0,.10)*(1-span(t,.87,1));
  function local(o,c,g){
    const t=c.progress,d=o.face<0?-1:1,x=o.x,y=o.y-(o.z||0)-38,a=dim(t);
    const grip=span(t,.05,.45),wind=span(t,.44,.80);
    p(g,5,x+d*(31+13*grip),y-14,85,73,a*.92,d*(-.53+.62*grip-.25*wind),d);
    p(g,5,x+d*(4+9*grip),y-44,58,57,a*.70,d*(.72-.47*grip),d);
    p(g,0,x-d*(13+2*wind),y+56,91,60,a*.80*grip,-.15*d,d);
    if(t>.44)p(g,3,x+d*(39+12*wind),y-14,67+18*wind,75,a*.56*span(t,.45,.72),d*.43,d);
  }
  CINE_PROFILE.churchill={beam:.82,ult:1.57};
  CINE_F_LOCAL.churchill=local;
  CINE_ART.churchill=(o,c,g)=>{
    if(c.slot!=='ult')return;
    const t=lim(c.progress),a=dim(t);if(a<=0)return;
    const m=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:1;
    const cast=span(t,.25,.7),reply=span(t,.55,.81),desk=span(t,.04,.30);
    g.save();g.globalAlpha*=a;
    const base=g.createLinearGradient(0,0,960,540);
    base.addColorStop(0,'#1a171c');base.addColorStop(.42,'#2c1d24');base.addColorStop(1,'#191b20');
    g.fillStyle=base;g.fillRect(0,0,960,540);
    // Fictional civic station, not a depiction of historical equipment.
    const lx=445+213*cast*m;
    const amber=g.createRadialGradient(lx,237,12,lx,237,375);
    amber.addColorStop(0,'rgba(235,177,114,.41)');amber.addColorStop(.58,'rgba(152,99,71,.24)');amber.addColorStop(1,'rgba(25,17,23,0)');
    g.fillStyle=amber;g.fillRect(0,0,960,540);
    g.fillStyle='rgba(212,171,107,.15)';
    for(let i=0;i<8;i++)g.fillRect(568+i*29+18*cast*m,54,6,432);
    g.translate(-22*cast*m,0);
    p(g,11,424,578,914,218,.93*desk);
    const boom=reply>.02;
    p(g,9,781-62*cast*m,530,335+54*cast,327,.82+.16*cast,-.02);
    p(g,10,506,540+16*(1-desk),238,124,.91*desk,.04);
    paint(g,'actor',boom?9:8,298+17*cast*m,525,470,438,1,.01);
    p(g,6,467-23*cast*m,479,140,191,.96*desk,.075);
    const bell=span(t,.32,.68);
    p(g,7,708+44*reply*m,286+56*(1-bell),193+87*reply,206+45*reply,bell,.21*Math.sin(reply*7.1)*m);
    if(boom){
      const echo=span(t,.6,.74)*(1-span(t,.81,1)),move=span(t,.60,.94);
      p(g,8,716+24*move,413+54*move,215+290*move,239+65*move,echo*.93,.17+move*.44*m);
      p(g,3,800+22*move,409+21*move,215+77*move,219,echo*.56,-.29*m);
    }
    g.restore();
  };
  CINE_ART.churchill.sound=c=>{
    if(c.slot==='beam'){
      tone('triangle',122,87,.18,.14);noise(.117,.185,986,1.23,'bandpass',.105,.067,415);
      tone('triangle',143,207,.145,.14,.27,.081);noise(.172,.18,698,1.42,'bandpass',.38,.09,219);
    }else{
      noise(.26,.17,1291,1.12,'bandpass',0,.12,323);tone('sine',843,347,.215,.083,0,.13);
      arp([196,293,391],.063,.31,.146,'sine',.29,.22);arp([349,522,699],.035,.37,.16,'triangle',.69,.36);
      tone('sine',144,68,.44,.18,.76,.27);
    }
  };
})();
