/* Four imperial-era kits; the loader installs them after the shared engine helpers. */
(globalThis.SMOG_DEBUT ||= []).push({
  roster:[
    {id:'qin',name:'QIN SHI HUANG',zh:'秦始皇',roleIndex:3,arch:'warrior',hp:150,dmg:1,armor:.94,col:'#fbd375',el:'steel',motif:'gear',
      title:'The First Emperor',field:'Imperial Court',bio:'A defensive fighter who turns an empty lane into a formation.',
      look:{body:'#282831',legs:'#332b32',shaft:'#ad8347',chest:'robe',trim:'#b79a51',hair:'#17151b',hairStyle:'bun',skin:'#ebba93',eye:'#40353f',boot:'#201927',weapon:'scroll'}},
    {id:'yuanzhang',name:'ZHU YUANZHANG',zh:'朱元璋',roleIndex:0,arch:'healer',hp:112,dmg:1,armor:1,col:'#ff9c78',el:'energy',motif:'cash',
      title:'The Hongwu Founder',field:'Ming Court',bio:'A support captain who turns a defensible encampment into recovery and supplies.',
      look:{body:'#8f342a',legs:'#502830',shaft:'#ad8347',chest:'robe',trim:'#e69254',hair:'#241c25',hairStyle:'cap',capCol:'#391f2a',skin:'#e9ae8a',eye:'#39242b',boot:'#301c2a',beard:'short',weapon:'staff'}},
    {id:'lubu',name:'LÜ BU',zh:'吕布',roleIndex:1,arch:'warrior',hp:126,dmg:1.06,armor:1,col:'#ee809f',el:'energy',motif:'spark',utility:'root',
      title:'The Flying General',field:'Three Kingdoms',bio:'A high-risk duelist who uses short combinations to set up one dangerous hit.',
      look:{body:'#412b44',legs:'#35233d',shaft:'#8f647f',chest:'armor',trim:'#be5376',hair:'#201627',hairStyle:'short',skin:'#e2a67d',eye:'#412b39',boot:'#251923',weapon:'staff'}},
    {id:'guanyu',name:'GUAN YU',zh:'关羽',roleIndex:2,arch:'warrior',hp:139,dmg:1,armor:.96,col:'#63dab3',el:'flow',motif:'leaf',
      title:'The Jade General',field:'Three Kingdoms',bio:'A patient controller who shapes the lanes his team can fight in.',
      look:{body:'#1e694e',legs:'#213d34',shaft:'#a07848',chest:'robe',trim:'#dfad65',hair:'#24232b',hairStyle:'cap',capCol:'#214c40',skin:'#ce8c75',eye:'#352721',boot:'#1e282b',beard:'long',weapon:'staff'}},
  ],
  copy:{
    qiSentinel:'A marked sentinel strikes the same circle twice.',
    qiJade:'Gain a 13 HP shield for 2.5 s.',
    qiWall:'Gain a 10 HP shield. The flag line remains for 1.2 s; first eligible contact roots that foe for 1.5 s.',
    zyRation:'Restore up to 3.6 HP to yourself and the nearest ally in reach.',
    zyBanner:'You and the nearest ally in reach gain a 7 HP shield for 2.5 s.',
    zyCamp:'Raise a camp for 3 s. It heals allies inside and strikes opponents twice.',
    lbTempo:'Your next clean basic hit within 3 s deals 35% more damage.',
    lbBreak:'After a 0.55 s warning, strike the marked lane. Leave the lane or guard; normal dodge frames do not stop an in-range hit.',
    gyCrescent:'Send a jade crescent down the lane. A clean hit roots for 1.5 s.',
    gyWard:'Gain a 10 HP shield. A nearby fighter who breaks it is stunned for 1.5 s.',
    gyGate:'Strike the marked lane, then leave a crossbar for 2 s. It roots grounded opponents for 1.5 s on their first crossing.',
  },
  zhPairs:[
    ['A defensive fighter who turns an empty lane into a formation.','擅长就地布阵，以旗墙和兵马俑守住阵线。'],
    ['A support captain who turns a defensible encampment into recovery and supplies.','在易守的位置扎营，为队友补充生命和能量。'],
    ['A high-risk duelist who uses short combinations to set up one dangerous hit.','擅长用短连招抓住破绽，再挥戟重击。'],
    ['A patient controller who shapes the lanes his team can fight in.','用月牙斩和封关术限制敌人的走位，为队友创造机会。'],
    ['Hold position to reduce incoming damage.','站稳阵脚以降低承伤。'],
    ['Place the sentinel ahead of the enemy.','把兵马俑放在敌人前进的路上。'],
    ['Build camps on the path your teammates want to hold.','在队友准备坚守的位置扎营。'],
    ['Basic attacks help fund your ally’s ultimate.','用普攻给队友补能量，帮助他们更快攒出大招。'],
    ['Weave in two basics before the next damaging skill.','先打中两次普攻，再接伤害技能。'],
    ['Use the straight charge to set up the close sweep.','先直线突进拉近距离，再接横扫。'],
    ['Use the crescent to create time to step toward the enemy.','先用月牙斩定住对手，再趁机靠近。'],
    ['After the first slash, opponents can go around either end of the crossbar or jump over it.','第一斩过后，对手可以从横栏两端绕过，或者跳过横栏。'],
    ['A short straight lane is struck.','打击前方一小段直线范围。'],
    ['Reach increased.','攻击距离增加。'],
    ['Strikes harder.','提高伤害。'],
    ['Two strikes in a visible circle.','在标记圆圈内攻击两次。'],
    ['The circle grows.','圆形范围扩大。'],
    ['Adds a third strike.','追加第三次攻击。'],
    ['Gain a 16 HP shield.','获得 16 点护盾。'],
    ['Gain a 19 HP shield.','获得 19 点护盾。'],
    ['Gain a 22 HP shield.','获得 22 点护盾。'],
    ['Shield and one 1.5 s root per eligible target.','获得护盾，旗墙首次接触时短暂禁锢每个目标。'],
    ['Wider wall.','扩大旗墙范围。'],
    ['Wall lasts longer.','旗墙持续更久。'],
    ['A 0.4 s warning, then damage.','预警 0.4 秒后造成伤害。'],
    ['Larger area.','扩大作用范围。'],
    ['Knockdown in PvE.','在 PvE 中击倒敌人。'],
    ['Heal yourself and an ally.','治疗自己和一名友军。'],
    ['Heal more.','提高治疗量。'],
    ['Second nearby ally also heals.','额外治疗附近的一名队友。'],
    ['A short shield for both.','为自己和队友提供短时护盾。'],
    ['Shields increased.','提高护盾量。'],
    ['Shields last longer.','护盾持续更久。'],
    ['Localized healing and damage over 3 s.','在 3 秒内治疗营内队友并伤害营内敌人。'],
    ['Larger camp.','扩大营地范围。'],
    ['Stronger pulses.','强化营地脉冲。'],
    ['Advance up to 190 and strike.','向前突进最多 190 距离并攻击。'],
    ['Travel farther.','突进距离增加。'],
    ['Close frontal area damage.','伤害前方近距离范围内的敌人。'],
    ['The area is wider.','扩大攻击范围。'],
    ['Next clean basic gains 35% damage.','下一次未被格挡的普攻伤害提高 35%。'],
    ['Lasts longer.','持续时间延长。'],
    ['Also gain a 7 HP shield.','同时获得 7 点护盾。'],
    ['A 0.55 s warning precedes the strike.','预警 0.55 秒后发动攻击。'],
    ['The strike is longer.','攻击距离增加。'],
    ['The strike is stronger.','提高伤害。'],
    ['Step 105 and sweep.','前踏 105 距离并横扫。'],
    ['Step farther.','增加前踏距离。'],
    ['The sweep grows.','扩大横扫范围。'],
    ['The first clean hit roots for 1.5 s.','短暂禁锢第一个命中的敌人。'],
    ['Longer reach.','攻击距离增加。'],
    ['Pierces one additional target.','额外穿透一个目标。'],
    ['Gain a shield with a short interruption on break.','获得护盾，破盾时短暂打断附近敌人。'],
    ['Shield stronger.','提高护盾量。'],
    ['Shield lasts longer.','护盾持续更久。'],
    ['Damage followed by single pins.','造成伤害，随后短暂禁锢第一次碰到封锁区的敌人。'],
    ['Ward is longer.','延长封锁时间。'],
    ['Stronger hit and longer ward.','提高伤害，延长封锁时间。'],
    ['Standing still for 1.25 s reduces incoming damage by 18% until you move.','站定 1.25 秒后获得 18% 减伤，移动后失效。'],
    ['Every fourth clean basic hit supplies energy to a nearby teammate, or to you if alone.','每第 4 次未被格挡的普攻为附近队友提供能量；单人时供给自己。'],
    ['Two clean basic hits prime the next damaging skill to deal 20% more damage, within the usual caps.','两次未被格挡的普攻为下一次伤害技能提供 20% 增伤，仍受原伤害上限约束。'],
    ['Stand still for one second to prime your next heavy attack for 25% more damage.','站定一秒为下一次重击提供 25% 增伤。'],
    ['Gain a shield. Three staggered attacks hit the marked court.','获得护盾，对标记的阵地进行三次间隔攻击。'],
    ['Call in relief. Three spaced waves heal allies and damage foes in the marked camp.','召集援军，三次间隔脉冲治疗营地内的友军并伤害敌人。'],
    ['Warn both lanes, swing toward each in turn, then strike the marked center.','标出两侧兵线，依次重击，最后攻击标记的中心区域。'],
    ['Mark the pass and unleash three timed crescent impacts. Shield yourself and a nearby ally.','标出关口并释放三次间隔月牙冲击，同时为自己和附近的队友套盾。'],
    ['Strike the lane in front with a bronze seal.','以铜符直击前方兵线。'],
    ['Set a stone sentinel to claim nearby space.','放置兵马俑守卫以控制附近区域。'],
    ['Raise a jade barrier.','架起一道玉色护盾。'],
    ['Raise a shield and close the lane with a line of standards.','获得护盾并以旗阵封锁兵线。'],
    ['Drop a pennant whose flare strikes after a short warning.','放下小旗，短暂预警后点燃烽火。'],
    ['Share recovery with your closest nearby ally.','治疗自己与附近最近的队友。'],
    ['Guard your nearest nearby ally and yourself.','为自己和附近最近的队友提供护盾。'],
    ['Raise a camp that heals friends and strikes opponents twice.','建营治疗友军，并对敌人攻击两次。'],
    ['Rush down a compact lane, hitting each grounded foe once.','沿短兵线突进，命中每个地面敌人一次。'],
    ['Sweep a short area in front.','横扫前方较近区域。'],
    ['Prepare your next clean basic hit.','强化下一次未被格挡的普攻。'],
    ['Show a lane before striking it with a heavy hit.','先标记兵线，再蓄力重击。'],
    ['Step forward and sweep the landing area.','前踏并横扫落脚点附近。'],
    ['Send one crescent along the lane to briefly pin on contact.','沿兵线打出月牙，命中时短暂定身。'],
    ['Raise a shield. In PvE its break roots an eligible nearby enemy for 1.5 s.','获得护盾。护盾在 PvE 中破裂时，使一名符合条件的附近怪物定身 1.5 秒。'],
    ['Slash the marked lane, then briefly pin grounded opponents who cross the bar.','先斩击标记的路线，再短暂禁锢在地面跨过横栏的对手。'],

    ['First a lane strike, then one pin per opponent crossing.','先斩击路线，每名跨栏的对手最多被禁锢一次。'],
    ['Longer strike and farther crossbar.','斩击距离更长，横栏架得更远。'],
    ['Stronger hit and longer-lasting crossbar.','斩击更强，横栏持续更久。'],
    ['The First Emperor','始皇'],['The Hongwu Founder','洪武开国者'],['The Flying General','飞将'],['The Jade General','青龙将军'],
    ['Imperial Court','秦廷'],['Ming Court','明廷'],['Three Kingdoms','三国'],
    ['IMPERIAL ARRAY','天下一阵'],['HONGWU MUSTER','洪武大集'],['SKY-SPLITTING STANDARD','飞将破阵'],['JADE DRAGON PASS','青龙过关'],
    ['Hold the Court','守阵'],['Provisioner','筹粮'],['Unbroken Tempo','连势'],['Patience in Jade','沉锋'],
    ['Bronze Edict','铜符敕令'],['Terracotta Sentinel','兵马俑卫'],['Jade Carapace','玉壁'],['Wall of Standards','长城立旗'],
    ['Supply Signal','粮栈烽火'],['Shared Rations','分粮'],['Rally Banner','聚兵旗'],['Granary Camp','开仓扎营'],
    ['Crimson Charge','赤影突进'],['Sky Sweep','扫月'],['Flying Tempo','飞将斗志'],['Break the Line','冲阵斩'],
    ['Crossing Step','过关步'],['Jade Crescent','青龙月牙'],['Oath Ward','桃园誓护'],['Crescent Gate','封关'],
    ['A marked sentinel strikes the same circle twice.','标记区域内的兵马俑对同一范围攻击两次。'],
    ['Gain a 13 HP shield for 2.5 s.','获得持续 2.5 秒的 13 点护盾。'],
    ['Gain a 10 HP shield. The flag line remains for 1.2 s; first eligible contact roots that foe for 1.5 s.','获得 10 点护盾；旗墙持续 1.2 秒；首次有效接触使该对手定身 1.5 秒。'],
    ['Restore up to 3.6 HP to yourself and the nearest ally in reach.','你与范围内最近的队友各恢复最多 3.6 点生命。'],
    ['You and the nearest ally in reach gain a 7 HP shield for 2.5 s.','你和附近最近队友获得持续 2.5 秒的 7 点护盾。'],
    ['Raise a camp for 3 s. It heals allies inside and strikes opponents twice.','设营 3 秒；营内友军回血，营内对手受到两次攻击。'],
    ['Your next clean basic hit within 3 s deals 35% more damage.','3 秒内下一次未被格挡的普攻伤害提升 35%。'],
    ['After a 0.55 s warning, strike the marked lane. Leave the lane or guard; normal dodge frames do not stop an in-range hit.','预警 0.55 秒后打击标记通道。可离开通道或格挡；人在通道内时，普通闪避无敌帧不能免伤。'],
    ['Send a jade crescent down the lane. A clean hit roots for 1.5 s.','向前挥出青龙月牙，未被格挡的有效命中使对手定身 1.5 秒。'],
    ['Gain a 10 HP shield. A nearby fighter who breaks it is stunned for 1.5 s.','获得 10 点护盾，在附近打破盾的对手会眩晕 1.5 秒。'],
    ['Strike the marked lane, then leave a crossbar for 2 s. It roots grounded opponents for 1.5 s on their first crossing.','先斩击标记的路线，再留下持续 2 秒的横栏。对手在地面首次跨过横栏时若判定有效，会被定身 1.5 秒。'],
  ],
  install(){
    const gold='#fbd375', red='#fc9a72', blush='#f574a3', jade='#68e5bc';
    const atk=(dmg,more={})=>({dmg,el:'steel',...more});
    const inEllipse=(x,y,q,r,ry)=>Math.hypot((q.x-x)/r,(q.y-y)/ry)<=1;
    const team=(p,r=230)=>allies(p).filter(q=>q!==p&&q.hp>0&&inEllipse(p.x,p.y,q,r,115))
      .sort((a,b)=>targetDistance(p,a)-targetDistance(p,b));
    const shield=(p,hp,t)=>{if(p&&p.hp>0&&p.barrier<=hp){p.barrier=hp;p.barrierT=t;}};
    const sk=(id,name,cd,cost,desc,type,l1,l2,l3)=>[id,name,cd,cost,desc,type,[l1,l2,l3]];
    const ahead=(p,len)=>clamp(p.x+p.face*len,30,W-30);
    const zone=(kind,p,x,r,b,life,tick)=>hkFx({kind,by:p,x,y:p.y,r,b,life,tick});
    const lane=(kind,p,len,band,life,tick)=>hkFx({kind,by:p,x:p.x,y:p.y,r:len,a:p.face,b:band,life,tick});
    const insideLane=(o,e)=>e.z<16&&(e.x-o.x)*o.a>=0&&(e.x-o.x)*o.a<=o.r&&Math.abs(e.y-o.y)<o.b;

    // Keep the original qi-* HKK entries in their existing order. Frame phase and
    // pose mode travel in t/z, and facing / box geometry in a/b/r (no new packet fields).
    const QIN_EDICT_WIND=0, QIN_EDICT_HIT=1, QIN_FLAGS=2, QIN_FLAG_WIND=3;
    const QIN_TERRACOTTA=0, QIN_JADE=2, QIN_JADE_CHIPS=3, QIN_CAUGHT=4, QIN_WARD=5;
    const QIN_SENTINEL_BEATS=[28,78,128], QIN_COURT_BEATS=[28,62,96];
    const qinTiles={'qin-seal':1,'qin-sentinel':2,'qin-jade':2,'qin-banner':1,'qin-court':3,'qin-acts-a':6,'qin-acts-b':4};
    for(const key of Object.keys(qinTiles)){
      const im=new Image(); im.src='fx/'+key+'.webp'; FXI[key]=im;
    }
    const in01=v=>clamp(v,0,1), ease=v=>{const u=in01(v);return u*u*(3-2*u);};
    const qinFace=o=>o.a<0?-1:1;
    function qinProp(key,tile,x,y,maxW,maxH,alpha=1,angle=0,face=1,wearer=null){
      if(!fxOk(key)||alpha<=0||maxW<=0||maxH<=0)return;
      const im=FXI[key], cw=im.naturalWidth/qinTiles[key], ch=im.naturalHeight;
      const fit=Math.min(maxW/cw,maxH/ch), w=cw*fit,h=ch*fit;
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);if(face<0)ctx.scale(-1,1);
      ctx.globalAlpha*=in01(alpha);
      ctx.drawImage(im,tile*cw,0,cw,ch,-w/2,-h/2,w,h);
      if(wearer)qinArmour(wearer,im,tile*cw,cw,ch,-w/2,-h/2,w,h);
      ctx.restore();
    }
    const qinCastActs={
      qiEdict:['qin-acts-a',0,3,8,18,122,117],
      qiSentinel:['qin-acts-a',1,4,8,19,94,113],
      qiJade:['qin-acts-a',2,5,5,14,122,115],
      qiWall:['qin-acts-b',0,1,11,24,117,107],
      ultimate:['qin-acts-b',2,3,42,65,125,119],
    };
    // Per-frame anchors match the cuirass and waist guards already painted
    // into each pose (x, y, width radius, height radius in source pixels).
    // The mask changes the material of those pixels, not the body silhouette.
    const qinMaterialAnchors={
      qin:[[119,108,32,39],[125,182,58,42]],
      qin_k0:[[134,106,30,36],[131,181,62,41]],
      qin_k1:[[127,106,30,37],[112,176,43,36]],
      qin_k2:[[129,104,33,38],[122,181,65,44]],
      qin_k3:[[133,99,30,38],[126,177,58,45]],
      qin_w:[[144,115,41,41],[142,174,62,44]],
      qin_h:[[147,106,36,42],[139,182,61,41]],
      'qin-acts-a':[
        [[163,104,32,40],[161,161,43,38]],
        [[207,149,31,44],[155,181,45,36]],
        [[167,107,34,40],[167,157,43,38]],
        [[156,128,38,31],[135,178,53,34]],
        [[153,104,32,40],[154,160,47,39]],
        [[176,116,40,43],[177,174,68,47]],
      ],
      'qin-acts-b':[
        [[175,106,34,39],[172,169,58,41]],
        [[179,142,42,39],[168,196,57,34]],
        [[174,107,41,33],[169,162,53,44]],
        [[175,133,37,43],[159,188,57,40]],
      ],
    };
    const qinMaterialCache=new WeakMap();
    function qinArmourLayer(im,sx,sw,sh){
      const k=im.src.split('/').at(-1)?.split('.')[0],tile=Math.round(sx/sw),areas=qinMaterialAnchors[k];
      const anchors=k?.startsWith('qin-acts-')?areas?.[tile]:areas;
      if(!anchors)return null;
      const frames=qinMaterialCache.get(im)||new Map();qinMaterialCache.set(im,frames);
      if(frames.has(tile))return frames.get(tile);
      const layer=document.createElement('canvas');layer.width=sw;layer.height=sh;
      const lc=layer.getContext('2d',{willReadFrequently:true});
      lc.drawImage(im,sx,0,sw,sh,0,0,sw,sh);
      const pixels=lc.getImageData(0,0,sw,sh),data=pixels.data;
      for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
        const i=(y*sw+x)*4,r=data[i],g=data[i+1],b=data[i+2];
        let region=0;
        for(const [px,py,rx,ry] of anchors)region=Math.max(region,ease((1-Math.hypot((x-px)/rx,(y-py)/ry))*5));
        // Preserve coral fabric, skin and bright gold inlays. Read the texture
        // underneath so every buckle, groove and engraved highlight stays put.
        const metal=ease((g-b-(r-g)*.68+3)/12),light=1-ease((r-142)/46),v=.22*r+.67*g+.11*b;
        if(data[i+3]<246||region<=0||metal<=0||light<=0){data[i+3]=0;continue;}
        data[i]=v*.53;data[i+1]=Math.min(255,v*1.50+22);data[i+2]=Math.min(255,v*1.19+12);
        data[i+3]=Math.round(255*region*metal*light);
      }
      lc.putImageData(pixels,0,0);frames.set(tile,layer);return layer;
    }
    function qinArmour(p,im,sx,sw,sh,x,y,w,h){
      const skin=qinWardSkin(p);if(!skin)return;
      const remain=NET.role==='guest'?(p.netStatus>>QIN_FADE_SHIFT)&15:p.barrierT||0;
      const ward=NET.role==='guest'?qinTrackedWard(p):qinOwnedWard(p);
      const entry=ward?ease((ward.t+1)/7):1;
      const alpha=ease(remain/13)*entry*(skin===QIN_JADE?.94:.73);
      if(alpha<=0)return;
      const layer=qinArmourLayer(im,sx,sw,sh);if(!layer)return;
      ctx.save();ctx.globalAlpha*=alpha;ctx.drawImage(layer,x,y,w,h);ctx.restore();
    }
    // Select only the cast's two authored phases. The shared renderer restores
    // the original battle sprite at recovery and handles the facing mirror.
    if(typeof HERO_ACT_POSE!=='undefined')HERO_ACT_POSE.qin=p=>{
      const act=qinCastActs[p.state==='ult'?'ultimate':p.cast];
      if(!act||p.t>=act[4]||!fxOk(act[0]))return false;
      const hit=p.t>=act[3],h=act[hit?6:5];
      qinProp(act[0],act[hit?2:1],0,-h/2,h,h,1,0,1,p);
      return true;
    };
    const qinAudio={
      'qin-basic-light':()=>{tone('triangle',710,338,.095,.14);noise(.09,.14,2350,1.35,'bandpass');},
      'qin-basic-heavy':()=>{tone('triangle',265,91,.16,.22);noise(.18,.23,1150,1.2,'bandpass');},
      'qin-seal':()=>{tone('triangle',440,164,.14,.32);tone('sine',1110,930,.11,.13,.024);noise(.08,.20,1900,1.3);},
      'qin-clay':()=>{noise(.18,.30,420,1.6,'bandpass',0,.04,710);tone('sine',123,48,.22,.35,.024);},
      'qin-jade':()=>{arp([932,1175,1568],.036,.21,.13,'triangle',0,.37);},
      'qin-chip':()=>{noise(.16,.26,2060,2.1,'bandpass',0,.04,3200);arp([1510,1190,880],.018,.09,.08,'sine');},
      'qin-wood':()=>{noise(.19,.42,440,1.1,'bandpass',0,.06,610);tone('triangle',176,80,.12,.20,.025);},
      'qin-trap':()=>{tone('triangle',490,265,.09,.11);noise(.07,.13,1720,1.2,'bandpass');},
      'qin-drum':()=>{tone('sine',138,50,.29,.40);noise(.15,.31,570,.85,'bandpass',.015,.04,390);},
      'qin-slice':()=>{noise(.12,.36,2860,1.3,'bandpass',0,.06,3990);tone('triangle',515,177,.15,.23,.028);},
      'qin-maul':()=>{tone('sine',87,31,.33,.55);noise(.21,.42,310,.8,'lowpass',0,.115);},
    };
    if(typeof HERO_SFX!=='undefined')Object.assign(HERO_SFX,qinAudio);
    function qinSound(key,fallback,power=1){
      sfx(typeof HERO_SFX==='undefined'?fallback:key,power);
    }
    function qinDashLine(o,before,alpha){
      const d=qinFace(o), from=o.x-(before&&G.pvp?d*PT.w*.5:0), to=o.x+d*o.r;
      vfxRangeRect(Math.min(from,to),Math.max(from,to),o.y-o.b,o.y+o.b,gold,alpha);
    }
    // These flats describe collision only. Opaque props sit separately above them.
    const qinOval=(o,alpha)=>vfxRangeOval(o.x,o.y,o.r-16+(G.pvp?PT.w*.4:0),o.b,gold,alpha);
    function qinPuffs(o,age,color,count=5){
      if(age<0||age>16||!(o.r>20))return;
      const t=age/16,fade=(1-t)*.58;
      for(let i=0;i<(FXQ>.5?count:Math.min(3,count));i++){
        const a=i*2.399,hop=(8+12*(i%3))*Math.sin(t*Math.PI)*.75;
        const x=o.x+Math.cos(a)*(o.r-16)*t*.77,y=o.y+Math.sin(a)*o.b*t*.68-hop;
        fxDraw('smoke',x,y,18+30*t,11+16*t,i*.8,color,fade);
      }
    }
    function qinLane(o){
      const d=qinFace(o);
      if(o.z===QIN_FLAG_WIND){
        qinDashLine(o,false,.2+.35*ease(o.t/10));
        const h=28+33*ease(o.t/10), p=o.by;
        qinProp('qin-banner',0,o.x+d*24,o.y-(p?.z||0)-60,47,h,.88,-d*(.64-ease(o.t/10)*.36),d);
        return;
      }
      if(o.z===QIN_FLAGS){
        const fade=artFade(o,3,10),u=ease(o.t/10), end=ease((o.life-o.t)/13);
        qinDashLine(o,false,.52*fade);
        const n=Math.min(5,Math.max(2,Math.round(o.r/53)));
        for(let i=0;i<n;i++){
          const rise=Math.max(.19,ease((o.t-i*.85)/8)*end), h=76*rise, x=o.x+d*o.r*(i+.48)/n;
          const y=o.y+Math.sin(i*1.34)*8, impact=ease((o.t-i*.85)/4)*(1-ease((o.t-i*.85-4)/10));
          if(impact>0){
            ctx.save();ctx.globalAlpha*=impact*.72;
            for(const side of [-1,1]){
              ctx.fillStyle=side===d?'#e6a56b':'#bf846c';ctx.beginPath();
              ctx.moveTo(x,y+2);ctx.lineTo(x+side*(17+7*u),y+5);ctx.lineTo(x+side*8,y-5-2*u);ctx.closePath();ctx.fill();
            }
            ctx.restore();
          }
          qinProp('qin-banner',0,x,y-h*.48,h*.82,h,fade*(.86+.1*Math.sin(o.t*.17+i)),(1-end)*.8*d+Math.sin(o.t*.2+i)*.018,d);
        }
        return;
      }
      if(o.z===QIN_EDICT_WIND){
        qinDashLine(o,true,.42+.27*ease(o.t/6));
        const p=o.by,z=p?.z||0,u=ease(o.t/7);
        qinProp('qin-seal',0,o.x+d*(19+15*u),o.y-z-63-u*17,36+12*u,35+8*u,.68+.3*u,-d*.22*(1-u),d);
        return;
      }
      if(o.z!==QIN_EDICT_HIT)return;
      const age=o.t,t=in01(age/17),a=(1-t)*.94;
      // All stamps land together on the existing hit frame; their fading tails never travel as damage.
      for(let i=0;i<3;i++){
        const x=o.x+d*o.r*(i+1)/4;
        qinProp('qin-seal',0,x,o.y-23-t*t*5,60-13*t,46-9*t,a,-d*.035,d);
        fxDraw('impact',x,o.y+3,24+31*t,12+12*t,0,'#f8c079',a*.55);
      }
    }
    function qinSentinel(o){
      if(o.z===QIN_JADE||o.z===QIN_WARD)return; // Body pass dyes only registered armour pixels.
      if(o.z===QIN_JADE_CHIPS){
        const t=in01(o.t/o.life), a=1-t, d=qinFace(o);
        for(let i=0;i<3;i++){
          const sign=i===1?-1:1;
          qinProp('qin-jade',1,o.x+d*(6+sign*(10+i*8)*t),o.y-61-i*8-6*t+60*t*t,
            23-i*3,26-i*3,a,(i-1)*t*.8,d);
        }
        return;
      }
      if(o.z===QIN_CAUGHT){
        const a=1-in01(o.t/o.life), p=o.tg, x=p?.x??o.x, y=p?.y??o.y;
        for(const d of [-1,1])qinProp('qin-banner',0,x+d*(12+12*(1-a)),y-15,20,31,a*.83,d*.25,d);
        return;
      }
      const t=o.t, beats=QIN_SENTINEL_BEATS.filter(n=>n<o.life);
      const last=beats.findLast(n=>n<=t), next=beats.find(n=>n>t);
      const age=last==null?100:t-last, wind=next==null?0:in01(1-(next-t)/13);
      const rise=ease(t/13), settle=ease((o.life-t)/16), a=rise*settle;
      qinOval(o,next==null?.23*a:(.27+.51*wind)*settle);
      if(wind>.02){
        const pulse=.29+wind*.66;
        for(const side of [-1,1]){
          const x=o.x+side*(13+5*wind),y=o.y+9;
          fxDraw('ring',x,y,30+10*wind,12+3*wind,side*.12,'#e8b289',pulse*.62);
        }
      }
      const striking=age<11;
      const h=striking?64+9*ease(age/10):79-10*wind;
      const cy=o.y-h*.47+23*(1-rise)+13*(1-settle);
      qinProp('qin-sentinel',striking?1:0,o.x,cy,72,h,a,striking?0:-qinFace(o)*.07*wind,qinFace(o));
      qinPuffs(o,age,'#bc907b',5);
    }
    function qinCourt(o){
      const t=o.t,d=qinFace(o), a=artFade(o,5,19);
      const phase=QIN_COURT_BEATS.findIndex(n=>t<=n+11);
      const wind=phase<0?0:in01(1-(QIN_COURT_BEATS[phase]-t)/17);
      const age=phase<0?100:t-QIN_COURT_BEATS[phase], lead=ease(wind);
      qinOval(o,phase<0?0:(.24+.53*wind)*a);
      ctx.save();ctx.fillStyle=gold;
      // Actual timing counters stay low and away from either player's HP.
      for(let i=0;i<3;i++){
        ctx.globalAlpha=a*(t>=QIN_COURT_BEATS[i]?.14:.66);
        ctx.fillRect(o.x-15+i*11,o.y+o.b*.46,7,3);
      }
      ctx.restore();
      if(phase===0){
        const h=111, spread=(o.r-30)*.62, dy=age<0?34-27*lead:0;
        for(const side of [-1,1]){
          qinProp('qin-court',0,o.x+side*spread,o.y+dy-h*.37,85,h,a*(age<0?.42+.43*lead:.96),-side*(age<0?.36-.29*lead:.05),side);
        }

      }else if(phase===2){
        const u=age<0?ease((age+9)/9):1,h=126;
        qinProp('qin-court',2,o.x,o.y-h*.43-(1-u)*46,157,h,a*(age<0?.14+lead*.78:1),d*.06*(1-u),d);
      }
      if(phase>=0&&age>=0){
        // Impact accents live on the simulated beat and stay within its guide.
        // They are not the film (and never stop PvE's clock).
        const w=o.r*ease((age+2)/7)*.86, alpha=a*(1-ease(age/11))*.72;
        ctx.save();ctx.globalAlpha*=alpha;ctx.strokeStyle=phase===0?'#d2cc83':phase===1?'#ffd391':'#e6ab83';ctx.lineWidth=2;
        ctx.beginPath();
        if(phase===1){
          ctx.moveTo(o.x-d*w,o.y+o.b*.25);
          ctx.quadraticCurveTo(o.x+d*w*.20,o.y+o.b*.14,o.x+d*w,o.y-o.b*.36);
        }else for(const side of [-1,1]){
          ctx.moveTo(o.x,o.y);
          ctx.lineTo(o.x+side*w*.35,o.y+(phase===2?o.b*.12:-o.b*.10));
          ctx.lineTo(o.x+side*w*.62,o.y+(phase===2?-o.b*.08:o.b*.16));
          ctx.lineTo(o.x+side*w,o.y+(phase===2?o.b*.14:o.b*.24));
        }
        ctx.stroke();ctx.restore();
        qinPuffs(o,age,phase===1?'#cc9959':'#a88775',phase===2?7:5);
      }
    }
    function qinCourtHalberd(o){
      // The moving physical blade is airborne during the second beat. Its
      // footprint, impact mark and ground dust still belong below fighters.
      const [first,beat]=QIN_COURT_BEATS,t=o.t;
      if(t<=first+11||t>beat+11)return;
      const d=qinFace(o),a=artFade(o,5,19),age=t-beat;
      const lead=ease(1-(beat-t)/17),slash=age<0?0:ease(age/10),x=o.x+d*(slash-.5)*o.r*.92;
      qinProp('qin-court',1,x,o.y-39-12*(1-lead),Math.min(318,o.r*1.6),135,
        a*(age<0?.45+lead*.40:1-slash*.28),d*(-.25+(age<0?lead*.34:slash*.38)),d);
    }
    const qinPainters={'qi-lane':qinLane,'qi-sentinel':qinSentinel,'qi-circle':qinCourt};
    // Bypass only Qin's previous generic painting. Keep all other heroes' fallback mappings.
    for(const key of Object.keys(qinPainters))delete DEBUT_FIELD_PAINT[key];

    for(const [id,style,col,top] of [
      ['qi-lane','lane',gold,false],['qi-sentinel','statue',gold,true],['qi-circle','circle',gold,false],
      ['zy-banner','banner',red,true],['zy-camp','circle',red,false],['lb-lane','lane',blush,false],
      ['lb-circle','circle',blush,false],['gy-moon','moon',jade,true],['gy-lane','lane',jade,false],['gy-ring','circle',jade,false]
    ]) hkKind(id,o=>{
      const qinDraw=qinPainters[id];
      if(qinDraw){qinDraw(o);return;}
      let {x,y,r}=o; if(!Number.isFinite(x+y))return;
      ctx.save();ctx.globalAlpha*=clamp(Math.min((o.t+1)/7,(o.life-o.t)/10),0,1);
      ctx.strokeStyle=col;ctx.lineWidth=2;ctx.fillStyle=col+'22';
      if(style==='lane'){
        const w=r||1,h=o.b||35,d=o.a||1,l=d>0?x:x-w;
        ctx.fillRect(l,y-h,w,2*h);ctx.setLineDash([5,4]);ctx.strokeRect(l,y-h,w,2*h);ctx.setLineDash([]);
        for(let i=1;i<=3;i++){const q=x+d*w*i/4;ctx.beginPath();ctx.moveTo(q-7*d,y-11);ctx.lineTo(q+7*d,y);ctx.lineTo(q-7*d,y+11);ctx.stroke();}
      }else if(style==='circle'||style==='statue'){
        ctx.beginPath();ctx.ellipse(x,y,r||40,o.b||35,0,0,Math.PI*2);ctx.fill();ctx.stroke();
        if(style==='statue'){ctx.fillStyle='#26222a';ctx.beginPath();ctx.moveTo(x-16,y-4);ctx.lineTo(x-13,y-48);ctx.lineTo(x,y-64);ctx.lineTo(x+13,y-48);ctx.lineTo(x+16,y-4);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=col;ctx.fillRect(x-7,y-43,14,3);}
      }else if(style==='banner'){
        const end=x+31+5*Math.sin(o.t*.3);ctx.fillStyle='#59302a';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-71);
        ctx.lineTo(end,y-63);ctx.lineTo(x+17,y-53);ctx.lineTo(end,y-39);ctx.lineTo(x,y-45);ctx.fill();ctx.stroke();
      }else{
        ctx.translate(x,y-52);ctx.scale(o.a||1,1);ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=10;
        ctx.beginPath();ctx.moveTo(-16,-38);ctx.quadraticCurveTo(45,0,-16,36);ctx.quadraticCurveTo(8,0,-16,-38);ctx.fill();
      }
      ctx.restore();
    },top);

    HKD['qi-circle'].foreground=qinCourtHalberd;

    const qinHeavy=a=>['H','HC','AS'].includes(a.id);
    function qinBasic(p){
      const a=p.atk;if(p.state!=='atk'||!a||p.t<a.a0||p.t>a.a1+3)return;
      const heavy=qinHeavy(a),u=in01((p.t-a.a0)/Math.max(2,a.a1-a.a0+2)),d=p.face;
      // Existing painted jade fragments only; never a copy of Qin's held weapon or body.
      for(let i=0;i<(heavy?3:2);i++)qinProp('qin-jade',1,p.x+d*((heavy?57:43)+i*13+u*9),
        p.y-p.z-(heavy?52:68)+i*11+u*(i-1)*12,heavy?24:15,heavy?20:13,
        (1-u)*(heavy?.67:.48),d*(.19+i*.2+u*.25),d);
    }
    hkHero('qin',{
      ult:'IMPERIAL ARRAY',ud:'Gain a shield. Three staggered attacks hit the marked court.',
      sig:{name:'Hold the Court',desc:'Standing still for 1.25 s reduces incoming damage by 18% until you move.',
        tick:p=>{p.sigK=p.z<2&&Math.abs(p.vx)<.6&&Math.abs(p.vy)<.6&&['idle','walk'].includes(p.state)?Math.min(75,p.sigK+1):0;},
        hurt:(p,d)=>p.sigK>=75?d*.82:d,
        authoredCastPulse:(p,ult)=>fxOk(ult?'qin-court':({qiEdict:'qin-seal',qiSentinel:'qin-sentinel',qiJade:'qin-jade',qiWall:'qin-banner'})[p.cast]),
        // Ownership travels with the authoritative barrier, not the transient effect list.
        qinShieldBits(p){const o=qinOwnedWard(p);return o?((o.z===QIN_JADE?1:2)<<QIN_SKIN_SHIFT)|(Math.min(13,p.barrierT|0)<<QIN_FADE_SHIFT):0;},
        ownsShieldPaint:p=>!!qinWardSkin(p),
        paintArmour:qinArmour,basicPaint:qinBasic,
        basicSound:a=>qinHeavy(a)?'qin-basic-heavy':'qin-basic-light'},
      sk:[
        sk('qiEdict','Bronze Edict',320,0,'Strike the lane in front with a bronze seal.','DAMAGE','A short straight lane is struck.','Reach increased.','Strikes harder.'),
        sk('qiSentinel','Terracotta Sentinel',470,0,'Set a stone sentinel to claim nearby space.','SUMMON','Two strikes in a visible circle.','The circle grows.','Adds a third strike.'),
        sk('qiJade','Jade Carapace',570,0,'Raise a jade barrier.','SHIELD','Gain a 16 HP shield.','Gain a 19 HP shield.','Gain a 22 HP shield.'),
        sk('qiWall','Wall of Standards',540,50,'Raise a shield and close the lane with a line of standards.','ZONE','Shield and one 1.5 s root per eligible target.','Wider wall.','Wall lasts longer.')
      ],tips:['Hold position to reduce incoming damage.','Place the sentinel ahead of the enemy.']
    });
    const qinWardFx=new WeakMap(),qinWindFx=new WeakMap();
    function qinTrackedWard(p){return G.hk?.find(o=>o.kind==='qi-sentinel'&&o.by===p&&!o.dead&&(o.z===QIN_JADE||o.z===QIN_WARD)&&p.barrier<=o.r);}
    function qinOwnedWard(p){const o=qinWardFx.get(p);return p.barrier>0&&p.barrierT>0&&o&&p.barrier<=o.r&&p.barrierT<=Math.max(1,o.life-o.t+2)?o:null;}
    function qinWardSkin(p){
      if(!(p.barrier>0)||p.hp<=0)return 0;
      if(NET.role!=='guest')return qinOwnedWard(p)?.z||0;
      const code=(p.netStatus>>QIN_SKIN_SHIFT)&3;
      return code===1?QIN_JADE:code===2?QIN_WARD:qinTrackedWard(p)?.z||0;
    }
    function qinWard(p,hp,dur,skin){
      if(p.barrier>hp)return false;
      const old=qinWardFx.get(p); if(old)old.dead=true;
      shield(p,hp,dur);
      qinWardFx.set(p,hkFx({kind:'qi-sentinel',by:p,x:p.x,y:p.y,z:skin,r:hp,a:1,life:dur,tick:o=>{
        const q=o.by;
        // No fresh shell on the old stronger barrier and no false shatter on expiry.
        if(!live(q)||q.barrier>o.r){o.dead=true;return;}
        if(q.barrier<=0){
          o.dead=true;
          if(q.barrierT>0&&o.z===QIN_JADE){
            hkFx({kind:'qi-sentinel',by:q,x:q.x,y:q.y-q.z,z:QIN_JADE_CHIPS,a:q.face,life:17});
            qinSound('qin-chip','break',.72);
          }
          return;
        }
        o.x=q.x;o.y=q.y;o.a=q.barrier/o.r;
      }}));
      return true;
    }
    function qinWind(p,mode,range,band,life){
      const cast=p.cast;
      qinWindFx.set(p,hkFx({kind:'qi-lane',by:p,x:p.x,y:p.y,r:range,a:p.face,b:band,z:mode,life,tick:o=>{
        if(p.state!=='cast'||p.cast!==cast){o.dead=true;return;}
        o.x=p.x;o.y=p.y;o.a=p.face;
      }}));
    }
    function endQinWind(p){
      const wind=qinWindFx.get(p); if(wind)wind.dead=true;
    }
    HK.qiEdict={
      at:8,dur:21,
      tick:(p,t,l)=>{
        if(t!==1)return;
        qinWind(p,QIN_EDICT_WIND,l>=2?265:220,36,9);
      },
      fn:(p,l)=>{
        const r=l>=2?265:220;
        // The low painted seal never reaches a fighter far over the lane.
        const a=atk(12+2*l),from=p.x-p.face*(G.pvp?PT.w*.5:0),to=p.x+p.face*r;
        noteSkillGuide(1,Math.min(from,to),p.y,Math.max(from,to),36,0);
        for(const e of foes(p).slice())if(live(e)&&Math.abs(e.z-p.z)<=52&&(e.x-p.x)*p.face>-fw(e)*.5&&(e.x-p.x)*p.face<r&&Math.abs(e.y-p.y)<36)hkHit(p,e,a,p.face);
        endQinWind(p);
        hkFx({kind:'qi-lane',by:p,x:p.x,y:p.y,r,a:p.face,b:36,z:QIN_EDICT_HIT,life:19});
        qinSound('qin-seal','break');
      }
    };
    HK.qiSentinel={at:8,dur:22,fn:(p,l)=>{
      const r=l>=2?138:113;
      hkFx({kind:'qi-sentinel',by:p,x:ahead(p,166),y:p.y,r,b:36,a:p.face,z:QIN_TERRACOTTA,life:l>=3?151:111,tick:o=>{
        if(!QIN_SENTINEL_BEATS.includes(o.t))return;
        hkArea(o.by,o.x,o.y,o.r-16,atk(l>=3?11:9,{stun:17}),e=>e.z<=56,o.b);qinSound('qin-clay','heavy');
      }});
    }};
    HK.qiJade={at:5,dur:17,fn:(p,l)=>{
      if(qinWard(p,G.pvp?13:13+3*l,150+15*(l-1),QIN_JADE))qinSound('qin-jade','clang');
    }};
    HK.qiWall={at:11,dur:27,
      tick:(p,t,l)=>{if(t===1)qinWind(p,QIN_FLAG_WIND,l>=2?290:245,42,12);},
      fn:(p,l)=>{
      endQinWind(p);
      qinWard(p,G.pvp?10:12+3*l,165,QIN_WARD);
      hkFx({kind:'qi-lane',by:p,x:p.x,y:p.y,r:l>=2?290:245,a:p.face,b:42,z:QIN_FLAGS,life:G.pvp?72:96+24*l,tick:o=>{
        for(const e of foes(o.by))if(live(e)&&insideLane(o,e)&&pinE(e,o,90,90,true)){
          hkFx({kind:'qi-sentinel',by:o.by,tg:e,x:e.x,y:e.y,z:QIN_CAUGHT,life:14});
          qinSound('qin-trap','hit',.33);
        }
      }});
      qinSound('qin-wood','wall');
    }};
    const courtFootprint=(p,q)=>((q.x-ahead(p,145))/(186+fw(q)*.4))**2+((q.y-p.y)/71)**2<=1;
    HULT.qin={pvpStage:{fireAt:9,recoveryAt:121,lockFrames:109,contains:courtFootprint},tick:(p,T,fire)=>{
      if(!fire)return;
      const stage=p.ultTok?.stage,origin=stage?.origin||p;
      qinWard(p,G.pvp?12:17+3*T,173,QIN_WARD);
      hkFx({kind:'qi-circle',by:p,x:ahead(origin,145),y:origin.y,r:202,b:71,a:p.face,life:130,tick:o=>{
        const phase=QIN_COURT_BEATS.indexOf(o.t);
        if(phase<0||(stage&&G.ultStage!==stage))return;
        hkArea(o.by,o.x,o.y,o.r-16,atk(19+T*3,{ult:true,noMeter:true,kb:2,stun:18}),null,o.b);
        qinSound(['qin-drum','qin-slice','qin-maul'][phase],['heavy','clang','boom'][phase]);
        if(stage&&phase===QIN_COURT_BEATS.length-1)closeUltStage(p);
      }});
    }};


    hkHero('yuanzhang',{
      heal:true,ult:'HONGWU MUSTER',ud:'Call in relief. Three spaced waves heal allies and damage foes in the marked camp.',
      sig:{name:'Provisioner',desc:'Every fourth clean basic hit supplies energy to a nearby teammate, or to you if alone.',
        hit:(p,e,a,d,b)=>{if(!b&&d>0&&ATK[a.id]&&++p.sigK%4===0)gainMeter(team(p)[0]||p,G.pvp?5:8,true);}},
      sk:[
        sk('zySignal','Supply Signal',310,0,'Drop a pennant whose flare strikes after a short warning.','DAMAGE','A 0.4 s warning, then damage.','Larger area.','Knockdown in PvE.'),
        sk('zyRation','Shared Rations',490,0,'Share recovery with your closest nearby ally.','HEAL','Heal yourself and an ally.','Heal more.','Second nearby ally also heals.'),
        sk('zyBanner','Rally Banner',520,0,'Guard your nearest nearby ally and yourself.','SHIELD','A short shield for both.','Shields increased.','Shields last longer.'),
        sk('zyCamp','Granary Camp',540,50,'Raise a camp that heals friends and strikes opponents twice.','ZONE','Localized healing and damage over 3 s.','Larger camp.','Stronger pulses.')
      ],tips:['Build camps on the path your teammates want to hold.','Basic attacks help fund your ally’s ultimate.']
    });
    HK.zySignal={at:8,dur:17,fn:(p,l)=>{const x=ahead(p,160),r=l>=2?125:103;zone('zy-banner',p,x,r,42,45);
      zone('zy-camp',p,x,r,42,45,o=>{if(o.t!==24)return;
        hkArea(o.by,o.x,o.y,o.r-16,atk(12+3*l,{knockdown:l>=3}),null,42);sfx('boom');
      });}};
    HK.zyRation={at:5,dur:16,fn:(p,l)=>{healP(p,l>=2?18:14);const a=team(p);if(a[0])healP(a[0],l>=2?18:14);if(l>=3&&a[1])healP(a[1],10);
      ring(p.x,p.y-38,22,7,20,red,true);sfx('perk');}};
    HK.zyBanner={at:5,dur:16,fn:(p,l)=>{const n=G.pvp?7:8+3*l,t=l>=3?200:150;shield(p,n,t);shield(team(p)[0],n,t);
      zone('zy-banner',p,p.x,0,0,40);sfx('clang');}};
    function camp(p,r,lv,ult=false){
      const x=ahead(p,ult?70:103),ry=ult?76:58,life=ult?185:181;
      zone('zy-camp',p,x,r,ry,life,o=>{
        if(o.t>0&&o.t%30===0)for(const q of allies(o.by))if(inEllipse(o.x,o.y,q,o.r,o.b))healP(q,ult?(G.pvp?5:8):4,o);
        if((ult?[33,89,145]:[39,112]).includes(o.t)){
          hkArea(o.by,o.x,o.y,o.r-16,atk(ult?19+lv*3:11+lv*3,{ult,noMeter:ult,hs:2}),null,o.b);sfx('heavy');
        }
      });
      zone('zy-banner',p,x,0,0,life);
    }
    HK.zyCamp={at:11,dur:23,fn:(p,l)=>{camp(p,l>=2?185:153,l);sfx('perk');}};
    HULT.yuanzhang={tick:(p,T,fire)=>{if(fire){camp(p,230,T,true);sfx('perk');}}};

    hkHero('lubu',{
      ult:'SKY-SPLITTING STANDARD',ud:'Warn both lanes, swing toward each in turn, then strike the marked center.',
      sig:{name:'Unbroken Tempo',desc:'Two clean basic hits prime the next damaging skill to deal 20% more damage, within the usual caps.',
        hit:(p,e,a,d,b)=>{if(!b&&d>0&&ATK[a.id]){p.sigK=Math.min(2,p.sigK+1);p.sigT=0;}},
        dmg:(p,e,a)=>ATK[a.id]&&p.sigT>G.frame?1.35:SRC?.p===p&&SRC.slot!=='ult'&&SRC.lbTempo?1.2:1},
      sk:[
        sk('lbRush','Crimson Charge',340,0,'Rush down a compact lane, hitting each grounded foe once.','MOVE','Advance up to 190 and strike.','Travel farther.','Strikes harder.'),
        sk('lbSweep','Sky Sweep',365,0,'Sweep a short area in front.','DAMAGE','Close frontal area damage.','The area is wider.','Strikes harder.'),
        sk('lbTempo','Flying Tempo',460,0,'Prepare your next clean basic hit.','DAMAGE','Next clean basic gains 35% damage.','Lasts longer.','Also gain a 7 HP shield.'),
        sk('lbBreak','Break the Line',510,50,'Show a lane before striking it with a heavy hit.','DAMAGE','A 0.55 s warning precedes the strike.','The strike is longer.','The strike is stronger.')
      ],tips:['Weave in two basics before the next damaging skill.','Use the straight charge to set up the close sweep.']
    });
    function tempo(p){if(p.sigK>=2&&SRC?.p===p){SRC.lbTempo=true;p.sigK=0;}}
    HK.lbRush={at:3,dur:19,move:true,fn:(p,l)=>{tempo(p);const x=p.x,y=p.y,end=ahead(p,l>=2?230:190),r=Math.abs(end-x),face=p.face;
      for(const e of foes(p))if(live(e)&&e.z<18&&(e.x-x)*face>=0&&Math.abs(e.x-x)<=r+fw(e)*.3&&Math.abs(e.y-y)<37)hkHit(p,e,atk(14+3*l,{kb:4}),face);
      lane('lb-lane',p,r+PT.w*.3,37,19);
      hkDash(p,end,y);sfx('swing');
    }};
    HK.lbSweep={at:8,dur:25,fn:(p,l)=>{tempo(p);const x=ahead(p,89),r=l>=2?126:100,ry=l>=2?60:48;
      hkArea(p,x,p.y,r,atk(14+3*l,{kb:5}),null,ry);
      zone('lb-circle',p,x,r+PT.w*.4,ry,22);sfx('heavy');
    }};
    HK.lbTempo={at:6,dur:16,fn:(p,l)=>{p.sigT=G.frame+(l>=2?246:180);if(l>=3)shield(p,7,120);ring(p.x,p.y-48,23,7,20,blush,false);sfx('perk');}};
    HK.lbBreak={at:7,dur:20,fn:(p,l)=>{tempo(p);lane('lb-lane',p,l>=2?328:270,43,47,o=>{
      if(o.t===33){hkLine(o.by,o.x,o.y,o.a,o.r,o.b,atk(30+6*l,{kb:7,stun:23,hs:5}));sfx('break');}
    });}};
    const luBuUltCovers=(p,q,beat)=>{
      const dx=q.x-p.x,dy=q.y-p.y;
      if(beat===2)return (dx/(139+fw(q)*.4))**2+(dy/63)**2<=1;
      const forward=dx*p.face*(beat===0?1:-1);
      return forward>-fw(q)*.5&&forward<306&&Math.abs(dy)<63;
    };
    HULT.lubu={pvpStage:{fireAt:9,recoveryAt:97,lockFrames:85,
      contains:(p,q)=>[0,1,2].some(i=>luBuUltCovers(p,q,i))},tick:(p,T,fire)=>{if(!fire)return;
      const stage=p.ultTok?.stage,origin=stage?.origin||p;
      // Retain only the unspent, native phases of each captured target.
      const releaseAfter=beat=>{
        if(!stage)return;
        for(const [uid,anchor] of stage.anchors){
          const q=G.players.find(e=>e.uid===uid);
          if(!q||![0,1,2].some(i=>i>beat&&luBuUltCovers(origin,{...q,...anchor},i)))stage.anchors.delete(uid);
        }
        if(beat===2)closeUltStage(p);
      };
      for(const [dir,wind,beat] of [[origin.face,22,0],[-origin.face,48,1]])hkFx({kind:'lb-lane',by:p,x:origin.x,y:origin.y,r:306,a:dir,b:63,life:66,tick:o=>{
        if(o.t===wind&&(!stage||G.ultStage===stage)){
          hkLine(o.by,o.x,o.y,o.a,o.r,o.b,atk(42+T*6,{ult:true,noMeter:true,kb:4}));sfx('heavy');releaseAfter(beat);
        }
      }});
      hkFx({kind:'lb-circle',by:p,x:origin.x,y:origin.y,r:155,b:63,life:93,tick:o=>{
        if(o.t===71&&(!stage||G.ultStage===stage)){
          hkArea(o.by,o.x,o.y,o.r-16,atk(28+T*4,{ult:true,noMeter:true,kb:5}),null,o.b);sfx('boom');releaseAfter(2);
        }
      }});
    }};

    hkHero('guanyu',{
      ult:'JADE DRAGON PASS',ud:'Mark the pass and unleash three timed crescent impacts. Shield yourself and a nearby ally.',
      sig:{name:'Patience in Jade',desc:'Stand still for one second to prime your next heavy attack for 25% more damage.',
        reset:p=>{p.gyBreaker=null;p.gyWardUntil=0;},
        tick:p=>{if(p.z<2&&Math.abs(p.vx)<.6&&Math.abs(p.vy)<.6&&['idle','walk'].includes(p.state))p.sigK=Math.min(60,p.sigK+1);else if(p.sigK<60)p.sigK=0;},
        dmg:(p,e,a)=>p.sigK>=60&&['H','HC'].includes(a.id)?1.25:1,
        hit:(p,e,a,d,b)=>{if(d>0&&!b&&['H','HC'].includes(a.id))p.sigK=0;},
        hurt:(p,d,by)=>{if(p.gyWardUntil>G.frame&&p.barrier>0&&d>=p.barrier)p.gyBreaker=by;return d;}},
      sk:[
        sk('gyStep','Crossing Step',325,0,'Step forward and sweep the landing area.','MOVE','Step 105 and sweep.','Step farther.','The sweep grows.'),
        sk('gyCrescent','Jade Crescent',420,0,'Send one crescent along the lane to briefly pin on contact.','CONTROL','The first clean hit roots for 1.5 s.','Longer reach.','Pierces one additional target.'),
        sk('gyWard','Oath Ward',550,0,'Raise a shield. In PvE its break roots an eligible nearby enemy for 1.5 s.','SHIELD','Gain a shield with a short interruption on break.','Shield stronger.','Shield lasts longer.'),
        sk('gyGate','Crescent Gate',520,50,'Slash the marked lane, then briefly pin grounded opponents who cross the bar.','ZONE','First a lane strike, then one pin per opponent crossing.','Longer strike and farther crossbar.','Stronger hit and longer-lasting crossbar.')
      ],tips:['Use the crescent to create time to step toward the enemy.','After the first slash, opponents can go around either end of the crossbar or jump over it.']
    });
    HK.gyStep={at:6,dur:20,move:true,fn:(p,l)=>{hkDash(p,ahead(p,l>=2?145:105),p.y);const r=l>=3?117:92;
      hkArea(p,p.x,p.y,r,atk(12+3*l),null,43);
      zone('gy-ring',p,p.x,r+PT.w*.4,43,21);sfx('swing');
    }};
    HK.gyCrescent={at:8,dur:21,fn:(p,l)=>{lane('gy-moon',p,0,31,l>=2?64:51,o=>{
      o.x+=o.a*8;o.hits||=new Set();
      for(const e of foes(o.by)){
        if(!live(e)||o.hits.has(e)||e.z>35||Math.abs(e.x-o.x)>fw(e)*.5+20||Math.abs(e.y-o.y)>o.b)continue;
        o.hits.add(e);const hp=e.hp;hkHit(o.by,e,atk(14+2*l,{kb:2}),o.a);
        if(e.hp<hp)pinE(e,o,27,70);
        if(o.hits.size>=(l>=3?2:1)){o.dead=true;return;}
      }
    });sfx('throw');}};
    HK.gyWard={at:5,dur:17,fn:(p,l)=>{const hp=G.pvp?10:13+3*l,t=l>=3?190:150;
      if(p.barrier>hp)return;
      shield(p,hp,t);p.gyWardUntil=G.frame+t;p.gyBreaker=null;
      zone('gy-ring',p,p.x,53,29,t,o=>{
        const q=o.by;if(!live(q)||q.gyWardUntil<=G.frame){o.dead=true;return;}
        o.x=q.x;o.y=q.y;if(q.barrier>0)return;
        const e=G.pvp ? actualCounterSource(q,q.gyBreaker) : hkNear(q,q.x,q.y,156);
        if(e&&targetDistance(q,e)<156){if(e.isP)stunP(e,27);else pinE(e,o,25,65);ring(e.x,e.y-47,17,6,20,jade,true);sfx('clang');}
        q.gyWardUntil=0;q.gyBreaker=null;o.dead=true;
      });sfx('clang');
    }};
    HK.gyGate={at:8,dur:23,fn:(p,l)=>{lane('gy-lane',p,l>=2?318:265,48,l>=3?175:147,o=>{
      if(o.t===27){hkLine(o.by,o.x,o.y,o.a,o.r,o.b,atk(23+3*l,{kb:2,stun:18}));sfx('heavy');}
      if(o.t>27)for(const e of foes(o.by))if(live(e)&&insideLane(o,e))pinE(e,o,30,65);
    });}};
    HULT.guanyu={tick:(p,T,fire)=>{if(!fire)return;const n=G.pvp?9:12+T*3;
      shield(p,n,152);shield(team(p,288)[0],n,152);
      for(let i=0;i<3;i++)zone('gy-ring',p,ahead(p,96+i*105),113,55,117,o=>{
        if(o.t===22+i*26){hkArea(o.by,o.x,o.y,o.r-16,atk(36+T*4,{ult:true,noMeter:true,stun:22}),null,o.b);sfx('heavy');}
      });
    }};
  },
});
