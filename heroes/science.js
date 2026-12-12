
(() => {
  const bios={
    hawking:['Bends the arena with gravity wells that pull fighters off their feet.','以引力井牵引敌人，利用时空弯曲控制战场。'],
    wright:['The pioneers bring their workshop to the arena and back allies with propwash.','把飞机工坊搬进擂台，借螺旋桨的风势支援队友。'],
    altman:['Builds a network that keeps allies shielded and charged.','搭建支援网络，给队友提供护盾和能量。'],
    oppenheimer:['Gathers star motes to power a delayed nova.','释放星光积攒星尘，再把能量汇成一次新星爆发。'],
  };
  const roster = [
    ['hawking','STEPHEN HAWKING','霍金',2,'control',102,.96,1.05,'#b9a0ff','Curvature Cartographer','energy','gear','#55457a'],
    ['wright','WRIGHT BROTHERS','莱特兄弟',0,'engineer',108,1,1,'#a9eaff','Two Pilots, One Wing','flow','gear','#82664a'],
    ['altman','SAM ALTMAN','山姆·奥特曼',0,'engineer',105,1.03,1,'#6ee1b6','Prototype Lead','steel','gear','#215c55'],
    ['oppenheimer','J. ROBERT OPPENHEIMER','奥本海默',1,'mage',87,1.12,1.08,'#ffaf72','Stellar Theorist','energy','star','#6a5067'],
  ].map(([id,name,zh,roleIndex,arch,hp,dmg,armor,col,title,el,motif,body])=>({id,name,zh,roleIndex,arch,hp,dmg,armor,col,title,
    field:'Smog City',bio:bios[id][0],el,motif,utility:id==='oppenheimer'?'vac':undefined,
    look:{body,sleeve:body,legs:'#34303d',trim:'#4e4248',hair:'#514538',hairStyle:'side',chest:'coat',weapon:motif,shaft:'#bba699',skin:'#efc19d',boot:'#392c38',eye:'#42505b'}}));
  const zhPairs=[...roster.map(r=>[r.name,r.zh]),...Object.values(bios)];
  const install=()=>{
    const palette=roster.map(r=>r.col), ahead=(p,d)=>clamp(p.x+p.face*d,35,W-35);
    const inZone=(q,x,y,r)=>Math.hypot(q.x-x,(q.y-y)*1.85)<=r;
    const atk=(p,e,d,el,extra={})=>hkHit(p,e,{dmg:d,el,kb:3,stun:14,...extra});
    function draw(o,i){
      const x=o.x,y=o.y-(o.z||0),r=Math.max(10,o.r||24),c=palette[i];
      if(r>=55)vfxRangeOval(x,o.y,r,r*.54,c,artFade(o)*.82);
      ctx.save();ctx.globalAlpha*=artFade(o);ctx.translate(x,y-(r>=55?26:0));
      ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=2.5;
      if(i===1){ctx.scale(o.a<0?-1:1,1);ctx.beginPath();ctx.moveTo(-31,-3);ctx.lineTo(37,-13);ctx.lineTo(12,4);ctx.lineTo(5,12);ctx.lineTo(-2,4);ctx.closePath();ctx.stroke();}
      else if(i===2){ctx.rotate(Math.PI*.25);ctx.strokeRect(-15,-15,30,30);ctx.fillRect(-4,-4,8,8);for(let j=0;j<4;j++){ctx.rotate(Math.PI*.5);ctx.fillRect(15,-2,10,4);}}
      else if(i===3){ctx.rotate(o.t*.09);ctx.beginPath();for(let j=0;j<16;j++){const a=j*Math.PI/8,k=j%2?6:23;j?ctx.lineTo(Math.cos(a)*k,Math.sin(a)*k):ctx.moveTo(Math.cos(a)*k,Math.sin(a)*k);}ctx.closePath();ctx.stroke();}
      else{ctx.rotate(o.t*.05);for(const n of [10,18,26]){ctx.beginPath();ctx.ellipse(0,0,n,n*.42,0,0,Math.PI*2);ctx.stroke();}ctx.beginPath();ctx.arc(21,0,3,0,Math.PI*2);ctx.fill();}
      ctx.restore();
    }
    const kinds=['new-well','new-glider','new-grid','new-star'];
    kinds.forEach((k,i)=>hkKind(k,o=>i===1&&o.by?.cls==='wright'&&typeof WR_ART!=='undefined'?WR_ART.glider(o):draw(o,i),i===1));
    hkKind('new-screen',o=>{
      if(o.a===1&&typeof WR_ART!=='undefined'){WR_ART.shield(o);return;}
      const {x,y,r}=o,c=palette[o.a|0]||palette[0];
      ctx.save();ctx.globalAlpha*=artFade(o)*.9;ctx.strokeStyle=c;ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(x,y-(o.z||0)-56,Math.max(16,r),-.85,1.45);ctx.stroke();ctx.restore();
    },true);
    hkKind('new-motes',o=>{
      if(!o.a)return;
      ctx.save();ctx.fillStyle=palette[3];ctx.strokeStyle='#47334a';ctx.lineWidth=1;
      for(let i=0;i<o.a;i++){ctx.beginPath();ctx.arc(o.x-9+i*9,o.y-(o.z||0)-112,3.3,0,Math.PI*2);ctx.fill();ctx.stroke();}
      ctx.restore();
    },true);
    function shield(p,n,i,t=180){
      if(!p||!live(p))return;
      const old=p.barrier||0, capped=Math.min(25,old+n);
      p.barrier=i===0?Math.max(old,capped):capped;p.barrierT=Math.max(p.barrierT||0,t);
      hkFx({kind:'new-screen',by:p,x:p.x,y:p.y,r:31,a:i,life:t,tick:o=>{
        o.x=p.x;o.y=p.y;o.z=p.z;if(!live(p)||p.barrier<=0)o.dead=true;
      }});
    }
    function area(p,i,x,y,r,tick,dmg,opts={}){
      return hkFx({kind:kinds[i],by:p,x,y,r,life:tick+15,tick:o=>{
        if(!live(p))return;
        if(o.t<tick&&opts.pull)for(const q of foes(p))if(inZone(q,x,y,r)&&!pinned(q)&&!hasWakeArmor(q)&&q.z<18&&Math.abs(q.x-x)>12)
          q.vx=clamp(q.vx+(x-q.x)*opts.pull*(G.pvp?.65:1),-3.6,3.6);
        if(o.t!==tick)return;
        hkArea(p,x,y,r,{dmg,el:roster[i].el,kb:opts.kb??3,stun:17,ult:!!opts.ult,noMeter:!!opts.ult},
          e=>{if(opts.pin)pinE(e,o,i===0?90:opts.pin,i===0?90:opts.pin+21);return true;},r*.54);
        if(opts.support)opts.support(o);
        ring(x,y-22,19,r/17,14,palette[i],true);sfx('boom');
      }});
    }
    function aid(p,i,x,y,r,heal,energy,stationKind=0){
      const met=new Set();
      hkFx({kind:kinds[i],by:p,x,y,r,b:stationKind,life:240,tick:o=>{
        if(o.t<12||!live(p))return;
        for(const a of allies(p))if(live(a)&&!met.has(a)&&inZone(a,x,y,r)){
          met.add(a);const hp=healP(a,heal),before=a.meter;gainMeter(a,energy,true);
          if(i===1){if(hp>0||a.meter>before){WR_ART.emit(WR_ART.ACT.claim,p,19,{tg:a,x:a.x,y:a.y,z:a.z});sfx('wr-check',.57);}}
          else sparks(a.x,a.y-a.z-42,a.face,7,true);
        }
      }});
    }
    function flight(p,x,dir,span,dmg,drop,ult=false,y=p.y,leg=0){
      const end=clamp(x+dir*span,35,W-35),seen=new Set();
      return hkFx({kind:kinds[1],by:p,x,y,z:37,r:42,a:dir,b:leg,pts:[[x,y],[end,y]],life:1+Math.ceil(Math.abs(x-end)/13),tick:o=>{
        const last=o.x;o.x=clamp(o.x+dir*13,35,W-35);
        if(dmg)for(const e of foes(p))if(!seen.has(e)&&e.z<65&&Math.abs(e.y-y)<35&&Math.abs(e.x-(last+o.x)/2)<fw(e)*.5+30){
          seen.add(e);const hp=e.hp,b=e.barrier||0;atk(p,e,dmg,'flow',{ult,noMeter:ult});
          if(e.hp<hp||(e.barrier||0)<b)WR_ART.emit(WR_ART.ACT.receipt,p,14,{tg:e,x:e.x,y:e.y,z:e.z});
        }
      },end:()=>{if(drop&&live(p)){aid(p,1,end,y,75,drop,7,ult?WR_ART.CODE.relayStation:WR_ART.CODE.arrival);sfx('wr-arrive');}}});
    }
    const set=(id,at,dur,fn,opts={})=>HK[id]={at,dur,fn,...opts};
    function shots(p,i,l,dmg){
      const emit=y=>hkShot(p,kinds[i],{x:p.x+p.face*23,y,z:29,vx:p.face*(l>=2?15:12),r:33,life:42,pierce:true,
        onHit:(o,e)=>atk(p,e,dmg+(l>=2?4:0),roster[i].el)});
      emit(p.y);if(l===3)emit(clamp(p.y+64,GT,GB));sfx('throw');
    }
    function aux(o,sh,energy,heal=0){
      for(const q of allies(o.by))if(live(q)&&inZone(q,o.x,o.y,o.r)){
        if(sh)shield(q,sh,2,135);if(heal)healP(q,heal);gainMeter(q,energy,true);
      }
    }
    set('hawlens',8,22,(p,l)=>area(p,0,ahead(p,126),p.y,l===3?110:90,13,12+3*l,{pin:l===3?33:24}));
    set('hawwell',8,23,(p,l)=>area(p,0,ahead(p,174),p.y,l>=2?164:140,72,l===3?22:16,{pull:.035}));
    set('hawshade',5,17,(p,l)=>{shield(p,5+2*l,0);shield(nearbyTeammate(p),3+l,0);sfx('clang');});
    set('hawrad',10,25,(p,l)=>{const x=ahead(p,154);
      area(p,0,x,p.y,100,26,12+4*l,{pin:29});area(p,0,x,p.y,147,91,18+4*l);
      if(l===3)area(p,0,x,p.y,180,142,24);
    });
    HULT.hawking={tick(p,T,fire){if(fire)area(p,0,ahead(p,170),p.y,230,180,54+11*(T-1),{pull:.06,ult:true,kb:6});}};
    set('wrglide',4,20,(p,l)=>{const dist=[0,180,220,250][l],x0=p.x,d=p.face,x1=ahead(p,dist);
      hkLine(p,x0,p.y,d,Math.abs(x1-x0),33,{dmg:l===3?16:12,el:'flow',kb:3,stun:13});
      flight(p,x0,d,dist,0,0);const g=p.ghosts.length;hkDash(p,x1,p.y);if(p.ghosts.length>g)p.ghosts.splice(g);sfx('wr-roll');
    },{move:true});
    set('wrcheck',7,18,(p,l)=>{aid(p,1,ahead(p,65),p.y,l===3?100:76,10+2*l,6+2*l,WR_ART.CODE.checkpoint);sfx('wr-check');});
    set('wrwing',5,17,(p,l)=>{const q=nearbyTeammate(p);shield(q||p,6+3*l,1);if(q){shield(p,3+l,1);WR_ART.emit(WR_ART.ACT.lift,p,18,{tg:q});}sfx('wr-shield');});
    set('wrflight',9,25,(p,l)=>{
      const depot=WR_ART.stationAt(p,true),y=depot?.y??p.y,span=l===3?510:420;
      if(depot)WR_ART.emit(WR_ART.ACT.aligned,p,18,{x:p.x,y,r:span,b:p.face,tg:p});
      flight(p,p.x,p.face,span,32+l*5,12,false,y,WR_ART.CODE.flight);sfx('wr-takeoff');
    });
    const flightLastTouch=(q,x,y,d)=>{
      if(q.z>=65||Math.abs(q.y-y)>=35)return 0;
      const end=clamp(x+d*600,35,W-35),life=1+Math.ceil(Math.abs(x-end)/13);
      const limit=fw(q)*.5+30;let lastTouch=0;
      for(let t=1;t<=life;t++){
        const next=clamp(x+d*13,35,W-35);
        if(Math.abs(q.x-(x+next)*.5)<limit)lastTouch=t;
        x=next;
      }
      return lastTouch;
    };
    HULT.wright={pvpStage:{fireAt:9,recoveryAt:122,lockFrames:109,
      contains:(p,q)=>flightLastTouch(q,ahead(p,-305),p.y,p.face)>0||flightLastTouch(q,ahead(p,300),p.y,-p.face)>0},tick(p,T,fire){
      if(!fire)return;
      const stage=p.ultTok?.stage,origin=stage?.origin||p,d=origin.face;
      const x=ahead(origin,-305),endX=ahead(origin,300),release=[new Map(),new Map()];
      if(stage)for(const [uid,anchor] of stage.anchors){
        const target=G.players.find(q=>q.uid===uid);if(!target)continue;
        const q={...target,...anchor},back=flightLastTouch(q,endX,origin.y,-d);
        if(back)release[1].set(uid,back);else release[0].set(uid,flightLastTouch(q,x,origin.y,d));
      }
      const route=(o,leg)=>{
        if(!stage)return;
        const native=o.tick,finish=o.end;
        o.tick=fx=>{
          if(G.ultStage!==stage){fx.dead=true;return;}
          native(fx);
          for(const [uid,t] of release[leg])if(fx.t===t)stage.anchors.delete(uid);
        };
        o.end=fx=>{
          if(G.ultStage!==stage)return;
          finish(fx);if(leg===1){closeUltStage(p);p.t=stage.profile.recoveryAt-16;}
        };
      };
      route(flight(p,x,d,600,34+4*T,12,true,origin.y,WR_ART.CODE.outbound),0);sfx('wr-takeoff');
      hkFx({kind:'none',by:p,life:47,end:()=>{
        if(!live(p)||(stage&&G.ultStage!==stage))return;
        const next=stage?endX:clamp(p.x+d*300,35,W-35);
        route(flight(p,next,-d,600,28+4*T,10,true,stage?origin.y:p.y,WR_ART.CODE.return),1);
        WR_ART.emit(WR_ART.ACT.relaunch,p,21,{x:next,b:-d});sfx('wr-takeoff');
      }});
    }};
    // Published new-grid/new-screen indexes are unchanged. Their Altman-only
    // a/b modes carry presentation and keep all original radii/ticks separate.
    const altKeys=['pose-send','pose-supply','pose-sandbox','pose-arm','pose-demo','pose-release','chip','tray','glass','rig','cards','fragments','beta-patch','beta-release'];
    for(const k of altKeys){
      const im=new Image();im.src='fx/altman-'+k+'.webp';FXI['altman-'+k]=im;
    }
    delete DEBUT_FIELD_PAINT['new-grid'];
    const apaint=(k,x,y,w,h,a=1,rot=0,d=1)=>drawWidePaint('altman-'+k,x,y,w,h,a,rot,d);
    const afade=(o,n=13)=>clamp((o.life-o.t)/n,0,1);
    const afoot={send:.50,supply:.52,sandbox:.50,arm:.50,demo:.52,release:.50};
    function aPose(k,h=SPR_H,a=1,rot=0){
      const key='altman-pose-'+k;if(!fxOk(key))return false;
      const im=FXI[key],w=h*im.naturalWidth/im.naturalHeight;
      ctx.save();ctx.rotate(rot);ctx.globalAlpha*=a;ctx.drawImage(im,-w*afoot[k],-h,w,h);ctx.restore();return true;
    }
    function aLine(pts,col,a,w=1.5){
      if(!pts.length||a<=0)return;
      ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(...pts[0]);for(const at of pts.slice(1))ctx.lineTo(...at);ctx.stroke();ctx.restore();
    }
    function aPing(x,y,d,col,a){
      aLine([[x-d*6,y],[x-d*1,y+4],[x+d*7,y-4]],col,a,1.65);
    }
    function aPip(x,y,ang,a,col='#9ce5cc'){
      ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.globalAlpha*=a;ctx.fillStyle=col;ctx.fillRect(-2.5,-1.3,5,2.6);ctx.restore();
    }
    function aRipple(x,y,r,depth,s,a,col){
      for(let i=0;i<6;i++){
        const a0=i*Math.PI/3,x1=Math.cos(a0)*r*s,y1=Math.sin(a0)*depth*s;
        aLine([[x+x1*.42,y+y1*.43],[x+x1*.66,y+y1*.65-5],[x+x1,y+y1]],col,a*.62,2+i%3*.35);
      }
    }
    function aGrid(o){
      const x=o.x,y=o.y,r=o.r,p=o.by,z=o.z||0,m=o.a,warm=o.b||1,t=o.t-warm,u=clamp(o.t/warm,0,1),f=afade(o);
      if(m===11||m===12){
        const d=o.px||1, yy=y-z-5,deg=.045*Math.sin(o.t*.43+m);
        apaint('chip',x,yy,56,33,f,deg,d);
        aLine([[x-d*53,yy+6],[x-d*27,yy+4],[x-d*15,yy]],m===12?'#e8d7a4':'#b0e9df',f*.67,2.1);
        for(let i=0;i<3;i++)aPip(x-d*(23+i*12),yy+1+(i%2)*5,.22,f*.59,i%2?'#d8f2ed':'#4cab9d');
        return;
      }
      if(m===51||m===52||m===54){
        if(!p||p.hp<=0)return;
        const d=p.face||1,px=p.x-d*25,yy=p.y-p.z-57;
        if(m===51){
          for(let i=0;i<8;i++)aPip(px-d*(i%4)*5,yy+Math.floor(i/4)*5,0,i<r?.91:.20);
        }else if(m===52){
          for(let i=0;i<4;i++)aPip(px-d*i*7,yy-9-o.t*.19,.13*i,f*(i===r?.98:.26),i===r?'#f5d799':'#c5f4e3');
          aPing(px-d*r*7,yy-15-o.t*.31,d,'#e9f7d6',f*.77);
        }else{
          aPing(p.x+d*29,yy-2,d,'#f7e1a9',.95*f);
          aPip(p.x+d*33,yy+5,-.24,.72*f,'#a6edcf');
        }
        return;
      }
      if(m===55||m===57||m===58){
        if(m===57){apaint('fragments',p?.x??x,(p?p.y-(p.z||0):y)-34+o.t*.37,72+o.t*2,53,f,0,p?.face||1);return;}
        if(m===58){apaint('fragments',x,y-z-28,54+o.t*1.4,36,f*.72,.104*o.t,p?.face||1);return;}
        const q=o.t/o.life,e=o.tg,tx=e?.x??x,ty=(e?.y??y)-(e?.z||0)-39,d=Math.sign(tx-(o.px??x))||1;
        const cx=lerp(o.px??x,tx,q),cy=lerp((o.py??y)-30,ty,q)-18*Math.sin(Math.PI*q);
        apaint('chip',cx,cy,31,22,f*.88,.21*q*d,d);
        if(o.r>0)aPing(tx+d*6,ty-3,d,'#a8edc1',f);
        return;
      }
      if(m===21){
        vfxRangeOval(x,y,r,r/1.85,'#95e1c8',t<0?.36:.54*f);
        const g=clamp(o.t/12,0,1);
        apaint('tray',x,y-17,114+g*11,63,f*(.55+g*.4),-.22*(1-g));
        if(t>=0&&o.life-o.t>9)for(const d of [-1,1])aPip(x+d*(11+Math.sin(o.t*.071)*2),y-25,-.08,.67);
        return;
      }
      const ext=r+(G.pvp?PT.w*.4:0),pilot=m===32,localCol=pilot?'#ead19a':'#a8e4d4';
      if(m===31||pilot){
        if(t<=1)vfxRangeOval(x,y,ext,r*.54,localCol,.53+.12*u);
        if(t<=0){
          apaint('rig',x,y-23,55+111*u,46+45*u,.42+.46*u,0,o.px||1);
          if(u>.49)for(const d of [-1,1])aLine([[x+d*24,y-20],[x+d*(31+15*u),y-21],[x+d*(45+17*u),y-14]],localCol,.44+u*.28,1.6);
        }else{
          apaint('rig',x,y-36,Math.min(ext*1.8,157+t*5),102,f,0,o.px||1);
          apaint('fragments',x,y-15,Math.min(ext*1.8,76+t*6),49,f*.48,0,o.px||1);
          aRipple(x,y-6,ext,r*.54,clamp(.57+t*.047,.54,1),f,localCol);
        }
        return;
      }
      if(m>=41&&m<=43){
        const type=m-41,hue=['#9de1c7','#98bccf','#f5dfa7'][type],kick=t<0?clamp(1-(-t-3)/21,0,1):1;
        if(t<=2)vfxRangeOval(x,y,ext,r*.54,hue,.41+.19*kick);
        const key=['cards','beta-patch','beta-release'][type],w=type===0?135:type===1?192:224;
        apaint(key,x,y-(type===2?63:42),w*(.51+.49*kick),83+type*14,f*(.54+.45*kick),-.07+type*.031,o.px||1);
        if(t>=0){
          aRipple(x,y-10,ext,r*.54,clamp(.58+t*.037,.55,1),f,hue);
          if(type===2)apaint('fragments',x,y-18,171+6*t,58,f*.60,0,o.px||1);
          if(type===1)for(let i=0;i<3;i++)apaint('chip',x+(i-1)*(25+t*4),y-38-(i%2)*13,30,22,f*.72,.16*t*(i-1),i<1?-1:1);
        }
      }
    }
    HKD['new-grid'].draw=aGrid;
    const oldScreen=HKD['new-screen'].draw;
    HKD['new-screen'].draw=o=>{
      if(o.a!==2||!o.b){oldScreen(o);return;}
      const p=o.by,f=afade(o),x=p?.x??o.x,y=(p?p.y-(p.z||0):o.y-(o.z||0))-43;
      const remaining=clamp((p?.barrier??o.r)/(o.r||1),.18,1),age=clamp(o.t/8,0,1),own=o.b===1;
      apaint('glass',x,y,own?108:79,own?108:77,f*(.56+.39*age),.055*(1-age),p?.face||1);
      if(remaining<.55){
        const side=p?.face||1;
        aLine([[x+side*27,y-27],[x+side*15,y-14],[x+side*30,y-8],[x+side*22,y+13]],'#ecc6a0',f*.79,1.45);
      }
    };
    const altCasts={alproto:'send',alassist:'supply',alsandbox:'sandbox',aldemo:'arm'};
    HERO_ACT_POSE.altman=p=>{
      const k=p.state==='ult'?'release':p.cast==='aldemo'&&p.t>=10?'demo':altCasts[p.cast];
      if(!k)return false;
      return aPose(k,SPR_H*(k==='supply'?.83:k==='sandbox'?.95:1),1,k==='demo'?.036:0);
    };
    if(typeof CINE_ART!=='undefined'){
      CINE_PROFILE.altman={beam:.93,ult:1.82};
      const local=(p,c,g)=>{
        const u=c.reducedMotion ? .68 : c.progress,d=p.face||1,x=p.x,y=p.y-(p.z||0),f=.42+.53*u;
        // Original world camera and actor; only the handheld tablet projects nearby hardware.
        g.save();
        apaint('cards',x+d*(32+21*u),y-64,53+28*u,56,f,-d*.18,d);
        apaint('rig',x+d*(43+33*u),y-39,66+37*u,49,f*.82,.04*d,d);
        for(let i=0;i<5;i++)aPip(x+d*(18+i*9+26*u),y-43-i*4,0,f,i%2?'#eedab2':'#a2eacf');
        g.restore();return true;
      };
      const whole=(p,c,g)=>{
        if(c.slot==='beam')return local(p,c,g);
        const u=c.reducedMotion ? .70 : c.progress,d=p.face||1,x=p.x,y=p.y-(p.z||0);
        const space=d>0?W-x:x,side=space>=410?d:-d;
        // The cut keeps the workshop away from both nearby fight silhouettes.
        const cx=clamp(x+side*(292+26*u),120,W-120),phase=u<.34?0:u<.68?1:2,k=['cards','beta-patch','beta-release'][phase];
        g.save();
        const layer=g.createLinearGradient(0,0,W,H);
        layer.addColorStop(0,'rgba(13,21,31,.64)');layer.addColorStop(.63,'rgba(6,61,52,.36)');layer.addColorStop(1,'rgba(14,27,41,.75)');
        g.fillStyle=layer;g.fillRect(0,0,W,H);
        apaint('glass',cx+18*side,y-77,143+38*u,120,.36+u*.19,.11*side,side);
        apaint(k,cx,y-61,144+u*69,100+phase*12,.87,-.048,side);
        if(phase>0)apaint('cards',clamp(cx+side*58,75,W-75),y-88,91,85,.49,-.15*side,side);
        g.save();g.translate(x,y);g.scale(d,1);aPose('release',121,1,-.035);g.restore();
        for(let i=0;i<8;i++){
          const q=(i*.103+u*.53)%1;
          aPip(cx+(i-3.5)*19*d,y-44-55*q,.12*i,.58,i%2?'#e6d3aa':'#c1e8df');
        }
        g.restore();return true;
      };
      whole.sound=c=>{if(AC?.state==='running')sfxX(c.slot==='beam'?'al-cut-plug':'al-cut-beta',1);};
      CINE_ART.altman=whole;
      if(typeof CINE_F_LOCAL!=='undefined')CINE_F_LOCAL.altman=local;
    }
    Object.assign(HERO_SFX,{
      sk_alproto:()=>tone('triangle',385,860,.135,.24,0,.12),
      'al-proto-start':()=>{noise(.13,.20,2480,1.6,'bandpass',0,.12,3400);tone('triangle',636,1172,.16,.19,.03,.14);},
      'al-proto-hit':()=>tone('sine',1204,510,.09,.17,0,.08),
      sk_alassist:()=>tone('triangle',326,183,.12,.18),
      'al-tray':()=>{noise(.14,.22,958,.83,'bandpass',0,.15,1475);tone('sine',464,222,.145,.16);},
      'al-refill':()=>arp([440,660,895],.025,.10,.15,'sine',0,.16),
      sk_alsandbox:()=>{tone('sine',191,379,.24,.23,0,.16);tone('triangle',571,620,.16,.12,.06,.09);},
      'al-case-fail':()=>{noise(.20,.31,3090,1.23,'bandpass',0,.21,950);tone('triangle',528,221,.17,.19);},
      'al-test-validated':()=>arp([587,784,1175],.044,.12,.18,'triangle',0,.20),
      'al-iterate':()=>arp([1520,760],.027,.085,.17,'triangle',0,.16),
      sk_aldemo:()=>tone('triangle',222,653,.19,.24,0,.18),
      'al-demo-open':()=>{tone('triangle',148,69,.20,.31);noise(.29,.38,1557,1.28,'bandpass',.015,.17,723);},
      'al-pilot':()=>arp([370,492],.046,.14,.18,'triangle',0,.25),
      'al-stage-one':()=>{tone('sine',193,312,.32,.26,0,.19);noise(.18,.20,1310,1.31,'bandpass',0,.13,450);},
      'al-stage-two':()=>{tone('triangle',491,285,.26,.24);noise(.34,.26,2335,.95,'bandpass',0,.23,656);},
      'al-stage-live':()=>{tone('sine',141,38,.42,.54,0,.27);noise(.27,.32,3030,1.13,'bandpass',0,.27,314);},
      'al-cut-plug':()=>{arp([465,698,932],.065,.15,.19,'triangle',0,.21);noise(.30,.26,2324,1.02,'bandpass',.22,.14,1246);},
      'al-cut-beta':()=>pad([98,146,196,293],1.43,.41,'sine',0,.43),
    });
    const aFX=(p,mode,x,y,r,b,life,extra={})=>hkFx({kind:'new-grid',by:p,x,y,r,a:mode,b,life,...extra});
    function aReceipt(p,q,x,y,healed,life=14){
      aFX(p,55,q.x,q.y,healed?1:0,0,life,{px:x,py:y,tg:q});
    }
    function aShield(p,n,mode,t=180){
      if(!p||!live(p))return false;
      const before=p.barrier||0;
      p.barrier=Math.min(25,before+n);p.barrierT=Math.max(p.barrierT||0,t);
      hkFx({kind:'new-screen',by:p,x:p.x,y:p.y,r:Math.max(1,p.barrier),a:2,b:mode,life:t,tick:o=>{
        o.x=p.x;o.y=p.y;o.z=p.z;
        if(!live(p)||p.barrier<=0)o.dead=true;
      }});
      return p.barrier>before;
    }
    function aPatch(p,x,y,r,l){
      const met=new Set();
      aFX(p,21,x,y,r,12,240,{tick:o=>{
        if(o.t<12||!live(p))return;
        for(const q of allies(p))if(live(q)&&!met.has(q)&&inZone(q,x,y,r)){
          met.add(q);const hp=q.hp;healP(q,9+4*l);gainMeter(q,8+(l===3?3:0),true);
          aReceipt(p,q,x,y,q.hp>hp);sfx('al-refill');
        }
      }});
    }
    function aPulse(p,mode,x,y,r,warm,dmg,ult,shieldMode,sh,energy,heal,sound,stage=null){
      const first=stage&&mode===41;
      aFX(p,mode,x,y,r,warm,warm+15,{px:stage?.origin.face??p.face,py:y,pvpRound:stage?.round,tick:o=>{
        if(!live(p)||o.t!==warm||stage?.source.cancelledStage)return;
        if(first)for(const q of G.players)if(stage.anchors.has(q.uid))lockUltStagePose(q);
        hkArea(p,x,y,r,{dmg,el:roster[2].el,kb:3,stun:17,ult:!!ult,noMeter:!!ult},
          stage?q=>!q.netGone&&(!first||stage.anchors.has(q.uid)):undefined,r*.54);
        if(first){stage.anchors.clear();stage.finished=true;}
        for(const q of allies(p))if(live(q)&&inZone(q,x,y,r)){
          const hp=q.hp;if(sh)aShield(q,sh,shieldMode,135);if(heal)healP(q,heal);gainMeter(q,energy,true);
          aReceipt(p,q,x,y,q.hp>hp);
        }
        sfx(sound);
      }});
    }
    set('alproto',7,19,(p,l)=>{
      const d=p.face,trial=p.altTrial;
      const emit=(y,mode)=>hkShot(p,'new-grid',{x:p.x+d*23,y,z:29,vx:d*(l>=2?15:12),r:33,a:mode,b:0,life:42,pierce:true,px:d,py:y,onHit:(o,e)=>{
        const hp=e.hp,s=e.barrier||0;
        atk(p,e,14+(l>=2?4:0),roster[2].el,{altProbe:trial});
        if(e.hp<hp||(e.barrier||0)<s){aFX(p,58,e.x,e.y,0,0,12,{z:e.z||0});sfx('al-proto-hit');}
      }});
      emit(p.y,11);if(l===3)emit(clamp(p.y+64,GT,GB),12);
      sfx('al-proto-start');
    });
    set('alassist',7,20,(p,l)=>{aPatch(p,ahead(p,78),p.y,l===3?110:85,l);sfx('al-tray');});
    set('alsandbox',5,18,(p,l)=>{
      const before=p.barrier||0,armed=aShield(p,6+3*l,1),trial=p.altTrial={until:G.frame+171,valid:armed,used:false,remaining:Math.max(0,p.barrier-before),last:p.barrier||0};
      hkFx({kind:'none',by:p,life:181,tick:o=>{
        if(!live(p)){if(p.altTrial===trial)trial.valid=false;o.dead=true;return;}
        // Base-game shields are pooled: conservatively debit observed loss from
        // this sandbox first. Other incoming shields never re-arm validation.
        const current=p.barrier||0;trial.remaining-=Math.max(0,trial.last-current);trial.last=current;
        if(trial.remaining<=0)trial.valid=false;
        if(o.t<171&&!(p.barrier>0)){
          gainMeter(p,10,true);trial.valid=false;o.dead=true;
          aFX(p,57,p.x,p.y,0,0,16);sfx('al-case-fail');
        }
      }});
      if(l===3)aShield(nearbyTeammate(p),5,2);
    });
    set('aldemo',10,25,(p,l)=>{
      const pilot=p.altValidationUntil>G.frame&&!!p.inp?.held?.down;
      if(pilot){p.altValidationUntil=0;if(p.altValidatedFx)p.altValidatedFx.dead=true;sfx('al-pilot');}
      aPulse(p,pilot?32:31,ahead(p,pilot?75:145),p.y,l>=2?165:141,27,l===3?38:29,false,3,6,7,0,'al-demo-open');
    });
    const AL_PULSE_FIRST=134,AL_PULSE_STEP=31,AL_PULSE_FINAL=AL_PULSE_FIRST+2*AL_PULSE_STEP;
    function altmanInside(q,x,y,r){
      const dx=(q.x-x)/(r+fw(q)*.4),dy=(q.y-y)/(r*.54);
      return dx*dx+dy*dy<=1;
    }
    HULT.altman={pvpStage:{
      altmanOpening:true,fireAt:42,recoveryAt:78,lockFrames:72,
      openingOrigin:(p,pose)=>{
        const x=ahead(p,110),y=pose.y;
        const eligible=G.players.filter(q=>!sameSide(p,q)&&live(q)&&!q.netGone&&altmanInside(q,x,y,AL_PULSE_FINAL));
        return {...pose,gateX:x,eligible:new Map(eligible.map(q=>[q.uid,{x:q.x,y:q.y,z:q.z}]))};
      },
      contains:(o,q)=>altmanInside(q,o.gateX,o.y,AL_PULSE_FIRST)
    },authoredDraw:true,draw:(p,T,t)=>{
      if(t>=42)return;
      const q=clamp(t/42,0,1),x=ahead(p,58),y=p.y-p.z-70;
      apaint('cards',x,y,63+q*80,69+q*35,.30+.48*q,.11*(1-q),p.face||1);
    },tick(p,T,fire){
      if(!fire)return;
      const stage=SRC?.stage?.profile.altmanOpening?SRC.stage:null;
      const x=stage?.origin.gateX??ahead(p,110),y=stage?.origin.y??p.y;
      if(stage){
        stage.emittedAltman=true;
        // Only the first ring holds players; later rings may affect any
        // original union occupant who walks into their actual warned areas.
        stage.source.anchors=stage.origin.eligible;
      }
      for(let i=0;i<3;i++)aPulse(p,41+i,x,y,AL_PULSE_FIRST+i*AL_PULSE_STEP,31+i*59,22+T*4,true,4,i===2?7:0,i===2?9:0,i===2?0:9+T,
        ['al-stage-one','al-stage-two','al-stage-live'][i],stage);
    }};
    function altmanHit(p,e,a,d,blocked){
      if(d<=0||blocked)return;
      const trial=a.altProbe;
      if(trial&&trial===p.altTrial&&trial.valid&&!trial.used&&trial.until>G.frame&&p.barrier>0&&trial.remaining>Math.max(0,trial.last-p.barrier)){
        trial.used=true;p.altValidationUntil=G.frame+150;
        if(p.altValidatedFx)p.altValidatedFx.dead=true;
        p.altValidatedFx=aFX(p,54,p.x,p.y,0,0,150);
        sfx('al-test-validated');
      }
      if(!regular(a))return;
      if(activate(p,a,d,blocked,8)){
        const k=SLOTS.reduce((a,b)=>p.cds[a]>p.cds[b]?a:b),before=p.cds[k];
        p.cds[k]=Math.max(0,before-60);
        if(before>p.cds[k]){aFX(p,52,p.x,p.y,SLOTS.indexOf(k),0,18);sfx('al-iterate');}
      }
      if(!p.altIteration||p.altIteration.dead||!G.hk?.includes(p.altIteration)){
        p.altIteration=aFX(p,51,p.x,p.y,p.sigK%8,0,1e7,{tick:o=>{
          if(!live(p)||p.cls!=='altman'||!G.players.includes(p)){o.dead=true;return;}
          o.r=p.sigK%8;
        }});
      }else p.altIteration.r=p.sigK%8;
    }
    Object.assign(HK,OP_ART.slots);HULT.oppenheimer=OP_ART.ult;
    const regular=a=>!!ATK[a.id]||!!ATK[a.id?.replace(/\*$/,'')];
    const activate=(p,a,d,b,n)=>d>0&&!b&&regular(a)&&(++p.sigK%n===0);
    const add=(id,ult,desc,sig,skills)=>{
      zhPairs.push(ult,desc,sig[0],sig[1]);
      const sk=skills.map(([k,n,cd,ds,type,levels],i)=>{
        zhPairs.push(n,ds,...levels);return [k,n[0],cd,i===3?50:0,ds[0],type,levels.map(v=>v[0])];
      });
      hkHero(id,{ult:ult[0],ud:desc[0],heal:id==='wright'||id==='altman',sig:{name:sig[0][0],desc:sig[1][0],...sig[2]},sk});
    };

    add('hawking',['EVENT HORIZON','事件视界'],['Place a large gravity well. It draws foes inward and bursts after three seconds.','展开大型引力井，牵引敌人并在三秒后爆发。'],
      [['Curvature','时空弯曲'],['Every sixth unblocked damaging basic hit restores 8 energy.','每第六次未被格挡、造成伤害的普攻回 8 能量。'],{
        hit(p,e,a,d,b){if(activate(p,a,d,b,6))gainMeter(p,8,true);}
      }],[
      ['hawlens',['Gravity Lens','引力透镜'],300,['A lens in front damages and roots eligible foes for 1.5 s.','前方透镜造成伤害，并禁锢符合条件的敌人 1.5 秒。'],'CONTROL',
        [['One lens burst.','一次透镜爆发。'],['Stronger burst.','爆发伤害提高。'],['A wider lens catches more foes.','透镜更宽，可命中更多敌人。']]],
      ['hawwell',['Orbital Well','轨道引力井'],410,['A well slides grounded foes inward, then pulses.','引力井把地面敌人向中心拉动，结束时打出脉冲。'],'ZONE',
        [['One pulse after the pull.','牵引后打出一次脉冲。'],['Pull from farther out.','牵引范围增加。'],['The pulse hits harder.','脉冲伤害提高。']]],
      ['hawshade',['Information Screen','信息屏'],420,['Get a shield and give a smaller one to a nearby ally.','自己获得护盾，附近一名队友获得较小护盾。'],'SHIELD',
        [['7 shield for you, 4 for an ally.','自身 7 点护盾，队友 4 点。'],['9 and 5 shield.','护盾提升到 9 和 5。'],['11 and 6 shield.','护盾提升到 11 和 6。']]],
      ['hawrad',['Hawking Radiation','霍金辐射'],520,['Two expanding waves hit a marked area. The first roots eligible foes for 1.5 s.','标记区打出两道扩张波。第一道禁锢符合条件的敌人 1.5 秒。'],'ZONE',
        [['Two delayed waves.','延迟打出两道波。'],['The waves hit harder.','波的伤害提高。'],['A wider third wave.','额外打出一道更宽的外环。']]]
    ]);
    add('wright',['KITTY HAWK RELAY','基蒂霍克接力'],['Send two gliders in opposite directions. Their landing points restore ally HP and energy.','两架滑翔机沿相反方向飞行；降落点为友军回血回能。'],
      [['Co-Pilots','双人驾驶'],['Every fifth unblocked damaging basic hit grants 3 energy to you and a nearby ally.','每第五次未被格挡、造成伤害的普攻给自己及附近队友各回 3 能量。'],{
        authoredCastPulse:()=>true,hit(p,e,a,d,b){if(activate(p,a,d,b,5)){gainMeter(p,3,true);const q=nearbyTeammate(p);if(q){gainMeter(q,3,true);WR_ART.emit(WR_ART.ACT.lift,p,17,{tg:q});}else WR_ART.emit(WR_ART.ACT.lift,p,17,{tg:p});}}
      }],[
      ['wrglide',['Crosswind Glide','侧风滑翔'],310,['Glide through the lane and hit each foe once.','沿直线滑翔，每个敌人只受击一次。'],'MOVE',
        [['Glide 180 units.','滑翔 180 单位。'],['Glide 220 units.','滑翔 220 单位。'],['Glide 250 units and hit harder.','滑翔 250 单位，伤害提高。']]],
      ['wrcheck',['Rally Checkpoint','接力检查点'],400,['Each ally entering your checkpoint heals and gains energy once.','每位经过检查点的友军获得一次回血和能量。'],'HEAL',
        [['Checkpoint lasts 4 s.','检查点持续 4 秒。'],['The checkpoint gives more energy.','提供更多能量。'],['The checkpoint is wider.','范围更宽。']]],
      ['wrwing',['Wing Warp','变形机翼'],430,['Shield a nearby ally and yourself. Without an ally, take the stronger shield.','给附近队友大护盾、自己小护盾；没有队友则给自己大护盾。'],'SHIELD',
        [['The large shield absorbs 9.','大护盾吸收 9 点伤害。'],['The large shield absorbs 12.','吸收 12 点伤害。'],['The large shield absorbs 15.','吸收 15 点伤害。']]],
      ['wrflight',['Controlled Flight','受控飞行'],540,['A glider sweeps one straight lane and drops aid at its end. During launch, hold back while grounded inside your own ready checkpoint to use its lane.','滑翔机沿一条直线飞行，在终点放下补给。起飞时脚踩自己已就绪的补给站并按住后退方向，滑翔机会沿补给站所在路线飞行。'],'DAMAGE',
        [['One glider pass and one aid point.','一次滑翔和一个补给点。'],['The pass hits harder.','滑翔伤害提高。'],['The pass flies farther.','滑翔距离增加。']]]
    ]);
    add('altman',['PUBLIC BETA','公开测试'],['Three waves expand from a hub, damaging foes and healing or shielding nearby allies. In PvP, only the first ring locks opponents; later rings hit only fighters who started inside the widest ring and are still in range.','测试中心扩散三次波动，伤害敌人，并为周围友军治疗或护盾。PvP 仅第一圈锁定；后两圈只命中开招时已在最大范围内、且仍处于本圈范围的目标。'],
      [['Iteration','迭代'],['Every eighth unblocked damaging basic hit cuts one second off your longest remaining cooldown.','每第八次未被格挡、造成伤害的普攻使剩余冷却最长的技能缩短一秒。'],{
        reset(p){p.altTrial=p.altIteration=p.altValidatedFx=null;p.altValidationUntil=0;},hit:altmanHit
      }],[
      ['alproto',['Rapid Prototype','快速原型'],320,['Send a piercing prototype down the lane.','向正前方发送可穿透敌人的原型。'],'DAMAGE',
        [['One prototype.','发射一个原型。'],['Faster and stronger prototype.','原型飞得更快，伤害提高。'],['A second parallel prototype.','平行路线额外发射一个。']]],
      ['alassist',['Assistant Loop','助手循环'],405,['A patch heals each entering ally and grants energy once.','每位进入补丁区的友军获得一次回血和能量。'],'HEAL',
        [['Patch lasts four seconds.','补丁区持续四秒。'],['Stronger healing.','回血量提高。'],['Wider patch with more energy.','范围扩大，提供更多能量。']]],
      ['alsandbox',['Sandbox','沙盒'],470,['Gain a shield. Early break returns energy. A clean Q fired and landed while a newly added sandbox shield holds validates one close Demo.','获得护盾，提前破盾时回能。新增沙盒护盾仍在时发出并有效命中 Q，可验证一次近距演示。'],'SHIELD',
        [['9 shield for 3 s; a break grants 10 energy.','3 秒内获得 9 点护盾，破盾回 10 能量。'],['12 shield.','12 点护盾。'],['15 shield and a smaller one for a nearby ally.','15 点护盾，附近队友也获得小护盾。']]],
      ['aldemo',['Demo Day','演示日'],550,['Damage foes and resupply allies in a delayed field. Hold Down to spend a validation from the last 2.5 s and place the same field closer (75 instead of 145).','延迟伤害区域内的敌人并补给友军。按住向下可消耗 2.5 秒内的验证，将同一范围从前方 145 改到前方 75。'],'ZONE',
        [['One delayed demo pulse.','一次延迟演示脉冲。'],['A larger demo.','演示范围扩大。'],['The pulse hits harder.','脉冲伤害提高。']]]
    ]);
    add('oppenheimer',['BIRTH OF A STAR','恒星诞生'],['Three clearly marked rings expand from a miniature star. Leave the colored area before each pulse.','小恒星扩张三道明示星环。每次脉冲前可走出标记区域。'],
      [['Constellation','星图'],['Damaging clean Q and E hits grant up to three star motes. F consumes them for more damage.','Q/E 命中并造成伤害时积攒星尘，最多三层；F 消耗层数强化伤害。'],{
        ...OP_ART.passive
      }],[
      ['opquark',['Starlight Thread','星光丝'],300,['A fast ribbon of starlight can collect star motes. Hold Up or Down to bend its path.','向前释放快速星光，命中积攒星尘。'],'DAMAGE',
        [['One thread.','一道星光。'],['Increased thread damage.','星光伤害提高。'],['A second parallel thread.','平行路线额外放出一道。']]],
      ['oporbit',['Orbital Pattern','轨道图案'],380,['Star cells shine in sequence and collect star motes on hit.','星格依次闪耀；命中积攒星尘。'],'ZONE',
        [['Three sequential cells.','三个星格依次爆发。'],['The cells hit harder.','星格伤害提高。'],['Adds a fourth cell.','追加第四个星格。']]],
      ['opveil',['Quiet Nebula','静谧星云'],410,['Shield yourself and step back. The cloud roots ordinary foes for 1.5 s on first entry; bosses resist.','获得护盾并后撤。普通敌人首次进入星云时定身 1.5 秒，首领有抗性。'],'SHIELD',
        [['Step back and gain 6 shield.','后撤并获得 6 点护盾。'],['Gain 8 shield.','获得 8 点护盾。'],['Gain 10 shield and leave a wider cloud.','获得 10 点护盾及更宽的星云。']]],
      ['opnova',['Nova Pulse','新星脉冲'],520,['Consume stored stars for a stronger delayed burst. Works even without stars.','消耗星尘加强延迟爆发；没有星尘也能使用。'],'DAMAGE',
        [['Up to three stars increase pulse damage.','最多三层星尘可强化爆发。'],['A wider pulse.','脉冲范围增加。'],['Stars add more damage.','每层星尘提供更多伤害。']]]
    ]);
  };
  // Translation pairs are populated while installation registers the kits.
  (globalThis.SMOG_DEBUT ||= []).push({roster,install,zhPairs});
})();
