'use strict';
(()=>{
 const C=CANDIDATE_RALLY;if(!C.active)return;
 const id='lindan', names=['Rear-Court Press','Net Drop','Backhand Block','Jumping Cross Smash'];
 const roster=[{id,name:'Lin Dan',zh:'林丹',roleIndex:1,arch:'ninja',hp:100,dmg:1,armor:1,col:'#ed775b',title:'High Point',field:'Badminton',el:'flow',
   bio:'A left-handed singles creator who sets up the high point and chooses the decisive contact.',look:{body:'#942d2c',trim:'#eead51',legs:'#222336',hair:'#221d18',skin:'#cf9b80'}}];
 const unit=100, seconds=[6.5,6,9.5,12.5], d=[10,6,8,16], keys=['nwLinQ','nwLinE','nwLinR','nwLinF'];
 const descriptors=[
   'Press the shuttle down at a high point. A nearby prepared shuttle shortens contact timing.',
   'Drop the shuttle near the net and briefly leave it ready for Q.',
   'Turn back one incoming small projectile, sending it into your high point for Q.',
   'Jump and choose a straight or angled smash; its real landing mark shows before contact.'
 ];
 function install(){
   const {memory,bound,axis,timed,rows,ellipse}=C;
   const mark=(p,q)=>{const m=memory(p);m.high={...q,until:G.frame+150};timed(p,150,o=>{if(m.high?.x!==q.x||!m.high?.until)o.dead=true;},{x:q.x,y:q.y,a:q.x,b:q.y,r:2});};
   const strikeQ=(p,l,q,m,t)=>{
      sfx(t?'lin-high-contact':'lin-drive-contact');
      const hits=rows(p,d[0]+(l-1)*1.2,e=>(e.z||0)<85&&ellipse(e,q,59,37));
      if(t&&hits.length){m.high=null;if(!(m.reward>G.frame)){gainMeter(p,4,true);m.reward=G.frame+360;}}
   };
   HK[keys[0]]={at:4,dur:19,fn(p,l){
     const m=memory(p),q=bound(p,91,axis(p)*32),h=m.high;
     const prepared=!!h&&h.until>=G.frame&&ellipse(h,q,63,48);
     const target=prepared?h:q;
     timed(p,prepared?5:12,o=>{if(o.t===(prepared?3:10))strikeQ(p,l,target,m,prepared);},{a:target.x,b:target.y,r:0,px:59,z:37});
   }};
   HK[keys[1]]={at:5,dur:18,fn(p,l){
     const q=bound(p,G.pvp?108:98,axis(p)*28),rx=G.pvp?58:48,ry=G.pvp?42:34;
     timed(p,21,o=>{if(o.t!==18)return;sfx('lin-net-tap');rows(p,d[1]+l-1,e=>(e.z||0)<48&&ellipse(e,q,rx,ry));mark(p,q);},{a:q.x,b:q.y,r:1,px:rx,z:ry});
   }};
   HK[keys[2]]={at:3,dur:24,ground:true,fn(p,l){
     const s=C.pos(p),box=bound(p,38);
     timed(p,17,o=>{
       if(o.a===1)return; // one small projectile per cast
       const pr=G.proj.find(a=>a.life>0&&['shot','smog','pellet'].includes(a.kind)&&
           (G.pvp?(a.by&&a.by!==p&&!sameSide(p,a.by)):a.owner==='enemy')&&
           (a.x-s.x)*s.face>=-12&&(a.x-s.x)*s.face<=77&&Math.abs(a.y-s.y)<=37&&
           Math.abs((a.z||0)-(s.z+34))<=45&&a.vx*s.face<0&&!a.pierce&&!a.kd);
       if(!pr)return;
       pr.life=0;o.a=1;sfx('lin-block-contact');
       const q=bound(s,100,axis(p)*23);mark(p,q);
       timed(p,12,x=>{if(x.t===8)rows(p,d[2]+l-1,e=>(e.z||0)<58&&ellipse(e,q,58,35));},{a:q.x,b:q.y,r:1,px:58,z:35});
     },{x:box.x,y:box.y,a:0,b:box.y,r:3});
   }};
   HK[keys[3]]={at:5,dur:26,fn(p,l){
      const s=C.pos(p),dir=axis(p),q=bound(s,dir?133:171,dir*61);
      p.z=Math.max(p.z||0,28);p.vz=Math.max(p.vz||0,3);
      timed(p,25,o=>{
        if(o.t===14){sfx('lin-smash-contact');rows(p,d[3]+(l-1)*2,e=>(e.z||0)<69&&ellipse(e,q,dir?55:64,dir?39:32),{advanced:true,kb:7,stun:20});}
      },{x:s.x,y:s.y,a:q.x,b:q.y,r:4,z:dir?39:32,px:dir?55:64});
   }};
   HULT[id]={tick(p,T){
      const m=C.getLock(p);if(!m)return;
      const at=22;
      if(p.t===1){sfx('lin-decide-swing');timed(p,27,null,{x:m.o.x,y:m.o.y,a:m.mid.x,b:m.mid.y,r:7,z:m.ry,px:m.rx});}
      if(p.t!==at)return;sfx('lin-decide-contact');
      const amount=[27,34,30][m.choice], locked=new Set(C.stageTargets(p,m));
      rows(p,amount+(!G.pvp?(T-1)*6:0),e=>locked.has(e),{advanced:true,ult:true,kb:9,stun:24,knockdown:true});
      C.finish(p);
   }};
   hkHero(id,{ult:'The Decisive Shot',ud:'Press I once to lift the shuttle. Press again as it rises, peaks, or falls to commit exactly one shot. The peak hits hardest; the late shot finds a closer corner.',
     sig:{unit,name:'High-Point Contact',desc:'A Q hit on an E or R setup restores four energy, at most once every six seconds.',authoredCastPulse:()=>true},
     sk:keys.map((k,i)=>[k,names[i],seconds[i]*60/CD_K,i===3?50:0,descriptors[i],i===2?'DEFENSE':'DAMAGE',['Authored racket shot.','Stronger hit.','Stronger hit.']])
   });
   C.usePoses(id,[
     ['q','spr/lindan_q.webp',.394,.92],['e','spr/lindan_e.webp',.486,.75],['r','spr/lindan_r.webp',.535,.86],
     ['f','spr/lindan_f.webp',.183,.94],['hit','spr/lindan_h.webp',.431],['itoss','spr/lindan_i_toss.webp',.491,1.16],
     ['istrike','spr/lindan_i_strike.webp',.595,.83],
     ['drive','spr/lindan_drive.webp',.34],['sweep','spr/lindan_sweep.webp',.47],['heavy','spr/lindan_heavy.webp',.37]
   ],(p,cue)=>{
      if(cue?.slot==='beam')return cue.progress<.72?'f':'hit';
      if(cue?.slot==='ult')return cue.progress<.74?'itoss':'istrike';
      if(p.state==='ult')return p.t<22?'itoss':'istrike';
      if(p.state==='idle'||p.state==='walk'){
        if(G.hk?.some(o=>o.by===p&&o.kind==='nw-rally-shuttle'&&o.r===8&&o.t<16))return 'itoss';
      }
      if(p.state==='atk'&&p.atk&&!p.atk.air&&p.t>=p.atk.a0&&p.t<=p.atk.a1+8)
        return ({L1:'drive',L2:'sweep',L3:'q',H:'heavy',HC:'heavy'})[p.atk.id];
      if(p.state!=='cast')return null;
      if(p.cast===keys[3])return p.t<15?'f':'hit';
      return {nwLinQ:'q',nwLinE:'e',nwLinR:'r'}[p.cast];
   });
   CINE_PROFILE[id]={beam:.57,ult:.82};
   CINE_F_LOCAL[id]=RALLY_ART.cue;
   CINE_ART[id]=(p,c)=>RALLY_ART.cue(p,c);
   CINE_ART[id].sound=cue=>{if(AC?.state==='running')sfxX(cue.slot==='beam'?'lin-cine-smash':'lin-cine-decide',1);};
   Object.assign(HERO_SFX,{
      sk_nwLinQ:()=>tone('triangle',670,400,.09,.15),
      sk_nwLinE:()=>tone('sine',585,398,.075,.13),
      sk_nwLinR:()=>noise(.09,.13,1450,1.6,'bandpass',0,.04,870),
      sk_nwLinF:()=>{tone('triangle',195,497,.13,.14);noise(.11,.10,1800,1.1,'bandpass');},
      'lin-drive-contact':()=>{tone('triangle',942,366,.068,.20);noise(.05,.15,3300,1.6,'bandpass');},
      'lin-high-contact':()=>{tone('triangle',1090,530,.07,.22);tone('sine',1360,820,.13,.13,0,.09);},
      'lin-net-tap':()=>{tone('triangle',884,560,.05,.14);noise(.035,.08,2580,1.7,'bandpass');},
      'lin-block-contact':()=>{tone('triangle',721,300,.08,.17);noise(.07,.15,1260,1.5,'bandpass');},
      'lin-smash-contact':()=>{tone('triangle',334,92,.13,.21);noise(.13,.19,1850,1,'bandpass',0,.17,600);},
      'lin-decide-swing':()=>{tone('sine',300,513,.17,.15,0,.08);noise(.13,.12,2400,.95,'bandpass',.03,.08,1100);},
      'lin-decide-contact':()=>{tone('triangle',468,107,.18,.25,0,.14);noise(.15,.23,2100,1.4,'bandpass',0,.14,730);},
      'lin-cine-smash':()=>tone('triangle',390,735,.14,.13,0,.13),
      'lin-cine-decide':()=>{tone('sine',198,493,.24,.17,0,.16);tone('triangle',550,842,.15,.10,.09,.16);},
   });
 }
 C.register(id,{install});
 (globalThis.SMOG_DEBUT ||= []).push({roster,zhPairs:[['Lin Dan','林丹'],['The Decisive Shot','决胜一拍'],['High-Point Contact','高点击球'],...names.map((n,i)=>[n,['后场压拍','网前吊球','反手挡杀','变线跳杀'][i]]),
   ...descriptors.map((en,i)=>[en,['从高点击球下压；若附近已有准备高球，出拍更快。','向近网处吊球，在落点上方短暂停球供 Q 衔接。','挡下一枚小型飞行物，回拍并为 Q 留下高球点。','起跳后选择直线或斜线；击球前先标出实际落点。'][i]]),
   ['A Q hit on an E or R setup restores four energy, at most once every six seconds.','衔接 E 或 R 的高球命中 Q 时回 4 能量，每 6 秒一次。'],
   ['Press I once to lift the shuttle. Press again as it rises, peaks, or falls to commit exactly one shot. The peak hits hardest; the late shot finds a closer corner.','第一次按 I 挑球。球上升、到顶点或下落时再按一次，只打一拍。顶点伤害最高，晚出拍可打到更近的角落。']]});
})();
