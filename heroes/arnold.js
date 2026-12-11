'use strict';
const ARNOLD = (() => {
  const enabled=['127.0.0.1','localhost'].includes(location.hostname)&&globalThis.SMOG_PRIVATE_ROSTER_PORTS.includes(location.port)&&new URLSearchParams(location.search).get('newKits')==='private-eighteen-release';
  if(!enabled)return null;
  const artKeys='jab slip brace bag lift wind press stomp punch dolly cover iron gantry grit marquee buckle lights'.split(' ');
  const imgs=Object.fromEntries(artKeys.map(k=>{
    const im=new Image();im.decoding='async';im.src='fx/arnold-'+k+'.webp';return [k,im];
  }));
  const ready=()=>Object.values(imgs).every(i=>i.naturalWidth>0);
  const names=['Spotter Check','Blocking Mark','Sandbag Station','Heavy Lift','FINAL TAKE','One More Take'];
  const desc=[
    'Drive a short jab into the nearest opponent. Catch an opponent during their attack wind-up to stun them for 1.5 s.',
    'Back-step and release a padded stunt dolly along your original line. Opponents can leave the line before it arrives.',
    'Put down a station of sandbags. Stay near the station to soak up to a set amount of frontal damage. It will not block grabs or ultimates.',
    'Lift the loaded barbell, then send a low wave of grit along the ground. One More Take stuns the first clean hit for 1.5 s. Move out of range before impact; dash invulnerability does not block it.',
    'Raise the studio lights and drop into a tremendous stomp. PvP locks initial targets within the lit floor area. Only foes inside that area are hit.',
    'Within 5 seconds, hit an opponent with both Spotter Check and Blocking Mark to earn one Take. Heavy Lift consumes it only when it connects.'
  ];
  const chineses=['卡拍刺拳','退步走位','沙袋阵地','重铁起举','终幕一镜','再来一条'];
  const zh=[
    '短促刺拳，击中最近的对手。抓住对手的攻击前摇可延长少许硬直。',
    '后撤并沿原跑道放出一辆带缓冲垫的道具车。道具车到来前，对手可移出跑道。',
    '在地上摆出沙袋。留在阵地附近可抵消有限的正面伤害。对抱摔及大招无效。',
    '举起杠铃后向地面推出一阵灰砂。拥有「再来一条」时，击中的首名对手会眩晕 1.5 秒。结算前可跑出范围，但闪避无敌帧不能免伤。',
    '举起片场灯架，踏下收镜。PvP 开场锁定聚光区域中的对手；区域外的对手不会受伤。',
    '5 秒内用卡拍刺拳和退步走位先后命中同一名对手，可记下一次「再来一条」。重铁起举命中时才消耗。'
  ];
  const lv=[
    [['Short range and fast recovery.','范围短，收招快。'],['More jab damage.','刺拳伤害提高。'],['Slightly longer reach.','刺拳距离略增。']],
    [['Dolly can hit each opponent once.','道具车对每名敌人仅命中一次。'],['A heavier dolly.','道具车撞击更重。'],['The dolly rolls farther.','道具车滚得更远。']],
    [['Absorbs up to 12 incoming damage.','最多吸收 12 点所受伤害。'],['Absorbs up to 15 incoming damage.','最多吸收 15 点所受伤害。'],['Absorbs up to 18 incoming damage.','最多吸收 18 点所受伤害。']],
    [['A grounded sweep after the lift.','举起杠铃后推出贴地冲击。'],['Stronger dust wave.','灰砂冲击伤害提高。'],['The wave reaches farther.','冲击距离增加。']]
  ];
  const roster=[{id:'arnold',name:'ARNOLD SCHWARZENEGGER',zh:'施瓦辛格',arch:'warrior',roleIndex:3,hp:149,dmg:1,armor:1,
    col:'#e6bf77',title:'The Last Frame',field:'Strength & Stunt Cinema',bio:'A disciplined strongman who controls the pace with a grounded stance, practical stage props and carefully timed strikes.',el:'smog',style:'fist'}];
  const zhPairs=[...names.map((x,n)=>[x,chineses[n]]),...desc.map((x,n)=>[x,zh[n]]),...lv.flat(),
    [roster[0].title,'最后一帧'],[roster[0].field,'力量训练与动作电影'],[roster[0].bio,'习惯用扎实的架势、片场道具和节奏精准的拳脚控制对局。']];
  const ids=['arCheck','arDolly','arStation','arLift'],max=(v)=>Math.max(0,Math.min(1,v));
  const cues=new WeakMap();
  const continuing=(p,slot)=>{const t=cues.get(G);return t&&t.uid===p.uid&&t.slot===slot&&Math.abs(G.frame-t.frame)<64;};
  function image(g,key,x,y,w,h,a=1,d=1,rot=0,f=.5,v=.5){
    const im=imgs[key];if(!im?.naturalWidth||a<=0)return false;
    const k=Math.min(w/im.naturalWidth,h/im.naturalHeight),dw=k*im.naturalWidth,dh=k*im.naturalHeight;
    g.save();g.globalAlpha*=max(a);g.translate(x,y);if(rot)g.rotate(rot);if(d<0)g.scale(-1,1);
    g.drawImage(im,-dw*f,-dh*v,dw,dh);g.restore();return true;
  }
  const emit=(p,kind,x,y,params={})=>hkFx({by:p,kind,x,y,a:p.face,life:26,pvpRound:G.pvp?.round,...params});
  const rawHealth=e=>Math.max(0,e.hp)+Math.max(0,e.barrier||0)+Math.max(0,e.tileHp||0);
  const strike=(p,e,a,d=p.face)=>{
    const before=rawHealth(e);
    hkHit(p,e,{id:'arMisc',el:'smog',hs:2,by:p,...a},d);
    return rawHealth(e)<before;
  };
  const forward=(p,e,r,b)=>{
    const d=(e.x-p.x)*p.face;
    return d>=-9&&d<=r+fw(e)*.4&&Math.abs(e.y-p.y)<=b&&(e.z||0)<52;
  };
  const lightZone=(p,e)=>forward(p,e,190,55);
  const sourceX=(p,delta)=>clamp(p.x+p.face*delta,30,W-30);
  const take=p=>p.arTake>G.frame;
  function artist(g,p,k,v){
    let key, height=120, x=0,y=0;
    if(k==='arCheck'){key=v<.27?'brace':'jab';x=v<.27?0:7;}
    else if(k==='arDolly'){key=v<.68?'slip':'brace';height=v<.68?96:113; x=-5;}
    else if(k==='arStation'){key=v<.46?'brace':'bag';height=v<.46?119:99;}
    else if(k==='arLift'){
      key=v<.14?'wind':v<.52?'bag':'lift';height=key==='bag'?101:key==='wind'?112:119;
      if(v>=.81)y=(v-.81)*9;
    }else if(k==='ult'){
      key=v<.33?'brace':v<.81?'press':'stomp';
      height=key==='press'?154:key==='stomp'?111:117;
      if(key==='press'){
        const raised=max((v-.33)/.45); y=(1-raised)*9;
        image(g,'gantry',10,-height+9+(1-raised)*42,154,48,max((v-.33)*8),1);
      }
    }else return false;
    image(g,key,x,y,197,height,1,1,0,.48,.992);
    if(k==='arLift'&&v>=.14&&v<.83){
      // The plated bar travels from the floor to wrist height, never across the face.
      const lift=max((v-.2)/.55);
      image(g,'iron',4+lift*3,-(14+lift*35),88,25,Math.min(1,(v-.14)*20),1,-.05*lift);
    }
    return true;
  }
  function curtain(p,c,g){
    if(!ready())return;
    cues.set(G,{uid:p.uid,slot:c.slot,frame:G.frame});
    const t=c.progress,ult=c.slot==='ult',d=p.face||1;
    if(!ult)image(g,'grit',p.x+d*(15+t*22),p.y-5,75+t*32,38,Math.sin(t*Math.PI)*.6,d);
    g.save();g.translate(p.x,p.y-p.z);g.scale(d,1);
    artist(g,p,ult?'ult':ids[3],t*(ult?.79:.72));g.restore();
  }
  function plaque(g,title,c){
    const isU=c.slot==='ult',im=imgs[isU?'marquee':'buckle'];if(!im.naturalWidth)return false;
    const e=max(c.progress*6),f=Math.min(e,max((1-c.progress)*6)),h=isU?51:43,w=isU?264:224;
    const x=16+(c.reducedMotion?0:15*(1-e)),y=(G.training?107:G.players.length>2?128:69)+(c.reducedMotion?0:-10*(1-e));
    const iw=im.naturalWidth,ih=im.naturalHeight,cap=Math.floor(iw*.24),cw=h*cap/ih;
    g.save();g.globalAlpha*=f;
    g.drawImage(im,0,0,cap,ih,x,y,cw,h);
    g.drawImage(im,cap,0,iw-2*cap,ih,x+cw,y,w-2*cw,h);
    g.drawImage(im,iw-cap,0,cap,ih,x+w-cw,y,cw,h);
    g.font='900 '+(isU?'20':'17')+'px system-ui';g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#ffe6a6';g.strokeStyle='#130e07';g.lineWidth=3;g.strokeText(title,x+w*.5,y+h*.51,w*.75);
    g.fillText(title,x+w*.5,y+h*.51,w*.75);g.restore();return true;
  }
  function floor(g,c){
    const body=c?.slot==='ult'&&G.players.find(q=>q.uid===c.uid&&q.cls==='arnold');
    if(body){
      const b=Math.sin(c.progress*Math.PI);
      image(g,'lights',body.x+body.face*105,body.y-75,170,100,b*.31,body.face);
      vfxRangeRect(Math.min(body.x-body.face*9,body.x+body.face*206),Math.max(body.x-body.face*9,body.x+body.face*206),body.y-55,body.y+55,'#e6bf77',b*.42);
    }
  }
  function install(){
    hkHero('arnold',{ult:names[4],ud:desc[4],sk:ids.map((id,j)=>[id,names[j],[268,444,570,580][j],j===3?50:0,desc[j],['DAMAGE','MOVE','SHIELD','DAMAGE'][j],lv[j].map(row=>row[0])]),
      sig:{name:names[5],desc:desc[5],authoredCastPulse:()=>ready(),
        hit:(p,e,a,d,blocked)=>{
          if(d<=0||blocked||!['arCheck','arDolly'].includes(a.id))return;
          const marks=p.arMarks||(p.arMarks=new WeakMap()),prev=marks.get(e);
          if(prev&&prev.id!==a.id&&G.frame-prev.at<=300){
            p.arTake=G.frame+360;marks.delete(e);sfx('ar-clapper');
          }else marks.set(e,{id:a.id,at:G.frame});
        },
        hurt:(p,d,by,a)=>{
          const o=p.arCover;
          if(!o||o.dead||o.t>=o.life||o.b<=0||!by||d<=0||a?.ult||a?.toss||a?.keepHeld||
            Math.abs(p.x-o.x)>92||(p.x-o.x)*o.a>15||Math.abs(p.y-o.y)>38||(by.x-p.x)*o.a<0)return d;
          const absorbed=Math.min(o.b,d*.46);o.b-=absorbed;
          emit(p,'ar-scuff',o.x,o.y,{a:o.a,life:16});
          sfx('ar-bag');return d-absorbed;
        },
        tick:p=>hkBadge(p,'ar-ready',(o,q)=>{o.a=q.face;o.b=take(q)?1:0;})
      }});
    HK.arCheck={at:5,dur:18,ground:true,fn:(p,lv)=>{
      const t=foes(p).filter(e=>live(e)&&forward(p,e,lv===3?91:79,27)).sort((a,b)=>Math.abs(p.x-a.x)-Math.abs(p.x-b.x))[0];
      if(!t)return;
      const startup=t.isP&&t.state==='atk'&&t.t<(t.atk?.a0||0);
      const hp=t.hp,guard=t.isP&&t.guard>0&&p.face===-t.face;
      if(strike(p,t,{id:'arCheck',dmg:11+(lv-1)*2,kb:3,stun:startup?24:15})){
        if(startup&&!guard&&t.hp<hp&&t.state==='hurt'&&t.hurtF===G.frame)stunP(t,24,true);
        emit(p,'ar-punch',t.x,t.y,{z:44,life:16});
      }
      sfx('ar-jab');
    }};
    HK.arDolly={at:6,dur:24,move:true,ground:true,fn:(p,lv)=>{
      const d=p.face,x=sourceX(p,13),y=p.y,seen=new Set();
      if(!pinned(p))p.x=sourceX(p,-42);
      emit(p,'ar-dolly',x,y,{life:lv===3?29:25,tick:o=>{
        const dx=o.x; o.x=clamp(o.x+d*(7+.17*lv),30,W-30);
        for(const t of foes(p)){
          if(seen.has(t)||!live(t)||!forward({x:dx,y,face:d},t,22,28))continue;
          if(strike(p,t,{id:'arDolly',dmg:15+(lv-1)*3,kb:5,stun:20},d)){seen.add(t);emit(p,'ar-scuff',t.x,t.y,{life:15,a:d});}
        }
        if(o.x===dx)o.life=Math.min(o.life,o.t+4);
      }});sfx('ar-roll');
    }};
    HK.arStation={at:7,dur:24,ground:true,fn:(p,lv)=>{
      if(p.arCover)p.arCover.dead=true;
      const budget=12+3*(lv-1);
      p.arCover=emit(p,'ar-sandbags',sourceX(p,43),p.y,{life:155,b:budget,r:budget,tick:o=>{
        if(p.hp<=0||o.b<=.05)o.life=Math.min(o.life,o.t+10);
      }});sfx('ar-bag');
    }};
    HK.arLift={at:13,dur:32,ground:true,fn:(p,lv)=>{
      const x=p.x,y=p.y,d=p.face,limit=lv===3?159:137,seen=new Set();let enhanced=take(p);
      emit(p,'ar-wave',sourceX(p,13),y,{life:23,b:enhanced?1:0,tick:o=>{
        const last=(o.x-x)*d;
        if(last>=limit)return;
        o.x=clamp(x+d*Math.min(limit,Math.max(0,o.t*9.2)),30,W-30);
        for(const t of foes(p)){
          if(seen.has(t)||!live(t)||(t.x-x)*d>limit+fw(t)*.4||!forward({x:x+d*Math.max(0,last-8),y,face:d},t,24,34))continue;
          const extra=enhanced&&take(p);
          const hp=t.hp,guard=t.isP&&t.guard>0&&d===-t.face;
          const stun=extra?(t.isP||bossy(t)?43:90):22;
          if(strike(p,t,{id:'arLift',dmg:25+(lv-1)*4,kb:extra?3:7,stun},d)){
            if(extra&&t.isP&&!guard&&t.hp<hp&&t.state==='hurt'&&t.hurtF===G.frame)stunP(t,43,true);
            seen.add(t);emit(p,'ar-scuff',t.x,t.y,{life:15,a:d,b:extra?1:0});
            if(extra){p.arTake=0;enhanced=false;}
          }
        }
      }});sfx('ar-lift');
    }};
    HULT.arnold={authoredDraw:true,impactFlash:()=>.11,
      pvpStage:{fireAt:13,recoveryAt:28,lockFrames:15,onePulse:true,contains:lightZone},
      tick:(p,T,fire)=>{
        if(!fire)return;
        const origin=p.ultTok?.stage?.origin||p, x=clamp(origin.x+origin.face*96,40,W-40),y=origin.y;
        emit(p,'ar-last',x,y,{a:origin.face,life:27});
        for(const t of foes(p).filter(e=>live(e)&&lightZone(origin,e)))
          if(strike(p,t,{id:'arLast',dmg:48+(T-1)*9,kb:9,stun:32,knockdown:true,ult:true,noMeter:true},origin.face))
            emit(p,'ar-scuff',t.x,t.y,{a:origin.face,life:14});
        sfx('ar-finale');
      }
    };
    HERO_ACT_POSE.arnold=p=>{
      if(p.state==='ult'){
        const fire=G.pvp?13:42;
        return artist(ctx,p,'ult',p.t>=fire?.82+max((p.t-fire)/18)*.18:continuing(p,'ult')?.79+.029*p.t/fire:.8*p.t/fire);
      }
      if(p.state!=='cast'||!ids.includes(p.cast))return false;
      const h=HK[p.cast],impact=h.at,
        v=p.cast===ids[3]?(p.t>=impact?.82+.18*max((p.t-impact)/16):continuing(p,'beam')?.72+.08*p.t/impact:.80*p.t/impact)
          :p.t>=impact?.57+.43*max((p.t-impact)/(h.dur-impact)):.55*p.t/impact;
      return artist(ctx,p,p.cast,v);
    };
    CINE_PROFILE.arnold={beam:.56,ult:1.27};
    CINE_ART.arnold=(p,c,g)=>curtain(p,c,g);
    CINE_F_LOCAL.arnold=(p,c,g)=>curtain(p,c,g);
    CINE_ART.arnold.sound=c=>sfx(c.slot==='ult'?'ar-clapper':'ar-lift');
    HERO_SFX['ar-jab']=()=>noise(.09,.25,660,1.5,'bandpass',0,.01,320);
    HERO_SFX['ar-roll']=()=>{noise(.20,.17,780,1.4,'bandpass',0,.02,281);tone('triangle',128,92,.16,.18);};
    HERO_SFX['ar-bag']=()=>tone('sine',115,56,.15,.19);
    HERO_SFX['ar-lift']=()=>tone('triangle',172,77,.17,.19);
    HERO_SFX['ar-finale']=()=>{tone('triangle',117,42,.24,.32);tone('sine',528,486,.24,.13,.03);};
    HERO_SFX['ar-clapper']=()=>noise(.12,.22,1646,1.7,'bandpass',0,.005,863);
  }
  function wire(){
    for(const id of ids)if(!CST.includes(id))CST.push(id);
    const fade=(o,d=9)=>max(Math.min((o.t+1)*.33,(o.life-o.t)/d));
    hkKind('ar-punch',o=>image(ctx,'punch',o.x+o.a*o.t*.6,o.y-o.z,81+o.t,52,fade(o),o.a),true);
    hkKind('ar-dolly',o=>image(ctx,'dolly',o.x,o.y-22+Math.sin(o.t*.7)*1.4,91,58,fade(o),o.a),false);
    hkKind('ar-sandbags',o=>image(ctx,'cover',o.x,o.y-24,86,52,fade(o),o.a),false);
    hkKind('ar-scuff',o=>image(ctx,'grit',o.x+o.a*o.t*.5,o.y-16,47+o.t*1.7,27+o.t,fade(o),o.a,-.16*o.a),true);
    hkKind('ar-wave',o=>image(ctx,'grit',o.x,o.y-9,77+o.t*2,52,fade(o,12),o.a),false);
    hkKind('ar-last',o=>{
      image(ctx,'lights',o.x,o.y-70,227,132,fade(o,17)*.46,o.a);
      image(ctx,'punch',o.x,o.y-8,118+o.t*4,51,fade(o,17)*.75,o.a);
    },false);
    hkKind('ar-ready',o=>{if(o.b)image(ctx,'buckle',o.x-o.a*30,o.y-o.z-6,28,15,.95,o.a);},true);
  }
  (globalThis.SMOG_DEBUT||=[]).push({roster,zhPairs,install});
  return {ready,plaque,floor,wire};
})();
