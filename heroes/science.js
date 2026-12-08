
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
    kinds.forEach((k,i)=>hkKind(k,o=>draw(o,i),i===1));
    hkKind('new-screen',o=>{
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
      p.barrier=Math.min(25,(p.barrier||0)+n);p.barrierT=Math.max(p.barrierT||0,t);
      hkFx({kind:'new-screen',by:p,x:p.x,y:p.y,r:31,a:i,life:t,tick:o=>{
        o.x=p.x;o.y=p.y;o.z=p.z;if(!live(p)||p.barrier<=0)o.dead=true;
      }});
    }
    function area(p,i,x,y,r,tick,dmg,opts={}){
      return hkFx({kind:kinds[i],by:p,x,y,r,life:tick+15,tick:o=>{
        if(!live(p))return;
        if(o.t<tick&&opts.pull)for(const q of foes(p))if(inZone(q,x,y,r)&&!pinned(q)&&q.z<18&&Math.abs(q.x-x)>12)
          q.vx=clamp(q.vx+(x-q.x)*opts.pull*(G.pvp?.65:1),-3.6,3.6);
        if(o.t!==tick)return;
        hkArea(p,x,y,r,{dmg,el:roster[i].el,kb:opts.kb??3,stun:17,ult:!!opts.ult,noMeter:!!opts.ult},
          e=>{if(opts.pin)pinE(e,o,opts.pin,opts.pin+21);return true;},r*.54);
        if(opts.support)opts.support(o);
        ring(x,y-22,19,r/17,14,palette[i],true);sfx('boom');
      }});
    }
    function aid(p,i,x,y,r,heal,energy){
      const met=new Set();
      hkFx({kind:kinds[i],by:p,x,y,r,life:240,tick:o=>{
        if(o.t<12||!live(p))return;
        for(const a of allies(p))if(live(a)&&!met.has(a)&&inZone(a,x,y,r)){
          met.add(a);healP(a,heal);gainMeter(a,energy,true);sparks(a.x,a.y-a.z-42,a.face,7,true);
        }
      }});
    }
    function flight(p,x,dir,span,dmg,drop,ult=false){
      const end=clamp(x+dir*span,35,W-35),y=p.y,seen=new Set();
      hkFx({kind:kinds[1],by:p,x,y,z:37,r:42,a:dir,life:1+Math.ceil(Math.abs(x-end)/13),tick:o=>{
        const last=o.x;o.x=clamp(o.x+dir*13,35,W-35);
        if(dmg)for(const e of foes(p))if(!seen.has(e)&&e.z<65&&Math.abs(e.y-y)<35&&Math.abs(e.x-(last+o.x)/2)<fw(e)*.5+30){
          seen.add(e);atk(p,e,dmg,'flow',{ult,noMeter:ult});
        }
      },end:()=>{if(drop&&live(p))aid(p,1,end,y,75,drop,7);}});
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
      flight(p,x0,d,dist,0,0);hkDash(p,x1,p.y);sfx('swing');
    },{move:true});
    set('wrcheck',7,18,(p,l)=>aid(p,1,ahead(p,65),p.y,l===3?100:76,10+2*l,6+2*l));
    set('wrwing',5,17,(p,l)=>{const q=nearbyTeammate(p);shield(q||p,6+3*l,1);if(q)shield(p,3+l,1);sfx('clang');});
    set('wrflight',9,25,(p,l)=>flight(p,p.x,p.face,l===3?510:420,32+l*5,12));
    HULT.wright={tick(p,T,fire){if(!fire)return;const d=p.face;
      flight(p,ahead(p,-305),d,600,34+4*T,12,true);
      hkFx({kind:'none',by:p,life:47,end:()=>{if(live(p))flight(p,clamp(p.x+d*300,35,W-35),-d,600,28+4*T,10,true);}});
    }};
    set('alproto',7,19,(p,l)=>shots(p,2,l,14));
    set('alassist',7,20,(p,l)=>aid(p,2,ahead(p,78),p.y,l===3?110:85,9+4*l,8+(l===3?3:0)));
    set('alsandbox',5,18,(p,l)=>{shield(p,6+3*l,2);
      hkFx({kind:'none',by:p,life:181,tick:o=>{if(!live(p)){o.dead=true;return;}
        if(o.t<171&&!(p.barrier>0)){gainMeter(p,10,true);o.dead=true;}}});
      if(l===3)shield(nearbyTeammate(p),5,2);sfx('clang');
    });
    set('aldemo',10,25,(p,l)=>area(p,2,ahead(p,145),p.y,l>=2?165:141,27,l===3?38:29,{support:o=>aux(o,6,7)}));
    HULT.altman={tick(p,T,fire){if(!fire)return;const x=ahead(p,110),y=p.y;
      for(let i=0;i<3;i++)area(p,2,x,y,134+i*31,31+i*59,22+T*4,{ult:true,support:o=>i===2?aux(o,7,9):aux(o,0,0,9+T)});
    }};
    set('opquark',7,20,(p,l)=>shots(p,3,l,15));
    set('oporbit',8,23,(p,l)=>{for(let i=0;i<(l===3?4:3);i++)
      area(p,3,ahead(p,77+i*96),p.y,69,16+i*19,l>=2?18:14);
    });
    set('opveil',6,18,(p,l)=>{const x=p.x,y=p.y,r=l===3?106:83;
      shield(p,4+l*2,3);hkDash(p,ahead(p,-110),y);
      hkFx({kind:kinds[3],by:p,x,y,r,life:129,tick:o=>{
        for(const e of foes(p))if(inZone(e,x,y,r))pinE(e,o,18,32);
      }});sfx('vac');
    },{move:true});
    set('opnova',9,25,(p,l)=>{const m=p.scienceMotes||0;p.scienceMotes=0;
      area(p,3,ahead(p,148),p.y,l>=2?166:142,34,25+m*(l===3?7:5),{kb:7});
    });
    HULT.oppenheimer={tick(p,T,fire){if(!fire)return;const x=ahead(p,150),y=p.y;
      for(let i=0;i<3;i++)area(p,3,x,y,89+i*55,28+i*42,22+T*4,{ult:true,kb:3+i*2});
    }};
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
      ['hawlens',['Gravity Lens','引力透镜'],300,['A lens in front damages and briefly roots.','前方透镜伤害并短暂定身敌人。'],'CONTROL',
        [['One lens burst.','一次透镜爆发。'],['Stronger burst.','爆发伤害提高。'],['Wider lens and longer root.','透镜更宽，定身延长。']]],
      ['hawwell',['Orbital Well','轨道引力井'],410,['A well slides grounded foes inward, then pulses.','引力井把地面敌人向中心拉动，结束时打出脉冲。'],'ZONE',
        [['One pulse after the pull.','牵引后打出一次脉冲。'],['Pull from farther out.','牵引范围增加。'],['The pulse hits harder.','脉冲伤害提高。']]],
      ['hawshade',['Information Screen','信息屏'],420,['Get a shield and give a smaller one to a nearby ally.','自己获得护盾，附近一名队友获得较小护盾。'],'SHIELD',
        [['7 shield for you, 4 for an ally.','自身 7 点护盾，队友 4 点。'],['9 and 5 shield.','护盾提升到 9 和 5。'],['11 and 6 shield.','护盾提升到 11 和 6。']]],
      ['hawrad',['Hawking Radiation','霍金辐射'],520,['Two expanding waves hit a marked area; the first also roots briefly.','标记区打出两道波；第一道还会短暂定身。'],'ZONE',
        [['Two delayed waves.','延迟打出两道波。'],['The waves hit harder.','波的伤害提高。'],['A wider third wave.','额外打出一道更宽的外环。']]]
    ]);
    add('wright',['KITTY HAWK RELAY','基蒂霍克接力'],['Send two gliders in opposite directions. Their landing points restore ally HP and energy.','两架滑翔机沿相反方向飞行；降落点为友军回血回能。'],
      [['Co-Pilots','双人驾驶'],['Every fifth unblocked damaging basic hit grants 3 energy to you and a nearby ally.','每第五次未被格挡、造成伤害的普攻给自己及附近队友各回 3 能量。'],{
        hit(p,e,a,d,b){if(activate(p,a,d,b,5)){gainMeter(p,3,true);const q=nearbyTeammate(p);if(q)gainMeter(q,3,true);}}
      }],[
      ['wrglide',['Crosswind Glide','侧风滑翔'],310,['Glide through the lane and hit each foe once.','沿直线滑翔，每个敌人只受击一次。'],'MOVE',
        [['Glide 180 units.','滑翔 180 单位。'],['Glide 220 units.','滑翔 220 单位。'],['Glide 250 units and hit harder.','滑翔 250 单位，伤害提高。']]],
      ['wrcheck',['Rally Checkpoint','接力检查点'],400,['Each ally entering your checkpoint heals and gains energy once.','每位经过检查点的友军获得一次回血和能量。'],'HEAL',
        [['Checkpoint lasts 4 s.','检查点持续 4 秒。'],['The checkpoint gives more energy.','提供更多能量。'],['The checkpoint is wider.','范围更宽。']]],
      ['wrwing',['Wing Warp','变形机翼'],430,['Shield a nearby ally and yourself. Without an ally, take the stronger shield.','给附近队友大护盾、自己小护盾；没有队友则给自己大护盾。'],'SHIELD',
        [['The large shield absorbs 9.','大护盾吸收 9 点伤害。'],['The large shield absorbs 12.','吸收 12 点伤害。'],['The large shield absorbs 15.','吸收 15 点伤害。']]],
      ['wrflight',['Controlled Flight','受控飞行'],540,['A glider sweeps the lane and drops an aid point at its end.','滑翔机扫过直线路径，并在终点放下补给点。'],'DAMAGE',
        [['One glider pass and one aid point.','一次滑翔和一个补给点。'],['The pass hits harder.','滑翔伤害提高。'],['The pass flies farther.','滑翔距离增加。']]]
    ]);
    add('altman',['PUBLIC BETA','公开测试'],['Three waves expand from a hub, damaging foes and healing or shielding nearby allies.','测试中心扩散三次波动，伤害敌人，并给周围友军回复或护盾。'],
      [['Iteration','迭代'],['Every eighth unblocked damaging basic hit cuts one second off your longest remaining cooldown.','每第八次未被格挡、造成伤害的普攻使剩余冷却最长的技能缩短一秒。'],{
        hit(p,e,a,d,b){if(activate(p,a,d,b,8)){const k=SLOTS.reduce((a,b)=>p.cds[a]>p.cds[b]?a:b);p.cds[k]=Math.max(0,p.cds[k]-60);}}
      }],[
      ['alproto',['Rapid Prototype','快速原型'],320,['Send a piercing prototype down the lane.','向正前方发送可穿透敌人的原型。'],'DAMAGE',
        [['One prototype.','发射一个原型。'],['Faster and stronger prototype.','原型飞得更快，伤害提高。'],['A second parallel prototype.','平行路线额外发射一个。']]],
      ['alassist',['Assistant Loop','助手循环'],405,['A patch heals each entering ally and grants energy once.','每位进入补丁区的友军获得一次回血和能量。'],'HEAL',
        [['Patch lasts four seconds.','补丁区持续四秒。'],['Stronger healing.','回血量提高。'],['Wider patch with more energy.','范围扩大，提供更多能量。']]],
      ['alsandbox',['Sandbox','沙盒'],470,['Gain a shield. If it breaks before it expires, gain energy.','获得护盾；护盾提前被打破时回能。'],'SHIELD',
        [['9 shield for 3 s; a break grants 10 energy.','3 秒内获得 9 点护盾，破盾回 10 能量。'],['12 shield.','12 点护盾。'],['15 shield and a smaller one for a nearby ally.','15 点护盾，附近队友也获得小护盾。']]],
      ['aldemo',['Demo Day','演示日'],550,['Mark an area, then damage foes and give allies inside shields and energy.','标记演示区域，延迟爆发伤害敌人，并为圈内队友提供护盾和能量。'],'ZONE',
        [['One delayed demo pulse.','一次延迟演示脉冲。'],['A larger demo.','演示范围扩大。'],['The pulse hits harder.','脉冲伤害提高。']]]
    ]);
    add('oppenheimer',['BIRTH OF A STAR','恒星诞生'],['Three clearly marked rings expand from a miniature star. Leave the colored area before each pulse.','小恒星扩张三道明示星环。每次脉冲前可走出标记区域。'],
      [['Constellation','星图'],['Damaging clean Q and E hits grant up to three star motes. F consumes them for more damage.','Q/E 命中并造成伤害时积攒星尘，最多三层；F 消耗层数强化伤害。'],{
        reset(p){p.scienceMotes=0;},
        tick(p){if(p.scienceMotes>0)hkBadge(p,'new-motes',(o,q)=>{o.a=q.scienceMotes||0;});},
        hit(p,e,a,d,b){if(d>0&&!b&&SRC?.p===p&&['gale','root'].includes(SRC.slot)&&!a.sig)p.scienceMotes=Math.min(3,(p.scienceMotes||0)+1);}
      }],[
      ['opquark',['Starlight Thread','星光丝'],300,['A fast ribbon of starlight can collect star motes.','向前释放快速星光，命中积攒星尘。'],'DAMAGE',
        [['One thread.','一道星光。'],['Increased thread damage.','星光伤害提高。'],['A second parallel thread.','平行路线额外放出一道。']]],
      ['oporbit',['Orbital Pattern','轨道图案'],380,['Star cells shine in sequence and collect star motes on hit.','星格依次闪耀；命中积攒星尘。'],'ZONE',
        [['Three sequential cells.','三个星格依次爆发。'],['The cells hit harder.','星格伤害提高。'],['Adds a fourth cell.','追加第四个星格。']]],
      ['opveil',['Quiet Nebula','静谧星云'],410,['Shield yourself and step back, leaving a cloud that briefly roots foes on entry.','获得护盾并后撤，留下星云短暂定身进入的敌人。'],'SHIELD',
        [['Step back and gain 6 shield.','后撤并获得 6 点护盾。'],['Gain 8 shield.','获得 8 点护盾。'],['Gain 10 shield and leave a wider cloud.','获得 10 点护盾及更宽的星云。']]],
      ['opnova',['Nova Pulse','新星脉冲'],520,['Consume stored stars for a stronger delayed burst. Works even without stars.','消耗星尘加强延迟爆发；没有星尘也能使用。'],'DAMAGE',
        [['Up to three stars increase pulse damage.','最多三层星尘可强化爆发。'],['A wider pulse.','脉冲范围增加。'],['Stars add more damage.','每层星尘提供更多伤害。']]]
    ]);
  };
  // Translation pairs are populated while installation registers the kits.
  (globalThis.SMOG_DEBUT ||= []).push({roster,install,zhPairs});
})();
