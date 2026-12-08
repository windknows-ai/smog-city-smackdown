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
    qiWall:'Gain a 10 HP shield. The wall lasts 1.2 s and pins each enemy briefly on first contact.',
    zyRation:'Restore up to 3.6 HP to yourself and the nearest ally in reach.',
    zyBanner:'You and the nearest ally in reach gain a 7 HP shield for 2.5 s.',
    zyCamp:'Raise a camp for 3 s. It heals allies inside and strikes opponents twice.',
    lbTempo:'Your next clean basic hit within 3 s deals 35% more damage.',
    lbBreak:'After a 0.55 s warning, hit the marked lane once. Fighters can still dodge or block.',
    gyCrescent:'Send a jade crescent down the lane. A clean hit pins briefly.',
    gyWard:'Gain a 10 HP shield. A nearby fighter who breaks it is briefly stunned.',
    gyGate:'Strike the marked lane. A ward remains for 2 s and pins each opponent briefly on first contact.',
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
    ['Use the gate to hold a lane for your teammate.','用封关守住队友需要的路线。'],
    ['A short straight lane is struck.','打击前方一小段直线范围。'],
    ['Reach increased.','攻击距离增加。'],
    ['Strikes harder.','提高伤害。'],
    ['Two strikes in a visible circle.','在标记圆圈内攻击两次。'],
    ['The circle grows.','圆形范围扩大。'],
    ['Adds a third strike.','追加第三次攻击。'],
    ['Gain a 16 HP shield.','获得 16 点护盾。'],
    ['Gain a 19 HP shield.','获得 19 点护盾。'],
    ['Gain a 22 HP shield.','获得 22 点护盾。'],
    ['Shield and brief single pin per target.','获得护盾，旗墙首次接触时短暂禁锢每个目标。'],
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
    ['The first opponent hit is briefly pinned.','短暂禁锢第一个命中的敌人。'],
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
    ['Raise a shield. If it shatters in PvE, briefly stagger a nearby foe.','获得护盾。护盾在 PvE 中破裂时，短暂打断一名附近怪物。'],
    ['Strike a marked lane and establish a brief ward.','攻击标记的兵线并留下短暂封锁。'],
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
    ['Gain a 10 HP shield. The wall lasts 1.2 s and pins each enemy briefly on first contact.','获得 10 点护盾；旗墙持续 1.2 秒，首次接触时短暂定住对手。'],
    ['Restore up to 3.6 HP to yourself and the nearest ally in reach.','你与范围内最近的队友各恢复最多 3.6 点生命。'],
    ['You and the nearest ally in reach gain a 7 HP shield for 2.5 s.','你和附近最近队友获得持续 2.5 秒的 7 点护盾。'],
    ['Raise a camp for 3 s. It heals allies inside and strikes opponents twice.','设营 3 秒；营内友军回血，营内对手受到两次攻击。'],
    ['Your next clean basic hit within 3 s deals 35% more damage.','3 秒内下一次未被格挡的普攻伤害提升 35%。'],
    ['After a 0.55 s warning, hit the marked lane once. Fighters can still dodge or block.','出现 0.55 秒预警后攻击标记兵线一次，可闪避或格挡。'],
    ['Send a jade crescent down the lane. A clean hit pins briefly.','向前挥出青龙月牙，未被格挡的命中会短暂定身。'],
    ['Gain a 10 HP shield. A nearby fighter who breaks it is briefly stunned.','获得 10 点护盾，在附近打破盾的对手会短暂眩晕。'],
    ['Strike the marked lane. A ward remains for 2 s and pins each opponent briefly on first contact.','攻击标记兵线，再留下持续 2 秒的封锁，短暂定住首次接触的对手。'],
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

    for(const [id,style,col,top] of [
      ['qi-lane','lane',gold,false],['qi-sentinel','statue',gold,true],['qi-circle','circle',gold,false],
      ['zy-banner','banner',red,true],['zy-camp','circle',red,false],['lb-lane','lane',blush,false],
      ['lb-circle','circle',blush,false],['gy-moon','moon',jade,true],['gy-lane','lane',jade,false],['gy-ring','circle',jade,false]
    ]) hkKind(id,o=>{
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

    hkHero('qin',{
      ult:'IMPERIAL ARRAY',ud:'Gain a shield. Three staggered attacks hit the marked court.',
      sig:{name:'Hold the Court',desc:'Standing still for 1.25 s reduces incoming damage by 18% until you move.',
        tick:p=>{p.sigK=p.z<2&&Math.abs(p.vx)<.6&&Math.abs(p.vy)<.6&&['idle','walk'].includes(p.state)?Math.min(75,p.sigK+1):0;},
        hurt:(p,d)=>p.sigK>=75?d*.82:d},
      sk:[
        sk('qiEdict','Bronze Edict',320,0,'Strike the lane in front with a bronze seal.','DAMAGE','A short straight lane is struck.','Reach increased.','Strikes harder.'),
        sk('qiSentinel','Terracotta Sentinel',470,0,'Set a stone sentinel to claim nearby space.','SUMMON','Two strikes in a visible circle.','The circle grows.','Adds a third strike.'),
        sk('qiJade','Jade Carapace',570,0,'Raise a jade barrier.','SHIELD','Gain a 16 HP shield.','Gain a 19 HP shield.','Gain a 22 HP shield.'),
        sk('qiWall','Wall of Standards',540,50,'Raise a shield and close the lane with a line of standards.','ZONE','Shield and brief single pin per target.','Wider wall.','Wall lasts longer.')
      ],tips:['Hold position to reduce incoming damage.','Place the sentinel ahead of the enemy.']
    });
    HK.qiEdict={at:8,dur:21,fn:(p,l)=>{const r=l>=2?265:220; hkLine(p,p.x,p.y,p.face,r,36,atk(12+2*l)); lane('qi-lane',p,r,36,19);sfx('break');}};
    HK.qiSentinel={at:8,dur:22,fn:(p,l)=>{const r=l>=2?138:113;zone('qi-sentinel',p,ahead(p,166),r,36,l>=3?151:111,o=>{
      if(![28,78,128].includes(o.t))return;
      hkArea(o.by,o.x,o.y,o.r-16,atk(l>=3?11:9,{stun:17}),null,o.b);sfx('heavy');
    });}};
    HK.qiJade={at:5,dur:17,fn:(p,l)=>{shield(p,G.pvp?13:13+3*l,150+15*(l-1));ring(p.x,p.y-54,22,7,18,gold,false);sfx('clang');}};
    HK.qiWall={at:11,dur:27,fn:(p,l)=>{shield(p,G.pvp?10:12+3*l,165);
      lane('qi-lane',p,l>=2?290:245,42,G.pvp?72:96+24*l,o=>{
        for(const e of foes(o.by))if(live(e)&&insideLane(o,e))pinE(e,o,24,72);
      });sfx('heavy');}};
    HULT.qin={tick:(p,T,fire)=>{if(!fire)return;
      shield(p,G.pvp?12:17+3*T,173);
      zone('qi-circle',p,ahead(p,145),202,71,130,o=>{
        if([28,62,96].includes(o.t)){hkArea(o.by,o.x,o.y,o.r-16,atk(19+T*3,{ult:true,noMeter:true,kb:2,stun:18}),null,o.b);sfx('break');}
      });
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
        if(o.t>0&&o.t%30===0)for(const q of allies(o.by))if(inEllipse(o.x,o.y,q,o.r,o.b))healP(q,ult?(G.pvp?5:8):4);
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
    HULT.lubu={tick:(p,T,fire)=>{if(!fire)return;
      for(const [dir,wind] of [[p.face,22],[-p.face,48]])hkFx({kind:'lb-lane',by:p,x:p.x,y:p.y,r:306,a:dir,b:63,life:66,tick:o=>{
        if(o.t===wind){hkLine(o.by,o.x,o.y,o.a,o.r,o.b,atk(42+T*6,{ult:true,noMeter:true,kb:4}));sfx('heavy');}
      }});
      zone('lb-circle',p,p.x,155,63,93,o=>{
        if(o.t===71){hkArea(o.by,o.x,o.y,o.r-16,atk(28+T*4,{ult:true,noMeter:true,kb:5}),null,o.b);sfx('boom');}
      });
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
        sk('gyCrescent','Jade Crescent',420,0,'Send one crescent along the lane to briefly pin on contact.','CONTROL','The first opponent hit is briefly pinned.','Longer reach.','Pierces one additional target.'),
        sk('gyWard','Oath Ward',550,0,'Raise a shield. If it shatters in PvE, briefly stagger a nearby foe.','SHIELD','Gain a shield with a short interruption on break.','Shield stronger.','Shield lasts longer.'),
        sk('gyGate','Crescent Gate',520,50,'Strike a marked lane and establish a brief ward.','ZONE','Damage followed by single pins.','Ward is longer.','Stronger hit and longer ward.')
      ],tips:['Use the crescent to create time to step toward the enemy.','Use the gate to hold a lane for your teammate.']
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
