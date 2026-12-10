'use strict';
const ROCK = (() => {
  if(!(['127.0.0.1','localhost'].includes(location.hostname)&&location.port==='53967'&&['private-eighteen','private-twenty','private-twenty-one','private-twenty-three-mechanics'].includes(new URLSearchParams(location.search).get('newKits'))))return null;
  const imgs = Object.fromEntries('shoulder grip taunt guard slide wind fly land burst impact rope pad belt chalk canvas plaque-f plaque-i f-load f-land f-impact rope-lash'.split(' ').map(key => {
    const im=new Image(); im.decoding='async'; im.src='fx/rock-'+key+'.webp'; return [key,im];
  }));
  const ready=()=>Object.values(imgs).every(i=>i.naturalWidth>0);
  const lastCue=new WeakMap();
  const continued=(p,slot)=>{
    const c=lastCue.get(G);
    return c&&c.uid===p.uid&&c.slot===slot&&Math.abs(G.frame-c.frame)<68;
  };
  const title='The Main Event', q='Shoulder Check', e='Whip Rebound', r='Ring Veteran', f='Samoan Drop', i='The People’s Elbow';
  const qs='Step into a short shoulder block. It only hits the first grounded opponent in its path.';
  const es='Hook the nearest foe in front, then bounce them back toward you off the ropes if they remain within the rebound lane.';
  const rs='Brace for one frontal attack, reducing its damage and earning a mark of Crowd Heat. Throws and ultimates still go through.';
  const fs='Slide in for a close slam. Crowd Heat can widen the slam and reduce recovery. Move out before the slam lands; dash invulnerability alone does not protect.';
  const us='Set the ring across the nearby lane, wind up and drop the elbow. In PvP, the impact uses the positions fixed at the opening cue; opponents already outside the mat are safe.';
  const passive='Crowd Heat', ps='Landing Shoulder Check or absorbing a frontal hit with Ring Veteran banks one mark for 6 seconds. Samoan Drop spends it on contact.';
  const tx=[[title,'主赛之王'],[q,'肩撞突进'],[e,'边绳折返'],[r,'擂台老将'],[f,'萨摩亚抱摔'],[i,'人民之肘'],[passive,'观众热度'],
    [qs,'向前短步后沉肩，只击中路径上最近的地面敌人。'],
    [es,'勾住正前方最近的对手；对手若仍在返程跑道上，会借边绳反弹回你身边。'],
    [rs,'正面承受一次普通攻击时降低伤害，并获得一层观众热度。投技与大招不受影响。'],
    [fs,'滑步近身抱摔。命中时可消耗观众热度，略微扩大范围并缩短收招。结算前移出范围可以躲避，但闪避无敌帧不能免伤。'],
    [us,'在邻近区域亮出擂台，蓄势落肘。PvP 按登场时锁定的位置结算；开启前在擂台外的敌人不受伤。'],
    [ps,'肩撞命中，或擂台老将挡住正面攻击，可获得一层持续 6 秒的热度。萨摩亚抱摔命中时消耗它。']];
  const roster=[{id:'rock',name:'DWAYNE JOHNSON',zh:'巨石强森',roleIndex:3,arch:'warrior',hp:150,dmg:1,armor:1,
    col:'#edbc77',title,field:'Professional Wrestling',bio:'A ring veteran who controls where the fight happens: confront pressure, then turn the crowd’s momentum into a finishing slam.',
    el:'steel',style:'fist'}];
  tx.push(['Professional Wrestling','职业摔角'],[roster[0].bio,'擅长抢占擂台位置，先扛住压力，再借观众的热度完成终结。']);
  function paint(g,key,x,y,w,h,alpha=1,face=1,rot=0,fx=.5,fy=.5){
    const im=imgs[key]; if(!im?.naturalWidth||alpha<=0)return false;
    const s=Math.min(w/im.naturalWidth,h/im.naturalHeight),dw=im.naturalWidth*s,dh=im.naturalHeight*s;
    g.save();g.globalAlpha*=alpha;g.translate(x,y);if(rot)g.rotate(rot);if(face<0)g.scale(-1,1);g.drawImage(im,-dw*fx,-dh*fy,dw,dh);g.restore();return true;
  }
  const heat=p=>p.rockHeat>G.frame;
  const charge=p=>{p.rockHeat=G.frame+360;sfx('rock-roar');};
  const health=e=>Math.max(0,e.hp)+Math.max(0,e.barrier||0)+Math.max(0,e.tileHp||0);
  const emit=(p,kind,x,y,data={})=>hkFx({by:p,kind,x,y,a:p.face,life:23,pvpRound:G.pvp?.round,...data});
  const grounded=(e,n=44)=>(e.z||0)<n;
  const nearby=(p,len,wide)=>foes(p).filter(e=>live(e)&&grounded(e)&&Math.abs(e.y-p.y)<=wide&&(e.x-p.x)*p.face>=-12&&(e.x-p.x)*p.face<=len+fw(e)*.38)
    .sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
  const strike=(p,t,a,d=p.face)=>{const hp=health(t);hkHit(p,t,{by:p,el:'steel',...a},d);return health(t)<hp;};
  const mat=(p,e)=>grounded(e,52)&&Math.hypot((e.x-p.x-p.face*44)/(111+fw(e)*.4),(e.y-p.y)/54)<=1;
  const pose=(p,k,t)=>{
    if(k==='ult')return t<.4?['taunt',.51,119,0,0]:t<.68?['wind',.52,124,t*12,0]:t<.87?['fly',.51,83,t*43,-Math.sin((t-.68)/.19*Math.PI)*28]:['land',.51,97,38,0];
    if(k==='rkShoulder')return t<.21?['guard',.51,115,0,0]:['shoulder',.53,110,5,0];
    if(k==='rkWhip')return t<.64?['grip',.50,112,8,0]:['wind',.54,117,0,0];
    if(k==='rkBrace')return t<.13?['taunt',.51,118,0,0]:['guard',.51,117,0,0];
    if(k==='rkDrop')return t<.3?['guard',.51,112,0,0]:t<.68?['slide',.48,94,t*14,0]:t<.82?['f-load',.54,113,t*8,0]:['f-land',.49,88,8,1];
    return null;
  };
  const body=(g,p,k,t,alpha=1)=>{
    const row=pose(p,k,t);if(!row)return false;
    const [key,ax,h,dx,dy]=row;
    return paint(g,key,dx,dy,215,h,alpha,1,0,ax,.995);
  };
  function onCue(g,p,c){
    const t=c.progress,d=p.face||1,k=c.slot==='ult'?'ult':'rkDrop';
    if(!ready())return;
    lastCue.set(G,{uid:p.uid,slot:c.slot,frame:G.frame});
    if(c.slot==='ult'){
      if(t<.58)paint(g,'belt',p.x+d*44,p.y-77-14*t,48+22*t,43,Math.min(1,t*6,(.58-t)*7),d,-.14*d);
    }else paint(g,'chalk',p.x+d*(25+t*24),p.y-6,62+t*23,28,Math.sin(t*Math.PI)*.75,d);
    g.save();g.translate(p.x,p.y-p.z);g.scale(d,1);
    // Finish the same pose in live battle: do not show an elbow/slam hitting twice.
    body(g,p,k,t*(c.slot==='ult'?.805:.72));
    g.restore();
  }
  function plaque(g,title,c){
    const ult=c.slot==='ult', im=imgs[ult?'plaque-i':'plaque-f'];if(!im.naturalWidth)return false;
    const t=c.progress, entering=Math.min(1,t*7), out=Math.min(1,(1-t)*8), a=Math.min(entering,out);
    const w=ult?272:216,h=ult?52:43,x=16+(c.reducedMotion?0:-22*(1-entering)),y=G.training?106:G.players.length>2?128:69;
    g.save();g.globalAlpha*=a;
    // Keep the horns and engraved end caps at native proportions. Only the central leather strip extends.
    const iw=im.naturalWidth,ih=im.naturalHeight,srcCap=Math.floor(iw*.27),cap=h*srcCap/ih;
    g.drawImage(im,0,0,srcCap,ih,x,y,cap,h);
    g.drawImage(im,srcCap,0,iw-2*srcCap,ih,x+cap,y,w-2*cap,h);
    g.drawImage(im,iw-srcCap,0,srcCap,ih,x+w-cap,y,cap,h);
    g.font='900 '+(ult?'20':'17')+'px system-ui';g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#ffedc7';g.strokeStyle='#15100f';g.lineWidth=3;g.strokeText(title,x+w*.53,y+h*.5,w*.72);
    g.fillText(title,x+w*.53,y+h*.5,w*.72);g.restore();return true;
  }
  function install(){
    const skills=[
      ['rkShoulder',q,275,0,qs,'MOVE',['Step in to meet a grounded opponent.','More shoulder damage.','Reach increases.']],
      ['rkWhip',e,420,0,es,'CONTROL',['Rebound follows after a short delay.','More rebound damage.','The rope lane widens.']],
      ['rkBrace',r,445,0,rs,'SHIELD',['One frontal hit is reduced by 50%.','The brace lasts longer.','Absorb 65% of one frontal hit.']],
      ['rkDrop',f,550,50,fs,'DAMAGE',['Slam hits one nearby opponent.','Higher slam damage.','The slam reaches slightly farther.']]
    ];
    const skillZh=[['Step in to meet a grounded opponent.','上步迎击地面敌人。'],['More shoulder damage.','提高肩撞伤害。'],['Reach increases.','增加肩撞距离。'],
      ['Rebound follows after a short delay.','短暂延迟后反弹。'],['More rebound damage.','提高反弹伤害。'],['The rope lane widens.','增加反弹跑道宽度。'],
      ['One frontal hit is reduced by 50%.','减少一次正面攻击的 50% 伤害。'],['The brace lasts longer.','延长架势持续时间。'],['Absorb 65% of one frontal hit.','吸收一次正面攻击的 65% 伤害。'],
      ['Slam hits one nearby opponent.','抱摔一名附近对手。'],['Higher slam damage.','提高抱摔伤害。'],['The slam reaches slightly farther.','略微增加抱摔距离。']];
    tx.push(...skillZh);
    hkHero('rock',{sk:skills,ult:i,ud:us,sig:{name:passive,desc:ps,authoredCastPulse:()=>ready(),
      hit:(p,t,a,d,blocked)=>{if(a.id==='rkShoulder'&&d>.05&&!blocked)charge(p);},
      hurt:(p,d,by,a)=>{
        if(!(p.rockGuard>G.frame)||!(d>0)||!by||a?.ult||a?.toss||a?.keepHeld||(by.x-p.x)*p.face<0)return d;
        p.rockGuard=0;charge(p);emit(p,'rk-brace-hit',p.x,p.y,{life:16});sfx('rock-rope');return d*(p.rockGuardLv>=3?.35:.5);
      },
      tick:p=>hkBadge(p,'rk-heat',(o,q)=>{o.a=q.face;o.b=heat(q)?1:0;})
    }});
    HK.rkShoulder={at:5,dur:20,move:true,ground:true,fn:(p,lv)=>{
      const x=p.x,d=p.face,len=lv===3?105:90;
      const t=nearby(p,len,26);const step=t?Math.max(0,(t.x-x)*d-43):len*.57;
      if(!pinned(p))p.x=clamp(x+d*step,30,W-30);
      if(t&&strike(p,t,{id:'rkShoulder',dmg:10+2*(lv-1),kb:6,stun:19}))
        emit(p,'rk-shoulder-hit',t.x,t.y,{life:17});
      emit(p,'rk-slide',p.x-d*22,p.y,{life:14}); sfx('rock-shoulder');
    }};
    HK.rkWhip={at:6,dur:29,ground:true,fn:(p,lv)=>{
      const t=nearby(p,101,lv>=3?43:34), d=p.face,x=p.x+d*100,y=p.y;
      if(!t)return;
      if(!strike(p,t,{id:'rkWhipGrip',dmg:4+(lv-1),kb:3,stun:14}))return;
      const end=clamp(x+d*15,32,W-32);
      const origin=p.x;
      emit(p,'rk-rope',end,y,{life:32,tg:t,tick:o=>{
        if(o.t!==16||!live(t)||!grounded(t,48))return;
        if(Math.abs(t.x-end)>90||Math.abs(t.y-y)>(lv>=3?43:34)||p.hp<=0)return;
        if(!strike(p,t,{id:'rkWhipReturn',dmg:8+2*(lv-1),kb:3,stun:22},-d))return;
        if(!pinned(t))t.x=clamp(t.x-d*Math.min(44,Math.max(0,(t.x-origin)*d-49)),30,W-30);
        emit(p,'rk-whip-hit',t.x,t.y,{life:17,a:-d});sfx('rock-rope');
      }});sfx('rock-rope');
    }};
    HK.rkBrace={at:2,dur:13,ground:true,fn:(p,lv)=>{
      p.rockGuard=G.frame+42+7*(lv-1);p.rockGuardLv=lv;
      emit(p,'rk-brace',p.x,p.y,{life:42+7*(lv-1),b:1,tick:o=>{
        o.x=p.x;o.y=p.y;o.a=p.face;o.b=p.rockGuard>G.frame&&p.hp>0?1:0;
        if(!o.b)o.life=Math.min(o.life,o.t+1);
      }});sfx('rock-rope');
    }};
    HK.rkDrop={at:12,dur:27,ground:true,fn:(p,lv)=>{
      const d=p.face,y=p.y,hot=heat(p);
      const len=(lv>=3?122:110)+(hot?17:0);
      const victims=foes(p).filter(e=>live(e)&&grounded(e,45)&&(e.x-p.x)*d>=-14&&(e.x-p.x)*d<=len+fw(e)*.4&&Math.abs(e.y-y)<39);
      const t=victims.sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
      const spot=clamp(t?t.x:p.x+d*len*.67,30,W-30);
      if(!pinned(p))p.x=clamp(p.x+d*Math.max(0,Math.min(42,(spot-p.x)*d-47)),30,W-30);
      emit(p,'rk-drop',spot,y,{life:21,b:t?1:0,z:hot?1:0});
      if(t&&strike(p,t,{id:'rkDrop',dmg:25+4*(lv-1),kb:7,stun:22,knockdown:true,hs:3})){
        if(hot){ p.rockHeat=0; p.t+=4; }
        sfx('rock-bell');
      }else sfx('rock-shoulder');
    }};
    HULT.rock={authoredDraw:true,impactFlash:()=>.09,
      pvpStage:{fireAt:12,recoveryAt:26,lockFrames:14,onePulse:true,contains:mat},
      draw:(p,T,t)=>{
        const fire=G.pvp?12:42;
        if(t<fire)paint(ctx,'canvas',p.x+p.face*44,p.y,222,104,Math.min(.86,.38+t*.03),p.face);
      },
      tick:(p,T,fire)=>{
        if(!fire)return;
        const launch=p.ultTok?.stage?.origin||p,center=launch.x+launch.face*44,y=launch.y;
        emit(p,'rk-ring',center,y,{life:29,a:launch.face});
        for(const t of foes(p).filter(e=>live(e)&&mat(launch,e))){
          if(strike(p,t,{id:'rkElbow',dmg:45+9*(T-1),knockdown:true,stun:35,kb:8,ult:true,noMeter:true,hs:4}))emit(p,'rk-elbow',t.x,t.y,{life:23});
        }
        sfx('rock-final');
      }
    };
    HERO_ACT_POSE.rock=p=>{
      if(p.state==='ult'){
        const fire=G.pvp?12:42;
        const progress=continued(p,'ult')?.805+.06*p.t/fire:.86*p.t/fire;
        return body(ctx,p,'ult',p.t<fire?progress:.88+.12*Math.min(1,(p.t-fire)/12));
      }
      if(p.state==='cast'&&p.cast?.startsWith('rk')){
        let progress=Math.min(1,p.t/HK[p.cast].dur);
        if(p.cast==='rkDrop')progress=p.t<12?(continued(p,'beam')?.72+.1*p.t/12:.82*p.t/12):.83+.17*(p.t-12)/15;
        return body(ctx,p,p.cast,progress);
      }
      return false;
    };
    CINE_PROFILE.rock={beam:.62,ult:1.33};
    CINE_ART.rock=(p,c,g)=>onCue(g,p,c);
    CINE_ART.rock.sound=c=>sfx(c.slot==='ult'?'rock-final':'rock-bell');
    CINE_F_LOCAL.rock=(p,c,g)=>onCue(g,p,c);
    HERO_SFX['rock-roar']=()=>noise(.28,.19,763,1.5,'bandpass',0,.13,291);
    HERO_SFX['rock-rope']=()=>tone('triangle',126,58,.17,.24);
    HERO_SFX['rock-shoulder']=()=>noise(.10,.24,690,1.4,'bandpass',0,.013,370);
    HERO_SFX['rock-bell']=()=>{tone('sine',740,704,.18,.12);tone('triangle',158,70,.14,.23);};
    HERO_SFX['rock-final']=()=>{tone('triangle',111,48,.25,.34);tone('sine',639,583,.24,.15,.07);};
  }
  function floor(g,c){
    if(c?.slot==='ult'){
      const p=G.players.find(p=>p.cls==='rock'&&p.uid===c.uid);
      if(p)paint(g,'canvas',p.x+p.face*44,p.y-1,222,107,Math.min(1,c.progress*6)*.81,p.face);
    }
    for(const p of G.players)if(p.cls==='rock'&&p.state==='ult'&&p.uid!==c?.uid)HULT.rock.draw(p,p.ultTier||1,p.t);
  }
  function wire(){
    for(const [id] of CLASSES.rock.sk)if(!CST.includes(id))CST.push(id);
    const fading=(o,d=12)=>Math.min(1,(o.t+1)/3,Math.max(0,(o.life-o.t)/d));
    // Append-only registrations: historic effect indices are host/guest wire IDs.
    hkKind('rk-slide',o=>paint(ctx,'chalk',o.x-o.a*o.t*.9,o.y-5,66+o.t*1.4,26,fading(o),o.a),false);
    hkKind('rk-shoulder-hit',o=>paint(ctx,'burst',o.x+o.a*o.t*.45,o.y-63,83+o.t,46,fading(o),o.a,.1),true);
    hkKind('rk-rope',o=>paint(ctx,'rope',o.x+o.a*(22+Math.sin(o.t*.9)*Math.max(0,12-o.t*.4)),o.y-45,104,65,fading(o),o.a),false);
    hkKind('rk-whip-hit',o=>paint(ctx,'rope-lash',o.x+o.a*(13+o.t*.9),o.y-41-o.t*.3,70+o.t*2,61,fading(o),o.a,-.18),true);
    hkKind('rk-brace',o=>{if(o.b)paint(ctx,'pad',o.x+o.a*35,o.y-55,29,44,fading(o,10)*.9,o.a);},true);
    hkKind('rk-brace-hit',o=>paint(ctx,'pad',o.x+o.a*(31+o.t*.9),o.y-56-o.t*.55,35+o.t,55,fading(o),o.a,-o.a*o.t*.026),true);
    hkKind('rk-heat',o=>{if(o.b)paint(ctx,'belt',o.x-o.a*28,o.y-o.z-7,26,21,.97,o.a);},true);
    hkKind('rk-drop',o=>paint(ctx,o.b?'f-impact':'chalk',o.x+o.a*o.t*.77,o.y-20,68+3*o.t+(o.z?17:0),52,fading(o),o.a),true);
    hkKind('rk-ring',o=>paint(ctx,'canvas',o.x,o.y,222,105,.8*fading(o,17),o.a),false);
    hkKind('rk-elbow',o=>paint(ctx,'impact',o.x,o.y-18,96+o.t*4,66+o.t*.92,fading(o,18),o.a),true);
  }
  (globalThis.SMOG_DEBUT ||= []).push({roster,zhPairs:tx,install});
  return {ready,plaque,floor,wire};
})();
