'use strict';

(()=>{
  const A=globalThis.HAW_ART;
  if(!A||typeof CINE_ART==='undefined'||typeof CINE_PROFILE==='undefined')return;
  const W=960,H=540,sat=t=>Math.max(0,Math.min(1,t));
  const smooth=t=>{const u=sat(t);return u*u*(3-2*u);};
  const part=(t,a,b)=>smooth((t-a)/(b-a));
  const art=(g,k,i,x,y,h,a=1,roll=0,d=1,dy=1)=>A.art(g,k,i,x,y,h,a,roll,d,dy);
  const local=(p,cue,g)=>{
    if(!A.ready())return;
    const t=sat(cue.progress),a=part(t,0,.13)*(1-part(t,.87,1)),d=p.face<0?-1:1;
    if(a<=0)return;
    const x=p.x,y=p.y-(p.z||0),n=part(t,.14,.84);
    g.save();g.globalAlpha*=a;
    // Short hardware motion at the actual tablet, not an arena overlay.
    for(let i=0;i<2;i++){
      const q=part(t,.20+i*.26,.47+i*.25),xx=x+d*(21+22*i+14*n);
      art(g,'props',5,xx,y-44-i*7,39+10*q,.37+.56*q,d*(-.19+.33*q),d,.84);
    }
    art(g,'props',1,x+d*(28+29*n),y-67,26+15*n,.39+.45*n,d*(.27*n),d,.76);
    g.restore();
  };
  if(typeof F_LOCAL!=='undefined')F_LOCAL.hawking=local;
  if(typeof CINE_F_LOCAL!=='undefined')CINE_F_LOCAL.hawking=local;
  function poly(g,c,xy,ink='',w=1){
    g.beginPath();g.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);g.closePath();
    if(c){g.fillStyle=c;g.fill();}if(ink){g.strokeStyle=ink;g.lineWidth=w;g.stroke();}
  }
  function light(g,x,y,r,c){
    const q=g.createRadialGradient(x,y,2,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'transparent');
    g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);
  }
  function floatMotes(g,t,x,y,width,open){
    for(let i=0;i<81;i++){
      const spread=1-.48*open,fx=(i*79%201-100)*width*.01,fy=(i*47%111-55)*2;
      const ax=x+fx*spread+22*Math.sin(t*5+i*.72),ay=y+fy*spread-14*Math.cos(t*3+i*1.35);
      g.fillStyle=['#c4aad5a4','#ffdeb0aa','#9da6d37a','#e798799a'][i%4];
      g.fillRect(ax,ay,i%11===0?3:1,i%13===0?2.5:1);
    }
  }
  function field(g,t,d,quiet){
    const align=part(t,.08,.48),dark=part(t,.45,.76),echo=part(t,.69,.83),release=part(t,.79,.96);
    const purple=g.createLinearGradient(0,0,W,H);
    purple.addColorStop(0,'#1a172b');purple.addColorStop(.56,'#373149');purple.addColorStop(1,'#2b1e27');
    g.fillStyle=purple;g.fillRect(0,0,W,H);
    const shift=quiet?0:d*(-20+41*align),drift=quiet?1:1+.105*align+.085*echo;
    g.save();g.translate(480+shift,274);g.scale(drift,drift);g.translate(-480,-274);
    const gx=480+d*(167-24*align),gy=276-28*echo,x=480-d*(216+21*align),y=491;
    light(g,gx,gy-23,267,'#b58dd664');light(g,gx+48*d,gy-14,177,'#f7bd9e47');
    // A fictional observatory lens, not the arena's targeting ring.
    const pane=244-13*dark;
    g.save();g.beginPath();g.arc(gx,gy-14,pane,0,2*Math.PI);g.clip();
    const lens=g.createRadialGradient(gx,gy-14,19,gx,gy-14,285);
    lens.addColorStop(0,'#1b1824');lens.addColorStop(.62,'#2b273f');lens.addColorStop(1,'#515276');
    g.fillStyle=lens;g.fillRect(gx-285,gy-300,570,600);
    for(let i=0;i<8;i++){
      const ax=gx+(i*46-160)*(.98-.22*dark);
      poly(g,i%2?'#9185b21e':'#cf96a817',[ax,gy-284,ax+13,gy-280,ax+44,gy+250,ax+27,gy+252]);
    }
    for(let i=0;i<3;i++){
      const delta=(i*.33+t*.29)%1,adx=d*(23+160*delta);
      art(g,'props',3,gx+adx,gy+91-delta*26,96+73*delta,.42+.3*(1-delta),d*(.31+delta*.45),d,.76);
    }
    floatMotes(g,t,gx,gy-42,430,align);
    g.restore();
    g.strokeStyle='#8f765f';g.lineWidth=8;g.beginPath();g.arc(gx,gy-14,pane+3,0,Math.PI*2);g.stroke();
    g.strokeStyle='#cec08a';g.lineWidth=2.3;g.beginPath();g.arc(gx,gy-14,pane+9,0,Math.PI*2);g.stroke();
    for(let i=0;i<18;i++){
      const ang=Math.PI*2*i/18,ax=gx+(pane+11)*Math.cos(ang),ay=gy-14+(pane+11)*Math.sin(ang);
      g.fillStyle=i%3?'#645240':'#d6a971';g.fillRect(ax-3,ay-2,5,4);
    }
    poly(g,'#524558',[-60,485,368,399,755,406,1014,482,1015,613,-62,613],'#71607c',1.5);
    for(let i=0;i<10;i++){
      const q=i*i*1.6;poly(g,i%2?'#65516a':'#55475a',[-80,485+q,371,407+q,763,414+q,1040,488+q,1040,491+q,761,419+q,371,412+q,-80,492+q]);
    }
    art(g,'props',8,gx-d*134,491,136,.79,-.10*d,d);
    art(g,'props',0,gx-d*(159-69*align),464,199+69*align,.81,.12*d*(1-align),d);
    if(t>.21){
      const grow=part(t,.20,.45),size=111+246*grow-212*release;
      art(g,'props',6,gx,gy+103,size,(.35+.63*grow)*(1-.70*release),d*(-.18+echo*.19),d,.86);
      const swallow=part(t,.49,.72);
      light(g,gx,gy-36,180+33*echo,'#ecc09d44');
      if(echo>.01){
        art(g,'props',7,gx+92*d*release,gy+24,128+136*release,echo*(1-release),d*release*.43,d,.72);
        for(let i=0;i<4;i++)art(g,'props',3,gx+d*(i%2?-1:1)*(47+i*38)*swallow,gy+38-i*23,82,echo*(1-release)*.76,i*.39,d,.61);
      }
    }
    art(g,'acts',t<.37?8:9,x,y,294+44*align,1,-.012*d,d);
    g.restore();
    const edge=g.createRadialGradient(485,242,120,480,270,620);
    edge.addColorStop(0,'transparent');edge.addColorStop(1,'#161122ce');
    g.fillStyle=edge;g.fillRect(0,0,W,H);
  }
  const film=(p,cue,g)=>{
    if(cue.slot==='beam'||!A.ready())return;
    const t=sat(cue.progress),a=part(t,0,.10)*(1-part(t,.89,1));if(!a)return;
    const d=p.face<0?-1:1;
    g.save();
    try{
      if(t>.88){
        const q=part(t,.88,1),w=W*q;
        g.beginPath();g.rect(0,0,W,H);g.rect((W-w)*.50,0,w,H);g.clip('evenodd');
      }
      g.globalAlpha*=a;field(g,t,d,!!cue.reducedMotion);
    }finally{g.restore();}
  };
  film.sound=cue=>{
    if(cue.slot==='beam'){
      tone('triangle',398,505,.14,.16,.055,.09,.012);
      arp([560,726,918],.060,.126,.092,'sine',.15,.10);
      noise(.16,.18,1700,1.37,'bandpass',.35,.08,2520);
    }else{
      arp([285,428,569],.11,.28,.16,'sine',.036,.20);
      tone('triangle',266,112,.65,.23,.36,.20,.028);
      noise(.60,.19,407,1.11,'bandpass',.41,.15,899);
      tone('sine',121,32,.44,.28,.93,.15,.022);
      noise(.28,.27,1005,1.3,'bandpass',1.02,.16,250);
      tone('triangle',805,495,.23,.16,1.25,.14);
    }
  };
  CINE_PROFILE.hawking={beam:.69,ult:1.63};
  CINE_ART.hawking=film;
})();