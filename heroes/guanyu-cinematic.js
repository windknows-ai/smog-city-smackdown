'use strict';

(()=>{
  const A=globalThis.GUAN_ART;
  if(!A||typeof CINE_ART==='undefined'||typeof CINE_PROFILE==='undefined')return;
  const W=960,H=540,sat=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{const n=sat(x);return n*n*(3-2*n);};
  const span=(t,a,b)=>smooth((t-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
  function poly(g,c,coords,out='',w=1){
    g.beginPath();g.moveTo(coords[0],coords[1]);for(let i=2;i<coords.length;i+=2)g.lineTo(coords[i],coords[i+1]);g.closePath();
    if(c){g.fillStyle=c;g.fill();}if(out){g.strokeStyle=out;g.lineWidth=w;g.stroke();}
  }
  function ink(g,c,w,coords){
    g.beginPath();g.moveTo(coords[0],coords[1]);for(let i=2;i<coords.length;i+=2)g.lineTo(coords[i],coords[i+1]);g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  function grad(g,stops,y0=0,y1=H){
    const q=g.createLinearGradient(0,y0,0,y1);
    for(const [at,s] of stops)q.addColorStop(at,s);g.fillStyle=q;g.fillRect(0,0,W,H);
  }
  function light(g,x,y,r,c){
    const q=g.createRadialGradient(x,y,2,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'transparent');
    g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);
  }
  function mist(g,x,y,w,h,c){
    const q=g.createLinearGradient(x-w,y,x+w,y);q.addColorStop(0,'transparent');q.addColorStop(.45,c);q.addColorStop(1,'transparent');
    g.fillStyle=q;g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI);g.fill();
  }
  function debris(g,t,x,y,d,n,c){
    g.fillStyle=c;
    for(let i=0;i<n;i++){
      const u=i*39%127-63,v=i*29%49;
      g.fillRect(x+d*(t*57+u*(.78+t)),y+v*.56-(21+i%5)*Math.sin(t*Math.PI),i%6===0?4:2,1.5);
    }
  }
  const draw=(g,k,i,x,y,h,a=1,tilt=0,d=1,z=1)=>A.art(g,k,i,x,y,h,a,tilt,d,z);
  function doorLeaf(g,h,angle,side,base){
    const f=sat(angle),z=196*f,x=side*(z+2),s=side;
    g.save();g.translate(base,0);
    poly(g,'#493439',[s*196,176,x,198-f*43,x,450+f*18,s*196,466],'#b88958',2);
    for(let k=0;k<5;k++){
      const u=mix(x,s*196,(k+.12)/5),v=mix(x,s*196,(k+.31)/5),sk=Math.abs(u)/32;
      poly(g,k%2?'#584047':'#5c403e',[u,192+sk,v,192+sk,v,442+sk,u,444+sk],'#715548',.8);
      g.fillStyle='#d3a764';g.fillRect(u-1,233+sk,3,3);g.fillRect(u-1,403+sk,3,3);
    }
    const h0=432-h;
    poly(g,'#634f46',[s*190,171+f*5,x,191+f*7,x,192+f*14,s*190,181+f*6],'#8d6c55',1.4);
    ink(g,'#c4a07a',3,[x,441,s*196,449]);
    light(g,x+8*s,h0,41,'#ffee9877');g.fillStyle='#ac864e';g.fillRect(x+3*s,h0-4,7,7);
    g.restore();
  }
  function pass(g,t,d){
    // A tight doorway shot, first open onto the canyon. Pulling the glaive butt
    // rotates two physical doors in opposite directions before the field resumes.
    grad(g,[[0,'#332a36'],[.49,'#66534c'],[1,'#352b35']]);
    const close=span(t,.27,.69),slam=span(t,.49,.63)*(1-span(t,.66,.84));
    const shift=d*(20*(1-close)-9*slam);
    g.save();g.translate(shift,5*slam);
    light(g,483,226,244,'#eac48670');
    poly(g,'#4c5053',[-100,431,53,230,152,265,222,182,263,278,309,242,335,307,409,233,462,262,501,221,574,277,635,208,700,256,751,213,832,292,984,211,1051,444]);
    poly(g,'#3c4148',[-95,388,9,327,88,341,212,289,317,365,441,324,491,372,585,320,728,357,816,303,1010,366,1050,564,-100,564]);
    poly(g,'#70584c',[-110,469,302,384,652,384,1066,470,1066,606,-114,606],'#b59068',1.5);
    for(let i=0;i<10;i++){
      const y=410+i*i*2.3;
      ink(g,i%2?'#4d3f43':'#9f765a',1.5,[-125,y+67,470,y,1076,y+57]);
    }
    for(const side of [-1,1]){
      const x=480+side*196;
      poly(g,'#282835',[x-side*17,102,x+side*33,82,x+side*51,109,x+side*49,492,x+side*23,510,x-side*15,489],'#876b56',2);
      ink(g,'#766756',3,[x+side*26,127,x+side*27,472,x+side*36,495]);
      doorLeaf(g,113+2*side,1-close,side,480);
    }
    poly(g,'#312b34',[192,169,225,153,265,123,384,112,422,86,536,86,568,112,680,123,735,158,767,171,705,187,258,189],'#aa8565',2);
    poly(g,'#544036',[229,176,271,164,431,153,521,154,668,164,728,175,683,192,275,193],'#987457',1.4);
    for(let i=0;i<15;i++)ink(g,'#7a6152',1,[299+i*25,153,317+i*23,178]);
    const hero=480-d*(166+54*close),y=492+slam*9;
    const lightning=span(t,.51,.63)*(1-span(t,.68,.83));
    if(lightning>0){
      const reach=345*lightning;
      g.save();g.globalAlpha*=lightning*.82;
      poly(g,'#cce4ab',[479,443,477+d*reach*.62,403,479+d*reach,408,479+d*reach*.73,412,479+d*reach*.42,439]);
      poly(g,'#d6b876',[479,440,479-d*reach*.48,408,479-d*reach*.68,411,479-d*reach*.41,421,479-d*reach*.61,423]);
      debris(g,slam,490,446,d,37,'#eac886');g.restore();
    }
    draw(g,'acts',t<.40?6:7,hero,y,284+39*close,1,d*(.03*(1-close)+slam*.035),d);
    draw(g,'props',3,480,449,217,close*.38,0,1);
    for(let j=0;j<4;j++)mist(g,294+j*130+83*t*d,464-j*12,134,8+j*2,'#c6b39656');
    g.restore();
    g.fillStyle='#241f2c';g.fillRect(0,0,W,15);g.fillRect(0,H-15,W,15);
  }
  function moonstroke(g,x,y,d,spanX,alpha,rot,age){
    g.save();g.translate(x,y);g.rotate(rot);g.scale(d,1);g.globalAlpha*=alpha;
    g.fillStyle='#4c9a89';g.beginPath();g.moveTo(-spanX*.62,61);
    g.quadraticCurveTo(spanX*.33,113,spanX*.76,-83);g.quadraticCurveTo(spanX*.51,38,-spanX*.62,61);g.fill();
    g.fillStyle='#deefbe';g.beginPath();g.moveTo(-spanX*.53,64);
    g.quadraticCurveTo(spanX*.34,103,spanX*.75,-82);g.quadraticCurveTo(spanX*.50,58,-spanX*.53,64);g.fill();
    debris(g,age,-13,32,1,21,'#99dbc2');g.restore();
  }
  function river(g,t,d){
    // Moon reflected across fast water. The horse has alternating painted
    // strides, the rider physically rides overhead, and all three cuts move.
    const pull=span(t,.06,.74),pan=mix(-66,119,pull)*d;
    grad(g,[[0,'#152937'],[.48,'#263f4b'],[1,'#124b4b']]);
    const mx=614-pan*.20,my=126;
    light(g,mx,my,230,'#afd8b15f');
    g.fillStyle='#c6dfb7';g.beginPath();g.arc(mx,my,76,0,2*Math.PI);g.fill();
    ink(g,'#cee6c8',3,[mx-62,my+33,mx-102,my+40,mx-154,my+41]);
    g.save();g.translate(pan*.31,0);
    poly(g,'#294e53',[-115,353,-25,313,73,288,120,199,169,222,198,280,253,297,317,247,348,195,391,208,484,302,559,254,601,276,655,225,730,256,804,184,883,274,999,223,1050,344,1040,397,-107,397]);
    poly(g,'#325e60',[-102,359,32,328,117,339,194,299,250,324,313,307,404,355,474,323,634,362,737,335,811,358,950,304,1050,331,1050,417,-108,417]);
    g.restore();
    for(let i=0;i<40;i++){
      const x=(i*169+pan*(.45+(i%5)*.19)+960*2)%1010-40,y=322+(i*13%117);
      const len=22+i%11*5+pull*(i%4)*9;
      ink(g,i%4?'#54858471':'#b9d4a794',i%5===0?1.5:1,[x,y,x+len,y+(i%2)]);
    }
    for(let i=0;i<8;i++)mist(g,((i*171+pan*.27+960)%1120)-70,298+i%3*23,138,14,'#b9d5a71d');
    poly(g,'#2d4748',[-72,492,187,466,439,458,632,465,1023,494,1023,605,-72,605],'#83a18b',2);
    for(let i=0;i<15;i++){
      const x=((i*126+pan*1.43+960*3)%1390)-123;ink(g,'#517576',2,[x,546,x+87,501,x+59,477]);
      ink(g,'#b5d0a2',1.2,[x+3,546,x+89,502]);
    }
    const travel=span(t,.02,.88),x=480+d*mix(-318,78,travel),y=499;
    const phase=Math.round((t*.148+pull*.20)*34)%2,climb=4+Math.abs(Math.sin(t*22))*15;
    const cutFrame=t>.28&&(phase||[.29,.51,.72].some(key=>Math.abs(t-key)<.055));
    if(!draw(g,'riders',cutFrame?1:0,x,y+4-climb*.55,348+36*pull,1,d*(-.024+.037*phase),d)){
      // Transient format fallback still shows the separately painted live
      // sprites, but the ordinary clip uses a single seated rider silhouette.
      draw(g,'props',6+phase,x,y+4-climb*.55,241+25*pull,1,d*(-.04+.044*phase),d);
      g.save();g.beginPath();g.rect(0,0,W,y-92-climb);g.clip();
      draw(g,'acts',t<.28?8:9,x-d*(22+17*pull),y-48-climb,.90*(267+22*pull),1,d*.12*(1-pull),d,.78);g.restore();
    }
    for(let j=0;j<3;j++){
      const born=[.259,.478,.668][j],life=(t-born)/.28;
      if(life<0||life>1)continue;
      const alpha=span(life,0,.17)*(1-span(life,.54,1));
      const edge=480+d*(61+j*78+life*(89-j*13));
      moonstroke(g,edge,333+j*29,d,144+j*29,alpha,[.21,-.31,.49][j]*d,life);
      draw(g,'props',0,edge+d*(44+life*33),337+j*29,112+life*29,alpha*.79,d*(.53+life*.83-j*.31),d);
    }
    for(let i=0;i<19;i++){
      const sx=((i*171+pan*2.9+960*3)%1089)-39,sy=156+(i*67%313);
      ink(g,'#c2dbb167',1.25,[sx,sy,sx+d*(24+i%4*11),sy-1]);
    }
  }
  const film=(actor,cue,g)=>{
    const t=sat(cue.progress),alpha=span(t,0,.10)*(1-span(t,.85,1));
    if(alpha<=0||!A.ready())return;
    const d=actor.face<0?-1:1;
    g.save();
    try{
      if(t>.86){
        const rim=span(t,.86,1)*W;
        g.beginPath();g.rect(0,0,W,H);g.rect(d>0?0:W-rim,0,rim,H);g.clip('evenodd');
      }
      g.globalAlpha*=alpha;
      (cue.slot==='ult'?river:pass)(g,t,d);
    }finally{g.restore();}
  };
  film.sound=cue=>{
    if(cue.slot==='beam'){
      noise(.28,.15,880,1.14,'bandpass',0,.09,427);
      tone('triangle',176,105,.24,.17,.11,.13,.021);
      noise(.215,.33,610,1.24,'bandpass',.43,.10,379);
      tone('sine',103,40,.24,.24,.44,.13,.014);
      tone('triangle',1043,763,.15,.12,.52,.12,.018);
    }else{
      noise(.78,.14,777,1.1,'bandpass',0,.12,1700);
      for(const delay of [.09,.26,.42,.55,.68])tone('sine',113-delay*49,53,.104,.20,delay,.075,.011);
      for(const [i,delay] of [.42,.79,1.09].entries()){
        noise(.19,.30,2260+i*690,1.27,'bandpass',delay,.14,670+i*260);
        tone('triangle',508+i*91,239+i*76,.22,.18,delay+.017,.13,.022);
      }
      arp([447,640,853],.068,.175,.091,'sine',1.23,.146);
    }
  };
  CINE_PROFILE.guanyu={beam:.94,ult:1.65};
  CINE_ART.guanyu=film;
})();