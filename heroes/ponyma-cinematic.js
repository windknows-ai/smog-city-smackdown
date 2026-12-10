'use strict';

(()=>{
  const A=globalThis.PONY_NET;if(!A||typeof CINE_ART==='undefined')return;
  const {paint,lim,ease}=A;
  const span=(t,a,b)=>ease((t-a)/(b-a));
  const art=(g,i,x,y,w,h,a=1,b=0,d=1)=>paint(g,'props',i,x,y,w,h,a,b,d);
  const fade=t=>span(t,0,.10)*(1-span(t,.88,1));
  function local(o,c,g){
    const t=c.progress,d=o.face<0?-1:1,x=o.x,y=o.y-(o.z||0)-51,a=fade(t);
    const prepare=span(t,.02,.43),forward=span(t,.42,.79);
    art(g,10,x+d*(18+16*prepare),y+24,89,77,a*.91,d*(-.28+.24*prepare),d);
    for(let i=0;i<3;i++){
      const u=span(t,.15+i*.112,.31+i*.112);
      art(g,6,x+d*(34+i*17+7*forward),y-4-i*12-14*forward,43,34,a*u*.91,(.15-i*.15)*d,d);
    }
    if(t>.58)art(g,7,x+d*84,y-15,68,58,a*span(t,.58,.84)*.6,.17*d,d);
  }
  CINE_F_LOCAL.ponyma=local;
  CINE_PROFILE.ponyma={beam:.75,ult:1.69};
  CINE_ART.ponyma=(o,c,g)=>{
    if(c.slot!=='ult')return;
    const t=lim(c.progress),a=fade(t);if(a<=0)return;
    const m=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:1;
    const send=span(t,.06,.38),read=span(t,.35,.64),reply=span(t,.59,.87);
    g.save();g.globalAlpha*=a;
    const cloud=g.createLinearGradient(0,0,960,540);
    cloud.addColorStop(0,'#12251f');cloud.addColorStop(.54,'#152734');cloud.addColorStop(1,'#24172f');
    g.fillStyle=cloud;g.fillRect(0,0,960,540);
    const lamp=g.createRadialGradient(656-109*read*m,230,12,656-109*read*m,230,473);
    lamp.addColorStop(0,'rgba(44,189,158,.20)');lamp.addColorStop(.56,'rgba(94,64,148,.16)');lamp.addColorStop(1,'rgba(14,20,37,0)');
    g.fillStyle=lamp;g.fillRect(0,0,960,540);
    // Split desk inspection, followed by a brief zoom towards the returned
    // amber slip. These are painted objects, not an on-screen UI or map.
    const topY=414-95*read*m,shift=76*reply*m;
    g.translate(-shift,0);
    art(g,10,668,540,649-50*read,311-32*read,.91+.08*send,-.075+reply*.14*m);
    // Keep the face out of the left casting-title safe area during the zoom.
    paint(g,'acts',t<.63?8:9,290+43*send*m+32*reply,529,420+52*reply,447,.998,0);
    art(g,0,407+14*send*m,485-28*send,168,181,.91*send,-.22+.10*send);
    for(let i=0;i<3;i++){
      const a1=span(t,.15+i*.067,.37+i*.067);
      const x=462+i*103+43*a1*m,y=topY-44*i-10*a1;
      art(g,6,x,y,108+26*a1,97+23*a1,a1*(1-.67*read),-.26+.17*i+.14*read*m);
    }
    const plateX=651-65*read*m,plateY=320+31*read;
    art(g,8,plateX,plateY,156+93*read,145+71*read,read*(1-.22*reply),-.22+.23*read*m);
    art(g,11,782-55*reply*m,410-28*read,122+21*read,171+33*read,read*.94,.23-read*.15);
    if(reply>0){
      const swing=span(t,.64,.90),glow=1-span(t,.88,.98);
      art(g,9,669+48*swing,366+42*swing,172+137*swing,151+127*swing,reply*.97,.22-.37*swing*m);
      art(g,7,777+19*swing,392+28*swing,187+110*swing,195+48*swing,reply*.65*glow,.47*swing*m);
    }
    g.restore();
  };
  CINE_ART.ponyma.sound=c=>{
    if(c.slot==='beam'){
      arp([391,523,685,912],.055,.155,.112,'triangle');
      noise(.117,.16,2390,1.8,'bandpass',.294,.068,1260);tone('triangle',460,782,.157,.118,.24,.09);
    }else{
      arp([311,472,714],.073,.17,.128,'triangle',.07,.13);
      tone('sine',719,403,.25,.12,.39,.17);arp([334,480,526],.073,.23,.11,'sine',.53,.15);
      arp([529,791,1037],.068,.23,.142,'triangle',.91,.18);noise(.23,.188,2260,1.65,'bandpass',1.03,.14,619);
    }
  };
})();
