'use strict';
const BF_ART=(()=>{
  const atlas=new Image();atlas.src='fx/buffett-poses.webp';
  const CELLS=[[4,51,248,169,.46,96],[260,21,248,229,.46,113],[519,5,241,262,.49,100],
    [52,277,152,262,.47,128],[260,301,248,214,.42,114],[557,277,165,262,.47,123]];
  const ACT={dip:1,bubble:2,gate:3,dividend:4,retained:5,stamp:6,loss:7,rebound:8};
  const sat=x=>Math.max(0,Math.min(1,x)),smooth=x=>{const k=sat(x);return k*k*(3-2*k);};
  const prog=(t,a,b)=>smooth((t-a)/(b-a)), between=(t,a,b,c,d)=>prog(t,a,b)*(1-prog(t,c,d));
  const mx=(a,b,k)=>a+(b-a)*k;
  function poly(pts,fill,stroke,width=1,close=true){
    ctx.beginPath();for(let i=0;i<pts.length;i++)i?ctx.lineTo(...pts[i]):ctx.moveTo(...pts[i]);if(close)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  }
  function round(x,y,w,h,r,fill,stroke){
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.25;ctx.stroke();}
  }
  function oval(x,y,rx,ry,fill,stroke){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.15;ctx.stroke();}
  }
  function text(s,x,y,size,color,align='center'){
    ctx.font='850 '+size+'px system-ui,sans-serif';ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(s,x,y);
  }
  function cel(i,x,y,h=0,d=1,alpha=1,angle=0){
    if(!atlas.naturalWidth||alpha<=0)return false;
    const [sx,sy,sw,sh,anchor,base]=CELLS[i],hh=h||base,w=hh*sw/sh;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(d,1);ctx.globalAlpha*=alpha;ctx.imageSmoothingQuality='high';
    ctx.drawImage(atlas,sx,sy,sw,sh,-w*anchor,-hh,w,hh);ctx.restore();return true;
  }
  function slip(x,y,scale,rotation=0,stamped=false,marked=false){
    ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(scale,scale);
    poly([[-11,-16],[7,-16],[11,-12],[11,15],[0,13],[-11,15]],marked?'#dec4b7':'#f1e4bd','#9b7252');
    poly([[7,-16],[7,-11],[11,-12]],'#d4af73');
    for(let i=0;i<4;i++)poly([[-7,-9+i*3.9],[i%2?4:7,-9+i*3.9]],null,'#867253',.72,false);
    if(stamped){oval(4,8,3.5,2.8,null,marked?'#b6473d':'#7a8347');}
    ctx.restore();
  }
  function coin(x,y,r,k){
    const side=.23+.77*Math.abs(Math.cos(k));oval(x,y,r*side,r,'#b57a38','#f2d696');oval(x,y,r*side*.65,r*.65,null,'#dca35e');
  }
  function soda(x,y,w,angle,alpha=1){
    ctx.save(); ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=alpha;
    const h=w*1.74,g=ctx.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,'#6e192b');g.addColorStop(.31,'#e74e55');g.addColorStop(.68,'#ba3240');g.addColorStop(1,'#6b1b2d');
    round(-w/2,-h/2,w,h,2.7,g,'#52243b');oval(0,-h/2,w*.47,w*.13,'#cbd0c9','#544b62');
    oval(0,-h/2,w*.19,w*.05,null,'#4d575b');poly([[-w*.43,h*.16],[-w*.17,-h*.125],[w*.15,-h*.05],[w*.45,-h*.19],[w*.45,-h*.005],[w*.19,h*.12]],'#f6e1c8');
    oval(0,h/2,w*.43,w*.1,'#946375','#672e34');ctx.restore();
  }
  function bound(x,y,rx,ry){
    ctx.beginPath();ctx.rect(0,GT,W,GB-GT);ctx.clip();
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.clip();
  }
  function gate(x,y,k,s=1){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    oval(0,0,19,4,'rgba(2,15,22,.48)');
    const g=ctx.createLinearGradient(-14,0,15,0);g.addColorStop(0,'#314960');g.addColorStop(.65,'#627385');g.addColorStop(1,'#2f435a');
    poly([[-15,0],[-11,-25],[11,-25],[15,0]],g,'#7796a5');
    poly([[-16,-19],[15,-19],[10,-24],[-11,-24]],'#8292a6');
    ctx.save();ctx.translate(0,-8-9*k);ctx.rotate(k*1.5);oval(0,0,6.3,6.3,null,'#cea366');
    for(let i=0;i<5;i++){
      const m=i*Math.PI*.4;poly([[0,0],[Math.cos(m)*6,Math.sin(m)*6]],null,'#ffd292',1.3,false);
    }ctx.restore();
    ctx.restore();
  }
  function moat(o){
    const p=o.by;if(!p)return;
    const x=p.x,y=p.y,a=artFade(o,9,24),start=prog(o.t,0,12);
    ctx.save();bound(x,y,170,85);ctx.globalAlpha*=a;
    const g=ctx.createLinearGradient(x,y-84,x,y+84);g.addColorStop(0,'rgba(28,73,95,.48)');g.addColorStop(.47,'rgba(42,111,119,.04)');g.addColorStop(1,'rgba(49,147,156,.50)');
    ctx.fillStyle=g;ctx.fillRect(x-170,y-85,340,170);
    // Actual moat boundary, with flowing surface and physical sluices rather than a shield sphere.
    for(let i=0;i<12;i++){
      const f=i/12,yy=y-83+f*166,A=18+Math.abs(Math.sin(o.t*.075+i))*12;
      ctx.beginPath();ctx.moveTo(x-166,yy);
      for(let j=1;j<6;j++)ctx.quadraticCurveTo(x-170+j*60-A,yy+Math.sin(j+i+o.t*.08)*6,x-170+j*66,yy+2);
      ctx.lineWidth=i%4===0?1.4:.78;ctx.strokeStyle=i%4===0?'rgba(174,239,236,.66)':'rgba(132,195,214,.33)';ctx.stroke();
    }
    ctx.restore();
    const f=a*.84;
    vfxRangeOval(x,y,170,85,'#94dce1',f);
    ctx.save();ctx.globalAlpha*=a*.97;
    gate(x-137,y+30,start,.88);gate(x+137,y+30,start,.88);
    for(let i=0;i<5;i++){
      const d=(i+1)/6,xx=x-103+d*206,yy=y+80-Math.sin(d*Math.PI)*8;
      if(yy<=GB+10)poly([[xx-8,yy],[xx+8,yy],[xx+6,yy-3],[xx-6,yy-3]],'#597982','#a1b8b3');
    }ctx.restore();
  }
  function marketLane(o,rebound){
    const d=o.a||1,left=d>0?o.x:0,right=d>0?W:o.x;
    const width=right-left,y=o.y,alpha=artFade(o,1,10)*(rebound?1:1-prog(o.t,23,33));if(width<1||alpha<=0)return;
    const colour=rebound?'#a1ead3':'#ff918e';
    if(rebound&&o.t<23){if(o.t>=15)vfxRangeRect(left,right,y-60,y+60,colour,alpha*.39);return;}
    vfxRangeRect(left,right,y-60,y+60,colour,alpha*.86);
    const walk=rebound?prog(o.t,21,30):prog(o.t,0,8);
    const n=Math.min(11,Math.max(1,Math.ceil(width/65))), gap=width/n;
    ctx.save();ctx.beginPath();ctx.rect(left,0,width,H);ctx.clip();ctx.globalAlpha*=alpha;
    for(let i=0;i<n;i++){
      const frac=(i+.5)/n,x=d>0?left+(i+.5)*gap:right-(i+.5)*gap,h=Math.min(96,54+((i*37)%45));
      const w=Math.min(34,gap*.64), foot=y+25*Math.sin(i*14),
        hy=rebound?foot-walk*50:foot-(1-walk)*(48+frac*31),
        rise=rebound?.92-(1-walk)*.62:1;
      const g=ctx.createLinearGradient(x-w/2,0,x+w/2,0);
      g.addColorStop(0,rebound?'#24554d':'#672d42');g.addColorStop(.60,rebound?'#5bad81':'#d26e71');g.addColorStop(1,rebound?'#123d42':'#592c45');
      ctx.save();ctx.globalAlpha*=rise;oval(x,foot,Math.max(1,w*.6),3.6,'rgba(36,27,32,.41)');
      poly([[x,hy-h-9],[x,hy+10]],null,colour,1.4,false);
      round(x-w/2,hy-h*.79,w,h*.70,2.3,g,colour);
      if(w>14){
        for(let j=0;j<3;j++)poly([[x-w*.28,hy-h*(.23+j*.13)],[x+w*.3,hy-h*(.23+j*.13)]],null,rebound?'#9cd5b3':'#e5a1a6',.66,false);
      }
      if(!rebound&&walk>.68&&o.t<16)slip(x+d*11,foot-5-o.t*.8,.47,(i%2?1:-1)*walk,true,true);
      ctx.restore();
    }
    ctx.restore();
  }
  function exchangeDesk(x,y,w,alpha,open,pulse){
    if(alpha<=0)return;
    ctx.save();ctx.translate(x,y);ctx.scale(w/167,w/167);ctx.globalAlpha*=alpha;
    oval(0,3,82,11,'rgba(5,23,26,.48)');
    const v=ctx.createLinearGradient(-76,0,75,0);v.addColorStop(0,'#2b5555');v.addColorStop(.55,'#375b50');v.addColorStop(1,'#1e4145');
    round(-75,-31,151,32,5,v,'#a89465');
    poly([[-80,-29],[-64,-38],[68,-38],[82,-29]],'#9e895e','#e6c98d');
    poly([[-55,-36],[-55,-68],[55,-68],[55,-36]],'#363a32','#a69069');
    const r=mx(41,15,open);
    poly([[-59,-63],[-59,-95+r*.78],[59,-95+r*.78],[59,-63]],'#3a534a','#bc9d61');
    for(let i=0;i<9;i++)poly([[-53+i*13,-94+r*.78],[-53+i*13,-65]],null,'#786b53',.68,false);
    round(-26,-65,52,26,4,'#182e35','#b79c71');
    const ty=-53-pulse*14;
    slip(-7,ty,.73,-.19*pulse,true);slip(20,ty+1,.54,.22,true);
    poly([[-56,-16],[55,-16]],null,'#bca171',1.6,false);
    ctx.restore();
  }
  const bodyPad=(o,k=.4)=>G.pvp?PT.w*k:0;
  function market(o){
    const a=artFade(o,7,23),band=o.t%60,r=(o.r||MARKET_R)+bodyPad(o),y=o.y;
    const p=between(band,22,29,32,44),build=prog(o.t,0,17);
    vfxRangeOval(o.x,y,r,MARKET_Y,'#c3e4a4',a*(.52+p*.27));
    ctx.save();bound(o.x,y,r,MARKET_Y);
    const g=ctx.createLinearGradient(o.x,y-80,o.x,y+80);g.addColorStop(0,'rgba(44,85,73,.05)');g.addColorStop(1,'rgba(72,122,67,'+(.15+.12*p)+')');
    ctx.fillStyle=g;ctx.fillRect(o.x-r,y-85,r*2,170);
    for(let i=0;i<9;i++){
      const f=(i+1)/10, xx=o.x+(f-.5)*r*1.62, yy=y-22+(i%3)*21;
      poly([[xx-9,yy],[xx+8,yy],[xx+10,yy+14],[xx-9,yy+12]],i%3?'rgba(196,181,123,.20)':'rgba(165,193,123,.27)');
    }
    ctx.restore();exchangeDesk(o.x,y-16,171,a,build,p);
  }
  function dipVisual(o){
    const p=o.by;if(!p)return;const x=p.x,y=p.y,d=p.face||1,t=o.t/o.life;
    if(p.state!=='cast'||p.cast!=='bfdip'||p.t>18)return;
    const rx=36+(G.pvp?PT.w/2:0);
    vfxRangeRect(x-rx,x+rx,y-48,y+48,'#c1d798',.57);
    const back=Math.abs(x-o.x)>4?mx(o.x,x,.45):o.x,front=Math.min(Math.max(x+d*34,Math.min(o.x,o.px)),Math.max(o.x,o.px));
    poly([[back,y+20],[front,y+20],[front,y+25],[back,y+28]],'rgba(153,126,64,.25)','#c0ae73',1.1);
    ctx.save();ctx.globalAlpha*=.85*(1-t*.35);
    for(let i=0;i<3;i++)coin(x-d*(13+i*18),y+13-i*2+i*Math.sin(o.t*.4),4.8-i*.65,o.t*.75+i);
    ctx.restore();
  }
  function smallReceipt(o,q,t,a){
    const base=o.a===ACT.loss?o.y-30:o.y-(o.z||0)-21;
    ctx.save();ctx.globalAlpha*=a;
    slip(o.x+(o.b||1)*(4+19*t),base-(o.a===ACT.loss?-20*t:13*Math.sin(Math.PI*t)),.77,.12+1.1*t,o.a!==ACT.loss,o.a===ACT.loss);
    ctx.restore();
  }
  function flare(o){
    const t=sat(o.t/o.life),a=artFade(o,2,7),q=o.tg,y=o.y-(o.z||0);
    switch(o.a){
      case ACT.dip:dipVisual(o);return;
      case ACT.rebound:marketLane({...o,a:o.b,t:o.t+30,life:42},true);return;
      case ACT.bubble:
        ctx.save();bound(o.x,o.y,o.r+(G.pvp?PT.w*.4:(q?fw(q)*.4:0)),o.r*.45);
        for(let i=0;i<11;i++){
          const angle=i*2.399,rx=10+(o.r*.76-10)*t,ry=4+(o.r*.32-4)*t,xx=o.x+Math.cos(angle)*rx,yy=o.y+Math.sin(angle)*ry;
          oval(xx,yy,2.7-i%3*.5,1.85,'rgba(217,148,144,'+(.51*a)+')','#ffd4ca');
        }ctx.restore();return;
      case ACT.gate:
        if(q&&!(NET.role==='guest'?(q.netStatus&STATUS_FX.root):pinned(q)))return;
        ctx.save();ctx.globalAlpha*=a;
        for(let i=0;i<4;i++){
          const dx=(i-1.5)*7,yy=o.y-25*Math.sin(Math.PI*t)*(1-i*.17);
          poly([[o.x+dx-1,o.y],[o.x+dx-2,yy],[o.x+dx+2,yy+1],[o.x+dx+1,o.y]],'#afe7d7');
        }ctx.restore();return;
      case ACT.dividend: case ACT.retained: case ACT.stamp: case ACT.loss: smallReceipt(o,q,t,a);return;
    }
  }
  function emit(a,p,life,opt={}){
    return hkFx({kind:'bf-scene',a,by:p,x:p.x,y:p.y,z:p.z,life,pvpRound:G.pvp?.round,...opt});
  }
  function passive(o){
    const p=o.by;if(!p||p.hp<=0||!o.a)return;
    const x=p.x+21*(p.face||1),y=p.y-p.z-30;
    ctx.save();ctx.globalAlpha*=.87;
    round(x-8,y-7,25,12,2,'#233e32',o.a===25?'#f6cf74':'#8ba87c');
    text('+'+Math.round(o.a)+'%',x+4,y-1,8,'#e7eac9');ctx.restore();
  }
  function moatActive(p){return G.hk?.some(o=>o.kind==='moat'&&o.by===p&&!o.dead);}
  function immune(p,pulse){if(p.state==='ult'){ctx.save();ctx.globalAlpha*=.49+.24*pulse;coin(p.x+24*p.face,p.y-p.z-72,5,0);ctx.restore();}}
  function protect(x,y,p){
    // Distinct small active sluice status; leaves the real barrier treatment alone.
    ctx.save();ctx.globalAlpha*=.72;gate(x-(p.face||1)*16,y-27,1,.64);ctx.restore();
  }
  function body(p){
    if(p.state==='ult')return cel(5,0,0);
    if(p.state!=='cast')return false;
    if(p.cast==='bfdip')return cel(0,0,0,0,1,1,p.t<3?.08:0);
    if(p.cast==='bfcoke')return cel(1,0,0,0,1,1,p.t<8?.06:-.12*between(p.t,7,10,14,18));
    if(p.cast==='bfmoat')return cel(2,0,0);
    if(p.cast==='bfmarket')return cel(p.t<16?3:4,0,0);
    return false;
  }
  function world(p){
    if(p.state==='cast'&&p.cast==='bfmarket'&&p.t<16){
      const d=p.face,left=d>0?p.x:0,right=d>0?W:p.x,y=p.y;
      vfxRangeRect(left,right,y-60,y+60,'#f0bfb0',.20+.33*prog(p.t,0,16));
      ctx.save();ctx.globalAlpha*=prog(p.t,2,12)*.72;
      for(let i=0;i<4;i++){const x=mx(left,right,(i+.5)/4);slip(x,y-63+i*7,.58,Math.sin(i+p.t*.25)*.14,false,true);}ctx.restore();
    }
  }
  function filmF(p,k,still){
    const al=between(k,0,.11,.84,1),wind=prog(k,.04,.43),stamp=prog(k,.48,.61);if(al<=0)return;
    ctx.save();ctx.globalAlpha*=al;const y=240-22*(still?1:wind);
    // Fast trading-floor close-up: only one ribbon. Descending price tiles are physical terminals, not a market circle.
    const panel=ctx.createLinearGradient(0,y,W,y+259);panel.addColorStop(0,'#281922');panel.addColorStop(.45,'#4b2738');panel.addColorStop(1,'#211b29');
    poly([[0,y+33],[W,y-22],[W,y+206],[0,y+265]],panel,'#c58a87',1.35);ctx.clip();
    cel(stamp>.2?4:3,265,455,244,1,.96,.03*wind);
    for(let i=0;i<8;i++){
      const xx=454+62*i, yy=292+i*12-(still?0:(1-wind)*94)+stamp*(27+i*3);
      const hh=42+(i*31)%50, bb=25;
      round(xx-bb/2,yy-hh,bb,hh,3,'#7d3545','#d88987');
      poly([[xx,yy-hh-11],[xx,yy+9]],null,'#eeb4a7',1.25,false);
      poly([[xx-bb*.31,yy-14],[xx+bb*.31,yy-14]],null,'#e4a099',.95,false);
      if(stamp>.16)slip(xx+13,yy+27*(stamp-.1),.54,-.38+stamp*.8,true,true);
    }
    text(L('Mr. Market'),714,y+23,28,'#ffdfcf');
    ctx.restore();
  }
  function filmU(p,k,still){
    const a=between(k,0,.10,.88,1), door=still?1:prog(k,.07,.46), open=prog(k,.27,.67),pay=prog(k,.57,.87);if(a<=0)return;
    ctx.save();ctx.globalAlpha*=a;
    const g=ctx.createLinearGradient(0,10,W,H);g.addColorStop(0,'#152d29');g.addColorStop(.52,'#223128');g.addColorStop(1,'#142237');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    const halo=ctx.createRadialGradient(494,273,37,494,275,420);halo.addColorStop(0,'rgba(198,166,80,.46)');halo.addColorStop(1,'rgba(196,160,73,0)');
    ctx.fillStyle=halo;ctx.fillRect(0,0,W,H);
    for(let i=0;i<7;i++){
      const y=343+i*27,x=220-i*30;
      poly([[x,y],[W-x,y],[W-x+8,y+4],[x-8,y+4]],i%2?'#303d32':'#344036','#726b47',.85);
    }
    const side=170+143*door;
    for(const sign of [-1,1]){
      const x=480+sign*side;
      round(x-48,103,96,286,8,'#253931','#947e53');
      round(x-41,110,82,268,6,'#33483a','#6a674c');
      for(let j=0;j<4;j++)poly([[x-27+j*17,125],[x-27+j*17,366]],null,'#a79765',.88,false);
      round(x-19,233,38,43,5,'#423c2d','#d6b16b');coin(x,254,8,0);
    }
    exchangeDesk(605,453,225,.68+open*.32,open,pay);cel(5,423,485,235,1,.95);
    ctx.save();ctx.globalAlpha*=open*.84;
    for(let i=0;i<12;i++){
      const x=604+Math.cos(i*17.19)*(40+pay*(50+i*12)), y=264+Math.sin(i*13.12)*(14+pay*74)+pay*i*5;
      if(i%3)slip(x,y,.79,still?0:.31+i*.8*pay,true);
      else coin(x,y,5+i%2,still?0:i+pay*21);
    }ctx.restore();
    text(L('BERKSHIRE HATHAWAY'),480,46,31,'#f8e6b7');ctx.restore();
  }
  function sound(c){
    if(!AC||AC.state!=='running')return;
    if(c.slot==='beam'){
      noise(.09,.16,2000,.85,'bandpass',.06,.07,900);
      for(let i=0;i<4;i++)tone('triangle',361-52*i,240-36*i,.084,.13,.18+i*.065,.07);
      noise(.13,.31,1320,1.45,'bandpass',.46,.09,402);tone('sine',150,63,.19,.25,.48,.14);
    }else if(c.slot==='ult'){
      tone('triangle',287,172,.31,.18,.07,.47,.07);noise(.29,.11,1180,.64,'bandpass',.27,.38,390);
      arp([392,493,587],.12,.28,.14,'triangle',.46,.56);
      for(let i=0;i<5;i++)tone('triangle',687+i*59,534+i*25,.17,.16,.94+i*.076,.45);
      tone('sine',215,146,.38,.19,1.23,.45);
    }
  }
  const draw=(p,c)=>{if(c.slot==='beam')filmF(p,sat(c.progress),c.reducedMotion);else if(c.slot==='ult')filmU(p,sat(c.progress),c.reducedMotion);};
  draw.sound=sound;
  return {ACT,emit,soda,moat,marketLane,market,body,world,protect,immune,moatActive,passive,flare,draw,loaded:()=>atlas.naturalWidth>0};
})();
hkKind('bf-scene',BF_ART.flare,true);
hkKind('bf-tape',BF_ART.passive,true);
HERO_ACT_POSE.buffett=BF_ART.body;
HERO_SFX['bf-dip']=()=>{noise(.15,.20,1300,1.1,'bandpass',0,.04,460);tone('triangle',415,196,.11,.14,0,.08);};
HERO_SFX['bf-can']=()=>{noise(.095,.22,2450,.9,'bandpass',.031,.075,1210);tone('triangle',565,408,.072,.12);};
HERO_SFX['bf-bubble']=()=>{noise(.18,.19,2460,1.7,'bandpass',0,.06,610);tone('sine',295,137,.14,.17,.014,.14);};
HERO_SFX['bf-moat']=()=>{tone('triangle',188,145,.20,.21,0,.22);noise(.24,.14,950,.77,'bandpass',.15,.13,640);};
HERO_SFX['bf-root']=()=>{noise(.12,.16,998,1.18,'bandpass',0,.11);tone('sine',166,93,.095,.14,0,.113);};
HERO_SFX['bf-fall']=()=>{tone('sine',238,65,.18,.31,0,.24);noise(.17,.24,1900,.8,'bandpass',0,.13,428);};
HERO_SFX['bf-rebound']=()=>arp([170,312,525],.042,.14,.12,'triangle',0,.25);
HERO_SFX['bf-dividend']=()=>arp([570,783],.056,.13,.16,'triangle',0,.35);
HERO_SFX['bf-open']=()=>{tone('triangle',318,290,.14,.19,0,.13);tone('sine',172,271,.23,.14,.09,.24);};
if(typeof CINE_PROFILE!=='undefined'&&typeof CINE_ART!=='undefined'){
  CINE_PROFILE.buffett={beam:.82,ult:1.68};CINE_ART.buffett=BF_ART.draw;
}