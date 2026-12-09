'use strict';

(()=>{
  const A=globalThis.CURIE_ART;
  if(!A||typeof CINE_ART==='undefined')return;
  const {paint,ease,unit}=A;
  const range=(t,a,b)=>ease((t-a)/(b-a)),entry=t=>range(t,0,.11),exit=t=>1-range(t,.89,1);
  const motion=()=>!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const prop=(g,i,x,y,w,h,a=1,th=0,d=1)=>paint(g,'props',i,x,y,w,h,a,th,d);
  function local(p,cue,g){
    const t=cue.progress,d=p.face<0?-1:1,x=p.x,y=p.y-(p.z||0)-62,a=entry(t)*exit(t);
    const lean=range(t,.12,.42),thumb=range(t,.38,.71),wind=range(t,.14,.54);
    prop(g,6,x+d*(32+18*lean),y-1+7*thumb,53,52,a*.94,d*(.45-.58*lean+.13*thumb),d);
    for(let i=0;i<5;i++){
      const reveal=range(t,.17+i*.075,.26+i*.075);
      prop(g,3,x+d*(48+11*i+5*wind),y-7-i*5+5*thumb,13,16,a*reveal*.9,.28*d,d);
    }
    if(t>.68)prop(g,9,x+d*91,y+4,70,60,a*range(t,.67,.82)*.47,.42*d,d);
  }
  CINE_F_LOCAL.curie=local;
  if(typeof F_LOCAL!=='undefined')F_LOCAL.curie=local;
  CINE_PROFILE.curie={beam:.78,ult:1.56};
  CINE_ART.curie=(p,cue,g)=>{
    if(cue.slot!=='ult')return;
    const t=unit(cue.progress),alpha=entry(t)*exit(t),m=motion()?1:0,w=960,h=540;
    if(alpha<=0)return;
    g.save();g.globalAlpha*=alpha;
    const sweep=range(t,.15,.73),close=range(t,.62,.85),turn=range(t,.29,.63);
    const back=g.createLinearGradient(0,0,w,h);
    back.addColorStop(0,'#231a29');back.addColorStop(.51,'#342831');back.addColorStop(1,'#101918');
    g.fillStyle=back;g.fillRect(0,0,w,h);
    // Inked journal/page window; staged pan, not the game-time camera.
    const crop=1+.065*sweep*m,pan=-32*sweep*m;g.translate(w/2+pan,h/2);g.scale(crop,crop);g.translate(-w/2,-h/2);
    const light=g.createRadialGradient(630,234,14,630,234,435);
    light.addColorStop(0,'rgba(248,217,167,.54)');light.addColorStop(.43,'rgba(177,116,80,.24)');light.addColorStop(1,'rgba(28,21,37,0)');
    g.fillStyle=light;g.fillRect(-55,-55,w+110,h+110);
    prop(g,11,632,499,658,401,.92,-.083);
    prop(g,11,640,493,645,390,close*.16,-.067);
    // Measured panes bloom separately: first the ruby-rimmed medal collects,
    // then its amber counterpart turns and stamps a clean burst onto the page.
    const first=range(t,.13,.38),second=range(t,.39,.68),lift=range(t,.16,.46);
    const px=514+37*turn,py=379-93*lift;
    const sz=112+110*first;
    prop(g,7,px,py,sz,sz,first*(1-.21*close),-.13+.24*lift*m);
    const sx=765-72*turn,sy=436-55*second;
    prop(g,8,sx,sy,154+86*second,154+86*second,second,.24-.31*second*m);
    for(let i=0;i<5;i++){
      const u=range(t,.20+i*.045,.46+i*.042),x=px+32+i*38+u*m*16,y=py-23+Math.sin(u*Math.PI*.83)*29-i*13;
      prop(g,3,x,y,30+25*u,31+27*u,u*(1-.32*close),.17+i*.16,1);
    }
    prop(g,10,653-21*turn,393-32*second,245+43*second,193+87*second,second*.64,-.36+.16*second*m);
    if(t>.63){
      const shine=range(t,.65,.78)*(1-range(t,.81,1)),width=180+286*close;
      prop(g,9,665-31*close,406+48*close,width,width*.69,shine*.97,-.14+close*.62*m);
    }
    const pose=t<.62?8:9,body=347+51*range(t,.04,.37);
    paint(g,'acts',pose,226+31*sweep*m,516-11*close,body,body,.98,0);
    g.restore();
  };
  CINE_ART.curie.sound=cue=>{
    if(cue.slot==='beam'){
      arp([376,581,755],.052,.16,.12,'triangle');tone('triangle',223,516,.19,.14,.16,.12);
      noise(.11,.2,1650,1.5,'bandpass',.35,.073,3030);
    }else{
      arp([276,413,521,696],.083,.25,.13,'triangle',.03,.15);
      tone('sine',682,1048,.29,.15,.27,.16,.03);arp([437,584,775],.081,.26,.12,'sine',.49,.18);
      noise(.23,.21,1760,1.6,'bandpass',.80,.18,634);tone('triangle',209,92,.25,.18,.89,.18);
    }
  };
})();
