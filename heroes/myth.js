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
      ['Hop back behind a decoy that strikes after a delay and roots grounded targets for 1.5 s on a clean hit.','后撤留下替身；延迟命中地面目标且未被格挡时，禁锢 1.5 秒。','CONTROL',490,0],
      ['Send a cutting wind disc that erupts and roots grounded targets for 1.5 s on a clean hit.','放出风刃；爆发命中地面目标且未被格挡时，禁锢 1.5 秒。','DAMAGE',510,50],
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
      ['Step back and leave a charged cloud that stuns clean targets for 1.5 s.','后撤并留下雷云；雷云有效命中时使目标眩晕 1.5 秒。','MOVE',490,0],
      ['Start a three-bolt storm. Stored charge empowers each bolt.','召唤三连雷暴；储存的雷电强化每一道闪电。','DAMAGE',510,50],
    ],
    odin:[
      ['Send two ravens across adjacent lanes; strikes mark their target.','派两只渡鸦飞过相邻线路，命中后标记对手。','CONTROL',360,0],
      ['A visible rune gate damages foes on first entry and roots eligible grounded foes for 1.5 s (bosses resist).','布置卢恩之门，首次踏入的敌人受伤；符合条件的落地目标定身 1.5 秒，Boss 有抗性。','CONTROL',450,0],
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

    // Naruto presentation reuses the original wire kind numbers. The Burst z slot
    // selects an authored visual; its original collision radius, depth and clock stay intact.
    const NAR={ball:1,echo:2,log:3,wind:4,den:5,thread:6,ready:7};
    const narKeys=['pose-seal','pose-run','pose-lunge','pose-feint','pose-wind','pose-cloak','smoke','ball','log','disc','fox','rupture'];
    for(const n of narKeys){
      const im=new Image();im.src='fx/naruto-'+n+'.webp';FXI['naruto-'+n]=im;
    }
    for(const k of ['narutoRush','narutoBurst','narutoDisc'])delete DEBUT_FIELD_PAINT[k];
    const narPaint=(k,x,y,w,h,a=1,rot=0,d=1)=>drawWidePaint('naruto-'+k,x,y,w,h,a,rot,d);
    const narTail=(o,n=12)=>clamp((o.life-o.t)/n,0,1);
    const narFeet={seal:.51,run:.54,lunge:.51,feint:.51,wind:.5,cloak:.53};
    function narPose(k,h=SPR_H,a=1,rot=0){
      if(!fxOk('naruto-pose-'+k))return false;
      const im=FXI['naruto-pose-'+k],w=im.naturalWidth*h/im.naturalHeight;
      ctx.save();ctx.globalAlpha*=a;ctx.rotate(rot);ctx.drawImage(im,-w*narFeet[k],-h,w,h);ctx.restore();return true;
    }
    const narAt=(k,x,y,d,h,a=1,rot=0)=>{
      ctx.save();ctx.translate(x,y);ctx.scale(d,1);narPose(k,h,a,rot);ctx.restore();
    };
    function narRibbon(x,y,tx,ty,width,col,f,bow=0){
      ctx.save();ctx.translate(x,y);ctx.globalAlpha*=f;ctx.fillStyle=col;
      const dx=tx-x,dy=ty-y,k=clamp(Math.hypot(dx,dy)*.095,2,width);
      ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(dx*.62,dy*.52+k+bow,dx,dy);
      ctx.quadraticCurveTo(dx*.49,dy*.51-k+bow,0,0);ctx.fill();ctx.restore();
    }
    function narFieldArt(o){
      const p=o.by,d=o.px===-1?-1:1,t=o.t-o.b,f=narTail(o,o.z===NAR.den?18:11),q=clamp(o.t/(o.b||1),0,1);
      if(o.z===NAR.ready){
        if(!p||p.hp<=0)return;const x=p.x-(p.face||1)*26,y=p.y-p.z-84;
        ctx.save();ctx.globalAlpha=.84;ctx.fillStyle='#fff2c5';
        ctx.beginPath();ctx.moveTo(x-7,y+1);ctx.lineTo(x-4,y-2);ctx.lineTo(x-1,y+1);ctx.lineTo(x-4,y+4);ctx.closePath();
        ctx.moveTo(x+1,y-2);ctx.lineTo(x+4,y-5);ctx.lineTo(x+7,y-2);ctx.lineTo(x+4,y+1);ctx.closePath();ctx.fill();ctx.restore();return;
      }
      if(o.z===NAR.thread){
        if(!p||p.hp<=0)return;
        const x=p.x+p.face*20,y=p.y-p.z-53,u=o.t/o.life;
        for(let i=0;i<3;i++){
          const s=clamp(u-i*.085,0,1);
          const a=lerp(o.x,x,s),b=lerp(o.y-27,y,s)-Math.sin(Math.PI*s)*(37-i*7);
          narRibbon(a-8*p.face,b+5,a,b,4,'#ffd58f',f*.87);
        }
        return;
      }
      const x=o.x,y=o.y,r=o.r+(G.pvp?PT.w*.4:0);
      const palette=o.z===NAR.ball||o.z===NAR.wind?'#85daff':o.z===NAR.log?'#dcb584':o.z===NAR.den?'#ff8a55':'#ffe4b6';
      if(t<=1)vfxRangeOval(x,y,r,o.a,palette,.49+q*.13);
      if(o.z===NAR.ball){
        const shift=lerp(o.px??x,x,Math.min(1,Math.pow(q,0.6)*2));
        if(t<0){
          narPaint('ball',shift,y-49,43+q*26,43+q*26,.97,-o.t*.29);
          if(o.pts?.length===2&&o.t<7){
            const [[sx,sy],[tx,ty]]=o.pts;
            if(Math.abs(tx-sx)>3)narRibbon(sx,sy-37,tx,ty-43,15,'#9be2ff',.63*(1-o.t/7),-8);
          }
          for(let i=0;i<3;i++){
            const a=o.t*.51+i*2.094,dx=Math.cos(a)*(27+q*8),dy=Math.sin(a)*(17+q*7);
            narRibbon(shift+dx*1.7,y-48+dy*1.4,shift+dx*.42,y-48+dy*.54,4,'#c7f0ff',.66,4);
          }
        }else{
          narPaint('ball',x,y-30,Math.max(20,102-t*5),Math.max(20,102-t*5),f,.24*t);
          for(let i=0;i<7;i++){
            const a=i*.897+t*.05,s=clamp(.47+t*.045,0,1),dx=Math.cos(a)*r*s,dy=Math.sin(a)*o.a*s;
            narRibbon(x+dx*.39,y-29+dy*.39,x+dx,y-23+dy,7,i%2?'#85deff':'#e6fbff',f*.84,dy*.22);
          }
        }
        return;
      }
      if(o.z===NAR.echo){
        const side=o.px||1,travel=Math.min(1,q*1.12),x1=x-side*(64-57*travel);
        if(t<4)narAt('run',x1,y,side,74,f*.94,-.10+.1*travel);
        narPaint('smoke',t<0?x1-side*16:x,y-25,72+10*q,42+12*q,f*.9,0,side);
        if(t>=0)narRibbon(x-side*31,y-32,x+side*25,y-52,15,'#fff0c8',f*.92,-7);
        return;
      }
      if(o.z===NAR.log){
        if(t<0){
          narPaint('log',x,y-30,56,65,1,Math.sin(o.t*.23)*.07);
          if(o.t<13)narPaint('smoke',x-12*d,y-21,94,59,(1-o.t/13)*.92,.13,d);
          const a=(o.t*.17)%1;
          narRibbon(x-22*d,y-55,x+d*(13+15*a),y-41+a*8,4,'#ffe6ab',.66);
        }else{
          narPaint('log',x+d*Math.min(21,t*2),y-28-t*.5,55,61,f,.069*t*d);
          narPaint('smoke',x,y-12,128,60,f*.77,0,d);
          for(let i=0;i<5;i++){
            const a=1.19*i,dx=Math.cos(a)*(22+t*4),dy=Math.sin(a)*(12+t*1.6);
            narRibbon(x+dx*.5,y-23+dy*.5,x+dx,y-23+dy,5,'#ffc075',f*.74);
          }
          for(const mark of o.tgs||[])if(live(mark)&&t<12){
            const mx=mark.x,my=mark.y-(mark.z||0)-7;
            for(const i of [-1,1])narRibbon(mx-i*13,my-i*3,mx+i*13,my+i*3,5,'#ffe4a6',.84*(1-t/13));
          }
        }
        return;
      }
      if(o.z===NAR.wind){
        if(t<0){
          narPaint('disc',x,y-22,56+35*q,56+35*q,.92,-o.t*.52);
          const dx=11+q*18;narRibbon(x-dx,y-35,x+dx,y-26,5,'#ebfaff',.79,5);
        }else{
          const size=Math.min(r*1.46,73+(t+1)*9);
          narPaint('disc',x,y-28,size,size,f,-.33*t);
          for(let i=0;i<8;i++){
            const a=i*Math.PI/4+t*.071,k=.54+Math.min(.46,t*.049),dx=Math.cos(a)*r*k,dy=Math.sin(a)*o.a*k;
            narRibbon(x+dx*.21,y-22+dy*.14,x+dx,y-20+dy,12,i%2?'#ebfaff':'#68d2fb',f*.85,dy*.42);
          }
        }
        return;
      }
      if(o.z===NAR.den){
        if(t<0){
          const crest=(.45+.55*q);
          narPaint('fox',x+d*14,y-68,205*crest,133*crest,.54+.30*q,-.06,d);
          for(let i=0;i<4;i++){
            const sy=y-22+i*5,sx=x+d*(36+i*15)*q;
            narRibbon(sx-d*34,sy,sx+d*(37+i*10)*q,sy-15-i*6,9,'#ff9a51',.54);
          }
        }else{
          narPaint('rupture',x,y-46,r*1.94,129,f,0,d);
          for(let i=0;i<10;i++){
            const a=i*.6283,dx=Math.cos(a)*r*.93*(.54+t*.027),dy=Math.sin(a)*o.a*.88*(.54+t*.027);
            narRibbon(x+dx*.46,y-12+dy*.45,x+dx,y-11+dy,14,i%2?'#ffbc76':'#ed6d3d',f*.79,-5);
          }
        }
      }
    }
    function narLaneArt(o){
      const d=o.a||1,t=o.t-o.b,f=narTail(o,13),u=clamp(o.t/o.b,0,1),x=o.x,y=o.y,tip=x+d*o.r,base=x-d*(G.pvp?PT.w*.5:0),ult=o.b===17;
      const tint=ult?'#ff885e':'#ffe5ab';
      if(t<=1)vfxRangeRect(Math.min(base,tip),Math.max(base,tip),y-o.z,y+o.z,tint,.54);
      const travel=ult?1-(1-u)**2:u;
      const px=x+d*Math.min(o.r,Math.max(0,o.r*travel));
      if(ult){
        const drawX=clamp(px+19*d,39,W-39);
        narPaint('fox',drawX,y-52,164+u*50,111,f*.92,0,d);
        for(let i=0;i<5;i++){
          const a=9+i*7,x1=lerp(x,px,.12+i*.13),yy=y-(13+i*9);
          narRibbon(x1,yy,px+d*(i-2)*12,yy-a,16,i%2?'#ffb479':'#ee5d36',f*.67,-9);
        }
      }else{
        if(t<=5)narAt('run',px,y,d,83,f*(.72+u*.25),-.045);
        if(o.t<9||t>=0)narPaint('smoke',px-13*d,y-18,73+u*21,47,f*.79,0,d);
        for(let i=0;i<3;i++){
          const trail=Math.min(61,Math.max(12,o.r*u));
          narRibbon(px-d*trail, y-24-i*8,px+d*7,y-23-i*8,6,'#ffeab9',f*.38);
        }
      }
      if(t>=0){
        for(let i=0;i<(ult?5:3);i++){
          const a=8*i+Math.min(25,o.r*.1),dy=y-11-i*8;
          narRibbon(x+d*a,dy+5,tip-d*(i+.5)*4,dy-8,ult?18:10,tint,f*(ult?.61:.73),-6);
        }
      }
    }
    HKD.narutoBurst.draw=narFieldArt;
    HKD.narutoRush.draw=narLaneArt;
    HKD.narutoDisc.draw=o=>{
      const d=o.a||1,y=o.y-o.z-6,f=narTail(o,6);
      narRibbon(o.x-51*d,y+12,o.x,y,13,'#96e2fb',f*.75,7);
      narPaint('disc',o.x,y,63,63,f,-o.t*.39*d);
      if(o.t>4)narPaint('disc',o.x-18*d,y,55,55,f*.24,(-o.t*.39+1.1)*d);
    };
    const narBasics=Object.create(null);
    const narWarm=()=>{
      for(const k of ['jab','sweep','heavy','knee'])if(!narBasics[k]){
        const img=new Image();img.src=k==='knee'?'spr/naruto_w.webp':'spr/naruto-'+k+'.webp';narBasics[k]=img;
      }
      return Object.values(narBasics).every(img=>img.complete&&img.naturalWidth>0);
    };
    const narBasicFrame=p=>{
      const a=p.atk;if(p.state!=='atk'||!a||a.air||p.t<a.a0||p.t>a.a1+5)return null;
      const pose={L1:['jab',.45],L2:['sweep',.45],L3:['knee',.48],H:['heavy',.44],HC:['heavy',.44]}[a.id];
      if(!pose)return null;
      const [key,pivot]=pose,im=narBasics[key];
      return im?.complete&&im.naturalWidth?[im,pivot,SPR_H]:null;
    };
    window.NAR_ART={warmBasics:narWarm,basicFrame:narBasicFrame};
    const narCasts={debutNarClone:'seal',debutNarBall:'lunge',debutNarSwap:'feint',debutNarWind:'wind'};
    HERO_ACT_POSE.naruto=p=>{
      const k=p.state==='ult'?'cloak':narCasts[p.cast];
      if(!k)return false;
      const look=narPose(k,SPR_H*(k==='lunge'?.89:k==='cloak'?.95:1),1,k==='wind'&&p.t>=11?.14:0);
      if(!look)return false;
      if(k==='lunge'&&p.t<9)narPaint('ball',34,-52,28+p.t*2.6,28+p.t*2.6,.95,-p.t*.42);
      if(k==='wind'&&p.t<12){
        narPaint('disc',40,-74,40+p.t*2.5,40+p.t*2.5,.96,-p.t*.42);
        narRibbon(8,-65,36,-74,7,'#e1faff',.78,-4);
      }
      return true;
    };
    if(typeof CINE_ART!=='undefined'){
      CINE_PROFILE.naruto={beam:1.05,ult:1.70};
      const cutIn=(p,c,g)=>{
        const u=c.reducedMotion ? .68 : c.progress,d=p.face||1,x=p.x,y=p.y-p.z;
        g.save();
        if(c.slot==='beam'){
          // Teamwork position silhouettes, not a clone crossfire or an extra F hit.
          const far=1-u*.57,ax=clamp(x+d*42,94,W-94),ay=y-84;
          g.fillStyle='rgba(9,27,43,.49)';g.fillRect(0,0,W,H);
          for(let i=0;i<8;i++){
            const k=(u*.43+i*.117)%1,dx=(18+i*13)*d,dy=(i%2===0?-1:1)*(14+i*13);
            narRibbon(ax+dx*(1.9-k),ay+dy*(1.9-k),ax+dx*.45,ay+dy*.4,8,'#b7eaff',.43+k*.27,dy*.16);
          }
          narAt('run',x-d*56*far,y+9,d,102,.70,-.07);
          narAt('seal',x+d*85*far,y+10,-d,91,.74,.055);
          narPaint('smoke',x-d*49*far,y-12,109,57,.56,0,d);
          narAt('wind',x,y,d,123,1,-.08+u*.11);
          narPaint('disc',ax,ay,44+u*101,44+u*101,1,-.45-u*6.2);
          for(let i=0;i<4;i++){
            const a=i*1.5708+u*4.2,dx=Math.cos(a)*(31+52*u),dy=Math.sin(a)*(31+52*u);
            narRibbon(ax+dx*1.54,ay+dy*1.46,ax+dx*.58,ay+dy*.59,10,'#e4faff',.74,dy*.25);
          }
        }else{
          // Blood-orange den: the cloak and tail beast push outward from the real caster's stance.
          const ax=clamp(x+d*76,134,W-134),ay=y-115,gloom=g.createLinearGradient(0,0,0,H);
          gloom.addColorStop(0,'rgba(11,5,8,.84)');gloom.addColorStop(.72,'rgba(63,14,12,.44)');gloom.addColorStop(1,'rgba(7,3,7,.77)');
          g.fillStyle=gloom;g.fillRect(0,0,W,H);
          for(let i=0;i<9;i++){
            const a=.49+i*.20,dx=Math.cos(a)*(135+i*4)*(1+u*.35),dy=Math.sin(a)*(123+i*6)*(1+u*.22);
            narRibbon(ax-d*(14+i*9),y-38-i*3,ax-d*dx,ay-dy*.43,11+i*1.7,i%2?'#ff9857':'#ea573c',.37+u*.32,-14-i*2);
          }
          narPaint('fox',ax-d*39,ay-33,183+u*233,127+u*91,.76+u*.21,-.03,d);
          narAt('cloak',x,y,d,120,1,-.07+u*.08);
          for(let i=0;i<13;i++)narRibbon(ax-120+i*18,y-((i*11)%61),ax-122+i*18+d*13,y-15-((i*19)%90),4,i%2?'#ffdf9e':'#ff753c',.54);
        }
        g.restore();return true;
      };
      cutIn.sound=c=>{if(AC?.state==='running')sfxX(c.slot==='ult'?'nar-cine-tail':'nar-cine-wind',1);};
      CINE_ART.naruto=cutIn;
    }
    Object.assign(HERO_SFX,{
      sk_debutNarClone:()=>{noise(.12,.20,2240,.9,'bandpass',0,.06,880);tone('triangle',719,432,.12,.18);},
      'nar-team-entry':()=>{noise(.15,.34,1700,.72,'bandpass',0,.09,740);tone('sine',146,95,.11,.23);},
      'nar-team-cut':()=>{noise(.13,.29,3110,.98,'bandpass',0,.11,1250);tone('triangle',194,99,.16,.28);},
      'nar-team-echo':()=>{tone('triangle',182,81,.14,.30);noise(.10,.18,2420,1.24,'bandpass',.016,.12,1580);},
      sk_debutNarBall:()=>{tone('sine',198,471,.26,.22,0,.13);tone('triangle',396,785,.21,.12,.04,.17);},
      'nar-ball-crack':()=>{noise(.24,.36,2380,.92,'bandpass',0,.11,438);tone('sine',177,34,.31,.38);},
      sk_debutNarSwap:()=>{noise(.14,.26,3800,1.2,'bandpass',0,.09,1070);tone('triangle',454,247,.10,.15);},
      'nar-log-spring':()=>{tone('triangle',512,281,.13,.28);noise(.18,.25,1090,2.1,'bandpass',.04,.04,626);},
      sk_debutNarWind:()=>{noise(.22,.26,1549,1.65,'bandpass',0,.08,4575);tone('triangle',147,313,.22,.15);},
      'nar-wind-throw':()=>noise(.29,.33,4300,1.3,'bandpass',0,.16,1290),
      'nar-wind-catch':()=>tone('sine',825,1203,.11,.24,0,.12),
      'nar-wind-tear':()=>{noise(.46,.40,1900,1.2,'bandpass',0,.21,245);tone('sine',155,33,.25,.31);},
      'nar-den-ready':()=>{tone('sine',67,105,.56,.25,0,.26);noise(.47,.13,260,.94,'lowpass',0,.17,920);},
      'nar-den-rake':()=>{noise(.27,.38,1700,1.4,'bandpass',0,.15,610);tone('triangle',153,66,.23,.31);},
      'nar-den-split':()=>{tone('sine',112,30,.45,.63,0,.18);noise(.5,.52,610,.64,'lowpass',0,.18,1190);},
      'nar-cine-wind':()=>{arp([392,523,784],.088,.20,.17,'triangle',.03,.2);noise(.59,.31,1290,1.35,'bandpass',.21,.21,4167);},
      'nar-cine-tail':()=>{pad([58,87,116,146],1.35,.46,'triangle',0,.45);noise(.95,.33,413,1.05,'bandpass',.33,.28,112);},
      'nar-thread':()=>{tone('triangle',622,892,.10,.14,0,.07);noise(.06,.13,2900,1.43,'bandpass',.014,.04);},
    });
    const narDes=tr('Nine-Tails Rampage: charge down the lane, then detonate chakra where you stop.','九尾突进：沿一条线路冲刺，在停下的位置引爆查克拉。');
    const narTrait=tr('The first damaging active skill in each 6 s window restores a little energy.','每 6 秒内首次造成伤害的主动技能会回复少量能量。');
    const narField=(kind,p,x,y,r,ry,warm,dmg,mod,sound,details={})=>fx('narutoBurst',p,x,y,r,ry,warm,kind,warm+20,{...details,tick:o=>{
      if(o.t!==warm)return;
      const before=mod.pin?foes(p).map(e=>[e,e.pinUntil||0]):null;
      hkArea(p,x,y,r,attack(dmg,'energy',mod),undefined,ry);
      if(before){
        const tgs=before.filter(([e,t])=>(e.pinUntil||0)>t&&pinned(e)).map(([e])=>e);
        if(tgs.length)o.tgs=tgs;
      }
      sfx(sound);
    }});
    hkHero('naruto',{ult:'Nine-Tails Rampage',ud:narDes,sig:{
      name:'Never Give Up',desc:narTrait,authoredCast:(p,ult)=>ult||!!narCasts[p.cast],
      reset:p=>{p.narEcho=null;p.narEnergyUntil=0;},
      hit:(p,e,a,d,blocked)=>{
        if(d>0&&!blocked&&a.myth&&!(p.narEnergyUntil>G.frame)){
          p.narEnergyUntil=G.frame+360;gainMeter(p,5,true);
          fx('narutoBurst',p,e.x,e.y,0,0,0,NAR.thread,18);sfx('nar-thread');
        }
        const after=p.narEcho;
        if(!(d>0)||blocked||!after||after.until<=G.frame||!ATK[a.id])return;
        p.narEcho=null;
        srcRun(after.src,()=>narField(NAR.echo,p,e.x,e.y,46,30,9,after.dmg,{myth:true},'nar-team-echo',{px:-(Math.sign(e.x-p.x)||p.face),py:e.y}));
      },
    },sk:sk('naruto')});
    HK.debutNarClone={at:4,dur:18,fn:(p,l)=>{
      lane('narutoRush',p,p.x,p.y,p.face,215,30,14,tier(l,9,2),colors.naruto,'energy',{attack:{myth:true},sound:'nar-team-cut'});
      const after=p.narEcho={until:G.frame+240,src:SRC,dmg:tier(l,8,2)};
      fx('narutoBurst',p,p.x,p.y,0,0,0,NAR.ready,240,{tick:o=>{
        if(!live(p)||p.cls!=='naruto'||p.narEcho!==after||p.narEcho.until<=G.frame||!G.players.includes(p))o.dead=true;
      }});
      sfx('nar-team-entry');
    }};
    HK.debutNarBall={at:9,dur:24,move:true,fn:(p,l)=>{
      const x=at(p,108),y=p.y,sx=p.x;hkDash(p,x,y);
      narField(NAR.ball,p,x,y,84,51,13,tier(l,16,3),{myth:true,kb:5},'nar-ball-crack',{px:sx,py:y,pts:[[sx,y],[p.x,p.y]]});
    }};
    HK.debutNarSwap={at:4,dur:19,move:true,fn:(p,l)=>{
      const x=p.x,y=p.y,d=p.face;hkDash(p,at(p,-107),y);
      narField(NAR.log,p,x,y,75,47,26,tier(l,12,2),{myth:true,pin:{},pinFighterFrames:90,pinEnemyFrames:90},'nar-log-spring',{px:d,py:y});
    }};
    HK.debutNarWind={at:12,dur:30,fn:(p,l)=>{
      hkShot(p,'narutoDisc',{x:at(p,28),y:p.y,z:20,vx:p.face*11,a:p.face,life:40,rad:23,onHit:o=>{
        narField(NAR.wind,p,o.x,o.y,116,65,10,tier(l,36,7),{myth:true,pin:{},pinFighterFrames:90,pinEnemyFrames:90,kb:3},'nar-wind-tear',{px:o.a,py:o.y});
        sfx('nar-wind-catch');
      }});
      sfx('nar-wind-throw');
    }};
    const narDenCovers=(p,q)=>((q.x-at(p,280))/(160+fw(q)*.4))**2+((q.y-p.y)/85)**2<=1;
    const narRushCovers=(p,q)=>{const dx=(q.x-p.x)*p.face;return dx>-fw(q)*.5&&dx<Math.abs(at(p,280)-p.x)&&Math.abs(q.y-p.y)<43;};
    HULT.naruto={pvpStage:{fireAt:9,recoveryAt:60,lockFrames:47,
      contains:(p,q)=>narRushCovers(p,q)||narDenCovers(p,q)},authoredDraw:true,draw:(p,T,k)=>{
      if(G.pvp&&HULT.naruto.pvpStage)k*=42/HULT.naruto.pvpStage.fireAt;
      if(k>=42)return;
      const u=clamp(k/42,0,1),d=p.face,x=at(p,32),y=p.y-p.z;
      narPaint('fox',x-d*23,y-72,122+u*71,102+u*24,.48+.39*u,-.04,d);
    },tick:(p,T,fire)=>{
      if(p.t===1)sfx('nar-den-ready');
      if(!fire)return;const stage=p.ultTok?.stage,origin=stage?.origin||p,x=origin.x,y=origin.y,d=origin.face,tx=at(origin,280);
      const rush=lane('narutoRush',p,x,y,d,Math.abs(tx-x),43,17,tier(T,25,5),colors.naruto,'energy',{attack:{ult:true,noMeter:true},sound:'nar-den-rake'});
      hkDash(p,tx,y);
      const den=narField(NAR.den,p,tx,y,160,85,34,tier(T,38,8),{ult:true,noMeter:true,knockdown:true,kb:9},'nar-den-split',{px:d,py:y});
      if(stage)for(const [cue,beat,last] of [[rush,17,false],[den,34,true]]){
        const native=cue.tick;
        cue.tick=o=>{
          if(o.t!==beat||G.ultStage!==stage)return;native(o);
          if(last){closeUltStage(p);return;}
          for(const [uid,anchor] of stage.anchors){
            const q=G.players.find(e=>e.uid===uid);
            if(!q||!narDenCovers(origin,{...q,...anchor}))stage.anchors.delete(uid);
          }
        };
      }
    }};

    // Reuse the original five wire kind indexes; Infinity modes 1/2/3 are hit bend, Six Eyes, and actual domain root.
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
      if(o.a===3){
        const q=o.tg;if(!q||!live(q))return;
        const a=gfade(o,13),x=q.x,y=q.y-q.z-9;
        gio('eclipse',x,y,36,27,a*.52,o.t*.024);return;
      }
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
      // Keep the entire physical lane readable on contact without a procedural main cut.
      const trail=warmGojoTrail();
      if(trail.naturalWidth){
        const h=len*trail.naturalHeight/trail.naturalWidth;
        ctx.save();ctx.translate(x,yAir);ctx.scale(d,1);ctx.globalAlpha*=f*.91;
        ctx.drawImage(trail,0,-h*.5,len,h);ctx.restore();
      }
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
    const gojoBasics={},basicWeights={'light-wind':[.46,.983],'light-hit':[.404,.972],'heavy-wind':[.493,1.004],'heavy-hit':[.427,.956]};
    let purpleTrail;
    const warmGojoTrail=()=>purpleTrail||((purpleTrail=new Image()).src='fx/gojo-purple-trail.webp',purpleTrail);
    const prewarmGojo=()=>{
      warmGojoTrail();
      for(const k of Object.keys(basicWeights))if(!gojoBasics[k]){const im=gojoBasics[k]=new Image();im.src='spr/gojo-'+k+'.webp';}
    };
    function gojoBasicFrame(p,ghost=false){
      if(ghost||p.cls!=='gojo'||p.state!=='atk'||p.atk?.air||!['L1','L2','L3','L4','H','HC'].includes(p.atk?.id)||p.t>p.atk.a1+4)return null;
      prewarmGojo();
      const key=(p.atk.id[0]==='H'?'heavy-':'light-')+(p.t>=p.atk.a0?'hit':'wind'),im=gojoBasics[key];
      return im.naturalWidth?{im,pivot:basicWeights[key][0],height:basicWeights[key][1]}:null;
    }
    globalThis.GOJO_ART={basicFrame:gojoBasicFrame,prewarmBasic:prewarmGojo,trail:()=>warmGojoTrail().naturalWidth>0};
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
      'gojo-basic-flick':()=>{noise(.11,.18,2800,.83,'bandpass',0,.061,1170);tone('triangle',625,417,.09,.097,.013,.047);},
      'gojo-basic-sweep':()=>{noise(.21,.21,1419,1.12,'bandpass',0,.09,323);tone('sine',338,146,.15,.17,.019,.06);},
      'gojo-basic-hit':()=>{tone('triangle',594,342,.11,.154);noise(.11,.18,2350,1.18,'bandpass',.003,.055,760);},
      'gojo-basic-heavy':()=>{tone('sine',235,66,.20,.24);noise(.17,.24,1380,1.2,'bandpass',.01,.085,429);},
      'gojo-basic-guard':()=>{tone('triangle',894,572,.104,.11);tone('triangle',1312,887,.10,.08,.019);},
      'gojo-basic-shield':()=>{tone('sine',543,288,.16,.12);noise(.13,.15,1800,1.1,'bandpass',.016,.04,710);},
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
    const gojoUd=tr('The domain bursts after its warning and roots grounded targets for 1.5 s. Boss resistance still applies. PvP captures in-range targets at opening.','领域预警后爆发，禁锢地面目标 1.5 秒；首领仍保留抗性。PvP 仅锁定开招时在有效范围内的目标。');
    const GOJO_ROOT=90;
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
      if(options.domainRoot){
        const hp=new Map();
        hkArea(p,x,y,r,attack(dmg,'energy',options),e=>{hp.set(e,e.hp);return true;},ry);
        for(const [e,before] of hp){
          if(e.hp>=before||!pinE(e,o,GOJO_ROOT,hugeE(e)||e.mini?36:GOJO_ROOT,true))continue;
          fx('gojoInfinity',p,e.x,e.y,0,3,0,e.z,e.pinUntil-G.frame,{tg:e,tick:q=>{if(!live(e)||!pinned(e))q.dead=true;}});
        }
      }else hkArea(p,x,y,r,attack(dmg,'energy',options),undefined,ry);
      release(o);
    }});
    HK.debutGojoBlue={at:8,dur:25,fn:(p,l)=>{
      const x=at(p,135),y=p.y;
      gojoField('gojoBlue',p,x,y,110,63,24,tier(l,14,3),{six:'B',kb:0},o=>{
        const paths=[];
        // Deliberately preserve the original order and the stricter center check after damage.
        for(const e of foes(p))if(live(e)&&!hasWakeArmor(e)&&Math.hypot((e.x-x)/110,(e.y-y)/63)<1){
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
    HULT.gojo={pvpStage:{fireAt:9,recoveryAt:61,lockFrames:49,
      contains:(p,q)=>((q.x-at(p,78))/(255+fw(q)*.4))**2+((q.y-p.y)/155)**2<=1},authoredDraw:true,draw:(p,T,k)=>{
      if(G.pvp&&HULT.gojo.pvpStage)k*=42/HULT.gojo.pvpStage.fireAt;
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
      const stage=p.ultTok?.stage,origin=stage?.origin||p;
      gojoField('gojoVoid',p,at(origin,78),origin.y,255,155,36,tier(T,63,12),{ult:true,noMeter:true,stun:45,domainRoot:true,kb:1},()=>{
        sfx('gojo-domain-collapse');if(stage&&G.ultStage===stage)closeUltStage(p);
      });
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
    HULT.wukong={pvpStage:{
      fireAt:4,lockFrames:50,recoveryAt:56,
      contains:(o,q)=>Math.abs(q.x-o.x)<360&&Math.abs(q.y-o.y)<64||
        ((q.x-o.x)/(169+fw(q)*.4))**2+((q.y-o.y)/99)**2<=1
    },tick:(p,T,fire)=>{
      if(!fire)return;const {x,y,face}=p.ultTok?.stage?.origin||p,hit=new Set(),d=face||1;
      fx('wuHeavenSweep',p,x,y,360,d,19,64,39,{tick:o=>{
        if(o.t!==19)return;
        const a=attack(tier(T,40,8),'steel',{ult:true,noMeter:true});
        for(const dir of [-1,1])hkLine(p,x,y,dir,o.r,o.z,a,hit);
        sfx('wu-heaven-sweep');
      }});
      fx('wuHeavenCrater',p,x,y,169,99,44,0,68,{tick:o=>{
        if(o.t!==44)return;
        hkArea(p,x,y,o.r,attack(tier(T,34,8),'flow',{ult:true,noMeter:true,kb:9,knockdown:true}),undefined,o.a);
        closeUltStage(p);
        sfx('wu-heaven-slam');
      }});sfx('wu-heaven-ready');
    }};
    // Preserve the published zeusStorm kind and its geometry. Only its z field
    // distinguishes the art: 1 bolt, 2–4 roll, 5 cloud, 10–21 circuit, 30–32 Olympus.
    const zeusKeys=['pose-bolt','pose-roll','pose-drop','pose-gather','pose-conduct','pose-olympus','fork','crest','cloud','braid','canopy','sheet'];
    for(const k of zeusKeys){
      const im=new Image();im.src='fx/zeus-'+k+'.webp';FXI['zeus-'+k]=im;
    }
    delete DEBUT_FIELD_PAINT.zeusStorm;
    const zpaint=(k,x,y,w,h,a=1,rot=0,d=1)=>drawWidePaint('zeus-'+k,x,y,w,h,a,rot,d);
    const zfoot={bolt:.51,roll:.51,drop:.53,gather:.50,conduct:.50,olympus:.51};
    function zground(k,x,y,w,h,a,tilt=0,d=1){
      const im=FXI['zeus-'+k];if(!im?.naturalHeight)return;
      zpaint(k,x,y-Math.min(h,w*im.naturalHeight/im.naturalWidth)*.5,w,h,a,tilt,d);
    }
    function zeusPose(k,h=SPR_H,a=1,rot=0){
      const key='zeus-pose-'+k;if(!fxOk(key))return false;
      const im=FXI[key],w=h*im.naturalWidth/im.naturalHeight;
      ctx.save();ctx.rotate(rot);ctx.globalAlpha*=a;ctx.drawImage(im,-w*zfoot[k],-h,w,h);ctx.restore();
      return true;
    }
    function zdrawPose(p,k,h,rot=0){
      ctx.save();ctx.translate(p.x,p.y-p.z);ctx.scale(p.face||1,1);zeusPose(k,h,1,rot);ctx.restore();
    }
    // Use the same painted lightning family for the branches and the main strike.
    // Ground guides are the only vector strokes: they report the real hit footprint.
    function zarc(x,y,tx,ty,alpha,k='fork',scale=1){
      const dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy);
      if(len<3||alpha<=0)return;
      zpaint(k,(x+tx)*.5,(y+ty)*.5,len*scale,len*1.36,alpha,Math.atan2(dy,dx)-Math.PI*.5,dx<0?-1:1);
    }
    function zcharge(x,y,w,a,hot=false){
      zpaint(hot?'sheet':'fork',x,y,w,w*1.7,a,.38);
    }
    function zbranch(x,y,r,depth,phase,a,hot=false){
      if(a<=0)return;
      const swell=clamp((phase+1)/11,0,1);
      // Low, widening electrical wash: the painted crest already includes the
      // fine roots and glow. Don't paint an opaque overlay over the target.
      zpaint('crest',x,y+2,Math.min(260,r*(.79+.92*swell)),10+depth*.29,a*.89,-.015);
      if(hot)zpaint('sheet',x,y-10,Math.min(130,r*1.05),29+depth*.37,a*.28,.025);
    }
    const zeusChargeShown=p=>NET.role==='guest'?(G.hk.find(o=>o.by===p&&o.kind==='zeusStorm'&&o.z===41)?.r||0):(p.zeusCharge||0);
    function zeusFieldArt(o){
      const {x,y,r,t}=o,z=o.z,p=o.by,warm=o.b||1,age=t-warm,u=clamp(t/warm,0,1),g=clamp((o.life-t)/11,0,1);
      const range=r+(G.pvp?PT.w*.4:0), d=(o.px!==undefined&&o.py!==undefined&&z<5)?Math.sign(x-o.px)||1:(p?.face||1);
      if(z===40||z===41){
        if(!p||p.hp<=0)return;
        const face=p.face||1,wx=p.x-face*28,wy=p.y-p.z-65;
        if(z===41){
          for(let i=0;i<3;i++)zcharge(wx-face*i*9,wy-4+i*.8,i<r?9:6,i<r?.91:.22,i<r&&r===3);
        }else{
          const k=t/o.life,xx=lerp(x,wx,k),yy=lerp(y-20,wy,k)-19*Math.sin(k*Math.PI);
          zarc(xx-14*face,yy-9,xx,yy,g*.75); zcharge(xx,yy,9+4*k,g,r===3);
        }
        return;
      }
      if(z===1){
        if(age<=1)vfxRangeOval(x,y,range,o.a,'#83ddff',.57);
        if(age<0){
          const h=15+118*u*u;
          zarc(x+11,y-h,x-3,y-9,.24+.63*u);
          zcharge(x,y-9,10+8*u,.68+.18*u);
        }else{
          const f=g*clamp(1-age*.064,0,1);
          zground('fork',x,y-3,85,180,f,-.035);zbranch(x,y-5,range,o.a,age,g);
        }
        return;
      }
      if(z>=2&&z<=4){
        const ix=z-2,pow=1+ix*.12,near=clamp(1-(-age-6)/15,0,1);
        if(age<=1)vfxRangeOval(x,y,range,o.a,'#8fdeef',.36+.20*near);
        const tx=o.px??x,ty=o.py??y,f=age<0?.14+.44*near:g*.69;
        if(age<0)zarc(tx,ty-5,x,y-4,f*.51);
        const ride=age<0?clamp((age+18)/18,0,1):1,w=age<0?37+50*ride:Math.min(range*1.78,113+age*6);
        const sx=lerp(tx,x,ride),sy=lerp(ty,y,ride)-12;
        zpaint('crest',sx,sy,w,pow*(38+Math.max(age,0)*1.2),f*(age<0?.81:1.31),0,d);
        if(age>=0)zbranch(x,y-3,range*.75,o.a*.62,age,g*.69);
        return;
      }
      if(z===5){
        if(age<=1)vfxRangeOval(x,y,range,o.a,'#99cadd',.51);
        const h=49+Math.sin(t*.132)*4,oY=y-h;
        zpaint('cloud',x,oY,146+u*15,83,g*(age<0?.92:Math.max(0,1-age*.035)),.018*Math.sin(t*.125),o.px||1);

        if(age>=0){
          const f=g*clamp(1-age*.068,0,1);
          for(const side of [-1,1])zarc(x+side*32,oY+7,x+side*7,y-2,f);
          zbranch(x,y-3,range*.9,o.a*.73,age,g);
        }
        return;
      }
      if(z>=10&&z<=21){
        const k=Math.floor((z-10)/3),ix=(z-10)%3,tint=k>0?'#fff0b3':'#ccf7ff';
        if(age<=1)vfxRangeOval(x,y,range,o.a,tint,.46+.13*u);
        const high=y-128-ix*8,near=clamp(1-(-age-4)/20,0,1),a=age<0?.23+.54*near:g;
        if(age<1){
          const from=o.px??x,fy=o.py??y;
          zarc(from,fy-105,x,high,.23+.44*near,k>0?"braid":"fork");
          zcharge(x,high,15+8*u,a,k>0);
          for(let i=0;i<k;i++)zcharge(x+Math.cos(i*2.09+t*.045)*21,high+Math.sin(i*2.09+t*.045)*12,8,a,true);
        }
        if(age>=0){
          const f=g*clamp(1-age*.044,0,1);
          zground('braid',x,y-3,110+8*k,173+k*5,f,(ix-1)*.035,d);
          for(let i=0;i<k;i++)zarc(x+(i-1)*16,high-6,x+(i-1)*29,y-4,f*.6,"sheet");
          zbranch(x,y-4,range*.92,o.a*.76,age,g,k>0);
        }
        return;
      }
      if(z>=30&&z<=32){
        const ix=z-30,ny=y-145+(age<0?28*(1-u):Math.max(0,age)*.43);
        if(age<=2)vfxRangeOval(x,y,range,o.a,'#ffe1aa',.53);
        zpaint('canopy',x,ny,range*2.22,125,g*(.45+.36*u),ix%2?-.035:.025,o.px||1);
        if(age<0){
          const u0=clamp((age+13)/13,0,1);
          zarc(x-37,ny+16,x+24,ny+34,.37+.49*u0,'sheet');
        }else{
          const f=g*clamp(1-age*.041,0,1);
          zground('sheet',x,y-2,Math.min(225,range*1.38),236,f,(ix-1)*.045,o.px||1);
          for(const side of [-1,1])zarc(x+side*37,ny+22,x+side*(49+ix*9),y-7,f*.58,'sheet');
          zbranch(x,y-3,range,o.a*.86,age,g,true);
        }
      }
    }
    HKD.zeusStorm.draw=zeusFieldArt;
    const zeusCasts={debutZeusBolt:'bolt',debutZeusRoll:'roll',debutZeusCloud:'drop',debutZeusCircuit:'gather'};
    HERO_ACT_POSE.zeus=p=>{
      const cue=typeof pvpCinematicView==='function'?pvpCinematicView():null;
      const f=cue?.slot==='beam'&&cue.player===p.idx&&cue.uid===p.uid;
      const k=f?(cue.reducedMotion||cue.progress>=.57?'conduct':'gather'):
        p.state==='ult'?'olympus':p.state==='cast'?(p.cast==='debutZeusCircuit'&&p.t>=10?'conduct':zeusCasts[p.cast]):null;
      if(!k)return false;
      const h=SPR_H*(k==='roll'?.84:k==='drop'?.94:1);
      return zeusPose(k,h,1,k==='drop'?-.069:k==='conduct'?.045:0);
    };
    if(typeof CINE_ART!=='undefined'){
      CINE_PROFILE.zeus={beam:1.02,ult:1.78};
      // Local F already has a dedicated world pose. Paint only the authored
      // arcs and charge near its hand; the engine clips it to the local region.
      if(typeof CINE_F_LOCAL!=='undefined')CINE_F_LOCAL.zeus=(p,c)=>{
        const u=c.reducedMotion?.69:c.progress,x=p.x,y=p.y-p.z,d=p.face||1,k=zeusChargeShown(p);
        let ax=x+d*18,ay=y-73;
        for(let i=0;i<3;i++){
          const a=clamp(u*1.48-i*.18,.08,1),tx=clamp(x+d*(62+55*i),32,W-32);
          const nx=lerp(x+d*18,tx,a),ny=lerp(y-76,y-133-8*i+5*(i%2),a);
          zarc(ax,ay,nx,ny,.52+.41*a,i<k?'braid':'fork');
          zcharge(nx,ny,15+i*3,a,i<k);
          ax=nx;ay=ny;
        }
      };
      const cutIn=(p,c,g)=>{
        if(c.slot==='beam')return;
        const u=c.reducedMotion?.69:c.progress,x=p.x,y=p.y-p.z,d=p.face||1;
        g.save();
        const ax=clamp(x+d*(115+58*u),159,W-159),sk=y-205;
        const layer=g.createLinearGradient(0,0,0,H);
        layer.addColorStop(0,'rgba(13,11,37,.91)');layer.addColorStop(.62,'rgba(23,29,47,.40)');layer.addColorStop(1,'rgba(13,20,36,.66)');
        g.fillStyle=layer;g.fillRect(0,0,W,H);
        for(let j=2;j>=0;j--){
          const sx=ax+d*(j-1)*(137+u*29),sy=sk+17*j;
          zpaint('canopy',sx,sy,352+u*160,128+j*13,.52+j*.17,-.04+j*.035,d);
          zarc(sx-33,sy+17,sx+24,sy+28,.42+u*.34,'sheet');
        }
        zdrawPose(p,'olympus',125,-.032);
        zcharge(x+d*18,y-119,14+u*12,.85,true);
        g.restore();return true;
      };
      cutIn.sound=c=>{if(AC?.state==='running')sfxX(c.slot==='ult'?'ze-cine-gale':'ze-cine-charge',1);};
      CINE_ART.zeus=cutIn;
    }
    Object.assign(HERO_SFX,{
      'ze-basic-light':()=>{tone('triangle',625,335,.12,.17);noise(.07,.13,3100,1.2,'bandpass');},
      'ze-basic-heavy':()=>{tone('sine',143,55,.20,.26);noise(.18,.24,870,1.2,'bandpass',.01);},
      sk_debutZeusBolt:()=>tone('triangle',899,1384,.136,.167,0,.15),
      'ze-needle':()=>{noise(.14,.33,5342,1.2,'bandpass',0,.08,1300);tone('sine',189,86,.22,.27,.045,.19);},
      sk_debutZeusRoll:()=>noise(.15,.20,1370,1.4,'bandpass',0,.06,2210),
      'ze-roller':k=>{tone('triangle',154+k*47,56+k*21,.17,.27);noise(.17,.28,760+k*552,1.12,'bandpass',0,.11,344);},
      sk_debutZeusCloud:()=>noise(.25,.21,645,2.2,'bandpass',0,.14,265),
      'ze-cloud-pop':()=>{noise(.30,.36,413,1.27,'bandpass',0,.16,1155);tone('sine',171,54,.23,.39);},
      sk_debutZeusCircuit:()=>{tone('sine',106,242,.28,.29,0,.21,.08);tone('triangle',244,481,.21,.14,.065,.14);},
      'ze-branch':k=>{noise(.25,.31,2682+k*315,1.15,'bandpass',0,.19,493);tone('sine',156+k*9,39,.32,.43);},
      'ze-amp':k=>arp([520+80*k,810+130*k],.04,.15,.16,'sine',0,.16),
      'ze-olympus-ready':()=>pad([71,107,141],.61,.31,'sine',0,.35),
      'ze-front':i=>{tone('sine',105-i*16,27,.55,.53,0,.27);noise(.56,.43,548-i*64,.77,'lowpass',.018,.29,256);},
      'ze-cine-charge':()=>{arp([129,193,258,387],.082,.31,.19,'triangle',0,.25);noise(.46,.30,1980,1.07,'bandpass',.29,.19,4240);},
      'ze-cine-gale':()=>{pad([56,84,111],1.28,.42,'sine',0,.45);noise(1.13,.22,536,.87,'lowpass',.29,.34,286);},
    });
    const zeusUd=tr('Call three large, staggered lightning bolts along the field. Each strike has a ground warning.','沿前方依次落下三道大闪电，每道闪电都提前标出落点。');
    const zeusTrait=tr('Landing Q or E builds one charge, up to three. F spends the stored charges to power its storm.','Q 或 E 命中可积蓄一层雷电，最多三层；F 消耗层数强化雷暴。');
    const zeusMark=(p,x,y,r,ry,warm,dmg,z,mod,sound,volume=1,meta={})=>fx('zeusStorm',p,x,y,r,ry,warm,z,warm+20,{...meta,tick:o=>{
      if(o.t!==warm)return;
      if(z===5){
        const targets=new Map(),a=attack(dmg,'energy',mod);
        hkArea(p,x,y,r,a,e=>{
          const dir=e.x>=x?1:-1;
          targets.set(e,{hp:e.hp,eligible:e.state!=='hurt'||e.t!==0||e.stun!==36,
            blocked:e.isP&&e.guard>0&&dir===-e.face});
          return true;
        },ry);
        for(const [e,before] of targets){
          if(!live(e)||e.hp>=before.hp||!before.eligible||before.blocked||e.state!=='hurt'||e.t!==0)continue;
          if(e.isP&&e.stun===36&&e.z<=2&&!e.brk){
            const until=G.frame+90;
            e.pvpSkillStunUntil=Math.max(e.pvpSkillStunUntil||0,until);
            e.hardStun=Math.max(e.hardStun||0,until);
          }else if(!e.isP&&!hugeE(e)&&e.stun===36){
            // The engine dedicated hold deadline survives an ordinary follow-up hit.
            e.stun=90; e.skStunUntil=Math.max(e.skStunUntil||0,G.frame+90);
          }
        }
      }else hkArea(p,x,y,r,attack(dmg,'energy',mod),undefined,ry);
      sfx(sound,volume);
    }});
    function zeusPips(p){
      if(!p.zeusCharge){
        if(p.zeusPips)p.zeusPips.dead=true;p.zeusPips=null;return;
      }
      if(!p.zeusPips||p.zeusPips.dead||!G.hk?.includes(p.zeusPips)){
        p.zeusPips=fx('zeusStorm',p,p.x,p.y,p.zeusCharge,0,0,41,1e7,{tick:o=>{
          if(p.zeusPips!==o||!p.zeusCharge||p.cls!=='zeus'||p.hp<=0||!G.players.includes(p)){o.dead=true;return;}
          o.x=p.x;o.y=p.y;o.r=p.zeusCharge;
        }});
      }else p.zeusPips.r=p.zeusCharge;
    }
    hkHero('zeus',{ult:'Wrath of Olympus',ud:zeusUd,sig:{
      name:'Static Charge',desc:zeusTrait,authoredCast:(p,ult)=>ult||!!zeusCasts[p.cast],
      basicSound:a=>['H','HC','AS'].includes(a.id)?'ze-basic-heavy':'ze-basic-light',
      basicPaint:p=>{
        const a=p.atk;if(!a||p.state!=='atk'||p.t<a.a0||p.t>a.a1+3)return;
        const heavy=['H','HC','AS'].includes(a.id),u=clamp((p.t-a.a0)/(a.a1-a.a0+3),0,1),d=p.face||1;
        const x=p.x+d*((heavy?58:42)+u*12),y=p.y-p.z-(heavy?45:65);
        zpaint(heavy?'crest':'fork',x,y,heavy?52:28,heavy?23:24,(1-u)*(heavy?.85:.63),d*(heavy?.11:.55),d);
      },
      ownsCinematicBody:(p,c)=>fxOk('zeus-pose-olympus')&&c?.slot==='ult'&&c.uid===p.uid,
      reset:p=>{p.zeusCharge=0;p.zeusPips=null;},
      tick:p=>{if(p.zeusCharge&&p.hp>0&&(!p.zeusPips||p.zeusPips.dead||!G.hk?.includes(p.zeusPips)))zeusPips(p);},
      hit:(p,e,a,d,blocked)=>{
        if(!a.charge||!(d>0)||blocked||a.charge.spent)return;
        a.charge.spent=true;
        const was=p.zeusCharge||0;
        p.zeusCharge=Math.min(3,was+1);
        if(p.zeusCharge>was){zeusPips(p);fx('zeusStorm',p,e.x,e.y,p.zeusCharge,0,0,40,16);sfx('ze-amp',p.zeusCharge);}
      }
    },sk:sk('zeus')});
    HK.debutZeusBolt={at:8,dur:24,fn:(p,l)=>
      zeusMark(p,at(p,135),p.y,99,56,19,tier(l,18,4),1,{charge:{}},'ze-needle')};
    HK.debutZeusRoll={at:9,dur:26,fn:(p,l)=>{
      const charge={};let px=p.x,py=p.y;
      for(let i=0;i<3;i++){
        const x=at(p,75+91*i),y=clamp(p.y+[0,43,-43][i],GT,GB);
        zeusMark(p,x,y,71,45,13+11*i,tier(l,12,2),2+i,{charge},'ze-roller',i+1,{px,py});px=x;py=y;
      }
    }};
    HK.debutZeusCloud={at:5,dur:22,move:true,fn:(p,l)=>{
      const x=p.x,y=p.y,d=p.face;hkDash(p,at(p,-88),y);
      zeusMark(p,x,y,103,67,31,tier(l,13,3),5,{stun:36},'ze-cloud-pop',1,{px:d,py:y});
    }};
    HK.debutZeusCircuit={at:10,dur:29,fn:(p,l)=>{
      const k=p.zeusCharge||0, y=p.y;let px=p.x;
      p.zeusCharge=0;zeusPips(p);
      for(let i=0;i<3;i++){
        const x=at(p,80+94*i);
        zeusMark(p,x,y,105,73,18+16*i,tier(l,16,4)+k*3,10+i+3*k,undefined,'ze-branch',k+1,{px,py:y});px=x;
      }
    }};
    const zeusUltCovers=(p,q,i)=>((q.x-at(p,40+142*i))/(170+fw(q)*.4))**2+((q.y-p.y)/112)**2<=1;
    HULT.zeus={pvpStage:{fireAt:9,recoveryAt:94,lockFrames:82,
      contains:(p,q)=>[0,1,2].some(i=>zeusUltCovers(p,q,i))},authoredDraw:true,draw:(p,T,t)=>{
      if(G.pvp&&HULT.zeus.pvpStage)t*=42/HULT.zeus.pvpStage.fireAt;
      if(t>=42)return;
      const u=clamp(t/42,0,1),x=at(p,78),y=p.y-p.z-169,d=p.face;
      zpaint('canopy',x,y,178+u*154,87+u*27,.33+.48*u,.025,d);
      if(u>.5)zarc(x+d*38,y+12,x+d*65,y+24,.71*u,'sheet');
    },tick:(p,T,fire)=>{
      if(p.t===1)sfx('ze-olympus-ready');
      if(!fire)return;
      const stage=p.ultTok?.stage,origin=stage?.origin||p;
      for(let i=0;i<3;i++){
        const warm=24+i*22;
        const bolt=zeusMark(p,at(origin,40+142*i),origin.y,170,112,warm,tier(T,34,8),30+i,{ult:true,noMeter:true,kb:5},'ze-front',i,{px:origin.face,py:origin.y});
        if(!stage)continue;
        const strike=bolt.tick;
        bolt.tick=o=>{
          if(o.t!==warm||G.ultStage!==stage)return;
          strike(o);
          for(const [uid,anchor] of stage.anchors){
            const q=G.players.find(e=>e.uid===uid);
            if(!q||![0,1,2].some(j=>j>i&&zeusUltCovers(origin,{...q,...anchor},j)))stage.anchors.delete(uid);
          }
          if(i===2)closeUltStage(p);
        };
      }
    }};

    // The three original Odin wire addresses stay in their published positions.
    // Bird uses z 40–47 for explicitly observed marks, wards and contacts; glyph z
    // is gate 1 or one of the true root phases 11–13.
    const odinKeys=['pose-release-birds','pose-plant','pose-ward','pose-cock','pose-throw','pose-tree','huginn-1','huginn-2','huginn-3','muninn-1','muninn-2','muninn-3','gate','shield','spear','roots'];
    for(const k of odinKeys){
      const im=new Image();im.src='fx/odin-'+k+'.webp';FXI['odin-'+k]=im;
    }
    for(const id of ['odinBird','odinGlyph','odinSpear'])delete DEBUT_FIELD_PAINT[id];
    const opaint=(k,x,y,w,h,a=1,twist=0,d=1)=>drawWidePaint('odin-'+k,x,y,w,h,a,twist,d);
    const oFeet={'release-birds':.51,plant:.52,ward:.51,cock:.52,throw:.48,tree:.52};
    const oAlpha=(o,n=12)=>clamp((o.life-o.t)/n,0,1);
    function oPose(k,h=SPR_H,a=1,lean=0){
      const key='odin-pose-'+k;if(!fxOk(key))return false;
      const im=FXI[key],w=h*im.naturalWidth/im.naturalHeight;
      ctx.save();ctx.rotate(lean);ctx.globalAlpha*=a;ctx.drawImage(im,-w*oFeet[k],-h,w,h);ctx.restore();
      return true;
    }
    function oPoseAt(p,k,h,lean=0){
      ctx.save();ctx.translate(p.x,p.y-p.z);ctx.scale(p.face||1,1);oPose(k,h,1,lean);ctx.restore();
    }
    function oNeedle(pts,col,a,w){
      if(a<=0||!pts.length)return;
      ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineJoin='round';ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(...pts[0]);for(const p of pts.slice(1))ctx.lineTo(...p);
      ctx.stroke();ctx.restore();
    }
    function oFeather(x,y,l,d,a,hue){
      ctx.save();ctx.translate(x,y);ctx.scale(d,1);ctx.rotate(-.31);ctx.globalAlpha*=a;
      ctx.fillStyle=hue;ctx.beginPath();ctx.moveTo(-l*.40,l*.30);ctx.quadraticCurveTo(-l*.27,-l*.37,l*.48,-l*.39);ctx.quadraticCurveTo(l*.29,l*.24,-l*.40,l*.30);ctx.fill();
      oNeedle([[-l*.48,l*.32],[l*.36,-l*.29]],'#ccebe1',.57,1);
      ctx.restore();
    }
    const oEvent=(p,z,e,life,extra={})=>fx('odinBird',p,e.x,e.y,0,p.face||1,0,z,life,{tg:e,...extra});
    function ravenArt(o){
      const p=o.by,e=o.tg,z=o.z,t=o.t,f=oAlpha(o),d=o.a||1;
      if(z<40){
        const silver=o.b===1,cycle=(Math.floor(t/(silver?3:2))+(silver?2:0))%4;
        const image=(silver?'muninn-':'huginn-')+[1,2,3,2][cycle],y=o.y-(silver?34:45)+Math.sin(t*.45)*2;
        opaint(image,o.x,y,silver?62:63,56,f,.032*Math.sin(t*.31),d);
        oNeedle([[o.x-d*64,o.y-7],[o.x-d*33,o.y-4],[o.x-d*4,o.y-4]],silver?'#c0c7db':'#376478',f*.42,1.52);
        for(let i=0;i<2;i++)oFeather(o.x-d*(21+i*13),y+16+i*4,6,d,f*.58,silver?'#8b9bb4':'#264558');
        return;
      }
      if(z===40){
        if(!e||!live(e))return;
        const x=e.x-d*26,y=e.y-(e.z||0)-65;
        oFeather(x,y,10,d,.87,'#254653');
        oNeedle([[x-6,y+1],[x,y-3],[x+6,y+1],[x,y+4],[x-6,y+1]],'#9be2cf',.76,1.25);
        return;
      }
      if(z===41){
        if(!p||p.hp<=0)return;
        const q=t/o.life,x=lerp(o.x,p.x+d*17,q),y=lerp(o.y-53,p.y-p.z-62,q)-18*Math.sin(Math.PI*q);
        oFeather(x,y,12,d,f*.89,'#5cab99');
        return;
      }
      if(z===42){
        if(!e||e.hp<=0)return;
        const side=e.face||1,y=e.y-(e.z||0)-41,ratio=clamp(o.r/(o.b||1),0,1),p0=clamp(t/7,0,1);
        const px=lerp(o.px??o.x,e.x+side*20,p0),py=lerp((o.py??o.y)-43,y,p0);
        if(o.a===1){
          const q=1-f;
          for(let i=0;i<5;i++){
            const xx=e.x+(i-2)*(7+q*10),yy=y-21+i*10+q*14;
            oNeedle([[xx-3,yy-3],[xx+2,yy+2],[xx+6,yy-1]],i%2?'#ffd390':'#a3e0c7',f*.84,2.4);
          }
        }else{
          opaint('shield',px,py,71,65,f*(.51+.34*ratio),-.94*side,side);
          if(ratio>.58)oNeedle([[px+side*18,py-16],[px+side*27,py+1],[px+side*23,py+16]],'#b1ead7',.76,2.4);
          if(t<8&&p&&e!==p)oNeedle([[o.px??o.x,(o.py??o.y)-45],[px-side*8,py-11],[px,py]],'#b6ead4',.74*(1-p0*.5),1.7);
        }
        return;
      }
      const y=o.y-(z===43||z===44?46:7);
      if(z===43||z===44){
        const colored=z===44?'#bff3d5':'#ecc490';
        for(let i=0;i<5;i++){
          const a=i*1.26,dist=8+t*1.8,dx=Math.cos(a)*dist,dy=Math.sin(a)*dist;
          oNeedle([[o.x+dx*.46,y+dy*.43],[o.x+dx*.7,y+dy*.61-4],[o.x+dx,y+dy]],colored,f*.83,1.9);
        }
        if(z===44)oFeather(o.x-d*6,y-6-t*.55,13,d,f,'#89c1a4');
      }else{
        const color=z===46?'#f9ca8e':'#bce3b9',hasBind=z!==46;
        const x=e?.x??o.x, yy=(e?.y??o.y)-(e?.z||0)-6;
        if(hasBind){
          for(const side of [-1,1])oNeedle([[x+side*(17+t*.45),yy+5],[x+side*6,yy+4],[x+side*1,yy-10],[x+side*8,yy-10]],color,f*.84,2.25);
        }else oNeedle([[x-17,yy+4],[x-7,yy-9],[x+8,yy-1],[x+16,yy-12]],color,f*.76,2.1);
      }
    }
    function runeFloor(o){
      const x=o.x,y=o.y,r=o.r,b=o.b||1,t=o.t-b,u=clamp(o.t/b,0,1),f=oAlpha(o,15), gate=o.z===1;
      const hw=gate?r:r+(G.pvp?PT.w*.4:0),col=gate?'#98d7bf':'#cdd9a2';
      if(gate||t<=2)vfxRangeOval(x,y,hw,o.a,col,gate?(t<0?.39:.61):.54);
      if(gate){
        const tall=(t>=0?1:clamp(.2+u*.8,0,1))*86;
        opaint('gate',x,y-13-tall*.45,hw*1.68,tall,f*(t<0?.56:.83),0,o.by?.face||1);
        if(t>=0){
          for(const side of [-1,1]){
            const px=x+side*hw*.49,by=y-22;
            const v=(t*1.9+(side<0?12:0))%39,yy=by-v;
            oNeedle([[px-5,yy+2],[px+1,yy-6],[px+5,yy+3],[px+1,yy]],'#aeead2',f*.77,1.75);
          }
        }
        return;
      }
      const rise=t>=0?1:clamp((o.t/b)*.82,.18,.87),tall=(t<0?23+68*rise:118+Math.min(t,9)*.8);
      ctx.save();ctx.beginPath();ctx.rect(0,Math.max(0,y-tall-10),W,tall+22);ctx.clip();
      opaint('roots',x,y-8-tall*.40,hw*(t<0?1.44:1.94),tall,f*(t<0?.42+.32*rise:1),.03*(o.z-12),o.px||1);
      ctx.restore();
      if(t>=0)for(let i=0;i<6;i++){
        const a=i*1.047+o.z*.13,ex=Math.cos(a)*hw,ey=Math.sin(a)*o.a;
        const k=clamp(.39+t*.09,.46,1);
        oNeedle([[x+ex*.07,y+ey*.11],[x+ex*.42*k,y+ey*.32*k-7],[x+ex*.71*k,y+ey*.66*k],[x+ex*.95*k,y+ey*.91*k]],i%2?'#ca9f73':'#829b71',f*.65,2+i%3);
      }
    }
    function spearDraw(o){
      const d=o.a||1,x=o.x,y=o.y,r=o.r,b=o.b||1,age=o.t-b,q=clamp(o.t/b,0,1),f=oAlpha(o),back=G.pvp?PT.w*.5:0;
      if(age<=1)vfxRangeRect(Math.min(x-d*back,x+d*r),Math.max(x-d*back,x+d*r),y-o.z,y+o.z,'#a2dcc8',.53);
      if(age<0){
        oNeedle([[x+d*(16+q*7),y-64],[x+d*(34+q*11),y-53]],'#b8ede1',.49+.38*q,2.9);
        // The aim remains separate from the gear held in the artist-drawn windup pose.
        return;
      }
      const length=Math.min(204,r*.51),u=clamp(age/9,0,1);
      const point=x+d*lerp(length*.73,r,u),height=y-45,alpha=f*clamp(1-(age-7)*.09,0,1);
      oNeedle([[x-d*back,height+4],[x+d*r*.33,height-1],[x+d*r*.72,height+2],[x+d*r,height]],'#d1f0da',f*.61,5.7);
      oNeedle([[x,height+13],[x+d*r*.38,height+10],[x+d*r,height+9]],'#9d8057',f*.5,2.8);
      opaint('spear',point-d*length*.45,height,length,46,alpha,.014,d);
      if(age>=2&&age<=12)opaint('spear',point-d*length*.67,height+4,length*.82,40,alpha*.21,0,d);
    }
    HKD.odinBird.draw=ravenArt;HKD.odinGlyph.draw=runeFloor;HKD.odinSpear.draw=spearDraw;
    const odinCasts={debutOdinRaven:'release-birds',debutOdinGate:'plant',debutOdinWard:'ward',debutOdinSpear:'cock'};
    HERO_ACT_POSE.odin=p=>{
      const k=p.state==='ult'?'tree':p.cast==='debutOdinSpear'&&p.t>=24?'throw':odinCasts[p.cast];
      if(!k)return false;
      return oPose(k,SPR_H*(k==='plant'?.88:k==='cock'?.96:1),1,k==='throw'?.064:k==='ward'?-.043:0);
    };
    if(typeof CINE_ART!=='undefined'){
      CINE_PROFILE.odin={beam:1,ult:1.84};
      const beamArt=(p,c,g)=>{
        // The core animates the original actor in place. Trace the one held spear
        // without painting another actor or projectile during the freeze.
        const u=c.reducedMotion ? .74 : c.progress,d=p.face||1,x=p.x,y=p.y-p.z;
        g.save();
        for(let i=0;i<6;i++){
          const q=clamp(u*1.21-i*.105,0,1),tail=x+d*(-21+q*45+i*6),tip=x+d*(28+q*64+i*8);
          const yy=y-51-i*6-q*13;
          oNeedle([[tail,yy+11],[lerp(tail,tip,.60),yy+4],[tip,yy]],i%2?'#a8d7c2':'#e8cc9b',.27+.54*q,1.45+.42*(i%3));
        }
        for(let i=0;i<3;i++){
          const q=clamp((u-.12)*1.27,0,1),px=x+d*(23+i*10+q*(34+i*7)),py=y-66-i*11-q*(8+i*4);
          oNeedle([[px-8*d,py+3],[px,py-3],[px+8*d,py-6]],i%2?'#f7deb0':'#c7ebd8',.70*q,1.9);
        }
        g.restore();return true;
      };
      const cutIn=(p,c,g)=>{
        if(c.slot==='beam')return beamArt(p,c,g);
        const u=c.reducedMotion ? .75 : c.progress,d=p.face||1,x=p.x,y=p.y-p.z;
        g.save();
          // Woodcut seam: the great tree takes root as the spear is grounded.
          const base=clamp(x+d*123,165,W-158),fade=.37+.30*u;
          g.fillStyle='rgba(23,24,18,.62)';g.fillRect(0,0,W,H);
          for(let i=2;i>=0;i--){
            const sx=clamp(base+d*(i-1)*(119+u*29),58,W-68),yy=y-31-i*14,reach=237+131*u+i*7;
            opaint('roots',sx,yy-42,reach,165+41*u,fade-i*.079,.06*(i-1),d);
            const tx=x+d*15;
            oNeedle([[tx,y-12],[lerp(tx,sx,.23),y-36-i*11],[lerp(tx,sx,.56),y-24-i*15],[sx,yy-8]],i%2?'#b1c99e':'#b6805e',.47+u*.32,4.4-i*.7);
            for(let j=0;j<4;j++)oFeather(sx+d*(j*21-38),yy-24-j*13,8+i,d,.32+u*.35,'#243d36');
          }
          oPoseAt(p,'tree',126,-.018);
        g.restore();return true;
      };
      cutIn.sound=c=>{if(AC?.state==='running')sfxX(c.slot==='ult'?'od-cine-root':'od-cine-spear',1);};
      CINE_ART.odin=cutIn;
      if(typeof CINE_F_LOCAL!=='undefined')CINE_F_LOCAL.odin=beamArt;
    }
    Object.assign(HERO_SFX,{
      sk_debutOdinRaven:()=>{noise(.12,.20,1105,1.28,'bandpass',0,.11,2180);tone('triangle',244,441,.15,.13);},
      'od-wing-low':()=>{noise(.23,.28,1325,.8,'bandpass',0,.16,2950);tone('triangle',347,177,.22,.13,.04,.24);},
      'od-wing-high':()=>{noise(.19,.20,1712,1.25,'bandpass',.075,.14,2710);tone('triangle',466,242,.16,.12,.082,.18);},
      'od-feather':()=>arp([489,326],.043,.11,.14,'sine',0,.18),
      sk_debutOdinGate:()=>tone('triangle',171,59,.25,.29,0,.17),
      'od-gate-open':()=>{noise(.21,.29,485,1.46,'bandpass',0,.18,154);tone('triangle',211,339,.21,.16,.045,.17);},
      'od-gate-bind':()=>tone('sine',774,471,.14,.19,0,.14),
      sk_debutOdinWard:()=>tone('triangle',324,688,.21,.24,0,.12),
      'od-ward-fold':()=>arp([287,431,575],.062,.19,.16,'triangle',0,.28),
      'od-ward-break':()=>{noise(.19,.32,2220,1.24,'bandpass',0,.16,713);tone('triangle',519,222,.19,.17);},
      sk_debutOdinSpear:()=>{tone('triangle',165,293,.31,.20,0,.28);noise(.23,.18,964,1.23,'bandpass',.04,.18,350);},
      'od-spear-fly':()=>{noise(.32,.35,2740,.9,'bandpass',0,.16,629);tone('sine',165,57,.2,.3);},
      'od-spear-knock':k=>tone('triangle',k>1?405:241,k>1?196:115,.14,.24,0,.13),
      'od-tree-ready':()=>pad([67,100,150],.75,.27,'triangle',0,.32),
      'od-tree-shift':k=>{noise(.5,.38,577-k*88,1.4,'bandpass',0,.24,172);tone('sine',116-k*16,31,.31,.44,.05,.23);},
      'od-cine-spear':()=>{tone('triangle',113,337,.57,.33,0,.25,.09);noise(.36,.25,2982,1.24,'bandpass',.33,.18,1198);},
      'od-cine-root':()=>{pad([54,81,126],1.48,.44,'triangle',0,.48);noise(.83,.28,312,1.45,'bandpass',.24,.26,103);},
    });
    const OD_ROOT_FRAMES=90;
    const odinUd=tr('Yggdrasil roots rise in three marked areas. Each burst roots eligible grounded foes for 1.5 s (bosses resist).','世界树根先后在三个标示区域升起；每次突起都能使符合条件的落地敌人定身 1.5 秒，Boss 有抗性。');
    const odinTrait=tr('A basic hit against a foe marked by your ravens restores 3 energy, once every 3 s.','普攻命中被你的渡鸦标记的敌人时回复 3 能量，3 秒最多触发一次。');
    function oMark(p,e){
      if(e.odinFeatherMark)e.odinFeatherMark.dead=true;
      e.odinFeatherMark=oEvent(p,40,e,240,{tick:o=>{
        if(!live(e)||e.odinBy!==p||e.odinMark<=G.frame||e.odinFeatherMark!==o)o.dead=true;
      }});
    }
    function oWard(p,e,hp){
      // The old ward helper treats equal top-ups as valid and keeps any longer timer.
      if(!(e.barrier<=hp))return false;
      ward(e,hp,240);
      if(e.odinWardArt)e.odinWardArt.dead=true;
      let prevT=e.barrierT,prevHp=e.barrier;
      e.odinWardArt=oEvent(p,42,e,e.barrierT+1,{r:hp,a:0,b:hp,px:p.x,py:p.y,tick:o=>{
        if(o.a===1)return;
        if(e.hp<=0||!G.players.includes(e)||e.odinWardArt!==o){o.dead=true;return;}
        if(e.barrier<=0){
          e.odinWardArt=null;o.a=1;o.life=o.t+15;sfx('od-ward-break');return;
        }
        // A stronger replacement from another ward must not inherit these plates.
        if(e.barrier>prevHp||e.barrierT>prevT){e.odinWardArt=null;o.dead=true;return;}
        prevT=e.barrierT;prevHp=e.barrier;o.r=e.barrier;o.x=e.x;o.y=e.y;
      }});
      return true;
    }
    hkHero('odin',{ult:'Twilight of the Gods',ud:odinUd,sig:{
      name:'Raven Sight',desc:odinTrait,authoredCast:(p,ult)=>ult||!!odinCasts[p.cast],
      reset:p=>{p.odinSight=p.odinMark=0;p.odinBy=p.odinFeatherMark=p.odinWardArt=null;},
      hit:(p,e,a,d,blocked)=>{
        if(d>0&&!blocked&&ATK[a.id]&&e.odinBy===p&&e.odinMark>G.frame&&!(p.odinSight>G.frame)){
          p.odinSight=G.frame+180;gainMeter(p,3,true);
          oEvent(p,41,e,22);sfx('od-feather');
        }
      },
    },sk:sk('odin')});
    HK.debutOdinRaven={at:5,dur:21,fn:(p,l)=>{
      for(const [idx,dy] of [-24,24].entries())hkShot(p,'odinBird',{x:at(p,32),y:clamp(p.y+dy,GT,GB),a:p.face,b:idx,vx:p.face*10,rad:15,life:41,
        onHit:(o,e)=>{
          // Contact/mark order is deliberately unchanged, even if the following hit is avoided.
          e.odinMark=G.frame+240;e.odinBy=p;oMark(p,e);
          hkHit(p,e,attack(tier(l,10,2),'flow'),p.face);
        }});
      sfx('od-wing-low');sfx('od-wing-high');
    }};
    HK.debutOdinGate={at:8,dur:25,fn:(p,l)=>{
      const x=at(p,128),y=p.y,r=96,ry=63,seen=new Set();
      fx('odinGlyph',p,x,y,r,ry,20,1,133,{tick:o=>{
        if(o.t<20)return;
        if(o.t===20)sfx('od-gate-open');
        for(const e of foes(p))if(live(e)&&!seen.has(e)&&Math.hypot((e.x-x)/r,(e.y-y)/ry)<=1){
          seen.add(e);
          const pin=e.pinUntil||0,hp=e.hp,shield=e.barrier||0;
          hkHit(p,e,attack(tier(l,13,3),'nature',{pin:o,pinFighterFrames:OD_ROOT_FRAMES,pinEnemyFrames:OD_ROOT_FRAMES,kb:0}));
          if((e.pinUntil||0)>pin&&pinned(e)){oEvent(p,45,e,17);sfx('od-gate-bind');}
          else if(e.hp<hp||(e.barrier||0)<shield)oEvent(p,46,e,10);
        }
      }});
    }};
    HK.debutOdinWard={at:5,dur:21,fn:(p,l)=>{
      let applied=oWard(p,p,G.pvp?14:tier(l,25,6));
      for(const e of allies(p))if(e!==p&&live(e)&&Math.hypot(e.x-p.x,(e.y-p.y)*1.6)<215)
        applied=oWard(p,e,G.pvp?8:tier(l,14,4))||applied;
      if(applied)sfx('od-ward-fold');
    }};
    HK.debutOdinSpear={at:12,dur:29,fn:(p,l)=>{
      const x=p.x,y=p.y,d=p.face;
      fx('odinSpear',p,x,y,390,d,18,42,36,{tick:o=>{
        if(o.t!==18)return;
        for(const e of foes(p))if(live(e)&&(e.x-x)*d>=-fw(e)*.5&&(e.x-x)*d<390&&Math.abs(e.y-y)<42){
          const mark=e.odinBy===p&&e.odinMark>G.frame,hp=e.hp,shield=e.barrier||0;
          hkHit(p,e,attack(tier(l,34,6)+(mark?5:0),'steel',{kb:7,stun:24}),d);
          if(e.hp<hp||(e.barrier||0)<shield){oEvent(p,mark?44:43,e,16);sfx('od-spear-knock',mark?2:1);}
        }
        sfx('od-spear-fly');
      }});
    }};
    const odinUltCovers=(p,q,i)=>((q.x-at(p,26+i*145))/(128+fw(q)*.4))**2+((q.y-p.y)/82)**2<=1;
    HULT.odin={pvpStage:{fireAt:9,recoveryAt:82,lockFrames:70,
      contains:(p,q)=>[0,1,2].some(i=>odinUltCovers(p,q,i))},authoredDraw:true,draw:(p,T,t)=>{
      if(G.pvp&&HULT.odin.pvpStage)t*=42/HULT.odin.pvpStage.fireAt;
      if(t>=42)return;
      const u=clamp(t/42,0,1);
      opaint('roots',at(p,59),p.y-19,97+u*87,59+u*24,.27+u*.27,-.032,p.face||1);
    },tick:(p,T,fire)=>{
      if(p.t===1)sfx('od-tree-ready');
      if(!fire)return;
      const stage=p.ultTok?.stage,origin=stage?.origin||p;
      for(let i=0;i<3;i++){
        const x=at(origin,26+145*i),y=origin.y,warm=24+i*16;
        fx('odinGlyph',p,x,y,128,82,warm,11+i,warm+20,{px:p.face,py:y,tick:o=>{
          if(o.t!==warm||(stage&&G.ultStage!==stage))return;
          const pins=foes(p).map(e=>[e,e.pinUntil||0]);
          hkArea(p,x,y,128,attack(tier(T,38,9),'nature',{ult:true,noMeter:true,pin:{},pinFighterFrames:OD_ROOT_FRAMES,pinEnemyFrames:OD_ROOT_FRAMES,kb:2}),undefined,82);
          for(const [e,prior] of pins)if((e.pinUntil||0)>prior&&pinned(e))oEvent(p,47,e,16);
          sfx('od-tree-shift',i);
          if(stage){
            for(const [uid,anchor] of stage.anchors){
              const q=G.players.find(e=>e.uid===uid);
              if(!q||![0,1,2].some(j=>j>i&&odinUltCovers(origin,{...q,...anchor},j)))stage.anchors.delete(uid);
            }
            if(i===2)closeUltStage(p);
          }
        }});
      }
    }};
  }});
})();
