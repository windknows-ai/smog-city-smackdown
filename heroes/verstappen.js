// MAX VERSTAPPEN — new hero (Claude, 2026-12-13). Built from scratch; nothing from the earlier private racing kit.
// Kit: Q launch dash, E late-brake spin, R pit stop shield, F telegraphed overtake lane, ult three racing lines + chequered flag.
// Until painted sprites exist he renders from `look` like any hero without art.
(globalThis.SMOG_DEBUT ||= []).push({
  roster: [{
    id:'verstappen', name:'MAX VERSTAPPEN', zh:'维斯塔潘', roleIndex:1, arch:'ninja', hp:90, dmg:1.04, armor:1,
    col:'#ff8a2a', title:'The Late Braker', field:'Racing driver · Netherlands', el:'steel', style:'fist', motif:'gear',
    bio:'A racing driver who brakes later than anyone else. Launch off the line, brake late into a spin, box for fresh tyres, then force the overtake.',
    look:{body:'#1d2b57',trim:'#ff8a2a',legs:'#1d2b57',hair:'#5a3d26',hairStyle:'short',chest:'jersey',
      stripe:'#ff8a2a',weapon:'car',shaft:'#ff8a2a',skin:'#efc6a0',boot:'#111521',eye:'#26324f'},
  }],
  zhPairs:[
    ['MAX VERSTAPPEN','维斯塔潘'],['The Late Braker','晚刹车之王'],['Racing driver · Netherlands','赛车手 · 荷兰'],
    ['A racing driver who brakes later than anyone else. Launch off the line, brake late into a spin, box for fresh tyres, then force the overtake.','比谁都晚踩刹车的赛车手。起步冲刺、晚刹甩尾、进站换胎，最后强行超车。'],
    ['Tyre Heat','轮胎升温'],['Every hit warms the tyres: +6% damage per stack, up to 3 stacks. They cool off 3 s after your last hit.','每次命中让轮胎升温：每层伤害 +6%，最多 3 层。最后一次命中 3 秒后冷却清零。'],
    ['Lights Out','起步冲刺'],['Launch forward and hit every foe on the way. Hold up or down to angle the run.','向前起步冲刺，撞到路上的每个敌人。按住上或下可以斜着冲。'],
    ['dash 200: 9 damage to each foe on the way','冲刺 200 距离，路上每个敌人受到 9 点伤害'],['11 damage','伤害提高到 11'],['dash 250','冲刺距离提高到 250'],
    ['Late Braking','晚刹甩尾'],['Skid forward and swing the car around: foes around you are hit and knocked away.','向前滑行后甩尾，打中身边一圈的敌人并把他们撞开。'],
    ['12 damage around you','身边一圈造成 12 点伤害'],['15 damage','伤害提高到 15'],['wider spin','甩尾范围变大'],
    ['Pit Stop','进站换胎'],['A lightning pit stop: gain a shield and reset Lights Out.','闪电进站：获得护盾，并刷新起步冲刺的冷却。'],
    ['14 shield for 5 s; Lights Out is ready again','获得 14 点护盾，持续 5 秒；起步冲刺立刻可用'],['18 shield','护盾提高到 18'],['also heals 6 HP','同时回复 6 点生命'],
    ['Overtake','强行超车'],['Mark the racing line, then blast down it: every foe in the lane is hit and knocked down.','先标出超车路线，然后全速冲过去：路线上的敌人全部被撞倒。'],
    ['a lane of 380 after a short warning: 24 damage','短暂预警后冲过 380 长的路线：24 点伤害'],['29 damage','伤害提高到 29'],['longer, wider lane','路线更长、更宽'],
    ['FASTEST LAP','最快圈速'],['Three racing lines sweep the street, the middle one first. Then the chequered flag drops on everyone in the circuit.','三条赛车线依次扫过街道，先中间、再上下两条。最后格子旗落下，打中赛道里的所有敌人。'],
    ['Launch through foes, then Late Braking to spin the group away.','先冲进人群，再用晚刹甩尾把他们撞开。'],
    ['Pit Stop resets Lights Out: box, then launch again.','进站换胎会刷新起步冲刺：进站完马上再冲一次。'],
    ['Line foes up before you Overtake.','先把敌人排成一条线，再强行超车。'],
    ['LIGHTS OUT!','起步！'],['LATE BRAKE!','晚刹！'],['BOX BOX!','进站！'],['OVERTAKE!','超车！'],['FASTEST LAP!','最快圈速！'],['PURPLE SECTOR','紫色赛段'],
  ],
  install(){
    const ORANGE='#ff8a2a', NAVY='#1d2b57', PURPLE='#c77dff', TELL=20;
    const round=()=>G.pvp?.round;
    const mine=o=>o.by&&o.by.hp>0&&o.by.cls==='verstappen';
    const atk=(id,dmg,more={})=>Object.assign({id,dmg,el:'steel',hs:2},more);

    // Sounds: engine, tyres and air guns, made on the existing audio bus.
    const sounds={
      launch:()=>{tone('sawtooth',90,420,.42,.20);noise(.30,.16,900,1.1,'bandpass',0,.05,2600);},
      skid:()=>{noise(.38,.24,2400,3.2,'bandpass',0,.06,1300);tone('triangle',180,90,.20,.14,.05);},
      pit:()=>{for(let i=0;i<4;i++)noise(.05,.22,3600,2.4,'bandpass',i*.07,.02,3000);tone('square',520,520,.05,.06,.30);},
      overtake:()=>{tone('sawtooth',140,620,.30,.24);noise(.26,.24,1500,1,'bandpass',.05,.08,500);tone('sine',90,50,.25,.30,.12);},
      lap:()=>{tone('sawtooth',260,520,.24,.16);noise(.20,.14,1800,1.2,'bandpass',0,.04,600);},
      flag:()=>{arp([523,659,784,1047],.06,.16,.14,'triangle',0,.35);noise(.20,.20,600,1,'lowpass',.02,.1,200);},
      heat:()=>arp([880,1175],.05,.10,.10,'triangle',0,.3),
    };
    const generic={launch:'swing',skid:'swing',pit:'perk',overtake:'heavy',lap:'swing',flag:'heavy',heat:'perk'};
    if(typeof HERO_SFX!=='undefined')for(const [n,f] of Object.entries(sounds))HERO_SFX['mv-'+n]=f;
    const cue=n=>sfx(typeof HERO_SFX==='undefined'?generic[n]:'mv-'+n);

    hkHero('verstappen',{
      ult:'FASTEST LAP', ud:'Three racing lines sweep the street, the middle one first. Then the chequered flag drops on everyone in the circuit.',
      sig:{name:'Tyre Heat', desc:'Every hit warms the tyres: +6% damage per stack, up to 3 stacks. They cool off 3 s after your last hit.',
        reset:p=>{p.mvHeat=0;p.mvHeatT=0;},
        hit:(p,e,a,d,blocked)=>{
          if(blocked||!(d>0))return;
          const was=p.mvHeatT>G.frame?(p.mvHeat|0):0;
          p.mvHeat=Math.min(3,was+1);p.mvHeatT=G.frame+180;
          if(p.mvHeat===3&&was<3){popText(p.x,p.y-p.z-130,'PURPLE SECTOR',PURPLE,15,40);cue('heat');}
        },
        dmg:p=>1+.06*(p.mvHeatT>G.frame?(p.mvHeat|0):0),
        tick:p=>{
          if(p.mvHeat&&!(p.mvHeatT>G.frame))p.mvHeat=0;
          hkBadge(p,'mv-heat',(o,q)=>{o.a=q.mvHeatT>G.frame?(q.mvHeat|0):0;o.b=q.face;});
        }},
      sk:[
        ['mvLaunch','Lights Out',260,0,'Launch forward and hit every foe on the way. Hold up or down to angle the run.','MOVE',
          ['dash 200: 9 damage to each foe on the way','11 damage','dash 250']],
        ['mvBrake','Late Braking',360,0,'Skid forward and swing the car around: foes around you are hit and knocked away.','DAMAGE',
          ['12 damage around you','15 damage','wider spin']],
        ['mvPit','Pit Stop',600,0,'A lightning pit stop: gain a shield and reset Lights Out.','SHIELD',
          ['14 shield for 5 s; Lights Out is ready again','18 shield','also heals 6 HP']],
        ['mvOvertake','Overtake',480,50,'Mark the racing line, then blast down it: every foe in the lane is hit and knocked down.','DAMAGE',
          ['a lane of 380 after a short warning: 24 damage','29 damage','longer, wider lane']],
      ],
      tips:['Launch through foes, then Late Braking to spin the group away.','Pit Stop resets Lights Out: box, then launch again.','Line foes up before you Overtake.'],
    });

    // Q — Lights Out: a real run over 12 frames; every foe touched along the way is hit once.
    HK.mvLaunch={at:3,dur:20,move:true,ground:true,fn:(p,lv)=>{
      const held=p.inp?.held||{}, s=held.down?1:held.up?-1:0, len=lv>=3?250:200;
      const run=p.mvRun={x0:p.x,y0:p.y,x1:clamp(p.x+p.face*len,30,W-30),y1:clamp(p.y+s*len*.28,GT,GB),hit:new Set(),dmg:lv>=2?11:9};
      hkFx({kind:'mv-trail',by:p,x:run.x0,y:run.y0,a:p.face,b:s,r:Math.abs(run.x1-run.x0),life:30,pvpRound:round()});
      cue('launch');hkPop(p,'LIGHTS OUT!',ORANGE);
    },tick:(p,t)=>{
      const s=p.mvRun;if(!s||t<3||t>15)return;
      if(t%2)p.ghosts?.push({x:p.x,y:p.y,z:p.z,face:p.face,life:10,lean:.4,cyc:p.cyc});
      placeCombatBody(p,lerp(s.x0,s.x1,(t-3)/12),lerp(s.y0,s.y1,(t-3)/12));p.inv=Math.max(p.inv||0,3);
      for(const e of foes(p))if(live(e)&&!s.hit.has(e)&&Math.abs(e.x-p.x)<fw(e)*.5+34&&Math.abs(e.y-p.y)<42&&(e.z||0)<70){
        s.hit.add(e);hkHit(p,e,atk('mvLaunch',s.dmg,{kb:4,stun:14}),p.face);
      }
    }};

    // E — Late Braking: a short skid, then the rear swings round and hits a ring around him.
    HK.mvBrake={at:8,dur:24,fn:(p,lv)=>{
      hkDash(p,p.x+p.face*60,p.y);
      const r=lv>=3?128:104, ry=lv>=3?62:52;
      hkArea(p,p.x,p.y,r,atk('mvBrake',lv>=2?15:12,{kb:8,stun:18,hs:3,shake:3}),e=>(e.z||0)<60,ry);
      hkFx({kind:'mv-spin',by:p,x:p.x,y:p.y,a:p.face,r,b:ry,life:22,pvpRound:round()});
      cue('skid');hkPop(p,'LATE BRAKE!',ORANGE);
    }};

    // R — Pit Stop: shield, Q cooldown reset, a small heal at level III.
    HK.mvPit={at:4,dur:26,fn:(p,lv)=>{
      p.barrier=Math.max(p.barrier||0,lv>=2?18:14);p.barrierT=Math.max(p.barrierT||0,300);
      if(p.cds)p.cds.gale=0;
      if(lv>=3)healP(p,6);
      hkFx({kind:'mv-pit',by:p,x:p.x,y:p.y,a:p.face,life:30,pvpRound:round(),tick:o=>{if(!mine(o)){o.dead=true;return;}o.x=o.by.x;o.y=o.by.y;o.z=o.by.z;}});
      cue('pit');hkPop(p,'BOX BOX!','#5ab4ff');
    }};

    // F — Overtake: the lane is shown for TELL frames, then he drives through it once.
    HK.mvOvertake={at:2,dur:34,activeEnd:2+TELL+4,ground:true,fn:(p,lv)=>{
      const len=lv>=3?460:380, band=lv>=3?46:38, dmg=lv>=2?29:24;
      hkFx({kind:'mv-lane',by:p,x:p.x,y:p.y,a:p.face,b:band,r:len,life:TELL+16,pvpRound:round(),tick:o=>{
        if(!mine(o)){o.dead=true;return;}
        if(o.z)return;
        if(o.by.state!=='cast'||o.by.cast!=='mvOvertake'){o.dead=true;return;}
        if(o.t!==TELL)return;
        o.z=1;
        hkLine(o.by,o.x,o.y,o.a,o.r,o.b,atk('mvOvertake',dmg,{kb:10,stun:24,knockdown:true,hs:4,shake:6}));
        hkDash(o.by,o.x+o.a*(o.r-30),o.y);
        G.shake=Math.max(G.shake,6);cue('overtake');hkPop(o.by,'OVERTAKE!',ORANGE);
      }});
    }};

    // Ultimate — three passes (middle, above, below), then the chequered flag over the whole circuit.
    const LAP_R=300, LAP_RY=95, LAP_ROWS=[0,-55,55], LAP_PASS=[6,20,34], LAP_FLAG=50;
    const inLap=(o,q)=>(q.z||0)<60&&((q.x-o.x)/(LAP_R+fw(q)*.4))**2+((q.y-o.y)/LAP_RY)**2<=1;
    HULT.verstappen={pvpStage:{fireAt:9,recoveryAt:72,lockFrames:62,contains:inLap},tick:(p,T,fire)=>{
      if(!fire)return;
      const stage=G.pvp?p.ultTok?.stage:null, origin=stage?.origin||p;
      hkFx({kind:'mv-lap',by:p,x:origin.x,y:origin.y,a:origin.face||p.face||1,b:T,r:LAP_R,life:LAP_FLAG+16,pvpRound:G.pvp?.round,tick:o=>{
        const q=o.by;
        if(!live(q)||q.cls!=='verstappen'){o.dead=true;return;}
        const i=LAP_PASS.indexOf(o.t);
        if(i>=0){
          const y=clamp(o.y+LAP_ROWS[i],GT,GB);
          hkLine(q,o.x-o.a*o.r,y,o.a,o.r*2,30,atk('mvLap',14+4*(o.b-1),{kb:3,stun:14,ult:true,noMeter:true,shake:3}));
          cue('lap');
        }
        if(o.t===LAP_FLAG){
          hkArea(q,o.x,o.y,o.r,atk('mvFlag',22+7*(o.b-1),{kb:8,stun:20,knockdown:true,ult:true,noMeter:true,hs:4,shake:7}),e=>(e.z||0)<60,LAP_RY);
          G.flash=Math.max(G.flash||0,.25);cue('flag');popText(o.x,o.y-170,'FASTEST LAP!',PURPLE,26,60);
          if(stage)closeUltStage(q);
        }
      }});
      cue('launch');popText(W/2,200,'FASTEST LAP',ORANGE,28,60);
    }};

    // ---- drawing (synced fields only: x y z t life r a b) ----
    const fade=o=>clamp(Math.min(o.t/4,(o.life-o.t)/8),0,1);
    function car(x,y,d,s=1,alpha=1){
      ctx.save();ctx.translate(x,y);ctx.scale(d*s,s);ctx.globalAlpha*=alpha;
      ctx.fillStyle='#0d0f16';
      ctx.beginPath();ctx.arc(-30,-9,10,0,Math.PI*2);ctx.arc(30,-9,10,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=NAVY;
      ctx.beginPath();ctx.moveTo(-46,-10);ctx.lineTo(-40,-26);ctx.lineTo(-10,-26);ctx.lineTo(0,-34);ctx.lineTo(14,-34);
      ctx.lineTo(22,-24);ctx.lineTo(50,-18);ctx.lineTo(54,-10);ctx.closePath();ctx.fill();
      ctx.fillStyle=ORANGE;
      ctx.fillRect(-50,-36,8,18);ctx.fillRect(46,-16,14,5);
      ctx.beginPath();ctx.moveTo(-36,-16);ctx.lineTo(40,-16);ctx.lineTo(46,-12);ctx.lineTo(-38,-12);ctx.closePath();ctx.fill();
      ctx.fillStyle='#ffd23a';ctx.beginPath();ctx.arc(6,-34,6,Math.PI,0);ctx.fill();
      ctx.fillStyle='#9aa3b5';ctx.beginPath();ctx.arc(-30,-9,4,0,Math.PI*2);ctx.arc(30,-9,4,0,Math.PI*2);ctx.fill();
      ctx.restore();
    }
    function streak(x0,y0,x1,y1,color,w,alpha){
      if(alpha<=0)return;
      ctx.save();ctx.globalAlpha*=alpha;ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.restore();
    }
    hkKindLate('mv-heat',o=>{
      if(!o.a)return;
      const y=o.y-o.z-124;
      for(let i=0;i<3;i++){
        ctx.beginPath();ctx.arc(o.x-12+i*12,y,4.5,0,Math.PI*2);
        ctx.fillStyle=i<o.a?(o.a>=3?PURPLE:ORANGE):'rgba(20,24,36,.55)';ctx.fill();
        ctx.lineWidth=1.5;ctx.strokeStyle='#0d0f16';ctx.stroke();
      }
    },true);
    hkKindLate('mv-trail',o=>{
      const a=1-o.t/o.life, x1=o.x+o.a*o.r, y1=o.y+o.b*o.r*.28;
      for(const k of [-7,7])streak(o.x,o.y+k,x1,y1+k,'#1a1a1a',4,a*.55);
      streak(o.x,o.y-30,x1,y1-30,ORANGE,3,a*.6);
    });
    hkKindLate('mv-spin',o=>{
      const a=1-o.t/o.life;
      ctx.save();ctx.globalAlpha*=a*.6;ctx.strokeStyle='#1a1a1a';ctx.lineWidth=5;
      ctx.beginPath();ctx.ellipse(o.x,o.y,o.r*.85,o.b*.85,0,o.a>0?0:Math.PI,(o.a>0?0:Math.PI)+Math.PI*1.6*Math.min(1,o.t/8));ctx.stroke();ctx.restore();
      for(let i=0;i<6;i++){
        const ang=i/6*Math.PI*2+o.t*.08, r=o.r*(.5+o.t/o.life*.5);
        ctx.save();ctx.globalAlpha*=a*.35;ctx.fillStyle='#d8d8d8';
        ctx.beginPath();ctx.arc(o.x+Math.cos(ang)*r,o.y+Math.sin(ang)*o.b*.8-20,10+o.t*.6,0,Math.PI*2);ctx.fill();ctx.restore();
      }
    });
    hkKindLate('mv-pit',o=>{
      const a=fade(o);
      for(let i=0;i<4;i++){
        const ang=i/4*Math.PI*2+Math.PI/4, x=o.x+Math.cos(ang)*46, y=o.y-o.z-50+Math.sin(ang)*44;
        ctx.save();ctx.globalAlpha*=a;ctx.fillStyle='#0d0f16';ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle=['#e8433a','#ffd23a','#e8e8e8','#3ad46a'][i];ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.stroke();ctx.restore();
      }
      if(o.t<14&&o.t%3===0)for(let i=0;i<3;i++)G.parts?.push({type:'spark',x:o.x+rand(-30,30),y:o.y-o.z-50+rand(-30,30),vx:rand(-2,2),vy:rand(-2,1),life:8,max:8,color:'#ffd23a',w:2});
    },true);
    hkKindLate('mv-lane',o=>{
      const tip=o.x+o.a*o.r;
      if(!o.z){
        const arm=Math.min(1,o.t/TELL);
        vfxRangeRect(Math.min(o.x,tip),Math.max(o.x,tip),o.y-o.b,o.y+o.b,ORANGE,.35+.35*arm);
        for(let k=0;k<6;k++){const x=lerp(o.x,tip,(k+.5)/6);if((k+(o.t>>2))%2)streak(x-10,o.y,x+10,o.y,'#ffffff',2,.5*arm);}
        return;
      }
      const age=o.t-TELL, a=clamp(1-age/14,0,1);
      streak(o.x,o.y-20,tip,o.y-20,ORANGE,6,a*.8);
      streak(o.x,o.y-34,tip,o.y-34,'#ffffff',2,a*.6);
      car(lerp(tip-o.a*40,tip+o.a*20,Math.min(1,age/6)),o.y,o.a,1.1,a);
    },true);
    hkKindLate('mv-lap',o=>{
      const left=o.x-o.r, right=o.x+o.r;
      ctx.save();ctx.globalAlpha*=fade(o)*.5;ctx.setLineDash([14,10]);ctx.strokeStyle='#ffffff';ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(o.x,o.y,o.r,LAP_RY,0,0,Math.PI*2);ctx.stroke();ctx.restore();
      LAP_PASS.forEach((at,i)=>{
        const u=(o.t-(at-8))/14;if(u<0||u>1.2)return;
        const y=clamp(o.y+LAP_ROWS[i],GT,GB), from=o.a>0?left:right, to=o.a>0?right:left, x=lerp(from,to,Math.min(1,u));
        streak(from,y-18,x,y-18,i?ORANGE:PURPLE,5,clamp(1.2-u,0,1)*.75);
        if(u<=1)car(x,y,o.a,1,1);
      });
      if(o.t>=LAP_FLAG-4){
        const u=clamp((o.t-LAP_FLAG+4)/12,0,1), a=1-u, sq=16;
        ctx.save();ctx.globalAlpha*=a;
        for(let i=0;i<10;i++){
          const ang=i/10*Math.PI*2, x=o.x+Math.cos(ang)*o.r*(.3+.7*u), y=o.y-30+Math.sin(ang)*LAP_RY*(.3+.7*u);
          for(let k=0;k<4;k++){ctx.fillStyle=k%3?'#111':'#fff';ctx.fillRect(x+(k%2)*sq/2-sq/2,y+(k>>1)*sq/2-sq/2,sq/2,sq/2);}
        }
        ctx.restore();
      }
    },true);
  },
});
