(globalThis.SMOG_DEBUT ||= []).push({
  roster: [{
    id:'mbappe', name:'KYLIAN MBAPPE', zh:'姆巴佩', roleIndex:1, arch:'ninja', hp:92, dmg:1.04, armor:1.04,
    col:'#76c8ff', title:'The Open-Lane Finisher', field:'Football · France',
    bio:'A forward who makes room before the ball arrives. Cut across a lane, send a pass where you were, then finish the move from a new angle.',
    look:{body:'#214ca3',trim:'#243367',legs:'#eef4ff',hair:'#171718',hairStyle:'short',chest:'jersey',num:'10',
      stripe:'#9ecbff',weapon:'ball',shaft:'#17396d',skin:'#a7654c',boot:'#f1f6ff',eye:'#252039'},
  }],
  zhPairs:[
    ['KYLIAN MBAPPE','姆巴佩'],['The Open-Lane Finisher','空当终结者'],['Football · France','足球 · 法国'],
    ['A forward who makes room before the ball arrives. Cut across a lane, send a pass where you were, then finish the move from a new angle.','他先跑出空当，再接球。先变向、用传球掩护走位，最后从新的角度终结。'],
    ['Open Lane','空当跑位'],['A hit with Q or E primes the next F for 25% more damage for 4 seconds. It does not stack.','Q 或 E 命中后，4 秒内下一次 F 伤害提升 25%，不叠加。'],
    ['Pace Cut','节奏变向'],['Cut forward and hit in a short lane. Hold up or down to angle the run.','向前变向突进，命中短跑道内的目标。按住上或下可改变方向。'],
    ['Hit the lane once.','跑道内每个目标只受一次伤害。'],['Damage rises.','伤害提高。'],['Longer cut and more damage.','变向距离更长、伤害更高。'],
    ['Wall Pass','撞墙回传'],['Sidestep back and leave a delayed return pass in the lane you started in.','侧撤到后方，并在原起跑道前方留下延时回传。'],
    ['A marked circle hits after 0.4 seconds.','标记的圆形区域在 0.4 秒后命中。'],['The return pass hits harder.','回传伤害提升。'],['The circle widens.','回传范围扩大。'],
    ['Press Trap','逼抢断球'],['Stop the ball at your feet. The first grounded opponent who enters gets hit and briefly rooted.','停球设伏。首个踏入区域的地面目标受到伤害和短暂定身。'],
    ['Trap lasts 2 seconds.','陷阱持续 2 秒。'],['Trap lasts 2.5 seconds.','陷阱持续 2.5 秒。'],['Trap lasts 3 seconds and hits harder.','陷阱持续 3 秒且伤害更高。'],
    ['Top Corner','死角抽射'],['Telegraph a straight lane before a hard finish. Q or E hits can empower it.','短暂预警后向直线抽射。Q 或 E 命中可以强化本次射门。'],
    ['Wind-up of roughly a third of a second.','前摇约三分之一秒。'],['More shot damage.','射门伤害提高。'],['Longer, wider shot.','射程更远、跑道更宽。'],
    ['THE ONE-TWO','二过一'],['Mark two overlapping runs. The pass lands first; a later strike hits the second circle. They share one damage cap in PvP.','标出两块交叠区域。第一段传球先落点，第二段在另一区域终结。PvP 两段共用同一次施法伤害上限。'],
    ['Use the cut to find a firing lane.','先变向，再找射门线路。'],
    ['A wall pass retreats while leaving pressure behind.','撞墙回传能后撤，同时在原线留下威胁。'],
    ['Aim the one-two so the circles overlap under the target.','让目标站在二过一的两段交叠区域。'],
    ['OPEN LANE READY','空当已就绪'],
  ],
  install(){
    const blue='#84d5ff', gold='#ffd987', flow={el:'flow',hs:2};
    const round=()=>G.pvp?.round;
    const usable=o=>o.by && o.by.hp>0 && o.by.cls==='mbappe';
    const badge=(p,kind)=>hkBadge(p,kind,(o,q)=>{o.a=q.mbFinish>G.frame?1:0;});
    const proc=(p,e,hit,d,blocked)=>{
      if(d<=0||blocked||!['mbappCut','mbappPass'].includes(hit.id))return;
      p.mbFinish=G.frame+240;
      hkPop(p,L('OPEN LANE READY'),blue);
    };
    const offball=(p, x,y,r,life,kind,tick)=>hkFx({kind,by:p,x,y,r,life,pvpRound:round(),tick});
    const attack=(p,id,dmg,more={})=>Object.assign({},flow,{id,by:p,dmg},more);
    const marked=(p,x,y,r,ry,life,damage,id,ult=false)=>{
      const kind=ult?'mbapp-ultimate':'mbapp-wall';
      return hkFx({kind,by:p,x,y,r,a:ry,b:id==='mbappGoal'?1:0,life:life+10,pvpRound:round(),tick:o=>{
        if(!usable(o)){o.dead=true;return;}
        if(o.t!==life)return;
        hkArea(o.by,o.x,o.y,o.r,attack(o.by,id,damage,{kb:ult?6:3,stun:ult?24:14,ult,noMeter:ult}),e=>e.z<52,o.a);
        sfx(ult?'heavy':'hit');
      }});
    };
    hkHero('mbappe',{
      ult:'THE ONE-TWO',ud:'Mark two overlapping runs. The pass lands first; a later strike hits the second circle. They share one damage cap in PvP.',
      sig:{name:'Open Lane',desc:'A hit with Q or E primes the next F for 25% more damage for 4 seconds. It does not stack.',hit:proc,tick:p=>badge(p,'mbapp-ready')},
      sk:[
        ['mbappCut','Pace Cut',270,0,'Cut forward and hit in a short lane. Hold up or down to angle the run.','MOVE',['Hit the lane once.','Damage rises.','Longer cut and more damage.']],
        ['mbappPass','Wall Pass',390,0,'Sidestep back and leave a delayed return pass in the lane you started in.','ZONE',['A marked circle hits after 0.4 seconds.','The return pass hits harder.','The circle widens.']],
        ['mbappTrap','Press Trap',480,0,'Stop the ball at your feet. The first grounded opponent who enters gets hit and briefly rooted.','CONTROL',['Trap lasts 2 seconds.','Trap lasts 2.5 seconds.','Trap lasts 3 seconds and hits harder.']],
        ['mbappFinish','Top Corner',470,50,'Telegraph a straight lane before a hard finish. Q or E hits can empower it.','DAMAGE',['Wind-up of roughly a third of a second.','More shot damage.','Longer, wider shot.']],
      ],
      tips:['Use the cut to find a firing lane.','A wall pass retreats while leaving pressure behind.','Aim the one-two so the circles overlap under the target.'],
    });
    HK.mbappCut={at:3,dur:19,move:true,ground:true,fn:(p,lv)=>{
      const ox=p.x, d=p.face, target=clamp(ox+d*(lv>=3?140:112),30,W-30);
      const held=p.inp?.held||{};
      const y=clamp(p.y+(held.down?32:held.up?-32:0),GT+8,GB);
      const len=Math.abs(target-ox);
      hkDash(p,target,y);
      if(len>1){
        hkLine(p,ox,y,d,len,31,attack(p,'mbappCut',9+3*(lv-1),{kb:4,stun:15}));
        hkFx({kind:'mbapp-lane',by:p,x:ox,y,a:d,b:31,r:len,life:16});
      }
      sfx('swing');
    }};
    HK.mbappPass={at:6,dur:22,move:true,ground:true,fn:(p,lv)=>{
      const x=clamp(p.x+p.face*112,35,W-35), y=p.y;
      hkDash(p,p.x-p.face*76,clamp(y+17,GT+8,GB));
      marked(p,x,y,lv>=3?92:72,lv>=3?56:44,24,12+4*(lv-1),'mbappPass');
      sfx('throw');
    }};
    HK.mbappTrap={at:5,dur:17,ground:true,fn:(p,lv)=>{
      const d=p.face,x=clamp(p.x+d*38,38,W-38);
      offball(p,x,p.y,72,90+lv*30,'mbapp-trap',o=>{
        if(!usable(o)){o.dead=true;return;}
        const e=foes(o.by).find(e=>live(e)&&e.z<20&&Math.hypot((e.x-o.x)/(o.r+fw(e)*.4),(e.y-o.y)/37)<1);
        if(!e)return;
        pinE(e,o,40,75);
        hkHit(o.by,e,attack(o.by,'mbappTrap',lv>=3?13:8,{kb:0,stun:15}));
        o.dead=true; sfx('hit');
      });
    }};
    HK.mbappFinish={at:2,dur:30,ground:true,fn:(p,lv)=>{
      const x=p.x,y=p.y,d=p.face,len=lv>=3?470:370, band=lv>=3?51:39;
      hkFx({kind:'mbapp-lane',by:p,x,y,a:d,b:band,r:len,life:30,pvpRound:round(),tick:o=>{
        if(!usable(o)){o.dead=true;return;}
        if(o.t!==21||o.by.state!=='cast'||o.by.cast!=='mbappFinish')return;
        const boosted=o.by.mbFinish>G.frame;o.by.mbFinish=0;
        hkLine(o.by,o.x,o.y,o.a,o.r,o.b,attack(o.by,'mbappFinish',(24+5*(lv-1))*(boosted?1.25:1),{kb:10,stun:24,knockdown:true,hs:4}));
        sfx('beam');
      }});
    }};
    HULT.mbappe={tick:(p,T,fire)=>{
      if(!fire)return;
      const mid=clamp(p.x+p.face*105,126,W-126), fin=clamp(mid+p.face*100,90,W-90);
      marked(p,mid,p.y,92,55,22,23+7*(T-1),'mbappPassUlt',true);
      marked(p,fin,p.y,103,66,53,35+9*(T-1),'mbappGoal',true);
      sfx('throw');
    }};
    hkKind('mbapp-ready',o=>{if(o.a)drawIco('ball',o.x+24,o.y-o.z-112,17,o.t*.09,1,.94);},true);
    hkKind('mbapp-lane',o=>{
      const tip=o.x+o.a*o.r, alpha=o.life===16?artFade(o,2,11)*.58:o.t<21?.38:.92*artFade(o,3,9);
      vfxRangeRect(Math.min(o.x,tip),Math.max(o.x,tip),o.y-o.b,o.y+o.b,o.t>=21?gold:blue,alpha);
      const k=o.life===16?Math.min(1,o.t/11):o.t<21?.04+.12*o.t/21:Math.min(1,(o.t-21)/7);
      drawIco('ball',o.x+o.a*o.r*k,o.y-17,23,o.t*.31,1,Math.min(1,alpha+.33));
    },true);
    hkKind('mbapp-wall',o=>{
      const ready=o.t>=o.life-10;
      vfxRangeOval(o.x,o.y,o.r+16,o.a,ready?gold:blue,ready?.88:.49);
      drawIco('ball',o.x,o.y-16-Math.max(0,o.life-10-o.t)*1.7,22,o.t*.22,1,.89);
    });
    hkKind('mbapp-trap',o=>{
      vfxRangeOval(o.x,o.y,o.r+16,37,blue,.42+Math.sin(o.t*.14)*.12);
      drawIco('ball',o.x,o.y-11,18,o.t*.11,1,.84);
    });
    hkKind('mbapp-ultimate',o=>{
      const ready=o.t>=o.life-10, color=o.b?gold:blue, alpha=ready?.88:.48;
      vfxRangeOval(o.x,o.y,o.r+16,o.a,color,alpha);
      drawIco('ball',o.x,o.y-20-(ready?0:Math.max(0,o.life-10-o.t)*1.4),o.b?38:27,o.t*.25,1,.92);
    },true);
  },
});
