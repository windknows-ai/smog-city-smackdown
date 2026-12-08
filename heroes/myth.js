(() => {
  const bios={
    naruto:['Distracts his rivals with shadow clones before closing in with Rasengan.','以影分身扰乱对手，再带着螺旋丸突进。'],
    gojo:['Pulls with Blue, pushes with Red, and brings them together as Hollow Purple.','借「苍」牵引、「赫」击退，再用「茈」横扫直线。'],
    wukong:['Vaults the front line on a cloud, then clears space with his staff.','翻筋斗云越过战线，再挥金箍棒打乱敌方阵形。'],
    zeus:['Blocks lanes with storm clouds and stores charge for heavier lightning.','用雷云封路，积攒电荷后召下更猛烈的闪电。'],
    odin:['Marks rivals with ravens, holds the lane with runes, and throws Gungnir.','用渡鸦标记敌人，以卢恩守阵，再掷出冈格尼尔。'],
  };
  const colors={naruto:'#ff9d3c',gojo:'#bdadff',wukong:'#ffd16a',zeus:'#a6dbff',odin:'#a0e9d3'};
  const themes={naruto:['flow','char','fist','vac','#fed24b'],gojo:['energy','atom',null,null,'#ede9ff'],wukong:['steel','gear','fist','vac','#542921'],zeus:['energy','volt',null,'vac','#f4f2e6'],odin:['nature','leaf',null,null,'#a0b0a2']};
  const roster=[
    ['naruto','NARUTO UZUMAKI','漩涡鸣人',1,'ninja',101,1.02,.95,'The Orange Ninja'],
    ['gojo','SATORU GOJO','五条悟',2,'mage',91,.99,1,'The Limitless'],
    ['wukong','SUN WUKONG','孙悟空',1,'warrior',125,1.05,.96,'The Monkey King'],
    ['zeus','ZEUS','宙斯',1,'mage',88,1.04,1.02,'The Sky King'],
    ['odin','ODIN','奥丁',3,'warrior',136,.95,.91,'The All-Father'],
  ].map(([id,name,zh,roleIndex,arch,hp,dmg,armor,title])=>({
    id,name,zh,roleIndex,arch,hp,dmg,armor,title,el:themes[id][0],motif:themes[id][1],style:themes[id][2],utility:themes[id][3],field:'Legends of Smog City',
    bio:bios[id][0],
    col:colors[id],look:{body:colors[id],trim:'#273451',legs:'#253345',hair:themes[id][4],hairStyle:'short',chest:'robe',weapon:'gear',shaft:'#77533a',skin:'#efbd93',boot:'#233445',eye:'#79cae8'}
  }));
  const copy={
    debutNarClone:'A clone lunges forward, and for 4 s your next landed basic hit calls a second strike. Each target shares the Q damage cap.',
    debutGojoWard:'Take 55% less damage for 2.2 s. Controls and throws still work.',
    debutOdinWard:'Gain a 14 HP shield for 4 s. Nearby teammates also gain 8 HP shields.',
    debutOdinSpear:'A spear pierces a lane. Enemies recently marked by a raven take up to 5 additional base damage.',
  };
  const zhPairs=[
    ...Object.values(bios),
    ['Shadow Team','影分身小队'],['Rasengan','螺旋丸'],['Substitution Feint','替身佯攻'],['Wind Shuriken','风遁手里剑'],['Nine-Tails Rampage','九尾突进'],['Never Give Up','绝不认输'],
    ['Lapse: Blue','术式顺转·苍'],['Reversal: Red','术式反转·赫'],['Infinity','无下限'],['Hollow Purple','虚式·茈'],['Unlimited Void','无量空处'],['Six Eyes','六眼'],
    ['Cloud Vault','筋斗云'],['Golden Staff','如意金箍棒'],['Stone Skin','石猴之躯'],['Seventy-Two Changes','七十二变'],['Havoc in Heaven','大闹天宫'],['Great Sage','齐天大圣'],
    ['Thunderbolt','霹雳'],['Rolling Thunder','滚雷'],['Cloud Step','踏云'],['Storm Circuit','雷暴回路'],['Wrath of Olympus','奥林匹斯之怒'],['Static Charge','雷电积蓄'],
    ['Huginn and Muninn','思想与记忆'],['Runic Gate','卢恩之门'],['All-Father’s Aegis','众神之父的护持'],['Gungnir','冈格尼尔'],['Twilight of the Gods','诸神黄昏'],['Raven Sight','渡鸦之眼'],
    ['Legends of Smog City','雾霾城传说'],
  ];
  const tr=(en,zh)=>{zhPairs.push([en,zh]);return en;};
  for(const [key,zh] of Object.entries({
    debutNarClone:'分身向前突击，4 秒内首次命中的普攻会召唤分身追击。每个目标共享 Q 的伤害上限。',
    debutGojoWard:'2.2 秒内获得 55% 减伤，无法免除控制和投技。',
    debutOdinWard:'4 秒内获得 14 点吸收护盾，附近队友也获得 8 点护盾。',
    debutOdinSpear:'长矛穿过前方一列，近期被渡鸦标记的敌人额外承受最多 5 点基础伤害。',
  }))tr(copy[key],zh);
  const rows={
    naruto:[
      ['Clone rushes forward; your next basic hit calls its follow-up.','分身向前突击，下一次普攻命中后会触发分身追击。','SUMMON',340,0],
      ['Carry a chakra sphere forward and burst at the endpoint.','携带查克拉球向前推进，在终点爆开。','MOVE',430,0],
      ['Hop back behind a decoy that strikes after a short delay.','后撤留下替身，替身短暂延迟后出击。','CONTROL',490,0],
      ['Send a cutting wind disc that erupts and briefly holds targets.','放出风刃，爆开时短暂定住敌人。','DAMAGE',510,50],
    ],
    gojo:[
      ['Blue draws nearby opponents toward its center before it snaps.','「苍」将附近敌人吸向中心，随后收束。','CONTROL',400,0],
      ['Red blasts enemies away from a forward point.','「赫」从前方一点爆开，将敌人击退。','DAMAGE',375,0],
      ['Reduce incoming damage with a visible Infinity field.','以可见的无下限领域降低受到的伤害。','SHIELD',560,0],
      ['Blue and Red converge, followed by a wide purple lane strike.','「苍」「赫」汇聚，随后打出宽幅「茈」。','DAMAGE',550,50],
    ],
    wukong:[
      ['Vault forward and strike where you land.','乘云前跃，落地时攻击附近敌人。','MOVE',375,0],
      ['Extend the staff along a long, narrow lane.','伸长金箍棒，打击前方一条窄线。','DAMAGE',330,0],
      ['Turn to stone and absorb a timed amount of damage.','化为石身，在限定时间内吸收伤害。','SHIELD',480,0],
      ['Misdirect with three images, then strike from both sides.','用三个分身迷惑对手，随后从两侧夹击。','DAMAGE',515,50],
    ],
    zeus:[
      ['Warn a forward circle, then call a focused lightning bolt.','预警前方圆形区域，再降下一道闪电。','DAMAGE',345,0],
      ['Send successive narrow bolts zigzagging between nearby lanes.','连续闪电在相邻区域之间交错前进。','DAMAGE',425,0],
      ['Step back and leave a charged cloud that jolts pursuers.','后撤并留下雷云，电击追来的敌人。','MOVE',490,0],
      ['Start a three-bolt storm. Stored charge empowers each bolt.','召唤三连雷暴；储存的雷电强化每一道闪电。','DAMAGE',510,50],
    ],
    odin:[
      ['Send two ravens across adjacent lanes; strikes mark their target.','派两只渡鸦飞过相邻线路，命中后标记对手。','CONTROL',360,0],
      ['Lay a visible runic gate that briefly roots and harms foes on first entry.','布置可见卢恩之门，首次踏入的敌人会受伤并被短暂定身。','CONTROL',450,0],
      ['Gain a shield and grant smaller shields to teammates within reach.','为自己获得护盾，并给附近队友较小的护盾。','SHIELD',570,0],
      ['Pierce a lane with a spear that punishes raven-marked targets.','用长矛穿过一条线路，对渡鸦标记的目标追加伤害。','DAMAGE',500,50],
    ],
  };
  const ids={
    naruto:['debutNarClone','debutNarBall','debutNarSwap','debutNarWind'],
    gojo:['debutGojoBlue','debutGojoRed','debutGojoWard','debutGojoPurple'],
    wukong:['debutWuVault','debutWuStaff','debutWuStone','debutWuChange'],
    zeus:['debutZeusBolt','debutZeusRoll','debutZeusCloud','debutZeusCircuit'],
    odin:['debutOdinRaven','debutOdinGate','debutOdinWard','debutOdinSpear'],
  };
  const titles={naruto:['Shadow Team','Rasengan','Substitution Feint','Wind Shuriken'],gojo:['Lapse: Blue','Reversal: Red','Infinity','Hollow Purple'],wukong:['Cloud Vault','Golden Staff','Stone Skin','Seventy-Two Changes'],zeus:['Thunderbolt','Rolling Thunder','Cloud Step','Storm Circuit'],odin:['Huginn and Muninn','Runic Gate','All-Father’s Aegis','Gungnir']};
  const upgrades={
    naruto:[
      [['Both clone strikes become stronger.','分身的两次攻击都会增强。'],['Clone strikes gain another damage increase.','分身的攻击伤害再次提高。']],
      [['Chakra burst damage rises to 19 base.','查克拉爆发提高到 19 点基础伤害。'],['Chakra burst damage rises to 22 base.','查克拉爆发提高到 22 点基础伤害。']],
      [['Decoy strike rises to 14 base damage.','替身攻击提高到 14 点基础伤害。'],['Decoy strike rises to 16 base damage.','替身攻击提高到 16 点基础伤害。']],
      [['The wind burst deals 43 base damage.','风刃爆发造成 43 点基础伤害。'],['The wind burst deals 50 base damage.','风刃爆发造成 50 点基础伤害。']],
    ],
    gojo:[
      [['Blue deals 17 base damage.','「苍」造成 17 点基础伤害。'],['Blue deals 20 base damage.','「苍」造成 20 点基础伤害。']],
      [['Red deals 24 base damage.','「赫」造成 24 点基础伤害。'],['Red deals 28 base damage.','「赫」造成 28 点基础伤害。']],
      [['Infinity keeps its 55% reduction and 2.2 s duration.','无下限维持 55% 减伤和 2.2 秒。'],['Infinity keeps its existing protection and duration.','无下限的保护和持续时间不变。']],
      [['Purple deals 48 base damage.','「茈」造成 48 点基础伤害。'],['Purple deals 56 base damage.','「茈」造成 56 点基础伤害。']],
    ],
    wukong:[
      [['The landing deals 23 base damage.','落地攻击造成 23 点基础伤害。'],['The landing deals 27 base damage.','落地攻击造成 27 点基础伤害。']],
      [['The staff deals 22 base damage.','金箍棒造成 22 点基础伤害。'],['The staff deals 25 base damage.','金箍棒造成 25 点基础伤害。']],
      [['Stone Skin absorbs up to 30 HP.','石猴之躯最多吸收 30 点伤害。'],['Stone Skin absorbs up to 36 HP.','石猴之躯最多吸收 36 点伤害。']],
      [['The pincer attack deals 40 base damage.','夹击造成 40 点基础伤害。'],['The pincer attack deals 47 base damage.','夹击造成 47 点基础伤害。']],
    ],
    zeus:[
      [['The bolt deals 22 base damage.','闪电造成 22 点基础伤害。'],['The bolt deals 26 base damage.','闪电造成 26 点基础伤害。']],
      [['Each rolling strike deals 14 base damage.','每道滚雷造成 14 点基础伤害。'],['Each rolling strike deals 16 base damage.','每道滚雷造成 16 点基础伤害。']],
      [['The cloud deals 16 base damage.','雷云造成 16 点基础伤害。'],['The cloud deals 19 base damage.','雷云造成 19 点基础伤害。']],
      [['Each bolt deals 20 base damage plus 3 per charge.','每道雷电造成 20 点基础伤害，每层雷电再加 3 点。'],['Each bolt deals 24 base damage plus 3 per charge.','每道雷电造成 24 点基础伤害，每层雷电再加 3 点。']],
    ],
    odin:[
      [['Each raven deals 12 base damage when it strikes.','每只渡鸦命中可造成 12 点基础伤害。'],['Each raven deals 14 base damage when it strikes.','每只渡鸦命中可造成 14 点基础伤害。']],
      [['The gate deals 16 base damage on entry.','入阵时受到 16 点基础伤害。'],['The gate deals 19 base damage on entry.','入阵时受到 19 点基础伤害。']],
      [['Absorb up to 31 HP yourself and 18 HP for nearby allies.','自身护盾最多吸收 31 点，为附近队友提供 18 点护盾。'],['Absorb up to 37 HP yourself and 22 HP for nearby allies.','自身护盾最多吸收 37 点，为附近队友提供 22 点护盾。']],
      [['The spear deals 40 base damage plus 5 against marked foes.','长矛造成 40 点基础伤害，对标记目标再加 5 点。'],['The spear deals 46 base damage plus 5 against marked foes.','长矛造成 46 点基础伤害，对标记目标再加 5 点。']],
    ],
  };
  const decks=Object.fromEntries(Object.keys(rows).map(id=>[id,rows[id].map(([en,zh,type,cd,cost],i)=>[ids[id][i],titles[id][i],cd,cost,tr(en,zh),type,[en,...upgrades[id][i].map(([a,b])=>tr(a,b))]])]));
  const sk=id=>decks[id];
  (globalThis.SMOG_DEBUT ||= []).push({roster,copy,zhPairs,install(){
    const attack=(dmg,el='energy',more)=>({dmg,el,kb:2,stun:18,hs:2,shake:3,...more});
    const tier=(lv,base,gain)=>base+(lv-1)*gain;
    const at=(p,dist)=>clamp(p.x+p.face*dist,36,W-36);
    const ward=(p,hp,T)=>{if(p.barrier<=hp){p.barrier=hp;p.barrierT=Math.max(p.barrierT||0,T);}};
    // Canvas telegraphs share the exact registered collision footprint and persist on spectators.
    const fx=(kind,p,x,y,r,a,b,z,life,more)=>hkFx({kind,by:p,x,y,r,a,b,z,life,pvpRound:G.pvp?.round,...more});
    const area=(kind,p,x,y,r,ry,warm,dmg,col,more={})=>fx(kind,p,x,y,r,ry,warm,0,warm+20,{tick:o=>{
      if(o.t!==warm)return;
      hkArea(p,x,y,r,attack(dmg,more.el||'energy',more.attack),undefined,ry);
      if(more.after)more.after(o);
      ring(x,y-8,18,r/12,18,col,true);sfx(more.sound||'boom');
    }});
    const lane=(kind,p,x,y,dir,length,band,warm,dmg,col,el,more={})=>fx(kind,p,x,y,length,dir,warm,band,warm+18,{tick:o=>{
      if(o.t===warm){hkLine(p,x,y,dir,length,band,attack(dmg,el,more.attack),more.hit);sfx(more.sound||'swing');}
    }});
    const circle=(o,colorset,style)=>{
      const yy=o.y, active=o.t>=o.b, alpha=active?Math.max(0,(o.life-o.t)/(o.life-o.b)):.46;
      ctx.save();ctx.translate(o.x,yy);
      ctx.globalAlpha=alpha;ctx.strokeStyle=colorset;ctx.fillStyle=colorset;ctx.lineWidth=active?3:1.6;
      ctx.beginPath();ctx.ellipse(0,0,o.r,o.a,0,0,Math.PI*2);ctx.stroke();
      ctx.globalAlpha=alpha*(active?.22:.13);ctx.fill();
      ctx.globalAlpha=alpha*.88;
      for(let i=0;i<8;i++){
        const t=i*Math.PI/4+o.t*.03, x=Math.cos(t)*o.r*.82,y=Math.sin(t)*o.a*.82;
        ctx.beginPath();
        if(style===0){ctx.moveTo(x-6,y);ctx.quadraticCurveTo(x,y-13,x+6,y);}
        else if(style===1){ctx.moveTo(x-5,y+2);ctx.lineTo(x,y-12);ctx.lineTo(x+4,y-4);ctx.lineTo(x-2,y+4);}
        else if(style===2){ctx.rect(x-3,y-5,6,9);}
        else {ctx.arc(x,y,4,0,Math.PI*2);}
        ctx.stroke();
      }
      if(active&&style===1){
        ctx.globalAlpha=alpha;ctx.lineCap='round';ctx.lineWidth=4;
        ctx.beginPath();ctx.moveTo(0,-106);ctx.lineTo(-17,-75);ctx.lineTo(13,-60);ctx.lineTo(-9,-33);ctx.lineTo(6,-23);ctx.lineTo(0,0);ctx.stroke();
        ctx.strokeStyle='#f0fbff';ctx.lineWidth=1.4;ctx.stroke();
      }
      ctx.restore();
    };
    const dashLine=(o,col,style)=>{
      const direction=o.a||1, y=o.y, w=o.r, band=o.z||32, active=o.t>=o.b;
      ctx.save();ctx.translate(o.x,y);ctx.scale(direction,1);
      const a=active?Math.max(0,(o.life-o.t)/(o.life-o.b)):.52;
      ctx.globalAlpha=a;ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=active?3:1.5;
      ctx.beginPath();ctx.moveTo(0,-band);ctx.lineTo(w,-band);ctx.lineTo(w,band);ctx.lineTo(0,band);ctx.closePath();ctx.stroke();
      ctx.globalAlpha=a*(active?.27:.12);ctx.fill();
      ctx.globalAlpha=a*.87;
      if(style===0){ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(w,0);ctx.lineTo(0,9);ctx.stroke();}
      else for(let x=15;x<w;x+=27){ctx.beginPath();ctx.moveTo(x-8,-band*.31);ctx.lineTo(x+3,0);ctx.lineTo(x-8,band*.31);ctx.stroke();}
      ctx.restore();
    };
    for(const [kind,col,style] of [
      ['narutoBurst',colors.naruto,0],['gojoBlue','#5ab6ff',3],['gojoRed','#ff769a',3],
      ['gojoVoid','#9281ff',3],['wuCloud','#ffe5ba',0],['wuImages','#efc55b',2],
      ['zeusStorm',colors.zeus,1],['odinGlyph',colors.odin,2],
    ])hkKind(kind,kind==='gojoBlue'?blueAt:kind==='gojoRed'?redAt:kind==='gojoVoid'?voidFloor:o=>circle(o,col,style),false);
    for(const [kind,col,style] of [['narutoRush',colors.naruto,1],['gojoPurple','#c681ff',1],['wuPole',colors.wukong,0],['odinSpear',colors.odin,0]])hkKind(kind,kind==='gojoPurple'?purpleAt:o=>dashLine(o,col,style),false);
    hkKind('narutoEcho',o=>{
      const u=Math.min(1,o.t/o.b), d=o.a||1, x=o.x+d*u*o.r;
      ctx.save();ctx.globalAlpha=Math.min(.72,(o.life-o.t)/8);ctx.translate(x,o.y-7);ctx.scale(d,1);ctx.lineWidth=3;ctx.strokeStyle='#ffd683';ctx.fillStyle='#743934';
      ctx.beginPath();ctx.arc(0,-31,9,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-8,-33);ctx.lineTo(9,-33);ctx.moveTo(-1,-22);ctx.lineTo(-5,-11);ctx.lineTo(5,-2);ctx.moveTo(-5,-11);ctx.lineTo(-16,-4);ctx.moveTo(0,-18);ctx.lineTo(15,-22);ctx.stroke();ctx.restore();
    },true);
    hkKind('narutoDisc',o=>{
      ctx.save();ctx.translate(o.x,o.y-22);ctx.rotate(o.t*.28);ctx.strokeStyle='#d8f4ff';ctx.fillStyle='#65c6e6';ctx.lineWidth=2;
      for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(13,-12);ctx.lineTo(27,-2);ctx.closePath();ctx.fill();ctx.stroke();}ctx.restore();
    },true);
    hkKind('odinBird',o=>{
      const d=o.a||1,k=Math.sin(o.t*.42)*7;ctx.save();ctx.translate(o.x,o.y-42);ctx.scale(d,1);
      ctx.strokeStyle='#a0e9d3';ctx.fillStyle='#213a47';ctx.lineWidth=2;ctx.beginPath();
      ctx.moveTo(17,0);ctx.lineTo(4,-6);ctx.lineTo(-5,-18+k);ctx.lineTo(-16,-9+k);ctx.lineTo(-6,3);ctx.lineTo(-15,8);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
    },true);
    hkKind('gojoInfinity',infinity,true);

    const narDes=tr('Nine-Tails Rampage: charge down the lane, then detonate chakra where you stop.','九尾突进：沿一条线路冲刺，在停下的位置引爆查克拉。');
    const narTrait=tr('The first damaging active skill in each 6 s window restores a little energy.','每 6 秒内首次造成伤害的主动技能会回复少量能量。');
    hkHero('naruto',{ult:'Nine-Tails Rampage',ud:narDes,sig:{name:'Never Give Up',desc:narTrait,reset:p=>{p.narEcho=null;p.narEnergyUntil=0;},hit:(p,e,a,d,blocked)=>{
      if(d>0&&!blocked&&a.myth&&!(p.narEnergyUntil>G.frame)){p.narEnergyUntil=G.frame+360;gainMeter(p,5,true);}
      const after=p.narEcho;
      if(!(d>0)||blocked||!after||after.until<=G.frame||!ATK[a.id])return;
      p.narEcho=null;
      srcRun(after.src,()=>area('narutoBurst',p,e.x,e.y,46,30,9,after.dmg,colors.naruto,{attack:{myth:true}}));
    }},sk:sk('naruto')});
    HK.debutNarClone={at:4,dur:18,fn:(p,l)=>{
      fx('narutoEcho',p,p.x,p.y,170,p.face,14,0,24);
      lane('narutoRush',p,p.x,p.y,p.face,215,30,14,tier(l,9,2),colors.naruto,'energy',{attack:{myth:true}});
      p.narEcho={until:G.frame+240,src:SRC,dmg:tier(l,8,2)};
    }};
    HK.debutNarBall={at:9,dur:24,move:true,fn:(p,l)=>{
      const x=at(p,108),y=p.y;hkDash(p,x,y);
      area('narutoBurst',p,x,y,84,51,13,tier(l,16,3),colors.naruto,{attack:{myth:true,kb:5}});
    }};
    HK.debutNarSwap={at:4,dur:19,move:true,fn:(p,l)=>{
      const x=p.x,y=p.y;hkDash(p,at(p,-107),y);
      fx('narutoEcho',p,x,y,20,p.face,23,0,38);
      area('narutoBurst',p,x,y,75,47,26,tier(l,12,2),colors.naruto,{attack:{myth:true,pin:{}}});
    }};
    HK.debutNarWind={at:12,dur:30,fn:(p,l)=>hkShot(p,'narutoDisc',{x:at(p,28),y:p.y,z:20,vx:p.face*11,life:40,rad:23,
      onHit:(o)=>area('narutoBurst',p,o.x,o.y,116,65,10,tier(l,36,7),colors.naruto,{attack:{myth:true,pin:{},kb:3}})})};
    HULT.naruto={tick:(p,T,fire)=>{
      if(!fire)return;const x=p.x,y=p.y,d=p.face,tx=at(p,280);
      lane('narutoRush',p,x,y,d,Math.abs(tx-x),43,17,tier(T,25,5),colors.naruto,'energy',{attack:{ult:true,noMeter:true},sound:'boom'});
      hkDash(p,tx,y);area('narutoBurst',p,tx,y,160,85,34,tier(T,38,8),colors.naruto,{attack:{ult:true,noMeter:true,knockdown:true,kb:9}});
    }};

    // Only presentation is retimed: all five action, damage and control clocks are below.
    // Reuse the original five wire kind indexes; a=1/2 on Infinity denotes a bend/Six Eyes cue.
    for(const key of ['pose-blue','pose-red','pose-ward','pose-join','pose-release','pose-seal','blue','red','ward','purple','horizon','eclipse']){
      const im=new Image();im.src='fx/gojo-'+key+'.webp';FXI['gojo-'+key]=im;
    }
    for(const kind of ['gojoBlue','gojoRed','gojoVoid','gojoPurple'])delete DEBUT_FIELD_PAINT[kind];
    const gio=(key,x,y,w,h,a=1,tilt=0,face=1)=>drawWidePaint('gojo-'+key,x,y,w,h,a,tilt,face);
    const gfade=(o,n=13)=>clamp((o.life-o.t)/n,0,1);
    const ellipse=(o,a)=>vfxRangeOval(o.x,o.y,o.r+(G.pvp?PT.w*.4:0),o.a,a,.54);
    const gleam=(x,y,n,c,alpha)=>{ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y-n);ctx.lineTo(x+n*.34,y);ctx.lineTo(x,y+n);ctx.lineTo(x-n*.34,y);ctx.fill();ctx.restore();};
    const gojoArc=(x,y,tx,ty,c,alpha,width,bend)=>{
      ctx.save();ctx.strokeStyle=c;ctx.lineWidth=width;ctx.lineCap='round';ctx.globalAlpha*=alpha;
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(lerp(x,tx,.5),lerp(y,ty,.5)+bend,tx,ty);ctx.stroke();ctx.restore();
    };
    function blueAt(o){
      const phase=o.t-o.b, wind=clamp(o.t/o.b,0,1), tail=gfade(o);
      if(phase<2)ellipse(o,'#83caff');
      const sz=phase<0?33+67*wind:Math.max(24,101-phase*5), y=o.y-43;
      gio('blue',o.x,y,sz,sz,tail*(.74+.26*wind),-.11*o.t);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4+.07*o.t, v=phase<0?.23+.63*(1-(o.t+i*3)%23/23):.65*Math.max(.02,1-phase/19);
        const x=o.x+Math.cos(a)*o.r*v, gy=y+Math.sin(a)*o.a*v*.61;
        gojoArc(x,gy,lerp(x,o.x,.36),lerp(gy,y,.42),'#8bd9ff',tail*.5,2,8*Math.sin(a));
        gleam(x,gy,3,'#d6f6ff',tail*.58);
      }
      // From the actual pulled targets' pre-movement positions, not from an arbitrary rim point.
      for(const [x,y] of o.pts||[])if(phase>=0&&phase<10)gojoArc(x,y-31,lerp(x,o.x,.34),lerp(y,o.y,.34)-33,'#b4eaff',(1-phase/10)*.85,3,-11);
    }
    function redAt(o){
      const phase=o.t-o.b, warm=clamp(o.t/o.b,0,1), f=gfade(o), y=o.y-41;
      if(phase<2)ellipse(o,'#ff7796');
      if(phase<0){
        const u=1-(1-warm)**2, px=lerp(o.px??o.x,o.x,u),py=lerp((o.py??o.y)-62,y,u);
        gio('red',px,py,32+13*warm,45+10*warm,.95,-.11,1);
        gojoArc(px-12*(o.z||1),py+5,px,py,'#ffb4be',.78,3,4);
        return;
      }
      gio('red',o.x,y,Math.min(2*o.r,164+phase*5),129,f,0,o.z||1);
      for(let i=0;i<9;i++){
        const a=i*Math.PI*2/9, k=clamp(.61+phase*.034,0,1), dx=Math.cos(a)*o.r,dy=Math.sin(a)*o.a*.86;
        gojoArc(o.x+dx*k*.43,y+dy*k*.38,o.x+dx*k,y+dy*k,'#ffd0d9',f*.86,1.6+(i%3)*.5,0);
      }
    }
    function infinity(o){
      const p=o.by;if(!p||p.hp<=0)return;
      const x=p.x,y=p.y-p.z-45,f=gfade(o), d=o.b||p.face||1;
      if(o.a===2){
        const q=o.t/o.life;
        ctx.save();ctx.globalAlpha*=f;ctx.translate(x+16*p.face,y-35-7*q);
        ctx.strokeStyle='#c6c9ff';ctx.lineWidth=1.8;
        ctx.beginPath();ctx.moveTo(-15,0);ctx.quadraticCurveTo(0,-8,15,0);ctx.quadraticCurveTo(0,8,-15,0);ctx.stroke();
        gleam(0,0,5,q>.45?'#ffc7d9':'#9beaff',1);ctx.restore();return;
      }
      if(o.a===1){
        const q=o.t/o.life;
        gio('ward',x+d*(33+7*q),y,38+21*q,94+11*q,f*.9,d*(q*.2-.11),d);
        gojoArc(x+d*(40+q*13),y-27,x+d*(42+q*13),y+27,'#e9f8ff',f*.94,2,d*5);
        gleam(x+d*43,y-6,7+6*q,'#e9f8ff',f*.84);return;
      }
      const sway=Math.sin(o.t*.104);
      gio('ward',x,y,101+11*sway,119,f*.81,sway*.075);
      for(const d of [-1,1])for(let i=0;i<3;i++){
        const k=(o.t*.041+i*.31+d*.23)%1;
        gleam(x+d*(34+6*Math.sin(k*6.28)+sway*3),y-43+86*k,3+i%2,'#dfecff',.4*f);
      }
    }
    function converge(x,y,d,q,opacity=1,scale=1){
      // Their bodies orbit in opposite directions before collapsing, rather than spawning two aimed zones.
      const a=(.6+q*.76)*Math.PI, sep=(1-clamp((q-.13)/.79,0,1)**1.5)*43*scale;
      const sz=(40+13*q)*scale;
      for(const [key,sign] of [['blue',-1],['red',1]]){
        const ox=d*sign*Math.cos(a)*sep*.64, oy=sign*Math.sin(a)*sep*.74;
        gojoArc(x+ox*1.36,y+oy*1.36,x+ox*.68,y+oy*.73,sign<0?'#8bdcff':'#ff789d',opacity*.77,2.4*scale,sign*7*scale);
        gio(key,x+ox,y+oy,sz,sz,opacity*(q>.88?.62:1),sign*a*.37,d);
      }
      if(q>.71)gio('purple',x+d*2,y,scale*(37+44*q),scale*(27+18*q),opacity*clamp((q-.71)*4.5,0,1),0,d);
    }
    function purpleAt(o){
      const d=o.a||1, phase=o.t-o.b, x=o.x,y=o.y, len=o.r, back=G.pvp?PT.w*.5:0, tip=x+d*len;
      if(phase<=1)vfxRangeRect(Math.min(x-d*back,tip),Math.max(x-d*back,tip),y-o.z,y+o.z,'#d7a7ff',.57);
      if(phase<0){converge(x+d*14,y-55,d,clamp(o.t/o.b,0,1));return;}
      if(len<1)return;
      const f=gfade(o,17),u=clamp((phase+1)/10,0,1),yAir=y-39;
      ctx.save();ctx.translate(x,yAir);ctx.scale(d,1);
      // The cut opens over the complete true lane on the damage frame; a visible head follows as residue.
      const grad=ctx.createLinearGradient(0,0,len,0);grad.addColorStop(0,'#d6b4ff');grad.addColorStop(.57,'#47215d');grad.addColorStop(1,'#f3d6ff');
      ctx.globalAlpha=f*.82;ctx.fillStyle=grad;
      ctx.beginPath();ctx.moveTo(0,-4);
      for(let i=0;i<=12;i++)ctx.lineTo(len*i/12,-(10+o.z*.36*Math.sin(Math.PI*i/12)+(i%3)*2));
      ctx.lineTo(len,0);
      for(let i=12;i>=0;i--)ctx.lineTo(len*i/12,8+o.z*.28*Math.sin(Math.PI*i/12)+(i%4));
      ctx.closePath();ctx.fill();ctx.restore();
      gojoArc(x,yAir+2,tip,yAir-1,'#eedaff',f*.92,3.1,0);
      const head=Math.min(len,Math.max(12,len*(.44+.56*u))),w=Math.min(166,len),cx=Math.max(w*.5,Math.min(len-w*.5,head-w*.35));
      gio('purple',x+d*cx,yAir,w,94,f,0,d);
      for(let i=1;i<13;i++){
        const wx=x+d*len*i/13,off=((i*41)%22-11)*(1+u);
        gleam(wx,yAir+off+Math.sin((phase+i)*.3)*5,3.3+(i%3),i%2?'#cab9ff':'#fff1ff',f*.76);
      }
    }
    function voidFloor(o){
      const r=o.r+(G.pvp?PT.w*.4:0), wind=clamp(o.t/o.b,0,1), phase=o.t-o.b,f=gfade(o,19), lit=phase>=0;
      if(phase<=1)ellipse(o,'#c0b4ff');
      ctx.save();ctx.beginPath();ctx.ellipse(o.x,o.y,r,o.a,0,0,Math.PI*2);ctx.clip();
      const grad=ctx.createRadialGradient(o.x,o.y-25,9,o.x,o.y-25,r);
      grad.addColorStop(0,lit?'rgba(245,224,255,.88)':'rgba(52,37,115,.68)');
      grad.addColorStop(.34,lit?'rgba(92,90,171,.69)':'rgba(21,30,81,.78)');grad.addColorStop(1,'rgba(9,11,37,.48)');
      ctx.globalAlpha*=f*(.48+.52*wind);ctx.fillStyle=grad;ctx.fillRect(o.x-r,o.y-o.a,r*2,o.a*2);ctx.restore();
      gio('horizon',o.x,o.y-60,r*1.93,Math.min(130,o.a*.85),f*(.38+.47*wind),-.04);
      gio('eclipse',o.x,o.y-65,68+wind*48,70+wind*48,f*(lit?.97:.61),o.t*.013);
      for(let i=0;i<43;i++){
        const a=i*2.399963,range=Math.sqrt((i+1)/43), shrink=lit?clamp(.38+phase*.028,.38,1):1-wind*.42;
        const x=o.x+Math.cos(a)*r*.94*range*shrink,y=o.y-29+Math.sin(a)*o.a*.8*range*shrink;
        const rays=lit&&phase<5?2:1;
        gleam(x,y,rays*(i%8===0?3.9:2.1),'#eee5ff',f*(.33+.33*Math.sin(i+o.t*.11)**2));
      }
    }
    const gojoFoot={blue:.52,red:.54,ward:.54,join:.51,release:.56,seal:.51};
    function gojoPose(key,alpha=1,shift=0){
      if(!fxOk('gojo-pose-'+key))return false;
      const img=FXI['gojo-pose-'+key], h=SPR_H*(key==='blue'?.83:key==='release'||key==='red'?.91:1),w=img.width*h/img.height;
      ctx.save();ctx.globalAlpha*=alpha;ctx.drawImage(img,-gojoFoot[key]*w+shift,-h,w,h);ctx.restore();return true;
    }
    const gojoCasts={debutGojoBlue:'blue',debutGojoRed:'red',debutGojoWard:'ward',debutGojoPurple:'join'};
    HERO_ACT_POSE.gojo=p=>{
      const key=p.state==='ult'?'seal':p.cast==='debutGojoPurple'&&p.t>=31?'release':gojoCasts[p.cast];
      return key?gojoPose(key,1,key==='blue'?-4:key==='release'?4:0):false;
    };
    if(typeof CINE_ART!=='undefined'){
      const cutIn=(p,cue,g)=>{
        const q=cue.reducedMotion?.73:cue.progress,d=p.face||1,h=p.y-p.z,x=p.x,u=cue.slot==='ult';
        const cx=clamp(x+d*(u?81:42),104,W-104),cy=h-63;
        g.save();
        const veil=g.createRadialGradient(cx,cy,48,cx,cy,u?305:260);
        veil.addColorStop(0,'rgba(19,13,45,.06)');veil.addColorStop(1,u?'rgba(7,6,30,.79)':'rgba(13,4,26,.56)');
        g.fillStyle=veil;g.fillRect(0,0,W,H);
        if(!u){
          g.save();g.translate(x,h);g.scale(d,1);gojoPose('join');g.restore();
          for(const side of [-1,1])for(let i=0;i<4;i++){
            const t=(i*.149+q*.38)%1,arc=(1-t*.85)*(97+23*(1-q));
            const sx=cx+d*side*arc,sy=cy+side*(.72*arc-16),color=side<0?'#a2d7ff':'#ffacba';
            gojoArc(sx,sy,lerp(sx,cx,.31),lerp(sy,cy,.34),color,.62-t*.22,1.8,side*(19+16*t));
          }
          converge(cx,cy,d,.09+q*.91,1,1.68);
          if(q>.74)gleam(cx,cy,6+11*(q-.74),'#fff0ff',.82);
        }else{
          const swell=.5+.5*q;
          gio('horizon',cx,cy-7,428*swell,192*swell,.43+q*.39,-.045);
          gio('eclipse',cx,cy-25,63+q*58,63+q*58,.63+q*.28);
          for(let i=0;i<32;i++){
            const a=i*2.399963+q*.4,radius=(1-q*.38)*(58+(i*59)%190);
            gleam(cx+Math.cos(a)*radius,cy+Math.sin(a)*radius*.51,2.2+(i%5)*.7,'#f0e5ff',.30+.48*(i%7)/7);
          }
          g.save();g.translate(x,h);g.scale(d,1);gojoPose('seal');g.restore();
        }
        g.restore();return true;
      };
      cutIn.sound=cue=>{
        if(!AC||AC.state!=='running')return;
        sfxX(cue.slot==='ult'?'gojo-cine-void':'gojo-cine-join',1);
      };
      CINE_ART.gojo=cutIn;
    }
    Object.assign(HERO_SFX,{
      'gojo-cine-join':()=>{tone('sine',523,176,.53,.26,0,.25,.06);tone('triangle',176,523,.52,.18,.035,.25,.06);tone('sine',59,113,.27,.21,.41,.16);},
      'gojo-cine-void':()=>{pad([98,147,196,332],1.18,.39,'sine',0,.49);arp([1047,1397,1570],.14,.31,.12,'sine',.32,.2);},
      sk_debutGojoBlue:()=>tone('sine',452,215,.25,.26,0,.22),
      'gojo-blue-in':()=>{noise(.31,.31,1900,1.1,'bandpass',0,.16,350);tone('sine',258,92,.24,.32);},
      'gojo-blue-fold':()=>{tone('triangle',162,305,.13,.28);tone('sine',81,43,.18,.28);},
      sk_debutGojoRed:()=>tone('triangle',220,505,.15,.25),
      'gojo-red-out':()=>{noise(.17,.44,990,.85,'bandpass',0,.07,3130);tone('sine',130,40,.21,.51);},
      sk_debutGojoWard:()=>arp([659,988,1319],.04,.18,.15,'sine',0,.22),
      'gojo-glass-bend':()=>{tone('sine',923,570,.21,.20);noise(.1,.2,2700,2,'bandpass',0,.08,4500);},
      sk_debutGojoPurple:()=>{tone('sine',118,218,.44,.29,0,.23);tone('triangle',505,247,.41,.13,.04,.23);},
      'gojo-purple-join':()=>{tone('sine',264,139,.23,.31);tone('triangle',196,397,.33,.15,0,.18);},
      'gojo-purple-cut':()=>{tone('sine',112,29,.42,.56);noise(.28,.51,1880,.8,'bandpass',0,.14,390);},
      'gojo-domain-seal':()=>arp([196,294,466,698],.055,.31,.18,'sine',0,.35),
      'gojo-domain-open':()=>{tone('sine',70,54,.56,.29,0,.28);tone('triangle',464,696,.43,.12,.08,.32);},
      'gojo-domain-collapse':()=>{tone('triangle',394,65,.4,.35,0,.27);noise(.25,.26,1200,.7,'bandpass',.03,.2,320);},
      'gojo-six-eyes':()=>arp([780,1170,1560],.026,.145,.14,'sine',0,.2),
    });
    const gojoUd=tr('Open a visible domain. After a warning, its burst damages and disrupts foes in the field.','展开可见领域；预警结束时，范围内敌人受到伤害和控制。');
    const gojoTrait=tr('Landing both Blue and Red within 4 s restores 10 energy, once per 6 s.','4 秒内「苍」「赫」均命中可回复 10 能量，6 秒最多触发一次。');
    hkHero('gojo',{ult:'Unlimited Void',ud:gojoUd,sig:{
      name:'Six Eyes',desc:gojoTrait,authoredCast:(p,ult)=>ult||!!gojoCasts[p.cast],
      reset:p=>{p.gojoWard=p.sixUntil=p.sixCd=p.gojoRippleUntil=0;p.sixType=null;},
      hurt:(p,d,by)=>{
        if(!(p.gojoWard>G.frame))return d;
        if(d>0&&!(p.gojoRippleUntil>G.frame)){
          p.gojoRippleUntil=G.frame+10;
          fx('gojoInfinity',p,p.x,p.y,0,1,by?Math.sign(by.x-p.x)||p.face:p.face,0,15);
          sfx('gojo-glass-bend');
        }
        return d*.45;
      },
      hit:(p,e,a,d,blocked)=>{
        if(!a.six||!(d>0)||blocked)return;
        if(p.sixType&&p.sixType!==a.six&&p.sixUntil>G.frame&&!(p.sixCd>G.frame)){
          gainMeter(p,10,true);p.sixCd=G.frame+360;
          fx('gojoInfinity',p,p.x,p.y,0,2,0,0,24);sfx('gojo-six-eyes');
        }
        p.sixType=a.six;p.sixUntil=G.frame+240;
      },
    },sk:sk('gojo')});
    const gojoField=(kind,p,x,y,r,ry,warm,dmg,options,release,meta={})=>fx(kind,p,x,y,r,ry,warm,meta.z||0,warm+20,{...meta,tick:o=>{
      if(o.t!==warm)return;
      hkArea(p,x,y,r,attack(dmg,'energy',options),undefined,ry);
      release(o);
    }});
    HK.debutGojoBlue={at:8,dur:25,fn:(p,l)=>{
      const x=at(p,135),y=p.y;
      gojoField('gojoBlue',p,x,y,110,63,24,tier(l,14,3),{six:'B',kb:0},o=>{
        const paths=[];
        // Deliberately preserve the original order and the stricter center check after damage.
        for(const e of foes(p))if(live(e)&&Math.hypot((e.x-x)/110,(e.y-y)/63)<1){
          paths.push([e.x,e.y]);e.x=clamp(e.x+(x-e.x)*.34,32,W-32);e.y=clamp(e.y+(y-e.y)*.34,GT,GB);
        }
        o.pts=paths;sfx('gojo-blue-fold');
      });sfx('gojo-blue-in');
    }};
    HK.debutGojoRed={at:8,dur:24,fn:(p,l)=>gojoField('gojoRed',p,at(p,94),p.y,108,61,15,tier(l,20,4),{six:'R',kb:11},()=>sfx('gojo-red-out'),{z:p.face,px:p.x+p.face*21,py:p.y})};
    HK.debutGojoWard={at:4,dur:21,fn:p=>{
      p.gojoWard=G.frame+132;fx('gojoInfinity',p,p.x,p.y,0,0,0,0,132);
    }};
    HK.debutGojoPurple={at:15,dur:37,fn:(p,l)=>{
      const x=at(p,20),y=p.y,length=Math.min(470,p.face>0?W-x:x);
      lane('gojoPurple',p,x,y,p.face,length,53,24,tier(l,40,8),'#c681ff','energy',{attack:{kb:7,knockdown:true},sound:'gojo-purple-cut'});
      sfx('gojo-purple-join');
    }};
    HULT.gojo={authoredDraw:true,draw:(p,T,k)=>{
      if(k>=42)return;
      const q=clamp(k/42,0,1),x=at(p,78),y=p.y-p.z-76;
      gio('eclipse',x,y,26+68*q,26+68*q,.28+.57*q);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3+k*.065;
        gleam(x+(35+49*q)*Math.cos(a),y+(14+31*q)*Math.sin(a),2.7,'#e1dbff',.56*q);
      }
    },tick:(p,T,fire)=>{
      if(p.t===1)sfx('gojo-domain-seal');
      if(!fire)return;
      gojoField('gojoVoid',p,at(p,78),p.y,255,155,36,tier(T,63,12),{ult:true,noMeter:true,stun:45,pin:{},kb:1},()=>sfx('gojo-domain-collapse'));
      sfx('gojo-domain-open');
    }};

    const wuUd=tr('Sweep an enormous staff in both directions, then strike the ground around you.','向两侧横扫巨棒，最后重击周身地面。');
    const wuTrait=tr('After landing an aerial basic hit, the next grounded basic within 3 s is 20% stronger.','空中普攻命中后，3 秒内下一次地面普攻伤害提高 20%。');
    hkHero('wukong',{ult:'Havoc in Heaven',ud:wuUd,jumps:3,sig:{name:'Great Sage',desc:wuTrait,reset:p=>{p.wuTalent=0;},dmg:(p,e,a)=>ATK[a.id]&&!a.air&&p.wuTalent>G.frame?1.2:1,
      hit:(p,e,a,d,blocked)=>{if(!(d>0)||blocked||!ATK[a.id])return;if(a.air)p.wuTalent=G.frame+180;else p.wuTalent=0;}},sk:sk('wukong')});
    HK.debutWuVault={at:4,dur:25,move:true,fn:(p,l)=>{
      const x=at(p,152),y=p.y,start=p.x,z=p.z,castF=p.castF;
      p.vx=p.vy=p.vz=0;sfx('wu-cloud');
      fx('wuRide',p,x,y,95,53,17,0,34,{tick:o=>{
        if(o.t>17)return;
        if(!live(p)||p.castF!==castF||p.cast!=='debutWuVault'||p.state!=='cast'||pinned(p)){o.dead=true;return;}
        const u=o.t/17, travel=u*u*(3-2*u);
        p.x=lerp(start,x,travel);p.y=y;p.vx=p.vy=p.vz=0;
        p.z=o.t===17?0:z*(1-u)+Math.sin(Math.PI*u)*27;
        if(o.t===17){hkArea(p,x,y,95,attack(tier(l,19,4),'flow',{kb:3}),undefined,53);sfx('wu-land');}
      }});
    }};
    HK.debutWuStaff={at:8,dur:22,ground:true,fn:(p,l)=>
      lane('wuReach',p,p.x,p.y,p.face,270,29,8,tier(l,19,3),colors.wukong,'steel',{sound:'wu-staff-snap'})};
    HK.debutWuStone={at:4,dur:18,fn:(p,l)=>{
      const hp=G.pvp?17:tier(l,24,6);
      if(p.barrier>hp)return;
      for(const o of G.hk)if(o.by===p&&o.kind==='wuStoneSkin')o.dead=true;
      ward(p,hp,198);
      fx('wuStoneSkin',p,p.x,p.y,hp,0,0,p.z,198,{tick:o=>{
        if(!live(p)){o.dead=true;return;}
        o.x=p.x;o.y=p.y;o.z=p.z;
        if(!o.a && (p.barrier<=0 || o.t>=197)){
          o.a=1;o.life=o.t+15;
          sfx('wu-stone-crack');
        }
      }});sfx('clang');
    }};
    HK.debutWuChange={at:9,dur:28,fn:(p,l)=>{
      const x=at(p,128),y=p.y,d=p.face||1,hit=new Set(),dmg=tier(l,33,7);
      // The three doubles are authored feints; the original two-sided shared hit resolves once.
      const sourceX=p.x;
      fx('wuDoubleFeint',p,x,y,149,d,30,80,49,{px:sourceX,py:y,tick:o=>{
        if(o.t!==30)return;
        const a=attack(dmg,'flow',{kb:6});
        for(const face of [d,-d])hkLine(p,x,y,face,o.r,o.z,a,hit);
        sfx('wu-cross');
      }});sfx('wu-hair');
    }};
    HULT.wukong={tick:(p,T,fire)=>{
      if(!fire)return;const x=p.x,y=p.y,hit=new Set(),d=p.face||1;
      fx('wuHeavenSweep',p,x,y,360,d,19,64,39,{tick:o=>{
        if(o.t!==19)return;
        const a=attack(tier(T,40,8),'steel',{ult:true,noMeter:true});
        for(const dir of [-1,1])hkLine(p,x,y,dir,o.r,o.z,a,hit);
        sfx('wu-heaven-sweep');
      }});
      fx('wuHeavenCrater',p,x,y,169,99,44,0,68,{tick:o=>{
        if(o.t!==44)return;
        hkArea(p,x,y,o.r,attack(tier(T,34,8),'flow',{ult:true,noMeter:true,kb:9,knockdown:true}),undefined,o.a);
        sfx('wu-heaven-slam');
      }});sfx('wu-heaven-ready');
    }};
    const zeusUd=tr('Call three large, staggered lightning bolts along the field. Each strike has a ground warning.','沿前方依次落下三道大闪电，每道闪电都提前标出落点。');
    const zeusTrait=tr('Landing Q or E builds one charge, up to three. F spends the stored charges to power its storm.','Q 或 E 命中可积蓄一层雷电，最多三层；F 消耗层数强化雷暴。');
    hkHero('zeus',{ult:'Wrath of Olympus',ud:zeusUd,sig:{name:'Static Charge',desc:zeusTrait,reset:p=>{p.zeusCharge=0;},hit:(p,e,a,d,blocked)=>{
      if(!a.charge||!(d>0)||blocked||a.charge.spent)return;
      a.charge.spent=true;p.zeusCharge=Math.min(3,(p.zeusCharge||0)+1);hkPop(p,'⚡ '+p.zeusCharge,colors.zeus);
    }},sk:sk('zeus')});
    HK.debutZeusBolt={at:8,dur:24,fn:(p,l)=>area('zeusStorm',p,at(p,135),p.y,99,56,19,tier(l,18,4),colors.zeus,{attack:{charge:{}}})};
    HK.debutZeusRoll={at:9,dur:26,fn:(p,l)=>{
      const charge={};
      for(let i=0;i<3;i++)area('zeusStorm',p,at(p,75+91*i),clamp(p.y+([0,43,-43])[i],GT,GB),71,45,13+11*i,tier(l,12,2),colors.zeus,{attack:{charge}});
    }};
    HK.debutZeusCloud={at:5,dur:22,move:true,fn:(p,l)=>{
      const x=p.x,y=p.y;hkDash(p,at(p,-88),y);
      area('zeusStorm',p,x,y,103,67,31,tier(l,13,3),colors.zeus,{attack:{stun:36}});
    }};
    HK.debutZeusCircuit={at:10,dur:29,fn:(p,l)=>{
      const k=p.zeusCharge||0;p.zeusCharge=0;
      for(let i=0;i<3;i++)area('zeusStorm',p,at(p,80+94*i),p.y,105,73,18+16*i,tier(l,16,4)+k*3,colors.zeus);
    }};
    HULT.zeus={tick:(p,T,fire)=>{
      if(fire)for(let i=0;i<3;i++)area('zeusStorm',p,at(p,40+142*i),p.y,170,112,24+i*22,tier(T,34,8),colors.zeus,{attack:{ult:true,noMeter:true,kb:5}});
    }};

    const odinUd=tr('Raise three matching rune circles. After a warning, the runes burst and briefly pin enemies.','升起三座卢恩法阵。预警结束后，法阵爆发并短暂定身。');
    const odinTrait=tr('A basic hit against a foe marked by your ravens restores 3 energy, once every 3 s.','普攻命中被你的渡鸦标记的敌人时回复 3 能量，3 秒最多触发一次。');
    hkHero('odin',{ult:'Twilight of the Gods',ud:odinUd,sig:{name:'Raven Sight',desc:odinTrait,reset:p=>{p.odinSight=p.odinMark=0;p.odinBy=null;},hit:(p,e,a,d,blocked)=>{
      if(d>0&&!blocked&&ATK[a.id]&&e.odinBy===p&&e.odinMark>G.frame&&!(p.odinSight>G.frame)){p.odinSight=G.frame+180;gainMeter(p,3,true);}
    }},sk:sk('odin')});
    HK.debutOdinRaven={at:5,dur:21,fn:(p,l)=>{
      for(const dy of [-24,24])hkShot(p,'odinBird',{x:at(p,32),y:clamp(p.y+dy,GT,GB),a:p.face,vx:p.face*10,rad:15,life:41,
        onHit:(o,e)=>{e.odinMark=G.frame+240;e.odinBy=p;hkHit(p,e,attack(tier(l,10,2),'flow'),p.face);}});
    }};
    HK.debutOdinGate={at:8,dur:25,fn:(p,l)=>{
      const x=at(p,128),y=p.y,r=96,ry=63,seen=new Set();
      fx('odinGlyph',p,x,y,r,ry,20,0,133,{tick:o=>{
        if(o.t<20)return;
        for(const e of foes(p))if(live(e)&&!seen.has(e)&&Math.hypot((e.x-x)/r,(e.y-y)/ry)<=1){
          seen.add(e);hkHit(p,e,attack(tier(l,13,3),'nature',{pin:o,kb:0}));
        }
      }});
    }};
    HK.debutOdinWard={at:5,dur:21,fn:(p,l)=>{
      ward(p,G.pvp?14:tier(l,25,6),240);
      for(const e of allies(p))if(e!==p&&live(e)&&Math.hypot(e.x-p.x,(e.y-p.y)*1.6)<215)ward(e,G.pvp?8:tier(l,14,4),240);
      ring(p.x,p.y-38,25,4,20,colors.odin);sfx('clang');
    }};
    HK.debutOdinSpear={at:12,dur:29,fn:(p,l)=>{
      const x=p.x,y=p.y,d=p.face;
      fx('odinSpear',p,x,y,390,d,18,42,36,{tick:o=>{
        if(o.t!==18)return;
        for(const e of foes(p))if(live(e)&&(e.x-x)*d>=-fw(e)*.5&&(e.x-x)*d<390&&Math.abs(e.y-y)<42){
          hkHit(p,e,attack(tier(l,34,6)+(e.odinBy===p&&e.odinMark>G.frame?5:0),'steel',{kb:7,stun:24}),d);
        }
        sfx('heavy');
      }});
    }};
    HULT.odin={tick:(p,T,fire)=>{
      if(!fire)return;
      for(let i=0;i<3;i++)area('odinGlyph',p,at(p,26+145*i),p.y,128,82,24+i*16,tier(T,38,9),colors.odin,{el:'nature',attack:{ult:true,noMeter:true,pin:{},kb:2}});
    }};
  }});
})();
