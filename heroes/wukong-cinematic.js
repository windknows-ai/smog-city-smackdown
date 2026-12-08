/*! Wukong — authored pre-release shots, painted in aspect-correct battle coordinates. No simulation state. */
(() => {
  'use strict';
  const clamp = (x, a=0, b=1) => Math.max(a, Math.min(b, x));
  const mix = (a,b,t) => a + (b-a)*t;
  const ease = t => (t=clamp(t),t*t*(3-2*t));
  const seg = (t,a,b) => ease((t-a)/(b-a));
  const fade = (t,a,b,c,d) => seg(t,a,b)*(1-seg(t,c,d));
  const GOLD = ['#fff2bc','#ffc85f','#c16525','#743022'];
  function ribbon(g,xy,w,ink,alpha=1){
    if(alpha<=0 || w<=0)return;
    g.save();g.globalAlpha*=alpha;g.strokeStyle=ink;g.lineCap='round';g.lineWidth=w;g.beginPath();
    g.moveTo(xy[0],xy[1]);g.bezierCurveTo(...xy.slice(2));g.stroke();g.restore();
  }
  function ellipse(g,x,y,rx,ry,color,a=1,angle=0){
    g.save();g.fillStyle=color;g.globalAlpha*=a;g.beginPath();g.ellipse(x,y,Math.max(rx,.001),Math.max(ry,.001),angle,0,Math.PI*2);g.fill();g.restore();
  }
  function poly(g,points,color,a=1){
    g.save();g.fillStyle=color;g.globalAlpha*=a;g.beginPath();
    for(let i=0;i<points.length;i+=2)i===0?g.moveTo(points[i],points[i+1]):g.lineTo(points[i],points[i+1]);g.closePath();g.fill();g.restore();
  }
  function imageAt(api,key,x,y,width,height,alpha=1,face=1,rot=0,feet=false){
    if(alpha<=0)return false;
    const {g,image}=api;g.save();g.translate(x,y);g.rotate(rot);g.scale(face,1);g.globalAlpha*=alpha;
    const ok=image(key,-width/2,feet?-height:-height/2,width,height);g.restore();return ok;
  }
  function cloud(api,x,y,w,h,phase,a,face){
    imageAt(api,'wu-nimbus',x,y,w,h,a,face);
    if(w>60) ribbon(api.g,[x-face*w*.44,y+h*.23,x-face*w*.28,y+h*.55,x+face*w*.38,y+h*.19,x+face*w*.34,y-h*.03],1.5,GOLD[1],a*.44*(1-phase*.3));
  }
  function pose(api,key,x,y,h,a=1,d=1,tilt=0){
    return imageAt(api,key,x,y,h*.8,h,a,d,tilt,true);
  }
  function staff(api,x,y,len,thick,ang,a=1){
    if(len<=1||a<=0)return;
    const {g}=api;g.save();g.translate(x,y);g.rotate(ang);g.globalAlpha*=a;
    const cap=Math.min(thick*1.52,len*.25);
    const grd=g.createLinearGradient(0,-thick/2,0,thick/2);
    grd.addColorStop(0,'#4a1a19');grd.addColorStop(.24,'#d57c39');grd.addColorStop(.45,'#a34722');grd.addColorStop(.74,'#51211d');grd.addColorStop(1,'#291012');
    g.fillStyle=grd;g.fillRect(-len/2,-thick/2,len,thick);
    for(const s of [-1,1]){
      const xx=s*(len/2-cap/2), grad=g.createLinearGradient(0,-thick*.62,0,thick*.62);
      grad.addColorStop(0,'#8f4419');grad.addColorStop(.34,'#fff0a0');grad.addColorStop(.54,'#e49f47');grad.addColorStop(1,'#76361a');
      g.fillStyle=grad;g.fillRect(xx-cap/2,-thick*.61,cap,thick*1.22);
      for(const o of [-.27,.26]){g.fillStyle='#783d2c';g.fillRect(xx+o*cap,-thick*.62,Math.max(1,cap*.065),thick*1.24);}
      for(const yy of [-1,1]) ribbon(g,[xx-cap*.3,yy*thick*.36,xx-cap*.12,yy*thick*.14,xx+cap*.14,yy*thick*.14,xx+cap*.32,yy*thick*.36],1.1,'#fff3bd',.67);
    }
    g.restore();
  }
  function ember(g,x,y,t,idx,r,d=1){
    const a=idx*2.399963+idx*.09*t, j=.27+(idx%8)*.09, k=.35+(idx%7)*.1;
    const xx=x+Math.cos(a)*r*t*j*d,yy=y+Math.sin(a)*r*.67*t*j-24*k*t;
    const l=2+(idx%4)*2.5;
    poly(g,[xx-l,yy+l*.65,xx+3,yy-2,xx+l*.7,yy-.4,xx-1,yy+2],GOLD[idx%3],(1-t*.7)*k);
  }
  function stage(api,t,type,cx,cy,power){
    const {g,w,h}=api;const a=fade(t,0,.11,.79,1);
    const dark=g.createRadialGradient(cx,cy-64,70,cx,cy-64,w*.58);
    if(type==='beam'){
      dark.addColorStop(0,'rgba(54,31,19,.3)');dark.addColorStop(.56,'rgba(24,19,31,.75)');dark.addColorStop(1,'rgba(12,13,27,.94)');
    }else{
      dark.addColorStop(0,'rgba(111,41,18,.28)');dark.addColorStop(.48,'rgba(32,15,27,.88)');dark.addColorStop(1,'rgba(16,12,24,.98)');
    }
    g.save();g.globalAlpha*=a*power;g.fillStyle=dark;g.fillRect(0,0,w,h);g.restore();
    return a;
  }
  function hair(g,x,y,t,d){
    // A macro shot: each strand curves out of the pluck; the released ends split and bind to silhouettes.
    for(let i=0;i<3;i++){
      const s=seg(t,.14+i*.023,.47+i*.026),draw=fade(t,.05+i*.015,.23+i*.018,.55,.69);
      const end=x+d*(48+s*(51+i*25)),endY=y-49+(i-1)*s*63;
      const curve=[x,y,x+d*(8+76*s),y-135*s,end-d*28,endY+30*(1-s),end,endY];
      ribbon(g,curve,11,'#a95225',draw*.44);ribbon(g,curve,4.4,GOLD[1],draw);ribbon(g,curve,1.3,GOLD[0],draw);
      ellipse(g,end,endY,3+2*s,2,GOLD[0],draw);
    }
  }
  function split(api,t){
    const {g,w,h,actor}=api,d=actor.face<0?-1:1;
    const target=clamp(actor.x+d*55,w*.29,w*.71),floor=clamp(actor.y+8,h*.64,h*.83);
    const a=stage(api,t,'beam',target,floor,1), main=fade(t,0,.17,.79,1);
    const sweep=seg(t,.60,.80), close=fade(t,.02,.21,.45,.65), heroH=mix(166,245,close);
    // Indigo behind separating amber brush streaks, a lateral dolly rather than the Ultimate's rising vertical shot.
    g.save();g.globalAlpha*=a*.74;
    const belt=g.createLinearGradient(0,floor-142,0,floor+28);belt.addColorStop(0,'transparent');belt.addColorStop(.56,'#6f452e65');belt.addColorStop(1,'transparent');
    g.fillStyle=belt;g.fillRect(0,floor-142,w,170);
    for(let i=0;i<7;i++){const y=floor-35-i*12,x=target-d*(60+i*35+36*sweep);
      ribbon(g,[x,y,x+d*95,y-17,x+d*140,y+10,x+d*300,y-6],3+i*.45,i%2?'#cf7b43':'#ffe2a0',(.11+i*.014)*(1-sweep*.4));}
    g.restore();
    const heroX=target-d*mix(62,133,sweep);
    cloud(api,heroX,floor+4,heroH*.96,54,t,main*.64,d);
    pose(api,t<.57?'wu-hair-cast':'wu-double-rush',heroX,floor,heroH,main,d,-d*.077*(1-close));
    g.save();g.globalAlpha*=main;hair(g,heroX+d*heroH*.22,floor-heroH*.8,t,d);g.restore();
    for(let i=0;i<3;i++){
      const spread=seg(t,.27+i*.04,.58+i*.043),arm=seg(t,.62+i*.027,.85+i*.021);
      const side=i===0?d:-d, xx=target+side*(mix(48,136+i*52,spread)-arm*(78+i*15));
      const yy=floor-23+(i-1)*43-Math.sin(spread*Math.PI)*36-(i===2?32:0);
      const opacity=fade(t,.28+i*.052,.52+i*.049,.83,1)*(i===1?.95:.78);
      cloud(api,xx-side*16,yy+2,94+arm*35,38,t,opacity*.85,side);
      const k=i===2&&t<.65?'wu-hair-cast':'wu-double-rush';
      pose(api,k,xx,yy,122+i%2*26,opacity,-side,side*(.12*(1-arm)-.17*arm));
      if(arm>0){
        const length=mix(27,116,arm);
        staff(api,xx-side*(27+length*.22),yy-69+i*4,length,8,-side*.13,opacity*.95);
        ribbon(g,[xx+side*96,yy-58,xx+side*63,yy-65,xx+side*22,yy-69,xx-side*29,yy-60],5,GOLD[1],opacity*arm*.62);
      }
    }
    const rt=seg(t,.56,.91);
    g.save();g.globalAlpha*=fade(t,.54,.68,.83,1);for(let i=0;i<14;i++)ember(g,target,floor-115,rt,i,195,d);g.restore();
    return 4;
  }
  function skyGate(g,x,y,u,t,a){
    const gate=Math.max(.03,u),hw=173*gate,roof=47*gate,seat=122*gate;
    g.save();g.translate(x,y);g.globalAlpha*=a;
    const shaft=g.createLinearGradient(0,-roof-40,0,seat+130);
    shaft.addColorStop(0,'#ffd77200');shaft.addColorStop(.35,'#ffe5aa55');shaft.addColorStop(1,'#ff9c4200');
    poly(g,[-hw*.66,-roof-48,hw*.6,-roof-29,hw*1.67,seat+110,-hw*1.57,seat+110],shaft);
    const pillar=(px)=>{
      poly(g,[px-10,-roof+16,px+9,-roof+13,px+19,seat+12,px-18,seat+10],'#593125');
      ribbon(g,[px-7,-roof+17,px-6,-15,px-7,seat*.8,px-10,seat+5],3.1,'#fcd991',.64);
      poly(g,[px-22,seat+4,px+20,seat+4,px+29,seat+15,px-29,seat+15],'#b47344');
      poly(g,[px-20,seat+20,px+17,seat+20,px+21,seat+24,px-21,seat+24],'#472329');
    };
    pillar(-hw*.74);pillar(hw*.74);
    const roofPath=(dy,stretch,ink)=>{
      g.fillStyle=ink;g.beginPath();g.moveTo(-hw*stretch,dy-roof*.40);
      g.quadraticCurveTo(-hw*.90,dy+roof*.04,-hw*.66,dy-roof*.33);
      g.quadraticCurveTo(-hw*.2,dy-roof*.78,0,dy-roof);
      g.quadraticCurveTo(hw*.2,dy-roof*.78,hw*.66,dy-roof*.33);
      g.quadraticCurveTo(hw*.91,dy+roof*.01,hw*stretch,dy-roof*.4);
      g.quadraticCurveTo(hw*.87,dy+roof*.22,hw*.4,dy+roof*.18);
      g.quadraticCurveTo(0,dy+roof*.08,-hw*.42,dy+roof*.18);
      g.quadraticCurveTo(-hw*.89,dy+roof*.19,-hw*stretch,dy-roof*.4);g.fill();
    };
    roofPath(7,1.15,'#6a321f');roofPath(-7,1.03,'#d69651');roofPath(-14,.97,'#542733');
    for(let i=-5;i<=5;i++)ribbon(g,[i*hw*.13,-roof*.63+Math.abs(i)*2,i*hw*.15,-roof*.53+Math.abs(i)*2,i*hw*.16,-roof*.30,i*hw*.155,-roof*.29],1.45,'#f0c48a',.64);
    for(const s of [-1,1]){
      const xx=s*hw*.57,sway=Math.sin(t*9+s)*5;
      ribbon(g,[xx,5,xx+sway*.1,6,xx+sway*.7,39,xx+sway,59],2,'#d9a864',.75);
      poly(g,[xx+sway-10,45,xx+sway+10,45,xx+sway+7,57,xx+sway-7,57],'#ffc377');
    }
    g.restore();
  }
  function heaven(api,t){
    const {g,w,h,actor}=api,d=actor.face<0?-1:1;
    const aim=clamp(actor.x,w*.31,w*.69), floor=clamp(actor.y+18,h*.72,h*.85);
    const a=stage(api,t,'ult',aim,floor,1.07), asc=seg(t,.09,.58), unroll=seg(t,.21,.69), back=seg(t,.78,1);
    const skyY=mix(floor-157,111,asc)+15*back, bodyH=mix(176,251,unroll), swing=seg(t,.58,.90);
    const cloudA=fade(t,0,.19,.77,1);
    g.save();g.globalAlpha*=a;
    const haze=g.createRadialGradient(aim,skyY,18,aim,skyY,225);
    haze.addColorStop(0,'#fff0b9b0');haze.addColorStop(.32,'#f9ae5865');haze.addColorStop(1,'transparent');
    g.fillStyle=haze;g.fillRect(0,0,w,h);
    for(let i=0;i<9;i++){
      const r=70+20*i,s=(i-4)*.14;
      ribbon(g,[aim+Math.sin(s)*54,skyY-86,aim+s*112,skyY-100,aim+s*r*4,skyY-53,aim+s*r*4.9,skyY+s*r*.22],3.4,'#e99555',.14);
    }
    g.restore();
    for(let i=0;i<4;i++){
      const s=i%2?-1:1,l=(i-1.5)*67;
      cloud(api,aim+s*mix(105,230+Math.abs(l),asc),skyY+69+l*.38,244+i*17,72-i*4,t,cloudA*(.36+i*.055),s);
    }
    skyGate(g,aim,skyY,seg(t,.08,.42),t,fade(t,.08,.29,.77,1)*.97);
    const x=aim-d*mix(7,34,swing),y=floor-28*asc+19*back;
    cloud(api,x,y+4,250+unroll*61,64,t,cloudA*.83,d);
    pose(api,t<.73?'wu-heaven-raise':'wu-heaven-slam',x,y,bodyH,fade(t,.025,.17,.84,1),d,-d*.045*(1-swing));
    // Weapon rises vertically from a hand-height relic, pivots through a deep foreshortened arc and aligns with the real post-freeze sweep.
    const rod=mix(88,400,unroll), th=mix(10,26,unroll), angle=-Math.PI/2+d*mix(-.28,1.63,swing);
    const gripX=x+d*mix(35,45,swing),gripY=y-bodyH*.61;
    const centerX=gripX+Math.cos(angle)*rod*.23,centerY=gripY+Math.sin(angle)*rod*.23;
    if(t>.53&&t<.96){
      const q=fade(t,.53,.67,.85,1);
      for(let j=4;j>=1;j--){
        const th0=angle-d*j*.075;
        staff(api,gripX+Math.cos(th0)*rod*.20,gripY+Math.sin(th0)*rod*.20,rod*(1-j*.029),th*.70,th0,q*(.07+j*.01));
      }
      for(let j=0;j<3;j++){const n=j*13;
        ribbon(g,[gripX-d*83,gripY-176+n,gripX+d*83,gripY-188+n,gripX+d*310,gripY-42+n,gripX+d*367,gripY+9+n],9-j*2,j===1?GOLD[0]:'#b96339',q*(.24+j*.08));}
    }
    staff(api,centerX,centerY,rod,th,angle,fade(t,.09,.24,.87,1));
    g.save();g.globalAlpha*=fade(t,.24,.57,.83,1);for(let i=0;i<25;i++)ember(g,gripX,gripY,seg(t,.30,.92),i,324,d);g.restore();
    // Bars retract into the gate's shadow; UI and real hitboxes are never composited under an opaque full-screen flash.
    const band=31*fade(t,.03,.19,.72,1);g.fillStyle='#110e1a';g.fillRect(0,0,w,band);g.fillRect(0,h-band,w,band);
    return 5;
  }
  function draw(api,slot,t){
    if(slot!=='beam'&&slot!=='ult')return 0;
    t=clamp(t);const {g}=api;g.save();
    try{return slot==='beam'?split(api,t):heaven(api,t);}finally{g.restore();}
  }
  // Extra world-space motion used by both PvE and PvP after the frozen prelude. This never changes a cast clock.
  function trails(api,tag,x,y,dir,progress,hit){
    const {g}=api,t=clamp(progress), e=hit ? 1-t : ease(t);
    if(e<=0)return;
    g.save();g.globalAlpha*=e*.82;
    if(tag==='wuDoubleFeint'){
      for(let i=0;i<3;i++){
        const s=i===0?dir:-dir,d=14-i*4, yy=y-25+(i-1)*37;
        cloud(api,x+s*mix(92,36,t),yy,48+41*e,18+11*e,t,.62,s);
        ribbon(g,[x+s*(95+d),yy-10,x+s*70,yy-d-18,x+s*32,yy-9,x-s*18,yy-4],hit?3:2,GOLD[i],.62);
      }
    }else if(tag==='wuHeavenSweep'){
      for(const s of [-1,1])ribbon(g,[x-s*78,y-69,x+s*41,y-155,x+s*198,y-84,x+s*301,y-57],hit?11:3,s===dir?GOLD[0]:GOLD[2],.54);
    }else if(tag==='wuHeavenCrater'){
      if(hit){
        for(let i=0;i<12;i++){
          const ang=i*2.399963,xx=x+Math.cos(ang)*(28+119*t), yy=y+Math.sin(ang)*(15+59*t);
          poly(g,[xx-5,yy-4,xx+1,yy-8,xx+8,yy+2,xx+2,yy+7],i%2?'#9b6034':'#ffd177',.78);
        }
      }else ribbon(g,[x-18,y-161,x-19,y-95,x-5,y-52,x,y-5],8,GOLD[1],.48);
    }
    g.restore();
  }
  globalThis.WUKONG_CINEMA=Object.freeze({profile:Object.freeze({beam:.82,ult:1.68}),draw,trails});
})();
