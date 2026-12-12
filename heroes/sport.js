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
    ['Press Trap','逼抢断球'],['Stop the ball at your feet. The first grounded opponent who enters is hit and rooted for 1.5 s.','停球设伏。首个踏入区域的地面目标受到伤害并定身 1.5 秒。'],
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
    const blue='#84d5ff', gold='#ffd987', turf='#74d4a6', flow={el:'flow',hs:2};
    const round=()=>G.pvp?.round;
    const usable=o=>o.by && o.by.hp>0 && o.by.cls==='mbappe';
    const badge=(p,kind)=>hkBadge(p,kind,(o,q)=>{o.a=q.mbFinish>G.frame?1:0;o.b=q.face;});
    const touchTypes={mbappCut:1,mbappPass:2,mbappFinish:3,mbappPassUlt:4,mbappGoal:5};
    const proc=(p,e,hit,d,blocked)=>{
      if(d<=0||blocked)return;
      if(touchTypes[hit.id])hkFx({kind:'mbapp-contact',by:p,x:e.x,y:e.y-e.z-fh(e)*.36,
        a:touchTypes[hit.id],b:e.x<p.x?-1:1,life:12,pvpRound:round()});
      if(!['mbappCut','mbappPass'].includes(hit.id))return;
      const opening=!(p.mbFinish>G.frame);
      p.mbFinish=G.frame+240;
      if(opening)cue('ready');
    };
    const attack=(p,id,dmg,more={})=>Object.assign({},flow,{id,by:p,dmg},more);

    // Keep the existing HKK keys and snapshot layout, but opt out of the reused launch artwork.
    for(const kind of ['mbapp-lane','mbapp-wall','mbapp-trap','mbapp-ultimate'])delete DEBUT_FIELD_PAINT[kind];
    const art={};
    for(const id of ['cut','bend','turf','strike','bounce','mesh','ball','pose-cut','pose-pass','pose-stop','pose-load','pose-shot']){
      const im=art[id]=new Image();im.decoding='async';im.src='fx/mbappe-'+id+'.webp';
    }
    const paint=(id,x,y,maxW,maxH,alpha=1,angle=0,facing=1)=>{
      const im=art[id];if(!im?.naturalWidth||alpha<=0)return false;
      const k=Math.min(maxW/im.naturalWidth,maxH/im.naturalHeight);
      const w=im.naturalWidth*k,h=im.naturalHeight*k;
      ctx.save();ctx.globalAlpha*=clamp(alpha,0,1);ctx.translate(x,y);if(angle)ctx.rotate(angle);
      if(facing<0)ctx.scale(-1,1);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();return true;
    };
    const ball=(x,y,size,t,face,alpha=1)=>{
      if(!paint('ball',x,y,size,size,alpha,t,face))drawIco('ball',x,y,size,t,face,alpha);
    };
    const poseFoot={
      'pose-cut':[.422,1], 'pose-pass':[.498,.98], 'pose-stop':[.368,.97], 'pose-load':[.854,.95], 'pose-shot':[.502,.95]
    };
    if(typeof HERO_ACT_POSE!=='undefined')HERO_ACT_POSE.mbappe=p=>{
      // Renderer owns direction/state and calls this with the transform already at the player's feet.
      let id;
      if(p.state==='ult'){
        if(p.t<36)id='pose-load';
        else if(p.t<50)id='pose-pass';
        else if(p.t>=60&&p.t<74)id=p.t<64?'pose-load':'pose-shot';
      }else if(p.cast==='mbappCut'&&p.t<12)id='pose-cut';
      else if(p.cast==='mbappPass'&&p.t<17)id=p.t<6?'pose-load':'pose-pass';
      else if(p.cast==='mbappTrap'&&p.t<15)id='pose-stop';
      else if(p.cast==='mbappFinish'){
        const shot=p.t>=2&&G.hk?.findLast(o=>o.by===p&&o.kind==='mbapp-lane'&&o.life===30);
        id=shot?.z?'pose-shot':'pose-load';
      }
      const im=art[id];
      if(!im?.naturalWidth)return false;
      const [f,scale]=poseFoot[id],h=SPR_H*scale,w=im.naturalWidth*h/im.naturalHeight;
      ctx.drawImage(im,-w*f,-h,w,h);return true;
    };

    // Use the existing audio bus (host relays these names; no audio inside draw callbacks).
    const sounds={
      'basic-touch':()=>{noise(.060,.15,1590,1.4,'bandpass',0,.05,1080);tone('triangle',290,142,.08,.20);},
      'basic-drive':()=>{tone('sine',167,62,.16,.31);noise(.105,.27,1180,1.12,'bandpass',0,.07,2390);},
      'basic-guard':()=>{noise(.075,.20,2150,1.3,'bandpass',0,.08,3130);tone('triangle',337,245,.11,.16);},
      ready:()=>arp([784,1174],.055,.13,.11,'triangle',0,.35),
      cut:()=>{noise(.12,.29,2800,1.3,'bandpass',0,.02,440);tone('triangle',194,83,.085,.15);},
      pass:()=>{tone('triangle',580,200,.09,.18);noise(.11,.19,1700,1.1,'bandpass',0,.015,850);},
      rebound:()=>{tone('sine',196,72,.10,.26);noise(.15,.12,490,1,'lowpass',0,.02,240);},
      stop:()=>{noise(.17,.21,670,1,'lowpass',0,.003,650);tone('sine',110,56,.11,.23);},
      trip:()=>{noise(.16,.32,1630,1.2,'bandpass',0,.04,515);tone('square',240,79,.105,.10);},
      shot:pow=>{tone('triangle',321,63,.15,.35*pow);noise(.17,.4,3750,.8,'bandpass',0,.02,425);},
      cross:()=>{tone('triangle',294,508,.085,.18);tone('sine',150,81,.075,.23,.06);},
      volley:()=>{tone('sine',208,51,.23,.47);noise(.26,.38,1980,.8,'bandpass',0,.07,340);},
    };
    const generic={ready:'perk',cut:'swing',pass:'throw',rebound:'hit',stop:'clang',trip:'hit',shot:'heavy',cross:'throw',volley:'heavy'};
    if(typeof HERO_SFX!=='undefined')for(const [name,player] of Object.entries(sounds))HERO_SFX['mbapp-'+name]=player;
    function cue(name,pow=1){sfx(typeof HERO_SFX==='undefined'?generic[name]:'mbapp-'+name,pow);}

    const clipGround=(fn)=>{
      ctx.save();ctx.beginPath();ctx.rect(0,GT,W,GB-GT);ctx.clip();fn();ctx.restore();
    };
    const trail=(pts,color,width,alpha=.7,dash=[])=>{
      if(pts.length<2||alpha<=0)return;
      ctx.save();ctx.globalAlpha*=alpha;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=color;
      ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();
      ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.stroke();ctx.restore();
    };
    const rowTip=(x,y,d)=>trail([[x-d*10,y-6],[x,y],[x-d*10,y+6]],blue,1.5,.9);
    const padWidth=(p,x,y)=>G.pvp ? .4*PT.w : .4*fw(hkNear(p,x,y,180)||{T:{w:40}});
    const passAt=(o)=>o.life-10;
    const U_PASS=22,U_FINISH=53;
    const marked=(p,x,y,r,ry,life,damage,id,ult=false,fromX=p.x,fromY=p.y)=>{
      const kind=ult?'mbapp-ultimate':'mbapp-wall';
      return hkFx({kind,by:p,x,y,r,a:ry,b:id==='mbappGoal'?1:0,z:p.face,px:fromX,py:fromY,life:life+10,pvpRound:round(),tick:o=>{
        if(!usable(o)){o.dead=true;return;}
        if(o.t!==life)return;
        hkArea(o.by,o.x,o.y,o.r,attack(o.by,id,damage,{kb:ult?6:3,stun:ult?24:14,ult,noMeter:ult}),e=>e.z<52,o.a);
        cue(!ult?'rebound':id==='mbappGoal'?'volley':'cross');
      }});
    };

    hkHero('mbappe',{
      ult:'THE ONE-TWO',ud:'Mark two overlapping runs. The pass lands first; a later strike hits the second circle. They share one damage cap in PvP.',
      sig:{name:'Open Lane',authoredCastPulse:(p,ult)=>fxOk('mbappe-ball')&&(ult||/^mbapp/.test(p.cast)),desc:'A hit with Q or E primes the next F for 25% more damage for 4 seconds. It does not stack.',hit:proc,tick:p=>badge(p,'mbapp-ready')},
      sk:[
        ['mbappCut','Pace Cut',270,0,'Cut forward and hit in a short lane. Hold up or down to angle the run.','MOVE',['Hit the lane once.','Damage rises.','Longer cut and more damage.']],
        ['mbappPass','Wall Pass',390,0,'Sidestep back and leave a delayed return pass in the lane you started in.','ZONE',['A marked circle hits after 0.4 seconds.','The return pass hits harder.','The circle widens.']],
        ['mbappTrap','Press Trap',480,0,'Stop the ball at your feet. The first grounded opponent who enters is hit and rooted for 1.5 s.','CONTROL',['Trap lasts 2 seconds.','Trap lasts 2.5 seconds.','Trap lasts 3 seconds and hits harder.']],
        ['mbappFinish','Top Corner',470,50,'Telegraph a straight lane before a hard finish. Q or E hits can empower it.','DAMAGE',['Wind-up of roughly a third of a second.','More shot damage.','Longer, wider shot.']],
      ],
      tips:['Use the cut to find a firing lane.','A wall pass retreats while leaving pressure behind.','Aim the one-two so the circles overlap under the target.'],
    });
    HK.mbappCut={at:3,dur:19,move:true,ground:true,fn:(p,lv)=>{
      const ox=p.x, oy=p.y, d=p.face, target=clamp(ox+d*(lv>=3?140:112),30,W-30);
      const held=p.inp?.held||{};
      const y=clamp(p.y+(held.down?32:held.up?-32:0),GT+8,GB);
      const len=Math.abs(target-ox);
      hkDash(p,target,y);
      if(len>1){
        hkLine(p,ox,y,d,len,31,attack(p,'mbappCut',9+3*(lv-1),{kb:4,stun:15}));
        hkFx({kind:'mbapp-lane',by:p,x:ox,y,a:d,b:31,r:len,py:oy,px:ox,life:16,pvpRound:round()});
      }
      cue('cut');
    }};
    HK.mbappPass={at:6,dur:22,move:true,ground:true,fn:(p,lv)=>{
      const ox=p.x,x=clamp(ox+p.face*112,35,W-35),y=p.y;
      hkDash(p,p.x-p.face*76,clamp(y+17,GT+8,GB));
      marked(p,x,y,lv>=3?92:72,lv>=3?56:44,24,12+4*(lv-1),'mbappPass',false,ox,y);
      cue('pass');
    }};
    HK.mbappTrap={at:5,dur:17,ground:true,fn:(p,lv)=>{
      const d=p.face,x=clamp(p.x+d*38,38,W-38);
      hkFx({kind:'mbapp-trap',by:p,x,y:p.y,a:d,r:72,life:90+lv*30,pvpRound:round(),tick:o=>{
        if(!usable(o)){o.dead=true;return;}
        const e=foes(o.by).find(e=>live(e)&&e.z<20&&Math.hypot((e.x-o.x)/(o.r+fw(e)*.4),(e.y-o.y)/37)<1);
        if(!e)return;
        const held=pinE(e,o,90,90);
        hkHit(o.by,e,attack(o.by,'mbappTrap',lv>=3?13:8,{kb:0,stun:15}));
        o.dead=true;
        hkFx({kind:'mbapp-trap-snap',by:o.by,x:o.x,y:o.y,px:e.x,py:e.y,a:o.a,b:held?1:0,tg:e,life:held?Math.max(15,e.pinUntil-G.frame):15,pvpRound:round(),tick:q=>{if(q.t>=15&&(!live(q.tg)||!pinned(q.tg)))q.dead=true;}});
        cue('trip');
      }});
      cue('stop');
    }};
    const finishTell = 21;
    // The lane starts ticking on its spawn frame, after the fighter update.
    HK.mbappFinish={at:2,dur:30,activeEnd:2+finishTell-1,ground:true,fn:(p,lv)=>{
      const x=p.x,y=p.y,d=p.face,len=lv>=3?470:370,band=lv>=3?51:39;
      hkFx({kind:'mbapp-lane',by:p,x,y,a:d,b:band,r:len,life:30,pvpRound:round(),tick:o=>{
        if(!usable(o)){o.dead=true;return;}
        if(o.z)return;
        if(o.by.state!=='cast'||o.by.cast!=='mbappFinish'){o.dead=true;return;}
        if(o.t!==finishTell)return;
        const boosted=o.by.mbFinish>G.frame;
        o.by.mbFinish=0;
        // A spectator can distinguish a fired shot from a cancelled wind-up on the same wire.
        o.z=boosted?2:1;
        hkLine(o.by,o.x,o.y,o.a,o.r,o.b,attack(o.by,'mbappFinish',(24+5*(lv-1))*(boosted?1.25:1),{kb:10,stun:24,knockdown:true,hs:4}));
        cue('shot',boosted?1.23:1);
      }});
    }};
    const mbUltCenters=p=>{
      const mid=clamp(p.x+p.face*105,126,W-126);
      return [mid,clamp(mid+p.face*100,90,W-90)];
    };
    const mbUltCovers=(origin,q,end,centers=mbUltCenters(origin))=>q.z<52&&
      ((q.x-centers[+end])/((end?103:92)+fw(q)*.4))**2+((q.y-origin.y)/(end?66:55))**2<=1;
    HULT.mbappe={pvpStage:{fireAt:9,recoveryAt:79,lockFrames:65,
      contains:(origin,q)=>mbUltCovers(origin,q,false)||mbUltCovers(origin,q,true)},tick:(p,T,fire)=>{
      if(!fire)return;
      const stage=p.ultTok?.stage,origin=stage?.origin||p,[mid,fin]=mbUltCenters(origin);
      const pass=marked(p,mid,origin.y,92,55,U_PASS,23+7*(T-1),'mbappPassUlt',true,origin.x,origin.y);
      const strike=marked(p,fin,origin.y,103,66,U_FINISH,35+9*(T-1),'mbappGoal',true,mid,origin.y);
      if(stage)for(const [o,warm,end] of [[pass,U_PASS,false],[strike,U_FINISH,true]]){
        const native=o.tick;
        o.tick=fx=>{
          if(G.ultStage!==stage)return;
          native(fx);if(fx.dead||fx.t!==warm)return;
          if(end){closeUltStage(p);return;}
          for(const [uid,anchor] of stage.anchors){
            const q=G.players.find(e=>e.uid===uid);
            if(!q||!mbUltCovers(origin,{...q,...anchor},true,[mid,fin]))stage.anchors.delete(uid);
          }
        };
      }
      cue('pass');
    }};

    hkKind('mbapp-ready',o=>{
      if(!o.a)return;
      const d=o.b||1,x=o.x+d*16,y=o.y-o.z-5;
      trail([[x-d*6,y+4],[x,y],[x-d*5,y-3]],gold,2,.82);
    },true);
    hkKind('mbapp-lane',o=>{
      const tip=o.x+o.a*o.r;
      const left=Math.min(o.x-o.a*(G.pvp?PT.w*.5:0),tip);
      const right=Math.max(o.x-o.a*(G.pvp?PT.w*.5:0),tip);
      if(o.life===16){
        // Pace Cut: neutral skid shows the change of depth; only the final line was an attack.
        const a=1-clamp(o.t/16,0,1), y0=o.py??o.y, turn=o.x+o.a*o.r*.29, step=o.x+o.a*o.r*.58;
        clipGround(()=>{
          trail([[o.x,y0],[turn,y0],[step,o.y],[tip,o.y]],'#bcd8ef',1.5,a*.55,[4,7]);
          paint('cut',turn,lerp(y0,o.y,.45),67,27,a*.66,Math.atan2(o.y-y0,Math.max(1,o.r*.6))*o.a,o.a);
          paint('cut',tip-o.a*21,o.y,94,27,a*.94,0,o.a);
          if(o.t<6)rowTip(tip,o.y,o.a);
        });
        ball(tip+o.a*Math.min(13,o.t*1.2),o.y-8,18,o.t*.38,o.a,a);
        return;
      }
      // Top Corner: exact straight band is telegraph only. A launched line is a 2-frame shutter,
      // not a visible slow missile that would imply further damage behind the shot.
      const arm=Math.min(1,o.t/20),color=o.z===2?gold:'#edf6ff';
      if(!o.z){
        vfxRangeRect(left,right,o.y-o.b,o.y+o.b,blue,.46+.29*arm);
        clipGround(()=>{
          const x=lerp(o.x,tip,arm);
          trail([[x,o.y-o.b+4],[x,o.y+o.b-4]],'#d3e8ff',1.3,.5);
        });
        ball(o.x+o.a*19,o.y-9,22,Math.PI*.2,o.a,.94);
        return;
      }
      const age=Math.max(0,o.t-21),a=clamp(1-age/9,0,1);
      if(age<4){
        trail([[o.x+o.a*19,o.y-11],[tip,o.y-11]],color,age===0?5:2,.78*a);
        // Metal-gold drawn only for an empowered cast, never a second damage phase.
        ctx.save();if(o.z!==2)ctx.filter='grayscale(1)';
        paint('strike',tip-o.a*Math.min(o.r*.24,57),o.y-11,Math.min(o.r*.58,194),26,a*(o.z===2?.93:.78),0,o.a);ctx.restore();
        ball(tip,o.y-11,22,age*.35,o.a,a);
      }else{
        clipGround(()=>trail([[o.x+o.a*24,o.y-1],[tip,o.y-1]],'#deeafa',1.4,a*.5,[9,11]));
      }
    },true);
    hkKind('mbapp-wall',o=>{
      const at=passAt(o), t=o.t, d=o.z||1, px=o.px??o.x-d*90, py=o.py??o.y;
      if(t<at){
        // Banked pass visual bends around a shallow pressure marker; it never applies mid-route damage.
        vfxRangeOval(o.x,o.y,o.r+padWidth(o.by,o.x,o.y),o.a,blue,.62);
        const u=t/at, turnX=lerp(px,o.x,.64), turnY=clamp(py-24,GT+8,GB-8);
        const q=u<.56?u/.56:(u-.56)/.44;
        const x=u<.56?lerp(px+d*14,turnX,q):lerp(turnX,o.x,q);
        const y=u<.56?lerp(py,turnY,q):lerp(turnY,o.y,q);
        const z=u<.56?Math.sin(q*Math.PI*.75)*24:Math.sin(q*Math.PI*.64+Math.PI*.36)*22;
        if(u>.43&&u<.78)paint('bend',turnX,turnY-9,85,52,1-Math.abs(u-.58)*4.4,0,d);
        ball(x,y-8-z,23,t*.26,d);
      }else{
        const u=(t-at)/10;
        paint('bend',o.x,o.y-13,117+22*u,49,1-u,.22*d,d);
        ball(o.x+d*u*27,o.y-9-Math.sin(u*Math.PI)*13,21,t*.28,d,1-u);
      }
    });
    hkKind('mbapp-trap',o=>{
      const a=Math.min(1,(o.life-o.t)/21),flash=Math.min(1,o.t/7),d=o.a||1;
      vfxRangeOval(o.x,o.y,o.r+padWidth(o.by,o.x,o.y),37,turf,.62*a);
      clipGround(()=>paint('turf',o.x,o.y+7,102,44,a*(.46+flash*.42),0,d));
      ball(o.x,o.y-10-Math.max(0,5-o.t)*1.5,23,Math.min(o.t,5)*.28,d,a);
    });
    hkKind('mbapp-ultimate',o=>{
      const hit=passAt(o),t=o.t, second=o.b===1,d=o.z||1;
      const px=o.px??o.x-d*75,py=o.py??o.y;
      if(!second){
        if(t<U_PASS){
          vfxRangeOval(o.x,o.y,o.r+padWidth(o.by,o.x,o.y),o.a,blue,.79);
          const u=t/U_PASS;
          ball(lerp(px+d*17,o.x,u),lerp(py,o.y,u)-9-Math.sin(Math.PI*u)*30,24,t*.34,d);
        }else paint('bounce',o.x,o.y-14,81+(t-hit)*4,51,1-(t-hit)/10,0,d);
        return;
      }
      if(t<hit){
        vfxRangeOval(o.x,o.y,o.r+padWidth(o.by,o.x,o.y),o.a,gold,t>=U_PASS?.83:.31);
        if(t>=U_PASS){
          const u=(t-U_PASS)/(U_FINISH-U_PASS), bendY=clamp(py+25,GT+8,GB-8);
          const c=1-u, y=c*c*py+2*c*u*bendY+u*u*o.y;
          ball(lerp(px,o.x,u),y-9-Math.sin(u*Math.PI)*33,25,t*.42,d);
          if(u>.22&&u<.86)trail([[lerp(px,o.x,u-.10),y+5],[lerp(px,o.x,u),y]],'#efd6ac',1.7,.35);
        }
      }else{
        const u=(t-hit)/10;
        paint('mesh',o.x+d*(12+u*12),o.y-37,133+u*22,96,1-u,0,d);
        ball(o.x+d*u*34,o.y-9-u*18,25,t*.40,d,1-u);
      }
    },true);
    hkKindLate('mbapp-trap-snap',o=>{
      const x=o.px??o.x,y=o.py??o.y,u=clamp(o.t/15,0,1),a=1-u;
      if(o.t<15){
        paint('turf',o.x,o.y-5,113+u*15,47,a*.92,0,o.a);
        ball(lerp(o.x,x,Math.min(1,u*1.5)),lerp(o.y,y,u)-10-Math.sin(Math.PI*u)*26,22,o.t*.41,o.a,a);
      }
      if(o.b===1&&(o.tg?.pinUntil>G.frame||(NET.role==='guest'&&(o.tg?.netStatus&STATUS_FX.root)))){
        // Hold the painted cleat marks on the rooted target, not the expired ball.
        const alpha=.60*clamp((o.life-o.t)/8,0,1);
        clipGround(()=>paint('turf',o.tg?.x??x,(o.tg?.y??y)-4,59,26,alpha,0,-o.a));
      }
    },true);
    hkKindLate('mbapp-contact',o=>{
      const key=['','cut','bend','strike','bounce','mesh'][o.a];
      if(key)paint(key,o.x,o.y,55+o.t*2,44,1-o.t/o.life,.06*o.b,o.b);
    },true);

  },
});
